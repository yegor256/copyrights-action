/**
 * SPDX-FileCopyrightText: Copyright (c) 2024-2026 Yegor Bugayenko
 * SPDX-License-Identifier: MIT
 */

const os = require('os');
const path = require('path');
const assert = require('assert');
const { spawnSync } = require('child_process');
const fs = require('fs');

run = (env) => spawnSync(
  'node', [path.resolve('./src/copyrights.js')],
  {
    encoding : 'utf8',
    env: { ...process.env, ...env }
  }
)

runSync = (env) => run(env).stdout;

describe('copyrights', () => {
  it('finds no errors', (done) => {
    const stdout = runSync({});
    assert(stdout.includes('Errors not found'), stdout);
    done();
  });

  it('finds errors', (done) => {
    fs.mkdtemp(path.join(os.tmpdir(), 'copyrights-'), (err, folder) => {
      if (err) {
        throw err;
      }
      fs.writeFileSync(path.resolve(folder, 'LICENSE.txt'), 'Copyright 2024-2025');
      fs.writeFileSync(path.resolve(folder, '.hello.js'), 'no copyright');
      const stdout = runSync({'GITHUB_WORKSPACE': folder});
      assert(stdout.includes('Errors: '), stdout);
      done();
    });
  });

  it('ignores directories', (done) => {
    fs.mkdtemp(path.join(os.tmpdir(), 'copyrights-'), (err, folder) => {
      if (err) {
        throw err;
      }
      fs.writeFileSync(path.resolve(folder, 'LICENSE.txt'), 'Copyright 2024-2025');
      fs.mkdirSync(path.resolve(folder, 'subdir'));
      fs.writeFileSync(path.resolve(folder, 'file.js'), 'Copyright 2024-2025');
      const stdout = runSync({'GITHUB_WORKSPACE': folder, 'INPUT_GLOBS': '**'});
      assert(stdout.includes('Errors not found'), stdout);
      assert(stdout.includes('OK: file.js'), stdout);
      assert(!stdout.includes('subdir'), stdout);
      done();
    });
  });
});

describe('copyrights CRLF', () => {
  it('accepts CRLF licenses', (done) => {
    fs.mkdtemp(path.join(os.tmpdir(), 'copyrights-'), (err, folder) => {
      if (err) {
        throw err;
      }
      fs.writeFileSync(path.resolve(folder, 'LICENSE.txt'), 'Copyright 2024-2025\r\n');
      fs.writeFileSync(path.resolve(folder, 'hello.js'), '// Copyright 2024-2025\n');
      const { stdout, status } = run({'GITHUB_WORKSPACE': folder});
      assert.strictEqual(status, 0, stdout);
      assert(stdout.includes('Errors not found'), stdout);
      assert(stdout.includes('OK: hello.js'), stdout);
      done();
    });
  });
});
