#!/usr/bin/env node
/**
 * V05 Historical Freeport at Sundown UI 1:1 Parity Comparison Sheet Renderer
 *
 * Strictly Headless Chromium (`headless=True`, zero desktop windows, zero Dock bounces).
 * Renders our restored v0.5.0 Title, Live 3D Explore HUD (over real WebGL2 Hydro-Mill courtyard),
 * and Bound-Folio Journal Modal, then composites a crisp 3-row x 2-column comparison PNG:
 *   Row 1: Historical astra_ui_showcase/01_title.png       vs Restored v0.5.0 Title
 *   Row 2: Historical astra_ui_showcase/03_hud_explore.png vs Restored v0.5.0 Live Explore HUD
 *   Row 3: Historical astra_ui_showcase/05_journal.png     vs Restored v0.5.0 Journal Folio
 *
 * Outputs:
 *   - scratch/v05_ui_parity_compare.png
 *   - /Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546/v05_ui_parity_compare.png (if parent brain dir exists)
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  buildDemoCourtyardScene,
  renderShotsWebgl2,
  resolvePlaywrightRuntime,
  resolveRepoRoots,
} from './render-desktop-fp-proof.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const BRAIN_DIR = '/Users/yixuan.zhang/.gemini/antigravity/brain/d9b72b3c-9d6d-4266-981f-92a902c7d546';
const DEFAULT_HIST_DIR = path.join(BRAIN_DIR, 'astra_ui_showcase');

function resolveHistoricalDir() {
  const candidates = [
    path.join(REPO_ROOT, 'astra_ui_showcase'),
    DEFAULT_HIST_DIR,
  ];
  for (const d of candidates) {
    if (fs.existsSync(path.join(d, '01_title.png'))) return d;
  }
  throw new Error('Historical astra_ui_showcase PNGs not found');
}

function toDataUri(absPath) {
  const buf = fs.readFileSync(absPath);
  return `data:image/png;base64,${buf.toString('base64')}`;
}

async function compositeSideBySideSheet({ rows, outPaths }) {
  const pw = resolvePlaywrightRuntime();
  if (!pw.available) throw new Error(`Playwright unavailable: ${pw.reason}`);

  const cellW = 960;
  const cellH = 570;
  const pad = 22;
  const headerH = 66;
  const rowLabelH = 34;
  const sheetW = pad * 3 + cellW * 2;
  const sheetH = headerH + pad + rows.length * (rowLabelH + cellH + pad);

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<style>
  * { box-sizing: border-box; }
  html, body {
    margin: 0; padding: 0;
    width: ${sheetW}px; height: ${sheetH}px;
    background: #07161e;
    color: #fff4d9;
    font-family: "PingFang SC", "Noto Sans CJK SC", -apple-system, sans-serif;
    overflow: hidden;
  }
  .hdr {
    height: ${headerH}px;
    padding: 0 ${pad}px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #091c25;
    border-bottom: 2px solid #d7b272;
  }
  .hdr h1 {
    margin: 0;
    font-family: "Songti SC", "STSong", serif;
    font-size: 24px;
    letter-spacing: 0.08em;
    color: #fff4d9;
  }
  .hdr span {
    font-size: 13px;
    color: #ffcf8c;
    letter-spacing: 0.06em;
  }
  .grid {
    padding: ${pad}px;
    display: flex;
    flex-direction: column;
    gap: ${pad}px;
  }
  .row {
    display: grid;
    grid-template-columns: ${cellW}px ${cellW}px;
    gap: ${pad}px;
  }
  .card {
    background: #0b202a;
    border: 1px solid rgba(180, 222, 212, 0.25);
    border-radius: 4px;
    overflow: hidden;
  }
  .cap {
    height: ${rowLabelH}px;
    padding: 0 14px;
    display: flex;
    align-items: center;
    justify-content: space-between;
    background: #0f2935;
    border-bottom: 1px solid rgba(255, 207, 140, 0.28);
    font-size: 13px;
    font-weight: 700;
  }
  .cap--hist { color: #b2c9ca; }
  .cap--v05 { color: #ffcf8c; }
  .cap small { font-weight: 500; color: #8de1cf; font-size: 11.5px; }
  .card img {
    width: ${cellW}px;
    height: ${cellH}px;
    object-fit: cover;
    display: block;
    background: #051218;
  }
</style>
</head>
<body>
  <header class="hdr">
    <h1>V05 Freeport at Sundown UI 1:1 Historical Parity Sheet</h1>
    <span>Left: Historical Approved (a8125030) / Right: Restored v0.5.0 (Real WebP Portraits + 756 Voxel Atlas)</span>
  </header>
  <main class="grid">
    ${rows.map((r) => `
      <section class="row">
        <div class="card">
          <div class="cap cap--hist"><span>${r.leftTitle}</span><small>Reference a8125030</small></div>
          <img src="${toDataUri(r.leftPath)}" alt="${r.leftTitle}"/>
        </div>
        <div class="card">
          <div class="cap cap--v05"><span>${r.rightTitle}</span><small>${r.rightMeta}</small></div>
          <img src="${toDataUri(r.rightPath)}" alt="${r.rightTitle}"/>
        </div>
      </section>
    `).join('')}
  </main>
</body>
</html>`;

  const tmpHtml = path.join(os.tmpdir(), `v05_parity_sheet_${Date.now()}.html`);
  fs.writeFileSync(tmpHtml, html, 'utf8');

  const pyRunner = `
import json, sys
from playwright.sync_api import sync_playwright

cfg = json.loads(sys.stdin.read())
launch_args = ["--no-sandbox", "--disable-dev-shm-usage", "--hide-scrollbars", "--mute-audio"]
if cfg.get("executable_path") and not cfg.get("is_headless_shell"):
    launch_args.append("--headless=new")

with sync_playwright() as p:
    kw = {"headless": True, "args": launch_args}
    if cfg.get("executable_path"):
        kw["executable_path"] = cfg["executable_path"]
    browser = p.chromium.launch(**kw)
    page = browser.new_page(viewport={"width": int(cfg["w"]), "height": int(cfg["h"])}, device_scale_factor=1)
    page.goto("file://" + cfg["html_path"], wait_until="load", timeout=30000)
    page.screenshot(path=cfg["out_path"], type="png")
    browser.close()
print("OK")
`;

  const primaryOut = outPaths[0];
  fs.mkdirSync(path.dirname(primaryOut), { recursive: true });

  await new Promise((resolve, reject) => {
    const child = spawn(pw.pythonBin, ['-c', pyRunner], { stdio: ['pipe', 'pipe', 'pipe'] });
    const errChunks = [];
    child.stderr.on('data', (d) => errChunks.push(d));
    child.on('close', (code) => {
      fs.rmSync(tmpHtml, { force: true });
      if (code !== 0) reject(new Error(Buffer.concat(errChunks).toString('utf8')));
      else resolve();
    });
    child.stdin.end(JSON.stringify({
      executable_path: pw.executablePath,
      is_headless_shell: pw.isHeadlessShell,
      html_path: tmpHtml,
      out_path: primaryOut,
      w: sheetW,
      h: sheetH,
    }));
  });

  for (let i = 1; i < outPaths.length; i += 1) {
    fs.mkdirSync(path.dirname(outPaths[i]), { recursive: true });
    fs.copyFileSync(primaryOut, outPaths[i]);
  }
}

async function main() {
  const histDir = resolveHistoricalDir();
  const roots = resolveRepoRoots();
  const { demoBoxes, dump } = buildDemoCourtyardScene(roots);

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'v05-ui-parity-'));
  const titleOut = path.join(tmpDir, 'v05_01_title.png');
  const exploreOut = path.join(tmpDir, 'v05_03_hud_explore.png');
  const journalOut = path.join(tmpDir, 'v05_05_journal.png');
  const combatOut = path.join(tmpDir, 'v05_04_hud_combat.png');
  const dialogueOut = path.join(tmpDir, 'v05_06_ots_dialogue.png');

  const shots = [
    {
      outPath: titleOut,
      overlayMode: 'title',
      titleOverlay: { versionStr: 'v0.5.0', activeBlade: 0 },
    },
    {
      outPath: exploreOut,
      overlayMode: 'hud',
      camPos: [-1.1, 1.62, 2.2],
      camTarget: [-1.8, 2.15, -20.0],
      fovDeg: 72,
      near: 0.08,
      far: 900,
      sunDir: [0.36, 0.34, -0.87],
      fogDensity: 0.0024,
      shadowFrustumHalf: 38.0,
      hideViewmodel: true,
      hudOverrides: {
        district_name_zh: '水磨坊峡谷',
        active_slot: 1,
        prompt_visible: false,
      },
    },
    {
      outPath: journalOut,
      overlayMode: 'journal',
      rebuildWorld: false,
      camPos: [-1.1, 1.62, 2.2],
      camTarget: [-1.8, 2.15, -20.0],
      hideViewmodel: true,
    },
    {
      outPath: combatOut,
      overlayMode: 'combat',
      rebuildWorld: false,
      camPos: [-1.1, 1.62, 2.2],
      camTarget: [-1.8, 2.15, -20.0],
      hideViewmodel: true,
      hudOverrides: { active_slot: 1, prompt_visible: false },
    },
    {
      outPath: dialogueOut,
      overlayMode: 'dialogue',
      rebuildWorld: false,
      camPos: [-1.1, 1.62, 2.2],
      camTarget: [-1.8, 2.15, -20.0],
      hideViewmodel: true,
      dialogueOverlay: {
        speaker: '磨坊总监托马斯',
        demeanor: '沉稳',
        role: '铁砧工匠会·灰帆港水磨坊',
        portrait: 'npc_blacksmith',
      },
    },
  ];

  // Match historical aspect ratio 1280x760 cleanly
  const rendered = await renderShotsWebgl2({
    shots,
    dump,
    dumpBinPath: '',
    demoBoxes,
    baseHudSnap: null,
    width: 1280,
    height: 760,
    roots,
  });

  const auditByPath = new Map(rendered.results.map((r) => [r.outPath, r.meta?.hudAudit || {}]));
  const fmtAudit = (p) => {
    const a = auditByPath.get(p) || {};
    return `ovf=${a.overflowCount ?? 0} ovl=${a.overlapCount ?? 0} blur=${a.blurViolations ?? 0} cov=${((a.coverageRatio || 0) * 100).toFixed(1)}% atlas=${a.atlasSprites ?? 0} dbg=${(a.debugHits || []).length}`;
  };

  for (const [label, p] of [
    ['Title', titleOut],
    ['Explore HUD', exploreOut],
    ['Journal Folio', journalOut],
    ['Combat HUD', combatOut],
    ['OTS Dialogue', dialogueOut],
  ]) {
    const a = auditByPath.get(p) || {};
    console.log(`[V05-SHEET] ${label}: ${fmtAudit(p)} portraits=${a.loadedPortraits ?? 0}`);
    if ((a.debugHits || []).length > 0) {
      throw new Error(`Debug string violation in ${label}: ${a.debugHits.join(', ')}`);
    }
    if ((a.blurViolations || 0) > 0) {
      throw new Error(`Blur violation in ${label}`);
    }
    if ((a.overflowCount || 0) > 0) {
      console.warn(`[V05-SHEET] Overflow warning in ${label}:`, JSON.stringify(a.overflows));
    }
  }

  const outScratch = path.join(REPO_ROOT, 'scratch', 'v05_ui_parity_compare.png');
  const outPaths = [outScratch];
  if (fs.existsSync(BRAIN_DIR)) {
    outPaths.push(path.join(BRAIN_DIR, 'v05_ui_parity_compare.png'));
  }

  await compositeSideBySideSheet({
    rows: [
      {
        leftTitle: 'Row 1 Left: Historical Title (01_title.png)',
        leftPath: path.join(histDir, '01_title.png'),
        rightTitle: 'Row 1 Right: Restored v0.5.0 Title',
        rightPath: titleOut,
        rightMeta: fmtAudit(titleOut),
      },
      {
        leftTitle: 'Row 2 Left: Historical Explore HUD (03_hud_explore.png)',
        leftPath: path.join(histDir, '03_hud_explore.png'),
        rightTitle: 'Row 2 Right: Restored v0.5.0 Live 3D Explore HUD',
        rightPath: exploreOut,
        rightMeta: fmtAudit(exploreOut),
      },
      {
        leftTitle: 'Row 3 Left: Historical Journal Folio (05_journal.png)',
        leftPath: path.join(histDir, '05_journal.png'),
        rightTitle: 'Row 3 Right: Restored v0.5.0 Journal Folio',
        rightPath: journalOut,
        rightMeta: fmtAudit(journalOut),
      },
    ],
    outPaths,
  });

  // Also keep combat & dialogue proofs in scratch/ for visual verification
  fs.copyFileSync(combatOut, path.join(REPO_ROOT, 'scratch', 'v05_04_hud_combat.png'));
  fs.copyFileSync(dialogueOut, path.join(REPO_ROOT, 'scratch', 'v05_06_ots_dialogue.png'));
  fs.rmSync(tmpDir, { recursive: true, force: true });

  console.log('[V05-SHEET] Saved comparison sheets:', outPaths.join(' | '));
}

main().catch((err) => {
  console.error('[V05-SHEET] Fatal error:', err);
  process.exit(1);
});
