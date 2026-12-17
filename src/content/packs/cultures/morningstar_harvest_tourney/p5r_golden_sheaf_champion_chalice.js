/**
 * @file src/content/packs/cultures/morningstar_harvest_tourney/p5r_golden_sheaf_champion_chalice.js
 * Phase 5 S 级丰收比武大会遗物精雕：金穗冠军圣杯（c4_ms_relic_golden_sheaf_champion_chalice）
 * 纯硬质微体素精雕（VS = 1/160m，全高约 0.425m，双耳宽约 0.33m），无底座/无布料/无水体。
 * 结构包含：八瓣浮雕荷叶边宽阔杯座、螺旋扭花麦穗立柱与八棱宝石中节（Knop）、
 * 双耳麦穗卷草对称把手、经 g.clear() 真挖空的深腹锻金杯身、杯腹麦穗浮雕带与四向红宝石/琥珀晨星徽章、
 * 以及外撇双珠边麦穗金口沿。
 */

import {
  MASTER,
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 160; // 0.00625m/体素
const DEFAULT_ID = 'c4_ms_relic_golden_sheaf_champion_chalice';

// 实际占位外包尺寸（米）
const SIZE_M = Object.freeze([0.3376, 0.425, 0.2188]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['relic', 'chalice', 'trophy', 'golden_sheaf', 'morningstar_tourney', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'relic_artifact',
  subcategory: 'champion_chalice',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道（Skill 13 锻金 + 宝石半透 + 符文微光）
const MAT_SOLID = 1;
const MAT_FORGED = 'metallic_forged';
const MAT_CRYSTAL = 'translucent_crystal';
const MAT_RUNE = 'emissive_rune';

// 19 阶锻金、古铜暗缝、红宝石、琥珀微光与晨星皇家蓝珐琅色板（全整数 RGB）
const PAL = Object.freeze({
  // 锻金与古铜暗缝层次（metallic_forged）
  goldHighlight: 0xfff3b8,
  goldBright: 0xf7d768,
  goldMid: 0xe3b43b,
  goldWarm: 0xc79124,
  bronzeLight: 0xa6731e,
  bronzeMid: 0x825517,
  bronzeDeep: 0x5c390f,
  bronzeShadow: 0x3d2409,
  patinaDark: 0x291a0d,
  // 红宝石与琥珀宝石徽章（translucent_crystal / emissive_rune）
  rubyDeep: 0x7f131b,
  rubyMid: 0xb91c1c,
  rubyBright: 0xe63946,
  amberDeep: 0xb45309,
  amberMid: 0xd97706,
  amberBright: 0xf59e0b,
  amberGlow: 0xfde047,
  // 晨星丰收大典皇家蓝珐琅嵌饰
  enamelDeep: 0x172e6e,
  enamelMid: 0x1e3a8a,
  enamelBright: 0x3258b8,
});

function setV(g, x, y, z, color, mat = MAT_FORGED) {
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

/**
 * 3D 连续扫描管体，用于双耳麦穗卷草把手的高精度 6-连通成型。
 */
function sweepTube3D(g, pts, r0, r1, colorFn, mat = MAT_FORGED, stepsPerSeg = 22) {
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
 * 构建宽阔八瓣浮雕荷叶边杯座（y = 0..13，底面平稳贴地 y = 0）。
 */
function buildOctalobedFoot(g, cx, cz) {
  const radii = [
    14.2, 14.5, 13.8, 13.0, 12.1, 11.0, 9.8,
    8.7, 7.6, 6.7, 6.2, 5.8, 6.4, 5.5,
  ];
  for (let y = 0; y <= 13; y += 1) {
    const baseR = radii[y];
    const lobeAmp = y <= 8 ? 0.11 * (1 - y / 12) : 0.04;
    const span = Math.ceil(baseR * (1 + lobeAmp)) + 1;
    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);
        const lobeWave = Math.cos(8 * theta);
        const localR = baseR * (1 + lobeAmp * lobeWave);
        if (dist > localR) continue;

        let col = PAL.goldMid;
        let mat = MAT_FORGED;

        if (y === 0) {
          col = dist > localR - 1.4 ? PAL.bronzeDeep : PAL.patinaDark;
        } else if (y === 1) {
          col = dist > localR - 1.3 ? PAL.goldBright : PAL.bronzeMid;
        } else if (y === 2) {
          // 杯座暗金底槽与蓝珐琅镶边
          col = (dist > localR - 1.4 && lobeWave < -0.3) ? PAL.enamelMid : PAL.bronzeShadow;
          mat = (dist > localR - 1.4 && lobeWave < -0.3) ? MAT_SOLID : MAT_FORGED;
        } else if (y >= 3 && y <= 8) {
          // 八瓣浮雕凸脊与暗古铜阴槽
          if (lobeWave > 0.45 && dist > localR - 1.8) {
            col = y <= 5 ? PAL.goldHighlight : PAL.goldBright;
          } else if (lobeWave < -0.45 && dist > localR - 1.8) {
            col = PAL.bronzeDeep;
          } else if (dist > localR - 1.5) {
            col = PAL.goldWarm;
          } else {
            col = PAL.bronzeMid;
          }
        } else if (y === 12) {
          // 束颈串珠亮金环
          col = lobeWave > 0.2 ? PAL.goldHighlight : PAL.goldMid;
        } else {
          col = dist > localR - 1.4 ? PAL.goldWarm : PAL.bronzeDeep;
        }
        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 八瓣杯座每瓣顶峰镶嵌微光红宝石/琥珀小圆珠（y = 5..6）
  for (let k = 0; k < 8; k += 1) {
    const rad = (k * Math.PI) / 4;
    const rGem = 11.4;
    const gx = cx + Math.cos(rad) * rGem;
    const gz = cz + Math.sin(rad) * rGem;
    const isRuby = (k % 2) === 0;
    setV(g, gx, 5, gz, isRuby ? PAL.rubyBright : PAL.amberGlow, isRuby ? MAT_CRYSTAL : MAT_RUNE);
    setV(g, gx, 6, gz, isRuby ? PAL.rubyMid : PAL.amberBright, MAT_CRYSTAL);
  }
}

/**
 * 构建扭花麦穗立柱杯柄与中央八棱宝石中节 Knop（y = 13..32）。
 */
function buildTwistedWheatStem(g, cx, cz) {
  for (let y = 13; y <= 32; y += 1) {
    let baseR;
    if (y <= 18) {
      baseR = 4.6 - ((y - 13) / 5) * 0.6;
    } else if (y <= 26) {
      // 中央饱满八棱中节 Knop（y = 19..26，半径鼓至 7.8）
      const u = (y - 18) / 8;
      baseR = 4.2 + Math.sin(u * Math.PI) * 3.8;
    } else {
      // 上颈束腰衔接杯萼
      const u = (y - 26) / 6;
      baseR = 4.2 + u * 2.1;
    }

    const span = Math.ceil(baseR) + 2;
    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);

        // 螺旋扭花麦穗棱纹（上下颈扭转，中节作八瓣浮雕麦穗鼓腹）
        const twist = (y >= 19 && y <= 26)
          ? Math.cos(8 * theta)
          : Math.cos(6 * theta + y * 0.42);
        const localR = baseR + twist * 0.55;
        if (dist > localR) continue;

        let col = PAL.goldMid;
        if (y === 18 || y === 27) {
          col = PAL.bronzeShadow;
        } else if (twist > 0.45 && dist > localR - 1.3) {
          col = PAL.goldHighlight;
        } else if (twist < -0.45 && dist > localR - 1.3) {
          col = PAL.bronzeDeep;
        } else if (y >= 21 && y <= 24 && dist > localR - 1.4) {
          col = PAL.goldBright;
        } else {
          col = PAL.bronzeLight;
        }
        setV(g, x, y, z, col, MAT_FORGED);
      }
    }
  }

  // 中节 Knop 四向镶嵌红宝石与琥珀浮雕宝石扣（y = 21..24）
  for (let k = 0; k < 4; k += 1) {
    const rad = (k * Math.PI) / 2;
    const rGem = 8.1;
    const gx = cx + Math.cos(rad) * rGem;
    const gz = cz + Math.sin(rad) * rGem;
    setV(g, gx, 22, gz, PAL.amberGlow, MAT_RUNE);
    setV(g, gx, 23, gz, PAL.rubyBright, MAT_CRYSTAL);
    setV(g, cx + Math.cos(rad) * (rGem - 0.5), 21, cz + Math.sin(rad) * (rGem - 0.5), PAL.goldHighlight, MAT_FORGED);
    setV(g, cx + Math.cos(rad) * (rGem - 0.5), 24, cz + Math.sin(rad) * (rGem - 0.5), PAL.goldHighlight, MAT_FORGED);
  }
}

/**
 * 构建深雕杯身、麦穗浮雕带、金边口沿并用 g.clear() 真挖空内壁（y = 31..67）。
 */
function buildHollowedChaliceBowl(g, cx, cz) {
  function outerRadiusAt(y) {
    if (y <= 43) {
      // 下杯萼圆润外展（r: 5.8 -> 14.4）
      const u = (y - 31) / 12;
      return 5.8 + Math.sin(u * Math.PI * 0.5) * 8.6;
    }
    if (y <= 59) {
      // 杯腹微鼓过渡（r: 14.4 -> 15.2）
      const u = (y - 43) / 16;
      return 14.4 + u * 0.8 + Math.sin(u * Math.PI) * 0.35;
    }
    // 外撇麦穗金口沿（r: 15.2 -> 17.2）
    const u = (y - 59) / 8;
    return 15.2 + Math.pow(u, 1.35) * 2.0;
  }

  // 1. 实心外杯壳与精雕浮雕纹饰（y = 31..67）
  for (let y = 31; y <= 67; y += 1) {
    const baseR = outerRadiusAt(y);
    const span = Math.ceil(baseR) + 2;

    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);
        const theta = Math.atan2(dz, dx);

        // 浮雕起伏：下杯萼 16 道麦叶竖棱；中腹麦穗人字斜纹；口沿双珠边
        let reliefOffset = 0;
        const calyxWave = Math.cos(16 * theta);
        const wheatChevron = Math.cos(12 * theta + ((y & 1) ? 0.4 : -0.4) * Math.sin(y * 0.8));
        if (y >= 33 && y <= 43) {
          reliefOffset = calyxWave * 0.55;
        } else if (y >= 46 && y <= 57) {
          reliefOffset = wheatChevron * 0.45;
        } else if (y === 61 || y === 65) {
          // 双珠边金箍凸起
          reliefOffset = 0.55 + Math.cos(24 * theta) * 0.25;
        } else if (y === 67) {
          // 杯口微浮雕麦穗冠节
          reliefOffset = Math.cos(16 * theta) * 0.35;
        }

        const localR = baseR + reliefOffset;
        if (dist > localR) continue;

        let col = PAL.goldMid;
        let mat = MAT_FORGED;

        if (y <= 32) {
          col = PAL.bronzeDeep;
        } else if (y >= 33 && y <= 43) {
          // 下杯萼交错锻金凸棱与古铜暗槽
          if (calyxWave > 0.35 && dist > localR - 1.6) col = PAL.goldBright;
          else if (calyxWave < -0.35 && dist > localR - 1.6) col = PAL.bronzeDeep;
          else col = PAL.goldWarm;
        } else if (y === 44 || y === 45 || y === 58 || y === 59) {
          // 杯腹上下皇家蓝珐琅与暗铜框线
          if (dist > localR - 1.5 && (y === 45 || y === 58)) {
            col = Math.cos(24 * theta) > 0 ? PAL.enamelMid : PAL.enamelDeep;
            mat = MAT_SOLID;
          } else {
            col = PAL.bronzeShadow;
          }
        } else if (y >= 46 && y <= 57) {
          // 杯腹黄金麦穗浮雕带
          const grain = Math.sin(12 * theta + y * 0.55) * Math.sin(12 * theta - y * 0.55);
          if (grain > 0.35 && dist > localR - 1.5) col = PAL.goldHighlight;
          else if (grain < -0.3 && dist > localR - 1.5) col = PAL.bronzeMid;
          else col = PAL.goldMid;
        } else if (y === 61 || y === 65 || y === 67) {
          col = dist > localR - 1.6 ? PAL.goldHighlight : PAL.goldBright;
        } else if (y === 62 || y === 63) {
          // 口沿中凹暗金线衬托浮雕
          col = dist > localR - 1.5 ? PAL.bronzeLight : PAL.goldMid;
        } else {
          col = PAL.goldBright;
        }

        setV(g, x, y, z, col, mat);
      }
    }
  }

  // 2. 使用 g.clear() 真正挖空深雕杯身内壁（y = 37..67），并镀亮内壁抛光金层
  for (let y = 37; y <= 67; y += 1) {
    const outerR = outerRadiusAt(y);
    // 底部半球平滑收底，中上部保持 2.4 格厚实锻金杯壁
    const bottomFactor = y < 44 ? Math.sin(((y - 36) / 8) * Math.PI * 0.5) : 1.0;
    const innerR = Math.max(0, (outerR - 2.45) * bottomFactor);
    const span = Math.ceil(innerR) + 2;

    for (let x = cx - span; x <= cx + span; x += 1) {
      for (let z = cz - span; z <= cz + span; z += 1) {
        const dist = Math.hypot(x - cx, z - cz);
        if (dist <= innerR) {
          clearV(g, x, y, z);
        } else if (dist <= innerR + 1.25 && dist <= outerR - 0.8) {
          // 抛光镜面锻金内壁（深处微暗、口沿高亮）
          const innerCol = y >= 62
            ? PAL.goldHighlight
            : (y >= 46 ? PAL.goldBright : PAL.goldWarm);
          setV(g, x, y, z, innerCol, MAT_FORGED);
        }
      }
    }
  }

  // 3. 前后双面红宝石与琥珀晨星丰收徽章（z = cz ± 15, y = 46..57）
  for (const sz of [-1, 1]) {
    for (let dy = -5; dy <= 5; dy += 1) {
      const y = 51.5 + dy;
      for (let dx = -5; dx <= 5; dx += 1) {
        const dEll = Math.hypot(dx / 4.8, dy / 5.2);
        if (dEll > 1.08) continue;
        const outerR = outerRadiusAt(Math.round(y));
        const zSurf = cz + sz * Math.sqrt(Math.max(0, outerR * outerR - dx * dx));

        if (dEll > 0.78) {
          // 外圈浮雕麦穗亮金框
          const frameCol = ((Math.round(dx + dy) & 1) === 0) ? PAL.goldHighlight : PAL.goldBright;
          setV(g, cx + dx, y, zSurf + sz * 0.8, frameCol, MAT_FORGED);
        } else if (dEll > 0.45) {
          // 刻面红宝石外环
          const rubyCol = dEll > 0.62 ? PAL.rubyDeep : PAL.rubyMid;
          setV(g, cx + dx, y, zSurf + sz * 1.1, rubyCol, MAT_CRYSTAL);
        } else if (dEll > 0.22) {
          // 亮红宝石与琥珀过渡棱
          setV(g, cx + dx, y, zSurf + sz * 1.35, PAL.amberBright, MAT_RUNE);
        } else {
          // 中央晨星琥珀辉光晶核（emissive_rune）
          setV(g, cx + dx, y, zSurf + sz * 1.5, PAL.amberGlow, MAT_RUNE);
        }
      }
    }
  }
}

/**
 * 构建左右对称双耳麦穗卷草把手（±X 侧，y = 33..64，向外舒展至 cx ± 25）。
 */
function buildWheatScrollHandles(g, cx, cz) {
  for (const s of [-1, 1]) {
    // 1. 主 S 形卷草把身（自下杯萼向外下方兜弧、高耸上扬再向内卷扣杯口）
    sweepTube3D(
      g,
      [
        [cx + s * 11.5, 36.0, cz],
        [cx + s * 18.5, 34.5, cz],
        [cx + s * 23.8, 41.0, cz],
        [cx + s * 25.0, 51.5, cz],
        [cx + s * 22.8, 60.5, cz],
        [cx + s * 18.2, 62.5, cz],
        [cx + s * 15.2, 59.5, cz],
      ],
      1.85,
      1.65,
      (x, y, z, t) => {
        if (Math.abs(z - cz) >= 1.2) return PAL.bronzeDeep;
        if (t > 0.4 && t < 0.75) return PAL.goldHighlight;
        return ((Math.round(y) & 1) === 0) ? PAL.goldBright : PAL.goldMid;
      },
      MAT_FORGED,
      18
    );

    // 2. 把手内侧下方小卷涡托撑（增强雕花繁复感与结构稳固度）
    sweepTube3D(
      g,
      [
        [cx + s * 14.0, 42.5, cz],
        [cx + s * 18.5, 43.0, cz],
        [cx + s * 22.5, 47.0, cz],
      ],
      1.25,
      1.1,
      (x, y, z, t) => (t > 0.5 ? PAL.goldBright : PAL.bronzeLight),
      MAT_FORGED,
      14
    );

    // 3. 把手外脊雕刻麦穗金芒叶芽（y = 44, 49, 54, 59）
    for (const [mx, my] of [[24.8, 44], [25.6, 49.5], [25.2, 55], [23.4, 60.5]]) {
      setV(g, cx + s * mx, my, cz, PAL.goldHighlight, MAT_FORGED);
      setV(g, cx + s * (mx + 0.9), my + 1.0, cz, PAL.goldBright, MAT_FORGED);
      setV(g, cx + s * mx, my, cz + 1, PAL.goldWarm, MAT_FORGED);
      setV(g, cx + s * mx, my, cz - 1, PAL.goldWarm, MAT_FORGED);
    }

    // 4. 双耳把顶内嵌琥珀宝石微光扣（x = cx ± 21, y = 62）
    setV(g, cx + s * 20.5, 62.5, cz, PAL.amberGlow, MAT_RUNE);
    setV(g, cx + s * 20.5, 62.5, cz + 1, PAL.amberBright, MAT_CRYSTAL);
    setV(g, cx + s * 20.5, 62.5, cz - 1, PAL.amberBright, MAT_CRYSTAL);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(60, 72, 46, VS);
  const cx = 30;
  const cz = 23;

  // 1. 宽阔八瓣浮雕荷叶边杯座（y = 0..13）
  buildOctalobedFoot(g, cx, cz);

  // 2. 螺旋扭花麦穗立柱杯柄与八棱宝石中节（y = 13..32）
  buildTwistedWheatStem(g, cx, cz);

  // 3. 深雕杯身、麦穗浮雕带、双面红宝石琥珀徽章与真挖空内壁（y = 31..67）
  buildHollowedChaliceBowl(g, cx, cz);

  // 4. 双耳麦穗卷草对称把手（y = 34..63）
  buildWheatScrollHandles(g, cx, cz);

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
