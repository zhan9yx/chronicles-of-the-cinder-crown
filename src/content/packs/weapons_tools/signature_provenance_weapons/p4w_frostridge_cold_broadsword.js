/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_frostridge_cold_broadsword.js
 * Phase 4 Part B 便携武器精雕：霜棱寒阔剑（c9_wpn_frostridge_cold_broadsword）
 * 1.75m 人类单手/双手通用北境寒铁阔剑比例（全长约 1.20m，横挡宽约 0.32m，VS = 1/128m），纯便携无底座/无陈列台。
 * 结构包含：爪扣冰晶核心的寒铁八棱配重剑首、炭灰鲨鱼皮双段缠绕长柄与铆钉束腰环、
 * 镶嵌冰石英徽记与四枚下垂苍白狼骨牙的寒铁狼首横挡、
 * 以及雪泉骤冷淬火的四折棱灰蓝宽阔剑身（含双面发光冰霜符文血槽与锐利菱面剑锋）。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c9_wpn_frostridge_cold_broadsword';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.336, 1.2031, 0.086]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['weapon', 'broadsword', 'sword', 'cold_iron', 'melee', 'provenance', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'weapon_tool',
  subcategory: 'broadsword',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'forged_metal';
const MAT_BONE = 'plaster';
const MAT_SHAGREEN = 'scale';
const MAT_FORGED = 'forged_metal';
const MAT_CRYSTAL = 'ice';
const MAT_RUNE = 'emissive_rune';

// 19 阶雪泉寒钢、铁棘枪铁、冰石英晶核、北境狼骨与炭灰鲨鱼皮色板（全整数 RGB）
const PAL = Object.freeze({
  // 雪泉淬火寒钢与剑锋（metallic_forged）
  edgeBright: 0xebf6ff,
  frostSteel: 0xc4ddf2,
  paleSteel: 0x9ab8d4,
  coldIron: 0x67839e,
  slateIron: 0x415469,
  darkIron: 0x25303d,
  // 枪铁护手铆钉与骨架（metallic_forged）
  gunmetalMid: 0x5c6673,
  gunmetalBright: 0x8d97a6,
  // 冰石英晶核与霜纹符文（translucent_crystal / emissive_rune）
  iceDeep: 0x1e6fa3,
  iceMid: 0x38a8e0,
  iceBright: 0x7dd8ff,
  iceGlow: 0xc7f3ff,
  // 北境苍白狼骨牙饰
  boneBright: 0xedeae0,
  boneMid: 0xcfc9b8,
  boneShadow: 0x9e9785,
  // 炭灰鲨鱼皮长柄与黑铁绞线
  shagreenLight: 0x475161,
  shagreenMid: 0x323945,
  shagreenDark: 0x21262e,
  cordBlack: 0x15181e,
});

function setV(g, x, y, z, color, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.sx || iy < 0 || iy >= g.sy || iz < 0 || iz >= g.sz) return;
  g.set(ix, iy, iz, color, mat);
}

/**
 * 3D 连续扫描管体，用于护手翼臂与下垂狼牙的实心 6-连通成型。
 */
function sweepTube3D(g, pts, rx0, rz0, rx1, rz1, colorFn, mat = MAT_SOLID, stepsPerSeg = 20) {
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
      const rx = rx0 + (rx1 - rx0) * gt;
      const rz = rz0 + (rz1 - rz0) * gt;
      const ry = Math.max(0.9, rx * 0.85);
      for (let ix = Math.floor(px - rx - 0.5); ix <= Math.ceil(px + rx + 0.5); ix += 1) {
        for (let iy = Math.floor(py - ry - 0.5); iy <= Math.ceil(py + ry + 0.5); iy += 1) {
          for (let iz = Math.floor(pz - rz - 0.5); iz <= Math.ceil(pz + rz + 0.5); iz += 1) {
            const dx = (ix - px) / Math.max(0.5, rx);
            const dy = (iy - py) / Math.max(0.5, ry);
            const dz = (iz - pz) / Math.max(0.5, rz);
            if (dx * dx + dy * dy + dz * dz <= 1.05) {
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
 * 构建爪扣冰石英核心的北境寒铁八棱配重剑首（y = 0..14）。
 */
function buildClawedFrostPommel(g, cx, cz) {
  const profile = [
    [0, 2.2, 2.0],
    [2, 3.6, 3.1],
    [5, 4.8, 4.0],
    [8, 4.8, 4.0],
    [11, 3.6, 3.1],
    [14, 2.8, 2.4],
  ];

  for (let y = 0; y <= 14; y += 1) {
    let rx = 2.8;
    let rz = 2.4;
    for (let i = 0; i < profile.length - 1; i += 1) {
      const [y0, rx0, rz0] = profile[i];
      const [y1, rx1, rz1] = profile[i + 1];
      if (y >= y0 && y <= y1) {
        const t = (y - y0) / Math.max(1, y1 - y0);
        rx = rx0 + (rx1 - rx0) * t;
        rz = rz0 + (rz1 - rz0) * t;
        break;
      }
    }
    for (let x = Math.floor(cx - rx - 0.5); x <= Math.ceil(cx + rx + 0.5); x += 1) {
      for (let z = Math.floor(cz - rz - 0.5); z <= Math.ceil(cz + rz + 0.5); z += 1) {
        const dx = Math.abs(x - cx) / rx;
        const dz = Math.abs(z - cz) / rz;
        // 八角棱面截断
        if (dx > 1.02 || dz > 1.02 || dx + dz > 1.48) continue;

        let col = PAL.slateIron;
        let mat = MAT_FORGED;
        if (y <= 1 || y >= 13) {
          col = PAL.darkIron;
        } else if (dx > 0.78 && y >= 5 && y <= 8 && Math.abs(z - cz) <= 1) {
          // 两侧苍白狼骨嵌片
          col = y === 6 || y === 7 ? PAL.boneBright : PAL.boneMid;
          mat = MAT_BONE;
        } else if (dx + dz > 1.25) {
          col = PAL.gunmetalBright;
        } else {
          col = ((y & 1) === 0) ? PAL.slateIron : PAL.coldIron;
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 剑首前后双面镶嵌冰石英核心与爪扣（y = 4..9）
  for (const sz of [-1, 1]) {
    const zFace = cz + sz * 4;
    for (let y = 4; y <= 9; y += 1) {
      for (let x = cx - 2; x <= cx + 2; x += 1) {
        if (Math.abs(x - cx) === 2 && (y === 4 || y === 9)) continue;
        const isCore = Math.abs(x - cx) <= 1 && y >= 6 && y <= 7;
        const isMid = Math.abs(x - cx) <= 1 && (y === 5 || y === 8);
        if (isCore) {
          setV(g, x, y, zFace, PAL.iceGlow, MAT_RUNE);
          setV(g, x, y, zFace + sz, PAL.iceBright, MAT_CRYSTAL);
        } else if (isMid) {
          setV(g, x, y, zFace, PAL.iceMid, MAT_CRYSTAL);
        } else {
          setV(g, x, y, zFace, PAL.darkIron, MAT_FORGED);
        }
      }
    }
  }
}

/**
 * 构建炭灰鲨鱼皮双段缠绕长柄与中段寒铁束腰环（y = 14..41）。
 */
function buildShagreenGrip(g, cx, cz) {
  for (let y = 14; y <= 41; y += 1) {
    const t = (y - 14) / 27;
    // 微鼓椭圆形单双手长柄截面
    const swell = Math.sin(Math.PI * t) * 0.4;
    const rx = 2.9 + swell;
    const rz = 2.3 + swell * 0.7;
    const isWaistRing = y >= 26 && y <= 29;
    const isEndCollar = y === 14 || y === 15 || y === 40 || y === 41;

    for (let x = Math.floor(cx - rx - 0.6); x <= Math.ceil(cx + rx + 0.6); x += 1) {
      for (let z = Math.floor(cz - rz - 0.6); z <= Math.ceil(cz + rz + 0.6); z += 1) {
        const erx = isWaistRing || isEndCollar ? rx + 0.45 : rx;
        const erz = isWaistRing || isEndCollar ? rz + 0.45 : rz;
        const dx = (x - cx) / erx;
        const dz = (z - cz) / erz;
        if (dx * dx + dz * dz > 1.04) continue;

        if (isWaistRing) {
          const isRivet = (y === 27 || y === 28) && (Math.abs(x - cx) >= 3 || Math.abs(z - cz) >= 2);
          setV(g, x, y, z, isRivet ? PAL.gunmetalBright : (y === 26 || y === 29 ? PAL.darkIron : PAL.gunmetalMid), MAT_FORGED);
        } else if (isEndCollar) {
          setV(g, x, y, z, y === 14 || y === 41 ? PAL.darkIron : PAL.gunmetalMid, MAT_FORGED);
        } else {
          // 炭灰鲨鱼皮颗粒与斜向黑铁绞线缠绕
          const spiral = ((y + Math.round((x - cx) * 0.65)) % 4 + 4) % 4;
          const pebble = ((x * 7 + y * 13 + z * 5) & 7);
          let col = PAL.shagreenMid;
          if (spiral === 0) col = PAL.cordBlack;
          else if (pebble <= 1) col = PAL.shagreenDark;
          else if (pebble >= 6) col = PAL.shagreenLight;
          setV(g, x, y, z, col, spiral === 0 ? MAT_FORGED : MAT_SHAGREEN);
        }
      }
    }
  }
}

/**
 * 构建北境寒铁狼首横挡、双面冰石英徽记与四枚下垂苍白狼骨牙（y = 35..54）。
 */
function buildWolfFangCrossguard(g, cx, cz) {
  // 1. 中央厚重寒铁护手匣（x = cx - 6..cx + 6, y = 41..51, z = cz - 4..cz + 4）
  for (let y = 41; y <= 51; y += 1) {
    for (let x = cx - 6; x <= cx + 6; x += 1) {
      for (let z = cz - 4; z <= cz + 4; z += 1) {
        // 上下棱角倒斜
        if ((y === 41 || y === 51) && (Math.abs(x - cx) === 6 || Math.abs(z - cz) === 4)) continue;
        const isEdge = Math.abs(x - cx) >= 5 || y === 41 || y === 51;
        const isRivet = (y === 43 || y === 49) && Math.abs(x - cx) === 4 && Math.abs(z - cz) === 4;
        let col = PAL.slateIron;
        if (isRivet) col = PAL.frostSteel;
        else if (isEdge) col = PAL.darkIron;
        else if (Math.abs(z - cz) === 4) col = PAL.coldIron;
        setV(g, x, y, z, col, MAT_FORGED);
      }
    }
  }

  // 2. 护手中央双面冰石英菱形徽记（x = cx - 3..cx + 3, y = 43..49, z = cz ± 5）
  for (const sz of [-1, 1]) {
    const zGem = cz + sz * 5;
    for (let y = 43; y <= 49; y += 1) {
      for (let x = cx - 3; x <= cx + 3; x += 1) {
        const manhattan = Math.abs(x - cx) + Math.abs(y - 46);
        if (manhattan > 3) continue;
        if (manhattan === 0) {
          setV(g, x, y, zGem, PAL.iceGlow, MAT_RUNE);
        } else if (manhattan === 1) {
          setV(g, x, y, zGem, PAL.iceBright, MAT_RUNE);
        } else if (manhattan === 2) {
          setV(g, x, y, zGem, PAL.iceMid, MAT_CRYSTAL);
        } else {
          setV(g, x, y, zGem, PAL.iceDeep, MAT_CRYSTAL);
        }
      }
    }
  }

  // 3. 左右寒铁横挡翼臂与狼眉上翘梢端（x = cx ± 5 .. cx ± 20）
  for (const s of [-1, 1]) {
    sweepTube3D(
      g,
      [
        [cx + s * 5, 46, cz],
        [cx + s * 11, 45.5, cz],
        [cx + s * 17, 45, cz],
        [cx + s * 19.5, 47.5, cz],
      ],
      2.6,
      2.7,
      1.6,
      1.7,
      (x, y, z, t) => {
        if (t > 0.8) return PAL.paleSteel;
        if (y >= 47) return PAL.coldIron;
        if (y <= 44) return PAL.darkIron;
        return Math.abs(z - cz) >= 2 ? PAL.gunmetalBright : PAL.slateIron;
      },
      MAT_FORGED,
      18
    );

    // 翼臂正面铆钉细节
    for (const rx of [9, 14]) {
      setV(g, cx + s * rx, 46, cz + 3, PAL.frostSteel, MAT_FORGED);
      setV(g, cx + s * rx, 46, cz - 3, PAL.frostSteel, MAT_FORGED);
    }

    // 外侧长狼骨牙（自护手下沿弧形垂出至 y = 35）
    sweepTube3D(
      g,
      [
        [cx + s * 16.5, 44.5, cz],
        [cx + s * 18.2, 40.5, cz],
        [cx + s * 19.2, 35.5, cz],
      ],
      1.6,
      1.4,
      0.65,
      0.65,
      (x, y, z, t) => (t > 0.65 ? PAL.boneBright : (t > 0.25 ? PAL.boneMid : PAL.boneShadow)),
      MAT_BONE,
      16
    );

    // 内侧短狼骨牙（自护手中段下垂至 y = 38）
    sweepTube3D(
      g,
      [
        [cx + s * 11.2, 44.2, cz],
        [cx + s * 12.4, 41.2, cz],
        [cx + s * 13.0, 38.2, cz],
      ],
      1.35,
      1.25,
      0.6,
      0.6,
      (x, y, z, t) => (t > 0.6 ? PAL.boneBright : (t > 0.25 ? PAL.boneMid : PAL.boneShadow)),
      MAT_BONE,
      14
    );
  }
}

/**
 * 构建雪泉骤冷淬火的四折棱灰蓝宽阔剑身（y = 50..153）与双面发光冰霜符文血槽。
 */
function buildFrostridgeBlade(g, cx, cz) {
  const yStart = 50;
  const yTip = 153;
  const totalLen = yTip - yStart;

  // 1. 剑肩加强雨挡护口（y = 50..58）
  for (let y = 50; y <= 58; y += 1) {
    const t = (y - 50) / 8;
    const hw = Math.round(6.6 - t * 0.6);
    const hz = y <= 54 ? 3 : 2;
    for (let x = cx - hw; x <= cx + hw; x += 1) {
      const dx = Math.abs(x - cx);
      for (let z = cz - hz; z <= cz + hz; z += 1) {
        const dz = Math.abs(z - cz);
        if (dx === hw && dz >= 2) continue;
        let col = PAL.slateIron;
        if (dx === hw) col = PAL.paleSteel;
        else if (y <= 53 && dz === hz) col = PAL.darkIron;
        else if (dx <= 1 && dz === hz) col = PAL.frostSteel;
        setV(g, x, y, z, col, MAT_FORGED);
      }
    }
  }

  // 2. 主剑身四折棱破风阔刃与剑尖（y = 55..153）
  for (let y = 55; y <= yTip; y += 1) {
    const t = (y - yStart) / totalLen; // 0..1
    let halfW;
    if (t < 0.76) {
      // 阔剑主体平缓收窄（halfW: 6.2 -> 4.9）
      halfW = 6.2 - (t / 0.76) * 1.3;
    } else {
      // 锋锐矛尖收束至单点
      const u = (t - 0.76) / 0.24;
      halfW = 4.9 * Math.pow(1 - u, 1.18);
    }
    const iw = Math.round(halfW);

    // 血槽段（y = 59..124）
    const inFuller = y >= 59 && y <= 124;

    for (let dx = -iw; dx <= iw; dx += 1) {
      const x = cx + dx;
      const adx = Math.abs(dx);
      const fracX = iw > 0 ? adx / iw : 0;

      // 四折棱横截面厚度分布：中脊最厚(dz=3)，经折棱台阶(dz=2)向薄刃(dz=0..1)收薄
      let maxDz;
      if (iw === 0) {
        maxDz = 0;
      } else if (t > 0.90) {
        maxDz = adx === 0 ? 1 : 0;
      } else if (adx <= 1) {
        // 血槽内凹一格形成清晰折棱槽沟
        maxDz = inFuller && adx === 0 ? 1 : 2;
      } else if (fracX < 0.55) {
        // 剑脊两侧第二道折棱凸脊
        maxDz = t < 0.80 ? 2 : 1;
      } else if (fracX < 0.85) {
        maxDz = 1;
      } else {
        // 极薄寒光雪泉刃口
        maxDz = 0;
      }

      for (let dz = -maxDz; dz <= maxDz; dz += 1) {
        const z = cz + dz;
        const adz = Math.abs(dz);

        let col = PAL.coldIron;
        let mat = MAT_FORGED;

        if (iw === 0 || adx === iw) {
          // 最外缘雪泉寒光剑锋
          col = PAL.edgeBright;
        } else if (fracX >= 0.72) {
          // 刃坡次亮寒钢
          col = ((y & 3) === 0 && adz === 0) ? PAL.edgeBright : PAL.frostSteel;
        } else if (inFuller && adx <= 1 && adz === maxDz) {
          // 血槽底面深寒铁
          col = adx === 0 ? PAL.darkIron : PAL.slateIron;
        } else if (adx === 2 && inFuller && adz === maxDz) {
          // 夹护血槽的亮银折棱脊线
          col = PAL.paleSteel;
        } else if (!inFuller && adx === 0 && adz === maxDz) {
          // 剑尖中脊亮棱线
          col = PAL.frostSteel;
        } else {
          col = adz === maxDz ? PAL.coldIron : PAL.slateIron;
        }

        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 3. 双面血槽内蚀刻的北境冰霜锯齿符文（y = 63..121，使用 emissive_rune）
  for (let ry = 63; ry <= 117; ry += 10) {
    for (const sz of [-1, 1]) {
      const zRune = cz + sz * 2;
      // 棱形雪霜刻纹（与血槽内壁实心贴合）
      setV(g, cx, ry, zRune, PAL.iceBright, MAT_RUNE);
      setV(g, cx, ry + 1, zRune, PAL.iceGlow, MAT_RUNE);
      setV(g, cx - 1, ry + 2, zRune, PAL.iceMid, MAT_CRYSTAL);
      setV(g, cx + 1, ry + 2, zRune, PAL.iceMid, MAT_CRYSTAL);
      setV(g, cx, ry + 3, zRune, PAL.iceGlow, MAT_RUNE);
      setV(g, cx, ry + 4, zRune, PAL.iceBright, MAT_RUNE);
      // 符文槽内接续连脉
      setV(g, cx, ry + 5, cz + sz, PAL.iceDeep, MAT_CRYSTAL);
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(48, 160, 16, VS));
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
  const cx = 24;
  const cz = 8;

  // 1. 接地八棱寒铁配重剑首与双面冰石英核心（y = 0..14）
  buildClawedFrostPommel(g, cx, cz);

  // 2. 炭灰鲨鱼皮双段缠绕长柄与中段铆钉束腰环（y = 14..41）
  buildShagreenGrip(g, cx, cz);

  // 3. 寒铁狼首横挡、双面冰石英徽记与四枚下垂苍白狼骨牙（y = 35..54）
  buildWolfFangCrossguard(g, cx, cz);

  // 4. 雪泉骤冷淬火四折棱宽阔剑身与双面发光冰霜符文血槽（y = 50..153）
  buildFrostridgeBlade(g, cx, cz);

  // 清除任何非 6-连通悬空残件，确保整体实心落地
  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(entryId, g, ctx, {
    atomicSpec,
    furnishingMeta,
  });
}

export default build;

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}

export const entryId = 'c9_wpn_frostridge_cold_broadsword';
