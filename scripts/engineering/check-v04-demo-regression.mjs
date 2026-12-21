#!/usr/bin/env node
/**
 * @file scripts/engineering/check-v04-demo-regression.mjs
 * Unified Permanent Demo Quality & Gameplay Anti-Regression Gate (V04-PERF-REGRESSION / Astra V03-Z).
 *
 * Single-command CI gate enforcing every Demo quality, visual, UI, and Rust authority invariant:
 *   1. Real Baked Catalog (`godot/assets/catalog/catalog_manifest.json`):
 *      - >= 315 real baked .glb files verified on disk (0 missing)
 *      - `fp_first_person_arms_hands.glb` present in manifest and on disk
 *      - >= 24 flora assets
 *      - >= 8 vessel assets
 *      - 8/8 hotbar weapons/tools calibrated and baked as real .glb files
 *   2. First-Person Grip Profiles & Zero BoxMesh in Viewmodel (`godot/data/fp_grip_profiles.json` + `player_controller.gd`):
 *      - All 9 slots (sword, bucket, water_staff, fire_staff, pickaxe, ration, lantern, map, empty) calibrated
 *      - Zero BoxMesh allocations in first-person viewmodel & weapon/hand grip logic
 *   3. Freeport at Sundown UI Compliance:
 *      - Zero blur / BackBufferCopy / hint_screen_texture / ShaderMaterial violations in
 *        `launch_menu.gd`, `seed_hud.gd`, `seed_game_panels.gd`, and `godot/themes/freeport_sundown_*`
 *      - `godot/assets/ui/freeport.webp` present (> 100 KB)
 *      - Core Freeport palette tokens present and character hygiene clean (0 space-middot-space, 0 emoji)
 *   4. Authoritative Rust Hydro-Mill Gameplay Loop (`godot/scripts/seed_world_main.gd`):
 *      - All 7 authoritative Rust hydro-mill hooks present (`mill_step_physics`, `mill_set_sluice`,
 *        `mill_bucket_scoop`, `mill_bucket_pour_trough`, `mill_accept_contract`, `mill_settle_contract`,
 *        `mill_query_state`)
 *      - Zero legacy `submitted_j / 36.0` fake GDScript flour hacks
 *      - Zero legacy `required_power_j: 0` hydro-mill / flour shortcuts
 *      - Inventory initializes `flour_sacks: 0` and `flour: 0`
 *   5. 4-Tier 1080p60 Performance Profiler Contract (`godot/scripts/seed_perf_telemetry_v2.gd`):
 *      - Verifies `SeedPerfTelemetryV2` exists with `Low/Medium/High/Ultra`, `attach_to_world`,
 *        all required telemetry fields, and `rust_physics_invariant`
 *   6. Optional Live Scene Snapshot Coverage Gate (`--snapshot <path>`):
 *      - Invokes `scripts/engineering/check-demo-asset-coverage.mjs --strict --snapshot <path>`
 *      - Exits 0 ONLY when every single Demo invariant passes!
 *
 * Usage:
 *   node scripts/engineering/check-v04-demo-regression.mjs
 *   node scripts/engineering/check-v04-demo-regression.mjs --snapshot /tmp/v03_snapshot.json
 *   node scripts/engineering/check-v04-demo-regression.mjs --json --out-json /tmp/v04_gate.json
 */

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..', '..');

const THRESHOLDS = Object.freeze({
  MIN_BAKED_GLBS: 315,
  MIN_FLORA_COUNT: 24,
  MIN_VESSEL_COUNT: 8,
  REQUIRED_HOTBAR_SLOTS: 8,
  REQUIRED_TOTAL_GRIP_SLOTS: 9,
  MIN_FREEPORT_WEBP_BYTES: 100_000,
});

const HOTBAR_SLOT_KEYS = Object.freeze([
  'sword',
  'bucket',
  'water_staff',
  'fire_staff',
  'pickaxe',
  'ration',
  'lantern',
  'map',
]);

const ALL_GRIP_SLOT_KEYS = Object.freeze([...HOTBAR_SLOT_KEYS, 'empty']);

const REQUIRED_RUST_MILL_HOOKS = Object.freeze([
  'mill_step_physics',
  'mill_set_sluice',
  'mill_bucket_scoop',
  'mill_bucket_pour_trough',
  'mill_accept_contract',
  'mill_settle_contract',
  'mill_query_state',
]);

const FREEPORT_REQUIRED_TOKENS = Object.freeze([
  '#091c25',
  '#12303a',
  '#f1e6ca',
  '#943826',
  '#ffcf8c',
]);

const EMOJI_REGEX = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/u;
const FORBIDDEN_SPACE_MIDDOT = ` ${String.fromCharCode(0x00b7)} `;

function resolveCatalogManifest(repoRoot, overridePath = '') {
  if (overridePath) {
    const abs = path.resolve(overridePath);
    return {
      manifestPath: abs,
      godotRoot: path.resolve(path.dirname(abs), '..', '..'),
      source: 'cli_override',
      exists: fs.existsSync(abs),
    };
  }

  const localPath = path.join(repoRoot, 'godot', 'assets', 'catalog', 'catalog_manifest.json');
  if (fs.existsSync(localPath)) {
    return {
      manifestPath: localPath,
      godotRoot: path.join(repoRoot, 'godot'),
      source: 'local_repo',
      exists: true,
    };
  }

  // Linked git worktrees do not duplicate gitignored godot/assets/catalog/* outputs.
  // Resolve the shared main worktree catalog ONLY when .git is a linked worktree pointer file.
  const dotGit = path.join(repoRoot, '.git');
  if (fs.existsSync(dotGit) && fs.statSync(dotGit).isFile()) {
    try {
      const commonDirRaw = execFileSync('git', ['rev-parse', '--git-common-dir'], {
        cwd: repoRoot,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      }).trim();
      if (commonDirRaw) {
        const commonDirAbs = path.resolve(repoRoot, commonDirRaw);
        const mainRepoRoot = path.dirname(commonDirAbs);
        const sharedPath = path.join(mainRepoRoot, 'godot', 'assets', 'catalog', 'catalog_manifest.json');
        if (fs.existsSync(sharedPath)) {
          return {
            manifestPath: sharedPath,
            godotRoot: path.join(mainRepoRoot, 'godot'),
            source: 'git_common_worktree',
            exists: true,
          };
        }
      }
    } catch {
      // Fall through to missing catalog error.
    }
  }

  return {
    manifestPath: localPath,
    godotRoot: path.join(repoRoot, 'godot'),
    source: 'missing',
    exists: false,
  };
}

function parseGdscriptFunctions(sourceText) {
  const lines = sourceText.split(/\r?\n/);
  const result = [];
  let currentFn = '<top_level>';
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const fnMatch = line.match(/^(?:static\s+)?func\s+([A-Za-z0-9_]+)\s*\(/);
    if (fnMatch) {
      currentFn = fnMatch[1];
    }
    result.push({
      lineNo: i + 1,
      raw: line,
      trimmed: line.trim(),
      fnName: currentFn,
    });
  }
  return result;
}

function stripInlineGdComment(line) {
  let inSingle = false;
  let inDouble = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '\\' && (inSingle || inDouble)) {
      i += 1;
      continue;
    }
    if (ch === "'" && !inDouble) inSingle = !inSingle;
    else if (ch === '"' && !inSingle) inDouble = !inDouble;
    else if (ch === '#' && !inSingle && !inDouble) {
      return line.slice(0, i);
    }
  }
  return line;
}

/**
 * 1. Validate baked catalog_manifest.json and all required real .glb assets on disk.
 */
export function checkCatalogManifest(repoRoot = REPO_ROOT, catalogOverride = '', gripProfiles = null) {
  const loc = resolveCatalogManifest(repoRoot, catalogOverride);
  const errors = [];

  if (!loc.exists) {
    errors.push(`catalog_manifest.json not found at ${loc.manifestPath}`);
    return {
      pass: false,
      manifest_path: loc.manifestPath,
      catalog_source: loc.source,
      total_entries: 0,
      verified_glbs: 0,
      missing_glbs: 0,
      fp_hands_glb_present: false,
      flora_category_count: 0,
      flora_keyword_count: 0,
      vessel_category_count: 0,
      vessel_keyword_count: 0,
      hotbar_weapons_verified: 0,
      hotbar_weapons_total: HOTBAR_SLOT_KEYS.length,
      hotbar_slot_status: {},
      errors,
    };
  }

  let parsed;
  try {
    parsed = JSON.parse(fs.readFileSync(loc.manifestPath, 'utf8'));
  } catch (err) {
    errors.push(`Failed to parse catalog_manifest.json: ${err.message}`);
    return { pass: false, manifest_path: loc.manifestPath, catalog_source: loc.source, errors };
  }

  const catalogDir = path.dirname(loc.manifestPath);
  const raw = parsed.entries ?? parsed.assets ?? parsed.items ?? [];
  const list = Array.isArray(raw)
    ? raw
    : (raw && typeof raw === 'object'
      ? Object.entries(raw).map(([k, v]) => ({ entryId: k, ...(v || {}) }))
      : []);

  const entriesById = new Map();
  let verifiedGlbs = 0;
  let missingGlbs = 0;
  const missingSamples = [];
  let floraCategoryCount = 0;
  let floraKeywordCount = 0;
  let vesselCategoryCount = 0;
  let vesselKeywordCount = 0;

  for (const item of list) {
    if (!item || typeof item !== 'object') continue;
    const eid = String(item.entryId || item.entry_id || item.id || '').trim();
    if (!eid) continue;
    const cat = String(item.category || 'unknown').toLowerCase();
    const glbRel = String(item.files?.glb || item.glbPath || item.glb || `${eid}.glb`);
    const glbFull = glbRel.startsWith('res://')
      ? path.join(loc.godotRoot, glbRel.slice('res://'.length))
      : (path.isAbsolute(glbRel) ? glbRel : path.join(catalogDir, glbRel));

    let glbValid = false;
    let glbBytes = 0;
    if (fs.existsSync(glbFull)) {
      const st = fs.statSync(glbFull);
      if (st.isFile() && st.size > 0) {
        glbValid = true;
        glbBytes = st.size;
      }
    }

    if (glbValid) {
      verifiedGlbs += 1;
    } else {
      missingGlbs += 1;
      if (missingSamples.length < 10) missingSamples.push(`${eid} (${glbFull})`);
    }

    entriesById.set(eid, { id: eid, category: cat, glbFull, glbValid, glbBytes });

    const lower = `${eid} ${cat}`.toLowerCase();
    if (cat === 'flora') floraCategoryCount += 1;
    if (/flora|tree|pine|birch|willow|shrub|fern|bush|cypress/.test(lower)) floraKeywordCount += 1;
    if (cat === 'vessel') vesselCategoryCount += 1;
    if (/vessel|ship|boat|brigantine|galleon|ferry|skiff|cog/.test(lower)) vesselKeywordCount += 1;
  }

  const handsEntry = entriesById.get('fp_first_person_arms_hands');
  const handsDiskPath = path.join(catalogDir, 'fp_first_person_arms_hands.glb');
  const handsFileOk = fs.existsSync(handsDiskPath) && fs.statSync(handsDiskPath).size > 0;
  const fpHandsPresent = Boolean(handsEntry?.glbValid) && handsFileOk;

  if (verifiedGlbs < THRESHOLDS.MIN_BAKED_GLBS) {
    errors.push(`Verified baked .glb count ${verifiedGlbs} < required ${THRESHOLDS.MIN_BAKED_GLBS}`);
  }
  if (missingGlbs > 0) {
    errors.push(`Missing or empty baked .glb files: ${missingGlbs} (e.g. ${missingSamples.join(', ')})`);
  }
  if (!fpHandsPresent) {
    errors.push('fp_first_person_arms_hands.glb missing from catalog_manifest.json or disk');
  }
  if (floraCategoryCount < THRESHOLDS.MIN_FLORA_COUNT) {
    errors.push(`Catalog flora count ${floraCategoryCount} < required ${THRESHOLDS.MIN_FLORA_COUNT}`);
  }
  if (vesselCategoryCount < THRESHOLDS.MIN_VESSEL_COUNT) {
    errors.push(`Catalog vessel count ${vesselCategoryCount} < required ${THRESHOLDS.MIN_VESSEL_COUNT}`);
  }

  // Verify 8/8 hotbar weapons/tools mapped in fp_grip_profiles.json exist as real baked .glbs
  const hotbarSlotStatus = {};
  let hotbarWeaponsVerified = 0;
  const slotsObj = gripProfiles?.slots || {};
  for (const slotKey of HOTBAR_SLOT_KEYS) {
    const cfg = slotsObj[slotKey];
    const primaryId = String(cfg?.primary_asset_id || '').trim();
    const rec = entriesById.get(primaryId);
    const ok = Boolean(primaryId && rec?.glbValid);
    if (ok) hotbarWeaponsVerified += 1;
    else errors.push(`Hotbar slot '${slotKey}' primary asset '${primaryId || '<missing>'}' not baked/verified in catalog`);
    hotbarSlotStatus[slotKey] = {
      slot_index: cfg?.slot_index ?? -1,
      primary_asset_id: primaryId,
      verified_glb: ok,
      bytes: rec?.glbBytes ?? 0,
    };
  }

  return {
    pass: errors.length === 0,
    manifest_path: loc.manifestPath,
    catalog_source: loc.source,
    total_entries: list.length,
    verified_glbs: verifiedGlbs,
    missing_glbs: missingGlbs,
    fp_hands_glb_present: fpHandsPresent,
    flora_category_count: floraCategoryCount,
    flora_keyword_count: floraKeywordCount,
    vessel_category_count: vesselCategoryCount,
    vessel_keyword_count: vesselKeywordCount,
    hotbar_weapons_verified: hotbarWeaponsVerified,
    hotbar_weapons_total: HOTBAR_SLOT_KEYS.length,
    hotbar_slot_status: hotbarSlotStatus,
    errors,
  };
}

/**
 * 2. Validate fp_grip_profiles.json (all 9 slots) and zero BoxMesh in player_controller.gd 1P viewmodel.
 */
export function checkFpGripAndPlayerController(repoRoot = REPO_ROOT) {
  const gripPath = path.join(repoRoot, 'godot', 'data', 'fp_grip_profiles.json');
  const playerCtrlPath = path.join(repoRoot, 'godot', 'scripts', 'player_controller.gd');
  const errors = [];
  let gripProfiles = null;
  let calibratedSlotCount = 0;

  if (!fs.existsSync(gripPath)) {
    errors.push(`Missing fp_grip_profiles.json at ${gripPath}`);
  } else {
    try {
      gripProfiles = JSON.parse(fs.readFileSync(gripPath, 'utf8'));
    } catch (err) {
      errors.push(`Invalid JSON in fp_grip_profiles.json: ${err.message}`);
    }
  }

  if (gripProfiles) {
    if (gripProfiles.schema !== 'seed_fp_grip_profiles_v1') {
      errors.push(`Unexpected fp_grip_profiles schema: ${gripProfiles.schema}`);
    }
    const camNear = Number(gripProfiles.camera_spec?.near_clip_m ?? 0);
    if (Math.abs(camNear - 0.05) > 1e-4) {
      errors.push(`camera_spec.near_clip_m must be 0.05m (got ${camNear})`);
    }
    const handsRig = gripProfiles.hands_rig || {};
    if (handsRig.asset_id !== 'fp_first_person_arms_hands') {
      errors.push(`hands_rig.asset_id must be fp_first_person_arms_hands (got ${handsRig.asset_id})`);
    }
    const sockets = handsRig.sockets || {};
    const handPoses = gripProfiles.hand_poses || {};
    const slots = gripProfiles.slots || {};
    const slotKeys = Object.keys(slots);
    if (slotKeys.length !== THRESHOLDS.REQUIRED_TOTAL_GRIP_SLOTS) {
      errors.push(`Expected ${THRESHOLDS.REQUIRED_TOTAL_GRIP_SLOTS} grip slots (got ${slotKeys.length})`);
    }

    for (const sk of ALL_GRIP_SLOT_KEYS) {
      const cfg = slots[sk];
      if (!cfg || typeof cfg !== 'object') {
        errors.push(`Missing calibrated slot '${sk}' in fp_grip_profiles.json`);
        continue;
      }
      const vec3Ok = (arr) => Array.isArray(arr) && arr.length === 3 && arr.every((n) => typeof n === 'number' && Number.isFinite(n));
      const hasPrimary = typeof cfg.primary_asset_id === 'string' && cfg.primary_asset_id.trim().length > 0;
      const poseOk = typeof cfg.hand_pose === 'string' && Object.prototype.hasOwnProperty.call(handPoses, cfg.hand_pose);
      const sockOk = typeof cfg.grip_socket === 'string' && Object.prototype.hasOwnProperty.call(sockets, cfg.grip_socket);
      const xformOk = vec3Ok(cfg.local_position) && vec3Ok(cfg.local_rotation_deg) && vec3Ok(cfg.local_scale);
      const defAct = cfg.swing_timeline?.default_action;
      const actObj = defAct ? cfg.swing_timeline?.actions?.[defAct] : null;
      const timelineOk = Boolean(
        actObj
        && Number(actObj.windup_sec) > 0
        && Number(actObj.strike_sec) > 0
        && Number(actObj.follow_through_sec) > 0
        && Number(actObj.recovery_sec) > 0
      );

      if (hasPrimary && poseOk && sockOk && xformOk && timelineOk) {
        calibratedSlotCount += 1;
      } else {
        errors.push(
          `Slot '${sk}' calibration incomplete (primary=${hasPrimary} pose=${poseOk} socket=${sockOk} xform=${xformOk} timeline=${timelineOk})`
        );
      }
    }
  }

  // Audit player_controller.gd for BoxMesh instantiations
  const fpBoxMeshViolations = [];
  const legacy3pFallbackBoxHits = [];
  if (!fs.existsSync(playerCtrlPath)) {
    errors.push(`Missing player_controller.gd at ${playerCtrlPath}`);
  } else {
    const src = fs.readFileSync(playerCtrlPath, 'utf8');
    const parsedLines = parseGdscriptFunctions(src);
    for (const entry of parsedLines) {
      if (entry.trimmed.startsWith('#')) continue;
      const codeOnly = stripInlineGdComment(entry.raw);
      if (!/\bBoxMesh\b/.test(codeOnly)) continue;

      // Allow the anti-BoxMesh audit predicate itself (`if mi.mesh is BoxMesh:`)
      if (entry.fnName === '_count_box_meshes' && /\bis\s+BoxMesh\b/.test(codeOnly)) {
        continue;
      }

      // Track the single pre-V04 legacy 3P placeholder fallback replaced by WearableFitter
      // while strictly banning ANY BoxMesh in 1P viewmodel / grip code or any additional BoxMesh.
      if (entry.fnName === '_ensure_avatar_visual' && legacy3pFallbackBoxHits.length === 0) {
        legacy3pFallbackBoxHits.push({
          line: entry.lineNo,
          function: entry.fnName,
          snippet: entry.trimmed.slice(0, 100),
          note: 'Pre-V04 3P AvatarVisual fallback before WearableFitter replacement (not in FirstPersonViewmodelRoot)',
        });
        continue;
      }

      fpBoxMeshViolations.push({
        line: entry.lineNo,
        function: entry.fnName,
        snippet: entry.trimmed.slice(0, 100),
      });
    }

    if (fpBoxMeshViolations.length > 0) {
      errors.push(
        `Forbidden BoxMesh reference(s) in player_controller.gd: ${fpBoxMeshViolations.map((v) => `L${v.line}:${v.function}`).join(', ')}`
      );
    }
  }

  return {
    pass: errors.length === 0,
    grip_profiles_path: gripPath,
    calibrated_slots: calibratedSlotCount,
    expected_slots: THRESHOLDS.REQUIRED_TOTAL_GRIP_SLOTS,
    player_controller_fp_boxmesh_violations: fpBoxMeshViolations,
    player_controller_legacy_3p_fallback_advisories: legacy3pFallbackBoxHits,
    grip_profiles_parsed: gripProfiles,
    errors,
  };
}

/**
 * 3. Validate Freeport at Sundown UI compliance (zero blur/BackBufferCopy, freeport.webp, hygiene).
 */
export function checkFreeportUiCompliance(repoRoot = REPO_ROOT) {
  const errors = [];
  const webpPath = path.join(repoRoot, 'godot', 'assets', 'ui', 'freeport.webp');
  let webpBytes = 0;
  const webpExists = fs.existsSync(webpPath);
  if (webpExists) {
    webpBytes = fs.statSync(webpPath).size;
  }
  if (!webpExists || webpBytes < THRESHOLDS.MIN_FREEPORT_WEBP_BYTES) {
    errors.push(`godot/assets/ui/freeport.webp missing or truncated (${webpBytes} bytes)`);
  }

  const filesToScan = [
    'godot/scripts/launch_menu.gd',
    'godot/scripts/seed_hud.gd',
    'godot/scripts/seed_game_panels.gd',
  ];

  const themesDir = path.join(repoRoot, 'godot', 'themes');
  if (fs.existsSync(themesDir)) {
    for (const fname of fs.readdirSync(themesDir).sort()) {
      if (fname.startsWith('freeport_sundown_') && fname.endsWith('.gd')) {
        filesToScan.push(path.join('godot', 'themes', fname));
      }
    }
  }

  const blurViolations = [];
  const hygieneViolations = [];
  const tokensFound = new Set();

  for (const rel of filesToScan) {
    const abs = path.join(repoRoot, rel);
    if (!fs.existsSync(abs)) {
      errors.push(`Missing Freeport UI file: ${rel}`);
      continue;
    }
    const content = fs.readFileSync(abs, 'utf8');
    const lowerAll = content.toLowerCase();
    for (const tok of FREEPORT_REQUIRED_TOKENS) {
      if (lowerAll.includes(tok)) tokensFound.add(tok);
    }

    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      if (trimmed.startsWith('#')) continue;
      const codeOnly = stripInlineGdComment(rawLine);

      // Check blur / BackBufferCopy / glass shader traps (exempting explicit `"blur_shader_count": 0` metadata)
      const isZeroBlurMeta = /"blur_shader_count"\s*:\s*0\b/.test(codeOnly);
      if (
        !isZeroBlurMeta
        && (
          /\bBackBufferCopy\b/.test(codeOnly)
          || /\bShaderMaterial\b/.test(codeOnly)
          || /hint_screen_texture|SCREEN_TEXTURE|backdrop_filter|backdrop_blur|glass_blur|gaussian_blur|\bblur_radius\b|\bblur_amount\b|\bblur\b/i.test(codeOnly)
        )
      ) {
        blurViolations.push({
          file: rel,
          line: i + 1,
          snippet: trimmed.slice(0, 110),
        });
      }

      // Character hygiene check (zero space-middot-space outside explicit sanitizer, zero Unicode emoji)
      const withoutSanitizer = codeOnly.replace(/\.replace\(\s*"\s*\\u00b7\s*"/g, '');
      if (withoutSanitizer.includes(FORBIDDEN_SPACE_MIDDOT)) {
        hygieneViolations.push({ file: rel, line: i + 1, reason: 'space_middot_space' });
      }
      if (EMOJI_REGEX.test(rawLine)) {
        hygieneViolations.push({ file: rel, line: i + 1, reason: 'unicode_emoji' });
      }
    }
  }

  if (blurViolations.length > 0) {
    errors.push(
      `Freeport UI blur/BackBufferCopy violation(s): ${blurViolations.map((v) => `${v.file}:L${v.line}`).join(', ')}`
    );
  }
  if (hygieneViolations.length > 0) {
    errors.push(
      `Freeport UI character hygiene violation(s): ${hygieneViolations.map((v) => `${v.file}:L${v.line}(${v.reason})`).join(', ')}`
    );
  }
  const missingTokens = FREEPORT_REQUIRED_TOKENS.filter((t) => !tokensFound.has(t));
  if (missingTokens.length > 0) {
    errors.push(`Missing Freeport at Sundown color tokens: ${missingTokens.join(', ')}`);
  }

  return {
    pass: errors.length === 0,
    freeport_webp_exists: webpExists,
    freeport_webp_bytes: webpBytes,
    scanned_files: filesToScan,
    blur_violations: blurViolations,
    hygiene_violations: hygieneViolations,
    freeport_tokens_verified: [...tokensFound].sort(),
    errors,
  };
}

/**
 * 4. Validate authoritative Rust hydro-mill hooks and absence of legacy GDScript flour hacks.
 */
export function checkAuthoritativeRustHydroMill(repoRoot = REPO_ROOT) {
  const worldMainPath = path.join(repoRoot, 'godot', 'scripts', 'seed_world_main.gd');
  const errors = [];

  if (!fs.existsSync(worldMainPath)) {
    errors.push(`Missing seed_world_main.gd at ${worldMainPath}`);
    return { pass: false, errors };
  }

  const src = fs.readFileSync(worldMainPath, 'utf8');
  const parsedLines = parseGdscriptFunctions(src);
  const nonCommentSource = parsedLines
    .filter((l) => !l.trimmed.startsWith('#'))
    .map((l) => stripInlineGdComment(l.raw))
    .join('\n');

  const hookPresence = {};
  const missingHooks = [];
  for (const hook of REQUIRED_RUST_MILL_HOOKS) {
    const present = nonCommentSource.includes(hook);
    hookPresence[hook] = present;
    if (!present) missingHooks.push(hook);
  }
  if (missingHooks.length > 0) {
    errors.push(`Missing authoritative Rust hydro-mill hooks in seed_world_main.gd: ${missingHooks.join(', ')}`);
  }

  const legacySubmittedJViolations = [];
  const legacyMillZeroPowerViolations = [];
  const legacyMilledFlourCraftViolations = [];
  const nonMillHandcraftZeroPowerNotes = [];

  for (let i = 0; i < parsedLines.length; i += 1) {
    const entry = parsedLines[i];
    if (entry.trimmed.startsWith('#')) continue;
    const codeOnly = stripInlineGdComment(entry.raw);

    if (/submitted_j\s*\/\s*36(?:\.0)?/.test(codeOnly)) {
      legacySubmittedJViolations.push({
        line: entry.lineNo,
        function: entry.fnName,
        snippet: entry.trimmed.slice(0, 110),
      });
    }

    if (/"output_item"\s*:\s*"(?:milled_)?flour"/.test(codeOnly)) {
      legacyMilledFlourCraftViolations.push({
        line: entry.lineNo,
        function: entry.fnName,
        snippet: entry.trimmed.slice(0, 110),
      });
    }

    if (/"required_power_j"\s*:\s*0\b|\brequired_power_j\s*:\s*0\b/.test(codeOnly)) {
      const ctxStart = Math.max(0, i - 6);
      const ctxEnd = Math.min(parsedLines.length - 1, i + 3);
      const ctxText = parsedLines.slice(ctxStart, ctxEnd + 1).map((x) => x.trimmed).join(' ');
      const isMillFn = entry.fnName.includes('mill') || entry.fnName.includes('hydro');
      const isFlourCtx = /\bmilled_flour\b|\bflour_sacks\b|"output_item"\s*:\s*"[^"]*flour/i.test(ctxText);

      if (isMillFn || isFlourCtx) {
        legacyMillZeroPowerViolations.push({
          line: entry.lineNo,
          function: entry.fnName,
          snippet: entry.trimmed.slice(0, 110),
        });
      } else {
        const outMatch = ctxText.match(/"output_item"\s*:\s*"([^"]+)"/);
        nonMillHandcraftZeroPowerNotes.push({
          line: entry.lineNo,
          function: entry.fnName,
          output_item: outMatch ? outMatch[1] : 'unknown',
        });
      }
    }
  }

  // Ensure starting inventory never pre-seeds free flour sacks
  const invStartsZeroFlour = /"flour_sacks"\s*:\s*0\b/.test(nonCommentSource)
    && /"flour"\s*:\s*0\b/.test(nonCommentSource);
  if (!invStartsZeroFlour) {
    errors.push('seed_world_main.gd must initialize inventory flour_sacks=0 and flour=0 (no free pre-seeded flour)');
  }

  if (legacySubmittedJViolations.length > 0) {
    errors.push(
      `Legacy fake GDScript flour math (submitted_j / 36.0) detected at: ${legacySubmittedJViolations.map((v) => `L${v.line}`).join(', ')}`
    );
  }
  if (legacyMilledFlourCraftViolations.length > 0) {
    errors.push(
      `Legacy craft_item milled_flour shortcut detected at: ${legacyMilledFlourCraftViolations.map((v) => `L${v.line}`).join(', ')}`
    );
  }
  if (legacyMillZeroPowerViolations.length > 0) {
    errors.push(
      `Legacy hydro-mill required_power_j: 0 hack detected at: ${legacyMillZeroPowerViolations.map((v) => `L${v.line}:${v.function}`).join(', ')}`
    );
  }

  return {
    pass: errors.length === 0,
    file: 'godot/scripts/seed_world_main.gd',
    rust_mill_hooks: hookPresence,
    inventory_starts_zero_flour: invStartsZeroFlour,
    legacy_submitted_j_violations: legacySubmittedJViolations,
    legacy_milled_flour_craft_violations: legacyMilledFlourCraftViolations,
    legacy_mill_zero_power_violations: legacyMillZeroPowerViolations,
    non_mill_handcraft_zero_power_notes: nonMillHandcraftZeroPowerNotes,
    errors,
  };
}

/**
 * 5. Validate SeedPerfTelemetryV2 4-tier 1080p60 profiler contract & hygiene.
 */
export function checkPerfTelemetryV2Contract(repoRoot = REPO_ROOT) {
  const perfPath = path.join(repoRoot, 'godot', 'scripts', 'seed_perf_telemetry_v2.gd');
  const errors = [];
  if (!fs.existsSync(perfPath)) {
    errors.push('Missing godot/scripts/seed_perf_telemetry_v2.gd');
    return { pass: false, file: 'godot/scripts/seed_perf_telemetry_v2.gd', errors };
  }

  const src = fs.readFileSync(perfPath, 'utf8');
  const requiredSymbols = [
    'class_name SeedPerfTelemetryV2',
    'func attach_to_world(',
    'func apply_quality_tier(',
    'func sample_telemetry(',
    'func export_telemetry_json(',
    '"Low"',
    '"Medium"',
    '"High"',
    '"Ultra"',
    '"fps_est"',
    '"frame_ms_p50"',
    '"frame_ms_p95"',
    '"draw_calls"',
    '"active_triangles"',
    '"active_chunks"',
    '"hydrated_glbs"',
    '"multimesh_instances"',
    '"orphan_nodes"',
    '"quality_tier"',
    '"budget_pass"',
    '"rust_physics_invariant"',
  ];

  const missingSymbols = requiredSymbols.filter((sym) => !src.includes(sym));
  if (missingSymbols.length > 0) {
    errors.push(`seed_perf_telemetry_v2.gd missing required symbols: ${missingSymbols.join(', ')}`);
  }
  if (src.includes(FORBIDDEN_SPACE_MIDDOT)) {
    errors.push('seed_perf_telemetry_v2.gd contains forbidden space-middot-space');
  }
  if (EMOJI_REGEX.test(src)) {
    errors.push('seed_perf_telemetry_v2.gd contains forbidden Unicode emoji');
  }

  return {
    pass: errors.length === 0,
    file: 'godot/scripts/seed_perf_telemetry_v2.gd',
    missing_symbols: missingSymbols,
    errors,
  };
}

/**
 * 6. Optionally invoke check-demo-asset-coverage.mjs --strict when --snapshot <path> is provided.
 */
export function runStrictSnapshotCoverageGate(repoRoot, snapshotPath, catalogManifestPath = '') {
  const absSnap = path.resolve(snapshotPath);
  if (!fs.existsSync(absSnap)) {
    return {
      pass: false,
      invoked: false,
      snapshot_path: absSnap,
      exit_code: 1,
      errors: [`Snapshot file not found: ${absSnap}`],
    };
  }

  const coverageScript = path.join(repoRoot, 'scripts', 'engineering', 'check-demo-asset-coverage.mjs');
  const args = [coverageScript, '--strict', '--json', '--snapshot', absSnap];
  if (catalogManifestPath && fs.existsSync(catalogManifestPath)) {
    args.push('--catalog', catalogManifestPath);
  }

  const proc = spawnSync(process.execPath, args, {
    cwd: repoRoot,
    encoding: 'utf8',
    maxBuffer: 20 * 1024 * 1024,
  });

  let parsed = null;
  if (proc.stdout && proc.stdout.trim()) {
    try {
      parsed = JSON.parse(proc.stdout);
    } catch {
      parsed = null;
    }
  }

  const pass = proc.status === 0 && Boolean(parsed?.ok);
  const errors = [];
  if (!pass) {
    if (Array.isArray(parsed?.failed_gates) && parsed.failed_gates.length > 0) {
      errors.push(`check-demo-asset-coverage.mjs --strict failed gates: ${parsed.failed_gates.join(', ')}`);
    } else {
      errors.push(`check-demo-asset-coverage.mjs --strict exited with code ${proc.status}`);
    }
  }

  return {
    pass,
    invoked: true,
    snapshot_path: absSnap,
    exit_code: proc.status ?? 1,
    failed_gates: parsed?.failed_gates || [],
    coverage: parsed?.snapshot_audit?.coverage || null,
    errors,
  };
}

export function runV04DemoRegressionGate(options = {}) {
  const repoRoot = options.repoRoot || REPO_ROOT;
  const gripCheck = checkFpGripAndPlayerController(repoRoot);
  const catalogCheck = checkCatalogManifest(repoRoot, options.catalogPath || '', gripCheck.grip_profiles_parsed);
  const uiCheck = checkFreeportUiCompliance(repoRoot);
  const millCheck = checkAuthoritativeRustHydroMill(repoRoot);
  const perfCheck = checkPerfTelemetryV2Contract(repoRoot);

  let snapshotCheck = null;
  if (options.snapshotPath) {
    snapshotCheck = runStrictSnapshotCoverageGate(
      repoRoot,
      options.snapshotPath,
      catalogCheck.manifest_path || ''
    );
  }

  // Strip full grip profile JSON blob from emitted report for conciseness
  const gripSummary = { ...gripCheck };
  delete gripSummary.grip_profiles_parsed;

  const checks = {
    catalog_manifest: catalogCheck,
    fp_grip_and_player_controller: gripSummary,
    freeport_sundown_ui: uiCheck,
    authoritative_rust_hydro_mill: millCheck,
    perf_telemetry_v2: perfCheck,
  };
  if (snapshotCheck) {
    checks.snapshot_strict_coverage = snapshotCheck;
  }

  const failedGates = Object.entries(checks)
    .filter(([, res]) => !res.pass)
    .map(([name]) => name);

  return {
    schema: 'v04_demo_regression_gate_v1',
    ok: failedGates.length === 0,
    failed_gates: failedGates,
    thresholds: THRESHOLDS,
    checks,
  };
}

function formatHumanReport(report) {
  const c = report.checks;
  const cat = c.catalog_manifest;
  const grip = c.fp_grip_and_player_controller;
  const ui = c.freeport_sundown_ui;
  const mill = c.authoritative_rust_hydro_mill;
  const perf = c.perf_telemetry_v2;

  const lines = [
    '====================================================================',
    'V04 PERMANENT DEMO QUALITY & GAMEPLAY ANTI-REGRESSION GATE (V03-Z)',
    '====================================================================',
    `Overall Verdict : ${report.ok ? 'PASS' : 'FAIL'} (failed_gates=${report.failed_gates.length})`,
    '',
    `[1] Baked Catalog Manifest [${cat.pass ? 'PASS' : 'FAIL'}] (${cat.catalog_source})`,
    `    real .glbs verified : ${cat.verified_glbs} / ${cat.total_entries} (min >= ${THRESHOLDS.MIN_BAKED_GLBS}, missing=${cat.missing_glbs})`,
    `    fp sculpted hands   : ${cat.fp_hands_glb_present ? 'PRESENT' : 'MISSING'} (fp_first_person_arms_hands.glb)`,
    `    flora / vessels     : flora=${cat.flora_category_count} (keyword=${cat.flora_keyword_count}, min >= ${THRESHOLDS.MIN_FLORA_COUNT}) | vessels=${cat.vessel_category_count} (keyword=${cat.vessel_keyword_count}, min >= ${THRESHOLDS.MIN_VESSEL_COUNT})`,
    `    hotbar weapons/tool : ${cat.hotbar_weapons_verified} / ${cat.hotbar_weapons_total} slots verified real .glb`,
    '',
    `[2] First-Person Grip Profiles & Zero BoxMesh [${grip.pass ? 'PASS' : 'FAIL'}]`,
    `    calibrated slots    : ${grip.calibrated_slots} / ${grip.expected_slots} (all 8 hotbar slots + empty hands)`,
    `    1P BoxMesh hits     : ${grip.player_controller_fp_boxmesh_violations.length} (legacy 3P fallback advisories=${grip.player_controller_legacy_3p_fallback_advisories.length})`,
    '',
    `[3] Freeport at Sundown UI Compliance [${ui.pass ? 'PASS' : 'FAIL'}]`,
    `    freeport.webp       : ${ui.freeport_webp_exists ? `PRESENT (${ui.freeport_webp_bytes} bytes)` : 'MISSING'}`,
    `    blur/BackBuffer hits: ${ui.blur_violations.length} across ${ui.scanned_files.length} UI/theme files`,
    `    hygiene violations  : ${ui.hygiene_violations.length} (zero space-middot-space, zero emoji)`,
    `    tokens verified     : ${ui.freeport_tokens_verified.join(', ')}`,
    '',
    `[4] Authoritative Rust Hydro-Mill Loop [${mill.pass ? 'PASS' : 'FAIL'}]`,
    `    Rust hooks present  : ${Object.values(mill.rust_mill_hooks || {}).filter(Boolean).length} / ${REQUIRED_RUST_MILL_HOOKS.length}`,
    `    zero-flour boot     : ${mill.inventory_starts_zero_flour ? 'YES' : 'NO'}`,
    `    legacy submitted_j  : ${(mill.legacy_submitted_j_violations || []).length} hits`,
    `    legacy mill 0-power : ${(mill.legacy_mill_zero_power_violations || []).length} hits (non-mill handcraft notes=${(mill.non_mill_handcraft_zero_power_notes || []).length})`,
    '',
    `[5] 4-Tier 1080p60 Perf Profiler Contract [${perf.pass ? 'PASS' : 'FAIL'}]`,
    `    SeedPerfTelemetryV2 : ${perf.pass ? 'VERIFIED' : `MISSING (${(perf.missing_symbols || []).join(', ')})`}`,
  ];

  if (c.snapshot_strict_coverage) {
    const sc = c.snapshot_strict_coverage;
    lines.push('');
    lines.push(`[6] Live Snapshot Coverage Gate --strict [${sc.pass ? 'PASS' : 'FAIL'}]`);
    lines.push(`    snapshot            : ${sc.snapshot_path} (exit_code=${sc.exit_code})`);
    if (sc.failed_gates.length > 0) {
      lines.push(`    failed_gates        : ${sc.failed_gates.join(', ')}`);
    }
  }

  const allErrors = Object.entries(c).flatMap(([k, v]) => (v.errors || []).map((e) => `[${k}] ${e}`));
  if (allErrors.length > 0) {
    lines.push('');
    lines.push('Errors:');
    for (const e of allErrors) lines.push(`  - ${e}`);
  }
  lines.push('====================================================================');
  return lines.join('\n');
}

function parseArgs(argv) {
  const opts = {
    snapshotPath: '',
    catalogPath: '',
    outJson: '',
    jsonOnly: false,
    help: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--snapshot' || a === '-s') opts.snapshotPath = argv[++i] || '';
    else if (a === '--catalog') opts.catalogPath = argv[++i] || '';
    else if (a === '--out-json') opts.outJson = argv[++i] || '';
    else if (a === '--json') opts.jsonOnly = true;
    else if (a === '--help' || a === '-h') opts.help = true;
  }
  return opts;
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log([
      'Usage: node scripts/engineering/check-v04-demo-regression.mjs [options]',
      '  --snapshot <path>   Also invoke check-demo-asset-coverage.mjs --strict on a live snapshot',
      '  --catalog <path>    Override path to catalog_manifest.json',
      '  --json              Emit JSON report to stdout',
      '  --out-json <path>   Write JSON report to file',
    ].join('\n'));
    return;
  }

  const report = runV04DemoRegressionGate({
    repoRoot: REPO_ROOT,
    snapshotPath: opts.snapshotPath,
    catalogPath: opts.catalogPath,
  });

  if (opts.outJson) {
    const absOut = path.resolve(opts.outJson);
    fs.mkdirSync(path.dirname(absOut), { recursive: true });
    fs.writeFileSync(absOut, JSON.stringify(report, null, 2));
  }

  if (opts.jsonOnly) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(formatHumanReport(report));
  }

  if (!report.ok) {
    process.exitCode = 1;
  }
}

const isEntrypoint = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isEntrypoint) {
  main();
}
