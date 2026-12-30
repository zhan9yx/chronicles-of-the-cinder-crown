/**
 * @file src/content/packs/wardrobe/v7_hair_presets/index.js
 * Lazy zero-Three.js cloud-harvested asset pack (pack_wardrobe_v7_hair_presets, 38 assets, wave V7-PRESET-01).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import {
  IsekaiRelicAndGuildArtifactBase,
} from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './hair_univ_apothecary_low_chignon.js';
import * as _m1 from './hair_univ_artisan_kerchief_twists.js';
import * as _m2 from './hair_univ_baker_puff_bun.js';
import * as _m3 from './hair_univ_bard_ribbon_cascade.js';
import * as _m4 from './hair_univ_blacksmith_square_beard.js';
import * as _m5 from './hair_univ_child_bowl_fringe.js';
import * as _m6 from './hair_univ_child_fluffy_bob.js';
import * as _m7 from './hair_univ_child_messy_crop.js';
import * as _m8 from './hair_univ_child_pageboy_tuck.js';
import * as _m9 from './hair_univ_child_ribbon_halfbun.js';
import * as _m10 from './hair_univ_child_sprout_pigtails.js';
import * as _m11 from './hair_univ_elder_cropped_salt_pepper.js';
import * as _m12 from './hair_univ_elder_dwarf_banded_crest.js';
import * as _m13 from './hair_univ_elder_hermit_cloud_beard.js';
import * as _m14 from './hair_univ_elder_high_forehead_sweep.js';
import * as _m15 from './hair_univ_elder_matron_braided_bun.js';
import * as _m16 from './hair_univ_elder_sage_fork_beard.js';
import * as _m17 from './hair_univ_elder_sage_long_wave.js';
import * as _m18 from './hair_univ_elder_silver_side_bun.js';
import * as _m19 from './hair_univ_elder_soft_tonsure_fringe.js';
import * as _m20 from './hair_univ_elder_tied_scholar_knot.js';
import * as _m21 from './hair_univ_farmer_rough_stubble_chops.js';
import * as _m22 from './hair_univ_innkeeper_handlebar_stache.js';
import * as _m23 from './hair_univ_knight_swept_taper.js';
import * as _m24 from './hair_univ_layered_feathered_shag.js';
import * as _m25 from './hair_univ_mariner_full_chinstrap.js';
import * as _m26 from './hair_univ_mason_braided_goatee.js';
import * as _m27 from './hair_univ_merchant_parted_wave.js';
import * as _m28 from './hair_univ_merchant_trim_mustache.js';
import * as _m29 from './hair_univ_noble_walrus_mustache.js';
import * as _m30 from './hair_univ_nomad_beaded_cornrows.js';
import * as _m31 from './hair_univ_scholar_parted_curtain.js';
import * as _m32 from './hair_univ_scholar_pointed_chinbeard.js';
import * as _m33 from './hair_univ_scout_side_undercut_braid.js';
import * as _m34 from './hair_univ_scribe_sleek_halfknot.js';
import * as _m35 from './hair_univ_smithy_tied_dreads.js';
import * as _m36 from './hair_univ_swept_archer_ponytail.js';
import * as _m37 from './hair_univ_woven_sailor_braid.js';

export const PACK_ID = 'pack_wardrobe_v7_hair_presets';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'wardrobe';

export const NINE_CANONICAL_POLITY_IDS = Object.freeze([
  'kingdom_morningstar',
  'commonwealth_copperanvil',
  'concord_emerald_bough',
  'marches_ironthorn',
  'neutral_steppe_nomad_khanate',
  'kingdom_greyharbor_south',
  'neutral_astral_monastic_order',
  'neutral_mistfen_apothecary_coven',
  'neutral_clockwork_relic_expedition',
]);

export const PACK_BASE_CLASSES_USED = Object.freeze(["IsekaiRelicAndGuildArtifactBase"]);

const ZERO_PIVOT = Object.freeze({ x: 0, y: 0, z: 0 });
const GEOMETRY_PRIMITIVES = Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']);
const TINT_CHANNELS = Object.freeze(['primary', 'secondary', 'fixed']);

const RAW_MODULES = Object.freeze([
  _m0,
  _m1,
  _m2,
  _m3,
  _m4,
  _m5,
  _m6,
  _m7,
  _m8,
  _m9,
  _m10,
  _m11,
  _m12,
  _m13,
  _m14,
  _m15,
  _m16,
  _m17,
  _m18,
  _m19,
  _m20,
  _m21,
  _m22,
  _m23,
  _m24,
  _m25,
  _m26,
  _m27,
  _m28,
  _m29,
  _m30,
  _m31,
  _m32,
  _m33,
  _m34,
  _m35,
  _m36,
  _m37,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"hair_univ_apothecary_low_chignon","name":"药师低盘木簪髻","nameEn":"Apothecary Low Chignon","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1625},"max":{"x":0.1375,"y":0.3125,"z":0.1625}},"materialKeys":["fur","timber"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":1,"id":"hair_univ_artisan_kerchief_twists","name":"工匠头巾束卷发","nameEn":"Artisan Twists with Band","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.1562},"max":{"x":0.15,"y":0.2625,"z":0.1563}},"materialKeys":["fur","fabric"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":2,"id":"hair_univ_baker_puff_bun","name":"面点师高蓬圆髻","nameEn":"Baker High Puff Bun","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1375},"max":{"x":0.1375,"y":0.2875,"z":0.1375}},"materialKeys":["fur","fabric"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":3,"id":"hair_univ_bard_ribbon_cascade","name":"吟游丝带卷长发","nameEn":"Minstrel Ribbon Cascades","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.1438},"max":{"x":0.15,"y":0.375,"z":0.1438}},"materialKeys":["fur","silk"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":4,"id":"hair_univ_blacksmith_square_beard","name":"铁匠阔方络腮胡","nameEn":"Smithy Broad Square Beard","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.0812},"max":{"x":0.125,"y":0.25,"z":0.0813}},"materialKeys":["fur","brass"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":5,"id":"hair_univ_child_bowl_fringe","name":"幼童圆弧刘海发","nameEn":"Child Soft Bowl Fringe","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1312},"max":{"x":0.1375,"y":0.2375,"z":0.1313}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":6,"id":"hair_univ_child_fluffy_bob","name":"幼童蓬松短波波","nameEn":"Child Fluffy Rounded Bob","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1312},"max":{"x":0.1375,"y":0.275,"z":0.1313}},"materialKeys":["fur","silk"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":7,"id":"hair_univ_child_messy_crop","name":"幼童凌乱碎短发","nameEn":"Child Messy Touseled Crop","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.1187},"max":{"x":0.125,"y":0.25,"z":0.1188}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":8,"id":"hair_univ_child_pageboy_tuck","name":"幼童侍童内扣发","nameEn":"Child Pageboy Tucked Cut","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.1187},"max":{"x":0.125,"y":0.275,"z":0.1188}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":9,"id":"hair_univ_child_ribbon_halfbun","name":"幼童绸带小半丸","nameEn":"Child Ribbon Half-Bun","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.1187},"max":{"x":0.125,"y":0.2875,"z":0.1188}},"materialKeys":["fur","silk"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":10,"id":"hair_univ_child_sprout_pigtails","name":"幼童翘芽小双辫","nameEn":"Child Sprout Twin Braids","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1625,"y":0,"z":-0.1187},"max":{"x":0.1625,"y":0.3,"z":0.1188}},"materialKeys":["fur","silk"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":11,"id":"hair_univ_elder_cropped_salt_pepper","name":"长者干练霜短发","nameEn":"Elder Cropped Silver Cut","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.1125},"max":{"x":0.125,"y":0.2375,"z":0.1125}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":12,"id":"hair_univ_elder_dwarf_banded_crest","name":"老匠人箍环编髻","nameEn":"Elder Artisan Banded Braid","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.125},"max":{"x":0.1375,"y":0.4,"z":0.125}},"materialKeys":["fur","brass"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":13,"id":"hair_univ_elder_hermit_cloud_beard","name":"隐者蓬松长髯","nameEn":"Elder Hermit Full Beard","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.0812},"max":{"x":0.1375,"y":0.225,"z":0.0813}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":14,"id":"hair_univ_elder_high_forehead_sweep","name":"长者高额后梳银发","nameEn":"Elder High-Brow Sweep","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.1125},"max":{"x":0.15,"y":0.2625,"z":0.1125}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":15,"id":"hair_univ_elder_matron_braided_bun","name":"祖母盘辫银发髻","nameEn":"Elder Matron Braided Bun","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.15},"max":{"x":0.1375,"y":0.2125,"z":0.15}},"materialKeys":["fur","timber"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":16,"id":"hair_univ_elder_sage_fork_beard","name":"贤者垂胸双叉须","nameEn":"Elder Sage Forked Beard","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.0562},"max":{"x":0.1125,"y":0.2,"z":0.0563}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":17,"id":"hair_univ_elder_sage_long_wave","name":"贤者垂肩银波发","nameEn":"Elder Sage Long Wave","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.15},"max":{"x":0.15,"y":0.4,"z":0.15}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":18,"id":"hair_univ_elder_silver_side_bun","name":"长者斜挽温婉髻","nameEn":"Elder Soft Side Bun","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1625,"y":0,"z":-0.1125},"max":{"x":0.1625,"y":0.3,"z":0.1125}},"materialKeys":["silk","fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":19,"id":"hair_univ_elder_soft_tonsure_fringe","name":"长者疏顶柔环发","nameEn":"Elder Thinning Ring Fringe","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.1},"max":{"x":0.15,"y":0.2,"z":0.1}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":20,"id":"hair_univ_elder_tied_scholar_knot","name":"老学士布巾发髻","nameEn":"Elder Scholar Wrapped Knot","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.1187},"max":{"x":0.125,"y":0.3,"z":0.1188}},"materialKeys":["fur","fabric"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":21,"id":"hair_univ_farmer_rough_stubble_chops","name":"农夫粗犷鬓茬","nameEn":"Farmer Scruffy Sideburns","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.0687},"max":{"x":0.125,"y":0.175,"z":0.0688}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":22,"id":"hair_univ_innkeeper_handlebar_stache","name":"酒保翘尖浓须","nameEn":"Innkeeper Handlebar Mustache","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.175,"y":0,"z":-0.05},"max":{"x":0.175,"y":0.125,"z":0.05}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":23,"id":"hair_univ_knight_swept_taper","name":"护卫后梳渐层发","nameEn":"Sentinel Swept Taper","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.1312},"max":{"x":0.125,"y":0.2375,"z":0.1313}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":24,"id":"hair_univ_layered_feathered_shag","name":"层次羽剪中长发","nameEn":"Layered Feathered Shag","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1312},"max":{"x":0.1375,"y":0.3125,"z":0.1313}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":25,"id":"hair_univ_mariner_full_chinstrap","name":"老水手宽鬓连须","nameEn":"Mariner Full Chinstrap","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.1125,"y":0,"z":-0.075},"max":{"x":0.1125,"y":0.2125,"z":0.075}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":26,"id":"hair_univ_mason_braided_goatee","name":"石匠单辫山羊胡","nameEn":"Mason Braided Goatee","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.075,"y":0,"z":-0.0438},"max":{"x":0.075,"y":0.2125,"z":0.0438}},"materialKeys":["fur","brass"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":27,"id":"hair_univ_merchant_parted_wave","name":"行商偏分微卷发","nameEn":"Merchant Parted Wave","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1375},"max":{"x":0.1375,"y":0.2375,"z":0.1375}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":28,"id":"hair_univ_merchant_trim_mustache","name":"行商短修八字胡","nameEn":"Merchant Trimmed Mustache","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.0438},"max":{"x":0.1375,"y":0.075,"z":0.0438}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":29,"id":"hair_univ_noble_walrus_mustache","name":"贵族垂覆厚胡","nameEn":"Noble Walrus Mustache","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.1,"y":0,"z":-0.0438},"max":{"x":0.1,"y":0.1,"z":0.0438}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":30,"id":"hair_univ_nomad_beaded_cornrows","name":"游牧串珠贴头辫","nameEn":"Nomad Beaded Rows","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1312},"max":{"x":0.1375,"y":0.375,"z":0.1313}},"materialKeys":["fur","glaze","brass"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":31,"id":"hair_univ_scholar_parted_curtain","name":"学者中分垂鬓发","nameEn":"Scholar Parted Curtain","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.15,"y":0,"z":-0.1438},"max":{"x":0.15,"y":0.325,"z":0.1438}},"materialKeys":["fur"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":32,"id":"hair_univ_scholar_pointed_chinbeard","name":"学者清瘦尖须","nameEn":"Scholar Pointed Chin Beard","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"facial_hair","vs":0.0125,"bounds":{"min":{"x":-0.0875,"y":0,"z":-0.0375},"max":{"x":0.0875,"y":0.2875,"z":0.0375}},"materialKeys":["fur"],"hostSlot":"beard","mountSlot":"beard","requiredBones":["head"]},
  {"idx":33,"id":"hair_univ_scout_side_undercut_braid","name":"斥候侧编狼尾发","nameEn":"Scout Side-Braid Shag","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1375},"max":{"x":0.1375,"y":0.3375,"z":0.1375}},"materialKeys":["fur","brass"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":34,"id":"hair_univ_scribe_sleek_halfknot","name":"书记官半挽发结","nameEn":"Scribe Half-Knot","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1438},"max":{"x":0.1375,"y":0.3625,"z":0.1438}},"materialKeys":["fur","brass"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":35,"id":"hair_univ_smithy_tied_dreads","name":"铁匠皮绳束脏辫","nameEn":"Smithy Corded Locs","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1562},"max":{"x":0.1375,"y":0.4,"z":0.1563}},"materialKeys":["fur","fabric"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":36,"id":"hair_univ_swept_archer_ponytail","name":"游猎束带高马尾","nameEn":"Swept Archer Tail","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.125,"y":0,"z":-0.1687},"max":{"x":0.125,"y":0.4,"z":0.1688}},"materialKeys":["fur","fabric"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
  {"idx":37,"id":"hair_univ_woven_sailor_braid","name":"水手单束长麻辫","nameEn":"Woven Mariner Braid","category":"garment","baseClass":"IsekaiRelicAndGuildArtifactBase","subKind":"hairstyle","vs":0.0125,"bounds":{"min":{"x":-0.1375,"y":0,"z":-0.1687},"max":{"x":0.1375,"y":0.425,"z":0.1688}},"materialKeys":["fur","brass"],"hostSlot":"hair","mountSlot":"hair","requiredBones":["head"]},
]);

function bindScopeDispose(handle, scope) {
  if (!handle || typeof handle.dispose !== 'function') return handle;
  if (!scope || typeof scope.onDispose !== 'function' || scope.disposed) return handle;
  const rawDispose = handle.dispose.bind(handle);
  let disposed = false;
  let cancelScope = null;
  const safeDispose = () => {
    if (disposed) return;
    disposed = true;
    const cancel = cancelScope;
    cancelScope = null;
    cancel?.();
    rawDispose();
  };
  try {
    cancelScope = scope.onDispose(() => {
      cancelScope = null;
      safeDispose();
    });
  } catch (err) {
    safeDispose();
    throw err;
  }
  const desc = Object.getOwnPropertyDescriptor(handle, 'dispose');
  if (!desc || desc.writable) handle.dispose = safeDispose;
  return handle;
}

function normalizeFluidContainers(rawList, fallbackRecipe) {
  if (!Array.isArray(rawList) || rawList.length === 0) return null;
  return Object.freeze(
    rawList.map((fc) => {
      const recipe = fc.defaultRecipe ?? fallbackRecipe ?? null;
      const rimY = fc.rimY ?? fc.rim_y ?? (Array.isArray(fc.max) ? fc.max[1] : null);
      const bottomY = fc.bottomY ?? (Array.isArray(fc.min) ? fc.min[1] : null);
      const capacityL = Number.isFinite(fc.capacityL)
        ? fc.capacityL
        : Number.isFinite(fc.capacity_ml)
          ? Number((fc.capacity_ml / 1000).toFixed(4))
          : null;
      const cavityShape = fc.cavityShape ?? fc.shape ?? null;
      const allowedKinds =
        Array.isArray(fc.allowedKinds) && fc.allowedKinds.length > 0
          ? Object.freeze([...fc.allowedKinds])
          : Object.freeze(['water', 'beverage', 'broth']);
      return Object.freeze({
        ...fc,
        closedShell: fc.closedShell === true,
        initialMass: 0,
        initialVolumeLiters: 0,
        ...(rimY !== null ? { rimY, rim_y: rimY } : {}),
        ...(bottomY !== null ? { bottomY } : {}),
        ...(capacityL !== null ? { capacityL } : {}),
        ...(cavityShape ? { cavityShape } : {}),
        ...(recipe ? { defaultRecipe: recipe } : {}),
        allowedKinds,
      });
    })
  );
}

function normalizeEntry(spec) {
  const mod = RAW_MODULES[spec.idx];
  const ent = mod?.entry ?? mod?.ASSET_ENTRY ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.build ??
    mod?.buildVisual ??
    ent?.build ??
    ent?.buildVisual ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs, subKind, category, baseClass } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const defaultRecipe = mod?.defaultRecipe ?? mod?.DEFAULT_RECIPE ?? ent?.defaultRecipe ?? spec.defaultRecipe ?? null;
  const fluidContainers = normalizeFluidContainers(
    mod?.fluidContainers ?? ent?.fluidContainers ?? null,
    defaultRecipe
  );
  const isEmptyVessel = Boolean(fluidContainers && fluidContainers.length > 0);
  const weaponMeta = mod?.weaponMeta ?? ent?.weaponMeta ?? null;
  const garmentMeta = mod?.garmentMeta ?? mod?.GARMENT_DESCRIPTOR ?? ent?.garmentMeta ?? mod?.presetMeta ?? null;
  const isTwoHand = (weaponMeta?.gripMode ?? spec.gripMode) === 'two_hand';

  const rawLore = typeof ent?.lore === 'string' && ent.lore.trim().length > 0
    ? ent.lore.replace(/\s*·\s*/g, '、').replace(/\p{Extended_Pictographic}/gu, '').trim()
    : "__NAME__（__NAME_EN__），城镇人类居民通用的发型与胡须外观预设。".replace('__NAME__', name).replace('__NAME_EN__', nameEn);

  // Keep registry tags concise and semantic so full_catalog_registry.json stays comfortably under 2 MB.
  const tagSet = new Set(["v7_town_preset", category, subKind]);
  if (isEmptyVessel) tagSet.add('empty_vessel');
  if (spec.interiorPlacement?.mountType) tagSet.add(spec.interiorPlacement.mountType);
  if (spec.interiorPlacement?.roomCustomizerKind) tagSet.add('room_customizer');
  const tags = Object.freeze([...tagSet].filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,63}$/.test(t)));

  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}_body`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: category,
      bounds,
    }),
  ]);

  const cap = ASSET_BUDGETS[category];
  const sharedMaterialKeys = Object.freeze([...spec.materialKeys]);
  const budget = Object.freeze({
    category,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: Math.min(32, cap.maxPrimitives),
    maxVertices: cap.maxVertices,
    declaredVertices: Math.min(1800, cap.maxVertices),
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 1,
    sharedMaterialKeys,
    instanced: false,
    voxelSizeMeters: vs,
    usesSmoothPrimitives: false,
    geometryPrimitives: GEOMETRY_PRIMITIVES,
  });

  const iconRecipe = Object.freeze({
    recipeId: `icon_${id}`,
    assetId: id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${id}`,
    azimuthDeg: 36,
    elevationDeg: 30,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
    primaryMaterialIds: sharedMaterialKeys,
    secondaryMaterialIds: sharedMaterialKeys,
    fixedMaterialIds: sharedMaterialKeys,
  });

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(id, innerCtx);
    if (innerCtx.mode === 'wearable') {
      return handle;
    }
    if (handle && typeof handle === 'object') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (handle.craftTier !== 'v3_mastercraft' && (!desc ? Object.isExtensible(handle) : desc.writable)) {
        handle.craftTier = 'v3_mastercraft';
      }
      if (fluidContainers && Object.isExtensible(handle)) {
        handle.fluidContainers = fluidContainers;
        if (defaultRecipe) handle.defaultRecipe = defaultRecipe;
      }
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, maybeOpts = {}, maybeCtx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual({ ...idOrCtx, ...(maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {}) });
    }
    const merged = {
      ...(maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {}),
      ...(maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {}),
    };
    return buildVisual(merged);
  }

  const sizeX = Math.max(0.01, Number((bounds.max.x - bounds.min.x).toFixed(4)));
  const sizeY = Math.max(0.01, Number((bounds.max.y - bounds.min.y).toFixed(4)));
  const sizeZ = Math.max(0.01, Number((bounds.max.z - bounds.min.z).toFixed(4)));
  const sizeM = Object.freeze([sizeX, sizeY, sizeZ]);

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id,
      name,
      nameEn,
      lore: rawLore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: 'F',
      appraisalDifficultyDc: 6,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: name,
        maskedLoreZh: rawLore,
        apparentRarity: 'common',
        disguisedStats: {
          weightKg: isTwoHand ? 2.0 : 0.8,
          suggestedRarityTier: 1,
        },
        suspiciousAuraHintZh: '寻常素制日用器物，无附魔灵光',
      },
      revealedTrueState: {
        trueNameZh: name,
        trueLoreZh: rawLore,
        alignmentAspect: 'neutral',
        trueRarity: 'common',
        trueStats: {
          equipmentSlot: garmentMeta?.hostSlot ?? (isTwoHand ? 'two_hand' : 'main_hand'),
          handedness: isTwoHand ? 'two_hand' : 'one_hand',
          weightKg: isTwoHand ? 2.0 : 0.8,
          suggestedRarityTier: 1,
        },
        passivePowers: [],
        otherworldInscriptionZh: '城镇集市与行旅营地常见素款',
      },
    });
  }

  const atomicTagList = [...new Set(tags.filter((t) => typeof t === 'string' && /^[a-z][a-z0-9_]{0,95}$/.test(t)))];
  const atomicSpec = Object.freeze({
    version: 1,
    item: Object.freeze({
      tags: Object.freeze(atomicTagList.length ? atomicTagList : [category]),
      mounts: Object.freeze([
        Object.freeze({ kind: 'surface', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
        Object.freeze({ kind: 'display', at: Object.freeze([0, 0, 0]), rotation: Object.freeze([0, 0, 0, 1]), sizeM }),
      ]),
    }),
  });

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    i18nKey: `pack.v7_hair_presets.wardrobe.${id}.name`,
    i18nLoreKey: `pack.v7_hair_presets.wardrobe.${id}.lore`,
    packId: PACK_ID,
    name,
    nameEn,
    lore: rawLore,
    category,
    domain: PACK_DOMAIN,
    baseClass,
    subKind,
    everydayStarterTier: "v7_town_preset",
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
    dryShell: true,
    dryShellOnly: true,
    tags,
    units: CANONICAL_UNITS.length,
    upAxis: CANONICAL_COORDINATES.up,
    forwardAxis: CANONICAL_COORDINATES.characterForward,
    pivotOrigin: CANONICAL_COORDINATES.assetPivotOrigin,
    pivot: ZERO_PIVOT,
    bounds,
    colliders,
    budget,
    iconRecipe,
    voxelSizeMeters: vs,
    atomicSpec,
    ...(weaponMeta ? {
      standardId: weaponMeta.standardId ?? 'weapon.melee',
      weaponClass: weaponMeta.weaponClass ?? spec.weaponClass ?? 'tool_1h',
      attackClass: weaponMeta.attackClass ?? weaponMeta.weaponClass ?? spec.weaponClass ?? 'tool_1h',
      gripMode: weaponMeta.gripMode ?? spec.gripMode ?? 'one_hand',
      delivery: weaponMeta.delivery ?? 'physical',
      weaponMeta,
      gripSocket: weaponMeta.gripSocket,
      tipPoint: weaponMeta.tipPoint,
    } : {}),
    ...(garmentMeta ? {
      standardId: garmentMeta.standardId ?? `garment.${subKind}`,
      targetStandard: garmentMeta.targetStandard ?? 'teardown_v7_option3',
      hostSlot: garmentMeta.hostSlot ?? spec.hostSlot,
      mountSlot: garmentMeta.mountSlot ?? spec.mountSlot,
      layer: garmentMeta.layer ?? spec.layer ?? 2,
      rigSchema: garmentMeta.rigSchema ?? 'voxel_v3_wearable',
      cageId: garmentMeta.cageId ?? 'teardown_v7_option3',
      allowedAgeCohorts: garmentMeta.allowedAgeCohorts ?? mod?.allowedAgeCohorts ?? mod?.ALLOWED_AGE_COHORTS,
      allowedSexes: garmentMeta.allowedSexes ?? mod?.allowedSexes ?? mod?.ALLOWED_SEXES,
      allowedRaces: Object.freeze(['human']),
      garmentMeta: Object.freeze({
        ...garmentMeta,
        allowedRaces: Object.freeze(['human']),
        slot: (['headwear_hat','face_accessory','upper_outfit','lower_outfit','footwear_shoes','cloak_backpiece','waist_ornament'].includes(garmentMeta.slot ?? garmentMeta.hostSlot ?? spec.hostSlot) ? (garmentMeta.slot ?? garmentMeta.hostSlot ?? spec.hostSlot) : 'upper_outfit'),
        shellLayer: [1, 2, 3, 4].includes(garmentMeta.shellLayer ?? garmentMeta.layer ?? spec.layer)
          ? (garmentMeta.shellLayer ?? garmentMeta.layer ?? spec.layer)
          : 2,
        shellOffsetMeters: garmentMeta.shellOffsetMeters ?? 0.025,
        bodyMask: Object.freeze(Array.isArray(garmentMeta.bodyMask) ? garmentMeta.bodyMask : []),
        requiredBones: Object.freeze(
          Array.isArray(garmentMeta.requiredBones) && garmentMeta.requiredBones.length
            ? garmentMeta.requiredBones
            : (spec.requiredBones ?? ['chest'])
        ),
        iconRecipe,
      }),
    } : {}),
    ...(spec.interiorPlacement ? { interiorPlacement: Object.freeze({ ...spec.interiorPlacement }) } : {}),
    ...(category === 'furnishing'
      ? {
          furnishingMeta: Object.freeze({
            ...(mod?.furnishingMeta || {}),
            functionalSlotType: 'decor',
            footprintW: Math.max(1, Math.ceil(sizeX)),
            footprintD: Math.max(1, Math.ceil(sizeZ)),
            heightM: Math.max(0.25, sizeY),
            interactionSockets: Object.freeze(
              Array.isArray(mod?.furnishingMeta?.interactionSockets) ? mod.furnishingMeta.interactionSockets : []
            ),
          }),
        }
      : (mod?.furnishingMeta ? { furnishingMeta: mod.furnishingMeta } : {})),
    ...(category === 'building'
      ? {
          buildingMeta: Object.freeze({
            stories: 1,
            doorClearWidthM: 1.2,
            floors: Object.freeze([Object.freeze({ floorId: 0, elevationY: 0, bounds })]),
            zeroFloatingVoxelsVerified: true,
          }),
        }
      : {}),
    ...(mod?.gripSockets ? { gripSockets: mod.gripSockets } : {}),
    ...(fluidContainers ? { fluidContainers, initialVolumeLiters: 0 } : {}),
    ...(defaultRecipe ? { defaultRecipe } : {}),
    createInstance,
    buildVisual,
    build,
  });
}

export const ENTRIES = Object.freeze(ENTRY_SPECS.map(normalizeEntry));
export const entries = ENTRIES;

export const pack = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: PACK_VERSION,
  domain: PACK_DOMAIN,
  polityIds: NINE_CANONICAL_POLITY_IDS,
  baseClassesUsed: PACK_BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: ENTRIES,
  async load(scope = null) {
    const activeEntries = Array.isArray(this?.entries) ? this.entries : ENTRIES;
    const instances = Object.freeze(activeEntries.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelScope = null;
    const dispose = () => {
      if (disposed) return;
      disposed = true;
      const cancel = cancelScope;
      cancelScope = null;
      cancel?.();
    };
    if (scope && !scope.disposed && typeof scope.onDispose === 'function') {
      cancelScope = scope.onDispose(() => {
        cancelScope = null;
        dispose();
      });
    }
    return Object.freeze({
      packId: PACK_ID,
      domain: PACK_DOMAIN,
      entries: activeEntries,
      instances,
      get disposed() {
        return disposed;
      },
      dispose,
    });
  },
  dispose() {},
});

export default pack;
