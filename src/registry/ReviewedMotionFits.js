// Migration records for measured legacy rigs. These are visual
// observations in bone-local metres, never a species lookup or ride policy.
// Replace a record with the author's motionFit when the rig is re-sculpted.
import { resolveCanonicalAssetId } from '../content/packs/AssetIdAliases.js';

const frame = {up:[0,1,0],forward:[0,0,1]};
const anchor = (id,bone,at) => ({id,bone,at,...frame});

// Locked Prototype v7 Teardown humanoid skeletal reference (3.125cm body, 1.5625cm C-grip hands, 1.25cm Option-3 head).
export const V7_TEARDOWN_HUMANOID_CALIBRATION = Object.freeze({
  specVersion: 'v7_teardown_27b',
  referenceStatureM: 1.714,
  pitchesM: Object.freeze({ body: 0.03125, handCgrip: 0.015625, headOption3: 0.0125 }),
  landmarkRatios: Object.freeze({
    sole: 0.0, ankle: 0.060, knee: 0.264, hip: 0.465, pelvis: 0.540,
    spine: 0.620, chest: 0.720, upperArm: 0.808, shoulder: 0.825,
    neck: 0.840, head: 0.870, crown: 1.000,
  }),
  cgripPalmPocketM: Object.freeze({
    'grip.L': Object.freeze([0.015625, -0.0625, 0.015625]),
    'grip.R': Object.freeze([-0.015625, -0.0625, 0.015625]),
  }),
  maxGroundedIdleBobMm: 2.0,
});
const records = {
  c5_fau_forest_spotted_deer: {
    preset:'ungulate', distal:'paw', soles:[[.0073,-.029,.0217],[0,-.0435,.029]],
    muzzles:[[.0073,-.02175,.2465],[.0145,-.0145,.261]],
  },
  c2_rc_race_morningstar_human: {
    preset:'humanoid', distal:'foot', soles:[[.009,-.126,.045],[.018,-.144,.036]],
  },
  c2_mon_colonial_living_plate_armor: {
    preset:'humanoid', distal:'foot', soles:[[.008,-.112,.048],[0,-.112,.08]],
  },
  c2_fauna_bramble_wild_boar: {
    preset:'ungulate', soles:[[.008,-.144,.024],[.016,-.144,.032]],
    muzzles:[[.008,-.048,.320],[.016,-.048,.336]],
  },
  c8_rnch_banded_wash_raccoon: {
    preset:'plantigrade', distal:'paw',
    soles:[[.00475,-.0285,.01425],[0,-.0285,.0285]],
    hind:[[.00475,-.0475,.019],[0,-.0475,.0285]],
  },
  c2_fauna_mountain_brown_bear: {
    preset:'heavy', soles:[[0,-.26,.12],[0,-.26,.08]],
  },
  c2_fauna_northern_grey_wolf: {
    preset:'canid', soles:[[.008,-.208,.08],[0,-.224,.08]],
    hind:[[.008,-.208,-.016],[0,-.224,-.016]],
  },
  c6_mnt_dapple_saddle_horse: {
    preset:'ungulate', distal:'hoof', soles:[[.01,-.12,.03],[0,-.12,.04]],
    anchors:[anchor('muzzle','head',[.01,-.12,.46]),anchor('seat','torso',[.01,.34,.20])],
  },
  cfam_skeleton_crypt_warden: {
    preset:'humanoid', distal:'foot', soles:[[.0075,-.09,.06],[0,-.09,.045]],
    anchors:[anchor('seat','pelvis',[0,-.135,0]),anchor('back','torso',[0,.20,-.09])],
  },
  cfam_slime_mire_gel: {
    preset:'gel', soles:[[0,0,0],[0,0,0]],
  },
};

// Compatibility only. New creatures name their response in motionProfile.
// Exact visual IDs keep a similar name from opting a different rig in.
const hearing = new Map([
  ['deer',['c5_fau_forest_spotted_deer','c2_fauna_forest_sika_deer','c4_wildlife_deer']],
  ['hare',['c5_fau_meadow_brown_hare','c2_fauna_meadow_grey_hare','c10_amb_thicket_grey_hare',
    'c8_rnch_short_ear_meadow_rabbit','c4_wildlife_hare']],
  ['hound',['cfam_hound_domestic_companion','c2_pet_border_shepherd_dog','c2_pet_golden_retriever_hound',
    'c2_pet_frost_husky_sled_dog','c5_pet_courtyard_yellow_hound','c8_rnch_homestead_sheepdog',
    'c6_mnt_short_leg_hound','c9_pet_blacknose_truffle_hound']],
  ['cat',['cfam_cat_mouser_domestic','c2_pet_calico_mouser_cat','c2_pet_orange_tabby_hearth_cat',
    'c5_pet_hearth_ginger_cat','c6_mnt_tabby_hearth_cat','c9_pet_hearth_tabby_cat','c10_amb_striped_leopard_cat']],
].flatMap(([habit,ids])=>ids.map(id=>[id,habit])));

export function reviewedMotionTraits(id,joints) {
  const origin=(name,...xyz)=>xyz.every((n,i)=>joints[name]?.origin?.[i]===n);
  if (id==='c2_mon_colonial_living_plate_armor' && origin('arm_R_lower',18,57,2))
    return {handAction:'sword',shield:true};
  if (id==='c2_mon_sporelight_walking_myconid_guard' && origin('arm_R_lower',20,38,3))
    return {handAction:'spear',shield:true};
  if (id==='c2_mon_treasure_chest_hermit_mimic' && origin('head',0,28,-11) &&
      origin('jaw',0,24,4) && joints.jaw.parentId==='torso' && joints.head.parentId==='torso')
    return {coffer:true};
  if (id==='c5_fau_forest_spotted_deer' && origin('head',0,53,23) && origin('pelvis',0,33,-15))
    return {hearing:'deer',browseAt:[0,.06,.45]};
  return {hearing:hearing.get(resolveCanonicalAssetId(id))};
}

export function reviewedMotionFit(id,joints,step) {
  if (!Object.hasOwn(records,id) || (step!==1 && step!==2)) return;
  const {preset,distal,soles,hind=soles,anchors:baseAnchors=[],muzzles}=records[id];
  const anchors=muzzles?[...baseAnchors,anchor('muzzle','head',muzzles[step-1])]:baseAnchors;
  const ids=preset==='gel'?['base']:preset==='humanoid'?['L','R']:['FL','FR','BL','BR'];
  const contacts=ids.map(id=>{
    const chain=id==='base'?['torso']:['leg_'+id+'_upper','leg_'+id+'_lower'];
    if (distal) chain.push(distal+'_'+id);
    return {...frame,id,chain,at:(id.startsWith('B')?hind:soles)[step-1]};
  });
  // Do not attach the calibration to a replacement that changed its skeleton.
  for (const {chain,at} of contacts) {
    let y=at[1],node=joints[chain.at(-1)];
    if (!node || chain.some((name,i)=>!joints[name] || (i && joints[name].parentId!==chain[i-1]))) return;
    while (node) { y+=node.pivotLocal.y; node=joints[node.parentId]; }
    if (Math.abs(y)>1e-5) return;
  }
  if (anchors.every(a=>joints[a.bone])) return {version:1,preset,contacts,anchors};
}
