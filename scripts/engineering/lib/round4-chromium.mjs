import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { buildV05Webgl2Html, collectSnapshotGlbBindings } from '../render-v05-desktop-proof.mjs';
import { resolvePlaywrightRuntime, resolveThreeRoot } from '../render-desktop-fp-proof.mjs';

const RUNNER = String.raw`
import json, sys
from playwright.sync_api import sync_playwright

cfg = json.load(sys.stdin)
results = []
args = [
    '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
    '--allow-file-access-from-files', '--disable-background-networking',
]
with sync_playwright() as playwright:
    browser = playwright.chromium.launch(
        headless=True, executable_path=cfg['exe'], args=args,
    )
    for entry in cfg['entries']:
        context = browser.new_context(viewport=cfg['viewport'], device_scale_factor=1, offline=True)
        page = context.new_page()
        errors = []
        page.on('pageerror', lambda error: errors.append(str(error)))
        page.on('console', lambda message: errors.append(message.text) if message.type == 'error' else None)
        page.goto(cfg['url'], wait_until='domcontentloaded', timeout=60000)
        page.wait_for_function('window.__v05Ready === true', timeout=60000)
        world = page.evaluate('([world, id]) => window.__v05InitWorld(world, id)', [entry['world'], entry['shot']['id']])
        frame = page.evaluate('shot => window.__v05RenderShot(shot)', entry['shot'])
        if world['materialErrors'] or errors:
            raise RuntimeError(f"{entry['shot']['id']} replay errors: {world['materialErrors'][:5]} {errors[:5]}")
        page.screenshot(path=entry['output'], type='png', animations='disabled', timeout=120000)
        results.append({'id': entry['shot']['id'], 'world': world, 'frame': frame})
        context.close()
    browser.close()
json.dump(results, sys.stdout)
`;

function localGlbBindings(dump, root, index, registry) {
  const bindings = collectSnapshotGlbBindings(dump, [root], index, registry);
  for (const asset of [...bindings.glbInstances, ...bindings.instancedGlbBatches]) {
    const assetIndex = new URLSearchParams(asset.url.split('?')[1]).get('id');
    asset.url = `./glbs/${assetIndex}.glb`;
  }
  return bindings;
}

function runHeadless(runtime, input) {
  return new Promise((resolve, reject) => {
    const task = spawn(runtime.pythonBin, ['-c', RUNNER], { stdio: ['pipe', 'pipe', 'pipe'] });
    const out = [];
    const errors = [];
    task.stdout.on('data', (data) => out.push(data));
    task.stderr.on('data', (data) => errors.push(data));
    task.once('error', reject);
    task.once('close', (code) => {
      if (code !== 0) {
        reject(new Error(`Headless Chromium could not render the live exports:\n${Buffer.concat(errors)}`));
        return;
      }
      try {
        resolve(JSON.parse(Buffer.concat(out).toString('utf8')));
      } catch (error) {
        reject(error);
      }
    });
    task.stdin.on('error', reject);
    task.stdin.end(JSON.stringify(input));
  });
}

export async function renderRound4Chromium({ records, root, dir, width, height }) {
  const runtime = resolvePlaywrightRuntime();
  if (!runtime.available || !runtime.isHeadlessShell) {
    throw new Error('Round 4 replay requires Playwright Python and chrome-headless-shell');
  }
  const three = resolveThreeRoot([root]);
  if (!three) throw new Error('Three.js is missing in node_modules');
  const index = new Map();
  const registry = [];
  for (const name of ['vendor', 'dump', 'glbs']) fs.mkdirSync(path.join(dir, name));
  fs.symlinkSync(three, path.join(dir, 'vendor/three'), 'dir');
  for (const [target, source] of Object.entries({
    'tokens.css': 'src/ui/design/tokens.css',
    'freeport-hud-overlay.css': 'scripts/engineering/lib/freeport-hud-overlay.css',
    'v06-proof-lighting.mjs': 'scripts/engineering/v06-proof-lighting.mjs',
    'v07-proof-materials.mjs': 'scripts/engineering/v07-proof-materials.mjs',
  })) fs.symlinkSync(path.join(root, source), path.join(dir, target));
  const htmlPath = path.join(dir, 'replay.html');
  fs.writeFileSync(htmlPath, buildV05Webgl2Html({ fileReplay: true }));

  const entries = records.map(({ id, dump, camera, lighting, binaryPath }) => {
    const binary = `dump/${id}.bin`;
    fs.symlinkSync(binaryPath, path.join(dir, binary));
    const bindings = localGlbBindings(dump, root, index, registry);
    return {
      output: path.join(dir, `${id}.png`),
      world: {
        binaryUrl: `./${binary}`,
        arrayMeshes: dump.array_meshes,
        multiMeshes: dump.multimeshes,
        glbInstances: bindings.glbInstances,
        instancedGlbBatches: bindings.instancedGlbBatches,
        materialManifest: dump.material_manifest,
        omniLights: lighting.lights,
      },
      shot: {
        id,
        width,
        height,
        noHud: true,
        mode: 'explore',
        lightingMode: 'diagnostic',
        camPos: camera.eye,
        camTarget: camera.eye.map((p, i) => p + camera.forward[i]),
        cameraMatrix: camera.matrix,
        fovDeg: camera.fov,
        near: camera.near,
        far: camera.far,
        snapshotContext: {
          effective_lighting: dump.effective_lighting ?? dump.lighting_frame,
          aerial_uniforms: dump.aerial_uniforms,
          sun_dir: dump.sun_dir,
          unsupported_features: dump.unsupported_features,
        },
      },
    };
  });
  for (const [i, file] of registry.entries()) fs.symlinkSync(file, path.join(dir, `glbs/${i}.glb`));
  return runHeadless(runtime, {
    exe: runtime.executablePath,
    url: pathToFileURL(htmlPath).href,
    viewport: { width, height },
    entries,
  });
}
