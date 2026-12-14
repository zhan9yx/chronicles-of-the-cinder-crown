// Run with Vite on 5198 or set PREVIEW_ORIGIN. Requires Playwright + Chromium.
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const out = mkdtempSync(join(tmpdir(), 'cinder-preview-'));
const origin = process.env.PREVIEW_ORIGIN || 'http://127.0.0.1:5198';
const errors = [];
console.log(out);
const browser = await chromium.launch({ headless:true, args:['--enable-unsafe-swiftshader'] });
try {
  const page = await browser.newPage();
  page.on('pageerror', e => errors.push(String(e.stack)));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  page.setDefaultTimeout(10000);
  for (const [width,height] of [[1440,900],[1280,720]]) {
    await page.setViewportSize({width,height});
    for (const view of ['title','creator','hud','combat','journal','roster','estate','coop','dialogue','guild','fishing','cooking','trade']) {
      await page.goto(origin + '/ui-preview.html?chrome=0&view=' + view);
      await page.waitForFunction(v => window.__UI_PREVIEW_READY__ === v, view);
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(380);
      const body = await page.locator('body').innerText();
      console.log(width,view,body.replace(/\s+/g,' ').slice(0,65));
      assert.doesNotMatch(body, /undefined|NaN|hiddenFortune|好感度\s*\d|已点亮|未点亮|图鉴进度|\[Esc\]/i);
      await page.screenshot({path:join(out, width + '-' + view + '.png')});
      if (view === 'hud' || view === 'combat') {
        // Conservative sum of non-nested HUD island bounding boxes, including empty gaps.
        const sizes = await page.evaluate(() => {
          const islands = '.bg3-party-rail,.bg3-action-deck,.bg3-corner-compass,.crpg-hud-realm-crest,.v11-celestial-hud-capsule,.crpg-live-minimap,.v10-party-status-strip,.crpg-location-ribbon-plaque,.bg3-combat-ticker,.bg3-init-ribbon,.bg3-target-plaque,.v18-weather-forecast-floater';
          const boxes = {};
          for (const el of document.querySelectorAll(islands)) {
            if (el.parentElement.closest(islands) || !el.checkVisibility({opacityProperty:true,visibilityProperty:true})) continue;
            const {width:w,height:h} = el.getBoundingClientRect();
            boxes[el.classList[0]] = w*h/(innerWidth*innerHeight);
          }
          return boxes;
        });
        const coverage = Object.values(sizes).reduce((a,b)=>a+b,0);
        console.log(coverage,sizes);
        assert.ok(sizes['bg3-action-deck'] && sizes['bg3-party-rail']);
        if (coverage > (view === 'hud' ? .14 : .22)) errors.push(view + ' coverage ' + coverage);
      }
      if (view === 'journal') {
        await page.locator('[data-w8-action="inspect-provenance"]').nth(1).click();
        await page.locator('[data-provenance-instance="inst_birch_shuttle_02"]').waitFor();
        await page.locator('[data-w8-modal-tab="estate"]').click();
        await page.locator('[data-w8-modal-close]').click();
        await page.locator('.w8-modal-shell').waitFor({state:'hidden'});
      }
      if (view === 'creator') {
        await page.locator('[data-cc-wizard-viewport] canvas').waitFor();
        await page.locator('[data-cc-wiz-rot="28"]').click();
        await page.locator('[data-cc-wiz-step="1"]').click();
        await page.locator('[data-current-step="1"]').waitFor();
      }
    }
  }
  // Compile and submit the real r170 shader programs in a small scene on the Vite origin.
  const programs = await page.evaluate(async () => {
    const {createVoxelPBRMaterial,createVoxelEmissiveMaterial} = await import('/src/engine/VoxelMesherAndShaders.js');
    const {TerrainShaderFactory} = await import('/src/engine/shaders/TerrainShaderFactory.js');
    const {WarmLightPool} = await import('/src/engine/WarmLightPool.js');
    const T = await import('/node_modules/three/build/three.module.js');
    const gl = new T.WebGLRenderer();
    gl.setSize(96,96);
    const scene = new T.Scene(), camera = new T.PerspectiveCamera(48,1,.1,100);
    camera.position.z = 4;
    const pool = new WarmLightPool(scene);
    const factory = new TerrainShaderFactory();
    const box = new T.BoxGeometry(1,1,1);
    const n = box.attributes.position.count;
    box.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3).fill(.8),3));
    for (const id of ['aCavity','aMetal','aVoxelMetal']) box.setAttribute(id,new T.Float32BufferAttribute(new Float32Array(n),1));
    const materials = [createVoxelPBRMaterial(),createVoxelEmissiveMaterial(),...['LOW','MEDIUM','HIGH'].map(t=>factory.getTerrainMaterial(t))];
    const mesh = new T.Mesh(box,materials[0]);
    scene.add(mesh,new T.DirectionalLight(),new T.HemisphereLight());
    const counts = [];
    for (const gain of [0,1,0]) {
      pool.submit(0,0,2);
      pool.beginFrame(scene.position,camera.position,gain,1,.1);
      for (const material of materials) {
        mesh.material = material;
        gl.render(scene,camera);
      }
      counts.push(gl.info.programs.length);
    }
    for (const mat of materials) mat.dispose();
    box.dispose();
    gl.dispose();
    return counts;
  });
  assert.equal(new Set(programs).size,1);
  await page.goto(origin + '/');
  await page.waitForTimeout(3000);
  await page.screenshot({path:join(out,'game.png')});
  assert.deepEqual(errors, []);
} finally {
  if (errors.length) console.error(errors);
  await browser.close();
}
