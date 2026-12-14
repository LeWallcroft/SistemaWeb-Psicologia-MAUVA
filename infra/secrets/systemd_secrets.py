#!/usr/bin/python3
# MAUVA managed host credentials v1
"""Fixed host credential lifecycle; never prints credential values."""
import fcntl
import json
import os
from pathlib import Path
import re
import resource
import shutil
import stat
import subprocess
import sys
import tempfile

KEYS = ("RESEND_API_KEY", "TURNSTILE_SECRET", "CONTACT_TO", "RESEND_FROM")

def trusted(path, private=False):
    path = Path(path)
    for node in (path, *path.parents):
        st = node.lstat()
        if stat.S_ISLNK(st.st_mode) or st.st_uid != 0 or st.st_mode & 0o022:
            raise ValueError("Untrusted path")
    if private and path.stat().st_mode & 0o077:
        raise ValueError("Private permissions required")

def command(args):
    return subprocess.run(args, check=True, stdout=subprocess.DEVNULL,
                          stderr=subprocess.DEVNULL, timeout=60,
                          env={"PATH": "/usr/sbin:/usr/bin:/sbin:/bin", "HOME": "/"})

def memory_path(path):
    fs = subprocess.run(["/usr/bin/findmnt", "-n", "-o", "FSTYPE", "-T", str(path)],
                        check=True, capture_output=True, timeout=5).stdout.strip()
    if fs not in (b"tmpfs", b"ramfs"):
        raise ValueError("Memory filesystem required")

def validate_values(values):
    if set(values) != set(KEYS):
        raise ValueError("Incomplete generation")
    for value in values.values():
        if not value or len(value) > 8192 or any(c in value for c in b"\x00\r\n"):
            raise ValueError("Invalid credential")

def publish(base, source):
    # Read all before activating a generation. Existing binds require API recreation.
    values = {}
    for key in KEYS:
        p = source / key
        if p.is_symlink() or not p.is_file():
            raise ValueError("Missing credential")
        values[key] = p.read_bytes()
    validate_values(values)
    generation = Path(tempfile.mkdtemp(prefix="generation-", dir=base))
    os.chown(generation, 0, 1000)
    os.chmod(generation, 0o750)
    try:
        for key in KEYS:
            fd = os.open(generation / key, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
            with os.fdopen(fd, "wb") as stream:
                stream.write(values[key])
                os.fchown(stream.fileno(), 1000, 1000)
                os.fchmod(stream.fileno(), 0o400)
        link = base / "next"
        if link.exists() or link.is_symlink():
            raise ValueError("Unexpected temporary link")
        link.symlink_to(generation.name)
        os.replace(link, base / "current")
    except Exception:
        shutil.rmtree(generation)
        raise
    return generation

def runtime_check(base):
    trusted(base, True)
    memory_path(base)
    current = (base / "current").resolve(strict=True)
    if current.parent != base or not current.name.startswith("generation-"):
        raise ValueError("Invalid generation")
    ds = current.stat()
    if ds.st_uid != 0 or ds.st_gid != 1000 or stat.S_IMODE(ds.st_mode) != 0o750:
        raise ValueError("Invalid generation ownership")
    values = {}
    for key in KEYS:
        p = current / key
        st = p.lstat()
        if not stat.S_ISREG(st.st_mode) or st.st_uid != 1000 or st.st_gid != 1000 or stat.S_IMODE(st.st_mode) != 0o400:
            raise ValueError("Invalid runtime permissions")
        values[key] = p.read_bytes()
    validate_values(values)

def verify_ciphertexts(environment):
    root = Path("/etc/mauva-secrets") / environment
    trusted(root, True)
    if (root / "REVOKED").exists():
        raise ValueError("Environment revoked")
    for key in KEYS:
        path = root / (key + ".cred")
        trusted(path, True)
        if not path.is_file() or not 0 < path.stat().st_size < 65536:
            raise ValueError("Invalid encrypted credential")
        command(["/usr/bin/systemd-creds", "decrypt", "--name=" + key, str(path), "/dev/null"])

def compose(environment):
    root = Path("/etc/mauva") / environment
    trusted(root, True)
    config = root / "release.json"
    trusted(config, True)
    cfg = json.loads(config.read_text())
    allowed = {"web_image", "api_image", "proxy_network", "private_subnet", "web_private_ip"}
    if set(cfg) != allowed:
        raise ValueError("Unexpected release fields")
    for key, name in (("web_image", "mauva-web"), ("api_image", "mauva-api")):
        if not re.fullmatch(r"ghcr.io/lewallcroft/" + name + r"@sha256:[0-9a-f]{64}", cfg[key]):
            raise ValueError("Immutable image required")
    import ipaddress
    subnet = ipaddress.ip_network(cfg["private_subnet"])
    if not subnet.is_private or ipaddress.ip_address(cfg["web_private_ip"]) not in subnet:
        raise ValueError("Invalid private network")
    if not re.fullmatch(r"mauva-[a-z0-9-]+", cfg["proxy_network"]):
        raise ValueError("Invalid proxy network")
    files = [Path("/usr/local/share/mauva/compose.staging.yaml"), Path("/usr/local/share/mauva/compose.systemd.yaml")]
    for path in files:
        trusted(path)
    env = {"PATH": "/usr/bin:/bin", "HOME": "/", "MAUVA_ENVIRONMENT": environment,
           "MAUVA_WEB_IMAGE": cfg["web_image"], "MAUVA_API_IMAGE": cfg["api_image"],
           "MAUVA_PROXY_NETWORK": cfg["proxy_network"], "MAUVA_PRIVATE_SUBNET": cfg["private_subnet"],
           "MAUVA_WEB_PRIVATE_IP": cfg["web_private_ip"]}
    # Only staging stack is approved. Production secret service works independently.
    if environment != "staging":
        raise ValueError("Production deployment not authorized")
    args = ["/usr/bin/docker", "compose", "--project-name", "mauva-" + environment,
            "--env-file", "/dev/null"]
    for path in files:
        args.extend(["-f", str(path)])
    return args, env

def operate():
    if os.geteuid() != 0 or len(sys.argv) != 3:
        return 77
    action, environment = sys.argv[1:]
    if environment not in ("staging", "production") or action not in ("publish", "verify", "check", "run", "stop", "rotate", "revoke"):
        return 64
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    os.umask(0o077)
    os.chdir("/")
    base = Path("/run/mauva-secrets") / environment
    if action in ("rotate", "revoke"):
        credential_root = Path("/etc/mauva-secrets") / environment
        trusted(credential_root, True)
        unit = "mauva-api@" + environment + ".service"
        active = subprocess.run(["/usr/bin/systemctl", "is-active", "--quiet", unit],
                                stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL).returncode == 0
        if action == "revoke":
            marker = credential_root / "REVOKED"
            if not marker.exists():
                fd = os.open(marker, os.O_CREAT | os.O_EXCL | os.O_WRONLY | os.O_NOFOLLOW, 0o600)
                os.close(fd)
        command(["/usr/bin/systemctl", "stop", unit])
        command(["/usr/bin/systemctl", "stop", "mauva-secrets@" + environment + ".service"])
        if action == "rotate":
            # Validate every candidate before moving any encrypted file.
            for key in KEYS:
                candidate = credential_root / (key + ".cred.next")
                trusted(candidate, True)
                command(["/usr/bin/systemd-creds", "decrypt", "--name=" + key, str(candidate), "/dev/null"])
            backup = Path(tempfile.mkdtemp(prefix="encrypted-backup-", dir=credential_root))
            for key in KEYS:
                os.rename(credential_root / (key + ".cred"), backup / (key + ".cred"))
                os.rename(credential_root / (key + ".cred.next"), credential_root / (key + ".cred"))
            verify_ciphertexts(environment)
            command(["/usr/bin/systemctl", "start", "mauva-secrets@" + environment + ".service"])
            runtime_check(base)
            if active:
                command(["/usr/bin/systemctl", "start", unit])
    elif action == "verify":
        verify_ciphertexts(environment)
    elif action == "publish":
        if (Path("/etc/mauva-secrets") / environment / "REVOKED").exists():
            raise ValueError("Environment revoked")
        trusted(base, True)
        memory_path(base)
        source = Path(os.environ["CREDENTIALS_DIRECTORY"])
        # systemd supplies a private, read-only, memory-backed credential store.
        memory_path(source)
        with open(base / "publish.lock", "a") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            publish(base, source)
            runtime_check(base)
    elif action == "check":
        runtime_check(base)
    elif action == "stop":
        # Stop by fixed project/service labels even if release metadata is corrupt.
        result = subprocess.run(["/usr/bin/docker", "ps", "-q", "--filter",
                    "label=com.docker.compose.project=mauva-" + environment,
                    "--filter", "label=com.docker.compose.service=api"],
                    capture_output=True, check=True, timeout=10,
                    env={"PATH": "/usr/bin:/bin", "HOME": "/"})
        for cid in result.stdout.decode().split():
            if not re.fullmatch(r"[0-9a-f]{12,64}", cid):
                raise ValueError("Unexpected container identity")
            command(["/usr/bin/docker", "stop", "--time", "20", cid])
    else:
        args, env = compose(environment)
        runtime_check(base)
        # Foreground Compose supervised by systemd. Docker restart policy is no.
        os.execve(args[0], args + ["up", "--no-build", "--pull", "never", "--no-deps",
                  "--force-recreate", "--abort-on-container-exit", "--exit-code-from", "api", "api"], env)
    return 0

def main():
    if len(sys.argv) == 3 and sys.argv[1] in ("rotate", "revoke") and sys.argv[2] in ("staging", "production"):
        if os.geteuid() != 0:
            return 77
        root = Path("/etc/mauva-secrets") / sys.argv[2]
        trusted(root, True)
        fd = os.open(root / ".operation.lock", os.O_CREAT | os.O_WRONLY | os.O_NOFOLLOW, 0o600)
        with os.fdopen(fd, "w") as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            return operate()
    return operate()

if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:
        print("MAUVA credential operation failed; contact remains disabled.", file=sys.stderr)
        sys.exit(1)
