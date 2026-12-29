/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p5p_miasma_vent_nozzle.js
 * Phase 5 迷宫炼金机关微体素精雕：瘴气排放喷口（c6_lab_miasma_vent_nozzle）
 * 纯硬质微体素精雕（VS = 1/64m，全高约 1.03m，占地约 0.88m x 0.88m），无水体/布料/植被。
 * 结构包含：八角石砌压板底座与锻铁地脚压码、螺栓紧固青铜法兰、
 * 铆钉铸铜球形调压腔与喇叭形排气管身、四向辐条调压手轮与泄压阀杆、
 * 发光毒绿压力表盘（emissive_rune）、以及经 g.clear() 真挖空内部气腔的镂空铸铜十字栅格喷口。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 64; // 0.015625m/体素
const DEFAULT_ID = 'c6_lab_miasma_vent_nozzle';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.7968, 1.0156, 0.7968]);

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_mechanism',
  subcategory: 'miasma_vent_nozzle',
  sizeM: SIZE_M,
  interactionSockets: [
    {
      id: 'valve_control_front',
      kind: 'control',
      approachLocal: { position: { x: 0, y: 0, z: 0.85 }, yawRad: Math.PI },
      contactLocal: { position: { x: 0, y: 0.5, z: 0.4 }, yawRad: Math.PI },
      exitLocal: { position: { x: 0, y: 0, z: 0.85 }, yawRad: Math.PI },
    },
  ],
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: [
    {
      id: 'miasma_pressure_valve',
      kind: 'control',
      socket: 'valve_control_front',
      at: [0, 0.5, 0.4],
      rotation: [0, 0, 0, 1],
    },
  ],
});

// 材质通道
const MAT_SOLID = 'stone';
const MAT_FORGED = 'brass';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_RUNE = 'emissive_rune';

// 19 阶地牢沼石、硫磺蚀垢、氧化青铜、锻铁铆钉与毒绿瘴气幽光色板（全整数 RGB）
const PAL = Object.freeze({
  // 八角石砌压板底座
  stoneDeep: 0x262d2a,
  stoneDark: 0x37423c,
  stoneMid: 0x4c5950,
  stoneLight: 0x677568,
  sulfurCrust: 0x8f8a42,
  // 氧化青铜与铜绿包浆（metallic_forged）
  bronzeShadow: 0x3b2a17,
  bronzeDark: 0x634828,
  bronzeMid: 0x8f6b3a,
  bronzeBright: 0xc29855,
  verdigris: 0x3c7a6b,
  // 锻铁箍环、螺栓与手轮（metallic_forged）
  ironDeep: 0x1c2026,
  ironDark: 0x323842,
  ironMid: 0x525b69,
  ironBright: 0x8590a1,
  // 毒绿瘴气内芯与压力表盘幽光（emissive_rune / translucent_crystal）
  miasmaDeep: 0x15803d,
  miasmaMid: 0x22c55e,
  miasmaLime: 0x84cc16,
  miasmaBright: 0xbef264,
  miasmaCore: 0xeaff9c,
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
 * 构建八角石砌压板底座、硫磺蚀垢与八组锻铁地脚压码（y = 0..10）。
 */
function buildOctagonalStonePlinth(g, cx, cz) {
  for (let y = 0; y <= 10; y += 1) {
    const rOct = y <= 4 ? 25.0 : (y <= 8 ? 22.5 : 20.0);
    const span = Math.ceil(rOct) + 1;
    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const ax = Math.abs(x - cx);
        const az = Math.abs(z - cz);
        // 正八边形判定
        if (ax > rOct || az > rOct || ax + az > rOct * 1.42) continue;

        let col = PAL.stoneMid;
        const blockHash = ((Math.floor(x / 5) * 7 + Math.floor(z / 5) * 11 + y * 3) & 7);
        const isMortar = (x % 5 === 0 || z % 5 === 0) && y >= 1 && y <= 8;
        if (y === 0) {
          col = PAL.stoneDeep;
        } else if (y === 4 || y === 8 || y === 10) {
          col = (ax > rOct - 1.5 || az > rOct - 1.5) ? PAL.stoneLight : PAL.stoneMid;
        } else if (isMortar) {
          col = PAL.stoneDeep;
        } else if (y >= 7 && blockHash === 0) {
          col = PAL.sulfurCrust;
        } else {
          col = blockHash <= 2 ? PAL.stoneDark : (blockHash >= 6 ? PAL.stoneLight : PAL.stoneMid);
        }
        setV(g, x, y, z, col, MAT_SOLID);
      }
    }
  }

  // 八组锻铁地脚压码与硫磺石缝幽光（周向每 45°）
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    for (let r = 17; r <= 23; r += 1) {
      const px = cx + ca * r;
      const pz = cz + sa * r;
      const yTop = r <= 20 ? 11 : 9;
      for (let y = 5; y <= yTop; y += 1) {
        setV(g, px, y, pz, y === yTop ? PAL.ironBright : PAL.ironDark, MAT_FORGED);
        setV(g, px - sa, y, pz + ca, PAL.ironMid, MAT_FORGED);
      }
    }
    // 对角两道石缝渗出毒绿幽光
    if (k === 1 || k === 5) {
      for (let r = 14; r <= 22; r += 1) {
        setV(g, cx + ca * r, 9, cz + sa * r, r > 18 ? PAL.miasmaLime : PAL.miasmaBright, MAT_RUNE);
      }
    }
  }
}

/**
 * 构建螺栓铸铜法兰、球形调压腔、喇叭形排气管身与镂空铜栅喷口（y = 10..65）。
 */
function buildFlaredBronzeNozzle(g, cx, cz) {
  function outerRadiusAt(y) {
    if (y <= 14) return 18.0; // 重型底法兰
    if (y <= 22) {
      // 束颈段（18 -> 11.5）
      const u = (y - 14) / 8;
      return 14.0 - u * 2.5;
    }
    if (y <= 40) {
      // 铆钉球形调压腔（y = 22..40，中腹鼓至 16.5）
      const u = (y - 22) / 18;
      const bulge = Math.sin(u * Math.PI) * 5.2;
      return 11.5 + bulge;
    }
    if (y <= 58) {
      // 喇叭形排气管身外撇（11.5 -> 20.5）
      const u = (y - 40) / 18;
      return 11.5 + Math.pow(u, 1.35) * 9.0;
    }
    // 顶部加厚喷口铜沿（y = 59..64）
    return 21.2 - (y === 64 ? 0.6 : 0);
  }

  // 1. 管体外壳与铆钉、铜绿包浆、铁箍成型（y = 10..64）
  for (let y = 10; y <= 64; y += 1) {
    const baseR = outerRadiusAt(y);
    const isEquatorialFlange = y >= 30 && y <= 32;
    const isIronHoop = y === 46 || y === 47 || y === 54 || y === 55;
    const rEff = isEquatorialFlange ? baseR + 1.8 : (isIronHoop ? baseR + 0.9 : baseR);
    const span = Math.ceil(rEff) + 2;

    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);

        // 下束颈 8 道加强肋筋
        const finAdd = (y >= 15 && y <= 23 && Math.cos(8 * theta) > 0.72) ? 1.8 : 0;
        const localR = rEff + finAdd;
        if (dist > localR) continue;

        let col = PAL.bronzeMid;
        if (isIronHoop) {
          const isRivet = Math.cos(12 * theta) > 0.82 && dist > localR - 1.3;
          col = isRivet ? PAL.ironBright : (y === 46 || y === 54 ? PAL.ironDeep : PAL.ironDark);
        } else if (isEquatorialFlange) {
          const isBolt = Math.cos(12 * theta) > 0.78 && dist > localR - 1.6;
          col = isBolt ? PAL.ironBright : (y === 31 ? PAL.bronzeBright : PAL.bronzeDark);
        } else if (y <= 14) {
          col = y === 14 ? PAL.bronzeBright : (y === 10 ? PAL.bronzeShadow : PAL.bronzeDark);
        } else if (y >= 59) {
          // 喷口厚沿：亮铜滚边 + 铜绿腐蚀斑
          const patina = Math.sin(theta * 5 + y * 0.7) > 0.62;
          col = y === 63 || y === 64
            ? (patina ? PAL.verdigris : PAL.bronzeBright)
            : (patina ? PAL.verdigris : PAL.bronzeMid);
        } else {
          // 氧化青铜管身自然铜绿与高光起伏
          const patina = Math.sin(theta * 3 + y * 0.25) * Math.cos(theta * 5 - y * 0.18) > 0.42;
          if (finAdd > 0) col = PAL.ironMid;
          else if (patina && dist > localR - 1.6) col = PAL.verdigris;
          else if (Math.cos(8 * theta) > 0.5 && dist > localR - 1.5) col = PAL.bronzeBright;
          else if (dist > localR - 1.5) col = PAL.bronzeMid;
          else col = PAL.bronzeDark;
        }
        setV(g, x, y, z, col, MAT_FORGED);
      }
    }
  }

  // 底法兰 8 枚大号六角锻铁螺栓（y = 14..16）
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4 + Math.PI / 8;
    const bx = Math.round(cx + Math.cos(a) * 16.0);
    const bz = Math.round(cz + Math.sin(a) * 16.0);
    for (let dx = -1; dx <= 1; dx += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (Math.abs(dx) === 1 && Math.abs(dz) === 1) continue;
        setV(g, bx + dx, 15, bz + dz, PAL.ironMid, MAT_FORGED);
        setV(g, bx + dx, 16, bz + dz, PAL.ironBright, MAT_FORGED);
      }
    }
  }

  // 2. 使用 g.clear() 真挖空内部瘴气腔室与喇叭喷口（y = 26..64）
  for (let y = 26; y <= 64; y += 1) {
    const outerR = outerRadiusAt(y);
    const wallThick = y >= 59 ? 2.6 : 2.8;
    const innerR = Math.max(0, outerR - wallThick);
    const span = Math.ceil(innerR) + 2;

    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist <= innerR) {
          clearV(g, x, y, z);
        } else if (dist <= innerR + 1.2 && dist <= outerR - 0.8) {
          // 腔室内壁附着暗铁烟垢与隐约毒绿荧光纹
          const isGlowVein = y <= 54 && (y % 5 === 0) && Math.cos(Math.atan2(z - cz, x - cx) * 4) > 0.65;
          setV(g, x, y, z, isGlowVein ? PAL.miasmaMid : PAL.ironDeep, isGlowVein ? MAT_RUNE : MAT_FORGED);
        }
      }
    }
  }

  // 3. 喷口内芯毒绿炼金瘴气发光反应核心（坐落于挖空腔室底部 y = 26..36）
  for (let y = 26; y <= 36; y += 1) {
    const coreR = y <= 30 ? 9.5 : 9.5 - (y - 30) * 1.1;
    const span = Math.ceil(coreR) + 1;
    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist > coreR) continue;
        let col = PAL.miasmaLime;
        let mat = MAT_RUNE;
        if (dist <= 3.5 && y >= 31) col = PAL.miasmaCore;
        else if (dist <= 6.2) col = PAL.miasmaBright;
        else if (y <= 28) { col = PAL.miasmaDeep; mat = MAT_CRYSTAL; }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 4. 顶部镂空铸铜十字与双环排气栅格（y = 60..63，留出真实透空气口直视内部毒绿核心）
  for (let y = 60; y <= 63; y += 1) {
    const rMax = 19.5;
    for (let x = cx - 20; x <= cx + 20; x += 1) {
      for (let z = cz - 20; z <= cz + 20; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        if (dist > rMax) continue;

        const onInnerRing = Math.abs(dist - 10.0) <= 1.25;
        const onCenterHub = dist <= 3.2;
        const onCrossBar = Math.abs(dx) <= 1.2 || Math.abs(dz) <= 1.2;
        const onDiagBar = dist > 10.0 && (Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1.1);

        if (onCenterHub) {
          // 喷口中央毒绿排气芯帽
          if (y === 63 && dist <= 1.8) {
            setV(g, x, y, z, PAL.miasmaCore, MAT_RUNE);
          } else {
            setV(g, x, y, z, y === 63 ? PAL.bronzeBright : PAL.ironDark, MAT_FORGED);
          }
        } else if (onInnerRing || onCrossBar || onDiagBar) {
          const isTop = y === 63;
          setV(g, x, y, z, isTop ? PAL.bronzeBright : (y === 60 ? PAL.bronzeShadow : PAL.bronzeMid), MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建四向压力调节手轮、正面发光毒绿压力表盘与双侧泄压阀杆（y = 26..56）。
 */
function buildValvesAndPressureGauges(g, cx, cz) {
  const yValve = 31;

  // 1. 四个方向（+X, -X, +Z, -Z）安装辐条压力调节手轮
  const dirs = [
    { dx: 1, dz: 0 },
    { dx: -1, dz: 0 },
    { dx: 0, dz: 1 },
    { dx: 0, dz: -1 },
  ];

  for (const { dx, dz } of dirs) {
    // 阀体短管与铜螺母（r = 15..22）
    for (let r = 15; r <= 23; r += 1) {
      const px = cx + dx * r;
      const pz = cz + dz * r;
      const rad = r <= 19 ? 2.4 : 1.4;
      for (let oy = -2; oy <= 2; oy += 1) {
        for (let ot = -2; ot <= 2; ot += 1) {
          if (Math.hypot(oy, ot) > rad) continue;
          const vx = px - dz * ot;
          const vz = pz + dx * ot;
          const col = r === 19 || r === 23 ? PAL.bronzeBright : PAL.ironDark;
          setV(g, vx, yValve + oy, vz, col, MAT_FORGED);
        }
      }
    }

    // 圆形锻铁四辐手轮（位于 r = 23 平面，半径 6.0）
    const wx = cx + dx * 23;
    const wz = cz + dz * 23;
    const wheelR = 6.0;
    for (let oy = -7; oy <= 7; oy += 1) {
      for (let ot = -7; ot <= 7; ot += 1) {
        const d = Math.hypot(oy, ot);
        const onRim = d >= wheelR - 1.1 && d <= wheelR + 0.6;
        const onSpoke = d < wheelR && (Math.abs(oy) <= 0.8 || Math.abs(ot) <= 0.8);
        if (!onRim && !onSpoke) continue;
        const vx = wx - dz * ot;
        const vz = wz + dx * ot;
        const col = onRim ? (oy > 3 ? PAL.bronzeBright : PAL.ironMid) : PAL.ironDark;
        setV(g, vx, yValve + oy, vz, col, MAT_FORGED);
      }
    }
    // 手轮中心毒绿压力指示点
    setV(g, cx + dx * 24, yValve, cz + dz * 24, PAL.miasmaBright, MAT_RUNE);
  }

  // 2. 前后双面（+Z 与 -Z）高耸炼金发光压力表盘（y = 43..51）
  for (const sz of [1, -1]) {
    // 铜管支座连接管身至表盘
    for (let r = 13; r <= 19; r += 1) {
      setV(g, cx, 47, cz + sz * r, PAL.bronzeMid, MAT_FORGED);
      setV(g, cx, 46, cz + sz * r, PAL.bronzeDark, MAT_FORGED);
      setV(g, cx - 1, 47, cz + sz * r, PAL.bronzeDark, MAT_FORGED);
      setV(g, cx + 1, 47, cz + sz * r, PAL.bronzeDark, MAT_FORGED);
    }
    const zDial = cz + sz * 19;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dy);
        if (d > 4.4) continue;
        if (d >= 3.2) {
          // 青铜仪表外圈
          setV(g, cx + dx, 47 + dy, zDial, dy > 1 ? PAL.bronzeBright : PAL.bronzeDark, MAT_FORGED);
          setV(g, cx + dx, 47 + dy, zDial - sz, PAL.ironDeep, MAT_FORGED);
        } else {
          // 毒绿荧光压力表盘面 + 锻铁斜指针
          const isNeedle = (dx >= 0 && dy >= 0 && Math.abs(dx - dy) <= 0.5) || (dx === 0 && dy === 0);
          if (isNeedle) {
            setV(g, cx + dx, 47 + dy, zDial, PAL.ironDeep, MAT_FORGED);
          } else {
            const col = d <= 1.6 ? PAL.miasmaCore : PAL.miasmaLime;
            setV(g, cx + dx, 47 + dy, zDial, col, MAT_RUNE);
          }
          setV(g, cx + dx, 47 + dy, zDial - sz, PAL.bronzeShadow, MAT_FORGED);
        }
      }
    }
  }

  // 3. 左右两侧（+X 与 -X）弯曲铜质泄压阀旁通管与顶阀杆（y = 18..57）
  for (const sx of [-1, 1]) {
    sweepTube3D(
      g,
      [
        [cx + sx * 12.5, 20, cz + 7],
        [cx + sx * 18.5, 24, cz + 8],
        [cx + sx * 19.5, 42, cz + 7],
        [cx + sx * 18.0, 52, cz + 5],
        [cx + sx * 16.0, 56, cz + 3],
      ],
      1.35,
      1.2,
      (x, y, z, t) => (t > 0.75 ? PAL.bronzeBright : (Math.round(y) % 6 === 0 ? PAL.ironBright : PAL.bronzeMid)),
      MAT_FORGED,
      16
    );
    // 泄压阀杆顶部荧光排气孔
    setV(g, cx + sx * 19.5, 43, cz + 8, PAL.miasmaBright, MAT_RUNE);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(66, 70, 66, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);
  const cx = 33;
  const cz = 33;

  // 1. 八角石砌压板底座、硫磺蚀垢与锻铁地脚压码（y = 0..10）
  buildOctagonalStonePlinth(g, cx, cz);

  // 2. 螺栓铸铜法兰、球形调压腔、喇叭形排气管身与镂空铜栅喷口（y = 10..64）
  buildFlaredBronzeNozzle(g, cx, cz);

  // 3. 四向压力调节手轮、双面发光毒绿压力表盘与双侧泄压阀杆（y = 20..56）
  buildValvesAndPressureGauges(g, cx, cz);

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
