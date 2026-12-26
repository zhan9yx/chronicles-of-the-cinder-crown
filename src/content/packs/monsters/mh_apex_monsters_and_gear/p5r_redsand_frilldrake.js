import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_part_redsand_frilldrake';

// 赤沙伞蜥龙扇形骨伞冠素材 — 霸主魔物顶级素材（VS = 1/80 m/voxel，宽约 0.96 m，高约 0.79 m）
const DIM_X = 84;
const DIM_Y = 66;
const DIM_Z = 44;
const VS = 1 / 80; // 0.0125 m/voxel

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'apex_material',
      'trophy_material',
      'redsand_frilldrake',
      'bone_frill_crown',
      'fiery_eyespot',
      'portable_relic',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.9625, 0.7875, 0.2625]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.9625, 0.7875, 0.2625]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'monster_part',
  role: 'apex_trophy_material',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_frilldrake_crown',
      role: 'inspect_material',
      actionId: 'examine_monster_part',
      at: Object.freeze([0, 0.36, 0.36]),
      facing: Object.freeze([0, 0, -1]),
    }),
  ]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cx = 42;
  const cy = 17; // 扇形骨伞放射圆心
  const cz = 22;

  // 立即求值的 20 色材质色板（朱红角质鳞片 / 砂金赭褐骨刺 / 灼热赤晶眼斑 / 热砂金纹与锻铜托架）
  const VERM_LIGHT = paint('ashlar', 0xe85a3a)(0, 0, 0);
  const VERM_BRIGHT = paint('ashlar', 0xcc3823)(0, 0, 0);
  const VERM_MID = paint('ashlar', 0xa32618)(0, 0, 0);
  const VERM_DARK = paint('ashlar', 0x781911)(0, 0, 0);
  const CRIMSON_DEEP = paint('ashlar', 0x4d0e0a)(0, 0, 0);

  const SAND_PALE = paint('ashlar', 0xf2dfb8)(0, 0, 0);
  const SAND_GOLD = paint('ashlar', 0xd9b36c)(0, 0, 0);
  const OCHRE_WARM = paint('ashlar', 0xb58342)(0, 0, 0);
  const TERRA_MID = paint('ashlar', 0x87542b)(0, 0, 0);
  const TERRA_DARK = paint('ashlar', 0x5c341a)(0, 0, 0);
  const TERRA_DEEP = paint('ashlar', 0x361c0d)(0, 0, 0);

  const EYE_CORE = 0xfff0a8;
  const EYE_FLAME = 0xff7b1c;
  const EYE_CRIMSON = 0xe62217;

  const GOLD_GLEAM = paint('metal', 0xffe485)(0, 0, 0);
  const GOLD_HOT = paint('metal', 0xe3a730)(0, 0, 0);
  const BRONZE_BRIGHT = paint('metal', 0xd69c4b)(0, 0, 0);
  const BRONZE_MID = paint('metal', 0xa66d29)(0, 0, 0);
  const BRONZE_DARK = paint('metal', 0x6e4415)(0, 0, 0);
  const BRONZE_SHADE = paint('metal', 0x45290b)(0, 0, 0);

  const MAT_SCALE = 'scale_chitin';
  const MAT_METAL = 'metallic_forged';
  const MAT_RUNE = 'emissive_rune';

  const inBounds = (x, y, z) => (
    x >= 0 && x < DIM_X && y >= 0 && y < DIM_Y && z >= 0 && z < DIM_Z
  );

  const setVox = (x, y, z, col, mat = MAT_SCALE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, col, mat);
    }
  };

  // 6 邻接正交桥接，确保 9 根放射骨刺尖端零孤立体素
  const bridgeOrtho = (x0, y0, z0, x1, y1, z1, col, mat) => {
    let x = x0;
    let y = y0;
    let z = z0;
    while (x !== x1 || y !== y1 || z !== z1) {
      if (x !== x1) x += x < x1 ? 1 : -1;
      else if (y !== y1) y += y < y1 ? 1 : -1;
      else if (z !== z1) z += z1 > z ? 1 : -1;
      setVox(x, y, z, col, mat);
    }
  };

  // 1. 锻铜箍环托架底座（稳固贴地 y = 0..15，双铜足 + 拱形横梁 + 颈骨抱箍，metallic_forged）
  for (const side of [-1, 1]) {
    const footX = cx + side * 15;
    for (let y = 0; y <= 5; y++) {
      const rx = 5.6 - y * 0.45;
      const rz = 10.2 - y * 0.7;
      for (let dx = -6; dx <= 6; dx++) {
        for (let dz = -11; dz <= 11; dz++) {
          const d = Math.hypot(dx / rx, dz / rz);
          if (d > 1.0) continue;
          const isRim = y === 4 || (y === 1 && d > 0.8);
          const col = y === 0
            ? BRONZE_SHADE
            : (isRim ? BRONZE_BRIGHT : (d > 0.7 ? BRONZE_MID : BRONZE_DARK));
          setVox(footX + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
    // 铜足铆钉
    for (const rz of [-8, 8]) {
      setVox(footX, 3, cz + rz, GOLD_GLEAM, MAT_METAL);
    }
  }

  // 连接双铜足的拱桥横梁（y = 2..7）
  for (let x = cx - 15; x <= cx + 15; x++) {
    const u = (x - cx) / 15;
    const archY = Math.round(2 + (1 - u * u) * 3);
    for (let y = archY; y <= archY + 3; y++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.abs(dz) === 4 && (y === archY || y === archY + 3)) continue;
        const isBoss = Math.abs(x - cx) <= 2 && Math.abs(dz) >= 3;
        const col = isBoss
          ? GOLD_GLEAM
          : (y === archY + 3 ? BRONZE_BRIGHT : (y === archY ? BRONZE_SHADE : BRONZE_MID));
        setVox(x, y, cz + dz, col, MAT_METAL);
      }
    }
  }

  // 2. 赤沙伞蜥龙厚重颈骨根座（半圆骨领，承托 9 根放射骨刺与波浪鳞扇，y = 6..22）
  for (let x = cx - 18; x <= cx + 18; x++) {
    const nx = (x - cx) / 18;
    const topY = Math.round(21.5 - nx * nx * 6.5);
    const botY = Math.round(6 + nx * nx * 2.5);
    const halfZ = 5.4 - nx * nx * 1.6;
    for (let y = botY; y <= topY; y++) {
      for (let dz = -Math.ceil(halfZ + 1); dz <= Math.ceil(halfZ + 1); dz++) {
        const nz = dz / halfZ;
        const ny = (y - (botY + topY) * 0.5) / ((topY - botY) * 0.5 + 0.5);
        if (Math.hypot(ny * 0.9, nz) > 1.02) continue;

        const isOsteoderm = ((x + y) % 4 === 0) && Math.abs(nz) > 0.65;
        let col = TERRA_MID;
        if (isOsteoderm) col = SAND_GOLD;
        else if (y >= topY - 2) col = OCHRE_WARM;
        else if (y <= botY + 2 || dz < -3) col = TERRA_DEEP;
        else col = TERRA_DARK;
        setVox(x, y, cz + dz, col, MAT_SCALE);
      }
    }
  }

  // 三道锻铜抱箍（锁紧颈骨根座中央与左右两侧，metallic_forged）
  for (const bxOff of [-12, 0, 12]) {
    const bx = cx + bxOff;
    const bandTop = bxOff === 0 ? 22 : 18;
    for (let y = 5; y <= bandTop; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -6; dz <= 6; dz++) {
          const onShell = Math.abs(dz) >= 4 || y === bandTop || y === 6;
          if (!onShell || Math.abs(dx) === 2 && Math.abs(dz) === 6) continue;
          const isRivet = (y === 12 || y === bandTop - 1) && dx === 0 && Math.abs(dz) === 6;
          const col = isRivet
            ? GOLD_GLEAM
            : (y === bandTop ? BRONZE_BRIGHT : (dz < -4 ? BRONZE_SHADE : BRONZE_MID));
          setVox(bx + dx, y, cz + dz, col, MAT_METAL);
        }
      }
    }
  }

  // 3. 定义 9 根放射状骨刺的角度与长度（-80° 至 +80°，步长 20°，中央最高呈皇冠半圆）
  const NUM_SPINES = 9;
  const spineSpecs = [];
  for (let i = 0; i < NUM_SPINES; i++) {
    const deg = -80 + i * 20;
    const rad = (deg * Math.PI) / 180;
    const centerFactor = Math.cos(rad * 0.85);
    const frillR = 29 + centerFactor * 9.5; // 伞面外缘半径 31..38.5
    const spineLen = frillR + 4.8 + (i % 2 === 0 ? 1.5 : 0); // 骨刺尖突出伞缘 5-6 体素
    spineSpecs.push({
      idx: i,
      deg,
      rad,
      sinA: Math.sin(rad),
      cosA: Math.cos(rad),
      frillR,
      spineLen,
      // 交替微前后倾，增强立体褶皱层次
      zTilt: (i % 2 === 0 ? 1.8 : -1.8),
    });
  }

  // 4. 雕刻半圆展开的波浪褶皱角质鳞片扇面（8 个扇瓣，边缘镶热砂金纹 + 8 枚灼热赤晶眼斑）
  for (let b = 0; b < NUM_SPINES - 1; b++) {
    const s0 = spineSpecs[b];
    const s1 = spineSpecs[b + 1];
    const angSteps = 26;
    const radSteps = 44;

    for (let ia = 0; ia <= angSteps; ia++) {
      const fa = ia / angSteps; // 0 -> 1 在相邻两根骨刺之间
      const ang = s0.rad + (s1.rad - s0.rad) * fa;
      const sinA = Math.sin(ang);
      const cosA = Math.cos(ang);

      // 扇缘扇贝形弧缺：两骨刺之间向内优雅微凹
      const scallop = Math.sin(fa * Math.PI) * 3.8;
      const maxR = (s0.frillR + (s1.frillR - s0.frillR) * fa) - scallop;
      const minR = 10.5;

      // 波浪褶皱 Z 轴起伏：沿两骨刺间形成拱形角质折褶
      const baseZTilt = s0.zTilt + (s1.zTilt - s0.zTilt) * fa;
      const pleatWave = Math.sin(fa * Math.PI) * 2.8 * (b % 2 === 0 ? 1 : -1);

      for (let ir = 0; ir <= radSteps; ir++) {
        const fr = ir / radSteps; // 0 = 颈根，1 = 外缘
        const r = minR + (maxR - minR) * fr;
        const px = cx + sinA * r;
        const py = cy + cosA * r;
        if (py < 4) continue;

        // 越往外缘，波浪褶皱越明显，同时轻微前倾呈立体张开伞领姿态
        const pz = cz + (baseZTilt + pleatWave) * (0.25 + fr * 0.75) + fr * fr * 2.2;
        const ix = Math.round(px);
        const iy = Math.round(py);
        const iz = Math.round(pz);

        // 灼热赤晶眼斑位置：每个扇瓣中上部（fa ~ 0.5, fr ~ 0.62）
        const eyeDu = (fa - 0.5) / 0.24;
        const eyeDv = (fr - 0.62) / 0.14;
        const eyeDist = Math.hypot(eyeDu, eyeDv);

        // 热砂金纹：靠近外缘的波浪锯齿金边（fr ~ 0.84..0.95）
        const goldChevron = 0.88 + Math.sin(fa * Math.PI * 2) * 0.035;
        const onGoldBand = Math.abs(fr - goldChevron) < 0.048;

        // 鳞片菱形纹理
        const scalePattern = Math.sin(fr * 28 + fa * 10) * Math.cos(fr * 22 - fa * 12);

        // 厚度：根部厚 2 体素，外缘收薄至 1.2 体素（始终饱满硬质）
        const halfT = fr < 0.45 ? 1 : 0;

        for (let dz = -1; dz <= 1; dz++) {
          if (halfT === 0 && dz === -1 && fr > 0.75) continue;
          const z = iz + dz;
          if (!inBounds(ix, iy, z)) continue;

          let col = VERM_MID;
          let mat = MAT_SCALE;

          if (eyeDist < 0.48) {
            // 灼热赤晶眼斑核心（emissive_rune）
            col = eyeDist < 0.22 ? EYE_CORE : EYE_FLAME;
            mat = MAT_RUNE;
          } else if (eyeDist < 0.78) {
            col = EYE_CRIMSON;
            mat = MAT_RUNE;
          } else if (eyeDist < 0.96) {
            // 眼斑外圈暗色虹膜框
            col = TERRA_DEEP;
          } else if (eyeDist < 1.12) {
            // 眼斑砂金细环
            col = SAND_GOLD;
          } else if (onGoldBand) {
            // 边缘热砂金纹（metallic_forged）
            col = Math.abs(fr - goldChevron) < 0.022 ? GOLD_GLEAM : GOLD_HOT;
            mat = MAT_METAL;
          } else if (fr > 0.94) {
            // 最外缘深赤压边增强轮廓
            col = CRIMSON_DEEP;
          } else if (fr < 0.22) {
            // 靠近颈根的砂金/赭褐厚鳞过渡
            col = scalePattern > 0 ? OCHRE_WARM : TERRA_MID;
          } else {
            // 波浪角质鳞片主体（朱红明暗随褶皱起伏与鳞纹变化）
            if (pleatWave * dz >= 0 && scalePattern > 0.35) col = VERM_LIGHT;
            else if (scalePattern > -0.05) col = VERM_BRIGHT;
            else if (scalePattern > -0.45) col = VERM_MID;
            else col = VERM_DARK;
          }

          setVox(ix, iy, z, col, mat);
        }
      }
    }
  }

  // 5. 雕刻 9 根放射状朱红/砂金硬质骨刺（从颈骨根座直冲伞缘之外，带节状骨环与尖锐砂金棘尖）
  for (const sp of spineSpecs) {
    const steps = Math.ceil(sp.spineLen * 3.2);
    let prev = [cx, cy, cz];
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const r = 7.5 + (sp.spineLen - 7.5) * t;
      const px = cx + sp.sinA * r;
      const py = cy + sp.cosA * r;
      const pz = cz + sp.zTilt * (0.25 + t * 0.75) + t * t * 2.2;
      if (py < 3) continue;

      const ix = Math.round(px);
      const iy = Math.round(py);
      const iz = Math.round(pz);
      const bridgeCol = t > 0.7 ? SAND_GOLD : VERM_MID;
      bridgeOrtho(prev[0], prev[1], prev[2], ix, iy, iz, bridgeCol, MAT_SCALE);
      prev = [ix, iy, iz];

      // 骨刺半径：根部粗壮（2.6），中段带节状骨瘤，超出伞缘后收成锋利尖棘
      const knuckle = (t > 0.15 && t < 0.82) ? Math.max(0, Math.sin(t * Math.PI * 8)) * 0.35 : 0;
      const rad = Math.max(0.55, 2.55 * (1 - t * 0.74) + knuckle);
      const rr = Math.ceil(rad + 0.4);

      for (let dx = -rr; dx <= rr; dx++) {
        for (let dy = -rr; dy <= rr; dy++) {
          for (let dz = -rr; dz <= rr; dz++) {
            const d = Math.hypot(dx / rad, dy / rad, dz / (rad * 1.12));
            if (d > 1.0) continue;
            const x = ix + dx;
            const y = iy + dy;
            const z = iz + dz;
            if (!inBounds(x, y, z)) continue;

            let col = VERM_BRIGHT;
            let mat = MAT_SCALE;

            if (t > 0.84) {
              // 骨刺尖端象牙砂金锐锋
              col = dz > 0 ? SAND_PALE : SAND_GOLD;
            } else if (t > 0.65) {
              col = dz > 0 ? SAND_GOLD : OCHRE_WARM;
            } else if (knuckle > 0.24 && d > 0.68) {
              // 节状骨环嵌热砂金箍纹
              col = GOLD_HOT;
              mat = MAT_METAL;
            } else if (dz > 0) {
              col = t > 0.35 ? VERM_LIGHT : VERM_BRIGHT;
            } else if (dz < -1) {
              col = CRIMSON_DEEP;
            } else {
              col = VERM_DARK;
            }
            setVox(x, y, z, col, mat);
          }
        }
      }
    }
  }

  // 6. 用 g.clear() 雕出颈骨根座后侧的椎管凹孔（保留前壁与铜箍，不破坏单连通性）
  for (let y = 11; y <= 15; y++) {
    for (let dx = -2; dx <= 2; dx++) {
      if (Math.abs(dx) + Math.abs(y - 13) <= 2.4) {
        g.clear(cx + dx, y, cz - 5);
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
