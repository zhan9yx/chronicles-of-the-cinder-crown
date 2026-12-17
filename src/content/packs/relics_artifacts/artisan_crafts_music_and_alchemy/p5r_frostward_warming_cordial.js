import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_art_frostward_warming_cordial';

// 御寒暖身烈酒药剂瓶 — 炼金珍品赤琥珀暖身药剂（VS = 1/128 m/voxel，宽约 0.36 m，高约 0.44 m）
const DIM_X = 56;
const DIM_Y = 58;
const DIM_Z = 38;
const VS = 1 / 128; // 0.0078125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'relic_artifact',
      'alchemy_elixir',
      'warming_cordial',
      'frostward_flask',
      'crystal_canteen',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3594, 0.4375, 0.1797]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.3594, 0.4375, 0.1797]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'alchemy_elixir',
  role: 'precious_artifact',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_warming_cordial',
      role: 'inspect_artifact',
      actionId: 'examine_elixir',
      at: Object.freeze([0, 0.2, 0.24]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 25; // 略微左移，为右侧小铜杯盖留出充裕空间
  const cz = 19;

  // 立即求值的 21 色材质色板（棱纹暖晶瓶壁 / 炽橙赤金实体药液 / 肉桂卷棒 / 烈焰晶芯 / 编织锻铜护箍与侧杯 / 封蜡软木塞）
  const CRYSTAL_BRIGHT = paint('ashlar', 0xfff5e6)(0, 0, 0);
  const CRYSTAL_WARM = paint('ashlar', 0xf5d9b8)(0, 0, 0);
  const CRYSTAL_AMBER = paint('ashlar', 0xdba979)(0, 0, 0);

  const CORDIAL_RUBY = paint('ashlar', 0x7d1a14)(0, 0, 0);
  const CORDIAL_DEEP = paint('ashlar', 0xb33217)(0, 0, 0);
  const CORDIAL_ORANGE = paint('ashlar', 0xe05d19)(0, 0, 0);
  const CORDIAL_GOLD = paint('ashlar', 0xf09322)(0, 0, 0);
  const CORDIAL_HONEY = paint('ashlar', 0xffc44d)(0, 0, 0);

  const CINN_LIGHT = paint('ashlar', 0x9e6338)(0, 0, 0);
  const CINN_BARK = paint('ashlar', 0x6e3f20)(0, 0, 0);
  const CINN_DARK = paint('ashlar', 0x452410)(0, 0, 0);

  const EMBER_CORE = 0xfff2b2;
  const EMBER_GLOW = 0xff9b26;
  const EMBER_FLAME = 0xf24616;

  const COPPER_BRIGHT = paint('metal', 0xf2b579)(0, 0, 0);
  const COPPER_WARM = paint('metal', 0xd17e45)(0, 0, 0);
  const COPPER_MID = paint('metal', 0xa65829)(0, 0, 0);
  const COPPER_DARK = paint('metal', 0x733818)(0, 0, 0);
  const COPPER_SHADE = paint('metal', 0x47210d)(0, 0, 0);

  const WAX_BRIGHT = paint('ashlar', 0xc92a2a)(0, 0, 0);
  const CORK_LIGHT = paint('ashlar', 0xcfa46e)(0, 0, 0);

  const MAT_MATTE = 'matte_voxel';
  const MAT_CRYSTAL = 'translucent_crystal';
  const MAT_COPPER = 'metallic_forged';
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

  // 6 邻接正交桥接，防止铜箍编织带与侧边铜杯吊臂出现离散体素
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

  // 圆肚扁瓶椭圆外径剖面（X 宽阔圆润、Z 扁平便携，y = 5..46）
  const flaskRadiiAt = (y) => {
    if (y < 5) return [12.5, 8.2];
    if (y <= 35) {
      // 圆肚主身：中心在 y = 21，宽 rx = 16.4、厚 rz = 10.6
      const dy = (y - 21) / 16.5;
      const arc = Math.sqrt(Math.max(0.08, 1 - dy * dy * 0.88));
      return [5.2 + arc * 11.2, 4.4 + arc * 6.2];
    }
    if (y <= 43) {
      // 短粗暖酒瓶颈
      const t = (y - 35) / 8;
      const pinch = Math.sin(t * Math.PI) * 0.55;
      return [5.4 - pinch, 4.6 - pinch];
    }
    // 瓶口厚翻唇
    const t = (y - 43) / 3;
    return [5.4 + t * 1.6, 4.6 + t * 1.4];
  };

  // 1. 编织感锻铜底部护靴（稳固贴地 y = 0..16，metallic_forged）
  for (let y = 0; y <= 15; y++) {
    const [rxBase, rzBase] = flaskRadiiAt(Math.max(5, y));
    const rx = y <= 2 ? 12.6 - y * 0.25 : rxBase + 0.65;
    const rz = y <= 2 ? 8.6 - y * 0.2 : rzBase + 0.65;
    const rMaxX = Math.ceil(rx + 1);
    const rMaxZ = Math.ceil(rz + 1);

    for (let dx = -rMaxX; dx <= rMaxX; dx++) {
      for (let dz = -rMaxZ; dz <= rMaxZ; dz++) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        // 底部 y = 0..4 实心承托，y = 5..15 呈编织护篮包裹瓶底外圈
        if (y >= 5 && d < 0.84) continue;

        const ang = Math.atan2(dz, dx);
        const weave = ((Math.floor((ang + Math.PI) * 6) + Math.floor(y / 2)) & 1) === 0;
        let col = COPPER_MID;
        if (y === 0) col = COPPER_SHADE;
        else if (y === 2 || y === 15) col = COPPER_BRIGHT;
        else if (y >= 5) col = weave ? COPPER_WARM : COPPER_DARK;
        else col = d > 0.82 ? COPPER_WARM : COPPER_DARK;

        setVox(cx + dx, y, cz + dz, col, MAT_COPPER);
      }
    }
  }

  // 2. 圆肚棱纹厚壁水晶扁瓶（translucent_crystal）+ 瓶内实心雕刻炽橙赤金暖身药液、肉桂与烈焰晶芯
  for (let y = 5; y <= 46; y++) {
    const [rxBase, rzBase] = flaskRadiiAt(y);
    const wallThick = y >= 36 ? 1.5 : 2.1; // 厚壁防寒水晶
    const rMaxX = Math.ceil(rxBase + 1.5);
    const rMaxZ = Math.ceil(rzBase + 1.5);

    for (let dx = -rMaxX; dx <= rMaxX; dx++) {
      for (let dz = -rMaxZ; dz <= rMaxZ; dz++) {
        const ang = Math.atan2(dz, dx);
        // 瓶身中段（y = 11..35）带 12 道竖向水晶棱纹
        const fluteAmp = (y >= 11 && y <= 35) ? 0.55 * Math.sin(((y - 11) / 24) * Math.PI) : 0;
        const flute = Math.cos(ang * 12) * fluteAmp;
        const rx = rxBase + flute;
        const rz = rzBase + flute * 0.75;

        const dOut = Math.hypot(dx / rx, dz / rz);
        if (dOut > 1.0) continue;

        const rxIn = Math.max(2.0, rxBase - wallThick);
        const rzIn = Math.max(1.8, rzBase - wallThick);
        const dIn = Math.hypot(dx / rxIn, dz / rzIn);

        const x = cx + dx;
        const z = cz + dz;

        if (dIn >= 1.0 || y <= 6) {
          // 棱纹厚壁水晶瓶壁（translucent_crystal）
          let col = CRYSTAL_WARM;
          if (flute > 0.25 || y === 46) col = CRYSTAL_BRIGHT;
          else if (dz < -rzBase * 0.35 || flute < -0.22) col = CRYSTAL_AMBER;
          setVox(x, y, z, col, MAT_CRYSTAL);
        } else if (y <= 30) {
          // 瓶内实心微体素分层雕刻炽橙赤金暖身药液
          const meniscus = 29.2 + Math.sin(dx * 0.28 + dz * 0.35) * 0.8;
          if (y > meniscus) continue;

          // 斜卧瓶内的肉桂卷棒（从左下 (cx-7, 10, cz) 至右上 (cx+6, 26, cz+1)）
          const ct = Math.max(0, Math.min(1, (y - 10) / 16));
          const cinnX = cx - 7 + ct * 13;
          const cinnY = 10 + ct * 16;
          const cinnZ = cz + ct * 1.2;
          const dCinn = Math.hypot(x - cinnX, y - cinnY, z - cinnZ);

          // 瓶心悬浮的烈焰晶芯（多面菱晶核，中心 (cx, 20, cz)）
          const dCore = (Math.abs(x - cx) + Math.abs(y - 20) * 0.85 + Math.abs(z - cz) * 1.15);

          let col = CORDIAL_ORANGE;
          let mat = MAT_MATTE;

          if (dCore <= 4.2) {
            col = dCore <= 1.8 ? EMBER_CORE : (dCore <= 3.1 ? EMBER_GLOW : EMBER_FLAME);
            mat = MAT_RUNE;
          } else if (dCinn <= 2.15 && y >= 10 && y <= 26) {
            // 肉桂卷棒（外皮暖棕、卷纹深褐）
            const barkStripe = ((x + y) & 1) === 0;
            col = dCinn < 0.9 ? CINN_DARK : (barkStripe ? CINN_LIGHT : CINN_BARK);
          } else if (y >= meniscus - 1.1) {
            // 暖液表面炽金微光液面
            col = dIn < 0.55 ? EMBER_CORE : EMBER_GLOW;
            mat = MAT_RUNE;
          } else {
            // 炽橙赤金暖液分层渐变 + 内浮热流微光
            const heatWave = Math.sin(ang * 3 + y * 0.25) * 2.0;
            const ly = y + heatWave;
            const spark = Math.abs(Math.sin(x * 19.3 + y * 41.7 + z * 23.1) * 43758.5453) % 1;
            if (dIn < 0.72 && spark > 0.955) {
              col = ly > 20 ? EMBER_CORE : EMBER_GLOW;
              mat = MAT_RUNE;
            } else if (ly < 12) {
              col = CORDIAL_RUBY;
            } else if (ly < 17) {
              col = CORDIAL_DEEP;
            } else if (ly < 22.5) {
              col = CORDIAL_ORANGE;
            } else if (ly < 26.5) {
              col = CORDIAL_GOLD;
            } else {
              col = CORDIAL_HONEY;
            }
          }

          setVox(x, y, z, col, mat);
        }
      }
    }
  }

  // 3. 瓶身外包交叉编织锻铜护箍（前后斜绑铜带 + 颈肩铜箍 + 正面暖焰铜徽，metallic_forged）
  // 瓶肩水平铜箍（y = 35..37）与瓶腹中腰细箍（y = 22）
  for (const [ry, hHalf] of [[22, 0], [36, 1]]) {
    const [rx, rz] = flaskRadiiAt(ry);
    let prev = null;
    for (let a = 0; a <= 80; a++) {
      const ang = (a / 80) * Math.PI * 2;
      const px = Math.round(cx + Math.cos(ang) * (rx + 0.5));
      const pz = Math.round(cz + Math.sin(ang) * (rz + 0.5));
      if (prev) bridgeOrtho(prev[0], ry, prev[1], px, ry, pz, COPPER_WARM, MAT_COPPER);
      prev = [px, pz];
      for (let dy = -hHalf; dy <= hHalf; dy++) {
        const col = dy === 0 ? COPPER_BRIGHT : (dy < 0 ? COPPER_DARK : COPPER_WARM);
        setVox(px, ry + dy, pz, col, MAT_COPPER);
      }
    }
  }

  // 前后 X 形交叉斜绑锻铜护带（从底部编织篮 y = 14 斜跨至瓶肩铜箍 y = 36）
  for (const faceSign of [-1, 1]) {
    for (const diagSign of [-1, 1]) {
      let prev = null;
      for (let s = 0; s <= 44; s++) {
        const t = s / 44;
        const py = 14 + t * 22;
        const [rx, rz] = flaskRadiiAt(py);
        const relX = diagSign * (t * 2 - 1) * rx * 0.72;
        const nx = relX / rx;
        const relZ = faceSign * Math.sqrt(Math.max(0.04, 1 - nx * nx)) * (rz + 0.55);
        const px = Math.round(cx + relX);
        const piy = Math.round(py);
        const pz = Math.round(cz + relZ);
        if (prev) bridgeOrtho(prev[0], prev[1], prev[2], px, piy, pz, COPPER_MID, MAT_COPPER);
        prev = [px, piy, pz];
        const isWeaveHigh = (s % 4) < 2;
        setVox(px, piy, pz, isWeaveHigh ? COPPER_BRIGHT : COPPER_MID, MAT_COPPER);
        setVox(px + diagSign, piy, pz, COPPER_DARK, MAT_COPPER);
      }
    }
  }

  // 正面交叉中心锻铜暖炉徽章（y = 24..26, z 紧贴前壁）
  const [rx25, rz25] = flaskRadiiAt(25);
  const badgeZ = Math.round(cz + rz25 + 0.8);
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      if (Math.hypot(dx, dy) > 2.3) continue;
      const isCenter = dx === 0 && dy === 0;
      setVox(cx + dx, 25 + dy, badgeZ, isCenter ? EMBER_CORE : COPPER_BRIGHT, isCenter ? MAT_RUNE : MAT_COPPER);
      setVox(cx + dx, 25 + dy, badgeZ - 1, COPPER_DARK, MAT_COPPER);
    }
  }

  // 4. 侧边悬挂小铜杯盖（挂于瓶身右侧 x = cx + 17..26, y = 26..37，带刚性铜链臂连接瓶肩铜箍，metallic_forged）
  // 铜挂臂：从瓶肩铜箍 (cx + 7, 37, cz) 优雅拱出至小铜杯耳 (cx + 16, 35, cz)
  const armPts = [
    [cx + 6, 37, cz],
    [cx + 11, 39, cz],
    [cx + 16, 37, cz],
    [cx + 18, 35, cz],
  ];
  let prevArm = armPts[0];
  for (let i = 1; i < armPts.length; i++) {
    const p0 = armPts[i - 1];
    const p1 = armPts[i];
    for (let k = 1; k <= 8; k++) {
      const f = k / 8;
      const ax = Math.round(p0[0] + (p1[0] - p0[0]) * f);
      const ay = Math.round(p0[1] + (p1[1] - p0[1]) * f);
      bridgeOrtho(prevArm[0], prevArm[1], prevArm[2], ax, ay, cz, COPPER_WARM, MAT_COPPER);
      prevArm = [ax, ay, cz];
      setVox(ax, ay, cz, COPPER_BRIGHT, MAT_COPPER);
      setVox(ax, ay - 1, cz, COPPER_DARK, MAT_COPPER);
    }
  }

  // 侧边小铜杯主体（杯口朝上 y = 26..36，杯心 (cupX = cx + 21, cz)，外径 4.8 -> 3.6）
  const cupX = cx + 21;
  for (let y = 26; y <= 36; y++) {
    const t = (y - 26) / 10;
    const rCup = 3.6 + t * 1.4;
    const rr = Math.ceil(rCup + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rCup) continue;
        // 杯壁厚 1.5 体素，杯底 y = 26..27 实心
        if (y >= 28 && d < rCup - 1.4) continue;
        const col = y === 36 || y === 31
          ? COPPER_BRIGHT
          : (y === 26 ? COPPER_SHADE : (dz > 0 ? COPPER_WARM : COPPER_MID));
        setVox(cupX + dx, y, cz + dz, col, MAT_COPPER);
      }
    }
  }
  // 小铜杯右侧迷你小提环（x = cupX + 4..7, y = 29..34）
  let prevLoop = [cupX + 4, 34, cz];
  for (const [lx, ly] of [[cupX + 7, 34], [cupX + 7, 29], [cupX + 4, 29]]) {
    bridgeOrtho(prevLoop[0], prevLoop[1], prevLoop[2], lx, ly, cz, COPPER_BRIGHT, MAT_COPPER);
    prevLoop = [lx, ly, cz];
  }
  // 下侧铜扣支点，使小铜杯底部轻靠瓶腹右侧，视觉稳固且无悬空晃动感
  bridgeOrtho(cx + 15, 27, cz, cupX - 3, 27, cz, COPPER_DARK, MAT_COPPER);

  // 5. 瓶口锻铜颈箍、赤红封蜡垂滴与铜顶软木塞（y = 42..55）
  // 赤红封蜡护颈与 3 道垂滴
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const ca = Math.cos(ang);
    const sa = Math.sin(ang);
    const drip = (sa > 0.5 && Math.abs(ca) < 0.4)
      ? 5
      : ((ca < -0.55 && sa > 0.1) ? 4 : 2);
    let prevW = null;
    for (let k = 0; k <= drip; k++) {
      const py = 46 - k;
      const [rxW, rzW] = flaskRadiiAt(py);
      const wx = Math.round(cx + ca * (rxW + 0.45));
      const wz = Math.round(cz + sa * (rzW + 0.45));
      const col = k === drip ? WAX_BRIGHT : (sa > 0 ? WAX_BRIGHT : CORDIAL_RUBY);
      if (prevW) bridgeOrtho(prevW[0], prevW[1], prevW[2], wx, py, wz, col, MAT_MATTE);
      prevW = [wx, py, wz];
      setVox(wx, py, wz, col, MAT_MATTE);
    }
  }

  // 软木塞（深嵌入瓶颈 y = 42..52，紧贴水晶颈壁保证单连通）
  for (let y = 42; y <= 52; y++) {
    const rC = y <= 45 ? 4.35 : 4.25 + ((y - 45) / 7) * 0.85;
    const rr = Math.ceil(rC + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        if (Math.hypot(dx, dz) > rC) continue;
        const grain = ((dx * 5 + y * 3 + dz * 7) & 3) === 0;
        setVox(cx + dx, y, cz + dz, grain ? CINN_LIGHT : CORK_LIGHT, MAT_MATTE);
      }
    }
  }

  // 锻铜圆顶瓶塞帽（y = 52..55，metallic_forged）
  for (let y = 52; y <= 55; y++) {
    const rCap = y === 52 ? 5.2 : (y === 53 ? 4.4 : (y === 54 ? 3.2 : 1.8));
    const rr = Math.ceil(rCap + 1);
    for (let dx = -rr; dx <= rr; dx++) {
      for (let dz = -rr; dz <= rr; dz++) {
        if (Math.hypot(dx, dz) > rCap) continue;
        const col = y >= 54 ? COPPER_BRIGHT : (y === 52 ? COPPER_DARK : COPPER_WARM);
        setVox(cx + dx, y, cz + dz, col, MAT_COPPER);
      }
    }
  }

  // 6. 用 g.clear() 雕出锻铜底靴底面中心浅凹（保留稳固贴地外环，不破坏单连通性）
  for (let dx = -4; dx <= 4; dx++) {
    for (let dz = -3; dz <= 3; dz++) {
      if (Math.hypot(dx / 4.2, dz / 3.0) <= 1.0) {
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
