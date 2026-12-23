/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_high_ponytail.js
 * Wave-27F Hero Wearable v3 Hair: Swept-Back High Ponytail (c6_rc_hair_high_ponytail).
 * Tension-swept crown shell anchored through a brass hair cuff into a cascading S-wave tail.
 * Zero three imports, zero U+00B7, zero emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const SLUG = 'c6_rc_hair_high_ponytail';
const CELL_M = 0.01;
const MAT_PALETTE = Object.freeze(['silk', 'brass', 'fabric']);
const KEEP_VISIBLE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SLUG,
  entryId: SLUG,
  label: 'Swept-Back High Ponytail',
  labelZh: '高束利落马尾',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: 0.01,
  clearanceM: 0.01,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: CELL_M,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: KEEP_VISIBLE,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function makePonytailColors(dyeIn) {
  const d = dyeIn && typeof dyeIn === 'object' ? dyeIn : {};
  const base = normalizeHexNumber(d.primary, 0x262030);
  const gloss = normalizeHexNumber(d.secondary, 0x564869);
  const tie = normalizeHexNumber(d.accent, 0x2c607c);
  const cuff = normalizeHexNumber(d.metal, 0xdcb45c);
  const strandShades = [
    scaleLinearHex(base, 0.62),
    scaleLinearHex(base, 0.76),
    scaleLinearHex(base, 0.90),
    base,
    scaleLinearHex(base, 1.15),
    scaleLinearHex(base, 1.32),
    scaleLinearHex(gloss, 0.72),
    scaleLinearHex(gloss, 0.85),
    gloss,
    scaleLinearHex(gloss, 1.14),
    scaleLinearHex(gloss, 1.26),
    scaleLinearHex(gloss, 1.40),
  ];
  return {
    primary: hexNumberToString(base),
    secondary: hexNumberToString(gloss),
    accent: hexNumberToString(tie),
    metal: hexNumberToString(cuff),
    strandShades,
    tieShades: [scaleLinearHex(tie, 0.75), tie, scaleLinearHex(tie, 1.22)],
    cuffShades: [scaleLinearHex(cuff, 0.78), cuff, scaleLinearHex(cuff, 1.20)],
  };
}

function blockedBySkull(x, y, z) {
  if (y >= 156 && y <= 184) {
    const dx = Math.abs(x + 0.5);
    const dy = Math.abs(y - 170.5);
    const dz = z + 0.8;
    const rx = y >= 182 ? 5.6 : y >= 180 ? 8.2 : y >= 178 ? 10.2 : y >= 163 ? 11.1 : y >= 161 ? 8.8 : 7.0;
    const rz = dz < 0
      ? (y >= 182 ? 8.2 : y >= 178 ? 12.2 : y >= 166 ? 14.0 : y >= 160 ? 11.6 : 8.6)
      : (y >= 182 ? 5.8 : y >= 174 ? 12.8 : y >= 162 ? 11.8 : 10.4);
    if ((dx / rx) ** 2.8 + (dy / 14.4) ** 2.8 + (Math.abs(dz) / rz) ** 2.8 < 1.0) return true;
  }
  if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return true;
  if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) return true;
  return false;
}

function shadeAlongArc(colors, x, y, z, u) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 3);
  const bz = Math.floor(z / 2);
  const sheenBand = Math.sin(u * Math.PI * 3.0 + bx * 0.45) * 0.16 + Math.cos(by * 0.7 + bz * 0.5) * 0.08;
  const level = clamp(0.45 + sheenBand + (1 - u) * 0.25, 0, 1);
  return colors.strandShades[Math.min(colors.strandShades.length - 1, Math.floor(level * colors.strandShades.length))];
}

function samplePonytail(colors, tucked) {
  const map = new Map();
  const put = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0 || blockedBySkull(ix, iy, iz)) return;
    map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: col, material: mat, bone: 'head', region: 'HEAD' });
  };

  const centerX = -0.5;
  const crownY = 171.2;
  const crownZ = -1.2;

  // Tensioned swept-back scalp shell with longitudinal comb ridges
  for (let y = 162; y <= 187; y += 1) {
    for (let z = -18; z <= 14; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - centerX;
        const dy = y - crownY;
        const dz = z - crownZ;
        const groove = 0.35 * Math.cos(dx * 1.1);
        const qIn = (dx / 10.6) ** 2 + (dy / 13.0) ** 2 + (dz / 13.0) ** 2;
        const qOut = (dx / (13.6 + groove)) ** 2 + (dy / (tucked ? 14.9 : 16.0)) ** 2 + (dz / 15.4) ** 2;
        if (qIn < 0.96 || qOut > 1.0) continue;
        // High swept forehead opening leaving face, brow, and ears clean
        if (dz > 0.5 && y < 177.2 - 0.04 * dx * dx) continue;
        if (y < 163 && dz > -4) continue;
        const u = clamp((z + 15) / 28, 0, 1);
        put(x, y, z, shadeAlongArc(colors, x, y, z, u * 0.6), 'silk');
      }
    }
  }

  // Sculpted brass hair cuff + teal fabric wrap tie seated at high occiput
  const tieX = centerX;
  const tieY = tucked ? 178.0 : 181.5;
  const tieZ = -13.8;
  for (let w = -2; w <= 2; w += 1) {
    const isBrass = Math.abs(w) <= 1;
    const radX = isBrass ? 3.8 : 4.2;
    const radY = isBrass ? 3.5 : 3.9;
    for (let a = 0; a < 40; a += 1) {
      const ang = (a / 40) * Math.PI * 2;
      const px = tieX + Math.cos(ang) * radX;
      const py = tieY + Math.sin(ang) * radY;
      const pz = tieZ + w;
      const c = isBrass ? colors.cuffShades[(w + 2) % 3] : colors.tieShades[a % 3];
      put(px, py, pz, c, isBrass ? 'brass' : 'fabric');
      // Solid interior plug connecting cuff cleanly to scalp
      if (w >= 0) {
        put(tieX + Math.cos(ang) * 2.1, tieY + Math.sin(ang) * 1.9, pz + 1.5, colors.strandShades[1], 'silk');
      }
    }
  }
  // Core knot fill
  for (let dx = -3; dx <= 3; dx += 1) {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dz = -1; dz <= 2; dz += 1) {
        if (dx * dx + dy * dy <= 9) {
          put(tieX + dx, tieY + dy, tieZ + dz, colors.strandShades[2], 'silk');
        }
      }
    }
  }

  // Two short trailing fabric tie ribbons flanking the upper ponytail arc
  if (!tucked) {
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 18; s += 1) {
        const f = s / 18;
        const rx = tieX + side * (3.6 + f * 2.6 + Math.sin(f * Math.PI) * 1.2);
        const ry = tieY - 1.0 - f * 16.0;
        const rz = tieZ - 1.5 - Math.sin(f * Math.PI * 0.7) * 5.2;
        const c = colors.tieShades[f > 0.65 ? 2 : 1];
        put(rx, ry, rz, c, 'fabric');
        put(rx + side, ry, rz, colors.tieShades[0], 'fabric');
        put(rx, ry, rz - 1, c, 'fabric');
      }
    }
  }

  // Arched sweeping ponytail cascading behind the neck and upper back
  const steps = tucked ? 44 : 96;
  for (let i = 0; i <= steps; i += 1) {
    const u = i / steps;
    const zArch = tieZ - Math.sin(Math.min(1, u * 1.7) * Math.PI * 0.5) * (tucked ? 6.0 : 9.4) - u * 1.6;
    const yDrop = tieY + (1 - u * 1.2) * (tucked ? 3.0 : 5.8) - (u ** 1.28) * (tucked ? 24 : 50);
    const xWave = tieX + Math.sin(u * Math.PI * 2.1) * 1.2;
    const rx = Math.max(1.1, 3.6 + Math.sin(u * Math.PI * 0.72) * 2.4 - (u ** 1.7) * 3.8);
    const rz = Math.max(0.9, 2.7 + Math.sin(u * Math.PI * 0.65) * 1.6 - (u ** 1.8) * 2.5);
    const cxR = Math.ceil(rx);
    const czR = Math.ceil(rz);
    for (let dx = -cxR; dx <= cxR; dx += 1) {
      for (let dz = -czR; dz <= czR; dz += 1) {
        if ((dx / rx) ** 2 + (dz / rz) ** 2 <= 1.0) {
          const edgeDark = (Math.abs(dx) / rx > 0.7 || dz < -rz * 0.5) ? 0.12 : 0;
          put(xWave + dx, yDrop, zArch + dz, shadeAlongArc(colors, xWave + dx, yDrop, zArch + dz, clamp(u + edgeDark, 0, 1)), 'silk');
        }
      }
    }
  }

  // Asymmetric side feather wisps framing cheekbones
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 18; k += 1) {
      const f = k / 18;
      const wx = centerX + sgn * (11.5 - f * 1.0);
      const wy = 175.0 - f * 11.8;
      const wz = 4.2 + f * 3.6;
      const col = shadeAlongArc(colors, wx, wy, wz, f * 0.7);
      put(wx, wy, wz, col, 'silk');
      put(wx + sgn, wy, wz, colors.strandShades[3], 'silk');
      if (k <= 14) put(wx, wy, wz - 1, col, 'silk');
    }
  }

  return Array.from(map.values());
}

function toGrid(voxels) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const g = new VoxelCraftGrid(hiX - loX + 5, hiY - loY + 5, hiZ - loZ + 5, {
    voxelSizeMeters: CELL_M,
    materialKeys: MAT_PALETTE,
  });
  for (const v of voxels) {
    g.set(v.x - loX + 2, v.y - loY + 2, v.z - loZ + 2, v.color, MAT_PALETTE.indexOf(v.material) + 1);
  }
  return g;
}

export function buildVisual(optsIn = {}) {
  const cfg = optsIn && typeof optsIn === 'object' ? optsIn : {};
  const hairVariant = MODES.includes(cfg.hairVariant) ? cfg.hairVariant : 'hair.default';
  const colors = makePonytailColors(cfg.dyePalette);
  const voxels = samplePonytail(colors, hairVariant !== 'hair.default');
  const wearable = {
    id: SLUG,
    name: SLUG,
    voxelSizeMeters: CELL_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = Number(cfg.lodLevel ?? cfg.lod ?? 0) >= 1 ? 1 : 0;
  const grid = toGrid(voxels);
  const handle = buildCraftAssetHandle(SLUG, grid, {
    lodLevel,
    id: SLUG,
    entryId: SLUG,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: 0.01,
    clearanceM: 0.01,
    optTier: 'G-OPT1',
    hairVariant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: CELL_M },
  });
  const batchCount = new Set(voxels.map((v) => v.material)).size;
  const info = { ...ASSET_ENTRY, hairVariant, voxelSizeMeters: CELL_M };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: batchCount },
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: colors,
    garmentMeta: info,
    meta: info,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
