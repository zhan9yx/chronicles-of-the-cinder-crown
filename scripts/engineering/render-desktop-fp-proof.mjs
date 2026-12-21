#!/usr/bin/env node
/**
 * Permanent Default First-Person POV + Live SeedHud Proof Renderer (WP-V03-WEBGL2-PROOF)
 *
 * Primary Engine: Strictly Headless Chromium WebGL2 (Playwright + Three.js 0.170)
 *   - 100% Zero-Window / Zero-Dock-Bounce macOS privacy compliance (chrome-headless-shell,
 *     headless=True, ANGLE SwiftShader WebGL2).
 *   - Real GLTFLoader PBR rendering of catalog .glb assets (sRGB albedo + baked 26-neighborhood
 *     AO from albedo_ao.a, mat_rg8_ba roughness/metallic, emissive, single-LOD selection).
 *   - Real 2048x2048 PCFSoftShadowMap directional sunlight + golden-hour sky dome with sun disc
 *     and horizon clouds + FogExp2 atmospheric distance haze.
 *   - Custom GLSL shaders matching our Godot shaders for CapitalTerraceMesh (cobble/ashlar/moss),
 *     SeedTerrainStreamer/Horizon/TerrainStampMesh (triplanar stratified rock + micro-voxel grass),
 *     HarborBayWaterSurface/HorizonWater (Fresnel + Beer-Lambert teal + caustics + foam), and
 *     HydroWaterfallVolume (thick volumetric aerated cascade + plunge mist collar).
 *   - Depth-cleared real 1P .glb viewmodel + sculpted 1P hands .glb pass with local key + rim light.
 *   - Real approved Freeport at Sundown (a8125030) HTML/CSS HUD overlay consuming
 *     src/ui/design/tokens.css directly (deep-teal solid plates, warm-paper quest folio,
 *     vermilion active focus, ochre keycap & CrownMark, strictly ZERO backdrop-filter/blur).
 *
 * Graceful Fallback: Pure-Node CPU software rasterizer if Playwright Chromium is unavailable
 *   or --backend cpu is explicitly requested.
 *
 * Usage:
 *   Demo mode:
 *     node scripts/engineering/render-desktop-fp-proof.mjs \
 *       --demo --out /tmp/v03_webgl2_proof_test.png
 *   Scene dump mode:
 *     node scripts/engineering/render-desktop-fp-proof.mjs \
 *       --scene /tmp/scene.json --dump-bin /tmp/meshes.bin \
 *       --hud-json /tmp/hud.json --out-dir /tmp/out
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn, spawnSync } from 'node:child_process';
import { deflateSync, inflateSync } from 'node:zlib';
import { performance } from 'node:perf_hooks';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..', '..');

const FP_EYE_HEIGHT_M = 1.62;
const FP_FOV_DEG = 72;

// ============================================================================
// 1. Worktree-Aware Repo, Three.js, Catalog & Headless Chromium Discovery
// ============================================================================

export function resolveRepoRoots(baseRoot = REPO_ROOT) {
  const roots = [baseRoot];
  const dotGit = path.join(baseRoot, '.git');
  try {
    if (fs.existsSync(dotGit) && fs.statSync(dotGit).isFile()) {
      const txt = fs.readFileSync(dotGit, 'utf8');
      const m = txt.match(/^gitdir:\s*(.+)$/m);
      if (m) {
        const gitDir = path.resolve(baseRoot, m[1].trim());
        const commonDirFile = path.join(gitDir, 'commondir');
        if (fs.existsSync(commonDirFile)) {
          const commonRel = fs.readFileSync(commonDirFile, 'utf8').trim();
          const commonDir = path.resolve(gitDir, commonRel);
          const mainRoot = path.dirname(commonDir);
          if (fs.existsSync(mainRoot) && !roots.includes(mainRoot)) {
            roots.push(mainRoot);
          }
        } else {
          // Fallback: <main>/.git/worktrees/<name>
          const mainRoot = path.resolve(gitDir, '..', '..', '..');
          if (fs.existsSync(path.join(mainRoot, 'package.json')) && !roots.includes(mainRoot)) {
            roots.push(mainRoot);
          }
        }
      }
    }
  } catch (_err) {
    // Non-fatal; proceed with baseRoot
  }
  return roots;
}

export function resolveThreeRoot(roots = resolveRepoRoots()) {
  for (const r of roots) {
    const candidate = path.join(r, 'node_modules', 'three');
    if (fs.existsSync(path.join(candidate, 'build', 'three.module.js'))) {
      return candidate;
    }
  }
  return null;
}

export function resolveAssetPath(filename, roots = resolveRepoRoots()) {
  if (!filename) return null;
  if (path.isAbsolute(filename) && fs.existsSync(filename)) return filename;
  const subDirs = [
    path.join('godot', 'assets', 'catalog'),
    path.join('godot', 'assets', 'm1_samples'),
  ];
  for (const r of roots) {
    for (const sub of subDirs) {
      const p = path.join(r, sub, filename);
      if (fs.existsSync(p)) return p;
    }
  }
  return null;
}

export function resolveViewmodelGlbs(roots = resolveRepoRoots()) {
  const findFirst = (names) => {
    for (const n of names) {
      const p = resolveAssetPath(n, roots);
      if (p) return p;
    }
    return null;
  };
  return {
    hands: findFirst(['fp_first_person_arms_hands.glb']),
    sword: findFirst(['c9_wpn_dawn_giltridge_longsword.glb']),
    bucket: findFirst(['pi_item_wooden_bucket.glb']),
    pickaxe: findFirst(['pi_item_iron_pickaxe.glb', 'c2_wep_copperanvil_runic_warhammer.glb']),
    lantern: findFirst(['pi_item_lantern_small.glb', 'c10_urb_brass_windproof_lamp.glb']),
    water_staff: findFirst(['pi_item_water_staff.glb', 'c9_wpn_water_staff.glb']),
    fire_staff: findFirst(['pi_item_fire_staff.glb', 'c9_wpn_fire_staff.glb']),
    ration: findFirst(['pi_item_ration_bread.glb']),
    map: findFirst(['pi_item_world_map.glb']),
  };
}

function findNewestPlaywrightExecutable(cacheBase) {
  if (!fs.existsSync(cacheBase)) return null;
  const entries = fs.readdirSync(cacheBase);

  // Prefer chrome-headless-shell first: zero macOS .app bundle, zero Dock bounce!
  const shellDirs = entries
    .filter((d) => /^chromium_headless_shell-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()));
  for (const d of shellDirs) {
    const base = path.join(cacheBase, d);
    const candidates = [
      path.join(base, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell'),
      path.join(base, 'chrome-headless-shell-mac-x64', 'chrome-headless-shell'),
      path.join(base, 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
      path.join(base, 'chrome-linux', 'headless_shell'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return { executablePath: c, isHeadlessShell: true };
    }
  }

  const fullDirs = entries
    .filter((d) => /^chromium-\d+$/.test(d))
    .sort((a, b) => Number(b.split('-').pop()) - Number(a.split('-').pop()));
  for (const d of fullDirs) {
    const base = path.join(cacheBase, d);
    const candidates = [
      path.join(base, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
      path.join(base, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
      path.join(base, 'chrome-linux', 'chrome'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(c)) return { executablePath: c, isHeadlessShell: false };
    }
  }
  return null;
}

export function resolvePlaywrightRuntime() {
  const pyCandidates = [
    process.env.SEED_PLAYWRIGHT_PYTHON || '',
    '/Users/yixuan.zhang/pyglobal/.venv/bin/python',
    'python3',
  ].filter(Boolean);

  let pythonBin = null;
  for (const py of pyCandidates) {
    if (path.isAbsolute(py) && !fs.existsSync(py)) continue;
    const probe = spawnSync(py, ['-c', 'import playwright.sync_api; print("OK")'], {
      encoding: 'utf8',
      timeout: 5000,
    });
    if (probe.status === 0 && probe.stdout.includes('OK')) {
      pythonBin = py;
      break;
    }
  }
  if (!pythonBin) return { available: false, reason: 'playwright_python_missing' };

  let exeInfo = null;
  if (process.env.SEED_CHROMIUM_EXECUTABLE && fs.existsSync(process.env.SEED_CHROMIUM_EXECUTABLE)) {
    const p = process.env.SEED_CHROMIUM_EXECUTABLE;
    exeInfo = { executablePath: p, isHeadlessShell: p.includes('headless-shell') || p.includes('headless_shell') };
  }

  if (!exeInfo) {
    const cacheDirs = [
      path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
      path.join(os.homedir(), '.cache', 'ms-playwright'),
    ];
    for (const dir of cacheDirs) {
      const found = findNewestPlaywrightExecutable(dir);
      if (found) { exeInfo = found; break; }
    }
  }

  if (!exeInfo) {
    const sysChrome = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
    if (fs.existsSync(sysChrome)) {
      exeInfo = { executablePath: sysChrome, isHeadlessShell: false };
    }
  }

  return {
    available: true,
    pythonBin,
    executablePath: exeInfo?.executablePath || null,
    isHeadlessShell: Boolean(exeInfo?.isHeadlessShell),
  };
}

// ============================================================================
// 2. 3D Math Helpers (Shared by Demo Scene & Fallback Rasterizer)
// ============================================================================

function mat4Identity() { return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); }

function mat4FromGodot12(arr, off = 0) {
  return new Float64Array([
    arr[off], arr[off + 1], arr[off + 2], 0,
    arr[off + 3], arr[off + 4], arr[off + 5], 0,
    arr[off + 6], arr[off + 7], arr[off + 8], 0,
    arr[off + 9], arr[off + 10], arr[off + 11], 1,
  ]);
}

function mat4Multiply(a, b) {
  const out = new Float64Array(16);
  for (let col = 0; col < 4; col += 1) {
    const b0 = b[col * 4], b1 = b[col * 4 + 1], b2 = b[col * 4 + 2], b3 = b[col * 4 + 3];
    out[col * 4]     = a[0] * b0 + a[4] * b1 + a[8] * b2 + a[12] * b3;
    out[col * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9] * b2 + a[13] * b3;
    out[col * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[col * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4Translate(x, y, z) {
  return new Float64Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}
function mat4RotateX(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
}
function mat4RotateY(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}
function mat4RotateZ(rad) {
  const c = Math.cos(rad), s = Math.sin(rad);
  return new Float64Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);
}
function mat4Scale(sx, sy, sz) {
  return new Float64Array([sx, 0, 0, 0, 0, sy, 0, 0, 0, 0, sz, 0, 0, 0, 0, 1]);
}

function makeLookAtCamera(pos, target, fovDeg = FP_FOV_DEG, near = 0.06, far = 2400) {
  let fx = target[0] - pos[0], fy = target[1] - pos[1], fz = target[2] - pos[2];
  const fl = Math.hypot(fx, fy, fz) || 1;
  fx /= fl; fy /= fl; fz /= fl;
  let rx = -fz, ry = 0, rz = fx;
  const rl = Math.hypot(rx, rz);
  if (rl < 1e-6) { rx = 1; rz = 0; } else { rx /= rl; rz /= rl; }
  const ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
  const headingDeg = ((Math.atan2(fx, -fz) * 180) / Math.PI + 360) % 360;
  return {
    pos, target, fwd: [fx, fy, fz], right: [rx, ry, rz], up: [ux, uy, uz],
    tanHalfFov: Math.tan((fovDeg * Math.PI) / 360), fovDeg, near, far, headingDeg,
  };
}

// ============================================================================
// 3. Default Live SeedHud Snapshot & HUD Override Merging
// ============================================================================

export function defaultLiveHudSnapshot(camera) {
  return {
    schema: 'seed_hud_snapshot_v1',
    compass: {
      heading_deg: Math.round(camera.headingDeg ?? 18),
      cardinal_zh: '北',
      markers: [
        { id: 'hydro_mill', label_zh: '水磨坊', kind: 'quest', bearing_deg: 356, distance_m: 14 },
        { id: 'market_plaza', label_zh: '下城集市', kind: 'district', bearing_deg: 54, distance_m: 142 },
        { id: 'deepwell', label_zh: '深井入口', kind: 'portal', bearing_deg: 312, distance_m: 88 },
      ],
    },
    minimap: {
      district_id: 'hydro_mill',
      district_name_zh: '水磨坊峡谷',
      location_pin_zh: '灰帆自由港·水磨坊大道',
      coords_zh: '124, 713 [M]',
      biome_name: '灰帆自由港',
      season_zh: '初春',
      world_time: '初春',
      weather: '天气晴朗',
      rank_zh: 'F阶',
      temperature_c: 18.0,
      fps: 60,
      quality_tier: 'High',
      heading_deg: camera.headingDeg ?? 18,
      blips: [
        { id: 'wheel', kind: 'hydro_mill', label_zh: '水车', rel_x: 6, rel_z: -14 },
        { id: 'tomas', kind: 'npc', label_zh: '托马斯', rel_x: 12, rel_z: -10 },
        { id: 'portal', kind: 'portal', label_zh: '深井', rel_x: -32, rel_z: -24 },
        { id: 'wolf', kind: 'hostile', label_zh: '林狼', rel_x: -20, rel_z: 18 },
      ],
    },
    party: [
      { id: 'thorin', name_zh: '索林', level: 8, hp: 62, max_hp: 74, mp: 42, max_mp: 50, portrait: 'hero_dwarf_ranger', leader: true, init: 12 },
      { id: 'erin', name_zh: '艾琳', level: 6, hp: 46, max_hp: 52, mp: 54, max_mp: 60, portrait: 'hero_woodelf_druid', leader: false, init: 12 },
      { id: 'kael', name_zh: '凯尔', level: 5, hp: 44, max_hp: 48, mp: 30, max_mp: 40, portrait: 'hero_human_mercenary', leader: false, init: 12 },
    ],
    quest_tracker: {
      chapter_title: '第一章 烬冠水脉',
      active_quests: [
        { id: 'q_hydro_mill', title: '重启水磨坊水轮', detail: '用木桶接水倒入干石槽', completed: false },
        { id: 'q_capital_tour', title: '巡行灰帆自由港各区', detail: '开启舆图查勘港区水脉', completed: true },
        { id: 'q_wilds_hunt', title: '查探城外深井遗迹', detail: '整备兵刃与行囊前往荒野', completed: false },
      ],
      fast_travel_hint: '按 [M] 开启舆图',
    },
    vitals_and_buffs: {
      hp: 62, max_hp: 74,
      stamina: 86, max_stamina: 100,
      mana: 78, max_mana: 100,
      race_name_zh: '盾矮人',
      main_class_zh: '战刃游侠',
      sub_prof_zh: '锻造工匠',
      sub_prof_level: 2,
      level: 8,
      character_tag: '索林·铜砧',
      buffs: [],
    },
    hotbar: {
      active_slot: 1,
      bucket_liters: 14.5,
      bucket_max_liters: 28.0,
      slots: [
        { slot: 1, id: 'sword', short_zh: '长剑', pip: 'green', active: true },
        { slot: 2, id: 'pickaxe', short_zh: '矿镐', pip: '', active: false },
        { slot: 3, id: 'bucket', short_zh: '木桶', pip: 'amber', active: false },
        { slot: 4, id: 'hotpot', short_zh: '营炊', pip: '', active: false },
        { slot: 5, id: 'water_staff', short_zh: '灵泉', pip: 'green', active: false },
        { slot: 6, id: 'ration', short_zh: '干粮', pip: '', active: false },
        { slot: 7, id: 'fire_staff', short_zh: '烬焰', pip: '', active: false },
        { slot: 8, id: 'lantern', short_zh: '提灯', pip: '', active: false },
        { slot: 9, id: 'bandage', short_zh: '绷带', pip: '', active: false },
      ],
      interaction_prompt: {
        visible: false,
        key: 'E',
        text: '',
      },
    },
    reticle_and_notifications: {
      reticle_mode: 'default',
      lock_on: { active: false },
      toast: { visible: false, text: '' },
      recent_popups: [],
    },
  };
}

function mergeShotHudSnapshot(shot, baseHudSnap, camera) {
  const shotHudSnap = (shot.hudJson && fs.existsSync(shot.hudJson))
    ? JSON.parse(fs.readFileSync(shot.hudJson, 'utf8'))
    : (shot.hudSnap || baseHudSnap);
  const merged = shotHudSnap ? structuredClone(shotHudSnap) : defaultLiveHudSnapshot(camera);
  if (shot.hudOverrides) {
    const ov = shot.hudOverrides;
    if (ov.district_name_zh && merged.minimap) merged.minimap.district_name_zh = ov.district_name_zh;
    if (ov.biome_name && merged.minimap) merged.minimap.biome_name = ov.biome_name;
    if (ov.biome_name && merged.vitals_and_buffs) merged.vitals_and_buffs.biome_name = ov.biome_name;
    if (ov.weather && merged.minimap) merged.minimap.weather = ov.weather;
    if (ov.world_time && merged.minimap) merged.minimap.world_time = ov.world_time;
    if (ov.chapter_title && merged.quest_tracker) merged.quest_tracker.chapter_title = ov.chapter_title;
    if (ov.fast_travel_hint && merged.quest_tracker) merged.quest_tracker.fast_travel_hint = ov.fast_travel_hint;
    if (ov.buffs && merged.vitals_and_buffs) merged.vitals_and_buffs.buffs = ov.buffs;
    if (typeof ov.bucket_liters === 'number' && merged.hotbar) merged.hotbar.bucket_liters = ov.bucket_liters;
    if (ov.active_slot && merged.hotbar) {
      merged.hotbar.active_slot = ov.active_slot;
      for (const s of (merged.hotbar.slots || [])) {
        s.active = (Number(s.slot) === Number(ov.active_slot));
      }
    }
    if (ov.prompt_visible === false && merged.hotbar?.interaction_prompt) {
      merged.hotbar.interaction_prompt.visible = false;
    } else if (ov.prompt_text && merged.hotbar?.interaction_prompt) {
      merged.hotbar.interaction_prompt.visible = true;
      merged.hotbar.interaction_prompt.text = ov.prompt_text;
    }
    if (ov.reticle_mode && merged.reticle_and_notifications?.reticle) {
      merged.reticle_and_notifications.reticle.mode = ov.reticle_mode;
    }
    if (ov.active_quests && merged.quest_tracker) merged.quest_tracker.active_quests = ov.active_quests;
    if (ov.minimap_blips && merged.minimap) merged.minimap.blips = ov.minimap_blips;
    if (ov.compass_markers && merged.compass) merged.compass.markers = ov.compass_markers;
  }
  if (merged.compass) merged.compass.heading_deg = Math.round(camera.headingDeg);
  if (merged.minimap) merged.minimap.heading_deg = Math.round(camera.headingDeg);
  return merged;
}

// ============================================================================
// 4. Rich Real-GLB + Procedural-Shader First-Person Demo Courtyard Scene
// ============================================================================

export function buildDemoCourtyardScene(roots = resolveRepoRoots()) {
  const demoBoxes = [];
  const addBox = (name, pos, size, color, opts = {}) => {
    demoBoxes.push({
      tag: opts.tag || 'demo',
      name,
      pos,
      size,
      rotDeg: opts.rotDeg || null,
      sculptedHill: Boolean(opts.sculptedHill),
      mat: {
        color: [color[0], color[1], color[2], color[3] ?? 1.0],
        emission: opts.emission || [0, 0, 0],
        translucent: Boolean(opts.isTranslucent),
        alpha: opts.alpha ?? 1.0,
        double_sided: Boolean(opts.doubleSided),
        shaderKind: opts.shaderKind || null,
        matId: opts.matId ?? 0,
        role: opts.role ?? 0,
        roughness: opts.roughness,
        metalness: opts.metalness,
      },
    });
  };

  // A. CapitalTerraceMesh -> procedural cobblestone avenue, mossy hydro promenade, curbs & open hydro canal
  addBox('CapitalTerraceMesh_Avenue', [2.2, -0.5, -18.0], [11.2, 1.0, 64.0], [0.58, 0.50, 0.40], {
    shaderKind: 'cobble', matId: 2, role: 0.25,
  });
  addBox('CapitalTerraceMesh_HydroPromenade', [-13.5, -0.48, -18.0], [14.0, 1.0, 64.0], [0.46, 0.47, 0.43], {
    shaderKind: 'cobble', matId: 3, role: 0.0,
  });
  addBox('CapitalTerraceMesh_EastTerrace', [16.5, -0.48, -18.0], [18.0, 1.0, 64.0], [0.58, 0.54, 0.48], {
    shaderKind: 'cobble', matId: 5, role: 0.0,
  });
  addBox('CapitalTerraceMesh_CurbLeft', [-3.35, 0.12, -15.0], [0.48, 0.24, 46.0], [0.60, 0.56, 0.50], {
    shaderKind: 'cobble', matId: 9, role: 0.55,
  });
  addBox('CapitalTerraceMesh_CurbRight', [7.65, 0.14, -15.0], [0.52, 0.28, 46.0], [0.60, 0.56, 0.50], {
    shaderKind: 'cobble', matId: 9, role: 0.55,
  });

  // Open sunken basalt hydro canal right beside the avenue so Fresnel/caustics/foam & waterfall shine!
  addBox('CapitalTerraceMesh_CanalWallW', [-6.45, 0.20, -15.0], [0.48, 0.68, 42.0], [0.34, 0.37, 0.35], {
    shaderKind: 'cobble', matId: 8, role: 0.0,
  });
  addBox('CapitalTerraceMesh_CanalWallE', [-3.55, 0.18, -15.0], [0.42, 0.62, 42.0], [0.34, 0.37, 0.35], {
    shaderKind: 'cobble', matId: 8, role: 0.0,
  });
  addBox('CapitalTerraceMesh_CanalBed', [-5.0, -0.26, -15.0], [2.6, 0.2, 42.0], [0.14, 0.19, 0.18], {
    shaderKind: 'cobble', matId: 8, role: 0.0,
  });
  addBox('CapitalTerraceMesh_AqueductPier', [-5.0, 3.1, -33.2], [4.6, 6.4, 2.8], [0.46, 0.44, 0.40], {
    shaderKind: 'cobble', matId: 3, role: 0.0,
  });

  // B. HarborBayWaterSurface + HydroWaterfallVolume (Fresnel, Beer-Lambert teal, caustics, whitewater cascade!)
  addBox('HarborBayWaterSurface_HydroCanal', [-5.0, 0.24, -15.0], [2.55, 0.08, 41.2], [0.12, 0.56, 0.66], {
    shaderKind: 'water', isTranslucent: true, alpha: 0.86,
  });
  addBox('HydroWaterfallVolume_MillCascade', [-5.0, 3.25, -31.55], [2.25, 6.1, 0.4], [0.88, 0.95, 0.99], {
    shaderKind: 'waterfall', isTranslucent: true, alpha: 0.92,
  });

  // C. SeedTerrainStreamer & Horizon (broad meadow skirt + sculpted stepped-voxel hillsides + alpine snow peaks)
  addBox('SeedTerrainStreamer_BaseMeadow', [0.0, -1.2, -62.0], [320.0, 1.4, 220.0], [0.28, 0.42, 0.21], {
    shaderKind: 'terrain',
  });
  addBox('SeedTerrainStreamer_UpperMeadow', [-2.0, 5.5, -56.0], [130.0, 14.0, 44.0], [0.30, 0.46, 0.22], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('SeedTerrainStreamer_WestBluff', [-38.0, 10.5, -48.0], [56.0, 26.0, 58.0], [0.32, 0.44, 0.24], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('SeedTerrainStreamer_CitadelCliff', [22.0, 14.5, -78.0], [96.0, 34.0, 62.0], [0.38, 0.40, 0.36], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('Horizon_AlpinePeakW', [-58.0, 26.0, -148.0], [110.0, 62.0, 96.0], [0.46, 0.50, 0.54], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('Horizon_AlpinePeakC', [6.0, 34.0, -168.0], [126.0, 78.0, 104.0], [0.52, 0.56, 0.60], {
    shaderKind: 'terrain', sculptedHill: true,
  });
  addBox('Horizon_AlpinePeakE', [76.0, 25.0, -144.0], [108.0, 58.0, 92.0], [0.44, 0.48, 0.52], {
    shaderKind: 'terrain', sculptedHill: true,
  });

  // D. Real Catalog & M1 Sample .glb Buildings, Waterwheel, Street Lamps, Props & Companion Wolf
  const hydrated_assets = [];
  const placeGlb = (file, pos, rotYDeg = 0, scale = 1.0) => {
    const abs = resolveAssetPath(file, roots);
    if (!abs) return false;
    let m = mat4Translate(pos[0], pos[1], pos[2]);
    if (rotYDeg) m = mat4Multiply(m, mat4RotateY((rotYDeg * Math.PI) / 180));
    if (scale !== 1.0) m = mat4Multiply(m, mat4Scale(scale, scale, scale));
    hydrated_assets.push({ glb_abs_path: abs, mat4: Array.from(m) });
    return true;
  };

  placeGlb('c9_blp_windmill_granary_estate.glb', [-14.4, 0.0, -18.5], 26, 1.0);
  placeGlb('c6_homeland_human_postroad_stable.glb', [13.8, 0.0, -14.8], -30, 1.0);
  placeGlb('c9_blp_fountain_atrium_courtyard.glb', [2.2, 0.0, -25.8], 0, 0.96);
  placeGlb('c10_run_vine_broken_belfry.glb', [24.0, 7.2, -52.0], -18, 1.15);

  // Real Hydro-Mill Waterwheel right beside the canal & waterfall!
  placeGlb('c10_rdw_stream_timber_waterwheel.glb', [-5.0, 0.12, -23.5], 90, 1.25);

  // Foreground interactive props & wolf companion
  placeGlb('c4_ca_furn_basalt_quenching_oil_trough.glb', [-1.8, 0.01, -5.2], 20, 1.0);
  placeGlb('c1_furn_oak_abacus_shop_counter.glb', [5.1, 0.01, -6.5], -26, 1.0);
  placeGlb('cfam_wolf_grey_pack.glb', [0.8, 0.16, -10.6], -28, 1.55);

  // Street dressing from godot/assets/catalog/ (fallback to crisp emissive lanterns if absent)
  const hasLamp = placeGlb('c10_urb_twinarm_iron_lamppost.glb', [-3.35, 0.24, -7.8], 0, 1.0);
  if (hasLamp) {
    placeGlb('c10_urb_twinarm_iron_lamppost.glb', [7.65, 0.28, -5.8], 180, 1.0);
    placeGlb('c10_urb_twinarm_iron_lamppost.glb', [-3.35, 0.24, -18.5], 0, 1.0);
    placeGlb('c10_urb_twinarm_iron_lamppost.glb', [7.65, 0.28, -17.0], 180, 1.0);
    placeGlb('c10_urb_claypot_geranium_box.glb', [5.9, 0.01, -3.4], -18, 1.0);
    placeGlb('c10_urb_oak_ale_cask_stack.glb', [6.4, 0.01, -10.8], 14, 1.0);
    placeGlb('c10_rdw_night_guide_stone_lantern.glb', [-6.45, 0.52, -13.5], 0, 1.0);
  } else {
    for (const lz of [-5.5, -16.5]) {
      for (const lx of [-6.35, 6.35]) {
        addBox('LampPost', [lx, 1.5, lz], [0.22, 2.6, 0.22], [0.18, 0.20, 0.24], { roughness: 0.45, metalness: 0.72 });
        addBox('LampLantern', [lx, 2.86, lz], [0.34, 0.42, 0.34], [1.0, 0.80, 0.36], { emission: [1.0, 0.72, 0.24] });
      }
    }
  }

  return { demoBoxes, dump: { hydrated_assets } };
}

// ============================================================================
// 5. Headless Chromium WebGL2 Proof Server & Playwright Batch Runner
// ============================================================================

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.bin': 'application/octet-stream',
};

function buildV05HudOverrideScript() {
  return `
// ============================================================================
// V05 Historical Freeport at Sundown (a8125030) 1:1 Parity HUD Overlay Injector
// Consumes real godot/assets/ui/portraits/*.webp + godot/assets/ui/atlas/*.png
// ============================================================================
const PAGE_URL_MAP = {
  items_00: '/ui/atlas/items-00.png',
  items_01: '/ui/atlas/items-01.png',
  items_02: '/ui/atlas/items-02.png',
  garments_00: '/ui/atlas/garments-00.png',
};

const ICON_ALIAS = {
  sword: 'wpn_longsword',
  greatsword: 'wpn_greatsword',
  pickaxe: 'tool_iron_pickaxe',
  bucket: 'tool_watering_can',
  wooden_bucket: 'tool_watering_can',
  hotpot: 'food_scorpion_mushroom_hotpot',
  water_staff: 'item_potion_sapphire_blue',
  fire_staff: 'hud_spell_fireball',
  ration: 'food_artisan_crusty_bread_loaf',
  bread: 'food_artisan_crusty_bread_loaf',
  lantern: 'tool_storm_oil_lantern',
  map: 'hud_world_map_scroll',
  bow: 'wpn_longbow',
  bandage: 'item_linen_bandage_roll',
  warhammer: 'wpn_warhammer',
  guild_f: 'item_guild_plaque_f',
  seasons: 'hud_seasons_sun_wheel',
  dice: 'item_d20_icosahedron_die',
  hourglass: 'tool_hourglass_timer',
  mount: 'pet_armored_warhorse',
  pouch: 'item_dimensional_bag',
};

let atlasManifest = { assets: {}, aliases: {} };

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function crownSvg(cls = 'fp-title-crown') {
  return '<svg class="' + cls + '" viewBox="0 0 96 76" fill="none" aria-hidden="true">'
    + '<line x1="6" y1="42" x2="22" y2="42" stroke="currentColor" stroke-width="1.4" opacity="0.65"/>'
    + '<line x1="74" y1="42" x2="90" y2="42" stroke="currentColor" stroke-width="1.4" opacity="0.65"/>'
    + '<circle cx="48" cy="36" r="26" stroke="currentColor" stroke-width="1.2" opacity="0.52"/>'
    + '<polygon points="48,10 64,46 32,46" stroke="currentColor" stroke-width="1.4" opacity="0.35" fill="none"/>'
    + '<path d="M26 48L22 25L37 36L48 15L59 36L74 25L70 48H26Z" fill="currentColor"/>'
    + '<polygon points="48,26 54,42 42,42" fill="#091c25"/>'
    + '<line x1="25" y1="53" x2="71" y2="53" stroke="currentColor" stroke-width="1.8" opacity="0.82"/>'
    + '<polygon points="48,57 52,63 48,71 44,63" fill="#ff855e"/>'
    + '</svg>';
}

function atlasSpriteHtml(rawId, sizePx = 32) {
  const key = String(rawId || 'sword').trim();
  const mapped = atlasManifest.assets[key]
    ? key
    : (ICON_ALIAS[key] || ICON_ALIAS[key.toLowerCase()] || atlasManifest.aliases?.[key.toLowerCase()] || 'wpn_longsword');
  const entry = atlasManifest.assets[mapped] || atlasManifest.assets['wpn_longsword'];
  if (!entry || !Array.isArray(entry.rect)) return '';
  const url = PAGE_URL_MAP[entry.page] || PAGE_URL_MAP.items_00;
  const [rx, ry, rw] = entry.rect;
  const scale = sizePx / Math.max(1, rw);
  const bgSize = (2048 * scale).toFixed(2);
  const posX = (rx * scale).toFixed(2);
  const posY = (ry * scale).toFixed(2);
  return '<span class="fp-atlas-sprite" data-atlas-id="' + esc(mapped) + '" style="width:' + sizePx + 'px;height:' + sizePx + 'px;background-image:url(\\'' + url + '\\');background-size:' + bgSize + 'px ' + bgSize + 'px;background-position:-' + posX + 'px -' + posY + 'px;"></span>';
}

function menuBladeIconSvg(kind) {
  const common = 'viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  if (kind === 'continue') {
    return '<svg ' + common + '><circle cx="9" cy="9" r="6.8"/><polygon points="9,4.2 11.4,9 9,13.8 6.6,9" fill="currentColor" opacity="0.35"/></svg>';
  }
  if (kind === 'new') {
    return '<svg ' + common + '><path d="M14 4L6.2 11.8L4 14L6.2 11.8M11 4.5L13.5 7"/><path d="M4 14L7.2 13.2"/></svg>';
  }
  if (kind === 'load') {
    return '<svg ' + common + '><rect x="3.5" y="3" width="11" height="12" rx="1.2"/><line x1="6.5" y1="6.5" x2="11.5" y2="6.5"/><line x1="6.5" y1="9.5" x2="11.5" y2="9.5"/></svg>';
  }
  if (kind === 'coop') {
    return '<svg ' + common + '><path d="M3.5 13.5H14.5L13.2 7.5L10.5 10L9 5.5L7.5 10L4.8 7.5L3.5 13.5Z"/></svg>';
  }
  return '<svg ' + common + '><circle cx="9" cy="9" r="2.6"/><path d="M9 2.5V4.3M9 13.7V15.5M2.5 9H4.3M13.7 9H15.5M4.4 4.4L5.7 5.7M12.3 12.3L13.6 13.6M13.6 4.4L12.3 5.7M5.7 12.3L4.4 13.6"/></svg>';
}

function toolbarSvg(kind) {
  const common = 'viewBox="0 0 20 20" width="17" height="17" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"';
  if (kind === 'bag') return '<svg ' + common + '><rect x="4" y="6.5" width="12" height="9.5" rx="1.5"/><path d="M7.5 6.5V5a2.5 2.5 0 0 1 5 0v1.5"/><line x1="4" y1="10.5" x2="16" y2="10.5"/><rect x="8.8" y="9.5" width="2.4" height="2.4" fill="currentColor"/></svg>';
  if (kind === 'wardrobe') return '<svg ' + common + '><path d="M6.5 4.2L4 6.6L6 8.6V15.8H14V8.6L16 6.6L13.5 4.2L11.5 5.4H8.5L6.5 4.2Z"/><line x1="10" y1="5.4" x2="10" y2="15.8"/></svg>';
  if (kind === 'trophy') return '<svg ' + common + '><path d="M6 4.5H14V8.5A4 4 0 0 1 6 8.5V4.5Z"/><path d="M6 6H4A1.5 1.5 0 0 0 5.5 9M14 6H16A1.5 1.5 0 0 1 14.5 9"/><line x1="10" y1="12.5" x2="10" y2="15.5"/><line x1="7" y1="15.5" x2="13" y2="15.5"/></svg>';
  if (kind === 'journal') return '<svg ' + common + '><rect x="4.5" y="3.5" width="11" height="13" rx="1.2"/><line x1="7.5" y1="7" x2="12.5" y2="7"/><line x1="7.5" y1="10" x2="12.5" y2="10"/><line x1="7.5" y1="13" x2="10.8" y2="13"/></svg>';
  return '<svg ' + common + '><circle cx="7.5" cy="10" r="2.7"/><line x1="10.2" y1="10" x2="16" y2="10"/><line x1="13.5" y1="10" x2="13.5" y2="12.5"/><line x1="15.5" y1="10" x2="15.5" y2="12"/></svg>';
}

function compassDialSvg(headingDeg) {
  const rad = ((Number(headingDeg || 0) - 24) * Math.PI) / 180;
  const cx = 22, cy = 22;
  const nx = cx + Math.sin(rad) * 11;
  const ny = cy - Math.cos(rad) * 11;
  const sx = cx - Math.sin(rad) * 10;
  const sy = cy + Math.cos(rad) * 10;
  const px = Math.cos(rad) * 2.6;
  const py = Math.sin(rad) * 2.6;
  return '<svg viewBox="0 0 44 44" width="42" height="42" aria-hidden="true">'
    + '<circle cx="22" cy="22" r="19" fill="#0d2430" stroke="rgba(215,178,114,0.45)" stroke-width="1"/>'
    + '<text x="22" y="9.5" text-anchor="middle" fill="#ff855e" font-size="6.8" font-weight="700">N</text>'
    + '<text x="22" y="39" text-anchor="middle" fill="#b4c8c9" font-size="6.4" font-weight="700">S</text>'
    + '<text x="37" y="24.3" text-anchor="middle" fill="#b4c8c9" font-size="6.4" font-weight="700">E</text>'
    + '<text x="7" y="24.3" text-anchor="middle" fill="#b4c8c9" font-size="6.4" font-weight="700">W</text>'
    + '<polygon points="' + nx.toFixed(1) + ',' + ny.toFixed(1) + ' ' + (cx + px).toFixed(1) + ',' + (cy + py).toFixed(1) + ' ' + (cx - px).toFixed(1) + ',' + (cy - py).toFixed(1) + '" fill="#d4523b"/>'
    + '<polygon points="' + sx.toFixed(1) + ',' + sy.toFixed(1) + ' ' + (cx + px).toFixed(1) + ',' + (cy + py).toFixed(1) + ' ' + (cx - px).toFixed(1) + ',' + (cy - py).toFixed(1) + '" fill="#d7b272"/>'
    + '<circle cx="22" cy="22" r="2.2" fill="#fff4d9"/>'
    + '</svg>';
}

function circularParchmentMinimapSvg(mm, headingDeg) {
  const cx = 62, cy = 62, r = 60;
  const parts = [];
  parts.push('<defs><radialGradient id="fpParchGrad" cx="46%" cy="40%" r="64%">'
    + '<stop offset="0%" stop-color="#c3be91"/><stop offset="62%" stop-color="#8b8e68"/><stop offset="100%" stop-color="#4e5942"/></radialGradient>'
    + '<clipPath id="fpMiniClip"><circle cx="62" cy="62" r="59"/></clipPath></defs>');
  parts.push('<circle cx="62" cy="62" r="60" fill="url(#fpParchGrad)"/>');
  parts.push('<g clip-path="url(#fpMiniClip)">');
  // Topographic parchment hills & river channel
  parts.push('<path d="M-8 38 Q 24 22, 54 44 T 130 34 L 130 130 L -8 130 Z" fill="rgba(76,88,60,0.42)"/>');
  parts.push('<path d="M6 16 Q 42 54, 82 32 T 132 72" fill="none" stroke="rgba(64,124,132,0.72)" stroke-width="5" stroke-linecap="round"/>');
  parts.push('<path d="M18 112 Q 44 74, 62 62 T 104 20" fill="none" stroke="rgba(232,216,174,0.72)" stroke-width="3.2" stroke-linecap="round"/>');
  parts.push('<path d="M12 68 Q 52 56, 114 78" fill="none" stroke="rgba(232,216,174,0.48)" stroke-width="2.2" stroke-linecap="round"/>');
  // Contour rings
  parts.push('<circle cx="62" cy="62" r="42" fill="none" stroke="rgba(255,244,217,0.20)" stroke-width="1"/>');
  parts.push('<circle cx="62" cy="62" r="22" fill="none" stroke="rgba(255,244,217,0.16)" stroke-width="1"/>');
  // Blips
  for (const b of (mm?.blips || [])) {
    let bx = Number(b.rel_x ?? 0) / 52.0;
    let bz = Number(b.rel_z ?? 0) / 52.0;
    const len = Math.hypot(bx, bz);
    if (len > 0.78) { bx = (bx / len) * 0.78; bz = (bz / len) * 0.78; }
    const px = (cx + bx * r).toFixed(1);
    const py = (cy + bz * r).toFixed(1);
    const fill = b.kind === 'portal' ? '#8de1cf' : b.kind === 'hostile' ? '#ff855e' : '#ffcf8c';
    parts.push('<circle cx="' + px + '" cy="' + py + '" r="3.4" fill="' + fill + '" stroke="#091c25" stroke-width="1"/>');
  }
  // Center player arrow
  const rad = (Number(mm?.heading_deg ?? headingDeg ?? 0) * Math.PI) / 180;
  const fx = Math.sin(rad), fy = -Math.cos(rad);
  const rx = Math.cos(rad), ry = Math.sin(rad);
  const tip = (cx + fx * 8).toFixed(1) + ',' + (cy + fy * 8).toFixed(1);
  const wr = (cx - fx * 4.5 + rx * 4.8).toFixed(1) + ',' + (cy - fy * 4.5 + ry * 4.8).toFixed(1);
  const nt = (cx - fx * 1.8).toFixed(1) + ',' + (cy - fy * 1.8).toFixed(1);
  const wl = (cx - fx * 4.5 - rx * 4.8).toFixed(1) + ',' + (cy - fy * 4.5 - ry * 4.8).toFixed(1);
  parts.push('<polygon points="' + tip + ' ' + wr + ' ' + nt + ' ' + wl + '" fill="#fff4d9" stroke="#091c25" stroke-width="1"/>');
  parts.push('</g>');
  return '<svg class="fp-minimap-svg" viewBox="0 0 124 124" aria-hidden="true">' + parts.join('') + '</svg>';
}

function spineIconSvg(kind) {
  const c = 'viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"';
  if (kind === 'traveler') return '<svg ' + c + '><polygon points="10,2.5 16.5,6.2 16.5,13.8 10,17.5 3.5,13.8 3.5,6.2"/><circle cx="10" cy="8.5" r="2.2"/><path d="M6.8 14.2A3.6 3.6 0 0 1 13.2 14.2"/></svg>';
  if (kind === 'journal') return '<svg ' + c + '><rect x="4" y="3" width="12" height="14" rx="1.2"/><line x1="7.5" y1="6.8" x2="12.5" y2="6.8"/><line x1="7.5" y1="10" x2="12.5" y2="10"/><line x1="7.5" y1="13.2" x2="10.8" y2="13.2"/></svg>';
  return '<svg ' + c + '><polygon points="3.5,5.5 8,4 12,5.5 16.5,4 16.5,14.5 12,16 8,14.5 3.5,16"/><line x1="8" y1="4" x2="8" y2="14.5"/><line x1="12" y1="5.5" x2="12" y2="16"/></svg>';
}

function renderV05Title(cfg = {}) {
  const host = document.getElementById('freeport-hud');
  const keyArtUrl = cfg.keyArtUrl || '/freeport.webp';
  const titleZh = cfg.titleZh || '烬冠之门';
  const subtitleEn = cfg.subtitleEn || 'CHRONICLES OF THE CINDER CROWN';
  const activeBlade = Number(cfg.activeBlade ?? 0);
  const versionStr = cfg.versionStr || 'v0.5.0';
  const blades = [
    { key: 'continue', label: '继续旅途' },
    { key: 'new', label: '新的开始' },
    { key: 'load', label: '读取存档' },
    { key: 'coop', label: '多人联机' },
    { key: 'settings', label: '设置' },
  ];
  const bladesHtml = blades.map((b, idx) => {
    const isAct = idx === activeBlade;
    return '<div class="fp-title-blade ' + (isAct ? 'is-active' : '') + '">'
      + '<span class="fp-title-blade__left"><span class="fp-title-blade__icon">' + menuBladeIconSvg(b.key) + '</span><span>' + esc(b.label) + '</span></span>'
      + (isAct ? '<span class="fp-title-blade__chev">&gt;</span>' : '')
      + '</div>';
  }).join('');

  host.innerHTML = '<section class="fp-title-stage" data-hud-island="title">'
    + '<img class="fp-title-keyart" src="' + esc(keyArtUrl) + '" alt="Freeport at Sundown"/>'
    + '<div class="fp-title-scrim"></div>'
    + '<div class="fp-title-vignette"></div>'
    + '<div class="fp-title-column">'
    +   '<div class="fp-title-hero">'
    +     crownSvg('fp-title-crown')
    +     '<h1 class="fp-title-heading">' + esc(titleZh) + '</h1>'
    +     '<p class="fp-title-en">' + esc(subtitleEn) + '</p>'
    +     '<div class="fp-title-divider"><span class="fp-title-divider__line"></span><span class="fp-title-divider__dot"></span><span class="fp-title-divider__diamond"></span><span class="fp-title-divider__dot"></span><span class="fp-title-divider__line"></span></div>'
    +     '<nav class="fp-title-blades">' + bladesHtml + '</nav>'
    +   '</div>'
    +   '<footer class="fp-title-footer">'
    +     '<span class="fp-title-hex">' + menuBladeIconSvg('load') + '</span>'
    +     '<span>已登记 3 名角色</span>'
    +     '<span class="fp-title-footer__diamond"></span>'
    +     '<span>2 个世界</span>'
    +     '<span class="fp-title-footer__rule"></span>'
    +     '<span class="fp-title-footer__ver fp-tabular">' + esc(versionStr) + '</span>'
    +   '</footer>'
    + '</div>'
    + '</section>';
}

function renderV05ExploreOrCombatHud(hudSnap, opts = {}) {
  const host = document.getElementById('freeport-hud');
  const isCombat = Boolean(opts.combatMode);
  const mm = hudSnap?.minimap || {};
  const vb = hudSnap?.vitals_and_buffs || {};
  const hb = hudSnap?.hotbar || {};
  const heading = Number(hudSnap?.compass?.heading_deg ?? mm.heading_deg ?? 18);

  const party = Array.isArray(hudSnap?.party) && hudSnap.party.length > 0 ? hudSnap.party : [
    { id: 'thorin', name_zh: '索林', level: 8, hp: 62, max_hp: 74, mp: 42, max_mp: 50, portrait: 'hero_dwarf_ranger', leader: true, init: 12 },
    { id: 'erin', name_zh: '艾琳', level: 6, hp: 46, max_hp: 52, mp: 54, max_mp: 60, portrait: 'hero_woodelf_druid', leader: false, init: 12 },
    { id: 'kael', name_zh: '凯尔', level: 5, hp: 44, max_hp: 48, mp: 30, max_mp: 40, portrait: 'hero_human_mercenary', leader: false, init: 12 },
  ];
  const leader = party[0];

  const partyHtml = party.slice(0, 3).map((m, idx) => {
    const hpPct = Math.max(0, Math.min(100, (Number(m.hp ?? 62) / Math.max(1, Number(m.max_hp ?? 74))) * 100));
    const mpPct = Math.max(0, Math.min(100, (Number(m.mp ?? 40) / Math.max(1, Number(m.max_mp ?? 50))) * 100));
    const pUrl = '/ui/portraits/' + esc(m.portrait || 'hero_dwarf_ranger') + '.webp';
    return '<div class="fp-party-card ' + (idx === 0 ? 'is-leader' : '') + '">'
      + '<img class="fp-party-card__img" src="' + pUrl + '" alt="' + esc(m.name_zh || '') + '"/>'
      + '<span class="fp-party-card__lv fp-tabular">L' + Number(m.level ?? 8) + '</span>'
      + '<div class="fp-party-card__bars">'
      +   '<div class="fp-party-card__hp" style="width:' + hpPct.toFixed(1) + '%"></div>'
      +   '<div class="fp-party-card__mp" style="width:' + mpPct.toFixed(1) + '%"></div>'
      + '</div>'
      + '</div>';
  }).join('');

  const topLeftChipsHtml = isCombat ? '' : (
    '<div class="fp-tl-chips">'
    + '<div class="fp-rank-chip" data-hud-island="rank_chip">' + atlasSpriteHtml('guild_f', 16) + '<span>' + esc(mm.rank_zh || 'F阶') + '</span></div>'
    + '<div class="fp-weather-pill" data-hud-island="weather_pill">' + atlasSpriteHtml('seasons', 16) + '<span>' + esc(mm.season_zh || '初春') + '</span><span class="fp-weather-pill__sep">|</span><span>' + esc(mm.weather || '天气晴朗') + '</span></div>'
    + '</div>'
  );

  // Top-Center is 100% EMPTY in Explore; Initiative Ribbon ONLY in Combat!
  const combatRibbonHtml = isCombat ? (
    '<section class="fp-combat-ribbon" data-hud-island="combat_ribbon">'
    + '<div class="fp-turn-counter"><span class="fp-turn-counter__lbl">回合</span><span class="fp-turn-counter__num fp-tabular">2</span></div>'
    + party.slice(0, 3).map((m, idx) => (
      '<div class="fp-init-card ' + (idx === 0 ? 'is-active' : '') + '">'
      + '<img class="fp-init-card__img" src="/ui/portraits/' + esc(m.portrait || 'hero_dwarf_ranger') + '.webp" alt=""/>'
      + '<span class="fp-init-card__init fp-tabular">' + Number(m.init ?? 12) + '</span>'
      + '<span class="fp-init-card__name">' + esc(m.name_zh || '') + '</span>'
      + '</div>'
    )).join('')
    + '</section>'
  ) : '';

  const hpCur = Math.round(Number(vb.hp ?? leader.hp ?? 62));
  const hpMax = Math.max(1, Math.round(Number(vb.max_hp ?? leader.max_hp ?? 74)));
  const stPct = Math.max(0, Math.min(100, (Number(vb.stamina ?? 86) / Math.max(1, Number(vb.max_stamina ?? 100))) * 100));

  const rawSlots = Array.isArray(hb.slots) && hb.slots.length >= 9 ? hb.slots.slice(0, 9) : [
    { slot: 1, id: 'sword', pip: 'green', active: true },
    { slot: 2, id: 'pickaxe', pip: '' },
    { slot: 3, id: 'bucket', pip: 'amber' },
    { slot: 4, id: 'hotpot', pip: '' },
    { slot: 5, id: 'water_staff', pip: 'green' },
    { slot: 6, id: 'ration', pip: '' },
    { slot: 7, id: 'fire_staff', pip: '' },
    { slot: 8, id: 'lantern', pip: '' },
    { slot: 9, id: 'bandage', pip: '' },
  ];
  const activeSlot = Number(hb.active_slot ?? 1);
  const bucketLiters = Number(hb.bucket_liters ?? 0);
  const bucketRatio = Math.max(0, Math.min(1, bucketLiters / Math.max(1, Number(hb.bucket_max_liters ?? 28))));

  const slotsHtml = rawSlots.map((s, idx) => {
    const num = Number(s.slot ?? (idx + 1));
    const isAct = num === activeSlot;
    const pipHtml = s.pip === 'green'
      ? '<span class="fp-slot__pip"></span>'
      : (s.pip === 'amber' ? '<span class="fp-slot__pip fp-slot__pip--amber"></span>' : '');
    const meterHtml = (s.id === 'bucket' && bucketRatio > 0.05)
      ? '<span class="fp-slot__meter"><span class="fp-slot__meter-fill" style="width:' + (bucketRatio * 100).toFixed(1) + '%"></span></span>'
      : '';
    return '<div class="fp-slot ' + (isAct ? 'is-active' : '') + '">'
      + '<span class="fp-slot__key fp-tabular">' + num + '</span>'
      + atlasSpriteHtml(s.id, 30)
      + pipHtml
      + meterHtml
      + '</div>';
  }).join('');

  const prompt = hb.interaction_prompt || {};
  const promptVisible = Boolean(prompt.visible && prompt.text && !opts.hidePrompt);
  const promptText = String(prompt.text || '').replace(/^\\[[A-Z0-9]+\\]\\s*/i, '');

  const districtTitle = mm.district_name_zh || '水磨坊峡谷';
  const coordsText = mm.coords_zh || '124, 713 [M]';
  const locPinText = mm.location_pin_zh || ('灰帆自由港·' + districtTitle);

  const dockRightHtml = isCombat
    ? '<div class="fp-end-turn-btn">' + atlasSpriteHtml('hourglass', 18) + '<span class="fp-end-turn-btn__zh">结束回合</span><span class="fp-end-turn-btn__key">SPACE</span></div>'
    : '<div class="fp-dock-actions">'
      + '<div class="fp-dock-chip">' + atlasSpriteHtml('mount', 16) + '<span>骑乘</span></div>'
      + '<div class="fp-dock-chip fp-dock-chip--compact">' + atlasSpriteHtml('pouch', 16) + '<span>+</span></div>'
      + '<div class="fp-dock-chip">' + atlasSpriteHtml('hourglass', 16) + '<span>回合</span></div>'
      + '</div>';

  const tacticalStripHtml = isCombat
    ? '<div class="fp-tactical-strip"><span class="fp-tactical-strip__chip">平地交锋 ±0</span><span class="fp-tactical-strip__chip">开阔无掩体 +0 AC</span><span class="fp-tactical-strip__chip">干地稳固</span></div>'
    : '';

  const bottomDockHtml = opts.hideBottomDock ? '' : (
    '<section class="fp-bottom-dock-wrap" data-hud-island="hotbar">'
    + tacticalStripHtml
    + '<div class="fp-interact-prompt ' + (promptVisible ? '' : 'is-hidden') + '"><span class="fp-keycap">' + esc(prompt.key || 'E') + '</span><span class="fp-interact-text">' + esc(promptText) + '</span></div>'
    + '<div class="fp-unified-dock ' + (isCombat ? 'is-combat' : '') + '">'
    +   '<span class="fp-dock-notch"></span>'
    +   '<div class="fp-dock-leader">'
    +     '<div class="fp-dock-avatar"><img src="/ui/portraits/' + esc(leader.portrait || 'hero_dwarf_ranger') + '.webp" alt=""/></div>'
    +     '<div class="fp-dock-vitals">'
    +       '<div class="fp-dock-hp-track"><div class="fp-dock-hp-fill" style="width:' + ((hpCur / hpMax) * 100).toFixed(1) + '%"></div><span class="fp-dock-hp-text fp-tabular">' + hpCur + '/' + hpMax + '</span></div>'
    +       '<div class="fp-dock-sub-track"><div class="fp-dock-sub-fill" style="width:' + stPct.toFixed(1) + '%"></div></div>'
    +     '</div>'
    +   '</div>'
    +   '<span class="fp-dock-divider"></span>'
    +   '<div class="fp-hotbar-grid">' + slotsHtml + '</div>'
    +   '<span class="fp-dock-divider"></span>'
    +   dockRightHtml
    + '</div>'
    + '</section>'
  );

  const hideLowerEdges = Boolean(opts.hideBottomDock);
  const locPinHtml = hideLowerEdges ? '' : (
    '<div class="fp-location-pin" data-hud-island="location">'
    + '<svg class="fp-location-pin__icon" viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M7 1.5C4.8 1.5 3.2 3.1 3.2 5.2C3.2 8.2 7 12.5 7 12.5C7 12.5 10.8 8.2 10.8 5.2C10.8 3.1 9.2 1.5 7 1.5Z"/><circle cx="7" cy="5.3" r="1.4" fill="currentColor"/></svg>'
    + '<span>' + esc(locPinText) + '</span>'
    + '</div>'
  );
  const diceChipHtml = hideLowerEdges ? '' : (
    '<div class="fp-dice-chip" data-hud-island="dice">' + atlasSpriteHtml('dice', 15) + '<span>骰录</span></div>'
  );

  host.innerHTML = ''
    + '<aside class="fp-tl-cluster">'
    +   '<div class="fp-party-rail" data-hud-island="party_rail">' + partyHtml + '</div>'
    +   topLeftChipsHtml
    + '</aside>'
    + combatRibbonHtml
    + '<aside class="fp-tr-cluster">'
    +   '<div class="fp-tr-toolbar" data-hud-island="tr_toolbar">'
    +     '<span class="fp-icon-btn">' + toolbarSvg('bag') + '</span>'
    +     '<span class="fp-icon-btn">' + toolbarSvg('wardrobe') + '</span>'
    +     '<span class="fp-icon-btn">' + toolbarSvg('trophy') + '</span>'
    +     '<span class="fp-icon-btn">' + toolbarSvg('journal') + '</span>'
    +     '<span class="fp-icon-btn">' + toolbarSvg('key') + '</span>'
    +     '<span class="fp-compass-dial">' + compassDialSvg(heading) + '</span>'
    +   '</div>'
    +   '<div class="fp-shared-core-pill" data-hud-island="shared_core"><svg viewBox="0 0 14 14" width="12" height="12" fill="none" stroke="#ffcf8c" stroke-width="1.4"><path d="M7 1.5L10.5 6.5L7 12.5L3.5 6.5Z"/></svg><span>共享核心</span></div>'
    +   '<div class="fp-minimap-wrap" data-hud-island="minimap">'
    +     '<div class="fp-minimap-ring-box">'
    +       '<div class="fp-minimap-ring">'
    +         circularParchmentMinimapSvg(mm, heading)
    +       '</div>'
    +       '<span class="fp-minimap-cardinal fp-minimap-cardinal--n">北</span>'
    +       '<span class="fp-minimap-cardinal fp-minimap-cardinal--e">东</span>'
    +       '<span class="fp-minimap-cardinal fp-minimap-cardinal--s">南</span>'
    +       '<span class="fp-minimap-cardinal fp-minimap-cardinal--w">西</span>'
    +     '</div>'
    +     '<div class="fp-minimap-plaque">'
    +       '<div class="fp-minimap-plaque__title">' + esc(districtTitle) + '</div>'
    +       '<div class="fp-minimap-plaque__coords fp-tabular">' + esc(coordsText) + '</div>'
    +     '</div>'
    +   '</div>'
    + '</aside>'
    + locPinHtml
    + bottomDockHtml
    + diceChipHtml;
}

function buildOtsDialogueHtml(dlg = {}) {
  const speaker = dlg.speaker || dlg.npcName || '磨坊总监托马斯';
  const demeanor = dlg.demeanor || '沉稳';
  const role = dlg.role || dlg.npcRole || '铁砧工匠会·灰帆港水磨坊';
  const portraitId = dlg.portrait || 'npc_blacksmith';
  const body = dlg.body || dlg.speech || '干得漂亮！引水渠主闸已经重新开启，九米水轮运转如常，蓝石石槽也注满了清澈渠水。按工匠会规矩，这份水磨坊工单与赏银由我为你签结。';
  const rawChoices = dlg.choices || [
    { label: '交付精磨面粉并结算工单', primary: true },
    { label: '询问水磨坊近况', primary: false },
    { label: '暂别，稍后再来', primary: false },
  ];
  const chipsHtml = rawChoices.slice(0, 4).map((c, idx) => {
    const label = typeof c === 'string' ? c.replace(/^\\[\\d+\\]\\s*/, '') : (c.label || c.text || '');
    const isPrim = typeof c === 'object' ? Boolean(c.primary ?? (idx === 0)) : (idx === 0);
    return '<span class="fp-ots-chip ' + (isPrim ? 'fp-ots-chip--primary' : '') + '">' + esc(label) + '</span>';
  }).join('');

  return '<article class="fp-ots-dialogue" data-hud-island="dialogue">'
    + '<div class="fp-ots-portrait"><img src="/ui/portraits/' + esc(portraitId) + '.webp" alt="' + esc(speaker) + '"/></div>'
    + '<div class="fp-ots-main">'
    +   '<header class="fp-ots-head">'
    +     '<div class="fp-ots-speaker-row">'
    +       '<h2 class="fp-ots-name">' + esc(speaker) + '</h2>'
    +       '<span class="fp-ots-demeanor">' + esc(demeanor) + '</span>'
    +       '<span class="fp-ots-role">' + esc(role) + '</span>'
    +     '</div>'
    +     '<span class="fp-close-circle" aria-label="关闭对话">×</span>'
    +   '</header>'
    +   '<p class="fp-ots-line">' + esc(body) + '</p>'
    +   '<div class="fp-ots-chips">' + chipsHtml + '</div>'
    + '</div>'
    + '</article>';
}

function renderV05JournalFolio(cfg = {}) {
  const host = document.getElementById('freeport-hud');
  const entries = cfg.entries || [
    { title: '灰帆灯塔夜雾潮钟', tag: '奇遇', teal: false, desc: '在云泊栈桥协助老司索校准雾钟，获知外海暗礁古航道海图。' },
    { title: '御工街老裁缝无损裁绒法', tag: '手作', teal: false, desc: '以传世铜剪顺织纹斜裁，珍稀云锦损耗率降至零。' },
    { title: '盐滩潮汐巨螯蟹迁徙痕', tag: '生态', teal: true, desc: '满月退潮时在礁湾北侧拾得完整的蓝晶甲壳蜕皮。' },
  ];

  const entriesHtml = entries.slice(0, 3).map((e) => (
    '<div class="fp-folio-entry">'
    + '<span class="fp-wax-hex ' + (e.teal ? 'fp-wax-hex--teal' : '') + '">' + toolbarSvg(e.teal ? 'trophy' : 'journal') + '</span>'
    + '<div class="fp-entry-main">'
    +   '<div class="fp-entry-top"><span class="fp-entry-title">' + esc(e.title) + '</span><span class="fp-entry-tag">' + esc(e.tag) + '</span></div>'
    +   '<div class="fp-entry-desc">' + esc(e.desc) + '</div>'
    + '</div>'
    + '</div>'
  )).join('');

  host.innerHTML = '<section class="fp-folio-backdrop" data-hud-island="journal_folio">'
    + '<div class="fp-folio-shell">'
    +   '<aside class="fp-folio-spine">'
    +     '<div class="fp-spine-top">'
    +       crownSvg('fp-spine-crown')
    +       '<nav class="fp-spine-tabs">'
    +         '<div class="fp-spine-tab"><span class="fp-spine-tab__icon">' + spineIconSvg('traveler') + '</span><span>行者</span></div>'
    +         '<div class="fp-spine-tab is-active"><span class="fp-spine-tab__icon">' + spineIconSvg('journal') + '</span><span>手札</span></div>'
    +         '<div class="fp-spine-tab"><span class="fp-spine-tab__icon">' + spineIconSvg('realm') + '</span><span>领地</span></div>'
    +       '</nav>'
    +     '</div>'
    +     '<span class="fp-spine-close" aria-label="关闭卷宗">×</span>'
    +   '</aside>'
    +   '<main class="fp-folio-body">'
    +     '<div class="fp-omen-banner">'
    +       '<img class="fp-omen-banner__bg" src="/freeport.webp" alt=""/>'
    +       '<div class="fp-omen-banner__scrim"></div>'
    +       '<div class="fp-omen-banner__left">'
    +         '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><line x1="12" y1="2" x2="12" y2="5"/><line x1="12" y1="19" x2="12" y2="22"/><line x1="2" y1="12" x2="5" y2="12"/><line x1="19" y1="12" x2="22" y2="12"/></svg>'
    +         '<span>星象沉静</span>'
    +       '</div>'
    +       '<div class="fp-omen-banner__right">今日风平星稳，道路如常，循步而行自有本分收获。</div>'
    +     '</div>'
    +     '<div class="fp-parchment-grid">'
    +       '<article class="fp-parchment-card">'
    +         '<header class="fp-card-header">'
    +           '<div class="fp-card-title-wrap"><span class="fp-card-title-icon">' + toolbarSvg('journal') + '</span><h2 class="fp-card-title">行旅手札</h2></div>'
    +           '<div class="fp-filter-chips">'
    +             '<span class="fp-filter-chip is-active">全部</span>'
    +             '<span class="fp-filter-chip">奇遇</span>'
    +             '<span class="fp-filter-chip">生态</span>'
    +             '<span class="fp-filter-chip">手作</span>'
    +           '</div>'
    +         '</header>'
    +         '<div class="fp-folio-entries">' + entriesHtml + '</div>'
    +       '</article>'
    +       '<article class="fp-parchment-card fp-parchment-card--facing">'
    +         '<header class="fp-card-header">'
    +           '<div class="fp-card-title-wrap"><span class="fp-card-title-icon">' + toolbarSvg('key') + '</span><h2 class="fp-card-title">器物铭刻</h2></div>'
    +         '</header>'
    +         '<div class="fp-artifact-tabs">'
    +           '<span class="fp-artifact-tab is-active">烬誓古剑</span>'
    +           '<span class="fp-artifact-tab">古黄杨织梭</span>'
    +         '</div>'
    +         '<div class="fp-artifact-hero">'
    +           '<div class="fp-artifact-hero__left"><span class="fp-wax-hex">' + toolbarSvg('key') + '</span><span class="fp-artifact-name">烬誓古剑</span></div>'
    +           '<span class="fp-entry-tag">个人铭刻</span>'
    +         '</div>'
    +         '<div class="fp-artifact-meta">'
    +           '<div>出自 官方精选大陆（STD1）</div>'
    +           '<div>首持·索林·铜砧</div>'
    +           '<div>现持·索林·铜砧</div>'
    +         '</div>'
    +         '<div class="fp-artifact-chronicle">'
    +           '<div class="fp-artifact-eyebrow">所得纪事</div>'
    +           '<div class="fp-artifact-line fp-tabular">铭刻于第 27 日</div>'
    +           '<div class="fp-artifact-line">灰帆深井第30层守卫战后亲手锻成</div>'
    +         '</div>'
    +       '</article>'
    +     '</div>'
    +     '<section class="fp-claim-strip">'
    +       '<div class="fp-claim-head">'
    +         '<div class="fp-claim-title">' + toolbarSvg('bag') + '<span>待领匣</span></div>'
    +         '<span class="fp-claim-badge fp-tabular">1 件待领</span>'
    +       '</div>'
    +       '<div class="fp-claim-row">'
    +         '<div class="fp-claim-item">'
    +           atlasSpriteHtml('warhammer', 24)
    +           '<span class="fp-claim-item__name">霜纹古锻锤</span>'
    +           '<span class="fp-claim-item__tag">暂存投递</span>'
    +         '</div>'
    +         '<span class="fp-claim-btn">领取</span>'
    +       '</div>'
    +     '</section>'
    +   '</main>'
    + '</div>'
    + '</section>';
}

function auditV05Hud() {
  const host = document.getElementById('freeport-hud');
  const vw = window.innerWidth || 1280;
  const vh = window.innerHeight || 720;
  const overflows = [];
  let blurViolations = 0;

  for (const el of host.querySelectorAll('*')) {
    if (el.tagName === 'IMG' || el.tagName === 'SVG' || el.closest('svg')) continue;
    const st = getComputedStyle(el);
    if ((st.backdropFilter && st.backdropFilter !== 'none') || (st.filter && st.filter.includes('blur'))) {
      blurViolations += 1;
    }
    if (el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 2) {
      overflows.push({ cls: el.className, kind: 'x', sw: el.scrollWidth, cw: el.clientWidth, text: (el.textContent || '').slice(0, 32) });
    }
    if (el.clientHeight > 0 && el.scrollHeight > el.clientHeight + 2) {
      overflows.push({ cls: el.className, kind: 'y', sh: el.scrollHeight, ch: el.clientHeight, text: (el.textContent || '').slice(0, 32) });
    }
  }

  const islands = [...host.querySelectorAll('[data-hud-island]')].map((el) => {
    const r = el.getBoundingClientRect();
    return { id: el.getAttribute('data-hud-island'), x: r.left, y: r.top, w: r.width, h: r.height, right: r.right, bottom: r.bottom };
  });
  let overlapCount = 0;
  let totalArea = 0;
  for (let i = 0; i < islands.length; i += 1) {
    totalArea += islands[i].w * islands[i].h;
    for (let j = i + 1; j < islands.length; j += 1) {
      const a = islands[i], b = islands[j];
      if (a.x < b.right && a.right > b.x && a.y < b.bottom && a.bottom > b.y) overlapCount += 1;
    }
  }

  const allText = host.textContent || '';
  const forbidden = ['60 FPS', '316 精雕', '0 Thrash', 'Rust 权威', '0 J 守恒', '0 模糊滤镜', 'Vertical Slice'];
  const debugHits = forbidden.filter((tok) => allText.includes(tok));
  const atlasSprites = host.querySelectorAll('.fp-atlas-sprite').length;
  const loadedPortraits = [...host.querySelectorAll('img')].filter((im) => im.complete && im.naturalWidth > 0).length;

  return {
    overflowCount: overflows.length,
    overflows: overflows.slice(0, 8),
    blurViolations,
    overlapCount,
    coverageRatio: Number((totalArea / Math.max(1, vw * vh)).toFixed(4)),
    islandCount: islands.length,
    atlasSprites,
    loadedPortraits,
    debugHits,
  };
}

async function preloadV05Assets() {
  try {
    const resp = await fetch('/ui/atlas/icon-manifest.json');
    if (resp.ok) atlasManifest = await resp.json();
  } catch (_e) {}
  const preloadUrls = Object.values(PAGE_URL_MAP).concat([
    '/freeport.webp',
    '/ui/portraits/hero_dwarf_ranger.webp',
    '/ui/portraits/hero_woodelf_druid.webp',
    '/ui/portraits/hero_human_mercenary.webp',
    '/ui/portraits/npc_blacksmith.webp',
    '/ui/portraits/npc_homestead_farmer.webp',
  ]);
  await Promise.all(preloadUrls.map((u) => new Promise((res) => {
    const im = new Image();
    im.onload = res;
    im.onerror = res;
    im.src = u;
  })));
}

async function installV05Override() {
  await preloadV05Assets();
  while (typeof window.__seedProofRenderShot !== 'function') {
    await new Promise((r) => setTimeout(r, 15));
  }
  const origRender = window.__seedProofRenderShot;
  window.__seedProofRenderShot = async function wrappedV05RenderShot(payload) {
    const mode = String(payload.overlayMode || 'hud');
    const basePayload = (mode === 'journal' || mode === 'combat' || mode === 'dialogue')
      ? { ...payload, overlayMode: 'hud' }
      : payload;
    const res = await origRender(basePayload);
    if (mode === 'title') {
      renderV05Title(payload.titleOverlay || {});
    } else if (mode === 'journal' || mode === 'dialogue_and_panels') {
      renderV05JournalFolio(payload.journalOverlay || payload.dialogueOverlay || {});
      if (mode === 'dialogue_and_panels' && payload.dialogueOverlay?.showDialogueBar) {
        const host = document.getElementById('freeport-hud');
        host.insertAdjacentHTML('beforeend', buildOtsDialogueHtml(payload.dialogueOverlay));
      }
    } else if (mode === 'dialogue') {
      renderV05ExploreOrCombatHud(payload.hudSnap, { combatMode: false, hideBottomDock: true, hidePrompt: true });
      const host = document.getElementById('freeport-hud');
      host.insertAdjacentHTML('beforeend', buildOtsDialogueHtml(payload.dialogueOverlay || {}));
    } else {
      renderV05ExploreOrCombatHud(payload.hudSnap, { combatMode: mode === 'combat' || Boolean(payload.combatMode) });
    }
    const imgs = [...document.querySelectorAll('#freeport-hud img')];
    await Promise.all(imgs.map((img) => (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = r; img.onerror = r; }))));
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    res.hudAudit = auditV05Hud();
    return res;
  };
  window.__seedProofV05Ready = true;
}

installV05Override();
`;
}

function startLocalProofServer({ threeRoot, dumpBinPath, glbRegistry }) {
  const templatePath = path.join(__dirname, 'lib', 'webgl2-proof-template.html');
  const hudCssPath = path.join(__dirname, 'lib', 'freeport-hud-overlay.css');
  const tokensCssPath = path.join(REPO_ROOT, 'src', 'ui', 'design', 'tokens.css');
  const portraitsDir = path.join(REPO_ROOT, 'godot', 'assets', 'ui', 'portraits');
  const atlasDir = path.join(REPO_ROOT, 'godot', 'assets', 'ui', 'atlas');
  const v05OverrideJs = buildV05HudOverrideScript();
  const freeportWebpPath = fs.existsSync(path.join(REPO_ROOT, 'src', 'title', 'freeport.webp'))
    ? path.join(REPO_ROOT, 'src', 'title', 'freeport.webp')
    : path.join(REPO_ROOT, 'godot', 'assets', 'ui', 'freeport.webp');

  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqUrl = new URL(req.url || '/', 'http://127.0.0.1');
        const p = reqUrl.pathname;

        const sendFile = (absPath, overrideMime = null) => {
          if (!absPath || !fs.existsSync(absPath)) {
            res.writeHead(404); res.end('Not Found'); return;
          }
          const ext = path.extname(absPath).toLowerCase();
          res.writeHead(200, {
            'Content-Type': overrideMime || MIME_TYPES[ext] || 'application/octet-stream',
            'Cache-Control': 'no-store',
          });
          fs.createReadStream(absPath).pipe(res);
        };

        if (p === '/' || p === '/index.html') {
          const rawHtml = fs.readFileSync(templatePath, 'utf8');
          const injectedHtml = rawHtml.replace('</body>', '  <script type="module" src="/v05-hud-override.js"></script>\n</body>');
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(injectedHtml);
        } else if (p === '/v05-hud-override.js') {
          res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(v05OverrideJs);
        } else if (p === '/tokens.css') {
          sendFile(tokensCssPath, 'text/css; charset=utf-8');
        } else if (p === '/freeport-hud-overlay.css') {
          sendFile(hudCssPath, 'text/css; charset=utf-8');
        } else if (p === '/freeport.webp') {
          sendFile(freeportWebpPath, 'image/webp');
        } else if (p.startsWith('/ui/portraits/')) {
          const rel = path.basename(p.slice('/ui/portraits/'.length));
          const resolved = path.resolve(portraitsDir, rel);
          if (!resolved.startsWith(portraitsDir + path.sep)) {
            res.writeHead(403); res.end('Forbidden'); return;
          }
          sendFile(resolved);
        } else if (p.startsWith('/ui/atlas/')) {
          const rel = path.basename(p.slice('/ui/atlas/'.length));
          const resolved = path.resolve(atlasDir, rel);
          if (!resolved.startsWith(atlasDir + path.sep)) {
            res.writeHead(403); res.end('Forbidden'); return;
          }
          sendFile(resolved);
        } else if (p === '/dump.bin') {
          sendFile(dumpBinPath, 'application/octet-stream');
        } else if (p === '/glb') {
          const idx = Number(reqUrl.searchParams.get('id'));
          const abs = (Number.isInteger(idx) && idx >= 0 && idx < glbRegistry.length) ? glbRegistry[idx] : null;
          sendFile(abs, 'model/gltf-binary');
        } else if (p.startsWith('/vendor/three/')) {
          const rel = p.slice('/vendor/three/'.length);
          const resolved = path.resolve(threeRoot, rel);
          if (!resolved.startsWith(threeRoot + path.sep)) {
            res.writeHead(403); res.end('Forbidden'); return;
          }
          sendFile(resolved);
        } else {
          res.writeHead(404); res.end('Not Found');
        }
      } catch (err) {
        res.writeHead(500);
        res.end(String(err?.message || err));
      }
    });

    server.on('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port, baseUrl: `http://127.0.0.1:${addr.port}` });
    });
  });
}

export async function renderShotsWebgl2({ shots, dump, dumpBinPath, demoBoxes, baseHudSnap, width, height, roots = resolveRepoRoots() }) {
  const pw = resolvePlaywrightRuntime();
  if (!pw.available) {
    throw new Error(`Playwright Python runtime unavailable (${pw.reason})`);
  }
  const threeRoot = resolveThreeRoot(roots);
  if (!threeRoot) {
    throw new Error('Three.js module not found in node_modules/three');
  }

  // Build whitelisted GLB registry (deduplicated absolute paths -> /glb?id=N)
  const glbIndexByPath = new Map();
  const glbRegistry = [];
  const registerGlb = (absPath) => {
    if (!absPath || !fs.existsSync(absPath)) return null;
    if (!glbIndexByPath.has(absPath)) {
      glbIndexByPath.set(absPath, glbRegistry.length);
      glbRegistry.push(absPath);
    }
    return `/glb?id=${glbIndexByPath.get(absPath)}`;
  };

  const vmPaths = resolveViewmodelGlbs(roots);
  const viewmodelUrls = {};
  for (const [k, abs] of Object.entries(vmPaths)) {
    const url = registerGlb(abs);
    if (url) viewmodelUrls[k] = url;
  }

  const glbInstances = [];
  for (const asset of (dump?.hydrated_assets || [])) {
    let abs = asset.glb_abs_path;
    if (abs && !fs.existsSync(abs)) {
      abs = resolveAssetPath(path.basename(abs), roots);
    }
    const url = registerGlb(abs);
    if (!url) continue;
    glbInstances.push({
      url,
      lod: asset.lod != null ? asset.lod : null,
      mat4: asset.mat4 ? Array.from(asset.mat4) : null,
      godot12: asset.mat4 ? null : Array.from(asset.visual_transform || asset.root_transform || []),
    });
  }

  const hasDumpBin = Boolean(dumpBinPath && fs.existsSync(dumpBinPath));
  const { server, baseUrl } = await startLocalProofServer({ threeRoot, dumpBinPath, glbRegistry });

  const firstWorldIdx = shots.findIndex((s) => (s.overlayMode || 'hud') !== 'title');
  const jobPayloads = shots.map((shot, idx) => {
    const camPos = shot.camPos || [-324.0, 35.62, -468.0];
    const camTarget = shot.camTarget || [-318.0, 36.2, -482.0];
    const cam = makeLookAtCamera(camPos, camTarget, shot.fovDeg ?? FP_FOV_DEG, shot.near ?? 0.08, shot.far ?? 2400);
    const hudSnap = mergeShotHudSnapshot(shot, baseHudSnap, cam);
    fs.mkdirSync(path.dirname(shot.outPath), { recursive: true });
    const isFirstWorld = (idx === firstWorldIdx);
    return {
      outPath: shot.outPath,
      renderPayload: {
        width,
        height,
        camPos,
        camTarget,
        fovDeg: shot.fovDeg ?? FP_FOV_DEG,
        near: shot.near ?? 0.08,
        far: shot.far ?? 2400,
        sunDir: shot.sunDir || [0.52, 0.56, -0.64],
        skyPreset: shot.skyPreset || 'day',
        wetness: shot.wetness ?? null,
        overlayMode: shot.overlayMode || 'hud',
        combatMode: Boolean(shot.combatMode),
        titleOverlay: shot.titleOverlay || null,
        dialogueOverlay: shot.dialogueOverlay || null,
        journalOverlay: shot.journalOverlay || null,
        hideViewmodel: Boolean(shot.hideViewmodel),
        lanternLights: shot.lanternLights || [],
        fogDensity: shot.fogDensity ?? 0.0022,
        shadowFrustumHalf: shot.shadowFrustumHalf ?? 42.0,
        rebuildWorld: shot.rebuildWorld ?? isFirstWorld,
        hasDumpBin,
        demoBoxes: isFirstWorld ? (demoBoxes || []) : [],
        arrayMeshes: isFirstWorld ? (dump?.array_meshes || []) : [],
        multiMeshes: isFirstWorld ? (dump?.multimeshes || []) : [],
        glbInstances: isFirstWorld ? glbInstances : [],
        viewmodelUrls,
        hudSnap,
      },
    };
  });

  const pyRunner = `
import json, sys
from playwright.sync_api import sync_playwright

cfg = json.loads(sys.stdin.read())
launch_args = [
    "--use-gl=angle",
    "--use-angle=swiftshader",
    "--enable-webgl",
    "--enable-unsafe-swiftshader",
    "--ignore-gpu-blocklist",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--hide-scrollbars",
    "--mute-audio",
]
if cfg.get("executable_path") and not cfg.get("is_headless_shell"):
    launch_args.append("--headless=new")

results = []
console_errors = []
with sync_playwright() as p:
    kw = {"headless": True, "args": launch_args}
    if cfg.get("executable_path"):
        kw["executable_path"] = cfg["executable_path"]
    browser = p.chromium.launch(**kw)
    context = browser.new_context(
        viewport={"width": int(cfg["width"]), "height": int(cfg["height"])},
        device_scale_factor=1,
    )
    page = context.new_page()
    page.on("pageerror", lambda e: console_errors.append(f"pageerror: {e}"))
    page.on("console", lambda m: console_errors.append(f"console.{m.type}: {m.text}") if m.type == "error" else None)
    page.goto(cfg["base_url"], wait_until="domcontentloaded", timeout=30000)
    page.wait_for_function("() => window.__seedProofReady === true && window.__seedProofV05Ready === true", timeout=30000)

    for job in cfg["jobs"]:
        meta = page.evaluate("(payload) => window.__seedProofRenderShot(payload)", job["renderPayload"])
        page.screenshot(path=job["outPath"], type="png")
        results.append({"outPath": job["outPath"], "meta": meta})

    browser.close()

print(json.dumps({"ok": True, "results": results, "consoleErrors": console_errors}))
`;

  try {
    const t0 = performance.now();
    const stdinPayload = JSON.stringify({
      base_url: baseUrl,
      width,
      height,
      executable_path: pw.executablePath,
      is_headless_shell: pw.isHeadlessShell,
      jobs: jobPayloads,
    });
    const stdout = await new Promise((resolve, reject) => {
      const child = spawn(pw.pythonBin, ['-c', pyRunner], {
        stdio: ['pipe', 'pipe', 'pipe'],
      });
      const outChunks = [];
      const errChunks = [];
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        child.kill('SIGKILL');
        reject(new Error('Headless Chromium WebGL2 runner timed out after 120s'));
      }, 120000);
      child.stdout.on('data', (d) => outChunks.push(d));
      child.stderr.on('data', (d) => errChunks.push(d));
      child.on('error', (err) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        reject(err);
      });
      child.on('close', (code) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        const outStr = Buffer.concat(outChunks).toString('utf8');
        const errStr = Buffer.concat(errChunks).toString('utf8');
        if (code !== 0) {
          reject(new Error(`Playwright exited with code ${code}: ${errStr.trim() || outStr.trim()}`));
        } else {
          resolve(outStr);
        }
      });
      child.stdin.end(stdinPayload);
    });
    const parsed = JSON.parse(stdout.trim());
    const elapsedMs = Math.round(performance.now() - t0);
    for (const item of parsed.results) {
      const m = item.meta || {};
      const hud = m.hudAudit || {};
      console.log(
        `[FP-PROOF] backend=webgl2 ${path.basename(item.outPath)} ${m.width}x${m.height}`
        + ` glbs=${m.glbCount ?? 0} tris=${m.tris ?? 0} calls=${m.drawCalls ?? 0}`
        + ` vm=${m.viewmodel?.slotId || 'sword'}(${(m.viewmodel?.loadedViewmodelGlbs || []).length}glb)`
        + ` hud_overflow=${hud.overflowCount ?? 0} blur=${hud.blurViolations ?? 0} cov=${((hud.coverageRatio || 0) * 100).toFixed(1)}%`
        + ` time=${elapsedMs}ms`
      );
    }
    if (parsed.consoleErrors && parsed.consoleErrors.length > 0) {
      console.warn('[FP-PROOF] WebGL2 console errors:', parsed.consoleErrors.join(' | '));
    }
    return { backend: 'webgl2', elapsedMs, results: parsed.results, consoleErrors: parsed.consoleErrors || [] };
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

// ============================================================================
// 6. Graceful Pure-Node CPU Software Fallback (Only When Playwright Absent)
// ============================================================================

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const len = data.length;
  const out = new Uint8Array(12 + len);
  const dv = new DataView(out.buffer);
  dv.setUint32(0, len, false);
  out[4] = type.charCodeAt(0); out[5] = type.charCodeAt(1);
  out[6] = type.charCodeAt(2); out[7] = type.charCodeAt(3);
  out.set(data, 8);
  dv.setUint32(8 + len, crc32(out.subarray(4, 8 + len)), false);
  return out;
}

function encodePngRgba(width, height, rgba) {
  const sig = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = new Uint8Array(13);
  const dv = new DataView(ihdr.buffer);
  dv.setUint32(0, width, false); dv.setUint32(4, height, false);
  ihdr[8] = 8; ihdr[9] = 6;
  const rowBytes = width * 4;
  const raw = new Uint8Array((rowBytes + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const srcOff = y * rowBytes;
    const dstOff = y * (rowBytes + 1);
    raw[dstOff] = 1;
    raw[dstOff + 1] = rgba[srcOff];
    raw[dstOff + 2] = rgba[srcOff + 1];
    raw[dstOff + 3] = rgba[srcOff + 2];
    raw[dstOff + 4] = rgba[srcOff + 3];
    for (let x = 4; x < rowBytes; x += 1) {
      raw[dstOff + 1 + x] = (rgba[srcOff + x] - rgba[srcOff + x - 4]) & 0xff;
    }
  }
  const comp = deflateSync(raw, { level: 5 });
  const c1 = pngChunk('IHDR', ihdr);
  const c2 = pngChunk('IDAT', new Uint8Array(comp.buffer, comp.byteOffset, comp.byteLength));
  const c3 = pngChunk('IEND', new Uint8Array(0));
  const out = new Uint8Array(sig.length + c1.length + c2.length + c3.length);
  let p = 0;
  out.set(sig, p); p += sig.length;
  out.set(c1, p); p += c1.length;
  out.set(c2, p); p += c2.length;
  out.set(c3, p);
  return out;
}

function renderCpuFallbackShot(shot, baseHudSnap, W, H) {
  const t0 = performance.now();
  const fb = new Uint8Array(W * H * 4);
  const cam = makeLookAtCamera(shot.camPos, shot.camTarget, shot.fovDeg ?? FP_FOV_DEG);
  // Freeport at sundown gradient sky + deep teal ground band fallback
  for (let y = 0; y < H; y += 1) {
    const v = y / Math.max(1, H - 1);
    let r, g, b;
    if (v < 0.52) {
      const t = v / 0.52;
      r = Math.round(42 + (226 - 42) * t);
      g = Math.round(90 + (188 - 90) * t);
      b = Math.round(146 + (142 - 146) * t);
    } else {
      const t = (v - 0.52) / 0.48;
      r = Math.round(126 + (74 - 126) * t);
      g = Math.round(114 + (68 - 114) * t);
      b = Math.round(96 + (58 - 96) * t);
    }
    const rowOff = y * W * 4;
    for (let x = 0; x < W; x += 1) {
      const o = rowOff + x * 4;
      fb[o] = r; fb[o + 1] = g; fb[o + 2] = b; fb[o + 3] = 255;
    }
  }
  // Draw clean solid Freeport-at-Sundown HUD plate silhouettes (zero blur)
  const fillRect = (x0, y0, rw, rh, col, border = null) => {
    const x1 = Math.min(W - 1, Math.floor(x0 + rw));
    const y1 = Math.min(H - 1, Math.floor(y0 + rh));
    for (let py = Math.max(0, Math.floor(y0)); py <= y1; py += 1) {
      for (let px = Math.max(0, Math.floor(x0)); px <= x1; px += 1) {
        const isEdge = border && (px === Math.floor(x0) || px === x1 || py === Math.floor(y0) || py === y1);
        const c = isEdge ? border : col;
        const o = (py * W + px) * 4;
        fb[o] = c[0]; fb[o + 1] = c[1]; fb[o + 2] = c[2]; fb[o + 3] = 255;
      }
    }
  };
  const hud = mergeShotHudSnapshot(shot, baseHudSnap, cam);
  // Warm-paper quest folio (#f1e6ca + #943826 left accent)
  fillRect(16, 16, 294, 152, [241, 230, 202], [148, 56, 38]);
  fillRect(16, 16, 3, 152, [148, 56, 38]);
  // Deep-teal top compass (#071c25 + #ffcf8c top accent)
  fillRect(Math.round((W - 472) * 0.5), 14, 472, 44, [7, 28, 37], [255, 207, 140]);
  // Top-right minimap (#091c25 + #ffcf8c border)
  fillRect(W - 180, 14, 164, 164, [9, 28, 37], [255, 207, 140]);
  // Bottom-left vitals plate
  fillRect(16, H - 144, 312, 128, [7, 28, 37], [180, 222, 212]);
  // Bottom-center 8-slot hotbar with vermilion active highlight
  const barW = 8 * 62 + 7 * 6;
  const barX = Math.round((W - barW) * 0.5);
  const activeSlot = Number(hud?.hotbar?.active_slot ?? 1);
  for (let i = 0; i < 8; i += 1) {
    const isSel = (i + 1) === activeSlot;
    fillRect(barX + i * 68, H - 76, 62, 60, isSel ? [148, 56, 38] : [7, 28, 37], isSel ? [255, 133, 94] : [180, 222, 212]);
  }

  fs.mkdirSync(path.dirname(shot.outPath), { recursive: true });
  fs.writeFileSync(shot.outPath, encodePngRgba(W, H, fb));
  const elapsedMs = Math.round(performance.now() - t0);
  console.log(`[FP-PROOF] backend=cpu-fallback ${path.basename(shot.outPath)} ${W}x${H} time=${elapsedMs}ms`);
  return { outPath: shot.outPath, backend: 'cpu-fallback', elapsedMs };
}

// ============================================================================
// 7. CLI Argument Parser & Main Execution Entry Point
// ============================================================================

export function parseCliArgs(argv) {
  const opts = {
    demo: false,
    dumpJson: '',
    dumpBin: '',
    hudJson: '',
    shotsJson: '',
    outDir: '',
    outFile: '',
    width: 1280,
    height: 720,
    slot: null,
    backend: 'auto',
  };
  const pos = [];
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--demo' || a === '--self-test') opts.demo = true;
    else if (a === '--scene' || a === '--dump-json') opts.dumpJson = argv[++i] || '';
    else if (a === '--dump-bin') opts.dumpBin = argv[++i] || '';
    else if (a === '--hud-json') opts.hudJson = argv[++i] || '';
    else if (a === '--shots-json') opts.shotsJson = argv[++i] || '';
    else if (a === '--out-dir') opts.outDir = argv[++i] || '';
    else if (a === '--out') opts.outFile = argv[++i] || '';
    else if (a === '--width') opts.width = Math.max(640, parseInt(argv[++i], 10) || 1280);
    else if (a === '--height') opts.height = Math.max(360, parseInt(argv[++i], 10) || 720);
    else if (a === '--slot') opts.slot = parseInt(argv[++i], 10);
    else if (a === '--backend') opts.backend = String(argv[++i] || 'auto').toLowerCase();
    else if (!a.startsWith('--')) pos.push(a);
  }
  if (!opts.dumpJson && pos[0]) opts.dumpJson = pos[0];
  if (!opts.dumpBin && pos[1]) opts.dumpBin = pos[1];
  if (!opts.outDir && pos[2]) opts.outDir = pos[2];
  if (!opts.hudJson && pos[3]) opts.hudJson = pos[3];
  if (opts.dumpJson && !opts.dumpBin) {
    const sibMeshes = path.join(path.dirname(opts.dumpJson), 'meshes.bin');
    const sameStem = opts.dumpJson.replace(/\.json$/i, '.bin');
    if (fs.existsSync(sameStem)) opts.dumpBin = sameStem;
    else if (fs.existsSync(sibMeshes)) opts.dumpBin = sibMeshes;
  }
  if (!opts.dumpJson) opts.demo = true;
  return opts;
}

export async function renderDesktopFpProof(opts) {
  const roots = resolveRepoRoots();
  let hudSnap = null;
  if (opts.hudJson && fs.existsSync(opts.hudJson)) {
    hudSnap = JSON.parse(fs.readFileSync(opts.hudJson, 'utf8'));
  }

  let shots = [];
  let dump = null;
  let demoBoxes = null;
  let dumpBinPath = '';

  if (opts.demo) {
    const built = buildDemoCourtyardScene(roots);
    demoBoxes = built.demoBoxes;
    dump = built.dump;
    const outPath = opts.outFile
      || path.join(opts.outDir || os.tmpdir(), 'seed_v03_fp_hud_demo.png');
    shots = [{
      outPath,
      camPos: [-1.1, FP_EYE_HEIGHT_M, 2.2],
      camTarget: [-1.8, 2.15, -20.0],
      fovDeg: FP_FOV_DEG,
      near: 0.08,
      far: 900,
      sunDir: [0.36, 0.34, -0.87],
      fogDensity: 0.0024,
      shadowFrustumHalf: 38.0,
      hudOverrides: opts.slot ? { active_slot: opts.slot } : null,
    }];
  } else {
    dump = JSON.parse(fs.readFileSync(opts.dumpJson, 'utf8'));
    dumpBinPath = opts.dumpBin || '';
    const outDir = opts.outDir || (opts.outFile ? path.dirname(opts.outFile) : path.dirname(opts.dumpJson));
    fs.mkdirSync(outDir, { recursive: true });

    const defaultShots = [
      {
        filename: 'seed_v03_fp_01_hydromill.png',
        camPos: [-324.0, 34.0 + FP_EYE_HEIGHT_M, -468.0],
        camTarget: [-318.0, 36.2, -486.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '水磨坊', active_slot: opts.slot ?? 2, prompt_text: '[E] 提桶接水 - 水磨坊干石槽' },
      },
      {
        filename: 'seed_v03_fp_02_market_street.png',
        camPos: [58.0, 12.0 + FP_EYE_HEIGHT_M, -424.0],
        camTarget: [72.0, 14.5, -456.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '下城集市', active_slot: opts.slot ?? 1, prompt_text: '[E] 与磨坊主管托马斯交谈' },
      },
      {
        filename: 'seed_v03_fp_03_citadel_crown.png',
        camPos: [312.0, 168.0 + FP_EYE_HEIGHT_M, -1088.0],
        camTarget: [358.0, 174.0, -1148.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '烬冠王城', active_slot: opts.slot ?? 3, prompt_text: '[E] 瞻仰烬冠王座尖塔' },
      },
      {
        filename: 'seed_v03_fp_04_wilds_deepwell.png',
        camPos: [-784.0, 38.0 + FP_EYE_HEIGHT_M, -804.0],
        camTarget: [-808.0, 39.8, -834.0],
        fovDeg: FP_FOV_DEG,
        hudOverrides: { district_name_zh: '城外荒野', active_slot: opts.slot ?? 1, prompt_text: '[E] 进入深井地下城 (第1层)' },
      },
    ];

    const customShots = (opts.shotsJson && fs.existsSync(opts.shotsJson))
      ? JSON.parse(fs.readFileSync(opts.shotsJson, 'utf8'))
      : null;
    const rawShots = Array.isArray(customShots) && customShots.length > 0
      ? customShots
      : (Array.isArray(dump.shots) && dump.shots.length > 0 ? dump.shots : defaultShots);

    shots = rawShots.map((s, idx) => ({
      ...s,
      outPath: (opts.outFile && (rawShots.length === 1 || idx === 0))
        ? opts.outFile
        : path.join(outDir, s.filename || `seed_v03_shot_${idx + 1}.png`),
      hudOverrides: opts.slot
        ? { ...(s.hudOverrides || {}), active_slot: opts.slot }
        : (s.hudOverrides || null),
    }));
    if (opts.outFile && shots.length > 1) {
      shots = [shots[0]];
    }
  }

  if (opts.backend !== 'cpu') {
    try {
      return await renderShotsWebgl2({
        shots,
        dump,
        dumpBinPath,
        demoBoxes,
        baseHudSnap: hudSnap,
        width: opts.width,
        height: opts.height,
        roots,
      });
    } catch (err) {
      if (opts.backend === 'webgl2') throw err;
      console.warn(`[FP-PROOF] WebGL2 unavailable (${err?.message || err}); falling back to CPU rasterizer.`);
    }
  }

  const results = shots.map((shot) => renderCpuFallbackShot(shot, hudSnap, opts.width, opts.height));
  return { backend: 'cpu-fallback', results, consoleErrors: [] };
}

async function main() {
  const opts = parseCliArgs(process.argv.slice(2));
  await renderDesktopFpProof(opts);
}

const isCliEntry = process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);
if (isCliEntry) {
  main().catch((err) => {
    console.error('[FP-PROOF] Fatal error:', err);
    process.exit(1);
  });
}
