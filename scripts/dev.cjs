const { spawn } = require('node:child_process');
const { spawnSync } = require('node:child_process');
const http = require('node:http');
const path = require('node:path');

const root = path.resolve(__dirname, '..');
const isWindows = process.platform === 'win32';
const electronBin = path.join(root, 'node_modules', '.bin', isWindows ? 'electron.cmd' : 'electron');
const maxBin = path.join(root, 'node_modules', '.bin', isWindows ? 'max.cmd' : 'max');
const tscBin = path.join(root, 'node_modules', '.bin', isWindows ? 'tsc.cmd' : 'tsc');
const devUrl = 'http://127.0.0.1:8000';

function run(command, args, options = {}) {
  return spawn(command, args, {
    cwd: root,
    stdio: options.stdio ?? 'inherit',
    shell: isWindows,
    env: {
      ...process.env,
      ...options.env
    }
  });
}

const initialBuild = spawnSync(tscBin, ['-p', 'tsconfig.electron.json'], {
  cwd: root,
  stdio: 'inherit',
  shell: isWindows
});

if (initialBuild.status !== 0) {
  process.exit(initialBuild.status ?? 1);
}

const tscWatch = run(tscBin, ['-p', 'tsconfig.electron.json', '--watch', '--preserveWatchOutput']);
const max = run(maxBin, ['dev', '--host', '127.0.0.1', '--port', '8000']);

waitForUmi().then(() => {
  run(electronBin, ['.'], {
    env: {
      DEV_SERVER_URL: devUrl
    }
  });
});

process.on('SIGINT', () => {
  tscWatch.kill();
  max.kill();
  process.exit(0);
});

function waitForUmi() {
  return new Promise((resolve) => {
    const poll = () => {
      const request = http.get(devUrl, (response) => {
        response.resume();
        resolve();
      });

      request.on('error', () => {
        setTimeout(poll, 250);
      });
    };

    poll();
  });
}
