import { BoxGeometry, Mesh, MeshStandardMaterial } from 'three';
import { actionKey, actionNames } from '../core/creature_motion/CreatureActions.js';
import { variantNames } from '../core/creature_motion/MotionVariants.js';

const labels={...actionNames,...variantNames,fly:'飞行',scuttle:'疾行',roll:'滚动',pulse:'弹跳',trot:'快步',gallop:'疾驰',
  crouch:'蹲伏',sit:'坐下',lie_down:'躺下'};

// Keep the familiar five slots while de-duplicating the underlying action,
// including named aliases of the fifth slot. Avatar controls have their own set.
export function previewClips(handle) {
  const clips=handle.clips??['idle','walk','run','attack','special'];
  const keys=new Set();
  const choices=[];
  function add(key) {
    const resolved=actionKey(key,handle.special??clips[4]);
    const clip=resolved==='attack'?handle.variants?.attack??resolved:resolved;
    if (handle.variants?.handAction && (clip==='attack_claw_l'||clip==='attack_claw_r')) return;
    if (keys.has(clip)) return;
    keys.add(clip);
    choices.push({key:clip,label:labels[clip]??labels[key]??'特技'});
  }
  for (let i=0;i<5;i++) add(clips[i]??'special');
  const primary=choices.length;
  if (!handle.avatar) for(const key of handle.availableActions??[]) add(key);
  const fit=handle.motionFit;
  if (fit?.preset==='humanoid') {
    add('crouch');
    if (fit.anchors.some(a=>a.id==='seat')) add('sit');
    if (fit.anchors.some(a=>a.id==='back')) add('lie_down');
  }
  if (fit?.preset==='ungulate') add('trot');
  return {primary:choices.slice(0,primary),extra:choices.slice(primary)};
}

// A measuring surface in local metres, never a seat licence or an item slot.
export function postureGauge(handle,group,key,onDispose) {
  if (handle.motionFit?.preset!=='humanoid' || !['sit','lie_down'].includes(key)) return;
  const h=handle.bounds.max.y-handle.bounds.min.y;
  const lying=key==='lie_down',height=h*(lying?.22:.26);
  const geo=new BoxGeometry(h*(lying?.54:.34),height,h*(lying?1.24:.32));
  const material=new MeshStandardMaterial({color:0x746655,roughness:.86});
  const mesh=new Mesh(geo,material);
  mesh.position.set(0,height/2,lying?0:-.07*h);
  mesh.name='posture_gauge';
  group.add(mesh);
  // Context loss and page hide can detach the exhibit directly through the
  // gallery cache. An inspection aid must never be cached with that exhibit.
  let disposed=false;
  function dispose() {
    if (disposed) return;
    disposed=true;
    group.removeEventListener('removed',dispose);
    mesh.removeFromParent();
    geo.dispose();
    material.dispose();
    onDispose?.();
  }
  group.addEventListener('removed',dispose);
  return {surface:{at:[0,height,lying?-.20*h:0],normal:[0,1,0],forward:[0,0,1]},dispose};
}

export function previewTiming(handle,clip,t,surface) {
  if (['sit','lie_down','crouch'].includes(clip)) {
    const v=t%4;
    return {stage:v<1?'enter':v<3?'hold':'exit',u:v<1?v:v<3?1:v-3,surface};
  }
  if (clip.startsWith('attack_')) {
    const {windup=.4,strike=.19,recovery=.48}=handle.motionProfile??{};
    return {actionElapsed:t%(windup+strike+recovery+.24)};
  }
  return {};
}
