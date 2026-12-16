// Migration records for the seven measured Batch 2 rigs. These are visual
// observations in bone-local metres, never a species lookup or ride policy.
// Replace a record with the author's motionFit when the rig is re-sculpted.
const frame = {up:[0,1,0],forward:[0,0,1]};
const anchor = (id,bone,at) => ({id,bone,at,...frame});
const records = {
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
