#!/usr/bin/python3
"""Legacy generation primitive; external-manager bootstrap retired."""
import fcntl
import json
import os
from pathlib import Path
import resource
import shutil
import stat
import subprocess
import sys
import tempfile

KEYS = ("RESEND_API_KEY", "TURNSTILE_SECRET", "CONTACT_TO", "RESEND_FROM")

def trusted(path, directory=False):
    p = Path(path)
    for q in (p, *p.parents):
        s = q.lstat()
        if stat.S_ISLNK(s.st_mode) or s.st_uid != 0 or s.st_mode & 0o022:
            raise ValueError("Unsafe ownership or permissions")
    if directory and not p.is_dir():
        raise ValueError("Not a directory")

def publish(base, values):
    # Immutable generation: caller must recreate API to remount after rotation.
    generation = Path(tempfile.mkdtemp(prefix="generation-", dir=base))
    try:
        os.chown(generation, 0, 1000)
        os.chmod(generation, 0o750)
        for key in KEYS:
            target = generation / key
            fd = os.open(target, os.O_WRONLY | os.O_CREAT | os.O_EXCL | os.O_NOFOLLOW, 0o600)
            with os.fdopen(fd, "w") as handle:
                handle.write(values[key])
                os.fchown(handle.fileno(), 1000, 1000)
                os.fchmod(handle.fileno(), 0o400)
        link = base / "next"
        if link.exists() or link.is_symlink():
            raise ValueError("Unexpected pending generation")
        link.symlink_to(generation.name)
        os.replace(link, base / "current")
    except Exception:
        shutil.rmtree(generation)
        raise
    return generation

def main():
    # Compatibility entry point: Bitwarden retired; never contact an external manager.
    print("Use the systemd encrypted-credential installer.", file=sys.stderr)
    return 78

if __name__ == "__main__":
    sys.exit(main())
