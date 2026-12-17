import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_nightvision_cateye_tonic';

// 夜视猫眼秘剂瓶 — 炼金珍品翡翠金瞳夜视药剂（VS = 1/128 m/voxel，宽约 0.29 m，高约 0.45 m）
const DIM_X = 50;
const DIM_Y = 60;
const DIM_Z = 34;
const VS = 1 / 128; // 0.0078125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'relic_artifact',
      'alchemy_elixir',
      'nightvision_tonic',
      'cateye_potion',
      'crystal_flask',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.2891, 0.4531, 0.1484]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.2891, 0.4531, 0.1484]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'alchemy_elixir',
  role: 'precious_artifact',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_cateye_tonic',
      role: 'inspect_artifact',
      actionId: 'examine_elixir',
      at: Object.freeze([0, 0.22, 0.22]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 25;
  const cy = 25; // 扁圆猫眼瓶身圆心
  const cz = 17;

  // 立即求值的 20 色材质色板（双面凸棱水晶 / 金绿实体药液 / 猫眼琥珀金竖瞳 / 锻铜新月爪托与刻度环 / 黑蜡瓶塞）
  const CRYSTAL_BRIGHT = paint('ashlar', 0xf0fff7)(0, 0, 0);
  const CRYSTAL_CLEAR = paint('ashlar', 0xc9f2de)(0, 0, 0);
  const CRYSTAL_JADE = paint('ashlar', 0x94d9b9)(0, 0, 0);

  const TONIC_DEEP = paint('ashlar', 0x0e472b)(0, 0, 0);
  const TONIC_EMERALD = paint('ashlar', 0x1d7a42)(0, 0, 0);
  const TONIC_BRIGHT = paint('ashlar', 0x4ca832)(0, 0, 0);
  const TONIC_CHARTREUSE = paint('ashlar', 0x99cc29)(0, 0, 0);
  const PUPIL_RIM = paint('ashlar', 0x162413)(0, 0, 0);

  const PUPIL_CORE = 0xfff8bf;
  const PUPIL_AMBER = 0xffbd1f;
  const GLOW_GOLD = 0xe8d935;
  const GLOW_LIME = 0x7ef542;

  const BRONZE_BRIGHT = paint('metal', 0xf0cc7a)(0, 0, 0);
  const BRONZE_GOLD = paint('metal', 0xc99840)(0, 0, 0);
  const BRONZE_MID = paint('metal', 0x966b28)(0, 0, 0);
  const BRONZE_DARK = paint('metal', 0x634517)(0, 0, 0);
  const BRONZE_SHADE = paint('metal', 0x3d290c)(0, 0, 0);

  const WAX_HIGH = paint('ashlar', 0x45434d)(0, 0, 0);
  const WAX_BLACK = paint('ashlar', 0x242329)(0, 0, 0);
  const WAX_DEEP = paint('ashlar', 0x121115)(0, 0, 0);

  const MAT_MATTE = 'matte_voxel';
  const MAT_CRYSTAL = 'translucent_crystal';
  const MAT_BRONZE = 'metallic_forged';
  const MAT_RUNE = 'emissive_rune';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_MATTE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // 6 邻接正交桥接，防止外圈刻度环与新月爪尖出现孤立体素
  const bridgeOrtho = (x0, y0, z0, x1, y1, z1, col, mat) => {
    let x = x0;
    let y = y0;
    let z = z0;
    while (x !== x1 || y !== y1 || z !== z1) {
      if (x !== x1) x += x < x1 ? 1 : -1;
      else if (y !== y1) y += y < y1 ? 1 : -1;
      else if (z !== z1) z += z < z1 ? 1 : -1;
      setVox(x, y, z, col, mat);
    }
  };

  // 1. 锻铜新月爪托底座（稳固贴地 y = 0..10，双弯月锚足托起外圈标环，metallic_forged）
  for (let y = 0; y <= 9; y++) {
    const t = y / 9;
    const rx = 14.2 - t * 4.5 + (y <= 2 ? (2 - y) * 0.8 : 0);
    const rz = 8.4 - t * 2.2 + (y <= 2 ? (2 - y) * 0.6 : 0);
    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -10; dz <= 10; dz++) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        // 底座中腰略微束腰，呈精致炼金托台轮廓
        if (y >= 4 && y <= 6 && Math.abs(dx) > rx * 0.82 && Math.abs(dz) > rz * 0.72) continue;
        const isRim = y === 2 || y === 9 || (d > 0.86 && y >= 1);
        const col = y === 0
          ? BRONZE_SHADE
          : (isRim ? BRONZE_BRIGHT : (d > 0.72 ? BRONZE_GOLD : BRONZE_DARK));
        setVox(cx + dx, y, cz + dz, col, MAT_BRONZE);
      }
    }
  }

  // 2. 扁圆猫眼状双面凸棱水晶药瓶（translucent_crystal）+ 瓶内实心雕刻金绿荧光药液与竖瞳状琥珀金光核
  const R_BODY_X = 16.0;
  const R_BODY_Y = 15.4;
  const R_BODY_Z = 8.4;

  for (let dx = -17; dx <= 17; dx++) {
    for (let dy = -16; dy <= 16; dy++) {
      const rxN = dx / R_BODY_X;
      const ryN = dy / R_BODY_Y;
      // 略带猫眼杏仁微尖轮廓（左右轻微拉展）
      const rPlanar = Math.hypot(rxN, ryN * (1 + Math.abs(rxN) * 0.12));
      if (rPlanar > 1.0) continue;

      // 双面凸棱（biconvex lens ridge）：正面与背面沿中央竖棱微凸
      const ridgeBoost = Math.exp(-Math.pow(rxN / 0.26, 2)) * 1.45 * (1 - rPlanar * 0.6);
      const halfZ = Math.sqrt(Math.max(0.02, 1 - rPlanar * rPlanar)) * R_BODY_Z + ridgeBoost;
      const wallZ = 1.9;
      const innerPlanar = Math.hypot(dx / (R_BODY_X - 2.1), dy / (R_BODY_Y - 2.1));

      const x = cx + dx;
      const y = cy + dy;

      for (let dz = -Math.ceil(halfZ + 1); dz <= Math.ceil(halfZ + 1); dz++) {
        const az = Math.abs(dz);
        if (az > halfZ) continue;
        const z = cz + dz;
        if (!inBounds(x, y, z)) continue;

        const isWall = innerPlanar >= 1.0 || az >= Math.max(1.2, halfZ - wallZ);

        if (isWall) {
          // 双面凸棱半透明水晶瓶壁（translucent_crystal）
          const onCentralRidge = Math.abs(dx) <= 1 && az >= halfZ - 1.2;
          let col = CRYSTAL_CLEAR;
          if (onCentralRidge || rPlanar > 0.9) col = CRYSTAL_BRIGHT;
          else if (dz < -halfZ * 0.4) col = CRYSTAL_JADE;
          setVox(x, y, z, col, MAT_CRYSTAL);
        } else {
          // 瓶内实心微体素分层雕刻金绿夜视药液 + 竖瞳状琥珀金光核（液面至 y = 35）
          const meniscus = 35.2 + Math.cos(dx * 0.25) * 0.8;
          if (y > meniscus) continue;

          // 猫眼竖瞳形状：沿 Y 轴拉长（-8..+8），X 轴极窄且上下收尖成锋利猫瞳裂隙
          const pyNorm = (dy + 0.5) / 8.5; // 中心略偏于圆心 (cx, cy - 0.5)
          const slitHalfW = Math.max(0.0, (1 - pyNorm * pyNorm) * 2.45);
          const inSlitCore = Math.abs(pyNorm) <= 0.96 && Math.abs(dx) <= slitHalfW * 0.55;
          const inSlitAmber = Math.abs(pyNorm) <= 1.0 && Math.abs(dx) <= slitHalfW;
          const inSlitRim = Math.abs(pyNorm) <= 1.06 && Math.abs(dx) <= slitHalfW + 1.15;

          // 放射状猫眼虹膜光丝
          const irisAng = Math.atan2(dy + 0.5, dx);
          const irisRay = Math.sin(irisAng * 14 + rPlanar * 5) * 0.5 + 0.5;

          let col = TONIC_EMERALD;
          let mat = MAT_MATTE;

          if (inSlitCore) {
            col = PUPIL_CORE;
            mat = MAT_RUNE;
          } else if (inSlitAmber) {
            col = Math.abs(pyNorm) < 0.6 ? PUPIL_AMBER : GLOW_GOLD;
            mat = MAT_RUNE;
          } else if (inSlitRim) {
            // 竖瞳外缘深墨绿锐边，让猫眼竖瞳对比度极强
            col = PUPIL_RIM;
          } else if (y >= meniscus - 1.1) {
            col = Math.abs(dx) < 5 ? GLOW_GOLD : GLOW_LIME;
            mat = MAT_RUNE;
          } else if (rPlanar < 0.52 && irisRay > 0.72) {
            // 瞳周金绿发光虹膜光丝（emissive_rune）
            col = rPlanar < 0.32 ? GLOW_GOLD : GLOW_LIME;
            mat = MAT_RUNE;
          } else if (rPlanar < 0.45) {
            col = TONIC_CHARTREUSE;
          } else if (rPlanar < 0.68) {
            col = irisRay > 0.5 ? TONIC_BRIGHT : TONIC_EMERALD;
          } else {
            col = TONIC_DEEP;
          }

          setVox(x, y, z, col, mat);
        }
      }
    }
  }

  // 瓶颈水晶壁（y = 39..48，细圆收颈 + 外翻唇）
  for (let y = 39; y <= 48; y++) {
    const rNeck = y <= 45 ? 4.4 - Math.sin(((y - 39) / 6) * Math.PI) * 0.35 : 4.4 + (y - 45) * 0.65;
    const rr = Math.ceil(rNeck + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rNeck || d < rNeck - 1.45) continue;
        setVox(cx + dx, y, cz + dz, y === 48 ? CRYSTAL_BRIGHT : CRYSTAL_CLEAR, MAT_CRYSTAL);
      }
    }
  }

  // 3. 外圈锻铜精细刻度标环与四向新月爪托（metallic_forged）
  // 环绕扁圆猫眼瓶身的精细刻度标环（半径 16.3..18.2，沿 X-Y 平面包覆外缘）
  let prevRing = null;
  for (let a = 0; a <= 128; a++) {
    const ang = (a / 128) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const rx = Math.round(cx + ca * 17.0);
    const ry = Math.round(cy + sa * 16.4);
    if (prevRing) {
      bridgeOrtho(prevRing[0], prevRing[1], cz, rx, ry, cz, BRONZE_GOLD, MAT_BRONZE);
    }
    prevRing = [rx, ry];
    for (let dz = -2; dz <= 2; dz++) {
      const col = Math.abs(dz) === 2 ? BRONZE_DARK : (dz === 0 ? BRONZE_BRIGHT : BRONZE_GOLD);
      setVox(rx, ry, cz + dz, col, MAT_BRONZE);
    }
    // 12 道精细炼金刻度齿（每 30° 一枚凸起刻度标齿）
    if (a % 11 === 0 && a < 128) {
      const tx = Math.round(cx + ca * 18.4);
      const ty = Math.round(cy + sa * 17.8);
      bridgeOrtho(rx, ry, cz, tx, ty, cz, BRONZE_BRIGHT, MAT_BRONZE);
      setVox(tx, ty, cz + 1, BRONZE_MID, MAT_BRONZE);
      setVox(tx, ty, cz - 1, BRONZE_MID, MAT_BRONZE);
    }
  }

  // 四枚锻铜新月抱爪（位于 35°, 145°, 215°, 325°，从刻度标环向前后两面水晶凸腹内扣抓紧）
  for (const deg of [35, 145, 215, 325]) {
    const rad = (deg * Math.PI) / 180;
    const ca = Math.cos(rad);
    const sa = Math.sin(rad);
    for (const zSign of [-1, 1]) {
      let prevC = [Math.round(cx + ca * 16.8), Math.round(cy + sa * 16.2), cz + zSign * 2];
      for (let k = 1; k <= 7; k++) {
        const f = k / 7;
        const rCur = 16.8 - f * 5.2;
        const px = Math.round(cx + ca * rCur);
        const py = Math.round(cy + sa * (rCur * 0.96));
        const rPlan = Math.hypot((px - cx) / R_BODY_X, (py - cy) / R_BODY_Y);
        const surfZ = Math.sqrt(Math.max(0.05, 1 - rPlan * rPlan)) * R_BODY_Z;
        const pz = Math.round(cz + zSign * (surfZ + 0.5));
        const col = f > 0.65 ? BRONZE_BRIGHT : BRONZE_GOLD;
        bridgeOrtho(prevC[0], prevC[1], prevC[2], px, py, pz, col, MAT_BRONZE);
        prevC = [px, py, pz];
      }
    }
  }

  // 4. 颈部锻铜领箍、漆黑封蜡垂滴与黑蜡瓶塞（y = 40..57，深嵌瓶颈保证单连通）
  // 颈部锻铜锁环（y = 40..42）
  for (let y = 40; y <= 42; y++) {
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        const d = Math.hypot(dx, dz);
        if (d < 3.4 || d > 5.2) continue;
        setVox(cx + dx, y, cz + dz, y === 42 ? BRONZE_BRIGHT : BRONZE_MID, MAT_BRONZE);
      }
    }
  }

  // 漆黑封蜡颈圈与 4 道垂滴（y = 42..49）
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const drip = (Math.abs(ca) < 0.35 && sa > 0.5)
      ? 6
      : ((Math.abs(sa) < 0.35 && Math.abs(ca) > 0.6) ? 4 : 2);
    let prevW = null;
    for (let k = 0; k <= drip; k++) {
      const py = 48 - k;
      const rW = (py >= 46 ? 4.4 + (py - 45) * 0.65 : 4.4) + 0.5;
      const wx = Math.round(cx + ca * rW);
      const wz = Math.round(cz + sa * rW);
      const col = k === drip ? WAX_HIGH : (sa > 0 ? WAX_BLACK : WAX_DEEP);
      if (prevW) bridgeOrtho(prevW[0], prevW[1], prevW[2], wx, py, wz, col, MAT_MATTE);
      prevW = [wx, py, wz];
      setVox(wx, py, wz, col, MAT_MATTE);
    }
  }

  // 深嵌瓶颈的漆黑封蜡瓶塞（y = 44..54，确保与水晶颈壁紧密单连通）
  for (let y = 44; y <= 54; y++) {
    const rPlug = y <= 48 ? 3.9 : (y <= 51 ? 4.3 : 4.3 - (y - 51) * 0.7);
    const rr = Math.ceil(rPlug + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        if (Math.hypot(dx, dz) > rPlug) continue;
        const col = y >= 52 ? WAX_HIGH : (dz > 1 ? WAX_BLACK : WAX_DEEP);
        setVox(cx + dx, y, cz + dz, col, MAT_MATTE);
      }
    }
  }

  // 瓶塞顶部锻铜新月小冠钮（y = 53..57，metallic_forged）
  for (let dx = -3; dx <= 3; dx++) {
    for (let dy = 0; dy <= 4; dy++) {
      const y = 53 + dy;
      // 弯月形小顶冠（两侧高翘、中间微凹嵌一点微光金粒）
      const inCrescent = (dy <= 1 && Math.abs(dx) <= 2)
        || (dy >= 2 && Math.abs(dx) >= 2 && Math.abs(dx) <= 3 && dy <= 4);
      if (!inCrescent) continue;
      setVox(cx + dx, y, cz, dy >= 3 ? BRONZE_BRIGHT : BRONZE_GOLD, MAT_BRONZE);
      setVox(cx + dx, y, cz + 1, BRONZE_MID, MAT_BRONZE);
      setVox(cx + dx, y, cz - 1, BRONZE_DARK, MAT_BRONZE);
    }
  }
  setVox(cx, 55, cz, PUPIL_AMBER, MAT_RUNE);

  // 5. 用 g.clear() 雕出锻铜底座底面中心浅凹（保留稳固贴地外环，不破坏单连通性）
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (Math.hypot(dx / 4.2, dz / 2.4) <= 1.0) {
        g.clear(cx + dx, 0, cz + dz);
      }
    }
  }

  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g);

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export const buildVisual = build;

export default {
  id,
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
};
