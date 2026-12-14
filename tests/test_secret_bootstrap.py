import importlib.util
import os
from pathlib import Path
import stat
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import sys
spec = importlib.util.spec_from_file_location("credentials", "infra/secrets/systemd_secrets.py")
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
class Credentials(unittest.TestCase):
 def test_complete_permissions_and_rotation(self):
  with tempfile.TemporaryDirectory(dir="/run") as tmp:
   base=Path(tmp); src=base/"source"; src.mkdir()
   for key in m.KEYS: (src/key).write_bytes(b"synthetic-one")
   a=m.publish(base,src)
   for key in m.KEYS:
    self.assertEqual(stat.S_IMODE((a/key).stat().st_mode),0o400)
    self.assertEqual((a/key).stat().st_uid,1000)
    (src/key).write_bytes(b"synthetic-two")
   b=m.publish(base,src)
   self.assertNotEqual(a,b)
   self.assertEqual((base/"current"/m.KEYS[0]).read_bytes(),b"synthetic-two")
 def test_incomplete_does_not_publish(self):
  with tempfile.TemporaryDirectory(dir="/run") as tmp:
   base=Path(tmp)
   with self.assertRaises(ValueError): m.publish(base,base)
   self.assertFalse((base/"current").exists())
 def test_empty_and_newline_rejected(self):
  for value in (b"",b"synthetic\n",b"bad\0"):
   with self.assertRaises(ValueError): m.validate_values({key:value for key in m.KEYS})
 def test_symlink_rejected(self):
  with tempfile.TemporaryDirectory(dir="/run") as tmp:
   base=Path(tmp); (base/"bad").symlink_to("/etc")
   with self.assertRaises(ValueError): m.trusted(base/"bad")
 def test_uid_and_isolation(self):
  with tempfile.TemporaryDirectory(dir="/run") as tmp:
   base=Path(tmp);src=base/"source";src.mkdir()
   for key in m.KEYS:(src/key).write_bytes(b"synthetic")
   generation=m.publish(base,src)
   # CWD models the bind-mounted directory, bypassing inaccessible host parents.
   def as_user(uid):
    def drop():os.setgid(uid);os.setuid(uid)
    return subprocess.run(["python3","-c","import os; f=os.open('RESEND_API_KEY',os.O_RDONLY);os.close(f)"],cwd=generation,preexec_fn=drop,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode
   self.assertEqual(as_user(1000),0)
   self.assertNotEqual(as_user(1001),0)
   def drop():os.setgid(1000);os.setuid(1000)
   self.assertNotEqual(subprocess.run(["python3","-c","open('RESEND_API_KEY','w')"],cwd=generation,preexec_fn=drop,capture_output=True).returncode,0)
 def test_stop_does_not_require_release_metadata(self):
  reply=subprocess.CompletedProcess([],0,stdout=b"123456abcdef\n")
  with patch.object(sys,"argv",["helper","stop","staging"]),patch.object(m.subprocess,"run",return_value=reply),patch.object(m,"command") as command:
   self.assertEqual(m.main(),0)
   command.assert_called_once_with(["/usr/bin/docker","stop","--time","20","123456abcdef"])
 def test_real_systemd_encryption(self):
  subprocess.run(["systemd-creds","setup"],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
  with tempfile.TemporaryDirectory(dir="/run") as tmp:
   path=Path(tmp)/"RESEND_API_KEY.cred"
   subprocess.run(["systemd-creds","encrypt","--with-key=host","--name=RESEND_API_KEY","-",str(path)],input=b"synthetic-only",check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
   data=subprocess.run(["systemd-creds","decrypt","--name=RESEND_API_KEY",str(path),"-"],check=True,capture_output=True).stdout
   self.assertEqual(data,b"synthetic-only")
   mismatch=subprocess.run(["systemd-creds","decrypt","--name=CONTACT_TO",str(path),"/dev/null"],capture_output=True)
   self.assertNotEqual(mismatch.returncode,0)
   path.write_bytes(b"corrupt-synthetic")
   bad=subprocess.run(["systemd-creds","decrypt","--name=RESEND_API_KEY",str(path),"/dev/null"],capture_output=True)
   self.assertNotEqual(bad.returncode,0)
if __name__=="__main__": unittest.main()
