#!/usr/bin/python3
# MAUVA managed host credentials v1
"""Single administrative installer. Run reviewed root-owned bundle locally on VPS."""
import importlib.util
import os
from pathlib import Path
import resource
import stat
import subprocess
import sys
import tempfile

MARKER = b"MAUVA managed host credentials v1"

def directory(path, mode):
    path = Path(path)
    if not path.exists():
        path.mkdir(mode=mode)
    secure(path)
    if path.stat().st_mode & (0o077 if mode == 0o700 else 0o022):
        raise ValueError("Unsafe directory permissions")

def secure(path):
    for node in (path, *path.parents):
        st = node.lstat()
        if stat.S_ISLNK(st.st_mode) or st.st_uid != 0 or st.st_mode & 0o022:
            raise ValueError("Untrusted install path")

def install(source, target, mode, marker=True):
    secure(source)
    secure(target.parent)
    data = source.read_bytes().replace(b"\r\n", b"\n")
    if target.exists() or target.is_symlink():
        secure(target)
        if not target.is_file():
            raise ValueError("Unexpected artifact type")
        previous = target.read_bytes()
        if previous == data:
            return
        if not marker or MARKER not in previous:
            raise ValueError("Refusing to replace unmanaged artifact")
    fd, tmp = tempfile.mkstemp(prefix=".mauva-install-", dir=target.parent)
    try:
        with os.fdopen(fd, "wb") as f:
            f.write(data)
            os.fchmod(f.fileno(), mode)
        os.replace(tmp, target)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)

def run(args):
    subprocess.run(args, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
                   timeout=90, env={"PATH": "/usr/sbin:/usr/bin:/sbin:/bin", "HOME": "/"})

def main():
    if os.geteuid() != 0 or len(sys.argv) != 2 or sys.argv[1] not in ("staging", "production"):
        return 77
    resource.setrlimit(resource.RLIMIT_CORE, (0, 0))
    os.umask(0o077)
    os.chdir("/")
    env = sys.argv[1]
    source = Path(__file__).resolve().parent
    secure(source)
    secure(source / "systemd_secrets.py")
    spec = importlib.util.spec_from_file_location("mauva", source / "systemd_secrets.py")
    helper = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(helper)
    # First validate existing ciphertexts in place. Never create or replace .cred files.
    helper.verify_ciphertexts(env)
    for parent, mode in (("/usr/local/libexec", 0o755), ("/usr/local/share/mauva", 0o755),
                         ("/etc/mauva", 0o700), ("/etc/mauva/" + env, 0o700)):
        directory(parent, mode)
    # Refuse migration of an existing API with autonomous Docker restart policy.
    result = subprocess.run(["/usr/bin/docker", "ps", "-aq", "--filter", "label=com.docker.compose.project=mauva-" + env,
                            "--filter", "label=com.docker.compose.service=api"], capture_output=True, check=True, timeout=10)
    for cid in result.stdout.decode().split():
        policy = subprocess.run(["/usr/bin/docker", "inspect", "--format", "{{.HostConfig.RestartPolicy.Name}}", cid],
                                capture_output=True, check=True, timeout=10).stdout.strip()
        if policy != b"no":
            raise ValueError("Existing API needs explicit migration to systemd ownership")
    for name in ("mauva-secrets@.service", "mauva-api@.service"):
        install(source / name, Path("/etc/systemd/system") / name, 0o644)
    install(source / "seal.py", Path("/usr/local/libexec/mauva-seal-credential.py"), 0o755)
    install(source / "systemd_secrets.py", Path("/usr/local/libexec/mauva-systemd-secrets.py"), 0o755)
    install(source / "compose.systemd.yaml", Path("/usr/local/share/mauva/compose.systemd.yaml"), 0o644)
    install(source.parent.parent / "compose.staging.yaml", Path("/usr/local/share/mauva/compose.staging.yaml"), 0o644, marker=False)
    run(["/usr/bin/systemd-analyze", "verify", "/etc/systemd/system/mauva-secrets@.service", "/etc/systemd/system/mauva-api@.service"])
    run(["/usr/bin/systemctl", "daemon-reload"])
    run(["/usr/bin/systemctl", "enable", "mauva-secrets@" + env + ".service"])
    run(["/usr/bin/systemctl", "restart", "mauva-secrets@" + env + ".service"])
    helper.runtime_check(Path("/run/mauva-secrets") / env)
    print("MAUVA encrypted credentials installed and runtime verified; contact disabled. API activation remains administrative.")
    return 0

if __name__ == "__main__":
    try:
        sys.exit(main())
    except Exception:
        print("MAUVA installation failed. No credential values or ciphertexts were overwritten. Review unit status privately.", file=sys.stderr)
        sys.exit(1)
