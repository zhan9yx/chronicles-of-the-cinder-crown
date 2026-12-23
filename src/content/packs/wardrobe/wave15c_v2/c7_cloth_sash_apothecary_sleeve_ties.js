/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_sash_apothecary_sleeve_ties.js
 * Hero Wearable v3 (upper_outfit / outer_top, L3): Apothecary Sleeve Ties & Vial Bandolier.
 * Herbalist linen yoke and diagonal potion bandolier carrying three glowing glass elixir vials
 * with brass collars, linked to crimson silk gathered sleeve-tie bands wrapping both arms.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ITEM_ID = 'c7_cloth_sash_apothecary_sleeve_ties';
const VOX_SIZE = 0.01;
const MAT_KEYS = Object.freeze(['fabric', 'silk', 'brass', 'glass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Apothecary Sleeve Ties',
  labelZh: '药师束袖药带',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlot: 'outer_top',
  mountSlots: Object.freeze(['outer_top']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 3,
  voxelSizeMeters: VOX_SIZE,
  materialId: 'fabric',
  materialKeys: MAT_KEYS,
  occludesBodyRegions: Object.freeze([]),
  requiredBones: Object.freeze(['chest', 'spine', 'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R']),
  expectedConnectedComponents: 1,
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveApothPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(src.primary, 0xd9ccb2);
  const sage = normalizeHexNumber(src.secondary, 0x3b6f53);
  const crimson = normalizeHexNumber(src.accent, 0xa8322f);
  const brass = normalizeHexNumber(src.metal, 0xcfa044);
  const emerald = 0x3fd478;
  const amber = 0xe89b30;
  const cobalt = 0x3e9be0;

  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(sage),
    accent: hexNumberToString(crimson),
    metal: hexNumberToString(brass),
    swatches: {
      linenLight: scaleLinearHex(linen, 1.05),
      linenMid: linen,
      linenShade: scaleLinearHex(linen, 0.80),
      sageMid: sage,
      sageDark: scaleLinearHex(sage, 0.72),
      strapDark: 0x5c3e26,
      strapMid: 0x765134,
      crimsonBright: scaleLinearHex(crimson, 1.12),
      crimsonMid: crimson,
      crimsonDeep: scaleLinearHex(crimson, 0.68),
      brassBright: scaleLinearHex(brass, 1.12),
      brassMid: brass,
      brassDark: scaleLinearHex(brass, 0.70),
      vialGreen: emerald,
      vialAmber: amber,
      vialBlue: cobalt,
      corkTone: 0x8f6b47,
    },
  };
}

function quantShade(x, y, z, a, b, c) {
  const bx = Math.floor(x / 3);
  const by = Math.floor(y / 3);
  const bz = Math.floor(z / 3);
  const h = Math.abs((bx * 73 + by * 139 + bz * 197) % 3);
  if (h === 0) return a;
  if (h === 1) return b;
  return c;
}

function buildWearableData(opts) {
  const pal = resolveApothPalette(opts);
  const sw = pal.swatches;
  const voxMap = new Map();

  const put = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    voxMap.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  // Back shoulder yoke strap bridging left and right upper arms across the upper back (y=138..143, z=-13..-12)
  for (let x = -19; x <= 18; x += 1) {
    const isCenter = Math.abs(x) <= 8;
    const yMin = isCenter ? 139 : 138;
    const yMax = isCenter ? 142 : 142;
    for (let y = yMin; y <= yMax; y += 1) {
      for (let z = -13; z <= -12; z += 1) {
        const isEdge = y === yMin || y === yMax;
        const col = isEdge
          ? quantShade(x, y, z, sw.sageMid, sw.sageDark, sw.sageMid)
          : quantShade(x, y, z, sw.linenLight, sw.linenMid, sw.linenShade);
        const bone = x <= -18 ? 'shoulder.L' : (x >= 17 ? 'shoulder.R' : 'chest');
        const region = x <= -18 ? 'UPPER_ARM_L' : (x >= 17 ? 'UPPER_ARM_R' : 'BACK');
        put(x, y, z, col, 'fabric', bone, region);
      }
    }
  }

  // Over-shoulder bridges wrapping top of shoulders from back (z=-12) to front (z=11)
  for (const side of [-1, 1]) {
    const xStart = side < 0 ? -15 : 11;
    const xEnd = side < 0 ? -11 : 15;
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let z = -13; z <= 12; z += 1) {
        const zNorm = (z + 0.5) / 13;
        const yArch = Math.round(147.8 - zNorm * zNorm * 5.2);
        const col = Math.abs(x - (side < 0 ? -13 : 13)) <= 1
          ? quantShade(x, yArch, z, sw.strapMid, sw.strapDark, sw.strapMid)
          : quantShade(x, yArch, z, sw.sageMid, sw.sageDark, sw.sageMid);
        for (let dy = 0; dy <= 1; dy += 1) {
          put(x, yArch + dy, z, col, 'fabric', 'chest', z >= 0 ? 'CHEST' : 'BACK');
        }
      }
    }
  }

  // Front diagonal potion-vial bandolier sweeping from left shoulder (-13, 144) to right waist (15, 108)
  const steps = 96;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = -13 + t * 28;
    const cy = 144 - t * 35;
    const cz = cy >= 116 ? 12 : 10;
    const bone = cy >= 116 ? 'chest' : 'spine';
    const region = cy >= 116 ? 'CHEST' : 'ABDOMEN';
    for (let dw = -2; dw <= 2; dw += 1) {
      const px = Math.round(cx + dw * 0.65);
      const py = Math.round(cy + dw * 0.72);
      const isTrim = Math.abs(dw) === 2;
      const col = isTrim
        ? quantShade(px, py, cz, sw.brassMid, sw.brassDark, sw.brassBright)
        : quantShade(px, py, cz, sw.strapMid, sw.strapDark, sw.strapMid);
      const mat = isTrim ? 'brass' : 'fabric';
      put(px, py, cz, col, mat, bone, region);
      put(px, py, cz + 1, col, mat, bone, region);
    }
  }

  // Waist anchor strap on spine connecting bandolier end cleanly around back
  for (let a = 0; a < 180; a += 1) {
    const th = (a / 180) * Math.PI * 2;
    const px = Math.round(-0.5 + Math.cos(th) * 18.0);
    const pz = Math.round(-1.0 + Math.sin(th) * 11.0);
    for (let y = 107; y <= 111; y += 1) {
      const isBuckle = pz >= 8 && Math.abs(px - 1) <= 2;
      const col = isBuckle
        ? quantShade(px, y, pz, sw.brassBright, sw.brassMid, sw.brassDark)
        : (y === 107 || y === 111
          ? quantShade(px, y, pz, sw.sageMid, sw.sageDark, sw.sageMid)
          : quantShade(px, y, pz, sw.strapMid, sw.strapDark, sw.strapMid));
      const mat = isBuckle ? 'brass' : 'fabric';
      put(px, y, pz, col, mat, 'spine', 'ABDOMEN');
    }
  }

  // Three glowing glass elixir vials mounted flush on the front diagonal bandolier (z=13..15)
  const vialSpecs = [
    { vx: -7, vy: 136, vz: 13, glassCol: sw.vialGreen },
    { vx: 0, vy: 128, vz: 13, glassCol: sw.vialAmber },
    { vx: 7, vy: 120, vz: 13, glassCol: sw.vialBlue },
  ];
  for (const vs of vialSpecs) {
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const px = vs.vx + dx;
        const py = vs.vy + dy;
        const pz = vs.vz;
        if (dy === 3) {
          if (dx === 0) put(px, py, pz + 1, sw.corkTone, 'fabric', 'chest', 'CHEST');
        } else if (dy === 2) {
          put(px, py, pz, sw.brassDark, 'brass', 'chest', 'CHEST');
          put(px, py, pz + 1, sw.brassBright, 'brass', 'chest', 'CHEST');
        } else if (dy === -1) {
          put(px, py, pz, sw.brassMid, 'brass', 'chest', 'CHEST');
          put(px, py, pz + 1, sw.brassBright, 'brass', 'chest', 'CHEST');
        } else {
          put(px, py, pz, vs.glassCol, 'glass', 'chest', 'CHEST');
          put(px, py, pz + 1, vs.glassCol, 'glass', 'chest', 'CHEST');
        }
      }
    }
  }

  // Left and right arm sleeve-tie bands linked seamlessly to shoulder yoke connectors
  for (const side of [-1, 1]) {
    const isLeft = side < 0;
    const armBone = isLeft ? 'upperArm.L' : 'upperArm.R';
    const shBone = isLeft ? 'shoulder.L' : 'shoulder.R';
    const region = isLeft ? 'UPPER_ARM_L' : 'UPPER_ARM_R';

    // Snug rear shoulder ribbon hugging behind shoulder/upperArm (z=-10..-9) into the sleeve-tie cuff
    const xStart = isLeft ? -19 : 18;
    const xEnd = isLeft ? -25 : 24;
    const cordSteps = 14;
    for (let s = 0; s <= cordSteps; s += 1) {
      const f = s / cordSteps;
      const cx = Math.round(xStart + (xEnd - xStart) * f);
      const cy = Math.round(142 - f * 9);
      const cz = s <= 4 ? Math.round(-12 + f * 7) : -9;
      put(cx, cy, cz, quantShade(cx, cy, cz, sw.crimsonMid, sw.crimsonDeep, sw.crimsonBright), 'silk', s <= 3 ? 'chest' : armBone, s <= 3 ? 'BACK' : region);
      put(cx, cy, cz - 1, quantShade(cx, cy, cz - 1, sw.linenLight, sw.linenMid, sw.linenShade), 'fabric', s <= 3 ? 'chest' : armBone, s <= 3 ? 'BACK' : region);
      put(cx + side, cy, cz, quantShade(cx + side, cy, cz, sw.crimsonMid, sw.crimsonDeep, sw.crimsonBright), 'silk', s <= 3 ? 'chest' : armBone, s <= 3 ? 'BACK' : region);
    }

    // Two gathered linen puffs and cinched crimson silk sleeve-tie cuffs wrapping upperArm cleanly
    // upperArm.L at y=117..134 spans x=[-30,-18], z=[-8,4]
    const armCx = isLeft ? -24.5 : 23.5;
    const armCz = -2.0;
    for (let y = 117; y <= 134; y += 1) {
      const isUpperTie = y >= 130 && y <= 133;
      const isLowerTie = y >= 119 && y <= 122;
      const isTie = isUpperTie || isLowerTie;
      const rx = isTie ? 6.9 : 7.6;
      const rz = isTie ? 8.1 : 8.6;
      for (let a = 0; a < 64; a += 1) {
        const th = (a / 64) * Math.PI * 2;
        const px = Math.round(armCx + Math.cos(th) * rx);
        const pz = Math.round(armCz + Math.sin(th) * rz);
        // Open inner arc facing chest/arm so it never clips chest or inner upperArm in neutral/raise/step
        if (isLeft && px > -21 && pz >= -8 && pz <= 5) continue;
        if (!isLeft && px < 20 && pz >= -8 && pz <= 5) continue;
        if (y >= 130 && ((isLeft && px > -22 && pz >= -8 && pz <= 5) || (!isLeft && px < 21 && pz >= -8 && pz <= 5))) continue;
        const isGoldKnot = isLowerTie && pz >= 5 && Math.abs(px - armCx) <= 1.2;
        const col = isGoldKnot
          ? sw.brassBright
          : (isTie
            ? quantShade(px, y, pz, sw.crimsonBright, sw.crimsonMid, sw.crimsonDeep)
            : quantShade(px, y, pz, sw.linenLight, sw.linenMid, sw.linenShade));
        const mat = isGoldKnot ? 'brass' : (isTie ? 'silk' : 'fabric');
        put(px, y, pz, col, mat, armBone, region);
      }
    }

    // Trailing crimson silk bow ribbons hanging from outer face of lower sleeve tie
    const rxBase = isLeft ? -32 : 31;
    for (let dy = 0; dy <= 7; dy += 1) {
      const ry = 120 - dy;
      const sway = Math.round(Math.sin(dy * 0.6) * 0.6);
      put(rxBase, ry, -1 + sway, quantShade(rxBase, ry, sway, sw.crimsonBright, sw.crimsonMid, sw.crimsonDeep), 'silk', armBone, region);
      put(rxBase, ry, 1 - sway, quantShade(rxBase, ry, -sway, sw.crimsonMid, sw.crimsonDeep, sw.crimsonBright), 'silk', armBone, region);
    }
  }

  const byBone = new Map();
  for (const v of voxMap.values()) {
    if (!byBone.has(v.bone)) byBone.set(v.bone, []);
    byBone.get(v.bone).push(v);
  }

  const wearableParts = [];
  for (const [bone, voxels] of byBone.entries()) {
    wearableParts.push({ bone, voxels });
  }

  return {
    pal,
    wearable: {
      id: ITEM_ID,
      name: ITEM_ID,
      voxelSizeMeters: VOX_SIZE,
      hostSlot: 'upper_outfit',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'outer_top',
      layer: 3,
      occludesBodyRegions: [],
      wearableParts,
    },
    voxels: [...voxMap.values()],
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const { pal, wearable, voxels } = buildWearableData(o);
  if (o.mode === 'wearable') return wearable;

  const lod = o.lodLevel ?? o.lod ?? 0;
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }

  const sx = Math.max(4, maxX - minX + 3);
  const sy = Math.max(4, maxY - minY + 3);
  const sz = Math.max(4, maxZ - minZ + 3);
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: VOX_SIZE, materialKeys: MAT_KEYS });
  const matIdx = new Map(MAT_KEYS.map((k, i) => [k, i + 1]));

  for (const v of voxels) {
    const gx = v.x - minX + 1;
    const gy = v.y - minY + 1;
    const gz = v.z - minZ + 1;
    grid.set(gx, gy, gz, v.color, matIdx.get(v.material) || 1);
  }

  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel: lod,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlot: 'outer_top',
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  });

  const { swatches: _drop, ...dyePalette } = pal;
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats.drawCalls },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
