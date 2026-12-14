#!/usr/bin/python3
# MAUVA managed host credentials v1
"""Administrative creation of a NEW encrypted credential; never replaces a file."""
import getpass
import os
from pathlib import Path
import resource
import subprocess
import sys
KEYS=("RESEND_API_KEY","TURNSTILE_SECRET","CONTACT_TO","RESEND_FROM")
def main():
 if os.geteuid()!=0 or len(sys.argv) not in (3,4) or sys.argv[1] not in ("staging","production") or sys.argv[2] not in KEYS: return 77
 resource.setrlimit(resource.RLIMIT_CORE,(0,0));os.umask(0o077)
 if len(sys.argv)==4 and sys.argv[3]!="--next":return 64
 root=Path("/etc/mauva-secrets")/sys.argv[1];target=root/(sys.argv[2]+".cred"+(".next" if len(sys.argv)==4 else ""))
 for p in (root,*root.parents):
  s=p.lstat()
  if p.is_symlink() or s.st_uid!=0 or s.st_mode & 0o022: raise ValueError("Unsafe path")
 if root.stat().st_mode & 0o077 or target.exists() or target.is_symlink(): raise ValueError("Existing credential or unsafe directory")
 if not sys.stdin.isatty(): raise ValueError("Interactive terminal required")
 value=getpass.getpass("Credential (hidden, never saved in plaintext): ")
 if not value or len(value)>8192 or any(c in value for c in "\r\n\0"): raise ValueError("Invalid value")
 encrypted=subprocess.run(["/usr/bin/systemd-creds","encrypt","--with-key=host","--name="+sys.argv[2],"-","-"],input=value.encode(),capture_output=True,check=True,timeout=15).stdout
 fd=os.open(target,os.O_WRONLY|os.O_CREAT|os.O_EXCL|os.O_NOFOLLOW,0o600)
 with os.fdopen(fd,"wb") as out: out.write(encrypted)
 print("Encrypted credential created; no existing credential replaced.")
 return 0
if __name__=="__main__":
 try:sys.exit(main())
 except Exception:
  print("Credential creation failed; inspect metadata privately.",file=sys.stderr);sys.exit(1)
