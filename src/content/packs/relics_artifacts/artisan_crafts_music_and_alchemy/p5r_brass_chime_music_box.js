/**
 * @file src/content/packs/relics_artifacts/artisan_crafts_music_and_alchemy/p5r_brass_chime_music_box.js
 * Phase 5 工匠珍品微体素精雕：黄铜编钟八音盒（c8_art_brass_chime_music_box）
 * 纯硬质微体素精雕（VS = 1/128m），无水体/布料/植被。
 * 结构包含：贴地四足敞盖红木雕花八音盒箱体（内腔经 g.clear() 精准挖空）、黄铜包角与侧边发条钥匙、
 * 盒内黄铜音筒滚轴、阶梯状钢音梳齿片、五音微型黄铜编钟拱架与啮合齿轮组，
 * 以及敞开盒盖内侧镶嵌的金线乐谱徽记与发光宝石音符点（forged_metal + emissive_rune），
 * 经 pruneFloatingVoxels({ policy: 'ground' }) 确保整体实心 6-连通落地。
 */

import {
  MASTER,
  finish,
  grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

const VS = 1 / 128; // 0.0078125m/体素
const DEFAULT_ID = 'c8_art_brass_chime_music_box';

// 实际占位外包尺寸（米，构建后与实测边界严格对齐）
const SIZE_M = Object.freeze([0.4219, 0.3516, 0.3047]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: {
    tags: ['artisan_craft', 'music_box', 'brass_chime', 'clockwork', 'relic', 'portable'],
    mounts: [
      { kind: 'display', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'surface', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
      { kind: 'cargo', at: [0, 0, 0], rotation: [0, 0, 0, 1], sizeM: SIZE_M },
    ],
  },
});

export const furnishingMeta = Object.freeze({
  category: 'artisan_craft',
  subcategory: 'brass_chime_music_box',
  sizeM: SIZE_M,
  interactionSockets: [],
});

// 材质通道
const MAT_SOLID = 'timber';
const MAT_FORGED = 'forged_metal';
const MAT_EMISSIVE = 'emissive_rune';

// 20 阶红木雕花、抛光黄铜、烤蓝精钢音梳、深绯内衬与发光宝石音符色板（全整数 RGB）
const PAL = Object.freeze({
  // 红木箱体与雕花线脚
  rosewoodDeep: 0x2b0f0c,
  rosewoodDark: 0x451812,
  rosewoodMid: 0x66251c,
  rosewoodWarm: 0x873728,
  rosewoodHi: 0xa84f39,
  // 抛光黄铜包角、音筒、编钟与齿轮（forged_metal）
  brassSpec: 0xfff0b3,
  brassBright: 0xf2c95e,
  brassMid: 0xc9962c,
  brassDark: 0x8c6116,
  brassDeep: 0x54380c,
  // 阶梯状钢音梳与精钢轴心（forged_metal）
  steelBright: 0xe2eaf5,
  steelMid: 0x99a8bd,
  steelBlue: 0x4f6380,
  steelDark: 0x2c3647,
  // 盒内声学深绯绒衬与黑曜衬底
  velvetDeep: 0x3d0d17,
  velvetMid: 0x631626,
  ebonyPanel: 0x1a151c,
  // 盒盖内侧宝石音符点（emissive_rune）
  noteGold: 0xffe478,
  noteCyan: 0x6ceeff,
  noteRuby: 0xff5c8a,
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

/**
 * 构建贴地四足红木雕花八音盒箱体、黄铜包角、前锁扣、内腔挖空与右侧发条钥匙（y = 0..19）。
 */
function buildRosewoodBoxAndKey(g) {
  const x0 = 10;
  const x1 = 54;
  const z0 = 14;
  const z1 = 42;

  // 1. 四角阶梯黄铜兽爪短足（y = 0..2，稳固着地 y = 0）
  const feet = [
    [x0 + 2, z0 + 2],
    [x1 - 2, z0 + 2],
    [x0 + 2, z1 - 2],
    [x1 - 2, z1 - 2],
  ];
  for (const [fx, fz] of feet) {
    for (let y = 0; y <= 2; y += 1) {
      const r = y === 0 ? 2 : 3;
      for (let ox = -r; ox <= r; ox += 1) {
        for (let oz = -r; oz <= r; oz += 1) {
          if (Math.abs(ox) === r && Math.abs(oz) === r) continue;
          const col = y === 0 ? PAL.brassDeep : (y === 2 ? PAL.brassBright : PAL.brassMid);
          setV(g, fx + ox, y, fz + oz, col, MAT_FORGED);
        }
      }
    }
  }

  // 2. 红木雕花主箱体（y = 2..18）
  for (let y = 2; y <= 18; y += 1) {
    // 底部与顶部外扩 1 体素形成古典雕花线脚裙边
    const flare = (y === 3 || y === 4 || y === 17 || y === 18) ? 1 : 0;
    for (let x = x0 - flare; x <= x1 + flare; x += 1) {
      for (let z = z0 - flare; z <= z1 + flare; z += 1) {
        const onOuterX = x <= x0 + 2 || x >= x1 - 2;
        const onOuterZ = z <= z0 + 2 || z >= z1 - 2;
        const isCorner = (x <= x0 + 4 || x >= x1 - 4) && (z <= z0 + 4 || z >= z1 - 4);
        const isCornerBracket = isCorner && (y <= 6 || y >= 15) && (x <= x0 || x >= x1 || z <= z0 || z >= z1);

        if (isCornerBracket) {
          const isEdge = y === 6 || y === 15 || y === 18 || y === 3;
          setV(g, x, y, z, isEdge ? PAL.brassBright : PAL.brassMid, MAT_FORGED);
        } else if (y === 18 && (onOuterX || onOuterZ)) {
          // 敞口箱沿细黄铜镶边
          const isRimLine = (x === x0 + 1 || x === x1 - 1 || z === z0 + 1 || z === z1 - 1);
          setV(g, x, y, z, isRimLine ? PAL.brassBright : PAL.rosewoodWarm, isRimLine ? MAT_FORGED : MAT_SOLID);
        } else if (y <= 5) {
          setV(g, x, y, z, y <= 3 ? PAL.rosewoodDeep : PAL.rosewoodDark, MAT_SOLID);
        } else if (onOuterX || onOuterZ) {
          // 箱壁外侧浮雕嵌板与红木木纹
          const isPanelRecess = (y >= 7 && y <= 14)
            && ((z === z1 && x >= x0 + 6 && x <= x1 - 6 && Math.abs(x - 32) > 4)
              || (z === z0 && x >= x0 + 6 && x <= x1 - 6)
              || ((x === x0 || x === x1) && z >= z0 + 6 && z <= z1 - 6));
          if (isPanelRecess && (y === 7 || y === 14)) {
            setV(g, x, y, z, PAL.brassMid, MAT_FORGED);
          } else {
            const grain = ((x * 3 + y * 5 + z * 2) & 7);
            const col = isPanelRecess
              ? PAL.rosewoodDark
              : (grain <= 1 ? PAL.rosewoodWarm : (grain >= 6 ? PAL.rosewoodHi : PAL.rosewoodMid));
            setV(g, x, y, z, col, MAT_SOLID);
          }
        } else {
          // 先填实内部，随后用 g.clear() 精准挖空声学机芯槽
          setV(g, x, y, z, PAL.velvetDeep, 'fabric');
        }
      }
    }
  }

  // 3. 使用 g.clear() 精准挖空盒内机芯声学腔（x = 13..51, y = 7..18, z = 17..39）
  for (let y = 7; y <= 18; y += 1) {
    for (let x = x0 + 3; x <= x1 - 3; x += 1) {
      for (let z = z0 + 3; z <= z1 - 3; z += 1) {
        clearV(g, x, y, z);
      }
    }
  }

  // 4. 盒内底部深绯声学绒衬（y = 6）与拉丝黄铜机芯底板（y = 7）
  for (let x = x0 + 3; x <= x1 - 3; x += 1) {
    for (let z = z0 + 3; z <= z1 - 3; z += 1) {
      setV(g, x, 6, z, ((x + z) & 1) ? PAL.velvetMid : PAL.velvetDeep, 'fabric');
      if (x >= x0 + 5 && x <= x1 - 5 && z >= z0 + 5 && z <= z1 - 5) {
        const isBorder = x === x0 + 5 || x === x1 - 5 || z === z0 + 5 || z === z1 - 5;
        setV(g, x, 7, z, isBorder ? PAL.brassBright : PAL.brassMid, MAT_FORGED);
      }
    }
  }

  // 5. 正面中央雕花黄铜锁扣与宝石点（z = z1 + 1, x = 29..35, y = 9..16）
  for (let y = 9; y <= 16; y += 1) {
    const hw = y === 9 || y === 16 ? 2 : 3;
    for (let dx = -hw; dx <= hw; dx += 1) {
      const isGem = dx === 0 && (y === 12 || y === 13);
      const isTrim = Math.abs(dx) === hw || y === 9 || y === 16;
      setV(g, 32 + dx, y, z1 + 1, isGem ? PAL.noteRuby : (isTrim ? PAL.brassSpec : PAL.brassBright), isGem ? MAT_EMISSIVE : MAT_FORGED);
    }
  }

  // 6. 右侧壁发条钥匙（轴心 y = 11, z = 28, 自 x = 54 伸出至 x = 62）
  const ky = 11;
  const kz = 28;
  // 护孔黄铜垫圈
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dz = -2; dz <= 2; dz += 1) {
      if (Math.hypot(dy, dz) <= 2.3) {
        setV(g, x1 + 1, ky + dy, kz + dz, Math.hypot(dy, dz) > 1.5 ? PAL.brassBright : PAL.brassDark, MAT_FORGED);
      }
    }
  }
  // 发条转轴
  for (let x = x1; x <= x1 + 5; x += 1) {
    setV(g, x, ky, kz, PAL.brassBright, MAT_FORGED);
    setV(g, x, ky - 1, kz, PAL.brassMid, MAT_FORGED);
  }
  // 蝶形双环雕花发条手柄（位于 x = x1 + 5..x1 + 8, 沿 Z 展宽）
  for (const s of [-1, 1]) {
    for (let a = 0; a < 36; a += 1) {
      const rad = (a / 36) * Math.PI * 2;
      const px = x1 + 6.5 + Math.cos(rad) * 1.8;
      const pz = kz + s * 2.6 + Math.sin(rad) * 2.4;
      setV(g, px, ky, pz, PAL.brassSpec, MAT_FORGED);
      setV(g, px, ky - 1, pz, PAL.brassMid, MAT_FORGED);
    }
  }
}

/**
 * 构建盒内精密机芯：黄铜音筒滚轴、阶梯状钢音梳齿片、五音微型黄铜编钟与侧边齿轮组。
 */
function buildClockworkMovement(g) {
  const cylY = 12.5;
  const cylZ = 27.5;
  const cylX0 = 17;
  const cylX1 = 41;

  // 1. 音筒左右精钢轴承支座
  for (const sx of [cylX0 - 1, cylX1 + 1]) {
    for (let y = 7; y <= 15; y += 1) {
      for (let dz = -2; dz <= 2; dz += 1) {
        if (y >= 14 && Math.abs(dz) === 2) continue;
        setV(g, sx, y, cylZ + dz, y === 15 ? PAL.steelBright : PAL.steelMid, MAT_FORGED);
      }
    }
  }

  // 2. 精密黄铜音筒滚轴（带交错音针阵列与宝石定音微点）
  for (let x = cylX0; x <= cylX1; x += 1) {
    const isEndCap = x === cylX0 || x === cylX1;
    const rad = isEndCap ? 3.4 : 3.1;
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rad) continue;
        const isSurface = d > rad - 1.1;
        if (!isSurface) {
          setV(g, x, cylY + dy, cylZ + dz, PAL.brassDeep, MAT_FORGED);
          continue;
        }
        const col = isEndCap
          ? PAL.brassBright
          : (dy > 1 ? PAL.brassSpec : (dy < -1 ? PAL.brassDark : PAL.brassMid));
        setV(g, x, cylY + dy, cylZ + dz, col, MAT_FORGED);
      }
    }
    // 音筒表面旋律凸针（螺旋错落排布）
    if (!isEndCap && (x % 2 === 0)) {
      const ang = ((x * 1.35) % (Math.PI * 2));
      const py = cylY + Math.sin(ang) * 3.8;
      const pz = cylZ + Math.cos(ang) * 3.8;
      const isAccentNote = (x % 6 === 0);
      setV(g, x, py, pz, isAccentNote ? PAL.noteGold : PAL.brassSpec, isAccentNote ? MAT_EMISSIVE : MAT_FORGED);
    }
  }

  // 3. 阶梯状烤蓝精钢音梳齿片（x = 17..41, z = 31..38，左长低音 -> 右短高音阶梯排布）
  // 音梳厚底座
  for (let x = cylX0; x <= cylX1; x += 1) {
    for (let z = 35; z <= 38; z += 1) {
      for (let y = 7; y <= 11; y += 1) {
        const isScrew = y === 11 && z === 37 && (x === 20 || x === 29 || x === 38);
        setV(g, x, y, z, isScrew ? PAL.brassBright : (y === 11 ? PAL.steelBright : PAL.steelBlue), MAT_FORGED);
      }
    }
  }
  // 12 根阶梯渐变音梳齿片（左端伸至 z=30 紧邻音筒，右端阶梯渐短）
  for (let x = cylX0; x <= cylX1; x += 2) {
    const t = (x - cylX0) / (cylX1 - cylX0);
    const tipZ = Math.round(30 + t * 3.2);
    for (let z = tipZ; z <= 35; z += 1) {
      const col = z === tipZ ? PAL.steelBright : (t < 0.5 ? PAL.steelMid : PAL.steelBlue);
      setV(g, x, 11, z, col, MAT_FORGED);
      if (z >= 33) {
        setV(g, x, 10, z, PAL.steelDark, MAT_FORGED);
      }
    }
  }

  // 4. 后排五音微型黄铜编钟与雕花横梁拱架（x = 18..40, z = 19..23, y = 8..21）
  const archZ = 20;
  // 左右铜立柱与顶部雕花横梁
  for (const ax of [17, 41]) {
    for (let y = 7; y <= 20; y += 1) {
      setV(g, ax, y, archZ, y % 4 === 0 ? PAL.brassSpec : PAL.brassMid, MAT_FORGED);
      setV(g, ax, y, archZ - 1, PAL.brassDark, MAT_FORGED);
    }
  }
  for (let x = 17; x <= 41; x += 1) {
    const archLift = Math.round(Math.sin(((x - 17) / 24) * Math.PI) * 2.0);
    setV(g, x, 20 + archLift, archZ, PAL.brassSpec, MAT_FORGED);
    setV(g, x, 19 + archLift, archZ, PAL.brassMid, MAT_FORGED);
  }
  // 5 枚大小渐变的微型黄铜编钟（左大右小，每枚具钟纽、拱腹与外撇钟口）
  const bells = [
    { x: 20, r: 2.3, h: 6 },
    { x: 25, r: 2.1, h: 5 },
    { x: 30, r: 1.9, h: 5 },
    { x: 34, r: 1.7, h: 4 },
    { x: 38, r: 1.5, h: 4 },
  ];
  for (const b of bells) {
    const archLift = Math.round(Math.sin(((b.x - 17) / 24) * Math.PI) * 2.0);
    const topY = 19 + archLift;
    // 钟柄吊钩
    setV(g, b.x, topY, archZ, PAL.brassSpec, MAT_FORGED);
    for (let dy = 0; dy <= b.h; dy += 1) {
      const bt = dy / b.h;
      const curR = b.r * (0.48 + bt * 0.68);
      const py = topY - 1 - dy;
      for (let ox = -Math.ceil(curR); ox <= Math.ceil(curR); ox += 1) {
        for (let oz = -Math.ceil(curR); oz <= Math.ceil(curR); oz += 1) {
          const d = Math.hypot(ox, oz);
          if (d > curR) continue;
          // 钟口下沿挖空内腔感（仅保留薄壳外壁）
          if (dy >= b.h - 1 && d < curR - 0.9) continue;
          const col = dy === b.h ? PAL.brassSpec : (oz > 0 ? PAL.brassBright : PAL.brassMid);
          setV(g, b.x + ox, py, archZ + oz, col, MAT_FORGED);
        }
      }
    }
    // 编钟前侧微型铜敲锤杆
    for (let y = 8; y <= topY - b.h + 1; y += 1) {
      setV(g, b.x, y, archZ + 3, y === topY - b.h + 1 ? PAL.brassSpec : PAL.steelMid, MAT_FORGED);
    }
  }

  // 5. 右侧啮合黄铜发条齿轮组（x = 43..49, y = 8..17, z = 20..34，沿 X 轴串联传力）
  const gears = [
    { x: 44, cy: 12.5, cz: 27.5, r: 4.2, teeth: 10, col: PAL.brassBright },
    { x: 46, cy: 11.5, cz: 21.5, r: 3.2, teeth: 8,  col: PAL.steelBright },
    { x: 47, cy: 11.5, cz: 33.0, r: 3.4, teeth: 8,  col: PAL.brassMid },
  ];
  for (const gr of gears) {
    // 齿轮底柱轴架
    for (let y = 7; y <= Math.round(gr.cy); y += 1) {
      setV(g, gr.x, y, gr.cz, PAL.steelDark, MAT_FORGED);
    }
    // 轮辐与外齿圈
    for (let dy = -Math.ceil(gr.r + 1); dy <= Math.ceil(gr.r + 1); dy += 1) {
      for (let dz = -Math.ceil(gr.r + 1); dz <= Math.ceil(gr.r + 1); dz += 1) {
        const d = Math.hypot(dy, dz);
        const ang = Math.atan2(dz, dy);
        const tooth = Math.sin(ang * gr.teeth) > 0.25 ? 0.9 : 0;
        const maxR = gr.r + tooth;
        if (d > maxR) continue;
        // 中间镂空保留十字轮辐
        const isSpoke = Math.abs(dy) <= 0.8 || Math.abs(dz) <= 0.8;
        if (d > 1.3 && d < gr.r - 1.2 && !isSpoke) continue;
        const col = d <= 1.3 ? PAL.steelBright : (d > gr.r - 0.3 ? PAL.brassSpec : gr.col);
        setV(g, gr.x, gr.cy + dy, gr.cz + dz, col, MAT_FORGED);
      }
    }
  }
}

/**
 * 构建敞开红木盒盖（经后缘黄铜合页与左侧支杆稳固连接）及盒盖内侧金线乐谱徽记与发光宝石音符点。
 */
function buildOpenLidAndScoreEmblem(g) {
  const x0 = 10;
  const x1 = 54;
  const hingeY = 18;
  const hingeZ = 14;

  // 1. 后缘双黄铜管状合页（x = 18..22 与 x = 42..46）
  for (const hx of [18, 42]) {
    for (let x = hx; x <= hx + 4; x += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dz = -1; dz <= 1; dz += 1) {
          setV(g, x, hingeY + dy, hingeZ + dz, dy === 1 ? PAL.brassSpec : PAL.brassMid, MAT_FORGED);
        }
      }
    }
  }

  // 2. 左侧黄铜限位支撑拉杆（连接盒内左壁与敞盖内侧）
  for (let i = 0; i <= 14; i += 1) {
    const t = i / 14;
    const py = 14 + t * 14;
    const pz = 23 - t * 12;
    setV(g, x0 + 3, py, pz, PAL.brassBright, MAT_FORGED);
  }

  // 3. 敞开红木盒盖主体（向后微倾 ~15 度，u = 0..26 沿盖高向上延伸至 y = 44）
  const lidH = 26;
  for (let u = 0; u <= lidH; u += 1) {
    const py = hingeY + u;
    // 向后微倾（每上升 4 体素向 -Z 偏 1 体素）形成优雅敞盖角度
    const frontZ = hingeZ - u * 0.24;

    for (let x = x0; x <= x1; x += 1) {
      const isFrame = x <= x0 + 3 || x >= x1 - 3 || u <= 2 || u >= lidH - 2;
      const isCornerBrass = (x <= x0 + 4 || x >= x1 - 4) && (u <= 4 || u >= lidH - 4);
      const isInnerRim = (x === x0 + 4 || x === x1 - 4 || u === 3 || u === lidH - 3)
        && x >= x0 + 4 && x <= x1 - 4 && u >= 3 && u <= lidH - 3;

      for (let d = 0; d <= 3; d += 1) {
        const pz = frontZ - d;
        // 盒盖内侧留出 1 体素凹陷画框感
        if (d === 0 && !isFrame) continue;

        if (d === 1 && !isFrame) {
          // 盒盖内侧深黑曜嵌板 + 金线五线乐谱与发光宝石音符点
          if (isInnerRim) {
            setV(g, x, py, pz, PAL.brassBright, MAT_FORGED);
            continue;
          }
          // 五条水平金线乐谱线（u = 8, 11, 14, 17, 20）
          const isStaffLine = (x >= x0 + 7 && x <= x1 - 7) && (u === 8 || u === 11 || u === 14 || u === 17 || u === 20);
          // 左侧简约金色高音谱号/竖琴徽记（x = 19..23, u = 7..21）
          const isClef = (x === 21 && u >= 7 && u <= 21)
            || ((x === 20 || x === 22) && (u === 8 || u === 13 || u === 17 || u === 20))
            || (x === 19 && (u >= 10 && u <= 13))
            || (x === 23 && (u >= 14 && u <= 17));
          // 中央偏右 5 颗高低错落的发光宝石音符点 + 金色符干
          const notes = [
            { nx: 27, nu: 11, col: PAL.noteGold },
            { nx: 31, nu: 14, col: PAL.noteCyan },
            { nx: 35, nu: 17, col: PAL.noteRuby },
            { nx: 39, nu: 14, col: PAL.noteGold },
            { nx: 43, nu: 20, col: PAL.noteCyan },
          ];
          let hitNote = null;
          let hitStem = false;
          for (const nt of notes) {
            if (Math.hypot(x - nt.nx, u - nt.nu) <= 1.2) {
              hitNote = nt;
              break;
            }
            if (x === nt.nx + 1 && u >= nt.nu && u <= Math.min(22, nt.nu + 5)) {
              hitStem = true;
            }
          }

          if (hitNote) {
            setV(g, x, py, pz, hitNote.col, MAT_EMISSIVE);
          } else if (isClef || hitStem) {
            setV(g, x, py, pz, PAL.brassSpec, MAT_FORGED);
          } else if (isStaffLine) {
            setV(g, x, py, pz, PAL.brassMid, MAT_FORGED);
          } else {
            setV(g, x, py, pz, PAL.ebonyPanel, MAT_SOLID);
          }
        } else if (isCornerBrass && (d === 0 || d === 3 || x === x0 || x === x1 || u === lidH)) {
          setV(g, x, py, pz, d === 0 ? PAL.brassSpec : PAL.brassBright, MAT_FORGED);
        } else {
          // 盒盖外框与红木雕花背板
          const isBackMedallion = d === 3 && Math.hypot((x - 32) / 10, (u - 13) / 6) <= 1.0
            && Math.hypot((x - 32) / 10, (u - 13) / 6) >= 0.78;
          if (isBackMedallion) {
            setV(g, x, py, pz, PAL.brassMid, MAT_FORGED);
          } else {
            const grain = ((x * 2 + u * 5) & 7);
            const col = grain <= 1 ? PAL.rosewoodWarm : (grain >= 6 ? PAL.rosewoodDark : PAL.rosewoodMid);
            setV(g, x, py, pz, col, MAT_SOLID);
          }
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : DEFAULT_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = _w7CraftPaint(grid(66, 48, 48, VS));

  // 1. 贴地四足敞盖红木雕花箱体、内腔挖空与右侧发条钥匙
  buildRosewoodBoxAndKey(g);

  // 2. 盒内精密机芯（黄铜音筒滚轴 + 阶梯钢音梳 + 五音微型黄铜编钟 + 啮合齿轮组）
  buildClockworkMovement(g);

  // 3. 敞开红木盒盖与内侧金线乐谱徽记、发光宝石音符点
  buildOpenLidAndScoreEmblem(g);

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

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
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

export const entryId = 'c8_art_brass_chime_music_box';
export const kineticParts = Object.freeze([]);
