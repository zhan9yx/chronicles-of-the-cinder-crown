import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_aurora_mending_elixir';

// 极光愈合秘药瓶 — 炼金珍品极光药剂（VS = 1/128 m/voxel，高约 0.48 m，宽约 0.35 m）
const DIM_X = 48;
const DIM_Y = 64;
const DIM_Z = 48;
const VS = 1 / 128; // 0.0078125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'relic_artifact',
      'alchemy_elixir',
      'healing_potion',
      'aurora_elixir',
      'crystal_flask',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3516, 0.4766, 0.2734]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3516, 0.4766, 0.2734]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'alchemy_elixir',
  role: 'precious_artifact',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_aurora_elixir',
      role: 'inspect_artifact',
      actionId: 'examine_elixir',
      at: Object.freeze([0, 0.22, 0.26]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 24;
  const cz = 24;

  // 立即求值的 21 色材质色板（水晶切面瓶壁 / 极光翠青粉紫实体药液 / 极光荧光内芯 / 锻银星藤护笼 / 封蜡与软木塞）
  const CRYSTAL_CLEAR = paint('ashlar', 0xe6f7ff)(0, 0, 0);
  const CRYSTAL_ICE = paint('ashlar', 0xc2e6f5)(0, 0, 0);
  const CRYSTAL_TINT = paint('ashlar', 0x9ecce0)(0, 0, 0);

  const AURORA_DEEP = paint('ashlar', 0x105c5e)(0, 0, 0);
  const AURORA_TEAL = paint('ashlar', 0x22998e)(0, 0, 0);
  const AURORA_VIOLET = paint('ashlar', 0x7b42b8)(0, 0, 0);
  const AURORA_ROSE = paint('ashlar', 0xc96bbd)(0, 0, 0);

  const GLOW_CORE = 0xf2fffb;
  const GLOW_CYAN = 0x5cf7e0;
  const GLOW_EMERALD = 0x2de09c;
  const GLOW_PINK = 0xf57ce0;

  const SILVER_BRIGHT = paint('metal', 0xf0f5fa)(0, 0, 0);
  const SILVER_LIGHT = paint('metal', 0xc5d0db)(0, 0, 0);
  const SILVER_MID = paint('metal', 0x8b99a8)(0, 0, 0);
  const SILVER_DARK = paint('metal', 0x53606e)(0, 0, 0);

  const WAX_BRIGHT = paint('ashlar', 0xd63644)(0, 0, 0);
  const WAX_CRIMSON = paint('ashlar', 0x9e1b2a)(0, 0, 0);
  const WAX_DEEP = paint('ashlar', 0x660e19)(0, 0, 0);

  const CORK_LIGHT = paint('ashlar', 0xd4a974)(0, 0, 0);
  const CORK_MID = paint('ashlar', 0xad7f4c)(0, 0, 0);
  const CORK_DARK = paint('ashlar', 0x7a542c)(0, 0, 0);

  const MAT_MATTE = 'matte_voxel';
  const MAT_CRYSTAL = 'translucent_crystal';
  const MAT_SILVER = 'metallic_forged';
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

  // 八棱切面距离函数
  const octDist = (dx, dz) => Math.max(
    Math.abs(dx),
    Math.abs(dz),
    (Math.abs(dx) + Math.abs(dz)) * 0.70710678
  );

  // 6 邻接正交桥接，确保星藤护笼与双侧提耳零离散体素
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

  // 瓶身八棱外径剖面函数（y = 6..47）
  const flaskRadiusAt = (y) => {
    if (y < 6) return 10.5;
    if (y <= 21) {
      // 下腹饱满弧线扩张
      const t = (y - 6) / 15;
      return 8.5 + Math.sin(t * Math.PI * 0.52) * 6.8;
    }
    if (y <= 38) {
      // 上肩优雅收颈
      const t = (y - 21) / 17;
      return 15.3 - Math.pow(t, 1.35) * 10.1;
    }
    if (y <= 45) {
      // 细颈微收
      const t = (y - 38) / 7;
      return 5.2 - Math.sin(t * Math.PI) * 0.6;
    }
    // 瓶口微翻唇
    const t = (y - 45) / 3;
    return 5.2 + t * 1.8;
  };

  // 1. 锻银八棱底座托环（稳固贴地 y = 0..7，metallic_forged）
  for (let y = 0; y <= 7; y++) {
    const rFoot = y <= 2
      ? 11.6 - y * 0.55
      : (y <= 5 ? 10.2 - (y - 2) * 0.55 : 8.8 + (y - 5) * 0.55);
    const rr = Math.ceil(rFoot + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const d = octDist(dx, dz);
        if (d > rFoot) continue;
        // 底部实心稳固贴地，y = 4..7 呈承托杯口托住水晶瓶底
        if (y >= 4 && d < rFoot - 2.6) continue;
        const isRidge = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1 && d > rFoot - 1.5;
        let col = SILVER_MID;
        if (y === 0) col = SILVER_DARK;
        else if (y === 2 || y === 7 || isRidge) col = SILVER_BRIGHT;
        else if (d > rFoot - 1.4) col = SILVER_LIGHT;
        setVox(cx + dx, y, cz + dz, col, MAT_SILVER);
      }
    }
  }

  // 2. 多棱切面水晶药瓶（translucent_crystal）+ 内部实心微体素分层极光药液（翠青/粉紫星尘 + emissive_rune 内芯辉光）
  for (let y = 6; y <= 47; y++) {
    const rOut = flaskRadiusAt(y);
    const wallThick = y >= 39 ? 1.55 : 1.95;
    const rIn = Math.max(2.2, rOut - wallThick);
    const rr = Math.ceil(rOut + 1);

    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const d = octDist(dx, dz);
        if (d > rOut) continue;

        const x = cx + dx;
        const z = cz + dz;
        const ang = Math.atan2(dz, dx);

        if (d >= rIn || y <= 7) {
          // 八棱切面水晶瓶壁（translucent_crystal）
          const facetEdge = Math.abs(Math.sin(ang * 4)) < 0.16;
          let col = CRYSTAL_ICE;
          if (facetEdge || y === 47) col = CRYSTAL_CLEAR;
          else if (dz < -rOut * 0.4) col = CRYSTAL_TINT;
          setVox(x, y, z, col, MAT_CRYSTAL);
        } else if (y <= 31) {
          // 瓶内实心微体素分层极光药液（纯实体微体素分层雕刻）
          // 倾斜极光液面波纹（y ~ 29..31）
          const meniscus = 30.2 + Math.sin(dx * 0.35 + dz * 0.25) * 0.85;
          if (y > meniscus) continue;

          const normR = d / Math.max(1, rIn);
          // 螺旋上升的极光色带（翠青 -> 碧绿 -> 粉紫星尘）
          const swirl = Math.sin(ang * 2 + y * 0.22) * 3.2 + Math.cos(dx * 0.28 - dz * 0.28) * 1.4;
          const bandY = y + swirl;

          // 内芯极光发光带与星尘粒子（emissive_rune）
          const starHash = Math.abs(Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453) % 1;
          const isInnerRibbon = normR < 0.62 && Math.abs(Math.sin(ang * 2.0 + y * 0.32)) > 0.62;
          const isStardust = normR < 0.88 && starHash > 0.945;
          const isTopFoam = y >= meniscus - 1.1;

          let col = AURORA_TEAL;
          let mat = MAT_MATTE;

          if (isTopFoam) {
            col = normR < 0.55 ? GLOW_CORE : (swirl > 0 ? GLOW_PINK : GLOW_CYAN);
            mat = MAT_RUNE;
          } else if (isStardust) {
            col = starHash > 0.975 ? GLOW_CORE : (bandY > 20 ? GLOW_PINK : GLOW_CYAN);
            mat = MAT_RUNE;
          } else if (isInnerRibbon) {
            if (bandY < 16) col = GLOW_EMERALD;
            else if (bandY < 22) col = GLOW_CYAN;
            else col = GLOW_PINK;
            mat = MAT_RUNE;
          } else if (bandY < 13) {
            col = AURORA_DEEP;
          } else if (bandY < 19.5) {
            col = AURORA_TEAL;
          } else if (bandY < 25) {
            col = AURORA_VIOLET;
          } else {
            col = AURORA_ROSE;
          }

          setVox(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. 镂空锻银星藤护笼（4 道螺旋星藤银肋 + 2 道腰箍 + 四芒星银徽，metallic_forged）
  // 4 道螺旋上升的星藤银肋（从 y = 5 缠绕至瓶颈 y = 41）
  for (let rib = 0; rib < 4; rib++) {
    const baseAng = (rib * Math.PI) / 2 + Math.PI / 4;
    let prev = null;
    for (let s = 0; s <= 90; s++) {
      const t = s / 90;
      const py = 5 + t * 36;
      const ang = baseAng + Math.sin(t * Math.PI) * 0.55;
      const rSurf = flaskRadiusAt(py) + 0.65;
      // 将极坐标投影到八棱外缘
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const octScale = octDist(ca, sa);
      const px = cx + (ca / octScale) * rSurf;
      const pz = cz + (sa / octScale) * rSurf;
      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      if (prev) {
        bridgeOrtho(prev[0], prev[1], prev[2], ix, iy, iz, SILVER_LIGHT, MAT_SILVER);
      }
      prev = [ix, iy, iz];
      setVox(ix, iy, iz, t > 0.7 ? SILVER_BRIGHT : SILVER_LIGHT, MAT_SILVER);
      // 肋条外棱加厚
      const ox = Math.round(px + ca * 0.7);
      const oz = Math.round(pz + sa * 0.7);
      setVox(ox, iy, oz, SILVER_BRIGHT, MAT_SILVER);
    }
  }

  // 两道镂空星藤水平腰箍（y = 16 与 y = 30）+ 瓶肩冠环（y = 40）
  for (const [ringY, thick] of [[16, 1], [30, 1], [40, 1]]) {
    const rRing = flaskRadiusAt(ringY) + 0.45;
    let prevR = null;
    for (let a = 0; a <= 96; a++) {
      const ang = (a / 96) * Math.PI * 2;
      const ca = Math.cos(ang);
      const sa = Math.sin(ang);
      const octScale = octDist(ca, sa);
      const rx = Math.round(cx + (ca / octScale) * rRing);
      const rz = Math.round(cz + (sa / octScale) * rRing);
      if (prevR) {
        bridgeOrtho(prevR[0], ringY, prevR[1], rx, ringY, rz, SILVER_LIGHT, MAT_SILVER);
      }
      prevR = [rx, rz];
      for (let dy = -thick; dy <= thick; dy++) {
        if (Math.abs(dy) === 1 && a % 4 === 0) continue;
        const col = dy === 0 ? SILVER_BRIGHT : (dy < 0 ? SILVER_DARK : SILVER_LIGHT);
        setVox(rx, ringY + dy, rz, col, MAT_SILVER);
      }
    }
  }

  // 前后左右四面八角星徽银饰（嵌于瓶腹中段 y = 23）
  for (const [sx, sz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
    const rMid = flaskRadiusAt(23) + 0.9;
    const mx = Math.round(cx + sx * rMid);
    const mz = Math.round(cz + sz * rMid);
    for (let u = -3; u <= 3; u++) {
      // 竖芒
      setVox(mx, 23 + u, mz, u === 0 ? GLOW_CORE : SILVER_BRIGHT, u === 0 ? MAT_RUNE : MAT_SILVER);
      // 横芒
      if (sx === 0) {
        setVox(mx + u, 23, mz, u === 0 ? GLOW_CORE : SILVER_BRIGHT, u === 0 ? MAT_RUNE : MAT_SILVER);
      } else {
        setVox(mx, 23, mz + u, u === 0 ? GLOW_CORE : SILVER_BRIGHT, u === 0 ? MAT_RUNE : MAT_SILVER);
      }
    }
  }

  // 4. 双侧锻银卷草提耳（左右对称 S 弧提耳，连接瓶颈冠环 y = 41 与瓶腹腰箍 y = 16，metallic_forged）
  for (const side of [-1, 1]) {
    const earPts = [
      [cx + side * 6, 41, cz],
      [cx + side * 14, 43, cz],
      [cx + side * 20, 35, cz],
      [cx + side * 21, 25, cz],
      [cx + side * 16, 17, cz],
    ];
    let prev = null;
    for (let i = 0; i < earPts.length - 1; i++) {
      const p0 = earPts[i];
      const p1 = earPts[i + 1];
      for (let k = 0; k <= 16; k++) {
        const f = k / 16;
        const px = Math.round(p0[0] + (p1[0] - p0[0]) * f);
        const py = Math.round(p0[1] + (p1[1] - p0[1]) * f);
        const pz = cz;
        if (prev) {
          bridgeOrtho(prev[0], prev[1], prev[2], px, py, pz, SILVER_LIGHT, MAT_SILVER);
        }
        prev = [px, py, pz];
        // 提耳立体厚度（3 体素宽带中央亮脊）
        setVox(px, py, pz, SILVER_BRIGHT, MAT_SILVER);
        setVox(px, py, pz + 1, SILVER_LIGHT, MAT_SILVER);
        setVox(px, py, pz - 1, SILVER_DARK, MAT_SILVER);
        setVox(px, py - 1, pz, SILVER_MID, MAT_SILVER);
      }
    }
    // 提耳外侧星尖装饰粒
    setVox(cx + side * 22, 30, cz, SILVER_BRIGHT, MAT_SILVER);
    setVox(cx + side * 21, 30, cz, SILVER_BRIGHT, MAT_SILVER);
  }

  // 5. 瓶颈锻银唇箍、绯红封蜡垂滴与锥形软木塞（y = 44..60）
  // 瓶口锻银翻唇环
  for (let y = 45; y <= 48; y++) {
    const rLip = flaskRadiusAt(y) + 0.6;
    const rr = Math.ceil(rLip + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const d = octDist(dx, dz);
        if (d < rLip - 1.6 || d > rLip + 0.4) continue;
        const col = y === 48 ? SILVER_BRIGHT : (y === 45 ? SILVER_DARK : SILVER_LIGHT);
        setVox(cx + dx, y, cz + dz, col, MAT_SILVER);
      }
    }
  }

  // 绯红封蜡颈圈与 3 道自然垂滴封蜡（y = 39..48）
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const octScale = octDist(ca, sa);
    // 前侧与右前侧封蜡垂滴更长
    const dripLen = (sa > 0.55 && Math.abs(ca) < 0.35)
      ? 6
      : ((ca > 0.6 && sa > 0.2) ? 4 : ((ca < -0.6 && sa > 0.2) ? 5 : 2));
    let prevW = null;
    for (let k = 0; k <= dripLen; k++) {
      const py = 47 - k;
      const rW = flaskRadiusAt(py) + 0.55;
      const wx = Math.round(cx + (ca / octScale) * rW);
      const wz = Math.round(cz + (sa / octScale) * rW);
      const col = k === dripLen ? WAX_BRIGHT : (k === 0 ? WAX_CRIMSON : (sa > 0 ? WAX_BRIGHT : WAX_DEEP));
      if (prevW) {
        bridgeOrtho(prevW[0], prevW[1], prevW[2], wx, py, wz, col, MAT_MATTE);
      }
      prevW = [wx, py, wz];
      setVox(wx, py, wz, col, MAT_MATTE);
    }
  }
  // 正面封蜡印章圆徽（y = 42..44, z = cz + 7）
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (Math.hypot(dx, dy) > 2.2) continue;
      const isEmblem = dx === 0 && dy === 0;
      setVox(cx + dx, 42 + dy, cz + 7, isEmblem ? SILVER_BRIGHT : WAX_BRIGHT, isEmblem ? MAT_SILVER : MAT_MATTE);
    }
  }

  // 锥形软木塞（y = 47..56）
  for (let y = 47; y <= 56; y++) {
    const t = (y - 47) / 9;
    const rCork = 4.2 + t * 1.4;
    const rr = Math.ceil(rCork + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rCork) continue;
        const grain = ((dx * 3 + y * 5 + dz * 7) & 3) === 0;
        let col = CORK_MID;
        if (y === 56 || (dz > 1 && !grain)) col = CORK_LIGHT;
        else if (grain || dz < -2) col = CORK_DARK;
        setVox(cx + dx, y, cz + dz, col, MAT_MATTE);
      }
    }
  }

  // 软木塞顶锻银星冠小钮（y = 56..60，metallic_forged + 极光晶核点睛）
  for (let y = 56; y <= 60; y++) {
    const rCap = y === 56 ? 4.2 : (y === 57 ? 2.5 : (y === 58 ? 2.8 : (y === 59 ? 1.8 : 0.9)));
    const rr = Math.ceil(rCap);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        if (Math.hypot(dx, dz) > rCap) continue;
        const isTipGem = y >= 59 && dx === 0 && dz === 0;
        const col = isTipGem ? GLOW_CYAN : (y >= 58 ? SILVER_BRIGHT : SILVER_MID);
        setVox(cx + dx, y, cz + dz, col, isTipGem ? MAT_RUNE : MAT_SILVER);
      }
    }
  }

  // 6. 用 g.clear() 雕出瓶底托座底面中心浅凹（保留厚实八棱外环与水晶瓶底，不破坏单连通性）
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.hypot(dx, dz) <= 3.2) {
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
