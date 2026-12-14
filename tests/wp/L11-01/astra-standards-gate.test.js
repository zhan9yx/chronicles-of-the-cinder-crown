import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  auditAstraStandards,
  auditCssContent,
  auditEngineJsContent,
  auditTextHygiene,
  auditUiJsContent,
  THEME_ENTRY_MAX_BYTES,
  THEME_ENTRY_WARN_BYTES,
} from '../../../scripts/engineering/check-astra-standards.mjs';

const REPO_ROOT = fileURLToPath(new URL('../../../', import.meta.url));
const CLI_SCRIPT = path.resolve(REPO_ROOT, 'scripts/engineering/check-astra-standards.mjs');

function runGateCli(args = []) {
  return spawnSync(process.execPath, [CLI_SCRIPT, ...args], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
  });
}

function withTempFixtures(filesMap, fn) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'astra-gate-test-'));
  try {
    for (const [relPath, content] of Object.entries(filesMap)) {
      const fullPath = path.join(tmpDir, relPath);
      fs.mkdirSync(path.dirname(fullPath), { recursive: true });
      fs.writeFileSync(fullPath, content, 'utf8');
    }
    return fn(tmpDir);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

test('Real repository passes Astra standards gate in default, --strict, --json, and path-targeted modes', () => {
  const resDefault = runGateCli([]);
  assert.equal(resDefault.status, 0, `Default CLI failed:\n${resDefault.stdout}\n${resDefault.stderr}`);
  assert.match(resDefault.stdout, /\[check-astra-standards\] PASS/);
  assert.match(resDefault.stdout, /errors=0, warnings=0/);

  const resStrict = runGateCli(['--strict', '--json']);
  assert.equal(resStrict.status, 0, `Strict CLI failed:\n${resStrict.stdout}\n${resStrict.stderr}`);
  const parsed = JSON.parse(resStrict.stdout);
  assert.equal(parsed.ok, true);
  assert.equal(parsed.strict, true);
  assert.equal(parsed.errorCount, 0);
  assert.equal(parsed.warnCount, 0);
  assert.ok(parsed.filesScanned >= 50, `Expected >= 50 scanned files, got ${parsed.filesScanned}`);

  const resTargeted = runGateCli([
    'src/ui/SvgIconsAndTheme.css',
    'src/ui/design',
    'src/ui/panels',
    'src/engine/WarmLightPool.js',
    'src/engine/RenderBudget.js',
    'src/engine/SceneRenderer3D.js',
  ]);
  assert.equal(resTargeted.status, 0, `Targeted CLI failed:\n${resTargeted.stdout}\n${resTargeted.stderr}`);
});

test('Standards handbook documents all four required Astra domains and 10-point PR checklist', () => {
  const handbookPath = path.resolve(REPO_ROOT, 'docs/ASTRA_UI_AND_PERF_ENGINEERING_STANDARDS.md');
  assert.ok(fs.existsSync(handbookPath), 'Standards handbook must exist');
  const md = fs.readFileSync(handbookPath, 'utf8');
  for (const required of [
    '--cc-night',
    '--cc-paper',
    '--cc-rust',
    '--cc-ochre',
    'SvgIconsAndTheme.css',
    'backdrop-filter',
    'WarmLightPool',
    'DirtyShadowTracker',
    'VoxelCraftKernel',
    'RenderBudget',
    'ResourceScope',
    'npm run eng:astra-standards',
  ]) {
    assert.ok(md.includes(required), `Handbook missing required topic: ${required}`);
  }
});

test('CSS hygiene detects backdrop-filter, blur(), unauthorized !important, and SvgIconsAndTheme.css bloat', () => {
  withTempFixtures(
    {
      'src/ui/design/bad-glass.css': `
        .bad-modal {
          backdrop-filter: blur(8px);
          color: var(--cc-salt) !important;
        }
      `,
      'src/ui/design/bad-filter.css': `
        .foggy-card { filter: blur(4px); }
      `,
      'src/ui/design/accessibility.css': `
        .bad-override { opacity: 1 !important; }
        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `,
      'src/ui/SvgIconsAndTheme.css': `/* bloated entry */\n${'.a{color:#fff}\n'.repeat(2500)}`,
    },
    (tmpDir) => {
      const cliRes = runGateCli(['--json', path.join(tmpDir, 'src/ui')]);
      assert.notEqual(cliRes.status, 0, 'CLI must exit non-zero on CSS violations');
      const report = JSON.parse(cliRes.stdout);
      assert.equal(report.ok, false);
      assert.ok(report.byRule.css_no_blur_or_backdrop >= 2);
      assert.ok(report.byRule.css_no_unauthorized_important >= 2);
      assert.equal(report.byRule.css_theme_entry_size_budget, 1);

      // Verify accessibility.css authorized reduced-motion block alone passes
      const a11yOk = auditCssContent(
        `@media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
            transition-duration: 0.01ms !important;
            scroll-behavior: auto !important;
          }
        }`,
        'src/ui/design/accessibility.css'
      );
      assert.equal(a11yOk.length, 0);
    }
  );

  // Verify --strict upgrades SvgIconsAndTheme.css 24KB..32KB warning into failure
  withTempFixtures(
    {
      'src/ui/SvgIconsAndTheme.css': '/* pad */\n' + 'x'.repeat(THEME_ENTRY_WARN_BYTES + 1024),
    },
    (tmpDir) => {
      const target = path.join(tmpDir, 'src/ui/SvgIconsAndTheme.css');
      assert.ok(fs.statSync(target).size < THEME_ENTRY_MAX_BYTES);
      const normalRes = runGateCli([target]);
      assert.equal(normalRes.status, 0, 'Normal mode should warn without failing between 24KB and 32KB');
      const strictRes = runGateCli(['--strict', target]);
      assert.notEqual(strictRes.status, 0, '--strict must fail on SvgIconsAndTheme.css size warning');
    }
  );
});

test('UI anti-regression detects verbose [Esc] close labels, lit/unlit checklists, runtime <style>, and JS blur', () => {
  withTempFixtures(
    {
      'src/ui/panels/BadModal.js': `
        export function renderBadModal() {
          const s = document.createElement('style');
          return \`
            <div style="backdrop-filter: blur(8px)">
              <span>已点亮 3 / 54 ｜ 未点亮 51</span>
              <button>合上卷宗 [Esc]</button>
              <button>合上手札 [Esc]</button>
              <button>合上终卷 [Esc]</button>
            </div>
          \`;
        }
      `,
    },
    (tmpDir) => {
      const cliRes = runGateCli(['--json', path.join(tmpDir, 'src/ui/panels/BadModal.js')]);
      assert.notEqual(cliRes.status, 0, 'CLI must fail on UI anti-regression fixture');
      const report = JSON.parse(cliRes.stdout);
      assert.equal(report.ok, false);
      assert.equal(report.byRule.ui_no_verbose_esc_close, 3);
      assert.equal(report.byRule.ui_no_checklist_lit_unlit, 1);
      assert.equal(report.byRule.ui_no_runtime_style_injection, 1);
      assert.equal(report.byRule.ui_no_js_blur_or_backdrop, 1);
    }
  );

  // Valid DOM element .blur() method call must NOT false-positive
  const cleanDomBlur = auditUiJsContent(
    `export function dismissFocus(inputEl) { inputEl.blur(); }`,
    'src/ui/hud/CleanFocus.js'
  );
  assert.equal(cleanDomBlur.length, 0);
});

test('Engine anti-regression detects PointLight in WarmLightPool, RenderBudget floor override, and broken shadow invariants', () => {
  const realWarmPool = fs.readFileSync(path.resolve(REPO_ROOT, 'src/engine/WarmLightPool.js'), 'utf8');
  const badWarmPool =
    realWarmPool +
    `\nexport function badHack(scene) { scene.add(new THREE.PointLight(0xffaa44, 2, 8)); }\n`;

  const realRenderBudget = fs.readFileSync(path.resolve(REPO_ROOT, 'src/engine/RenderBudget.js'), 'utf8');
  const badRenderBudget = realRenderBudget.replace(
    'const clamped = budgetMaxDpr;',
    'const floorDpr = Math.min(preset.minDpr, dprByDevice);\n    const clamped = Math.max(floorDpr, budgetMaxDpr);'
  );

  const realSceneRenderer = fs.readFileSync(path.resolve(REPO_ROOT, 'src/engine/SceneRenderer3D.js'), 'utf8');
  const badSceneRenderer = realSceneRenderer
    .replace(
      'this.sunLight.updateMatrixWorld(true);',
      'this.sunLight.updateMatrixWorld(true);\n    this.sunLight.shadow.updateMatrices(this.sunLight);'
    )
    .replace(
      'shadowMap.autoUpdate = false;',
      'shadowMap.autoUpdate = true;'
    )
    .replace(
      'this.renderer.setPixelRatio(initViewport.effectiveDpr);',
      'this.renderer.setPixelRatio(window.devicePixelRatio);'
    );

  withTempFixtures(
    {
      'src/engine/WarmLightPool.js': badWarmPool,
      'src/engine/RenderBudget.js': badRenderBudget,
      'src/engine/SceneRenderer3D.js': badSceneRenderer,
    },
    (tmpDir) => {
      const cliRes = runGateCli(['--json', path.join(tmpDir, 'src/engine')]);
      assert.notEqual(cliRes.status, 0, 'CLI must fail on engine regression fixtures');
      const report = JSON.parse(cliRes.stdout);
      assert.equal(report.ok, false);
      assert.equal(report.byRule.engine_warm_light_pool_no_point_light, 1);
      assert.equal(report.byRule.engine_render_budget_pixel_ceiling, 1);
      assert.equal(report.byRule.engine_scene_renderer_atomic_shadow_commit, 1);
      assert.ok(report.byRule.engine_scene_renderer_no_forced_shadow_autoupdate >= 1);
      assert.equal(report.byRule.engine_no_raw_dpr_bypass, 1);
    }
  );

  // Direct unit check on stripped-down broken WarmLightPool missing contract symbols
  const brokenPoolIssues = auditEngineJsContent(
    `export class WarmLightPool { constructor() { this.p = new PointLight(); } }`,
    'src/engine/WarmLightPool.js'
  );
  assert.ok(brokenPoolIssues.some((x) => x.ruleId === 'engine_warm_light_pool_no_point_light'));
  assert.ok(brokenPoolIssues.some((x) => x.ruleId === 'engine_warm_light_pool_contract'));
});

test('Text hygiene detects Unicode emoji and spaced middle-dot while permitting tight middle-dot', () => {
  const fireEmoji = String.fromCodePoint(0x1f525);
  const spacedDot = `灰帆港 \u00b7 港门`;
  const tightDot = `首持\u00b7索林`;

  const badIssues = auditTextHygiene(
    `export const A = "${fireEmoji} 烬冠";\nexport const B = "${spacedDot}";\n`,
    'src/ui/panels/BadCopy.js'
  );
  assert.equal(badIssues.filter((x) => x.ruleId === 'text_no_unicode_emoji').length, 1);
  assert.equal(badIssues.filter((x) => x.ruleId === 'text_no_spaced_middle_dot').length, 1);

  const okIssues = auditTextHygiene(
    `export const C = "${tightDot}";\n`,
    'src/ui/panels/GoodCopy.js'
  );
  assert.equal(okIssues.length, 0);

  // Full repo fixture root audit confirms auditAstraStandards API works cleanly
  const fullRepo = auditAstraStandards({ rootDir: REPO_ROOT, strict: true });
  assert.equal(fullRepo.ok, true);
  assert.equal(fullRepo.errorCount, 0);
  assert.equal(fullRepo.warnCount, 0);
});
