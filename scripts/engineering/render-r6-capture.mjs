import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { fileURLToPath } from 'node:url';

// A GDScript runtime error does not necessarily make Godot exit nonzero.
// Require this run's completion messages even when snapshots already exist.
export async function captureHeadless(options, receipts) {
  const child = spawn(process.env.GODOT_BIN || 'godot', ['--headless', '--path', 'godot', ...options], {
    cwd: fileURLToPath(new URL('../../', import.meta.url)), stdio: ['ignore', 'pipe', 'pipe'],
  });
  let out = '';
  let err = '';
  child.stdout.setEncoding('utf8').on('data', text => { process.stdout.write(text); out += text; });
  child.stderr.setEncoding('utf8').on('data', text => { process.stderr.write(text); err += text; });
  const [status, signal] = await once(child, 'close');
  assert.equal(status, 0, 'Godot failed: ' + (signal ?? status));
  // macOS certificate discovery can fail in this sandbox before scene startup.
  const diagnostics = err.replace(/^ERROR: Condition "ret != noErr" is true\. Returning: ""\r?\n\s+at: get_system_ca_certificates \(platform\/macos\/os_macos\.mm:\d+\)$/gm, '');
  assert.doesNotMatch(diagnostics, /^(?:SCRIPT )?ERROR:/m, 'Godot reported capture errors');
  for (const receipt of receipts) {
    assert(out.split('\n').some(line => line.startsWith(receipt + ' ')), 'Missing capture receipt: ' + receipt);
  }
}
