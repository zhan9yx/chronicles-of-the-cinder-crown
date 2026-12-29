/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p5p_rune_chain_pillar.js
 * Phase 5 迷宫封印遗迹微体素精雕：符文锁链石柱（c6_lab_rune_chain_pillar）
 * 纯硬质微体素精雕（VS = 1/48m，全高约 2.19m，柱基宽约 1.08m），无水体/布料/植被。
 * 结构包含：厚重阶梯八角花岗岩柱基与四角锻铁系链墩、四面深雕竖向封印符文槽的八角岩柱身、
 * 缠绕柱身三圈的立体锻铁/古铜锁链环与垂挂系链、柱顶四向镂空青铜锁链锚环（g.clear() 挖空环眼），
 * 以及四爪青铜冠托抱的发光多面封印晶块（metallic_forged + emissive_rune + translucent_crystal）。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 48; // 0.020833m/体素
const DEFAULT_ID = 'c6_lab_rune_chain_pillar';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([1.0625, 2.1875, 1.0625]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_mechanism',
  subcategory: 'rune_chain_pillar',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'pillar_rune_front',
      kind: 'control',
      approachLocal: { position: { x: 0, y: 0, z: 0.95 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0, y: 1.05, z: 0.35 }, yawRad: Math.PI },
      exitLocal: { position: { x: 0, y: 0, z: 0.95 }, yawRad: Math.PI },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'rune_seal_control',
      kind: 'control',
      socket: 'pillar_rune_front',
      at: [0, 1.05, 0.35],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道
const MAT_SOLID = 'stone';
const MAT_FORGED = 'forged_metal';
const MAT_BRASS = 'brass';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';

// 19 阶花岗岩、锻铁锁链、古铜锚环与紫蓝封印符文晶块色板（全整数 RGB）
const PAL = Object.freeze({
  // 迷宫深灰花岗岩
  graniteDeep: 0x1e222b,
  graniteDark: 0x2e3442,
  graniteMid: 0x454d5e,
  graniteLight: 0x626b7d,
  graniteMoss: 0x44574c,
  // 锻铁锁链与系链墩（metallic_forged）
  ironDeep: 0x1a1e26,
  ironDark: 0x333a47,
  ironMid: 0x576173,
  ironBright: 0x8995ab,
  // 古铜冠箍、锚环与抱晶爪（metallic_forged）
  bronzeDeep: 0x4d3519,
  bronzeMid: 0x8a632e,
  bronzeBright: 0xc79846,
  verdigris: 0x3b786a,
  // 封印符文与顶晶（emissive_rune / translucent_crystal）
  violetDeep: 0x581c87,
  violetMid: 0x7e22ce,
  violetBright: 0xa855f7,
  violetGlow: 0xd8b4fe,
  cyanRune: 0x38bdf8,
  cyanCore: 0xa5f3fc,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, color, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function sweepTube3D(g, pts, r0, r1, colorFn, mat = MAT_FORGED, stepsPerSeg = 18) {
  const segs = pts.length - 1;
  for (let s = 0; s < segs; s += 1) {
    const [x0, y0, z0] = pts[s];
    const [x1, y1, z1] = pts[s + 1];
    for (let k = 0; k <= stepsPerSeg; k += 1) {
      const lt = k / stepsPerSeg;
      const gt = (s + lt) / segs;
      const px = x0 + (x1 - x0) * lt;
      const py = y0 + (y1 - y0) * lt;
      const pz = z0 + (z1 - z0) * lt;
      const rad = r0 + (r1 - r0) * gt;
      for (let ix = Math.floor(px - rad - 0.5); ix <= Math.ceil(px + rad + 0.5); ix += 1) {
        for (let iy = Math.floor(py - rad - 0.5); iy <= Math.ceil(py + rad + 0.5); iy += 1) {
          for (let iz = Math.floor(pz - rad - 0.5); iz <= Math.ceil(pz + rad + 0.5); iz += 1) {
            const dx = (ix - px) / Math.max(0.5, rad);
            const dy = (iy - py) / Math.max(0.5, rad);
            const dz = (iz - pz) / Math.max(0.5, rad);
            if (dx * dx + dy * dy + dz * dz <= 1.04) {
              const col = typeof colorFn === 'function' ? colorFn(ix, iy, iz, gt) : colorFn;
              setV(g, ix, iy, iz, col, mat);
            }
          }
        }
      }
    }
  }
}

/**
 * 构建厚重阶梯八角花岗岩柱基与四角锻铁系链墩（y = 0..19）。
 */
function buildSteppedOctagonalPlinth(g, cx, cz) {
  for (let y = 0; y <= 14; y += 1) {
    const rOct = y <= 5 ? 25.0 : (y <= 10 ? 21.5 : (y <= 13 ? 17.5 : 15.0));
    const span = Math.ceil(rOct) + 1;
    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax > rOct || az > rOct || ax + az > rOct * 1.42) continue;

        const isBevelEdge = ax >= rOct - 1.2 || az >= rOct - 1.2 || ax + az >= rOct * 1.42 - 1.4;
        const seam = (x % 6 === 0 || z % 6 === 0) && y >= 1 && y <= 12;
        const hash = ((Math.floor(x / 4) * 5 + Math.floor(z / 4) * 9 + y * 3) & 7);

        let col = PAL.graniteMid;
        if (y === 0) col = PAL.graniteDeep;
        else if (seam) col = PAL.graniteDeep;
        else if ((y === 5 || y === 10 || y === 13) && isBevelEdge) col = PAL.graniteLight;
        else if (y <= 6 && hash === 0) col = PAL.graniteMoss;
        else col = hash <= 2 ? PAL.graniteDark : (hash >= 6 ? PAL.graniteLight : PAL.graniteMid);

        setV(g, x, y, z, col, MAT_SOLID);
      }
    }
  }

  // 四角锻铁与古铜系链墩（位于下层八角台肩 y = 6..19）
  const corners = [
    [-16, -16],
    [16, -16],
    [-16, 16],
    [16, 16],
  ];
  for (const [ox, oz] of corners) {
    const bx = cx + ox;
    const bz = cz + oz;
    for (let y = 6; y <= 19; y += 1) {
      const r = y <= 8 ? 3.4 : (y <= 15 ? 2.4 : (y <= 17 ? 3.1 : 2.0));
      for (let dx = -4; dx <= 4; dx += 1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          if (Math.hypot(dx, dz) > r) continue;
          let col = PAL.ironDark;
          if (y <= 8) col = y === 8 ? PAL.bronzeBright : PAL.bronzeDeep;
          else if (y === 16 || y === 17) col = PAL.bronzeMid;
          else if (y >= 18) col = PAL.ironBright;
          else col = Math.hypot(dx, dz) > r - 0.9 ? PAL.ironMid : PAL.ironDeep;
          setV(g, bx + dx, y, bz + dz, col, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建八角花岗岩柱身、四面深雕竖向封印符文槽与古铜箍环（y = 14..78）。
 */
function buildRuneCarvedShaft(g, cx, cz) {
  for (let y = 14; y <= 78; y += 1) {
    const isBaseCollar = y >= 14 && y <= 18;
    const isCapCollar = y >= 74 && y <= 78;
    const isBronzeBand = (y >= 31 && y <= 33) || (y >= 49 && y <= 51) || (y >= 67 && y <= 69);
    const rOct = isBaseCollar ? 14.2 : (isCapCollar ? 14.8 : (isBronzeBand ? 13.0 : 12.2));
    const span = Math.ceil(rOct) + 1;

    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax > rOct || az > rOct || ax + az > rOct * 1.42) continue;

        const isOuter = ax >= rOct - 1.3 || az >= rOct - 1.3 || ax + az >= rOct * 1.42 - 1.5;

        if (isBronzeBand && isOuter) {
          const isMidBand = y === 32 || y === 50 || y === 68;
          const isVerd = ((x + z) % 7 === 0) && !isMidBand;
          setV(g, x, y, z, isVerd ? PAL.verdigris : (isMidBand ? PAL.bronzeBright : PAL.bronzeDeep), MAT_BRASS);
        } else if (isBaseCollar || isCapCollar) {
          const col = (y === 14 || y === 78) ? PAL.graniteLight : (isOuter ? PAL.graniteMid : PAL.graniteDark);
          setV(g, x, y, z, col, MAT_SOLID);
        } else {
          const hash = ((Math.floor(x / 3) * 7 + Math.floor(z / 3) * 11 + Math.floor(y / 4) * 5) & 7);
          const col = (y % 8 === 0 && isOuter)
            ? PAL.graniteDeep
            : (hash <= 2 ? PAL.graniteDark : (hash >= 6 ? PAL.graniteLight : PAL.graniteMid));
          setV(g, x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // 四面深雕竖向封印符文槽（y = 20..72）：先用 g.clear() 雕出 2 格深槽，再内嵌发光紫蓝符文
  const faces = [
    { dx: 1, dz: 0 },
    { dx: -1, dz: 0 },
    { dx: 0, dz: 1 },
    { dx: 0, dz: -1 },
  ];
  for (const { dx, dz } of faces) {
    for (let y = 20; y <= 72; y += 1) {
      // 跳过三条青铜箍带，使符文槽自然分段
      if ((y >= 31 && y <= 33) || (y >= 49 && y <= 51) || (y >= 67 && y <= 69)) continue;

      // 雕空外层 2 格宽槽口
      for (let t = -2; t <= 2; t += 1) {
        const sx = cx + dx * 12 - dz * t;
        const sz = cz + dz * 12 + dx * t;
        if (Math.abs(t) <= 1) {
          clearV(g, sx, y, sz);
          clearV(g, sx - dx, y, sz - dz);
        } else {
          // 槽边暗石倒角框
          setV(g, sx, y, sz, PAL.graniteDeep, MAT_SOLID);
        }
      }

      // 槽底内嵌锯齿状发光紫蓝封印符文（位于 r = 10 深度）
      const phase = y % 6;
      const offset = phase === 1 || phase === 2 ? 1 : (phase === 4 || phase === 5 ? -1 : 0);
      const rx = cx + dx * 10 - dz * offset;
      const rz = cz + dz * 10 + dx * offset;
      const isNode = phase === 0 || phase === 3;
      setV(g, rx, y, rz, isNode ? PAL.cyanCore : PAL.violetBright, MAT_RUNE);
      if (isNode) {
        setV(g, cx + dx * 10 - dz, y, cz + dz * 10 + dx, PAL.violetGlow, MAT_RUNE);
        setV(g, cx + dx * 10 + dz, y, cz + dz * 10 - dx, PAL.violetGlow, MAT_RUNE);
      } else {
        setV(g, cx + dx * 10, y, cz + dz * 10, PAL.violetDeep, MAT_CRYSTAL);
      }
    }
  }
}

/**
 * 构建缠绕柱身三圈的立体锻铁/古铜锁链环与垂挂至四角系链墩的锁链（y = 17..70）。
 */
function buildCoiledChains(g, cx, cz) {
  // 三圈螺旋缠绕柱身的立体锁链（含逐环起伏的横竖交错链节造型）
  const totalSteps = 216; // 3 整圈，每圈 72 步
  const rChain = 13.7;
  for (let i = 0; i <= totalSteps; i += 1) {
    const t = i / totalSteps;
    const angle = t * Math.PI * 6; // 3 full turns
    const cy = 22.0 + t * 44.0 + Math.sin(angle * 2) * 0.8;
    const px = cx + Math.cos(angle) * rChain;
    const pz = cz + Math.sin(angle) * rChain;

    // 模拟每 6 步一个独立椭圆链节的粗细交替（横节宽、竖节高）
    const linkIdx = Math.floor(i / 6);
    const linkPhase = (i % 6) / 6;
    const isBronzeLink = (linkIdx % 4) === 0;
    const isVerticalLink = (linkIdx % 2) === 0;
    const rHoriz = isVerticalLink ? 1.1 : 1.55 + Math.sin(linkPhase * Math.PI) * 0.35;
    const rVert = isVerticalLink ? 1.65 + Math.sin(linkPhase * Math.PI) * 0.35 : 1.05;

    for (let ox = -2; ox <= 2; ox += 1) {
      for (let oy = -2; oy <= 2; oy += 1) {
        for (let oz = -2; oz <= 2; oz += 1) {
          const dH = Math.hypot(ox, oz) / rHoriz;
          const dV = Math.abs(oy) / rVert;
          if (dH * dH + dV * dV > 1.05) continue;
          let col;
          if (isBronzeLink) {
            col = oy > 0 ? PAL.bronzeBright : (oy < 0 ? PAL.bronzeDeep : PAL.bronzeMid);
          } else {
            col = oy > 0 ? PAL.ironBright : (oy < 0 ? PAL.ironDeep : PAL.ironMid);
          }
          setV(g, px + ox, cy + oy, pz + oz, col, isBronzeLink ? MAT_BRASS : MAT_FORGED);
        }
      }
    }
  }

  // 两条重型垂挂锻铁锁链：从柱身下圈分别斜拉锚定至对角系链墩（(-16,-16) 与 (+16,+16)）
  for (const s of [-1, 1]) {
    sweepTube3D(
      g,
      [
        [cx + s * 9.5, 29, cz + s * 9.5],
        [cx + s * 12.2, 23, cz + s * 12.2],
        [cx + s * 14.5, 19, cz + s * 14.5],
        [cx + s * 16.0, 17, cz + s * 16.0],
      ],
      1.35,
      1.25,
      (x, y, z, t) => (((Math.round(t * 14) & 1) === 0) ? PAL.ironBright : PAL.ironDark),
      MAT_FORGED,
      16
    );
  }
}

/**
 * 构建柱顶冠台、四向镂空青铜锁链锚环、四爪青铜抱晶托与发光封印晶块（y = 78..104）。
 */
function buildCrownAnchorRingsAndCrystal(g, cx, cz) {
  // 1. 柱顶阶梯冠台与青铜围箍（y = 78..85）
  for (let y = 78; y <= 85; y += 1) {
    const rOct = y <= 81 ? 15.2 : (y <= 83 ? 13.5 : 10.5);
    const span = Math.ceil(rOct) + 1;
    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        if (ax > rOct || az > rOct || ax + az > rOct * 1.42) continue;
        const isEdge = ax >= rOct - 1.3 || az >= rOct - 1.3 || ax + az >= rOct * 1.42 - 1.5;
        if (y === 80 || y === 81) {
          setV(g, x, y, z, isEdge ? PAL.bronzeBright : PAL.bronzeDeep, MAT_BRASS);
        } else if (y === 84 || y === 85) {
          setV(g, x, y, z, isEdge ? PAL.bronzeMid : PAL.graniteDeep, isEdge ? MAT_BRASS : MAT_SOLID);
        } else {
          setV(g, x, y, z, isEdge ? PAL.graniteLight : PAL.graniteDark, MAT_SOLID);
        }
      }
    }
  }

  // 2. 四向柱顶镂空青铜锁链锚环（+X, -X, +Z, -Z，y = 76..84，环眼真镂空）
  const dirs = [
    { dx: 1, dz: 0 },
    { dx: -1, dz: 0 },
    { dx: 0, dz: 1 },
    { dx: 0, dz: -1 },
  ];
  for (const { dx, dz } of dirs) {
    // 锚环安装座块（r = 14..16）
    for (let oy = -2; oy <= 2; oy += 1) {
      for (let ot = -2; ot <= 2; ot += 1) {
        setV(g, cx + dx * 15 - dz * ot, 80 + oy, cz + dz * 15 + dx * ot, PAL.ironDark, MAT_FORGED);
      }
    }
    // 垂悬立环（中心在 r = 17.5, y = 78.5，外半径 4.0，内孔半径 2.1）
    const rcX = cx + dx * 17.5;
    const rcZ = cz + dz * 17.5;
    const rcY = 78.5;
    for (let oy = -4; oy <= 4; oy += 1) {
      for (let ot = -4; ot <= 4; ot += 1) {
        const d = Math.hypot(oy, ot);
        if (d < 2.1 || d > 4.2) continue;
        for (let dr = -1; dr <= 1; dr += 1) {
          if (Math.abs(dr) === 1 && d > 3.6) continue;
          const vx = rcX + dx * dr - dz * ot;
          const vz = rcZ + dz * dr + dx * ot;
          const col = oy > 1 ? PAL.bronzeBright : (oy < -1 ? PAL.bronzeDeep : PAL.ironMid);
          setV(g, vx, rcY + oy, vz, col, (oy > 1 || oy < -1) ? MAT_BRASS : MAT_FORGED);
        }
      }
    }
  }

  // 3. 四道青铜曲面抱晶弧爪（从四角拱护中央封印晶块，y = 83..97）
  for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
    sweepTube3D(
      g,
      [
        [cx + sx * 8.5, 83.5, cz + sz * 8.5],
        [cx + sx * 9.8, 89.0, cz + sz * 9.8],
        [cx + sx * 7.2, 95.5, cz + sz * 7.2],
      ],
      1.45,
      0.85,
      (x, y, z, t) => (t > 0.65 ? PAL.bronzeBright : (t < 0.25 ? PAL.bronzeDeep : PAL.bronzeMid)),
      MAT_FORGED,
      16
    );
  }

  // 4. 柱头多面发光封印晶块（y = 84..104，半透紫晶外层 + 炽亮紫青发光晶核）
  for (let y = 84; y <= 104; y += 1) {
    let rCrys;
    if (y <= 88) {
      rCrys = 4.2 + ((y - 84) / 4) * 2.4;
    } else if (y <= 96) {
      rCrys = 6.6 - ((y - 88) / 8) * 0.8;
    } else {
      // 锐利多面晶尖收束至单点
      const u = (y - 96) / 8;
      rCrys = 5.8 * Math.pow(1 - u, 1.15);
    }
    const span = Math.ceil(rCrys) + 1;
    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        // 八面棱晶截断
        if (ax > rCrys || az > rCrys || ax + az > rCrys * 1.38) continue;

        const dist = Math.hypot(ax, az);
        if (dist <= rCrys * 0.42 && y >= 87 && y <= 100) {
          setV(g, x, y, z, y >= 92 && y <= 96 ? PAL.cyanCore : PAL.violetGlow, MAT_RUNE);
        } else if (dist <= rCrys * 0.72 || y >= 101) {
          setV(g, x, y, z, (y % 4 === 0) ? PAL.cyanRune : PAL.violetBright, MAT_RUNE);
        } else {
          setV(g, x, y, z, (ax + az > rCrys * 1.2) ? PAL.violetMid : PAL.violetDeep, MAT_CRYSTAL);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(60, 110, 60, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);
  const cx = 30;
  const cz = 30;

  // 1. 厚重阶梯八角花岗岩柱基与四角锻铁系链墩（y = 0..19）
  buildSteppedOctagonalPlinth(g, cx, cz);

  // 2. 四面深雕竖向封印符文槽的八角花岗岩柱身（y = 14..78）
  buildRuneCarvedShaft(g, cx, cz);

  // 3. 缠绕三圈的立体锻铁/古铜锁链环与垂挂系链（y = 17..68）
  buildCoiledChains(g, cx, cz);

  // 4. 柱顶冠台、四向镂空青铜锁链锚环、四爪抱晶托与发光封印晶块（y = 78..104）
  buildCrownAnchorRingsAndCrystal(g, cx, cz);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export const buildVisual = build;

export default {
  id: DEFAULT_ID,
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
};
