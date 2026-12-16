import { Group } from 'three';

export async function liveExemplar(id) {
  if (id==='exemplar_arcade') return {
    id,name:'泉廊构件样板',category:'building',craftTier:'v3_mastercraft',
    lore:'观察拱脚承重、楔石分缝、檐下挑梁与饮水槽。此为局部构件，不计入建筑包。',
    buildVisual:(await import('./ArcadeStudy.js')).buildArcadeStudy,
  };
  const slime = id === 'exemplar_slime';
  if (!slime && id !== 'exemplar_wearable_avatar') return null;
  const build = slime
    ? (await import('../core/creature_motion/SlimeExemplar.js')).buildSlimeExemplar
    : (await import('../avatar/WearableAvatarExemplar.js')).buildWearableAvatarExemplar;
  return {
    id, name:slime ? '潮沼史莱姆' : '港灯巡守', category:'creature', craftTier:'v3_mastercraft',
    lore:slime ? '透过凝胶观察悬浮的发光核心和气泡。' : '切换穿戴和陈列，检查护臂、提灯与披风。',
    buildVisual(ctx) {
      const h = build(ctx);
      h.nativePreview = true;
      h.craftTier = 'v3_mastercraft';
      return h;
    },
  };
}

// Native rigs own their geometry, materials and shader bindings. Only borrow them for inspection.
export function borrowPreview(handle, wireframe, analyze) {
  const group = new Group();
  group.add(handle.group);
  const geometries = [], original = new Map();
  const stats = {totalVertices:0,totalTriangles:0,drawCalls:0};
  handle.group.traverseVisible(node => {
    if (!node.isMesh || node.userData.isShadowProxy) return;
    const {geometry,material} = node;
    if (!original.has(material)) original.set(material,material.wireframe);
    material.wireframe = wireframe;
    geometries.push(geometry);
    const n = geometry.attributes.position.count;
    const instances = node.isInstancedMesh ? node.count : 1;
    stats.totalVertices += n * instances;
    stats.totalTriangles += (geometry.index?.count ?? n) * instances / 3;
    stats.drawCalls++;
  });
  return {
    group, stats, geometries, isDataOnly:false, aoAnalysis:analyze(geometries),
    syncPose() {},
    dispose() {
      for (const [material,value] of original) material.wireframe = value;
      group.remove(handle.group);
    },
  };
}

export const avatarLabels = {
  guard:'格挡', parry:'招架', dodge:'闪避', cast:'施法', crouch:'蹲伏', turn:'转身', raise_arms:'举臂',
  attack_bite:'直击', attack_claw_l:'左斩', attack_claw_r:'右斩', attack_tail_sweep:'横扫',
  attack_charge:'突进', attack_pounce:'跃击', attack_wing_gust:'推击', attack_breach_slam:'重击',
};
