#!/usr/bin/env node
/** Generate the Godot armory from live catalog entries and their baked local geometry. */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';
import {
  DEFAULT_REGISTRY_PATH,
  REPO_ROOT,
  ensureCatalogShimChain,
  extractPackEntries,
  sanitizeRegistryString,
} from './build-full-catalog-registry.mjs';
import { resolveStyleVariantEntry } from './export-assets.mjs';
import { calibrateArmoryGrip, readArmoryGeometry } from './round5-armory-geometry.mjs';

const DEFAULT_OUT = path.join(REPO_ROOT, 'godot/data/armory_v1.json');
const DEFAULT_BAKE = path.join(REPO_ROOT, 'godot/assets/catalog');
const toList = (value) => Array.isArray(value) ? value : [];
const lower = (value) => String(value ?? '').toLowerCase();

// Exact item-use declarations (artisan/musical) take precedence over generic
// weapon tags. A hybrid surveyor halberd or sickle-staff may still be a weapon.
function hasTerms(values, pattern) {
  return values.some((value) => pattern.test(lower(value).replace(/[ -]/g, '_')));
}

export function classifyArmoryEntry(entry) {
  const equipment = entry.equipmentMeta ?? {};
  const attachment = entry.attachmentProfile ?? {};
  const atomicTags = toList(entry.atomicSpec?.item?.tags);
  const tags = [
    ...toList(entry.tags), ...atomicTags, equipment.itemClass,
    entry.furnishingMeta?.subcategory, entry.subGroup,
  ];
  const handedness = [attachment.handedness, equipment.handedness, ...tags];
  const declaredTwoHands = hasTerms(handedness, /^(two_hand(?:ed)?|two_handed_weapon|two_handed_polearm)$/);
  const declaredSingleHand = hasTerms(atomicTags, /^one_handed_sword$/);
  const declaredOffhand = hasTerms(handedness, /^(off_hand_shield|one_handed_shield|shield_strapped)$/);
  const weaponTokens = [...tags, entry.id, entry.nameEn];
  const has = (pattern) => hasTerms(weaponTokens, pattern);
  const primaryBone = lower(attachment.primaryGrip?.parentBoneId ?? entry.gripSockets?.[0]?.parentBoneId);
  const result = (kind, combat_set, hand = 'one', primary_side = 'right') => ({
    kind, combat_set, hand, primary_side,
  });

  if (hasTerms(tags, /^(musical_instruments?|instrument|playable_instrument)$/)) {
    const portableOneHand = has(/(?:^|_)(tambour(?:ine)?|bugle|hunt_horn)(?:_|$)/);
    return result('instrument', '', portableOneHand ? 'one' : 'two', primaryBone.endsWith('.r') ? 'right' : 'left');
  }
  if (hasTerms(tags, /^(tool|artisan_tools|artisan_[a-z_]+_tool)$/)) {
    return result('tool', '', declaredTwoHands ? 'two' : 'one', primaryBone.endsWith('.l') ? 'left' : 'right');
  }
  // The atomic tags come from the built asset and can describe a different
  // object from the legacy catalog label (for example a shield-shaped maul).
  const sculptedMaul = hasTerms(atomicTags, /^(warhammer|maul)$/) && !hasTerms(atomicTags, /shield|pavise|targe/);
  if ((declaredOffhand || has(/(?:^|_)(?:(?:great|tower|reef|charge|frost|fire|pavise)_?shield|shield|pavise|buckler|targe)(?:_|$)/)) && !sculptedMaul) {
    return result('shield', 'sword_shield', 'offhand', 'left');
  }
  if (has(/crossbow|arbalest/)) return result('crossbow', 'bow_ranged', 'two');
  if (has(/(?:^|_)(bow|longbow|shortbow|greatbow)(?:_|$)/)) return result('bow', 'bow_ranged', 'two', 'left');
  if (hasTerms(atomicTags, /^(whip|chakram)$/)) return result('whip', '1h_axe');
  if (has(/polearm|halberd|trident|glaive|harpoon|(?:^|_)(lance|pike|spear|sickle_staff)(?:_|$)/)) {
    return result('spear', 'polearm_spear', 'two');
  }
  if (hasTerms(atomicTags, /^(mace|flail)$/)) return result('mace', '1h_axe');
  if (has(/(?:^|_)(wand|scepter)(?:_|$)/)) return result('wand', 'magic_wand');
  if (has(/quarterstaff|(?:^|_)bo_staff(?:_|$)/)) return result('staff', 'staff_melee', 'two');
  if (has(/(?:^|_)staff(?:_|$)/)) return result('staff', 'magic_staff', 'two');
  if (has(/(?:^|_)(twin_?(?:blades|daggers|huntknife|hunting_knives)|dual_blades)(?:_|$)/) ||
      hasTerms(handedness, /^dual_(?:paired|wield)$/)) return result('dual_blades', 'dagger_dual', 'two');
  if (has(/(?:^|_)(dagger|dirk|stilettos?|hunting_knife)(?:_|$)/)) return result('dagger', 'dagger_dual');
  if (has(/(?:^|_)(greataxe|switchaxe|executionaxe|battleaxe|axe|hatchet)(?:_|$)/)) {
    return declaredTwoHands || has(/greataxe|switchaxe|executionaxe/)
      ? result('greataxe', '2h_greatsword', 'two')
      : result('axe', '1h_axe');
  }
  if (has(/warhammer|(?:^|_)(hammer|maul|greatmaul|breakermaul|ramhammer|blockhammer)(?:_|$)/)) {
    return result('hammer', '2h_hammer', 'two');
  }
  if (has(/(?:^|_)(mace|flail)(?:_|$)/)) return result('mace', '1h_axe');
  if (has(/(?:^|_)club(?:_|$)/)) return result('club', declaredTwoHands ? '2h_hammer' : '1h_axe', declaredTwoHands ? 'two' : 'one');
  if (has(/greatsword|claymore|zweihander/)) return result('greatsword', '2h_greatsword', 'two');
  if (has(/longsword|broadsword|scimitar|sabre|saber|cutlass|rapier|katana|tachi|cleaver|leafblade|(?:^|_)sword(?:_|$)/)) {
    return declaredTwoHands && !declaredSingleHand
      ? result('sword', '2h_greatsword', 'two')
      : result('sword', '1h_sword');
  }
  throw new Error(`${entry.id}: no armory class in the live catalog declaration`);
}

/** Join the frozen registry's exact IDs to their live descriptors and exported geometry. */
export async function buildArmory({ registryPath = DEFAULT_REGISTRY_PATH, bakeDir = DEFAULT_BAKE } = {}) {
  ensureCatalogShimChain();
  const { loadAssetCatalog } = await import('../engineering/lib/asset-catalog.mjs');
  const { descriptors } = await loadAssetCatalog();
  const liveEntries = new Map();
  for (const desc of descriptors) {
    const pack = desc.pack ?? desc;
    for (const entry of extractPackEntries(desc)) {
      if ((entry.category || pack.domain) !== 'weapon_tool') continue;
      if (liveEntries.has(entry.id)) throw new Error(`Duplicate live armory ID ${entry.id}`);
      liveEntries.set(entry.id, { entry, packId: pack.packId });
    }
  }

  const registry = JSON.parse(fs.readFileSync(registryPath, 'utf8'));
  const weaponRecords = registry.entries.filter((entry) => entry.category === 'weapon_tool');
  if (weaponRecords.length !== liveEntries.size || new Set(weaponRecords.map(({ id }) => id)).size !== liveEntries.size) {
    throw new Error('Armory IDs do not match the live weapon_tool catalog');
  }
  weaponRecords.sort((a, b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const entries = {};
  for (const record of weaponRecords) {
    const live = liveEntries.get(record.id);
    if (live?.packId !== record.packId) throw new Error(`${record.id}: registry pack does not match the live catalog`);
    const geometry = readArmoryGeometry(bakeDir, record);
    const { activeEntry } = resolveStyleVariantEntry(live.entry, geometry.styleVariant);
    const entry = { ...live.entry, ...activeEntry };
    const category = classifyArmoryEntry(entry);
    const sculptLabel = category.kind === 'whip' && record.id === 'c5_wt_wep_steppe_wolfhead_recurved_chakram_whip'
      ? '草原狼首反曲刃环鞭'
      : geometry.label;
    entries[record.id] = {
      id: record.id,
      label: sanitizeRegistryString(sculptLabel || entry.name || record.id),
      pack_id: record.packId,
      glb_path: geometry.resourcePath,
      ...category,
      ...calibrateArmoryGrip(entry, category, geometry),
    };
  }
  return { schemaVersion: 1, coordinateSpace: 'gltf_local_meters', count: weaponRecords.length, entries };
}

async function main() {
  const { values } = parseArgs({ options: {
    out: { type: 'string', default: DEFAULT_OUT },
    registry: { type: 'string', default: DEFAULT_REGISTRY_PATH },
    'bake-dir': { type: 'string', default: DEFAULT_BAKE },
    check: { type: 'boolean', default: false },
  } });
  const armory = await buildArmory({ registryPath: values.registry, bakeDir: values['bake-dir'] });
  const generated = `${JSON.stringify(armory, null, 2)}\n`;
  if (values.check) {
    if (fs.readFileSync(values.out, 'utf8') !== generated) throw new Error(`Armory is stale at ${values.out}`);
  } else {
    fs.writeFileSync(values.out, generated);
  }
  console.log(`[round5-armory] ${armory.count} calibrated IDs ${values.check ? 'verified' : 'written'}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
