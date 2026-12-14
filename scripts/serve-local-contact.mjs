import { spawn } from 'node:child_process';

const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run this script through npm run so npm_execpath is available.');

function run(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: 'inherit', ...options });
    child.once('error', reject);
    child.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`${command} exited with code ${code}`)));
  });
}

await run(process.execPath, [npmCli, 'run', 'build'], { env: { ...process.env, PUBLIC_CONTACT_MODE: 'mock' } });
const server = spawn(process.execPath, [
  'node_modules/wrangler/bin/wrangler.js',
  'dev', '--config', 'wrangler.jsonc', '--env', 'local', '--local', '--ip', '127.0.0.1', '--port', '4322',
], { stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => server.kill(signal));
await new Promise((resolve, reject) => {
  server.once('error', reject);
  server.once('exit', (code) => code === 0 ? resolve() : reject(new Error(`wrangler dev exited with code ${code}`)));
});
