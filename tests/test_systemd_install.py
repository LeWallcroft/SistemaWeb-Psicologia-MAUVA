"""Disposable Linux container only: writes synthetic /etc paths, never run on VPS."""
import importlib.util
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

class Install(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.bundle=Path("/root/mauva-test-bundle")
  shutil.copytree("infra",cls.bundle/"infra")
  shutil.copy("compose.staging.yaml",cls.bundle/"compose.staging.yaml")
  for p in [cls.bundle,*cls.bundle.rglob("*")]:
   p.chmod(0o755 if p.is_dir() else 0o644)
  def load(name,file):
   spec=importlib.util.spec_from_file_location(name,file);mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod);return mod
  cls.inst=load("installer",cls.bundle/"infra/secrets/install.py")
  cls.helper=load("helper",cls.bundle/"infra/secrets/systemd_secrets.py")
  subprocess.run(["systemd-creds","setup"],check=True,capture_output=True)
  for env in ("staging","production"):
   root=Path("/etc/mauva-secrets")/env;root.mkdir(parents=True,mode=0o700)
   root.parent.chmod(0o700)
   for key in cls.helper.KEYS:
    subprocess.run(["systemd-creds","encrypt","--with-key=host","--name="+key,"-",str(root/(key+".cred"))],input=b"synthetic-initial",check=True,capture_output=True)
    (root/(key+".cred")).chmod(0o600)
  Path("/etc/systemd/system/docker.service").write_text("[Service]\nExecStart=/bin/true\n")
  cls.realrun=staticmethod(subprocess.run)
 def fake_subprocess(self,args,**kw):
  if args[:2]==["/usr/bin/docker","ps"]:
   return subprocess.CompletedProcess(args,0,stdout=b"")
  return self.realrun(args,**kw)
 def fake_control(self,args):
  if args[0]=="/usr/bin/systemctl":
   if args[1] in ("restart","start") and args[2].startswith("mauva-secrets@") :
    env=args[2].split("@")[1].split(".")[0]
    base=Path("/run/mauva-secrets")/env
    base.mkdir(parents=True,exist_ok=True,mode=0o700)
    base.chmod(0o700)
    with tempfile.TemporaryDirectory(dir=base) as raw:
     for key in self.helper.KEYS:
      self.realrun(["systemd-creds","decrypt","--name="+key,str(Path("/etc/mauva-secrets")/env/(key+".cred")),str(Path(raw)/key)],check=True,capture_output=True)
     self.helper.publish(base,Path(raw))
   return
  self.realrun(args,check=True,capture_output=True)
 def test_installer_idempotent_and_environments(self):
  for env in ("staging","production"):
   root=Path("/etc/mauva-secrets")/env
   before={p.name:p.read_bytes() for p in root.iterdir()}
   with patch.object(sys,"argv",["install.py",env]),patch.object(self.inst,"run",side_effect=self.fake_control),patch.object(self.inst.subprocess,"run",side_effect=self.fake_subprocess):
    self.assertEqual(self.inst.main(),0);self.assertEqual(self.inst.main(),0)
   self.assertEqual(before,{p.name:p.read_bytes() for p in root.iterdir()})
   self.helper.runtime_check(Path("/run/mauva-secrets")/env)
 def test_missing_and_revoked_fail(self):
  self.assertRaises(FileNotFoundError,self.helper.verify_ciphertexts,"missing")
  root=Path("/etc/mauva-secrets/staging");(root/"REVOKED").touch(mode=0o600)
  with self.assertRaises(ValueError):self.helper.verify_ciphertexts("staging")
  (root/"REVOKED").unlink()
 def test_rotation_revocation_and_recovery(self):
  root=Path("/etc/mauva-secrets/staging")
  for key in self.helper.KEYS:
   self.realrun(["systemd-creds","encrypt","--with-key=host","--name="+key,"-",str(root/(key+".cred.next"))],input=b"synthetic-rotated",check=True,capture_output=True)
   (root/(key+".cred.next")).chmod(0o600)
  def controller(args):
   if args[0]=="/usr/bin/systemctl":
    if args[1]=="stop" and args[2].startswith("mauva-secrets@"):
     shutil.rmtree("/run/mauva-secrets/staging",ignore_errors=True)
    self.fake_control(args)
   else:self.realrun(args,check=True,capture_output=True)
  with patch.object(self.helper,"command",side_effect=controller),patch.object(sys,"argv",["helper","rotate","staging"]):
   self.assertEqual(self.helper.main(),0)
  self.assertTrue(list(root.glob("encrypted-backup-*")))
  self.helper.runtime_check(Path("/run/mauva-secrets/staging"))
  with patch.object(self.helper,"command",side_effect=controller),patch.object(sys,"argv",["helper","revoke","staging"]):
   self.assertEqual(self.helper.main(),0)
  self.assertTrue((root/"REVOKED").exists())
  self.assertFalse(Path("/run/mauva-secrets/staging").exists())
  with self.assertRaises(ValueError):self.helper.verify_ciphertexts("staging")
  (root/"REVOKED").unlink()
  self.fake_control(["/usr/bin/systemctl","start","mauva-secrets@staging.service"])
  self.helper.runtime_check(Path("/run/mauva-secrets/staging"))
 def test_unit_order_and_policy(self):
  service=(self.bundle/"infra/secrets/mauva-api@.service").read_text()
  self.assertIn("After=docker.service mauva-secrets@%i.service",service)
  self.assertIn("BindsTo=mauva-secrets@%i.service docker.service",service)
  self.assertIn('restart: "no"',(self.bundle/"infra/secrets/compose.systemd.yaml").read_text())
  self.assertIn("LimitCORE=0",service)
if __name__=="__main__":
 if Path("/run/systemd/system").exists(): raise SystemExit("Do not run synthetic installer tests on a live systemd host")
 unittest.main()
