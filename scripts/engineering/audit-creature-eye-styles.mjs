#!/usr/bin/env node
/**
 * @file scripts/engineering/audit-creature-eye-styles.mjs
 * Deterministic full-catalog creature eye-style audit (Wave 4-18 expansion +
 * Legacy baseline) for the Dual-Style Creature Eye Standard:
 *   - Style A (`eye_cornea` ID 30 + `eyelid_skin` ID 31): natural biological wildlife & humanoids
 *   - Style B (`eye_luminous` ID 33): arcane, glowing, construct, undead, elemental & mythic beasts
 *
 * Usage:
 *   node scripts/engineering/audit-creature-eye-styles.mjs --out <manifest.json>
 */

import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { registerThreeShim } from '../export/lib/three-shim-loader.mjs';

registerThreeShim();

const REPO_ROOT = process.cwd();
const DEFAULT_OUT = path.resolve(REPO_ROOT, 'tmp/eye_luminous_upgrade_manifest.json');

const LEGACY_PACK_PREFIXES = [
  'pack_c2_',
  'pack_c3_',
  'pack_c4_',
  'pack_c6_',
  'pack_c7_',
  'pack_c8_',
  'pack_c9_',
  'pack_c10_',
  'pack_c11_',
  'pack_fauna_creature_families_',
];

const SKIP_NON_CREATURE_PACKS = new Set([
  'pack_c2_races_classes_builds',
  'pack_c7_race_facial_expressions',
  'pack_hero_avatar_exemplars',
]);

const HUMANOID_NPC_PACKS = new Set([
  'pack_town_artisans_and_merchants_npcs',
  'pack_adventurer_heroes_and_guild_npcs',
  'pack_frontier_travelers_and_scouts_npcs',
  'pack_polity_leaders_and_guildmasters_npcs',
  'pack_underdark_and_frontier_denizens_npcs',
  'pack_polity_guards_and_guild_champions',
  'pack_regional_outlaws_raiders_and_bounty_captains',
  'pack_faction_cult_and_pirates',
  'pack_faction_drow_and_sunken_bell',
  'pack_wildland_raider_specialists',
  'pack_stronghold_elite_champions_and_brutes',
]);

const STYLE_B_PACK_IDS = new Set([
  'pack_ancient_runic_constructs_and_automatons',
  'pack_elemental_and_construct_guardians',
  'pack_elemental_and_arcane_biome_foes',
  'pack_magical_spirits_and_elementals',
  'pack_undead_and_necropolis_legion',
  'pack_dungeon_slimes_and_mimics',
  'pack_abyssal_horrors_and_underdark_bosses',
  'pack_delve_wardens_and_sanctum_bosses',
  'pack_legendary_world_bosses_and_titans',
  'pack_primordial_biome_titans_and_beasts',
  'pack_volcanic_and_obsidian_beasts',
  'pack_mythic_mounts_and_celestial_steeds',
  'pack_desert_canyon_mythic_monsters',
  'pack_underdark_and_abyss_monsters',
  'pack_coastal_and_abyssal_monsters',
  'pack_mythic_dragons_and_wyverns',
]);

const STYLE_B_TOKEN_RE = /(?:skeleton|skeletal|lich|ghost|wraith|specter|spectre|phantom|banshee|revenant|wight|draugr|mummy|undead|necromanc|elemental|golem|automaton|clockwork|construct|gargoyle|sentinel|colossus|titan|demon|devil|fiend|balor|imp\b|abyssal|void|shadow|eldritch|horror|aberration|mimic|slime|ooze|gelatin|treant|ent\b|spriggan|wisp|spirit|eidolon|djinn|efreet|ifrit|phoenix|celestial|astral|starlight|borealis|runic|arcane|crystal|crystalline|obsidian|magma|lava|cinder|inferno|ember|frostfire|pyre|spectral|ethereal|aether|hellhound|nightmare|basilisk|beholder|mindflayer|lich|vampire|werewolf|dread|blight|plague|cursed|corrupted|mythic|boss|warden|behemoth|leviathan|hydra|chimera|manticore|griffin|gryphon|unicorn|pegasus|kirin|qilin|dragon|drake|wyvern|wyrm)/i;

const NATURAL_HUMANOID_OVERRIDE_RE = /(?:^npc_|_npc_|bandit|pirate|cultist|guard|merchant|artisan|blacksmith|baker|alchemist|villager|scout|hunter|ranger|knight|paladin|cleric|priest|bard|rogue|captain|raider|outlaw|corsair|marauder|goblin|orc|kobold|lizardfolk|gnoll|boarfolk|goatman|drow|hobgoblin|bugbear|ogre|troll|harpy|minotaur|centaur|satyr|dryad)/i;

function isLegacyPack(packId) {
  return LEGACY_PACK_PREFIXES.some((pr) => packId.startsWith(pr));
}

function parseArgs(argv) {
  let out = DEFAULT_OUT;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--out' && argv[i + 1]) out = path.resolve(argv[++i]);
  }
  return { out };
}

function collectMaterials(obj, out = new Set(), headOut = new Set(), inHead = false, seen = new Set()) {
  if (!obj || typeof obj !== 'object' || seen.has(obj)) return;
  seen.add(obj);
  const name = String(obj.name || '').toLowerCase();
  const isHead = inHead
    || name === 'head'
    || name.startsWith('head_')
    || name.includes('skull')
    || name.includes('visor')
    || name.includes('face')
    || name.includes('helmet')
    || name.includes('helm')
    || name.includes('core');

  if (Array.isArray(obj.buffers)) {
    for (const b of obj.buffers) {
      if (b?.materialKey) {
        out.add(b.materialKey);
        if (isHead) headOut.add(b.materialKey);
      }
    }
  }
  if (obj.material?.name) {
    out.add(obj.material.name);
    if (isHead) headOut.add(obj.material.name);
  }
  if (obj.userData?.materialKey) {
    out.add(obj.userData.materialKey);
    if (isHead) headOut.add(obj.userData.materialKey);
  }
  if (Array.isArray(obj.children)) {
    for (const c of obj.children) collectMaterials(c, out, headOut, isHead, seen);
  }
}

function detectCurrentEyeChannel(mats, headMats, socketCount) {
  if (mats.has('eye_luminous')) return 'eye_luminous';
  if (mats.has('eye_cornea')) return 'eye_cornea';
  if (headMats.has('emissive_rune') || mats.has('emissive_rune')) return 'emissive_rune';
  if (headMats.has('glaze') || mats.has('glaze')) return 'glaze';
  if (socketCount === 0) return 'none_eyeless';
  return 'none_missing';
}

function classifyCreature(rec) {
  const {
    id,
    packId,
    legacy,
    nameEn,
    clade,
    pupilShape,
    nightGlow,
    socketCount,
    eyelessReason,
    mats,
    headMats,
    currentEyeChannel,
  } = rec;

  const isHumanoidNpc = HUMANOID_NPC_PACKS.has(packId) || id.startsWith('npc_');
  const textBlob = `${id} ${nameEn} ${clade}`.toLowerCase();
  const hasCornea = mats.includes('eye_cornea');
  const hasLuminous = mats.includes('eye_luminous');
  const hasHeadEmissive = headMats.includes('emissive_rune');
  const hasAnyEmissive = mats.includes('emissive_rune');
  const hasGlowingCorePupil = String(pupilShape || '').toLowerCase() === 'glowingcore';

  const isExplicitlyEyelessSpecies =
    Boolean(eyelessReason)
    || /\bblind\b|_blind_|scallop|clam\b|oyster|mussel|urchin|starfish|anemone|sponge\b|jellyfish/i.test(textBlob);

  if (isExplicitlyEyelessSpecies && !hasCornea && !hasLuminous && !hasHeadEmissive) {
    return {
      bucket: 'natural_wildlife_style_a_keep',
      style: 'honestly_eyeless',
      status: 'honestly_eyeless',
      missingEyeCornea: false,
      honestlyEyeless: true,
      reason: eyelessReason
        ? `Honestly eyeless species (${eyelessReason})`
        : 'Honestly eyeless / blind / bivalve species (no eyes by anatomy)',
    };
  }

  if (socketCount === 0 && !hasCornea && !hasLuminous && !hasHeadEmissive) {
    // Still flag if it's an obvious sighted animal that accidentally has 0 sockets and no eye_cornea
    if (/ooze|slime|spore|mushroom|plant|vine|mimic|crystal|obelisk|totem|egg|cocoon/i.test(textBlob)) {
      return {
        bucket: legacy ? 'legacy_baseline_style_b_candidates' : 'wave_expansion_style_b_upgrade',
        style: 'style_b_luminous_or_eyeless',
        status: hasLuminous ? 'upgraded_in_item_4c_1' : 'review_eyeless_or_style_b',
        reason: 'no eye_cornea or sockets on amorphous/construct/botanical creature',
      };
    }
  }

  // Already upgraded in Item 4c-1
  if (hasLuminous) {
    return {
      bucket: legacy ? 'legacy_baseline_style_b_candidates' : 'wave_expansion_style_b_upgrade',
      style: 'style_b_eye_luminous',
      status: 'upgraded_in_item_4c_1',
      reason: 'Upgraded to eye_luminous (ID 33) in Item 4c-1',
    };
  }

  // Humanoid NPCs always stay Style A (`eye_cornea` + `eyelid_skin`)
  if (isHumanoidNpc) {
    return {
      bucket: 'natural_wildlife_style_a_keep',
      style: 'style_a_eye_cornea',
      status: hasCornea ? 'compliant_style_a' : 'flag_missing_eye_cornea',
      missingEyeCornea: !hasCornea,
      isHumanoidNpc: true,
      reason: hasCornea
        ? 'Humanoid NPC / faction actor keeps Style A eye_cornea (ID 30)'
        : 'Humanoid NPC missing eye_cornea (ID 30) - needs Style A cornea fix',
    };
  }

  // Wave 4-18 expansion creatures
  if (!legacy) {
    const isStyleBArchetype =
      STYLE_B_PACK_IDS.has(packId)
      || (!NATURAL_HUMANOID_OVERRIDE_RE.test(textBlob) && STYLE_B_TOKEN_RE.test(textBlob))
      || hasGlowingCorePupil;

    if (!hasCornea && (hasHeadEmissive || hasAnyEmissive || currentEyeChannel === 'glaze')) {
      return {
        bucket: 'wave_expansion_style_b_upgrade',
        style: 'style_b_eye_luminous',
        status: 'pending_upgrade',
        reason: `Wave expansion creature uses ${currentEyeChannel} for glowing eyes (no eye_cornea); migrate eye voxels to eye_luminous (ID 33) for blinking`,
      };
    }

    if (isStyleBArchetype && (hasHeadEmissive || hasGlowingCorePupil || nightGlow >= 0.7 || STYLE_B_PACK_IDS.has(packId))) {
      return {
        bucket: 'wave_expansion_style_b_upgrade',
        style: 'style_b_eye_luminous',
        status: 'pending_upgrade',
        reason: `Wave expansion ${hasCornea ? 'Style-B archetype currently on eye_cornea' : 'luminous-eye creature'} (${packId}); upgrade eyes to eye_luminous (ID 33)`,
      };
    }

    return {
      bucket: 'natural_wildlife_style_a_keep',
      style: 'style_a_eye_cornea',
      status: hasCornea ? 'compliant_style_a' : 'flag_missing_eye_cornea',
      missingEyeCornea: !hasCornea,
      isHumanoidNpc: false,
      reason: hasCornea
        ? 'Natural wildlife / mount / companion keeps Style A eye_cornea (ID 30)'
        : `Mundane Wave creature missing eye_cornea (currently ${currentEyeChannel}) - flagged for Style A fix`,
    };
  }

  // Legacy baseline creatures
  const isLegacyStyleB =
    !NATURAL_HUMANOID_OVERRIDE_RE.test(textBlob)
    && (
      STYLE_B_TOKEN_RE.test(textBlob)
      || hasGlowingCorePupil
      || (hasHeadEmissive && nightGlow >= 0.4)
      || /amorphous_slime_elemental|construct_golem|skeleton_undead|botanical_treant/i.test(clade)
    );

  if (isLegacyStyleB) {
    return {
      bucket: 'legacy_baseline_style_b_candidates',
      style: 'style_b_eye_luminous',
      status: 'pending_upgrade',
      reason: `Legacy supernatural/construct/undead/elemental/mythic creature currently on ${currentEyeChannel} (pupil=${pupilShape || 'n/a'}, nightGlow=${nightGlow}); upgrade eyes to eye_luminous (ID 33)`,
    };
  }

  return {
    bucket: 'natural_wildlife_style_a_keep',
    style: 'style_a_eye_cornea',
    status: hasCornea ? 'compliant_style_a' : 'flag_missing_eye_cornea',
    missingEyeCornea: !hasCornea,
    isHumanoidNpc: false,
    reason: hasCornea
      ? 'Legacy natural wildlife / livestock / pet keeps Style A eye_cornea (ID 30)'
      : `Legacy mundane creature missing eye_cornea (currently ${currentEyeChannel}) - flagged for Style A fix`,
  };
}

async function main() {
  const { out } = parseArgs(process.argv.slice(2));
  const manifest = JSON.parse(
    fs.readFileSync(path.join(REPO_ROOT, 'src/content/packs/manifest.json'), 'utf8'),
  );

  const waveExpansionStyleB = [];
  const legacyBaselineStyleB = [];
  const naturalWildlifeStyleA = [];
  const buildErrors = [];
  let totalScanned = 0;

  for (const p of manifest.packs) {
    if (SKIP_NON_CREATURE_PACKS.has(p.packId)) continue;
    const abs = path.resolve(REPO_ROOT, 'src/content/packs', p.modulePath);
    if (!fs.existsSync(abs)) continue;
    const mod = await import(pathToFileURL(abs).href);
    const pack = mod.default || Object.values(mod).find((v) => v && Array.isArray(v.entries));
    const entries = Array.isArray(pack?.entries)
      ? pack.entries
      : (Array.isArray(mod.entries) ? mod.entries : []);

    const legacy = isLegacyPack(p.packId);
    for (const e of entries) {
      const cat = String(e.category || '').toLowerCase();
      if (!['creature', 'fauna', 'pet'].includes(cat)) continue;

      totalScanned += 1;
      const mats = new Set();
      const headMats = new Set();
      let sockets = e.eyeSockets || e.motionProfile?.eyeSockets || null;
      let profile = e.eyeProfile || e.motionProfile?.eyeProfile || null;
      let tax = e.speciesTaxonomy || null;
      let eyelessReason = e.eyelessReason || e.anatomy?.eyelessReason || null;

      try {
        const fn = e.buildVisual || e.build || e.createInstance;
        if (typeof fn === 'function') {
          const h = fn({ lodLevel: 0, detail: 'high' });
          collectMaterials(h?.object3D || h, mats, headMats);
          if (!sockets && h?.eyeSockets) sockets = h.eyeSockets;
          if (!profile && h?.eyeProfile) profile = h.eyeProfile;
          if (!tax && h?.speciesTaxonomy) tax = h.speciesTaxonomy;
          if (!eyelessReason && h?.eyelessReason) eyelessReason = h.eyelessReason;
          h?.dispose?.();
        }
      } catch (err) {
        buildErrors.push({ id: e.id, packId: p.packId, error: err?.message || String(err) });
      }

      const matsArr = [...mats].sort();
      const headMatsArr = [...headMats].sort();
      const socketCount = Array.isArray(sockets) ? sockets.length : 0;
      const currentEyeChannel = detectCurrentEyeChannel(mats, headMats, socketCount);

      const rec = {
        id: e.id,
        packId: p.packId,
        modulePath: `src/content/packs/${p.modulePath.replace(/^\.\//, '')}`,
        cohort: legacy ? 'legacy_baseline' : 'wave_expansion',
        category: cat,
        nameEn: e.nameEn || e.name || '',
        nameZh: e.nameZh || (typeof e.name === 'string' ? e.name : ''),
        clade: tax?.clade || '',
        pupilShape: profile?.pupilShape || sockets?.[0]?.pupilShape || '',
        nightGlow: Number(profile?.nightGlow || 0),
        socketCount,
        eyelidHex: sockets?.[0]?.eyelidHex || null,
        irisHex: sockets?.[0]?.irisHex || null,
        eyelessReason: eyelessReason || null,
        currentEyeChannel,
        hasEyelidSkin: mats.has('eyelid_skin'),
        materials: matsArr,
        headMaterials: headMatsArr,
      };

      const verdict = classifyCreature({ ...rec, legacy, mats: matsArr, headMats: headMatsArr });
      const outEntry = {
        ...rec,
        targetEyeChannel: verdict.style === 'honestly_eyeless'
          ? 'none_eyeless'
          : (verdict.style === 'style_a_eye_cornea' ? 'eye_cornea' : 'eye_luminous'),
        status: verdict.status,
        reason: verdict.reason,
        ...(verdict.missingEyeCornea ? { missingEyeCornea: true } : {}),
        ...(verdict.honestlyEyeless ? { honestlyEyeless: true } : {}),
        ...(verdict.isHumanoidNpc ? { isHumanoidNpc: true } : {}),
      };

      if (verdict.bucket === 'wave_expansion_style_b_upgrade') {
        waveExpansionStyleB.push(outEntry);
      } else if (verdict.bucket === 'legacy_baseline_style_b_candidates') {
        legacyBaselineStyleB.push(outEntry);
      } else {
        naturalWildlifeStyleA.push(outEntry);
      }
    }
  }

  const flaggedMissingStyleA = naturalWildlifeStyleA.filter((x) => x.missingEyeCornea);
  const waveNoCorneaGlowing = waveExpansionStyleB.filter(
    (x) => x.currentEyeChannel === 'emissive_rune' || x.currentEyeChannel === 'glaze' || x.status === 'upgraded_in_item_4c_1',
  );

  const report = {
    schemaVersion: 1,
    generatedAt: new Date().toISOString(),
    semanticChannelSpec: {
      styleA: { materialKey: 'eye_cornea', semanticId: 30, eyelidKey: 'eyelid_skin', eyelidSemanticId: 31 },
      styleB: { materialKey: 'eye_luminous', semanticId: 33, nonBlinkingBodyGlowKey: 'emissive_rune', nonBlinkingBodyGlowSemanticId: 18 },
    },
    summary: {
      totalCreaturesAudited: totalScanned,
      buildErrors: buildErrors.length,
      wave_expansion_style_b_upgrade: waveExpansionStyleB.length,
      wave_expansion_no_cornea_glowing_subset: waveNoCorneaGlowing.length,
      wave_expansion_upgraded_in_item_4c_1: waveExpansionStyleB.filter((x) => x.status === 'upgraded_in_item_4c_1').length,
      legacy_baseline_style_b_candidates: legacyBaselineStyleB.length,
      legacy_baseline_upgraded_in_item_4c_1: legacyBaselineStyleB.filter((x) => x.status === 'upgraded_in_item_4c_1').length,
      natural_wildlife_style_a_keep: naturalWildlifeStyleA.length,
      natural_wildlife_honestly_eyeless: naturalWildlifeStyleA.filter((x) => x.honestlyEyeless).length,
      natural_wildlife_missing_eye_cornea_flagged: flaggedMissingStyleA.length,
    },
    flagged_missing_eye_cornea_style_a: flaggedMissingStyleA.map((x) => ({
      id: x.id,
      packId: x.packId,
      cohort: x.cohort,
      currentEyeChannel: x.currentEyeChannel,
      isHumanoidNpc: Boolean(x.isHumanoidNpc),
      reason: x.reason,
    })),
    wave_expansion_style_b_upgrade: waveExpansionStyleB,
    legacy_baseline_style_b_candidates: legacyBaselineStyleB,
    natural_wildlife_style_a_keep: naturalWildlifeStyleA,
    build_errors: buildErrors,
  };

  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(report, null, 2) + '\n', 'utf8');
  console.log(JSON.stringify(report.summary, null, 2));
  console.log('Flagged missing eye_cornea in Style A:', flaggedMissingStyleA.map((x) => `${x.id} (${x.packId})`));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
