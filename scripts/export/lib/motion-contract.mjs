/**
 * @file scripts/export/lib/motion-contract.mjs
 * Session 0 M3 Wave 311B: Motion Contract, Turn 25 motionProfile/motionFit Parser,
 * Body Capability Compiler, and Proof-Gated Activity Resolver.
 *
 * Read-only consumer of:
 * - src/core/creature_motion/CreatureVocabulary.js (86 keys, 14 channels, 43 primitives, 7 wrappers)
 * - src/core/creature_motion/BodyBindings.js
 * - src/core/creature_motion/FamilyBindings.js (49 families + 8 archetype baselines)
 * - src/ai/ecology/families/ActivityMatrix.js (49 families)
 * - src/registry/ReviewedMotionFits.js
 * - src/content/packs/** (read-only scan for motionProfile & motionFit contracts)
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

import { activityMatrix } from '../../../src/ai/ecology/families/ActivityMatrix.js';
import { compileBodyBindings } from '../../../src/core/creature_motion/BodyBindings.js';
import { creatureVocabulary } from '../../../src/core/creature_motion/CreatureVocabulary.js';
import { familyBindings } from '../../../src/core/creature_motion/FamilyBindings.js';
import { reviewedMotionFit } from '../../../src/registry/ReviewedMotionFits.js';

export const VOCABULARY_KEY_COUNT = 86;
export const BODY_CHANNEL_COUNT = 14;
export const EMERGENT_PRIMITIVE_COUNT = 43;
export const FAMILY_CARD_COUNT = 49;

export const LEGACY_WRAPPER_KEYS = Object.freeze([
  'dash',
  'curl',
  'pulse',
  'headbutt',
  'stand',
  'charge',
  'rest',
]);

export const BODY_CHANNELS = Object.freeze([...creatureVocabulary.channels]);

const LEFT_CHAINS = new Set(['ear_L', 'arm_L', 'wing_L', 'leg_L', 'leg_FL', 'leg_BL']);
const RIGHT_CHAINS = new Set(['ear_R', 'arm_R', 'wing_R', 'leg_R', 'leg_FR', 'leg_BR']);
const LEFT_TAG_RE = /_(?:L|FL|BL)(?:_|$)/i;
const RIGHT_TAG_RE = /_(?:R|FR|BR)(?:_|$)/i;

const ANCHOR_ALIASES = Object.freeze({
  snout: 'muzzle',
  snout_tip: 'muzzle',
  muzzle_tip: 'muzzle',
  nose_tip: 'muzzle',
  beak: 'muzzle',
  beak_tip: 'muzzle',
  mouth: 'muzzle',
  mouth_origin: 'muzzle',
  mouth_front: 'muzzle',
  spore_mouth: 'muzzle',
});

const ARCHETYPE_ALIASES = Object.freeze({
  winged_drake: 'avian_winged',
  avian: 'avian_winged',
  serpentine_aquatic: 'aquatic',
  arachnid: 'crustacean_arachnid',
  slime_elemental: 'floating_ethereal',
});

export function canonicalJson(value) {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalJson(item)).join(',')}]`;
  }
  const keys = Object.keys(value).sort();
  return `{${keys.map((k) => `${JSON.stringify(k)}:${canonicalJson(value[k])}`).join(',')}}`;
}

export function sha256Hex(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}

export function normalizeArchetype(raw) {
  const key = String(raw ?? '').trim().toLowerCase();
  return ARCHETYPE_ALIASES[key] ?? key;
}

export function normalizeAnchor(raw) {
  const key = String(raw ?? '').trim().toLowerCase();
  return ANCHOR_ALIASES[key] ?? key;
}

function inferBoneSide(name) {
  if (LEFT_TAG_RE.test(name)) return 'left';
  if (RIGHT_TAG_RE.test(name)) return 'right';
  return 'center';
}

function defaultBendSignForPreset(preset, archetype) {
  const p = String(preset ?? '').toLowerCase();
  const a = normalizeArchetype(archetype);
  if (p === 'avian' || p === 'digitigrade_biped' || a === 'avian_winged') return -1;
  return 1;
}

function defaultAttackStyleForFamily(familyId, archetype) {
  const f = String(familyId ?? '').toLowerCase();
  const a = normalizeArchetype(archetype);
  if (f.includes('deer')) return 'antler_gore';
  if (f.includes('cattle') || f.includes('goat') || f.includes('sheep')) return 'horn_butt';
  if (f.includes('horse') || f.includes('donkey')) return 'hoof_kick';
  if (f.includes('bear')) return 'bear_maul';
  if (f.includes('wolf') || f.includes('hound') || f.includes('fox') || f.includes('werewolf')) return 'canid_lunge_bite';
  if (f.includes('cat') || f.includes('leopard')) return 'feline_pounce_rake';
  if (f.includes('boar') || f.includes('pig')) return 'tusk_gore';
  if (f.includes('chicken') || f.includes('duck') || f.includes('sparrow')) return 'beak_peck_spur';
  if (f.includes('griffin') || f.includes('harpy') || f.includes('bat') || a === 'avian_winged') return 'raptor_talon_dive';
  if (f.includes('spider') || f.includes('crab') || f.includes('antfolk')) return 'spider_fang_stab';
  if (f.includes('frog')) return 'tongue_snap';
  if (f.includes('slime') || f.includes('elemental') || f.includes('ghost')) return 'slime_body_slam';
  if (f.includes('lizard') || f.includes('dragon') || f.includes('fish')) return 'tail_whip';
  if (f.includes('ogre') || f.includes('troll') || f.includes('treant') || f.includes('orc')) return 'club_overhead';
  if (f.includes('goblin') || f.includes('kobold') || f.includes('bandit') || f.includes('vampire')) return 'nimble_stab';
  return 'shield_bash';
}

/**
 * Parses a Turn 25 `motionProfile` and `motionFit` object pair into a normalized contract.
 */
export function parseTurn25MotionContract(rawProfile, rawFit, fallbackArchetype = 'biped', familyId = '') {
  const archetype = normalizeArchetype(rawProfile?.archetype ?? fallbackArchetype);
  const anatomicalPreset =
    rawProfile?.anatomicalPreset ??
    rawFit?.preset ??
    (archetype === 'avian_winged'
      ? 'avian'
      : archetype === 'quadruped'
        ? 'quadruped'
        : archetype === 'serpentine'
          ? 'serpentine'
          : archetype === 'floating_ethereal'
            ? 'floating_ethereal'
            : archetype === 'crustacean_arachnid'
              ? 'arachnid'
              : 'humanoid');

  const rawBend = rawProfile?.bendSign ?? rawFit?.bendSign;
  const bendSign = rawBend === -1 || rawBend === 1 ? rawBend : defaultBendSignForPreset(anatomicalPreset, archetype);
  const wingBind = rawProfile?.wingBind === 'folded' ? 'folded' : 'spread';
  const attackStyle = rawProfile?.attackStyle ?? defaultAttackStyleForFamily(familyId, archetype);

  const contactIds = Array.isArray(rawFit?.contacts)
    ? rawFit.contacts.map((c) => String(c?.id ?? '')).filter(Boolean).sort()
    : [];
  const anchors = Array.isArray(rawFit?.anchors)
    ? [...new Set(rawFit.anchors.map((a) => normalizeAnchor(typeof a === 'string' ? a : a?.id ?? '')).filter(Boolean))].sort()
    : [];

  return {
    archetype,
    motionProfile: {
      anatomicalPreset,
      bendSign,
      wingBind,
      attackStyle,
      idle: rawProfile?.idle ?? null,
    },
    motionFit: {
      version: Number(rawFit?.version ?? 1),
      preset: rawFit?.preset ?? anatomicalPreset,
      bendSign,
      contactIds,
      anchors,
    },
  };
}

function walkJsFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkJsFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith('.js')) {
      out.push(full);
    }
  }
  return out;
}

/**
 * Read-only scan of real creature/motion pack files under `src/content/packs/**`
 * extracting `motionProfile.{anatomicalPreset, bendSign, wingBind, attackStyle}` and `motionFit`.
 */
export function extractPackMotionProfiles(repoRoot) {
  const packsDir = path.join(repoRoot, 'src', 'content', 'packs');
  const jsFiles = walkJsFiles(packsDir).sort();
  const extracted = [];

  for (const filePath of jsFiles) {
    const content = fs.readFileSync(filePath, 'utf8');
    if (!content.includes('motionProfile') && !content.includes('motionFit')) continue;

    const rel = path.relative(repoRoot, filePath).replaceAll('\\', '/');
    const archMatch = /archetype\s*:\s*['"]([a-zA-Z0-9_]+)['"]/.exec(content);
    const presetMatch = /(?:anatomicalPreset|preset)\s*:\s*['"]([a-zA-Z0-9_]+)['"]/.exec(content);
    const bendMatch = /bendSign\s*:\s*(-?1)\b/.exec(content);
    const wingBindMatch = /wingBind\s*:\s*['"](spread|folded)['"]/.exec(content);
    const attackStyleMatch = /attackStyle\s*:\s*['"]([a-zA-Z0-9_]+)['"]/.exec(content);
    const idleMatch = /idle\s*:\s*['"]([a-zA-Z0-9_]+)['"]/.exec(content);
    const contactMatches = [...content.matchAll(/id\s*:\s*['"](FL|FR|BL|BR|L|R)['"]/g)].map((m) => m[1]);
    const anchorMatches = [...content.matchAll(/id\s*:\s*['"](muzzle|seat|perch|back|saddle|snout|beak_tip)['"]/g)].map((m) => m[1]);

    const parsed = parseTurn25MotionContract(
      {
        archetype: archMatch?.[1] ?? 'biped',
        anatomicalPreset: presetMatch?.[1] ?? undefined,
        bendSign: bendMatch ? Number(bendMatch[1]) : undefined,
        wingBind: wingBindMatch?.[1] ?? undefined,
        attackStyle: attackStyleMatch?.[1] ?? undefined,
        idle: idleMatch?.[1] ?? null,
      },
      {
        version: 1,
        preset: presetMatch?.[1] ?? undefined,
        bendSign: bendMatch ? Number(bendMatch[1]) : undefined,
        contacts: [...new Set(contactMatches)].map((id) => ({ id })),
        anchors: [...new Set(anchorMatches)],
      },
      archMatch?.[1] ?? 'biped',
      path.basename(filePath, '.js')
    );

    extracted.push({
      sourceFile: rel,
      entryHint: path.basename(filePath, '.js'),
      ...parsed,
    });
  }

  return extracted;
}

/**
 * Separates bilateral chains and root-separated appendage chains, returning any structural gaps.
 */
export function separateBilateralAndAppendageChains(rig) {
  const bilateralLeft = [];
  const bilateralRight = [];
  const validAppendages = [];
  const gaps = [];

  const chains = rig?.chains ?? {};
  for (const chainName of Object.keys(chains).sort()) {
    const bones = chains[chainName];
    if (!Array.isArray(bones) || bones.length === 0) continue;
    const hasLeft = bones.some((b) => inferBoneSide(b) === 'left');
    const hasRight = bones.some((b) => inferBoneSide(b) === 'right');

    if (LEFT_CHAINS.has(chainName)) {
      if (hasRight) {
        gaps.push({
          activity: chainName,
          reasonCode: 'invalid_appendage_chain',
          detail: `left chain ${chainName} contains right-side bone`,
          fallbackPrimitive: null,
        });
      } else {
        bilateralLeft.push(chainName);
      }
    } else if (RIGHT_CHAINS.has(chainName)) {
      if (hasLeft) {
        gaps.push({
          activity: chainName,
          reasonCode: 'invalid_appendage_chain',
          detail: `right chain ${chainName} contains left-side bone`,
          fallbackPrimitive: null,
        });
      } else {
        bilateralRight.push(chainName);
      }
    }
  }

  const boneMap = new Map();
  for (const b of rig?.bones ?? []) {
    boneMap.set(b.name, b);
  }

  const seenRoots = new Set();
  for (const app of rig?.appendageChains ?? []) {
    if (!app?.rootBone || !Array.isArray(app.bones) || app.bones.length === 0) {
      gaps.push({
        activity: 'appendages',
        reasonCode: 'invalid_appendage_chain',
        detail: 'empty appendage chain or rootBone',
        fallbackPrimitive: null,
      });
      continue;
    }
    if (seenRoots.has(app.rootBone)) {
      gaps.push({
        activity: 'appendages',
        reasonCode: 'invalid_appendage_chain',
        detail: `duplicate appendage root ${app.rootBone}`,
        fallbackPrimitive: null,
      });
      continue;
    }
    seenRoots.add(app.rootBone);

    let ok = true;
    let hasLeft = false;
    let hasRight = false;
    for (const boneName of app.bones) {
      const side = inferBoneSide(boneName);
      if (side === 'left') hasLeft = true;
      if (side === 'right') hasRight = true;
      if (boneMap.size > 0) {
        const bone = boneMap.get(boneName);
        if (!bone || !bone.parent) {
          gaps.push({
            activity: 'appendages',
            reasonCode: 'invalid_appendage_chain',
            detail: `appendage bone ${boneName} is missing or rootless`,
            fallbackPrimitive: null,
          });
          ok = false;
          break;
        }
        const visited = new Set([boneName]);
        let cur = bone.parent;
        let depth = 0;
        while (cur) {
          if (depth > 128 || visited.has(cur)) {
            gaps.push({
              activity: 'appendages',
              reasonCode: 'invalid_appendage_chain',
              detail: `parent_cycle detected on ${boneName}`,
              fallbackPrimitive: null,
            });
            ok = false;
            break;
          }
          visited.add(cur);
          depth += 1;
          const parentBone = boneMap.get(cur);
          if (!parentBone) {
            gaps.push({
              activity: 'appendages',
              reasonCode: 'invalid_appendage_chain',
              detail: `missing_parent ${cur} for ${boneName}`,
              fallbackPrimitive: null,
            });
            ok = false;
            break;
          }
          cur = parentBone.parent ?? null;
        }
        if (!ok) break;
      }
    }
    if (ok && hasLeft && hasRight) {
      gaps.push({
        activity: 'appendages',
        reasonCode: 'invalid_appendage_chain',
        detail: `appendage root ${app.rootBone} mixes left and right bones`,
        fallbackPrimitive: null,
      });
      ok = false;
    }
    if (ok) validAppendages.push(app);
  }

  return {
    bilateralLeft: bilateralLeft.sort(),
    bilateralRight: bilateralRight.sort(),
    validAppendages,
    gaps,
  };
}

/**
 * JS mirror of Rust `body_capability::compile_motion(family, rig, proof)`.
 */
export function compileMotionContract(family, rig, proof = {}) {
  const archetype = normalizeArchetype(rig?.archetype || family?.archetype || 'biped');
  const sep = separateBilateralAndAppendageChains(rig ?? {});
  const compileGaps = [...sep.gaps];

  const intactChains = Object.entries(rig?.chains ?? {})
    .filter(([, bones]) => Array.isArray(bones) && bones.length > 0)
    .map(([k]) => k)
    .sort();

  const anchorsSet = new Set((rig?.anchors ?? []).map(normalizeAnchor));
  for (const a of rig?.motionFit?.anchors ?? family?.motionFit?.anchors ?? []) {
    anchorsSet.add(normalizeAnchor(typeof a === 'string' ? a : a?.id ?? ''));
  }
  anchorsSet.delete('');
  const anchors = [...anchorsSet].sort();

  const sockets = [...new Set(rig?.sockets ?? [])].sort();
  const hasJaw =
    intactChains.includes('jaw') ||
    (rig?.bones ?? []).some((b) => b.name === 'jaw' || b.name === 'beak_lower');
  const hasWings =
    intactChains.includes('wings') ||
    intactChains.includes('wing_L') ||
    intactChains.includes('wing_R');
  const hasLegs = intactChains.some((c) =>
    ['legs', 'leg_L', 'leg_R', 'leg_FL', 'leg_FR', 'leg_BL', 'leg_BR', 'hind_legs'].includes(c)
  );

  const parsed = parseTurn25MotionContract(
    rig?.motionProfile ?? family?.motionProfile ?? null,
    rig?.motionFit ?? family?.motionFit ?? null,
    archetype,
    family?.familyId ?? ''
  );

  const isSerpentine = archetype === 'serpentine';
  const isEthereal = archetype === 'floating_ethereal';
  const explicitSwimProof = Boolean(proof?.explicitSwimProof);
  const explicitChargeProof = Boolean(proof?.explicitChargeProof);

  const provenWrappers = {};
  for (const [w, target] of Object.entries(proof?.provenWrappers ?? {})) {
    const key = w.trim().toLowerCase();
    const val = String(target ?? '').trim().toLowerCase();
    if (!LEGACY_WRAPPER_KEYS.includes(key) || !val) continue;
    if (key === 'charge' && isEthereal && !explicitChargeProof) {
      compileGaps.push({
        activity: 'charge',
        reasonCode: 'ethereal_charge_denied',
        detail: 'floating_ethereal archetype cannot export charge wrapper without explicitChargeProof',
        fallbackPrimitive: 'drift',
      });
      continue;
    }
    provenWrappers[key] = val;
  }

  const supportedKeys = new Set(['idle', 'attack']);
  if (hasLegs || ['serpentine', 'aquatic', 'floating_ethereal'].includes(archetype)) {
    supportedKeys.add('walk');
  }
  if (hasLegs) supportedKeys.add('run');
  if ((!isSerpentine && archetype === 'aquatic') || (isSerpentine && explicitSwimProof)) {
    supportedKeys.add('swim');
  }
  if ((!isEthereal && hasLegs) || (isEthereal && explicitChargeProof)) {
    supportedKeys.add('attack_charge');
  }
  if (hasWings) {
    supportedKeys.add('preen');
    supportedKeys.add('fly_flap');
    supportedKeys.add('fan');
  }
  if (hasJaw) {
    supportedKeys.add('speak');
    supportedKeys.add('chew');
    supportedKeys.add('roar');
  }
  for (const w of Object.keys(provenWrappers)) supportedKeys.add(w);
  for (const act of family?.activities ?? []) {
    const norm = String(act ?? '').trim().toLowerCase();
    if (!norm) continue;
    if (norm === 'swim' && isSerpentine && !explicitSwimProof) continue;
    if ((norm === 'charge' || norm === 'attack_charge') && isEthereal && !explicitChargeProof) continue;
    supportedKeys.add(norm);
  }

  return {
    familyId: family?.familyId ?? '',
    archetype,
    modelId: family?.modelId ?? '',
    capability: {
      intactChains,
      bilateralLeft: sep.bilateralLeft,
      bilateralRight: sep.bilateralRight,
      appendageRoots: sep.validAppendages.map((a) => a.rootBone),
      anchors,
      sockets,
      hasJaw,
      hasWings,
      hasLegs,
      bendSign: parsed.motionProfile.bendSign,
      wingBind: parsed.motionProfile.wingBind,
      anatomicalPreset: parsed.motionProfile.anatomicalPreset,
      attackStyle: parsed.motionProfile.attackStyle,
    },
    supportedKeys: [...supportedKeys].sort(),
    provenWrappers,
    authorizedSkills: [...new Set(proof?.authorizedSkills ?? [])].sort(),
    explicitSwimProof,
    explicitChargeProof,
    compileGaps,
    vocabularyKeyCount: Object.keys(creatureVocabulary.entries).length,
    channelCount: creatureVocabulary.channels.length,
    primitiveCount: EMERGENT_PRIMITIVE_COUNT,
  };
}

function requiredChainsForActivity(activity) {
  switch (activity) {
    case 'draw_bow':
      return ['arm_L', 'arm_R'];
    case 'guard_shield':
      return ['arm_L'];
    case 'preen':
    case 'fly_flap':
    case 'fly_glide':
    case 'glide':
    case 'fan':
    case 'takeoff':
    case 'land':
      return ['wings'];
    case 'tail_swish':
    case 'attack_tail_whip':
    case 'attack_tail_sweep':
      return ['tail'];
    case 'listen':
      return ['ears'];
    case 'attack_charge':
    case 'gallop':
    case 'trot':
    case 'hop':
      return ['legs'];
    default:
      return [];
  }
}

function requiredAnchorForActivity(activity) {
  if (['sip', 'drink', 'sniff', 'peck', 'root'].includes(activity)) return 'muzzle';
  if (activity === 'sit') return 'seat';
  if (activity === 'roost') return 'perch';
  return null;
}

function requiredSkillForActivity(activity) {
  if (activity === 'draw_bow') return 'bow_projectile';
  if (activity === 'guard_shield') return 'shield_guard';
  if (activity === 'parley') return 'authorized_parley';
  return null;
}

function hasChain(motionSet, chain) {
  const intact = motionSet.capability.intactChains;
  if (intact.includes(chain)) return true;
  if (chain === 'wings') return motionSet.capability.hasWings;
  if (chain === 'legs') return motionSet.capability.hasLegs;
  if (chain === 'ears') return intact.includes('ear_L') || intact.includes('ear_R');
  if (chain === 'arms') return intact.includes('arm_L') || intact.includes('arm_R');
  return false;
}

function isPartBroken(chain, brokenParts) {
  for (const raw of brokenParts ?? []) {
    const p = String(raw).trim();
    if (p.toLowerCase() === chain.toLowerCase()) return true;
    if (chain === 'wings' && ['wing_L', 'wing_R', 'wings'].includes(p)) return true;
    if (chain === 'legs' && ['legs', 'leg_L', 'leg_R', 'leg_FL', 'leg_FR', 'leg_BL', 'leg_BR'].includes(p)) {
      return true;
    }
  }
  return false;
}

function isHandOccupied(hand, occupiedHands, allowedItem) {
  for (const raw of occupiedHands ?? []) {
    const entry = String(raw).trim();
    if (entry.toLowerCase() === hand.toLowerCase()) return true;
    if (entry.includes(':')) {
      const [h, item] = entry.split(':');
      if (h.trim().toLowerCase() === hand.toLowerCase() && item.trim().toLowerCase() !== allowedItem) {
        return true;
      }
    }
  }
  return false;
}

/**
 * JS mirror of Rust `body_capability::resolve(motion_set, activity, context) -> Cue/Gap`.
 */
export function resolveMotionActivity(motionSet, activity, context = {}) {
  const norm = String(activity ?? '').trim().toLowerCase();
  if (!norm) {
    return { kind: 'gap', activity, reasonCode: 'unknown_activity', detail: 'activity identifier is empty', fallbackPrimitive: 'idle' };
  }

  let activeWrapper = null;
  let effective = norm;
  if (LEGACY_WRAPPER_KEYS.includes(norm)) {
    if (Object.prototype.hasOwnProperty.call(motionSet.provenWrappers, norm)) {
      activeWrapper = norm;
      effective = motionSet.provenWrappers[norm];
    } else if (norm === 'charge' && motionSet.archetype === 'floating_ethereal' && !motionSet.explicitChargeProof) {
      return {
        kind: 'gap',
        activity: norm,
        reasonCode: 'ethereal_charge_denied',
        detail: 'floating_ethereal archetype is not granted charge by default',
        fallbackPrimitive: 'drift',
      };
    } else {
      return {
        kind: 'gap',
        activity: norm,
        reasonCode: 'unproven_wrapper',
        detail: 'private legacy wrapper has no playback proof in MotionProof',
        fallbackPrimitive: 'idle',
      };
    }
  }

  if (effective === 'swim' && motionSet.archetype === 'serpentine' && !motionSet.explicitSwimProof) {
    return {
      kind: 'gap',
      activity: effective,
      reasonCode: 'serpentine_swim_denied',
      detail: 'serpentine archetype is not granted swim by default without explicitSwimProof',
      fallbackPrimitive: 'coil',
    };
  }

  if ((effective === 'attack_charge' || effective === 'charge') && motionSet.archetype === 'floating_ethereal' && !motionSet.explicitChargeProof) {
    return {
      kind: 'gap',
      activity: effective,
      reasonCode: 'ethereal_charge_denied',
      detail: 'floating_ethereal archetype is not granted charge by default without explicitChargeProof',
      fallbackPrimitive: 'drift',
    };
  }

  const surface = String(context.surface ?? 'land').toLowerCase();
  if (effective === 'swim' && surface !== 'water') {
    return {
      kind: 'gap',
      activity: effective,
      reasonCode: 'unsupported_surface',
      detail: `swim requires water surface, got ${surface}`,
      fallbackPrimitive: 'idle',
    };
  }
  if (effective === 'attack_charge' && surface !== 'land') {
    return {
      kind: 'gap',
      activity: effective,
      reasonCode: 'unsupported_surface',
      detail: `attack_charge requires land surface, got ${surface}`,
      fallbackPrimitive: 'idle',
    };
  }

  if (['speak', 'chew', 'ruminate', 'roar', 'attack_bite', 'bite'].includes(effective) && !motionSet.capability.hasJaw) {
    return {
      kind: 'gap',
      activity: effective,
      reasonCode: 'missing_jaw',
      detail: 'rig lacks intact jaw chain required for vocal/biting/chewing cue',
      fallbackPrimitive: 'nod',
    };
  }

  for (const chain of requiredChainsForActivity(effective)) {
    if (isPartBroken(chain, context.brokenParts)) {
      return {
        kind: 'gap',
        activity: effective,
        reasonCode: 'limb_broken',
        detail: `required limb/chain ${chain} is severed or broken`,
        fallbackPrimitive: 'idle',
      };
    }
    if (!hasChain(motionSet, chain)) {
      return {
        kind: 'gap',
        activity: effective,
        reasonCode: 'missing_chain',
        detail: `rig is missing required chain ${chain}`,
        fallbackPrimitive: 'idle',
      };
    }
  }

  if (effective === 'draw_bow') {
    for (const hand of ['arm_L', 'arm_R']) {
      if (isHandOccupied(hand, context.occupiedHands, 'bow')) {
        return {
          kind: 'gap',
          activity: effective,
          reasonCode: 'occupied_hand',
          detail: `draw_bow requires ${hand} to be free`,
          fallbackPrimitive: 'idle',
        };
      }
    }
  } else if (effective === 'guard_shield' && isHandOccupied('arm_L', context.occupiedHands, 'shield')) {
    return {
      kind: 'gap',
      activity: effective,
      reasonCode: 'occupied_hand',
      detail: 'guard_shield requires arm_L to be free',
      fallbackPrimitive: 'brace',
    };
  }

  const reqAnchor = requiredAnchorForActivity(effective);
  if (reqAnchor) {
    const hasRig = motionSet.capability.anchors.includes(reqAnchor);
    const hasCtx = (context.availableAnchors ?? []).map(normalizeAnchor).includes(reqAnchor);
    if (!hasRig && !hasCtx) {
      return {
        kind: 'gap',
        activity: effective,
        reasonCode: 'missing_anchor',
        detail: `activity requires anchor ${reqAnchor}`,
        fallbackPrimitive: 'scan',
      };
    }
  }

  const reqSkill = requiredSkillForActivity(effective);
  if (reqSkill) {
    const hasSkill =
      motionSet.authorizedSkills.includes(reqSkill) ||
      (context.authorizedSkills ?? []).includes(reqSkill);
    if (!hasSkill) {
      return {
        kind: 'gap',
        activity: effective,
        reasonCode: 'missing_skill',
        detail: `activity requires authorized skill ${reqSkill}`,
        fallbackPrimitive: 'idle',
      };
    }
  }

  const vocabEntry = creatureVocabulary.get(effective);
  return {
    kind: 'cue',
    activity: norm,
    primitive: vocabEntry?.key ?? effective,
    baseClip: vocabEntry?.baseClip ?? (effective === 'attack_charge' ? 'run' : 'idle'),
    bodyChannels: vocabEntry?.channels ? [...vocabEntry.channels] : ['torso'],
    bendSign: motionSet.capability.bendSign,
    wingBind: motionSet.capability.wingBind,
    attackStyle: motionSet.capability.attackStyle,
    provenWrapper: activeWrapper,
  };
}

/**
 * Builds the full deterministic 311B motion export bundle across all 49 families,
 * real pack Turn 25 motionProfile/motionFit contracts, and positive + negative vectors.
 */
export function buildMotionExportBundle(repoRoot) {
  const compiledBindings = compileBodyBindings(familyBindings);
  const bindingByFamily = new Map();
  for (const def of familyBindings) {
    if (def.familyId) bindingByFamily.set(def.familyId, def);
  }

  const familyIds = Object.keys(activityMatrix).sort();
  const familyCards = familyIds.map((familyId) => {
    const row = activityMatrix[familyId];
    const binding = bindingByFamily.get(familyId) ?? null;
    const activities = [
      ...new Set([
        ...(row.routines ?? []).map((r) => r.activity),
        ...(row.reactions ?? []).map((r) => r.activity),
      ]),
    ].sort();
    const modelId = row.speciesId ?? `cfam_${familyId}`;
    const fitRecord = reviewedMotionFit(modelId) ?? null;
    const contract = parseTurn25MotionContract(
      { archetype: row.archetype },
      fitRecord,
      row.archetype,
      familyId
    );

    return {
      familyId,
      archetype: normalizeArchetype(row.archetype),
      modelId,
      group: row.group,
      cohort: row.cohort,
      weaponClasses: [...(binding?.capabilities?.weaponClasses ?? [])].sort(),
      hearingHabit: binding?.capabilities?.hearing ?? null,
      orientedTorso: Boolean(binding?.capabilities?.orientedTorso),
      activityCount: activities.length,
      activities,
      motionProfile: contract.motionProfile,
      motionFit: contract.motionFit,
    };
  });

  const packMotionProfiles = extractPackMotionProfiles(repoRoot);

  // Positive & negative canonical verification vectors
  const goblinCard = familyCards.find((c) => c.familyId === 'goblin');
  const goblinRig = {
    archetype: 'biped',
    chains: {
      head: ['head'],
      jaw: ['jaw'],
      torso: ['pelvis', 'torso'],
      arm_L: ['arm_L_upper', 'arm_L_lower'],
      arm_R: ['arm_R_upper', 'arm_R_lower'],
      leg_L: ['leg_L_upper', 'leg_L_lower'],
      leg_R: ['leg_R_upper', 'leg_R_lower'],
    },
    anchors: ['muzzle', 'seat'],
    sockets: ['bow', 'shield', 'hand.L', 'hand.R'],
    motionProfile: { anatomicalPreset: 'humanoid', bendSign: 1, wingBind: 'spread', attackStyle: 'nimble_stab' },
  };
  const goblinSet = compileMotionContract(goblinCard, goblinRig, {
    implementations: ['base', 'social', 'habit', 'equipment'],
    provenWrappers: { dash: 'run' },
    authorizedSkills: ['bow_projectile', 'shield_guard'],
  });

  const avianRig = {
    archetype: 'avian_winged',
    chains: {
      head: ['head'],
      jaw: ['beak_lower'],
      torso: ['pelvis', 'torso'],
      wing_L: ['wing_L_shoulder', 'wing_L_wrist'],
      wing_R: ['wing_R_shoulder', 'wing_R_wrist'],
      leg_L: ['leg_L_upper', 'leg_L_lower'],
      leg_R: ['leg_R_upper', 'leg_R_lower'],
    },
    anchors: ['beak_tip', 'perch'],
    motionProfile: { anatomicalPreset: 'avian', bendSign: -1, wingBind: 'folded', attackStyle: 'beak_peck_spur' },
  };
  const sparrowSet = compileMotionContract(
    familyCards.find((c) => c.familyId === 'sparrow'),
    avianRig,
    { implementations: ['base', 'social', 'habit', 'driver_idle'] }
  );

  const serpentineSet = compileMotionContract(
    { familyId: 'cinder_viper', archetype: 'serpentine', modelId: 'cfam_serpentine_viper', activities: ['coil', 'swim'] },
    { archetype: 'serpentine', chains: { head: ['head'], jaw: ['jaw'], torso: ['spine_0', 'spine_1'], tail: ['tail_0'] } },
    { implementations: ['base', 'habit'], explicitSwimProof: false }
  );

  const etherealSet = compileMotionContract(
    familyCards.find((c) => c.familyId === 'ghost'),
    { archetype: 'floating_ethereal', chains: { torso: ['core_0'], core: ['core_0'] } },
    { implementations: ['base', 'habit'], explicitChargeProof: false }
  );

  const vectors = {
    goblinDrawBow: resolveMotionActivity(goblinSet, 'draw_bow', { surface: 'land', authorizedSkills: ['bow_projectile'] }),
    goblinProvenDashWrapper: resolveMotionActivity(goblinSet, 'dash', { surface: 'land' }),
    sparrowPreenFoldedWing: resolveMotionActivity(sparrowSet, 'preen', { surface: 'perch' }),
  };

  const counterexamples = {
    missingChain: resolveMotionActivity(goblinSet, 'preen', { surface: 'land' }),
    limbBroken: resolveMotionActivity(goblinSet, 'draw_bow', { surface: 'land', brokenParts: ['arm_L'], authorizedSkills: ['bow_projectile'] }),
    missingJaw: resolveMotionActivity(etherealSet, 'speak', { surface: 'air' }),
    missingAnchor: resolveMotionActivity(
      compileMotionContract(goblinCard, { ...goblinRig, anchors: [] }, { implementations: ['base'] }),
      'sip',
      { surface: 'land', availableAnchors: [] }
    ),
    missingSkill: resolveMotionActivity(
      compileMotionContract(goblinCard, goblinRig, { implementations: ['base', 'equipment'], authorizedSkills: [] }),
      'draw_bow',
      { surface: 'land', authorizedSkills: [] }
    ),
    unprovenWrapper: resolveMotionActivity(goblinSet, 'rest', { surface: 'land' }),
    serpentineSwimDenied: resolveMotionActivity(serpentineSet, 'swim', { surface: 'water' }),
    etherealChargeDenied: resolveMotionActivity(etherealSet, 'attack_charge', { surface: 'land' }),
    etherealChargeWrapperDenied: resolveMotionActivity(etherealSet, 'charge', { surface: 'land' }),
  };

  const vocabularyStats = {
    vocabularyKeyCount: Object.keys(creatureVocabulary.entries).length,
    bodyChannelCount: creatureVocabulary.channels.length,
    bodyChannels: [...creatureVocabulary.channels],
    emergentPrimitiveCount: EMERGENT_PRIMITIVE_COUNT,
    legacyWrapperCount: LEGACY_WRAPPER_KEYS.length,
    legacyWrappers: [...LEGACY_WRAPPER_KEYS],
    familyCardCount: familyCards.length,
    archetypeBaselineCount: familyBindings.filter((b) => !b.familyId).length,
    bodyBindingsCompiled: typeof compiledBindings?.resolve === 'function',
  };

  return {
    vocabularyStats,
    familyCards,
    packMotionProfilesCount: packMotionProfiles.length,
    packMotionProfilesSample: packMotionProfiles.slice(0, 12),
    vectors,
    counterexamples,
  };
}
