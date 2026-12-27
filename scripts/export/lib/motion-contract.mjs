/**
 * @file scripts/export/lib/motion-contract.mjs
 * Session 0 M3 Wave 311B: Motion Contract, Turn 25 motionProfile/motionFit Parser,
 * Body Capability Compiler, and Proof-Gated Activity Resolver.
 *
 * Read-only consumer of:
 * - src/core/creature_motion/CreatureVocabulary.js (86 keys, 14 channels, 43 primitives, 7 wrappers)
 * - src/core/creature_motion/BodyBindings.js
 * - src/core/creature_motion/FamilyBindings.js (51 families + 8 archetype baselines)
 * - src/ai/ecology/families/ActivityMatrix.js (51 families)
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
export const FAMILY_CARD_COUNT = 51;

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
  if (f.includes('chicken') || f.includes('duck') || f.includes('sparrow') || f.includes('crow')) return 'beak_peck_spur';
  if (f.includes('griffin') || f.includes('harpy') || f.includes('bat') || a === 'avian_winged') return 'raptor_talon_dive';
  if (f.includes('spider') || f.includes('crab') || f.includes('antfolk')) return 'spider_fang_stab';
  if (f.includes('frog')) return 'tongue_snap';
  if (f.includes('wind_sprite')) return 'nimble_stab';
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
 * Builds the full deterministic 311B motion export bundle across all 51 families,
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

// ============================================================================
// WP-AC08: Motion Library v2 Shared Validation & Diagnostic Contract
// Single source of truth shared by JS compiler, JS runtime, Rust, and Godot.
// ============================================================================

export const MOTION_V2_SCHEMA_VERSION = 2;
export const MOTION_PROGRAM_CONTRACT_ID = 'motion_program_v2';
export const MOTION_PROGRAM_COMPILER_VERSION = '2.0.0';
export const DEG_TO_RAD = Math.PI / 180;
export const RAD_TO_DEG = 180 / Math.PI;
export const ROM_DEG_RAD_TOLERANCE = 0.002;
export const ROM_BOUND_TOLERANCE_RAD = 0.0015;
export const UNIT_VEC_TOLERANCE = 1e-3;
export const QUAT_NORM_TOLERANCE = 1e-3;

export const MOTION_V2_CANONICAL_UNITS = Object.freeze({
  distance: 'meter',
  angle: 'radian',
  rotationRepresentation: 'local_quaternion_xyzw',
  eulerFallbackOrder: 'XYZ',
  time: 'ms',
  phase: 'normalized_0_1',
  scale: 'ratio',
});

export const MOTION_V2_EXPECTED_TOPOLOGIES = Object.freeze([
  'avian',
  'equine',
  'ruminant',
  'canid_felid',
  'swine_bear',
  'humanoid',
  'serpentine',
  'aquatic',
  'arachnid',
  'winged_drake',
  'slime_amorphous',
]);

export const QUADRUPED_TOPOLOGY_IDS = Object.freeze([
  'equine',
  'ruminant',
  'canid_felid',
  'swine_bear',
]);

export const MOTION_V2_EXPECTED_RUST_CLADES_17 = Object.freeze([
  'canid',
  'feline',
  'ursine',
  'cervid',
  'equine',
  'bovid_caprine',
  'suine',
  'small_mammal',
  'avian_ground',
  'avian_raptor',
  'reptile_aquatic',
  'amphibian',
  'arachnid_arthropod',
  'slime_ethereal',
  'undead',
  'tribal_humanoid',
  'brute_colossus',
]);

export const MOTION_V2_EXPECTED_COMMIT_STAGES = Object.freeze([
  'read_immutable_bind_pose',
  'sample_base_locomotion_or_posture',
  'posture_transition_and_crossfade',
  'upper_body_combat_and_equipment_override',
  'additive_breath_head_look_ear_tail',
  'joint_rom_and_contact_ik_joint_solve',
  'forward_kinematics_revalidation',
  'face_eye_expression_independent_channel',
  'single_commit_final_skeleton',
  'secondary_cloth_garment_weapon_follow',
]);

export const MOTION_V2_REQUIRED_CORE_LAYERS = Object.freeze([
  'base_locomotion',
  'posture_rest',
  'upper_combat_weapon',
  'upper_combat_magic',
  'head_look_at',
  'additive_breath_recoil',
  'face_eye_expression',
]);

export const MOTION_V2_DIAGNOSTIC_CODES = Object.freeze({
  SCHEMA_VERSION_MISMATCH: 'SCHEMA_VERSION_MISMATCH',
  UNIT_MISMATCH: 'UNIT_MISMATCH',
  ROM_UNIT_INCONSISTENCY: 'ROM_UNIT_INCONSISTENCY',
  COORDINATE_SYSTEM_MISMATCH: 'COORDINATE_SYSTEM_MISMATCH',
  MISSING_TOPOLOGY: 'MISSING_TOPOLOGY',
  UNKNOWN_TOPOLOGY: 'UNKNOWN_TOPOLOGY',
  DUPLICATE_IDENTIFIER: 'DUPLICATE_IDENTIFIER',
  INVALID_BEND_SIGN: 'INVALID_BEND_SIGN',
  INVALID_LIMB_AXIS: 'INVALID_LIMB_AXIS',
  INVALID_FLEXION_RANGE: 'INVALID_FLEXION_RANGE',
  CONFLICTING_CAPABILITY: 'CONFLICTING_CAPABILITY',
  BONE_NAME_COLLISION: 'BONE_NAME_COLLISION',
  UNKNOWN_JOINT: 'UNKNOWN_JOINT',
  MIRROR_PARTNER_MISMATCH: 'MIRROR_PARTNER_MISMATCH',
  FORBIDDEN_ALIAS_COLLAPSE: 'FORBIDDEN_ALIAS_COLLAPSE',
  DISALLOWED_ANCHOR_ALIAS: 'DISALLOWED_ANCHOR_ALIAS',
  INVALID_COMMIT_ORDER: 'INVALID_COMMIT_ORDER',
  INVALID_LAYER_WEIGHT: 'INVALID_LAYER_WEIGHT',
  CONFLICTING_LAYER_BONE: 'CONFLICTING_LAYER_BONE',
  LAYER_PRIORITY_CONFLICT: 'LAYER_PRIORITY_CONFLICT',
  POST_CONSTRAINT_WRITE_VIOLATION: 'POST_CONSTRAINT_WRITE_VIOLATION',
  INVALID_ACTIVITY_RULE: 'INVALID_ACTIVITY_RULE',
  DISPLAY_NAME_ROUTING_FORBIDDEN: 'DISPLAY_NAME_ROUTING_FORBIDDEN',
  AMBIGUOUS_UNILATERAL_CHANNEL: 'AMBIGUOUS_UNILATERAL_CHANNEL',
  MISSING_REQUIRED_CONTACT_CHAIN: 'MISSING_REQUIRED_CONTACT_CHAIN',
  ILLEGAL_ROM_OUT_OF_BOUNDS: 'ILLEGAL_ROM_OUT_OF_BOUNDS',
  INVALID_KEYFRAME_TRACK: 'INVALID_KEYFRAME_TRACK',
  UNREACHABLE_TEMPLATE: 'UNREACHABLE_TEMPLATE',
  LEGACY_BENDSIGN_CONTRADICTION: 'LEGACY_BENDSIGN_CONTRADICTION',
  LEGACY_UNMAPPED_EAR_CHANNEL: 'LEGACY_UNMAPPED_EAR_CHANNEL',
  PROGRAM_DIGEST_MISMATCH: 'PROGRAM_DIGEST_MISMATCH',
  PROGRAM_MIRROR_DRIFT: 'PROGRAM_MIRROR_DRIFT',
});

const SEVERITY_ORDER = Object.freeze({
  error: 0,
  warning: 1,
  migration: 2,
});

export function roundFixed(value, digits = 6) {
  const num = Number(value);
  if (!Number.isFinite(num)) return 0;
  const factor = 10 ** digits;
  const out = Math.round(num * factor) / factor;
  return Object.is(out, -0) ? 0 : out;
}

/**
 * Right-handed XYZ intrinsic Euler angles (radians) to local unit quaternion `[x, y, z, w]`.
 * Matches `q = q_x(rx) * q_y(ry) * q_z(rz)` and Three.js `Euler(rx, ry, rz, 'XYZ')`.
 */
export function eulerXyzToQuaternion(rx = 0, ry = 0, rz = 0) {
  const c1 = Math.cos(rx * 0.5);
  const s1 = Math.sin(rx * 0.5);
  const c2 = Math.cos(ry * 0.5);
  const s2 = Math.sin(ry * 0.5);
  const c3 = Math.cos(rz * 0.5);
  const s3 = Math.sin(rz * 0.5);

  let x = s1 * c2 * c3 + c1 * s2 * s3;
  let y = c1 * s2 * c3 - s1 * c2 * s3;
  let z = c1 * c2 * s3 + s1 * s2 * c3;
  let w = c1 * c2 * c3 - s1 * s2 * s3;

  const norm = Math.hypot(x, y, z, w);
  if (norm > 1e-12) {
    x /= norm;
    y /= norm;
    z /= norm;
    w /= norm;
  } else {
    x = 0;
    y = 0;
    z = 0;
    w = 1;
  }

  return [roundFixed(x, 6), roundFixed(y, 6), roundFixed(z, 6), roundFixed(w, 6)];
}

export function sortKeysDeep(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => sortKeysDeep(item));
  }
  const out = {};
  for (const key of Object.keys(value).sort()) {
    out[key] = sortKeysDeep(value[key]);
  }
  return out;
}

function isCompactNumericArray(arr) {
  if (!Array.isArray(arr) || arr.length === 0 || arr.length > 6) return false;
  return arr.every((v) => typeof v === 'number' || (Array.isArray(v) && v.length <= 4 && v.every((n) => typeof n === 'number')));
}

/**
 * Deterministic human-readable JSON serializer with compact numeric tuples and LF newline.
 */
export function formatCanonicalProgramJson(value, indent = 0) {
  const pad = '  '.repeat(indent);
  const childPad = '  '.repeat(indent + 1);

  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return '[]';
    if (isCompactNumericArray(value)) {
      return `[${value.map((item) => JSON.stringify(item)).join(', ')}]`;
    }
    const items = value.map((item) => `${childPad}${formatCanonicalProgramJson(item, indent + 1)}`);
    return `[\n${items.join(',\n')}\n${pad}]`;
  }
  const keys = Object.keys(value);
  if (keys.length === 0) return '{}';
  const entries = keys.map(
    (k) => `${childPad}${JSON.stringify(k)}: ${formatCanonicalProgramJson(value[k], indent + 1)}`
  );
  return `{\n${entries.join(',\n')}\n${pad}}`;
}

export function createMotionDiagnostic({
  code,
  severity = 'error',
  source = 'motion_v2_compiler',
  subject = 'program',
  field = null,
  message,
  details = null,
}) {
  return {
    code: String(code),
    severity: String(severity),
    source: String(source),
    subject: String(subject),
    field: field === null || field === undefined ? null : String(field),
    message: String(message),
    details: details === null || details === undefined ? null : sortKeysDeep(details),
  };
}

export function sortDiagnostics(list) {
  return [...list].sort((a, b) => {
    const sevDiff = (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9);
    if (sevDiff !== 0) return sevDiff;
    if (a.code !== b.code) return a.code.localeCompare(b.code);
    if (a.subject !== b.subject) return a.subject.localeCompare(b.subject);
    const fa = a.field ?? '';
    const fb = b.field ?? '';
    if (fa !== fb) return fa.localeCompare(fb);
    return a.message.localeCompare(b.message);
  });
}

export class MotionCompileError extends Error {
  constructor(message, { errors = [], warnings = [], legacyMigrationDiagnostics = [] } = {}) {
    super(message);
    this.name = 'MotionCompileError';
    this.errors = sortDiagnostics(errors);
    this.warnings = sortDiagnostics(warnings);
    this.legacyMigrationDiagnostics = sortDiagnostics(legacyMigrationDiagnostics);
    this.diagnostics = sortDiagnostics([
      ...this.errors,
      ...this.warnings,
      ...this.legacyMigrationDiagnostics,
    ]);
  }
}

function isUnitVec3(v) {
  if (!Array.isArray(v) || v.length !== 3) return false;
  if (!v.every((c) => typeof c === 'number' && Number.isFinite(c))) return false;
  const norm = Math.hypot(v[0], v[1], v[2]);
  return Math.abs(norm - 1.0) <= UNIT_VEC_TOLERANCE;
}

export function validateRigTopologiesContract(doc, legacyArchetypesDoc = null, legacyCladesDoc = null) {
  const errors = [];
  const warnings = [];
  const migrationDiagnostics = [];
  const src = 'data/motion_library/v2/rig_topologies.json';
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  if (!doc || typeof doc !== 'object') {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'rig_topologies',
      message: 'rig_topologies.json must be an object',
    }));
    return { errors, warnings, migrationDiagnostics };
  }

  if (doc.schemaVersion !== MOTION_V2_SCHEMA_VERSION) {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'rig_topologies',
      field: 'schemaVersion',
      message: `expected schemaVersion ${MOTION_V2_SCHEMA_VERSION}, got ${doc.schemaVersion}`,
    }));
  }

  const expectedUnits = {
    distance: 'meter',
    angle: 'radian',
    rotationRepresentation: 'local_quaternion_xyzw',
    eulerFallbackOrder: 'XYZ',
    time: 'ms',
    phase: 'normalized_0_1',
  };
  for (const [k, expected] of Object.entries(expectedUnits)) {
    const actual = doc.units?.[k];
    if (actual !== expected) {
      errors.push(createMotionDiagnostic({
        code: C.UNIT_MISMATCH,
        source: src,
        subject: 'rig_topologies',
        field: `units.${k}`,
        message: `expected units.${k}='${expected}', got '${actual}'`,
        details: { expected, actual: actual ?? null },
      }));
    }
  }

  const cs = doc.coordinateSystem ?? {};
  const expectedCoords = {
    handedness: 'right_handed',
    upAxis: '+Y',
    forwardAxis: '+Z',
    lateralRightAxis: '+X',
    lateralLeftAxis: '-X',
  };
  for (const [k, expected] of Object.entries(expectedCoords)) {
    if (cs[k] !== expected) {
      errors.push(createMotionDiagnostic({
        code: C.COORDINATE_SYSTEM_MISMATCH,
        source: src,
        subject: 'rig_topologies',
        field: `coordinateSystem.${k}`,
        message: `expected coordinateSystem.${k}='${expected}', got '${cs[k]}'`,
      }));
    }
  }
  if (typeof cs.groundPlaneY !== 'number' || !Number.isFinite(cs.groundPlaneY) || Math.abs(cs.groundPlaneY) > 1e-6) {
    errors.push(createMotionDiagnostic({
      code: C.COORDINATE_SYSTEM_MISMATCH,
      source: src,
      subject: 'rig_topologies',
      field: 'coordinateSystem.groundPlaneY',
      message: `expected groundPlaneY=0.0, got ${cs.groundPlaneY}`,
    }));
  }
  if (cs.bendSignLaw?.lateralMirrorSignL !== -1) {
    errors.push(createMotionDiagnostic({
      code: C.COORDINATE_SYSTEM_MISMATCH,
      source: src,
      subject: 'rig_topologies',
      field: 'coordinateSystem.bendSignLaw.lateralMirrorSignL',
      message: `expected lateralMirrorSignL=-1, got ${cs.bendSignLaw?.lateralMirrorSignL}`,
    }));
  }

  const seenTopos = new Set();
  for (const topo of doc.topologies ?? []) {
    if (!topo?.id || typeof topo.id !== 'string') {
      errors.push(createMotionDiagnostic({
        code: C.MISSING_TOPOLOGY,
        source: src,
        subject: 'rig_topologies',
        message: 'topology entry missing string id',
      }));
      continue;
    }
    if (seenTopos.has(topo.id)) {
      errors.push(createMotionDiagnostic({
        code: C.DUPLICATE_IDENTIFIER,
        source: src,
        subject: `topology:${topo.id}`,
        message: `duplicate topology id '${topo.id}'`,
      }));
      continue;
    }
    seenTopos.add(topo.id);

    const reqSet = new Set();
    for (const bone of topo.requiredBones ?? []) {
      if (reqSet.has(bone)) {
        errors.push(createMotionDiagnostic({
          code: C.BONE_NAME_COLLISION,
          source: src,
          subject: `topology:${topo.id}`,
          field: 'requiredBones',
          message: `duplicate requiredBone '${bone}' on topology '${topo.id}'`,
        }));
      }
      reqSet.add(bone);
    }
    const optSet = new Set();
    for (const bone of topo.optionalBones ?? []) {
      if (optSet.has(bone) || reqSet.has(bone)) {
        errors.push(createMotionDiagnostic({
          code: C.BONE_NAME_COLLISION,
          source: src,
          subject: `topology:${topo.id}`,
          field: 'optionalBones',
          message: `bone '${bone}' duplicated or overlaps requiredBones on topology '${topo.id}'`,
        }));
      }
      optSet.add(bone);
    }

    const capSet = new Set(topo.capabilities ?? []);
    for (const forbidden of topo.forbiddenCapabilities ?? []) {
      if (capSet.has(forbidden)) {
        errors.push(createMotionDiagnostic({
          code: C.CONFLICTING_CAPABILITY,
          source: src,
          subject: `topology:${topo.id}`,
          field: 'forbiddenCapabilities',
          message: `capability '${forbidden}' is both allowed and forbidden on topology '${topo.id}'`,
        }));
      }
    }

    const seenLimbs = new Set();
    for (const limb of topo.limbs ?? []) {
      if (seenLimbs.has(limb.id)) {
        errors.push(createMotionDiagnostic({
          code: C.DUPLICATE_IDENTIFIER,
          source: src,
          subject: `topology:${topo.id}`,
          field: `limbs.${limb.id}`,
          message: `duplicate limb '${limb.id}' on topology '${topo.id}'`,
        }));
      }
      seenLimbs.add(limb.id);

      if (![-1, 0, 1].includes(limb.bendSign)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_BEND_SIGN,
          source: src,
          subject: `topology:${topo.id}`,
          field: `limbs.${limb.id}.bendSign`,
          message: `invalid bendSign ${limb.bendSign} on ${topo.id}.${limb.id}`,
        }));
      }
      if (!isUnitVec3(limb.poleLocal) || !isUnitVec3(limb.flexionAxis)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_LIMB_AXIS,
          source: src,
          subject: `topology:${topo.id}`,
          field: `limbs.${limb.id}`,
          message: `poleLocal and flexionAxis must be unit 3-vectors on ${topo.id}.${limb.id}`,
        }));
      }
      const range = limb.flexionRangeRad;
      if (
        !Array.isArray(range) ||
        range.length !== 2 ||
        !Number.isFinite(range[0]) ||
        !Number.isFinite(range[1]) ||
        range[0] > range[1]
      ) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_FLEXION_RANGE,
          source: src,
          subject: `topology:${topo.id}`,
          field: `limbs.${limb.id}.flexionRangeRad`,
          message: `invalid flexionRangeRad on ${topo.id}.${limb.id}`,
        }));
      } else {
        if (limb.bendSign === 1 && (range[0] < -0.05 || range[1] <= 0)) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_BEND_SIGN,
            source: src,
            subject: `topology:${topo.id}`,
            field: `limbs.${limb.id}.bendSign`,
            message: `bendSign=+1 disagrees with flexionRangeRad [${range[0]}, ${range[1]}] on ${topo.id}.${limb.id}`,
          }));
        }
        if (limb.bendSign === -1 && (range[1] > 0.25 || range[0] >= 0)) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_BEND_SIGN,
            source: src,
            subject: `topology:${topo.id}`,
            field: `limbs.${limb.id}.bendSign`,
            message: `bendSign=-1 disagrees with flexionRangeRad [${range[0]}, ${range[1]}] on ${topo.id}.${limb.id}`,
          }));
        }
      }

      if (['avian_leg', 'hindleg', 'arm'].includes(limb.role) && limb.bendSign !== -1) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_BEND_SIGN,
          source: src,
          subject: `topology:${topo.id}`,
          field: `limbs.${limb.id}.bendSign`,
          message: `role '${limb.role}' must have bendSign=-1, got ${limb.bendSign}`,
        }));
      }
      if (['humanoid_leg', 'foreleg'].includes(limb.role) && limb.bendSign !== 1) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_BEND_SIGN,
          source: src,
          subject: `topology:${topo.id}`,
          field: `limbs.${limb.id}.bendSign`,
          message: `role '${limb.role}' must have bendSign=+1, got ${limb.bendSign}`,
        }));
      }
    }
  }

  for (const required of MOTION_V2_EXPECTED_TOPOLOGIES) {
    if (!seenTopos.has(required)) {
      errors.push(createMotionDiagnostic({
        code: C.MISSING_TOPOLOGY,
        source: src,
        subject: 'rig_topologies',
        field: 'topologies',
        message: `missing canonical topology '${required}'`,
      }));
    }
  }

  for (const rustClade of MOTION_V2_EXPECTED_RUST_CLADES_17) {
    const mapped = doc.rustCladeToTopology?.[rustClade];
    if (!mapped || !seenTopos.has(mapped)) {
      errors.push(createMotionDiagnostic({
        code: C.UNKNOWN_TOPOLOGY,
        source: src,
        subject: `rustClade:${rustClade}`,
        field: 'rustCladeToTopology',
        message: `Rust clade '${rustClade}' maps to missing/unknown topology '${mapped}'`,
      }));
    }
  }

  if (legacyArchetypesDoc?.archetypes) {
    for (const arch of legacyArchetypesDoc.archetypes) {
      const mapped = doc.legacyArchetypeToTopologies?.[arch.id];
      if (!Array.isArray(mapped) || mapped.length === 0 || mapped.some((t) => !seenTopos.has(t))) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_TOPOLOGY,
          source: src,
          subject: `legacyArchetype:${arch.id}`,
          field: 'legacyArchetypeToTopologies',
          message: `legacy archetype '${arch.id}' does not map cleanly to canonical topologies`,
        }));
      }
      if (
        arch.id === 'ungulate_quadruped' &&
        arch.bendSignByPair &&
        (arch.bendSignByPair.fore !== 1 || arch.bendSignByPair.hind !== -1)
      ) {
        migrationDiagnostics.push(createMotionDiagnostic({
          code: C.LEGACY_BENDSIGN_CONTRADICTION,
          severity: 'migration',
          source: 'data/motion_library/archetypes_10.json',
          subject: `legacyArchetype:${arch.id}`,
          field: 'bendSignByPair',
          message: `legacy ungulate_quadruped bendSignByPair {fore:${arch.bendSignByPair.fore}, hind:${arch.bendSignByPair.hind}} is superseded by v2 authoritative {fore:+1, hind:-1}`,
          details: {
            legacyBendSignByPair: arch.bendSignByPair,
            authoritativeBendSignByPair: { fore: 1, hind: -1 },
          },
        }));
      }
    }
  }

  if (legacyCladesDoc?.clades) {
    for (const clade of legacyCladesDoc.clades) {
      const mapped = doc.legacyCladeToTopology?.[clade.id];
      if (!mapped || !seenTopos.has(mapped)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_TOPOLOGY,
          source: src,
          subject: `legacyClade:${clade.id}`,
          field: 'legacyCladeToTopology',
          message: `legacy clade '${clade.id}' maps to missing/unknown topology '${mapped}'`,
        }));
      }
    }
  }

  for (const [species, topoId] of Object.entries(doc.speciesTopologyOverrides ?? {})) {
    if (!seenTopos.has(topoId)) {
      errors.push(createMotionDiagnostic({
        code: C.UNKNOWN_TOPOLOGY,
        source: src,
        subject: `species:${species}`,
        field: 'speciesTopologyOverrides',
        message: `species override '${species}' maps to unknown topology '${topoId}'`,
      }));
    }
  }

  return { errors, warnings, migrationDiagnostics };
}

export function validateJointAliasesContract(doc, topologiesDoc = null, romDoc = null) {
  const errors = [];
  const warnings = [];
  const src = 'data/motion_library/v2/joint_aliases.json';
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  const canonicalByName = new Map();
  const globalAliasExact = new Map();
  const globalAliasLower = new Map();

  if (!doc || typeof doc !== 'object') {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'joint_aliases',
      message: 'joint_aliases.json must be an object',
    }));
    return { errors, warnings, index: null };
  }

  if (doc.schemaVersion !== MOTION_V2_SCHEMA_VERSION) {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'joint_aliases',
      field: 'schemaVersion',
      message: `expected schemaVersion ${MOTION_V2_SCHEMA_VERSION}, got ${doc.schemaVersion}`,
    }));
  }

  if (!Array.isArray(doc.humanoidCanonicalBones20) || doc.humanoidCanonicalBones20.length !== 20) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_ACTIVITY_RULE,
      source: src,
      subject: 'joint_aliases',
      field: 'humanoidCanonicalBones20',
      message: `expected 20 canonical humanoid bones, got ${doc.humanoidCanonicalBones20?.length ?? 0}`,
    }));
  }
  if (!Array.isArray(doc.humanoidFacialBones5) || doc.humanoidFacialBones5.length !== 5) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_ACTIVITY_RULE,
      source: src,
      subject: 'joint_aliases',
      field: 'humanoidFacialBones5',
      message: `expected 5 canonical facial bones, got ${doc.humanoidFacialBones5?.length ?? 0}`,
    }));
  }
  if (!Array.isArray(doc.humanoidStandardSockets9) || doc.humanoidStandardSockets9.length !== 9) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_ACTIVITY_RULE,
      source: src,
      subject: 'joint_aliases',
      field: 'humanoidStandardSockets9',
      message: `expected 9 standard humanoid sockets, got ${doc.humanoidStandardSockets9?.length ?? 0}`,
    }));
  }

  const romJoints = romDoc?.joints ?? null;
  for (const joint of doc.canonicalJoints ?? []) {
    const name = String(joint?.canonicalName ?? '').trim();
    if (!name) {
      errors.push(createMotionDiagnostic({
        code: C.UNKNOWN_JOINT,
        source: src,
        subject: 'joint_aliases',
        field: 'canonicalJoints',
        message: 'canonical joint entry missing canonicalName',
      }));
      continue;
    }
    if (canonicalByName.has(name)) {
      errors.push(createMotionDiagnostic({
        code: C.BONE_NAME_COLLISION,
        source: src,
        subject: `joint:${name}`,
        field: 'canonicalName',
        message: `duplicate canonical joint name '${name}'`,
      }));
      continue;
    }
    canonicalByName.set(name, joint);

    if (romJoints && !Object.hasOwn(romJoints, joint.romKey)) {
      errors.push(createMotionDiagnostic({
        code: C.UNKNOWN_JOINT,
        source: src,
        subject: `joint:${name}`,
        field: 'romKey',
        message: `canonical joint '${name}' references unknown romKey '${joint.romKey}'`,
      }));
    }

    const aliasCandidates = [name, ...(Array.isArray(joint.aliases) ? joint.aliases : [])];
    for (const rawAlias of aliasCandidates) {
      const alias = String(rawAlias ?? '').trim();
      if (!alias) continue;
      const lower = alias.toLowerCase();
      if (globalAliasLower.has(lower) && globalAliasLower.get(lower) !== name) {
        errors.push(createMotionDiagnostic({
          code: C.BONE_NAME_COLLISION,
          source: src,
          subject: `alias:${alias}`,
          field: 'aliases',
          message: `alias '${alias}' collides between canonical joints '${globalAliasLower.get(lower)}' and '${name}'`,
          details: { alias, firstJoint: globalAliasLower.get(lower), secondJoint: name },
        }));
      } else {
        globalAliasExact.set(alias, name);
        globalAliasLower.set(lower, name);
      }
    }
  }

  // Verify reciprocal bilateral mirror partners
  for (const joint of canonicalByName.values()) {
    if (joint.mirrorPartner !== null && joint.mirrorPartner !== undefined) {
      const partner = canonicalByName.get(joint.mirrorPartner);
      if (!partner || joint.mirrorPartner === joint.canonicalName || partner.mirrorPartner !== joint.canonicalName) {
        errors.push(createMotionDiagnostic({
          code: C.MIRROR_PARTNER_MISMATCH,
          source: src,
          subject: `joint:${joint.canonicalName}`,
          field: 'mirrorPartner',
          message: `joint '${joint.canonicalName}' has non-reciprocal or missing mirrorPartner '${joint.mirrorPartner}'`,
        }));
      }
    }
  }

  // Verify humanoid 20+5 bones and topology requiredBones exist in canonicalJoints
  for (const b of [...(doc.humanoidCanonicalBones20 ?? []), ...(doc.humanoidFacialBones5 ?? [])]) {
    if (!canonicalByName.has(b)) {
      errors.push(createMotionDiagnostic({
        code: C.UNKNOWN_JOINT,
        source: src,
        subject: `joint:${b}`,
        message: `humanoid canonical/facial bone '${b}' missing from canonicalJoints`,
      }));
    }
  }
  for (const topo of topologiesDoc?.topologies ?? []) {
    for (const reqBone of topo.requiredBones ?? []) {
      if (!canonicalByName.has(reqBone)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_JOINT,
          source: src,
          subject: `topology:${topo.id}`,
          field: 'requiredBones',
          message: `topology '${topo.id}' requiredBone '${reqBone}' missing from joint_aliases.json`,
        }));
      }
    }
  }

  const forbiddenCollapses = Array.isArray(doc.forbiddenCollapses) ? doc.forbiddenCollapses : [];
  function checkForbiddenCollapse(alias, target, topology) {
    const aliasLower = String(alias ?? '').trim().toLowerCase();
    const targetLower = String(target ?? '').trim().toLowerCase();
    for (const rule of forbiddenCollapses) {
      if (topology && Array.isArray(rule.appliesToTopologies) && !rule.appliesToTopologies.includes(topology)) {
        continue;
      }
      const srcHit = (rule.sourceAliases ?? []).some((s) => String(s).toLowerCase() === aliasLower);
      const dstHit = (rule.forbiddenTargets ?? []).some((t) => String(t).toLowerCase() === targetLower);
      if (srcHit && dstHit) {
        return rule;
      }
    }
    return null;
  }

  const validTopoIds = new Set((topologiesDoc?.topologies ?? []).map((t) => t.id));
  for (const [topoId, map] of Object.entries(doc.topologyScopedAliases ?? {})) {
    if (validTopoIds.size > 0 && !validTopoIds.has(topoId)) {
      errors.push(createMotionDiagnostic({
        code: C.UNKNOWN_TOPOLOGY,
        source: src,
        subject: `topologyScopedAliases:${topoId}`,
        message: `topologyScopedAliases references unknown topology '${topoId}'`,
      }));
    }
    const seenLowerScoped = new Map();
    for (const [alias, target] of Object.entries(map ?? {})) {
      const lower = alias.toLowerCase();
      if (seenLowerScoped.has(lower) && seenLowerScoped.get(lower) !== target) {
        errors.push(createMotionDiagnostic({
          code: C.BONE_NAME_COLLISION,
          source: src,
          subject: `topologyScopedAliases:${topoId}`,
          field: alias,
          message: `case-insensitive scoped alias collision for '${alias}' on '${topoId}'`,
        }));
      }
      seenLowerScoped.set(lower, target);

      if (!canonicalByName.has(target)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_JOINT,
          source: src,
          subject: `topologyScopedAliases:${topoId}`,
          field: alias,
          message: `scoped alias '${alias}' -> '${target}' targets unknown canonical joint`,
        }));
      }
      const violated = checkForbiddenCollapse(alias, target, topoId);
      if (violated) {
        errors.push(createMotionDiagnostic({
          code: C.FORBIDDEN_ALIAS_COLLAPSE,
          source: src,
          subject: `topologyScopedAliases:${topoId}`,
          field: alias,
          message: `forbidden collapse '${alias}' -> '${target}' on topology '${topoId}': ${violated.reason}`,
          details: { ruleId: violated.id, alias, target, topology: topoId },
        }));
      }
    }
  }

  // Disallowed anchor aliases (e.g. saddle -> seat)
  const anchorAliases = doc.anchorAliases ?? {};
  for (const rule of doc.disallowedAnchorAliases ?? []) {
    const mapped = anchorAliases[rule.alias];
    if (mapped && String(mapped).toLowerCase() === String(rule.forbiddenTarget).toLowerCase()) {
      errors.push(createMotionDiagnostic({
        code: C.DISALLOWED_ANCHOR_ALIAS,
        source: src,
        subject: `anchorAlias:${rule.alias}`,
        field: 'anchorAliases',
        message: `disallowed anchor alias '${rule.alias}' -> '${mapped}': ${rule.reason}`,
        details: { alias: rule.alias, target: mapped },
      }));
    }
  }

  function resolveGlobal(rawName) {
    const trimmed = String(rawName ?? '').trim();
    if (!trimmed) return null;
    if (canonicalByName.has(trimmed)) return trimmed;
    if (globalAliasExact.has(trimmed)) return globalAliasExact.get(trimmed);
    const lower = trimmed.toLowerCase();
    if (globalAliasLower.has(lower)) return globalAliasLower.get(lower);
    return null;
  }

  function resolveForTopology(rawName, topology) {
    const trimmed = String(rawName ?? '').trim();
    if (!trimmed) return null;
    const scoped = doc.topologyScopedAliases?.[topology];
    if (scoped && Object.hasOwn(scoped, trimmed)) {
      return scoped[trimmed];
    }
    const globalHit = resolveGlobal(trimmed);
    if (globalHit && scoped && Object.hasOwn(scoped, globalHit)) {
      return scoped[globalHit];
    }
    return globalHit;
  }

  return {
    errors,
    warnings,
    index: {
      canonicalByName,
      globalAliasExact,
      globalAliasLower,
      topologyScopedAliases: doc.topologyScopedAliases ?? {},
      forbiddenCollapses,
      disallowedAnchorAliases: doc.disallowedAnchorAliases ?? [],
      resolveGlobal,
      resolveForTopology,
      checkForbiddenCollapse,
    },
  };
}

export function validateLayerMasksContract(doc, jointIndex = null) {
  const errors = [];
  const warnings = [];
  const src = 'data/motion_library/v2/layer_masks.json';
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  if (!doc || typeof doc !== 'object') {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'layer_masks',
      message: 'layer_masks.json must be an object',
    }));
    return { errors, warnings };
  }

  if (doc.schemaVersion !== MOTION_V2_SCHEMA_VERSION) {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'layer_masks',
      field: 'schemaVersion',
      message: `expected schemaVersion ${MOTION_V2_SCHEMA_VERSION}, got ${doc.schemaVersion}`,
    }));
  }

  if (doc.forbidPostConstraintBoneMutation !== true || doc.rejectSamePriorityReplaceOverlap !== true) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_COMMIT_ORDER,
      source: src,
      subject: 'layer_masks',
      message: 'forbidPostConstraintBoneMutation and rejectSamePriorityReplaceOverlap must both be true',
    }));
  }

  const stages = Array.isArray(doc.poseCommitOrder) ? doc.poseCommitOrder : [];
  if (stages.length !== MOTION_V2_EXPECTED_COMMIT_STAGES.length) {
    errors.push(createMotionDiagnostic({
      code: C.INVALID_COMMIT_ORDER,
      source: src,
      subject: 'layer_masks',
      field: 'poseCommitOrder',
      message: `expected ${MOTION_V2_EXPECTED_COMMIT_STAGES.length} commit stages, got ${stages.length}`,
    }));
  }
  const stageById = new Map();
  stages.forEach((stage, idx) => {
    const expectedId = MOTION_V2_EXPECTED_COMMIT_STAGES[idx];
    const expectedOrder = idx + 1;
    const expectedAfter = expectedOrder > 6;
    if (
      stage.stageId !== expectedId ||
      stage.order !== expectedOrder ||
      stage.afterConstraintSolver !== expectedAfter
    ) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_COMMIT_ORDER,
        source: src,
        subject: `commitStage:${stage.stageId ?? idx}`,
        field: 'poseCommitOrder',
        message: `stage slot ${idx} expected '${expectedId}' (order=${expectedOrder}, after=${expectedAfter}), got '${stage.stageId}' (order=${stage.order}, after=${stage.afterConstraintSolver})`,
      }));
    }
    stageById.set(stage.stageId, stage);
  });

  const layers = Array.isArray(doc.layers) ? doc.layers : [];
  const layerById = new Map();
  for (const layer of layers) {
    if (!layer?.id || typeof layer.id !== 'string') {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_COMMIT_ORDER,
        source: src,
        subject: 'layer_masks',
        message: 'layer entry missing string id',
      }));
      continue;
    }
    if (layerById.has(layer.id)) {
      errors.push(createMotionDiagnostic({
        code: C.DUPLICATE_IDENTIFIER,
        source: src,
        subject: `layer:${layer.id}`,
        message: `duplicate layer id '${layer.id}'`,
      }));
      continue;
    }
    layerById.set(layer.id, layer);

    const stage = stageById.get(layer.commitStage);
    if (!stage) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_COMMIT_ORDER,
        source: src,
        subject: `layer:${layer.id}`,
        field: 'commitStage',
        message: `layer '${layer.id}' references unknown commitStage '${layer.commitStage}'`,
      }));
    } else if (layer.afterConstraintWriteForbidden && stage.afterConstraintSolver) {
      errors.push(createMotionDiagnostic({
        code: C.POST_CONSTRAINT_WRITE_VIOLATION,
        source: src,
        subject: `layer:${layer.id}`,
        field: 'commitStage',
        message: `layer '${layer.id}' violates post-constraint write lock at stage '${stage.stageId}'`,
      }));
    }

    if (!['replace', 'additive', 'constraint'].includes(layer.blendMode)) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_COMMIT_ORDER,
        source: src,
        subject: `layer:${layer.id}`,
        field: 'blendMode',
        message: `layer '${layer.id}' has invalid blendMode '${layer.blendMode}'`,
      }));
    }

    const excluded = new Set(layer.excludedBones ?? []);
    for (const [bone, weight] of Object.entries(layer.boneWeights ?? {})) {
      if (typeof weight !== 'number' || !Number.isFinite(weight) || weight < 0 || weight > 1) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_LAYER_WEIGHT,
          source: src,
          subject: `layer:${layer.id}`,
          field: `boneWeights.${bone}`,
          message: `layer '${layer.id}' bone '${bone}' weight ${weight} must be finite in [0, 1]`,
        }));
      }
      if (excluded.has(bone)) {
        errors.push(createMotionDiagnostic({
          code: C.CONFLICTING_LAYER_BONE,
          source: src,
          subject: `layer:${layer.id}`,
          field: `boneWeights.${bone}`,
          message: `bone '${bone}' appears in both boneWeights and excludedBones of layer '${layer.id}'`,
        }));
      }
      if (jointIndex && !jointIndex.canonicalByName.has(bone)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_JOINT,
          source: src,
          subject: `layer:${layer.id}`,
          field: `boneWeights.${bone}`,
          message: `layer '${layer.id}' references unknown canonical bone '${bone}'`,
        }));
      }
    }
  }

  for (const coreId of MOTION_V2_REQUIRED_CORE_LAYERS) {
    if (!layerById.has(coreId)) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_COMMIT_ORDER,
        source: src,
        subject: `layer:${coreId}`,
        message: `missing required core layer '${coreId}'`,
      }));
    }
  }

  for (const stage of stages) {
    for (const layerId of stage.layerIds ?? []) {
      if (!layerById.has(layerId)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_COMMIT_ORDER,
          source: src,
          subject: `commitStage:${stage.stageId}`,
          field: 'layerIds',
          message: `commitStage '${stage.stageId}' references unknown layer '${layerId}'`,
        }));
      }
    }
  }

  // Same-priority replace overlap guard
  for (let i = 0; i < layers.length; i += 1) {
    for (let j = i + 1; j < layers.length; j += 1) {
      const a = layers[i];
      const b = layers[j];
      if (a.priority === b.priority && a.blendMode === 'replace' && b.blendMode === 'replace') {
        const overlap = Object.keys(a.boneWeights ?? {}).filter((k) =>
          Object.hasOwn(b.boneWeights ?? {}, k)
        );
        const mutuallyExclusive =
          (a.mutuallyExclusiveWith ?? []).includes(b.id) &&
          (b.mutuallyExclusiveWith ?? []).includes(a.id);
        if (overlap.length > 0 && !mutuallyExclusive) {
          errors.push(createMotionDiagnostic({
            code: C.LAYER_PRIORITY_CONFLICT,
            source: src,
            subject: `layers:${a.id}+${b.id}`,
            field: 'priority',
            message: `unguarded priority ${a.priority} replace conflict between '${a.id}' and '${b.id}' on bones [${overlap.join(', ')}]`,
            details: { layerA: a.id, layerB: b.id, priority: a.priority, overlappingBones: overlap.sort() },
          }));
        }
      }
    }
  }

  // Facial layer must stay disjoint from solved IK limb/pelvis bones
  const ikLayer = layerById.get('ik_contact_constraint');
  const faceLayer = layerById.get('face_eye_expression');
  if (ikLayer && faceLayer) {
    const overlap = Object.keys(faceLayer.boneWeights ?? {}).filter((b) =>
      Object.hasOwn(ikLayer.boneWeights ?? {}, b)
    );
    if (overlap.length > 0) {
      errors.push(createMotionDiagnostic({
        code: C.POST_CONSTRAINT_WRITE_VIOLATION,
        source: src,
        subject: 'layer:face_eye_expression',
        field: 'boneWeights',
        message: `face_eye_expression overlaps IK bones [${overlap.join(', ')}]`,
      }));
    }
  }

  return { errors, warnings };
}

export function validateActivityMappingContract(doc, topologiesDoc, layersDoc, jointIndex) {
  const errors = [];
  const warnings = [];
  const src = 'data/motion_library/v2/activity_mapping.json';
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  if (!doc || typeof doc !== 'object') {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'activity_mapping',
      message: 'activity_mapping.json must be an object',
    }));
    return { errors, warnings };
  }

  if (doc.schemaVersion !== MOTION_V2_SCHEMA_VERSION) {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'activity_mapping',
      field: 'schemaVersion',
      message: `expected schemaVersion ${MOTION_V2_SCHEMA_VERSION}, got ${doc.schemaVersion}`,
    }));
  }

  if (doc.forbidDisplayNameRouting !== true) {
    errors.push(createMotionDiagnostic({
      code: C.DISPLAY_NAME_ROUTING_FORBIDDEN,
      source: src,
      subject: 'activity_mapping',
      field: 'forbidDisplayNameRouting',
      message: 'forbidDisplayNameRouting must be true',
    }));
  }

  const validTopos = new Set((topologiesDoc?.topologies ?? []).map((t) => t.id));
  const validLayers = new Set((layersDoc?.layers ?? []).map((l) => l.id));
  const actById = new Map();

  for (const rule of doc.activities ?? []) {
    if (!rule?.activityId || typeof rule.activityId !== 'string') {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_ACTIVITY_RULE,
        source: src,
        subject: 'activity_mapping',
        message: 'activity entry missing string activityId',
      }));
      continue;
    }
    if (actById.has(rule.activityId)) {
      errors.push(createMotionDiagnostic({
        code: C.DUPLICATE_IDENTIFIER,
        source: src,
        subject: `activity:${rule.activityId}`,
        message: `duplicate activityId '${rule.activityId}'`,
      }));
      continue;
    }
    actById.set(rule.activityId, rule);

    if (!Array.isArray(rule.allowedTopologies) || rule.allowedTopologies.length === 0) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_ACTIVITY_RULE,
        source: src,
        subject: `activity:${rule.activityId}`,
        field: 'allowedTopologies',
        message: `activity '${rule.activityId}' must allow at least one topology`,
      }));
    }
    const allowedSet = new Set(rule.allowedTopologies ?? []);
    for (const topo of rule.allowedTopologies ?? []) {
      if (!validTopos.has(topo)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_TOPOLOGY,
          source: src,
          subject: `activity:${rule.activityId}`,
          field: 'allowedTopologies',
          message: `activity '${rule.activityId}' references unknown topology '${topo}'`,
        }));
      }
    }
    for (const forbid of rule.forbiddenTopologies ?? []) {
      if (!validTopos.has(forbid)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_TOPOLOGY,
          source: src,
          subject: `activity:${rule.activityId}`,
          field: 'forbiddenTopologies',
          message: `activity '${rule.activityId}' forbids unknown topology '${forbid}'`,
        }));
      } else if (allowedSet.has(forbid)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_ACTIVITY_RULE,
          source: src,
          subject: `activity:${rule.activityId}`,
          field: 'forbiddenTopologies',
          message: `activity '${rule.activityId}' both allows and forbids topology '${forbid}'`,
        }));
      }
    }

    if (!validLayers.has(rule.layerId)) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_ACTIVITY_RULE,
        source: src,
        subject: `activity:${rule.activityId}`,
        field: 'layerId',
        message: `activity '${rule.activityId}' references unknown layer '${rule.layerId}'`,
      }));
    }
    for (const sup of rule.suppressedLayers ?? []) {
      if (!validLayers.has(sup)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_ACTIVITY_RULE,
          source: src,
          subject: `activity:${rule.activityId}`,
          field: 'suppressedLayers',
          message: `activity '${rule.activityId}' suppresses unknown layer '${sup}'`,
        }));
      }
    }
    for (const bone of rule.requiredBones ?? []) {
      if (jointIndex && !jointIndex.canonicalByName.has(bone)) {
        errors.push(createMotionDiagnostic({
          code: C.UNKNOWN_JOINT,
          source: src,
          subject: `activity:${rule.activityId}`,
          field: 'requiredBones',
          message: `activity '${rule.activityId}' requires unknown canonical bone '${bone}'`,
        }));
      }
    }
    if (rule.dutyFactorRange !== null && rule.dutyFactorRange !== undefined) {
      const [lo, hi] = rule.dutyFactorRange;
      if (!Number.isFinite(lo) || !Number.isFinite(hi) || lo <= 0 || hi > 1 || lo > hi) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_ACTIVITY_RULE,
          source: src,
          subject: `activity:${rule.activityId}`,
          field: 'dutyFactorRange',
          message: `activity '${rule.activityId}' has invalid dutyFactorRange [${lo}, ${hi}]`,
        }));
      }
    }
    if (rule.category === 'death' && !(rule.suppressedLayers ?? []).includes('additive_breath_recoil')) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_ACTIVITY_RULE,
        source: src,
        subject: `activity:${rule.activityId}`,
        field: 'suppressedLayers',
        message: `death activity '${rule.activityId}' must suppress additive_breath_recoil`,
      }));
    }
  }

  // Fallback integrity & cycle detection
  for (const rule of actById.values()) {
    if (rule.approvedFallback !== null && rule.approvedFallback !== undefined) {
      if (rule.approvedFallback === rule.activityId || !actById.has(rule.approvedFallback)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_ACTIVITY_RULE,
          source: src,
          subject: `activity:${rule.activityId}`,
          field: 'approvedFallback',
          message: `activity '${rule.activityId}' has invalid approvedFallback '${rule.approvedFallback}'`,
        }));
        continue;
      }
      const visited = new Set([rule.activityId]);
      let cur = rule.approvedFallback;
      while (cur) {
        if (visited.has(cur)) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_ACTIVITY_RULE,
            source: src,
            subject: `activity:${rule.activityId}`,
            field: 'approvedFallback',
            message: `activity fallback cycle detected starting at '${rule.activityId}' through '${cur}'`,
          }));
          break;
        }
        visited.add(cur);
        cur = actById.get(cur)?.approvedFallback ?? null;
      }
    }
  }

  for (const route of doc.legacyActivityRoutes ?? []) {
    for (const [topoId, targetId] of Object.entries(route.byTopology ?? {})) {
      const target = actById.get(targetId);
      if (!target) {
        errors.push(createMotionDiagnostic({
          code: C.UNREACHABLE_TEMPLATE,
          source: src,
          subject: `legacyRoute:${route.legacyName}`,
          field: `byTopology.${topoId}`,
          message: `legacy route '${route.legacyName}' maps '${topoId}' to unknown activity '${targetId}'`,
        }));
      } else if (!target.allowedTopologies.includes(topoId)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_ACTIVITY_RULE,
          source: src,
          subject: `legacyRoute:${route.legacyName}`,
          field: `byTopology.${topoId}`,
          message: `legacy route '${route.legacyName}' maps '${topoId}' to '${targetId}', which forbids/disallows '${topoId}'`,
        }));
      }
    }
  }

  for (const topo of topologiesDoc?.topologies ?? []) {
    for (const field of ['defaultRestActivity', 'defaultGaitActivity']) {
      const actId = topo[field];
      const rule = actById.get(actId);
      if (!rule || !rule.allowedTopologies.includes(topo.id)) {
        errors.push(createMotionDiagnostic({
          code: C.INVALID_ACTIVITY_RULE,
          source: src,
          subject: `topology:${topo.id}`,
          field,
          message: `topology '${topo.id}' ${field}='${actId}' does not exist or does not allow '${topo.id}'`,
        }));
      }
    }
  }

  if (doc.speciesActionClips !== undefined) {
    if (!Array.isArray(doc.speciesActionClips)) {
      errors.push(createMotionDiagnostic({
        code: C.INVALID_ACTIVITY_RULE,
        source: src,
        subject: 'speciesActionClips',
        field: 'speciesActionClips',
        message: 'speciesActionClips must be an array when present',
      }));
    } else {
      const validGroups = new Set(['wild_species', 'botw_camp', 'expansion_species']);
      const seenClips = new Set();
      for (const clip of doc.speciesActionClips) {
        if (!clip?.clipId || typeof clip.clipId !== 'string') {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_ACTIVITY_RULE,
            source: src,
            subject: 'speciesActionClips',
            message: 'speciesActionClips entry missing string clipId',
          }));
          continue;
        }
        if (seenClips.has(clip.clipId)) {
          errors.push(createMotionDiagnostic({
            code: C.DUPLICATE_IDENTIFIER,
            source: src,
            subject: `speciesActionClip:${clip.clipId}`,
            message: `duplicate speciesActionClip clipId '${clip.clipId}'`,
          }));
          continue;
        }
        seenClips.add(clip.clipId);
        if (!validGroups.has(clip.group)) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_ACTIVITY_RULE,
            source: src,
            subject: `speciesActionClip:${clip.clipId}`,
            field: 'group',
            message: `speciesActionClip '${clip.clipId}' has invalid group '${clip.group}'`,
          }));
        }
        if (!Array.isArray(clip.allowedTopologies) || clip.allowedTopologies.length === 0) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_ACTIVITY_RULE,
            source: src,
            subject: `speciesActionClip:${clip.clipId}`,
            field: 'allowedTopologies',
            message: `speciesActionClip '${clip.clipId}' must allow at least one topology`,
          }));
        } else {
          for (const topo of clip.allowedTopologies) {
            if (!validTopos.has(topo)) {
              errors.push(createMotionDiagnostic({
                code: C.UNKNOWN_TOPOLOGY,
                source: src,
                subject: `speciesActionClip:${clip.clipId}`,
                field: 'allowedTopologies',
                message: `speciesActionClip '${clip.clipId}' references unknown topology '${topo}'`,
              }));
            }
          }
        }
        if (!validLayers.has(clip.layerId)) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_ACTIVITY_RULE,
            source: src,
            subject: `speciesActionClip:${clip.clipId}`,
            field: 'layerId',
            message: `speciesActionClip '${clip.clipId}' references unknown layer '${clip.layerId}'`,
          }));
        }
        if (typeof clip.durationMs !== 'number' || !Number.isFinite(clip.durationMs) || clip.durationMs < 200 || clip.durationMs > 10000) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_ACTIVITY_RULE,
            source: src,
            subject: `speciesActionClip:${clip.clipId}`,
            field: 'durationMs',
            message: `speciesActionClip '${clip.clipId}' has invalid durationMs ${clip.durationMs}`,
          }));
        }
        if (typeof clip.fallback !== 'string' || !clip.fallback.trim()) {
          errors.push(createMotionDiagnostic({
            code: C.INVALID_ACTIVITY_RULE,
            source: src,
            subject: `speciesActionClip:${clip.clipId}`,
            field: 'fallback',
            message: `speciesActionClip '${clip.clipId}' must specify a non-empty fallback`,
          }));
        }
      }
    }
  }

  return { errors, warnings };
}

function normalizeAngleToRad(value, angleUnit) {
  if (angleUnit === 'deg') return roundFixed(value * DEG_TO_RAD, 6);
  return roundFixed(value, 6);
}

function validateAndConvertRange(range, angleUnit, radRange, source, subject, field, errors) {
  const C = MOTION_V2_DIAGNOSTIC_CODES;
  if (
    !Array.isArray(range) ||
    range.length !== 2 ||
    typeof range[0] !== 'number' ||
    typeof range[1] !== 'number' ||
    !Number.isFinite(range[0]) ||
    !Number.isFinite(range[1]) ||
    range[0] > range[1]
  ) {
    errors.push(createMotionDiagnostic({
      code: C.ILLEGAL_ROM_OUT_OF_BOUNDS,
      source,
      subject,
      field,
      message: `invalid ROM range ${JSON.stringify(range)} (must be finite [min, max] with min <= max)`,
    }));
    return null;
  }

  const converted = [
    normalizeAngleToRad(range[0], angleUnit),
    normalizeAngleToRad(range[1], angleUnit),
  ];

  if (angleUnit === 'deg' && Array.isArray(radRange) && radRange.length === 2) {
    for (let i = 0; i < 2; i += 1) {
      if (
        typeof radRange[i] !== 'number' ||
        !Number.isFinite(radRange[i]) ||
        Math.abs(range[i] * DEG_TO_RAD - radRange[i]) > ROM_DEG_RAD_TOLERANCE
      ) {
        errors.push(createMotionDiagnostic({
          code: C.ROM_UNIT_INCONSISTENCY,
          source,
          subject,
          field: `${field}[${i}]`,
          message: `ROM deg/rad unit mismatch on ${subject}.${field}[${i}]: deg=${range[i]} expects ${roundFixed(range[i] * DEG_TO_RAD, 4)} rad, got ${radRange[i]}`,
          details: { deg: range[i], expectedRad: roundFixed(range[i] * DEG_TO_RAD, 4), actualRad: radRange[i] },
        }));
      }
    }
  }

  return converted;
}

function compileRomJointSpec(romKey, spec, angleUnit, source, subject, errors) {
  const C = MOTION_V2_DIAGNOSTIC_CODES;
  const radBlock = spec?.rad ?? {};
  const rx = spec?.rx
    ? validateAndConvertRange(spec.rx, angleUnit, radBlock.rx, source, subject, 'rx', errors)
    : null;
  const ry = spec?.ry
    ? validateAndConvertRange(spec.ry, angleUnit, radBlock.ry, source, subject, 'ry', errors)
    : null;
  const rz = spec?.rz
    ? validateAndConvertRange(spec.rz, angleUnit, radBlock.rz, source, subject, 'rz', errors)
    : null;
  const rzL = spec?.rz_L
    ? validateAndConvertRange(spec.rz_L, angleUnit, radBlock.rz_L, source, subject, 'rz_L', errors)
    : null;
  const rzR = spec?.rz_R
    ? validateAndConvertRange(spec.rz_R, angleUnit, radBlock.rz_R, source, subject, 'rz_R', errors)
    : null;
  const rzIdle = spec?.rz_idle
    ? validateAndConvertRange(spec.rz_idle, angleUnit, radBlock.rz_idle, source, subject, 'rz_idle', errors)
    : null;
  const rzFlight = spec?.rz_flight
    ? validateAndConvertRange(spec.rz_flight, angleUnit, radBlock.rz_flight, source, subject, 'rz_flight', errors)
    : null;

  let bendRad = null;
  if (typeof spec?.bend === 'number') {
    if (!Number.isFinite(spec.bend) || spec.bend < 0) {
      errors.push(createMotionDiagnostic({
        code: C.ILLEGAL_ROM_OUT_OF_BOUNDS,
        source,
        subject,
        field: 'bend',
        message: `invalid ROM bend limit ${spec.bend} on ${subject}`,
      }));
    } else {
      bendRad = normalizeAngleToRad(spec.bend, angleUnit);
      if (angleUnit === 'deg' && typeof radBlock.bend === 'number') {
        if (Math.abs(spec.bend * DEG_TO_RAD - radBlock.bend) > ROM_DEG_RAD_TOLERANCE) {
          errors.push(createMotionDiagnostic({
            code: C.ROM_UNIT_INCONSISTENCY,
            source,
            subject,
            field: 'bend',
            message: `ROM deg/rad mismatch on ${subject}.bend: deg=${spec.bend}, rad=${radBlock.bend}`,
          }));
        }
      }
    }
  }

  const lockAxis = romKey === 'wing_elbow' ? 'rz' : 'rx';
  const lockRange = lockAxis === 'rz' ? rz : rx;
  if (lockRange && spec?.unidirectionalLock === 'positive_only' && (lockRange[0] < -1e-6 || lockRange[1] <= 0)) {
    errors.push(createMotionDiagnostic({
      code: C.ILLEGAL_ROM_OUT_OF_BOUNDS,
      source,
      subject,
      field: lockAxis,
      message: `unidirectionalLock='positive_only' violated by ${lockAxis}=[${lockRange[0]}, ${lockRange[1]}] on ${subject}`,
    }));
  }
  const negUpperAllowance = romKey === 'wing_elbow' ? 0.25 : 1e-6;
  if (
    lockRange &&
    spec?.unidirectionalLock === 'negative_only' &&
    (lockRange[1] > negUpperAllowance || lockRange[0] >= 0)
  ) {
    errors.push(createMotionDiagnostic({
      code: C.ILLEGAL_ROM_OUT_OF_BOUNDS,
      source,
      subject,
      field: lockAxis,
      message: `unidirectionalLock='negative_only' violated by ${lockAxis}=[${lockRange[0]}, ${lockRange[1]}] on ${subject}`,
    }));
  }

  return {
    romKey,
    rx,
    ry,
    rz,
    rzL,
    rzR,
    rzIdle,
    rzFlight,
    bendRad,
    unidirectionalLock: spec?.unidirectionalLock ?? null,
    hyperextensionForbidden: Boolean(spec?.hyperextensionForbidden),
    backwardElbowBendForbidden: Boolean(spec?.backwardElbowBendForbidden),
    mirrorSignL: typeof spec?.mirrorSignL === 'number' ? spec.mirrorSignL : null,
  };
}

export function validateRomConstraintsContract(romDoc) {
  const errors = [];
  const warnings = [];
  const src = 'data/motion_library/rom_constraints.json';
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  if (!romDoc || typeof romDoc !== 'object') {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'rom_constraints',
      message: 'rom_constraints.json must be an object',
    }));
    return { errors, warnings, compiledRom: null };
  }

  if (romDoc.schemaVersion !== 1 && romDoc.schemaVersion !== MOTION_V2_SCHEMA_VERSION) {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      source: src,
      subject: 'rom_constraints',
      field: 'schemaVersion',
      message: `unsupported rom_constraints schemaVersion ${romDoc.schemaVersion}`,
    }));
  }

  const angleUnit = romDoc.units?.angle;
  if (!['deg', 'rad', 'radian'].includes(angleUnit)) {
    errors.push(createMotionDiagnostic({
      code: C.UNIT_MISMATCH,
      source: src,
      subject: 'rom_constraints',
      field: 'units.angle',
      message: `unsupported ROM angle unit '${angleUnit}' (expected 'deg' or 'rad'/'radian')`,
    }));
  }
  if (!['m', 'meter'].includes(romDoc.units?.distance)) {
    errors.push(createMotionDiagnostic({
      code: C.UNIT_MISMATCH,
      source: src,
      subject: 'rom_constraints',
      field: 'units.distance',
      message: `unsupported ROM distance unit '${romDoc.units?.distance}'`,
    }));
  }
  if (romDoc.eulerOrder && romDoc.eulerOrder !== 'XYZ') {
    errors.push(createMotionDiagnostic({
      code: C.UNIT_MISMATCH,
      source: src,
      subject: 'rom_constraints',
      field: 'eulerOrder',
      message: `expected eulerOrder='XYZ', got '${romDoc.eulerOrder}'`,
    }));
  }

  const joints = {};
  for (const romKey of Object.keys(romDoc.joints ?? {}).sort()) {
    joints[romKey] = compileRomJointSpec(
      romKey,
      romDoc.joints[romKey],
      angleUnit === 'deg' ? 'deg' : 'rad',
      src,
      `rom.joints.${romKey}`,
      errors
    );
  }

  const perLegacyArchetypeOverrides = {};
  for (const archId of Object.keys(romDoc.perArchetypeOverrides ?? {}).sort()) {
    const map = {};
    for (const romKey of Object.keys(romDoc.perArchetypeOverrides[archId] ?? {}).sort()) {
      map[romKey] = compileRomJointSpec(
        romKey,
        romDoc.perArchetypeOverrides[archId][romKey],
        angleUnit === 'deg' ? 'deg' : 'rad',
        src,
        `rom.perArchetypeOverrides.${archId}.${romKey}`,
        errors
      );
    }
    perLegacyArchetypeOverrides[archId] = map;
  }

  return {
    errors,
    warnings,
    compiledRom: {
      eulerOrder: 'XYZ',
      units: { angle: 'radian', distance: 'meter' },
      joints,
      perLegacyArchetypeOverrides,
      torsoKeepOutAvoidance: sortKeysDeep(romDoc.torsoKeepOutAvoidance ?? {}),
      enforcementRules: sortKeysDeep(romDoc.enforcementRules ?? {}),
    },
  };
}

/**
 * Verifies a compiled MotionProgramV2 payload's schema, units, and embedded SHA-256 digest.
 */
export function validateMotionProgramIntegrity(program) {
  const errors = [];
  const C = MOTION_V2_DIAGNOSTIC_CODES;

  if (!program || typeof program !== 'object') {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      subject: 'motion_program',
      message: 'motion program must be a JSON object',
    }));
    return { ok: false, errors, computedDigest: null, embeddedDigest: null };
  }

  if (program.schemaVersion !== MOTION_V2_SCHEMA_VERSION) {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      subject: 'motion_program',
      field: 'schemaVersion',
      message: `expected schemaVersion ${MOTION_V2_SCHEMA_VERSION}, got ${program.schemaVersion}`,
    }));
  }

  if (program.contractId !== MOTION_PROGRAM_CONTRACT_ID) {
    errors.push(createMotionDiagnostic({
      code: C.SCHEMA_VERSION_MISMATCH,
      subject: 'motion_program',
      field: 'contractId',
      message: `expected contractId '${MOTION_PROGRAM_CONTRACT_ID}', got '${program.contractId}'`,
    }));
  }

  if (program.units?.angle !== 'radian' || program.units?.distance !== 'meter' || program.units?.time !== 'ms') {
    errors.push(createMotionDiagnostic({
      code: C.UNIT_MISMATCH,
      subject: 'motion_program',
      field: 'units',
      message: 'motion program must declare canonical units {distance:"meter", angle:"radian", time:"ms"}',
    }));
  }

  const embeddedDigest = typeof program.programDigest === 'string' ? program.programDigest : null;
  const { programDigest: _omitted, ...core } = program;
  const computedDigest = sha256Hex(canonicalJson(core));

  if (!embeddedDigest || embeddedDigest !== computedDigest) {
    errors.push(createMotionDiagnostic({
      code: C.PROGRAM_DIGEST_MISMATCH,
      subject: 'motion_program',
      field: 'programDigest',
      message: `embedded programDigest '${embeddedDigest}' does not match computed SHA-256 '${computedDigest}'`,
      details: { embeddedDigest, computedDigest },
    }));
  }

  return {
    ok: errors.length === 0,
    errors,
    computedDigest,
    embeddedDigest,
  };
}
