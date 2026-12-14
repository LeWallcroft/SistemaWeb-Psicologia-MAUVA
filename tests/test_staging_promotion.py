import os, pathlib, subprocess, tempfile, unittest
SCRIPT=str(pathlib.Path("scripts/deploy/promote-staging.sh").resolve())
class Promotion(unittest.TestCase):
 def test_promotion_and_rollback(self):
  with tempfile.TemporaryDirectory() as tmp:
   p=pathlib.Path(tmp);(p/"staging.env").write_text("CONTACT_MODE=disabled\n")
   (p/"bin").mkdir()
   docker=p/"bin/docker"
   docker.write_text("#!/bin/sh\necho \"$MAUVA_WEB_IMAGE $*\" >> \"$TEST_LOG\"\nif [ -f \"$TEST_FAIL\" ] && echo \"$*\" | grep -q 'up -d'; then rm \"$TEST_FAIL\"; exit 1; fi\nexit 0\n")
   docker.chmod(0o755)
   curl=p/"bin/curl";curl.write_text("#!/bin/sh\nexit 0\n");curl.chmod(0o755)
   env=dict(os.environ,PATH=str(p/"bin")+":"+os.environ["PATH"],MAUVA_COMPOSE_ROOT=tmp,TEST_LOG=str(p/"log"),TEST_FAIL=str(p/"fail"))
   old=["a"*40,"sha256:"+"b"*64,"sha256:"+"c"*64]
   new=["d"*40,"sha256:"+"e"*64,"sha256:"+"f"*64]
   run=lambda args:subprocess.run(["bash",SCRIPT,"staging",*args],env=env,capture_output=True)
   first=run(old)
   self.assertEqual(first.returncode,0,first.stderr.decode())
   state=(p/".deploy/staging.current").read_text()
   (p/"fail").touch()
   self.assertNotEqual(run(new).returncode,0)
   self.assertEqual((p/".deploy/staging.current").read_text(),state)
   self.assertIn("mauva-web@"+old[1],(p/"log").read_text())
   self.assertNotEqual(run([old[0],"latest",old[2]]).returncode,0)
if __name__=="__main__":unittest.main()
