import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  OVERLAY_BONES_10,
  AVATAR_RIG_BONE_MAP,
  JOINT_LIMITS,
  CLIP_IDS,
  CLIP_PROFILES,
  ITEM_CLIP_BINDINGS,
  CULTURAL_INSTRUMENT_IDS,
  ARTISAN_TOOL_IDS,
  OFFHAND_SHIELD_GRIMOIRE_IDS,
  ACTION_ALIAS_TO_CLIP,
  clampBoneEuler,
  eulerXyzToQuatXyzw,
  resolveClipIdForItem,
  sampleClipPose,
  sampleCrossfadePose,
  toAvatarRigBoneMap,
} from '../src/motion/ArtisanInstrumentOffhandMotion.js';

import { CULTURAL_INSTRUMENT_SPECS } from '../src/content/packs/weapons_tools/cultural_bard_instruments/specs.js';
import { ARTISAN_GUILD_TOOL_SPECS } from '../src/content/packs/weapons_tools/artisan_guild_tools/specs.js';
import { REGIONAL_SHIELD_OFFHAND_SPECS } from '../src/content/packs/weapons_tools/regional_shields_and_offhands/specs.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const JS_PATH = path.join(REPO_ROOT, 'src/motion/ArtisanInstrumentOffhandMotion.js');
const GD_PATH = path.join(REPO_ROOT, 'godot/scripts/motion/npc_tool_instrument_motion.gd');
const DOC_PATH = path.join(REPO_ROOT, 'docs/subsystems/humanoid_action_and_motion_v2.md');
const TEST_PATH = path.join(REPO_ROOT, 'tests/artisan-and-offhand-motion.test.js');

function stripGdComments(source) {
  return source
    .split(/\r?\n/)
    .map((line) => {
      let inStr = false;
      let quote = '';
      for (let i = 0; i < line.length; i++) {
        const ch = line[i];
        const prev = i > 0 ? line[i - 1] : '';
        if (inStr) {
          if (ch === quote && prev !== '\\') inStr = false;
          continue;
        }
        if (ch === '"' || ch === "'") {
          inStr = true;
          quote = ch;
          continue;
        }
        if (ch === '#') return line.slice(0, i);
      }
      return line;
    })
    .join('\n');
}

function extractBalancedBlock(source, openIdx, openChar, closeChar) {
  let depth = 0;
  let inStr = false;
  let quote = '';
  for (let i = openIdx; i < source.length; i++) {
    const ch = source[i];
    const prev = i > 0 ? source[i - 1] : '';
    if (inStr) {
      if (ch === quote && prev !== '\\') inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (ch === openChar) depth++;
    else if (ch === closeChar) {
      depth--;
      if (depth === 0) return source.slice(openIdx, i + 1);
    }
  }
  throw new Error(`Unbalanced delimiter starting at index ${openIdx}`);
}

function parseGdConstAsJson(gdSource, constName, openChar = '{', closeChar = '}') {
  const re = new RegExp(`const\\s+${constName}\\b[^=\\n]*=\\s*\\${openChar}`);
  const match = re.exec(gdSource);
  assert.ok(match, `Missing GDScript const ${constName}`);
  const start = match.index + match[0].length - 1;
  const raw = extractBalancedBlock(gdSource, start, openChar, closeChar);
  const jsonish = raw.replace(/,(\s*[}\]])/g, '$1');
  return JSON.parse(jsonish);
}

function checkBalancedDelimiters(gdCode) {
  const stack = [];
  const pairs = { '(': ')', '[': ']', '{': '}' };
  const closers = new Set([')', ']', '}']);
  let inStr = false;
  let quote = '';
  for (let i = 0; i < gdCode.length; i++) {
    const ch = gdCode[i];
    const prev = i > 0 ? gdCode[i - 1] : '';
    if (inStr) {
      if (ch === quote && prev !== '\\') inStr = false;
      continue;
    }
    if (ch === '"' || ch === "'") {
      inStr = true;
      quote = ch;
      continue;
    }
    if (pairs[ch]) stack.push(pairs[ch]);
    else if (closers.has(ch)) {
      const expected = stack.pop();
      assert.equal(ch, expected, `Mismatched delimiter at offset ${i}: got '${ch}', expected '${expected}'`);
    }
  }
  assert.equal(inStr, false, 'Unterminated string literal in GDScript');
  assert.equal(stack.length, 0, `Unclosed delimiter(s) in GDScript: ${stack.join('')}`);
}

test('exactly 13 distinct skeletal clips produce finite, anatomically safe, articulated motion', () => {
  assert.equal(CLIP_IDS.length, 13);
  const samples = Array.from({ length: 21 }, (_, i) => i / 20);
  const distinctSignatures = new Set();

  for (const clipId of CLIP_IDS) {
    const profile = CLIP_PROFILES[clipId];
    assert.ok(profile, `Missing profile for ${clipId}`);
    assert.equal(profile.lowerBodyLocked, true);
    assert.ok(profile.durationS > 0 && Number.isFinite(profile.durationS));

    const minByBoneAxis = {};
    const maxByBoneAxis = {};
    for (const bone of OVERLAY_BONES_10) {
      minByBoneAxis[bone] = [Infinity, Infinity, Infinity];
      maxByBoneAxis[bone] = [-Infinity, -Infinity, -Infinity];
    }

    const phasesSeen = new Set();
    for (const t of samples) {
      const pose = sampleClipPose(clipId, t);
      assert.ok(pose, `sampleClipPose returned null for ${clipId} at t=${t}`);
      assert.equal(pose.lowerBodyLocked, true);
      assert.deepEqual(pose.footPlantedOffsetM, [0, 0, 0]);
      assert.deepEqual(pose.pelvisOffsetM, [0, 0, 0]);
      assert.equal(pose.clampedBones.length, 0, `Clip ${clipId} hit ROM clamp at t=${t}: ${pose.clampedBones.join(',')}`);
      phasesSeen.add(pose.phase);

      for (const bone of OVERLAY_BONES_10) {
        const e = pose.eulers[bone];
        const q = pose.quaternions[bone];
        assert.equal(e.length, 3);
        assert.equal(q.length, 4);
        assert.ok(e.every(Number.isFinite), `Non-finite Euler in ${clipId}.${bone} at t=${t}`);
        assert.ok(q.every(Number.isFinite), `Non-finite quat in ${clipId}.${bone} at t=${t}`);

        const lim = JOINT_LIMITS[bone];
        assert.ok(e[0] >= lim.rx[0] - 1e-6 && e[0] <= lim.rx[1] + 1e-6, `${clipId}.${bone}.rx out of bounds: ${e[0]}`);
        assert.ok(e[1] >= lim.ry[0] - 1e-6 && e[1] <= lim.ry[1] + 1e-6, `${clipId}.${bone}.ry out of bounds: ${e[1]}`);
        assert.ok(e[2] >= lim.rz[0] - 1e-6 && e[2] <= lim.rz[1] + 1e-6, `${clipId}.${bone}.rz out of bounds: ${e[2]}`);

        if (bone === 'forearm_l' || bone === 'forearm_r') {
          assert.ok(e[0] <= 1e-6, `Hyperextended elbow in ${clipId}.${bone} at t=${t}: rx=${e[0]}`);
        }

        const qNorm = Math.hypot(q[0], q[1], q[2], q[3]);
        assert.ok(Math.abs(qNorm - 1) < 1e-6, `Non-unit quat in ${clipId}.${bone}: norm=${qNorm}`);
        assert.ok(q[3] >= -1e-6, `Non-canonical quat sign in ${clipId}.${bone}: w=${q[3]}`);

        for (let a = 0; a < 3; a++) {
          minByBoneAxis[bone][a] = Math.min(minByBoneAxis[bone][a], e[a]);
          maxByBoneAxis[bone][a] = Math.max(maxByBoneAxis[bone][a], e[a]);
        }
      }
    }

    // Seamless loop parity between t=0 and t=1
    const p0 = sampleClipPose(clipId, 0);
    const p1 = sampleClipPose(clipId, 1);
    for (const bone of OVERLAY_BONES_10) {
      for (let a = 0; a < 3; a++) {
        assert.ok(Math.abs(p0.eulers[bone][a] - p1.eulers[bone][a]) < 1e-6, `Loop seam mismatch on ${clipId}.${bone}[${a}]`);
      }
    }

    // Verify all 4 timeline phases are visited across t in [0, 1]
    assert.deepEqual([...phasesSeen].sort(), ['active', 'recovery', 'release', 'windup'], `Missing timeline phases in ${clipId}`);

    // Real non-zero articulation: every primary working bone must move > 0.05 rad
    for (const primary of profile.primaryBones) {
      const span = Math.max(
        maxByBoneAxis[primary][0] - minByBoneAxis[primary][0],
        maxByBoneAxis[primary][1] - minByBoneAxis[primary][1],
        maxByBoneAxis[primary][2] - minByBoneAxis[primary][2]
      );
      assert.ok(span > 0.05, `Clip ${clipId} primary bone ${primary} is under-articulated (delta=${span.toFixed(4)} rad)`);
    }

    // Distinct silhouette fingerprint across clips
    const mid = sampleClipPose(clipId, 0.25);
    const sig = OVERLAY_BONES_10.map((b) => mid.eulers[b].map((v) => v.toFixed(2)).join(',')).join('|');
    distinctSignatures.add(sig);
  }

  assert.equal(distinctSignatures.size, 13, 'All 13 clips must produce distinct mid-cycle poses');
});

test('100% item ID coverage links all 6 ins_*, 6 tl_*, and 6 shd_* items and action aliases', () => {
  const insIds = CULTURAL_INSTRUMENT_SPECS.map((s) => s.id);
  const tlIds = ARTISAN_GUILD_TOOL_SPECS.map((s) => s.id);
  const shdIds = REGIONAL_SHIELD_OFFHAND_SPECS.map((s) => s.id);

  assert.equal(insIds.length, 6);
  assert.equal(tlIds.length, 6);
  assert.equal(shdIds.length, 6);

  assert.deepEqual([...CULTURAL_INSTRUMENT_IDS].sort(), [...insIds].sort());
  assert.deepEqual([...ARTISAN_TOOL_IDS].sort(), [...tlIds].sort());
  assert.deepEqual([...OFFHAND_SHIELD_GRIMOIRE_IDS].sort(), [...shdIds].sort());

  const usedClips = new Set();
  for (const spec of [...CULTURAL_INSTRUMENT_SPECS, ...ARTISAN_GUILD_TOOL_SPECS, ...REGIONAL_SHIELD_OFFHAND_SPECS]) {
    const clipId = resolveClipIdForItem(spec.id);
    assert.ok(CLIP_PROFILES[clipId], `Item ${spec.id} missing valid clip binding`);
    usedClips.add(clipId);
    const pose = sampleClipPose(spec.id, 0.3);
    assert.equal(pose.clipId, clipId);
    if (spec.primaryActionId) {
      const aliasClip = resolveClipIdForItem(spec.primaryActionId);
      assert.ok(CLIP_PROFILES[aliasClip], `Action alias ${spec.primaryActionId} for ${spec.id} missing clip`);
    }
  }
  assert.equal(usedClips.size, 13, 'Every one of the 13 clips must be bound to at least one item');

  for (const [alias, target] of Object.entries(ACTION_ALIAS_TO_CLIP)) {
    assert.ok(CLIP_PROFILES[target], `Alias ${alias} targets unknown clip ${target}`);
  }
});

test('clamping, crossfading, quaternion conversion, and AvatarRig bone mapping are safe', () => {
  const clampedElbow = clampBoneEuler('forearm_r', [0.85, Number.NaN, 2.0]);
  assert.equal(clampedElbow.clamped, true);
  assert.equal(clampedElbow.euler[0], 0);
  assert.equal(clampedElbow.euler[1], 0);
  assert.equal(clampedElbow.euler[2], JOINT_LIMITS.forearm_r.rz[1]);

  const nanQuat = eulerXyzToQuatXyzw([Number.NaN, Number.POSITIVE_INFINITY, 0]);
  assert.deepEqual(nanQuat, [0, 0, 0, 1]);

  const xf = sampleCrossfadePose('smith_hammer_strike', 'shield_guard_brace', 0.3, 0.5, 0.5);
  assert.ok(xf);
  assert.equal(xf.lowerBodyLocked, true);
  for (const bone of OVERLAY_BONES_10) {
    assert.ok(xf.eulers[bone].every(Number.isFinite));
    assert.ok(xf.quaternions[bone].every(Number.isFinite));
    if (bone === 'forearm_l' || bone === 'forearm_r') {
      assert.ok(xf.eulers[bone][0] <= 1e-6);
    }
  }

  const mapped = toAvatarRigBoneMap(xf.eulers);
  assert.equal(Object.keys(mapped).length, OVERLAY_BONES_10.length);
  for (const [src, dst] of Object.entries(AVATAR_RIG_BONE_MAP)) {
    assert.deepEqual(mapped[dst], xf.eulers[src]);
  }
  assert.equal(mapped.pelvis, undefined);
  assert.equal(mapped['thigh.L'], undefined);
  assert.equal(mapped['shin.L'], undefined);
});

test('JS and GDScript modules maintain exact 1:1 parity on bones, limits, clips, and bindings', () => {
  const gdRaw = fs.readFileSync(GD_PATH, 'utf8');
  const gdCode = stripGdComments(gdRaw);

  const gdBones = parseGdConstAsJson(gdCode, 'OVERLAY_BONES_10', '[', ']');
  const gdBoneMap = parseGdConstAsJson(gdCode, 'AVATAR_RIG_BONE_MAP', '{', '}');
  const gdLimits = parseGdConstAsJson(gdCode, 'JOINT_LIMITS', '{', '}');
  const gdClips = parseGdConstAsJson(gdCode, 'CLIP_PROFILES', '{', '}');
  const gdBindings = parseGdConstAsJson(gdCode, 'ITEM_CLIP_BINDINGS', '{', '}');
  const gdAliases = parseGdConstAsJson(gdCode, 'ACTION_ALIAS_TO_CLIP', '{', '}');

  assert.deepEqual(gdBones, [...OVERLAY_BONES_10]);
  assert.deepEqual(gdBoneMap, AVATAR_RIG_BONE_MAP);
  assert.deepEqual(gdLimits, JOINT_LIMITS);
  assert.deepEqual(gdBindings, ITEM_CLIP_BINDINGS);
  assert.deepEqual(gdAliases, ACTION_ALIAS_TO_CLIP);
  assert.deepEqual(Object.keys(gdClips).sort(), [...CLIP_IDS].sort());

  for (const clipId of CLIP_IDS) {
    const jsClip = CLIP_PROFILES[clipId];
    const gdClip = gdClips[clipId];
    assert.equal(gdClip.clip_id, jsClip.clipId);
    assert.equal(gdClip.category, jsClip.category);
    assert.equal(gdClip.base_action, jsClip.baseAction);
    assert.equal(gdClip.handedness, jsClip.handedness);
    assert.equal(gdClip.grip_socket, jsClip.gripSocket);
    assert.equal(gdClip.expression, jsClip.expression);
    assert.equal(gdClip.duration_s, jsClip.durationS);
    assert.equal(gdClip.cycles, jsClip.cycles);
    assert.equal(gdClip.loop, jsClip.loop);
    assert.deepEqual(gdClip.phase_splits, [...jsClip.phaseSplits]);
    assert.deepEqual(gdClip.primary_bones, [...jsClip.primaryBones]);
    for (const bone of OVERLAY_BONES_10) {
      assert.deepEqual(gdClip.bones[bone].base, [...jsClip.bones[bone].base], `${clipId}.${bone}.base mismatch`);
      assert.deepEqual(gdClip.bones[bone].sin1, [...jsClip.bones[bone].sin1], `${clipId}.${bone}.sin1 mismatch`);
      assert.deepEqual(gdClip.bones[bone].cos1, [...jsClip.bones[bone].cos1], `${clipId}.${bone}.cos1 mismatch`);
      assert.deepEqual(gdClip.bones[bone].sin2, [...jsClip.bones[bone].sin2], `${clipId}.${bone}.sin2 mismatch`);
    }
  }
});

test('GDScript static hygiene, balanced delimiters, doc bounds, and zero middot/emoji across all Wave 10G-2 files', () => {
  const gdRaw = fs.readFileSync(GD_PATH, 'utf8');
  const gdCode = stripGdComments(gdRaw);
  checkBalancedDelimiters(gdCode);
  assert.equal(gdCode.includes('ParticleProcessMaterial'), false, 'GDScript must not reference ParticleProcessMaterial');
  assert.equal(/:\s*Seed[A-Za-z0-9_]*Node\b|->\s*Seed[A-Za-z0-9_]*Node\b|\bas\s+Seed[A-Za-z0-9_]*Node\b/.test(gdCode), false, 'GDScript must not use static Seed*Node type annotations');

  const jsRaw = fs.readFileSync(JS_PATH, 'utf8');
  assert.equal(/from\s+['"]three|require\s*\(\s*['"]three/.test(jsRaw), false, 'JS motion helper must not import three');

  const docLines = fs.readFileSync(DOC_PATH, 'utf8').trimEnd().split(/\r?\n/).length;
  assert.ok(docLines >= 80 && docLines <= 150, `Subsystem doc must be 80-150 lines (got ${docLines})`);

  const middotRe = new RegExp(' \\u00b7 ');
  const emojiRe = /\p{Extended_Pictographic}/gu;
  for (const filePath of [JS_PATH, GD_PATH, DOC_PATH, TEST_PATH]) {
    const text = fs.readFileSync(filePath, 'utf8');
    assert.equal(middotRe.test(text), false, `Spaced middot found in ${filePath}`);
    const emojis = (text.match(emojiRe) || []).filter((ch) => {
      const cp = ch.codePointAt(0);
      return cp !== 0x00a9 && cp !== 0x00ae && cp !== 0x2122;
    });
    assert.equal(emojis.length, 0, `Unicode emoji found in ${filePath}: ${emojis.join(',')}`);
  }
});
