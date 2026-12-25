/**
 * @file src/content/packs/biomes/landform_local_details/index.js
 * Lazy zero-Three.js aggregation pack (`pack_landform_local_details`, 42 dry-shell true-scale local landform details across seven geological families, BLD-LANDFORM-DETAIL-42).
 */

import {
  ASSET_BUDGETS,
  CANONICAL_COORDINATES,
  CANONICAL_UNITS,
  CONTRACT_VERSION,
} from '../../../../contracts/validators.js';
import { PlaceableInteriorFurnishingBase } from '../../../../registry/PolymorphicBaseClasses.js';
import * as _m0 from './lf_det_coastal_driftwood_tide_line_boulders.js';
import * as _m1 from './lf_det_coastal_intertidal_barnacle_bench.js';
import * as _m2 from './lf_det_coastal_salt_pitted_honeycomb_rock.js';
import * as _m3 from './lf_det_coastal_sea_stack_pillar_base.js';
import * as _m4 from './lf_det_coastal_shingle_storm_berm_ridge.js';
import * as _m5 from './lf_det_coastal_wave_notched_cliff_foot.js';
import * as _m6 from './lf_det_erosion_alluvial_boulder_fan.js';
import * as _m7 from './lf_det_erosion_dry_gully_check_ledge.js';
import * as _m8 from './lf_det_erosion_layered_sandstone_hoodoo.js';
import * as _m9 from './lf_det_erosion_river_cobble_point_bar.js';
import * as _m10 from './lf_det_erosion_striated_canyon_buttress.js';
import * as _m11 from './lf_det_erosion_undercut_shale_overhang.js';
import * as _m12 from './lf_det_glacial_alpine_lichen_scree_berm.js';
import * as _m13 from './lf_det_glacial_crescent_moraine_boulder_pile.js';
import * as _m14 from './lf_det_glacial_frost_shattered_slate_talus.js';
import * as _m15 from './lf_det_glacial_ice_wedged_granite_split.js';
import * as _m16 from './lf_det_glacial_roche_moutonnee_hump.js';
import * as _m17 from './lf_det_glacial_striated_glacial_erratic.js';
import * as _m18 from './lf_det_hydrothermal_banded_geyserite_apron.js';
import * as _m19 from './lf_det_hydrothermal_dry_travertine_rim_terrace.js';
import * as _m20 from './lf_det_hydrothermal_fumarole_cone_crusted_dry.js';
import * as _m21 from './lf_det_hydrothermal_mineral_crust_stepped_lip.js';
import * as _m22 from './lf_det_hydrothermal_silica_sinter_mound_dry.js';
import * as _m23 from './lf_det_impact_impact_melt_crust_ledge.js';
import * as _m24 from './lf_det_impact_radial_fissure_marker_rock.js';
import * as _m25 from './lf_det_impact_shatter_cone_outcrop.js';
import * as _m26 from './lf_det_impact_shocked_breccia_slab.js';
import * as _m27 from './lf_det_impact_terraced_ejecta_boulder.js';
import * as _m28 from './lf_det_impact_vitreous_tektite_ridge.js';
import * as _m29 from './lf_det_karst_dry_sinkhole_rim_rock.js';
import * as _m30 from './lf_det_karst_fluted_rillenkarren_slab.js';
import * as _m31 from './lf_det_karst_limestone_karst_pinnacle.js';
import * as _m32 from './lf_det_karst_mossy_fissure_pavement_block.js';
import * as _m33 from './lf_det_karst_natural_limestone_arch_mini.js';
import * as _m34 from './lf_det_karst_stalagmite_cave_portal_frame.js';
import * as _m35 from './lf_det_volcanic_basalt_column_cluster.js';
import * as _m36 from './lf_det_volcanic_lava_tube_arch_mouth.js';
import * as _m37 from './lf_det_volcanic_obsidian_dyke_outcrop.js';
import * as _m38 from './lf_det_volcanic_pumice_scree_apron.js';
import * as _m39 from './lf_det_volcanic_scoria_boulder_field.js';
import * as _m40 from './lf_det_volcanic_sulfur_vent_chimney_dry.js';
import * as _m41 from './lf_det_hydrothermal_iron_ochre_seep_ledge_dry.js';

export const PACK_ID = 'pack_landform_local_details';
export const PACK_VERSION = '1.0.0';
export const PACK_DOMAIN = 'biomes';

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

export const PACK_BASE_CLASSES_USED = Object.freeze(['PlaceableInteriorFurnishingBase']);

const CATEGORY = 'prop';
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
  _m38,
  _m39,
  _m40,
  _m41,
]);

const ENTRY_SPECS = Object.freeze([
  {"idx":0,"id":"lf_det_coastal_driftwood_tide_line_boulders","name":"高潮线浮木与海礁堆","nameEn":"Coastal Driftwood Tide Line Boulders","vs":0.0625,"subGroup":"coastal","bounds":{"min":{"x":-2.7188,"y":0,"z":-1.75},"max":{"x":2.7188,"y":1.5625,"z":1.75}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":1,"id":"lf_det_coastal_intertidal_barnacle_bench","name":"潮间带藤壶阶梯岩台","nameEn":"Coastal Intertidal Barnacle Bench","vs":0.0625,"subGroup":"coastal","bounds":{"min":{"x":-2.625,"y":0,"z":-1.8125},"max":{"x":2.625,"y":1.4375,"z":1.8125}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":2,"id":"lf_det_coastal_salt_pitted_honeycomb_rock","name":"盐风化蜂窝海蚀岩","nameEn":"Coastal Salt Pitted Honeycomb Rock","vs":0.0625,"subGroup":"coastal","bounds":{"min":{"x":-1.7188,"y":0,"z":-1.4375},"max":{"x":1.7188,"y":2.8125,"z":1.4375}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":3,"id":"lf_det_coastal_sea_stack_pillar_base","name":"海蚀残柱礁石基座","nameEn":"Coastal Sea Stack Pillar Base","vs":0.0625,"subGroup":"coastal","bounds":{"min":{"x":-1.9063,"y":0,"z":-1.75},"max":{"x":1.9063,"y":4.125,"z":1.75}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":4,"id":"lf_det_coastal_shingle_storm_berm_ridge","name":"风暴砾石海滩高脊","nameEn":"Coastal Shingle Storm Berm Ridge","vs":0.0625,"subGroup":"coastal","bounds":{"min":{"x":-2.8438,"y":0,"z":-1.8438},"max":{"x":2.8438,"y":1.4375,"z":1.8438}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":5,"id":"lf_det_coastal_wave_notched_cliff_foot","name":"海蚀凹槽崖脚基岩","nameEn":"Coastal Wave Notched Cliff Foot","vs":0.0625,"subGroup":"coastal","bounds":{"min":{"x":-2.1563,"y":0,"z":-1.375},"max":{"x":2.1563,"y":3.3125,"z":1.375}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":6,"id":"lf_det_erosion_alluvial_boulder_fan","name":"山前冲积砾石扇堆","nameEn":"Alluvial Boulder Fan","vs":0.0625,"subGroup":"erosion","bounds":{"min":{"x":-2.75,"y":0,"z":-2.2188},"max":{"x":2.75,"y":2.0625,"z":2.2188}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":7,"id":"lf_det_erosion_dry_gully_check_ledge","name":"干沟阶梯岩槛断坎","nameEn":"Erosion Dry Gully Check Ledge","vs":0.0625,"subGroup":"erosion","bounds":{"min":{"x":-2.75,"y":0,"z":-2.4375},"max":{"x":2.75,"y":3.1875,"z":2.4375}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":8,"id":"lf_det_erosion_layered_sandstone_hoodoo","name":"层理红砂岩风蚀石柱","nameEn":"Layered Sandstone Hoodoo","vs":0.0625,"subGroup":"erosion","bounds":{"min":{"x":-1.9063,"y":0,"z":-1.7813},"max":{"x":1.9063,"y":4.8125,"z":1.7813}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":9,"id":"lf_det_erosion_river_cobble_point_bar","name":"干涸河湾卵石浅滩堆","nameEn":"Dry River Cobble Point Bar","vs":0.0625,"subGroup":"erosion","bounds":{"min":{"x":-2.3438,"y":0,"z":-1.5313},"max":{"x":2.3438,"y":1.8125,"z":1.5313}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":10,"id":"lf_det_erosion_striated_canyon_buttress","name":"水平条纹峡谷岩扶壁","nameEn":"Erosion Striated Canyon Buttress","vs":0.0625,"subGroup":"erosion","bounds":{"min":{"x":-2.5,"y":0,"z":-2},"max":{"x":2.5,"y":5.8125,"z":2}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":11,"id":"lf_det_erosion_undercut_shale_overhang","name":"水蚀掏空页岩悬檐","nameEn":"Undercut Shale Overhang","vs":0.0625,"subGroup":"erosion","bounds":{"min":{"x":-2.25,"y":0,"z":-1.7813},"max":{"x":2.25,"y":3.75,"z":1.7813}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":12,"id":"lf_det_glacial_alpine_lichen_scree_berm","name":"高山地衣碎石冰碛堤","nameEn":"Glacial Alpine Lichen Scree Berm","vs":0.0625,"subGroup":"glacial","bounds":{"min":{"x":-2.375,"y":0,"z":-1.2188},"max":{"x":2.375,"y":1.625,"z":1.2188}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":13,"id":"lf_det_glacial_crescent_moraine_boulder_pile","name":"弧形终碛冰碛石堆","nameEn":"Glacial Crescent Moraine Boulder Pile","vs":0.0625,"subGroup":"glacial","bounds":{"min":{"x":-3,"y":0,"z":-1.9063},"max":{"x":3,"y":2.125,"z":1.9063}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":14,"id":"lf_det_glacial_frost_shattered_slate_talus","name":"冻融崩解板岩碎石坡","nameEn":"Glacial Frost Shattered Slate Talus","vs":0.0625,"subGroup":"glacial","bounds":{"min":{"x":-1.7813,"y":0,"z":-1.5313},"max":{"x":1.7813,"y":2.4375,"z":1.5313}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":15,"id":"lf_det_glacial_ice_wedged_granite_split","name":"冰楔劈裂花岗岩块","nameEn":"Glacial Ice Wedged Granite Split","vs":0.0625,"subGroup":"glacial","bounds":{"min":{"x":-1.8125,"y":0,"z":-1.625},"max":{"x":1.8125,"y":2.5,"z":1.625}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":16,"id":"lf_det_glacial_roche_moutonnee_hump","name":"羊背石磨光冰蚀岩丘","nameEn":"Glacial Roche Moutonnee Hump","vs":0.0625,"subGroup":"glacial","bounds":{"min":{"x":-2.2188,"y":0,"z":-1.5313},"max":{"x":2.2188,"y":2.1875,"z":1.5313}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":17,"id":"lf_det_glacial_striated_glacial_erratic","name":"冰川擦痕漂砾巨石","nameEn":"Glacial Striated Glacial Erratic","vs":0.0625,"subGroup":"glacial","bounds":{"min":{"x":-2.5,"y":0,"z":-1.9063},"max":{"x":2.5,"y":2.5,"z":1.9063}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":18,"id":"lf_det_hydrothermal_banded_geyserite_apron","name":"条带间歇泉华岩裙","nameEn":"Hydrothermal Banded Geyserite Apron","vs":0.0625,"subGroup":"hydrothermal","bounds":{"min":{"x":-2.625,"y":0,"z":-2.375},"max":{"x":2.625,"y":1.4375,"z":2.375}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":19,"id":"lf_det_hydrothermal_dry_travertine_rim_terrace","name":"干式阶梯钙华泉台边沿","nameEn":"Hydrothermal Dry Travertine Rim Terrace","vs":0.0625,"subGroup":"hydrothermal","bounds":{"min":{"x":-2.4375,"y":0,"z":-2.1563},"max":{"x":2.4375,"y":1.9375,"z":2.1563}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":20,"id":"lf_det_hydrothermal_fumarole_cone_crusted_dry","name":"干式硫盐结壳喷气锥","nameEn":"Hydrothermal Fumarole Cone Crusted Dry","vs":0.0625,"subGroup":"hydrothermal","bounds":{"min":{"x":-1.5625,"y":0,"z":-1.5938},"max":{"x":1.5625,"y":3.375,"z":1.5938}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":21,"id":"lf_det_hydrothermal_mineral_crust_stepped_lip","name":"矿盐结晶阶状泉唇","nameEn":"Hydrothermal Mineral Crust Stepped Lip","vs":0.0625,"subGroup":"hydrothermal","bounds":{"min":{"x":-2.2188,"y":0,"z":-1.6875},"max":{"x":2.2188,"y":1.75,"z":1.6875}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":22,"id":"lf_det_hydrothermal_silica_sinter_mound_dry","name":"干式硅华喷泉丘壳","nameEn":"Hydrothermal Silica Sinter Mound Dry","vs":0.0625,"subGroup":"hydrothermal","bounds":{"min":{"x":-1.9688,"y":0,"z":-1.9063},"max":{"x":1.9688,"y":2.375,"z":1.9063}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":23,"id":"lf_det_impact_impact_melt_crust_ledge","name":"星陨熔壳阶状岩台","nameEn":"Impact Melt Crust Ledge","vs":0.0625,"subGroup":"impact","bounds":{"min":{"x":-2.375,"y":0,"z":-1.5313},"max":{"x":2.375,"y":1.9375,"z":1.5313}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":24,"id":"lf_det_impact_radial_fissure_marker_rock","name":"放射裂隙玄岩标石","nameEn":"Radial-Fissure Impact Marker Rock","vs":0.0625,"subGroup":"impact","bounds":{"min":{"x":-1.9063,"y":0,"z":-1.875},"max":{"x":1.9063,"y":3.5625,"z":1.875}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":25,"id":"lf_det_impact_shatter_cone_outcrop","name":"星陨震裂锥岩层露头","nameEn":"Impact Shatter Cone Outcrop","vs":0.0625,"subGroup":"impact","bounds":{"min":{"x":-2.125,"y":0,"z":-1.5313},"max":{"x":2.125,"y":2.9375,"z":1.5313}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":26,"id":"lf_det_impact_shocked_breccia_slab","name":"冲击角砾大块岩板","nameEn":"Impact Shocked Breccia Slab","vs":0.0625,"subGroup":"impact","bounds":{"min":{"x":-2.0313,"y":0,"z":-1.4375},"max":{"x":2.0313,"y":2.6875,"z":1.4375}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":27,"id":"lf_det_impact_terraced_ejecta_boulder","name":"阶梯溅射带巨砾组","nameEn":"Impact Terraced Ejecta Boulder","vs":0.0625,"subGroup":"impact","bounds":{"min":{"x":-2.0938,"y":0,"z":-1.625},"max":{"x":2.0938,"y":2.6875,"z":1.625}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":28,"id":"lf_det_impact_vitreous_tektite_ridge","name":"熔融玻璃陨石脊","nameEn":"Impact Vitreous Tektite Ridge","vs":0.0625,"subGroup":"impact","bounds":{"min":{"x":-2.2188,"y":0,"z":-1.25},"max":{"x":2.2188,"y":3.0625,"z":1.25}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":29,"id":"lf_det_karst_dry_sinkhole_rim_rock","name":"干涸天坑边缘崩岩","nameEn":"Karst Dry Sinkhole Rim Rock","vs":0.0625,"subGroup":"karst","bounds":{"min":{"x":-2.625,"y":0,"z":-2.25},"max":{"x":2.625,"y":3.5,"z":2.25}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":30,"id":"lf_det_karst_fluted_rillenkarren_slab","name":"溶沟纵纹石灰岩斜板","nameEn":"Karst Fluted Rillenkarren Slab","vs":0.0625,"subGroup":"karst","bounds":{"min":{"x":-2.25,"y":0,"z":-2},"max":{"x":2.25,"y":2.4375,"z":2}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":31,"id":"lf_det_karst_limestone_karst_pinnacle","name":"溶蚀灰岩喀斯特尖峰","nameEn":"Karst Limestone Karst Pinnacle","vs":0.0625,"subGroup":"karst","bounds":{"min":{"x":-2.0938,"y":0,"z":-1.8125},"max":{"x":2.0938,"y":5.6875,"z":1.8125}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":32,"id":"lf_det_karst_mossy_fissure_pavement_block","name":"青苔裂隙石林岩块","nameEn":"Karst Mossy Fissure Pavement Block","vs":0.0625,"subGroup":"karst","bounds":{"min":{"x":-2.2813,"y":0,"z":-2.0625},"max":{"x":2.2813,"y":2.8125,"z":2.0625}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":33,"id":"lf_det_karst_natural_limestone_arch_mini","name":"灰岩天生小石桥拱","nameEn":"Karst Natural Limestone Arch Mini","vs":0.0625,"subGroup":"karst","bounds":{"min":{"x":-3,"y":0,"z":-1.4375},"max":{"x":3,"y":4.4375,"z":1.4375}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":34,"id":"lf_det_karst_stalagmite_cave_portal_frame","name":"溶洞口钟乳石笋岩框","nameEn":"Karst Stalagmite Cave Portal Frame","vs":0.0625,"subGroup":"karst","bounds":{"min":{"x":-2.875,"y":0,"z":-1.3125},"max":{"x":2.875,"y":4.8125,"z":1.3125}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":35,"id":"lf_det_volcanic_basalt_column_cluster","name":"火山六棱玄武岩柱簇","nameEn":"Volcanic Basalt Column Cluster","vs":0.0625,"subGroup":"volcanic","bounds":{"min":{"x":-1.9375,"y":0,"z":-2.1563},"max":{"x":1.9375,"y":3.625,"z":2.1563}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":36,"id":"lf_det_volcanic_lava_tube_arch_mouth","name":"冷凝固结熔岩管拱口","nameEn":"Volcanic Lava Tube Arch Mouth","vs":0.0625,"subGroup":"volcanic","bounds":{"min":{"x":-3.0625,"y":0,"z":-2.4688},"max":{"x":3.0625,"y":4.375,"z":2.4688}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":37,"id":"lf_det_volcanic_obsidian_dyke_outcrop","name":"黑曜石岩脉露头","nameEn":"Volcanic Obsidian Dyke Outcrop","vs":0.0625,"subGroup":"volcanic","bounds":{"min":{"x":-2.25,"y":0,"z":-1.4688},"max":{"x":2.25,"y":3.25,"z":1.4688}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":38,"id":"lf_det_volcanic_pumice_scree_apron","name":"浮石碎屑坡脚堆裙","nameEn":"Volcanic Pumice Scree Apron","vs":0.0625,"subGroup":"volcanic","bounds":{"min":{"x":-2.6875,"y":0,"z":-2.375},"max":{"x":2.6875,"y":2.125,"z":2.375}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":39,"id":"lf_det_volcanic_scoria_boulder_field","name":"赤红熔渣角砾岩堆","nameEn":"Volcanic Scoria Boulder Field","vs":0.0625,"subGroup":"volcanic","bounds":{"min":{"x":-2.5625,"y":0,"z":-2.1563},"max":{"x":2.5625,"y":1.875,"z":2.1563}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":40,"id":"lf_det_volcanic_sulfur_vent_chimney_dry","name":"干式硫华喷气岩囱","nameEn":"Volcanic Sulfur Vent Chimney Dry","vs":0.0625,"subGroup":"volcanic","bounds":{"min":{"x":-1.5313,"y":0,"z":-1.4688},"max":{"x":1.5313,"y":3.6875,"z":1.4688}},"materialKeys":["stone","soil","foliage","sand"]},
  {"idx":41,"id":"lf_det_hydrothermal_iron_ochre_seep_ledge_dry","name":"铁赭色矿质渗岩干台","nameEn":"Dry Iron Ochre Seep Ledge","vs":0.0625,"subGroup":"hydrothermal","bounds":{"min":{"x":-2.0313,"y":0,"z":-1.6563},"max":{"x":2.0313,"y":1.625,"z":1.6563}},"materialKeys":["stone","soil","sand","glaze"]}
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

function normalizeEntry(spec) {
  const mod = RAW_MODULES[spec.idx];
  const ent = mod?.entry ?? (mod?.default && typeof mod.default === 'object' ? mod.default : {});
  const rawBuild =
    mod?.buildVisual ??
    mod?.build ??
    ent?.buildVisual ??
    ent?.build ??
    (typeof mod?.default === 'function' ? mod.default : null);
  const { id, name, nameEn, vs } = spec;
  const bounds = Object.freeze({
    min: Object.freeze({ ...spec.bounds.min }),
    max: Object.freeze({ ...spec.bounds.max }),
  });
  const widthM = Math.max(0.25, bounds.max.x - bounds.min.x);
  const heightM = Math.max(0.25, bounds.max.y - bounds.min.y);
  const depthM = Math.max(0.25, bounds.max.z - bounds.min.z);
  const lore = `${name}（${nameEn}），局部地貌细节，按 ${vs}m 微体素精雕，干式空壳，可直接贴地或贴墙摆放。`;
  const tags = Object.freeze(['landform_local_details', 'bld_landform_detail_42', 'prop', spec.subGroup]);
  const colliders = Object.freeze([
    Object.freeze({
      id: `col_${id}`,
      kind: 'aabb',
      layerMask: 1,
      isTrigger: false,
      ownerId: id,
      floorId: 0,
      revision: 1,
      tag: 'prop',
      bounds,
    }),
  ]);
  const cap = ASSET_BUDGETS[CATEGORY];
  const budget = Object.freeze({
    category: CATEGORY,
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: cap.maxPrimitives,
    declaredPrimitives: 48,
    maxVertices: cap.maxVertices,
    declaredVertices: 2400,
    maxDrawCalls: cap.maxDrawCalls,
    declaredDrawCalls: 2,
    sharedMaterialKeys: Object.freeze([...spec.materialKeys]),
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
    azimuthDeg: 38,
    elevationDeg: 28,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: TINT_CHANNELS,
  });
  const fluidContainers = mod?.fluidContainers ?? ent?.fluidContainers ?? mod?.FLUID_CONTAINERS ?? null;
  const fluidSources = mod?.fluidSources ?? ent?.fluidSources ?? null;
  const hydroRotors = mod?.hydroRotors ?? ent?.hydroRotors ?? null;

  function buildVisual(ctx = {}) {
    if (ctx === null || typeof ctx !== 'object' || Array.isArray(ctx)) {
      throw new TypeError(`buildVisual context for "${id}" must be an object`);
    }
    const { scope, ...innerCtx } = ctx;
    const handle = rawBuild(innerCtx);
    if (handle && typeof handle === 'object' && handle.craftTier !== 'v3_mastercraft') {
      const desc = Object.getOwnPropertyDescriptor(handle, 'craftTier');
      if (!desc ? Object.isExtensible(handle) : desc.writable) handle.craftTier = 'v3_mastercraft';
    }
    return bindScopeDispose(handle, scope);
  }

  function build(idOrCtx = id, ctx = {}) {
    if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
      return buildVisual(idOrCtx);
    }
    return buildVisual(ctx);
  }

  function createInstance() {
    return new PlaceableInteriorFurnishingBase({
      id,
      name,
      nameEn,
      lore,
      icon: iconRecipe.recipeId,
      tags: [...tags],
      functionalSlotType: 'decor',
      footprintW: Math.max(1, Math.ceil(widthM)),
      footprintD: Math.max(1, Math.ceil(depthM)),
      heightM,
      voxelSize: vs,
      requiresFrontAccessClearance: false,
    });
  }

  return Object.freeze({
    contractVersion: CONTRACT_VERSION,
    id,
    packId: PACK_ID,
    name,
    nameEn,
    lore,
    category: CATEGORY,
    domain: PACK_DOMAIN,
    baseClass: 'PlaceableInteriorFurnishingBase',
    craftTier: 'v3_mastercraft',
    hasBakedAO: true,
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
    ...(fluidContainers ? { fluidContainers } : {}),
    ...(fluidSources ? { fluidSources } : {}),
    ...(hydroRotors ? { hydroRotors } : {}),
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
