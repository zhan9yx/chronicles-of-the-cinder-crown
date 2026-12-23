/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_fluffy_curled_bun.js
 * Wave-27F Hero Wearable v3 Hair: Fluffy Curled High Bun (c6_rc_hair_fluffy_curled_bun).
 * Absolute HeroBody 1cm coordinates. Zero three imports, zero U+00B7, zero emoji.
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

const ITEM_ID = 'c6_rc_hair_fluffy_curled_bun';
const VOXEL_M = 0.01;
const MAT_KEYS = Object.freeze(['fur', 'silk', 'brass', 'timber']);
const PROTECTED_REGIONS = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const VARIANT_MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ITEM_ID,
  entryId: ITEM_ID,
  label: 'Fluffy Curled High Bun',
  labelZh: '蓬松卷发高盘发髻',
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
  voxelSizeMeters: VOXEL_M,
  materialId: 'fur',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PROTECTED_REGIONS,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: VARIANT_MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'timber']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveBunPalette(input) {
  const src = input && typeof input === 'object' ? input : {};
  const primary = normalizeHexNumber(src.primary, 0x4b2c1d);
  const secondary = normalizeHexNumber(src.secondary, 0x7a4e32);
  const accent = normalizeHexNumber(src.accent, 0xa6342f);
  const metal = normalizeHexNumber(src.metal, 0xd8a645);
  const timber = normalizeHexNumber(src.timber, 0x3b2116);
  const hairRamp = [
    scaleLinearHex(primary, 0.56),
    scaleLinearHex(primary, 0.68),
    scaleLinearHex(primary, 0.78),
    scaleLinearHex(primary, 0.89),
    primary,
    scaleLinearHex(primary, 1.12),
    scaleLinearHex(secondary, 0.82),
    scaleLinearHex(secondary, 0.94),
    secondary,
    scaleLinearHex(secondary, 1.12),
    scaleLinearHex(secondary, 1.24),
    scaleLinearHex(secondary, 1.35),
  ];
  const bandRamp = [
    scaleLinearHex(accent, 0.74),
    accent,
    scaleLinearHex(accent, 1.18),
  ];
  const brassRamp = [
    scaleLinearHex(metal, 0.76),
    metal,
    scaleLinearHex(metal, 1.22),
  ];
  const woodRamp = [
    scaleLinearHex(timber, 0.80),
    timber,
    scaleLinearHex(timber, 1.18),
  ];
  return {
    primary: hexNumberToString(primary),
    secondary: hexNumberToString(secondary),
    accent: hexNumberToString(accent),
    metal: hexNumberToString(metal),
    timber: hexNumberToString(timber),
    hairRamp,
    bandRamp,
    brassRamp,
    woodRamp,
  };
}

class VoxelSculptBuffer {
  constructor() {
    this.cells = new Map();
  }

  static isInsideHeroHead(x, y, z) {
    if (y >= 156 && y <= 184) {
      const dx = Math.abs(x + 0.5);
      const dy = Math.abs(y - 170.5);
      const dz = z + 0.8;
      const rx = y >= 182 ? 6.0 : y >= 180 ? 8.2 : y >= 178 ? 10.2 : y >= 163 ? 11.1 : y >= 161 ? 8.8 : 7.0;
      const rzBack = y >= 182 ? 8.8 : y >= 178 ? 12.2 : y >= 166 ? 14.0 : y >= 160 ? 11.6 : 8.6;
      const rzFront = y >= 182 ? 5.8 : y >= 174 ? 12.8 : y >= 162 ? 11.8 : 10.4;
      const rz = dz < 0 ? rzBack : rzFront;
      const ell = (dx / rx) ** 2.8 + (dy / 14.4) ** 2.8 + (Math.abs(dz) / rz) ** 2.8;
      if (ell < 1.0) return true;
    }
    if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return true;
    return false;
  }

  write(x, y, z, color, material, bone = 'head', region = 'HEAD') {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    if (VoxelSculptBuffer.isInsideHeroHead(ix, iy, iz)) return;
    this.cells.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  }

  toArray() {
    return Array.from(this.cells.values());
  }
}

function pickHairTone(pal, x, y, z, bias = 0) {
  const bx = Math.floor(x / 2);
  const by = Math.floor(y / 2);
  const bz = Math.floor(z / 2);
  const ripple = Math.sin(bx * 0.9 + bz * 0.7) * 0.14 + Math.cos(by * 0.8 - bx * 0.5) * 0.10;
  const hNorm = clamp((y - 164) / 31 + ripple + bias, 0, 1);
  const idx = Math.min(pal.hairRamp.length - 1, Math.max(0, Math.floor(hNorm * pal.hairRamp.length)));
  return pal.hairRamp[idx];
}

function stampSphere(buf, cx, cy, cz, r, colorFn, mat) {
  const ir = Math.ceil(r);
  const r2 = r * r;
  for (let dy = -ir; dy <= ir; dy += 1) {
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const px = cx + dx;
          const py = cy + dy;
          const pz = cz + dz;
          buf.write(px, py, pz, colorFn(px, py, pz), mat);
        }
      }
    }
  }
}

function buildBunGeometry(pal, underHat) {
  const buf = new VoxelSculptBuffer();
  const cx = -0.5;
  const headCy = 171.0;
  const headCz = -1.2;

  // 1. Fluted scalp cap with open face/brow arch
  for (let y = 162; y <= 187; y += 1) {
    for (let z = -17; z <= 13; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - cx;
        const dy = y - headCy;
        const dz = z - headCz;
        const qIn = (dx / 10.6) ** 2 + (dy / 13.0) ** 2 + (dz / 13.0) ** 2;
        const ridge = underHat ? 0 : 0.48 * Math.sin(Math.atan2(dx, -dz) * 6.0);
        const rxOut = 13.8 + ridge * 0.4;
        const ryOut = (underHat ? 15.0 : 16.4);
        const rzOut = 15.4 + ridge * 0.35;
        const qOut = (dx / rxOut) ** 2 + (dy / ryOut) ** 2 + (dz / rzOut) ** 2;
        if (qIn < 0.96 || qOut > 1.0) continue;

        // Keep eyes, brow, cheeks, jaw clearly unobstructed
        if (dz > 1.2) {
          const hairlineY = 176.2 - 0.045 * dx * dx;
          if (y < hairlineY) continue;
        }
        // Taper nape neatly behind neck
        if (y < 163 && dz < -1 && Math.abs(dx) > 9.5) continue;
        if (y < 161 && dz > -5) continue;

        const shade = pickHairTone(pal, x, y, z, dz > 4 ? 0.08 : -0.05);
        buf.write(x, y, z, shade, 'fur');
      }
    }
  }

  // 2. Softly parted curtain bangs curving outward along temples
  for (const dir of [-1, 1]) {
    for (let s = 0; s <= 26; s += 1) {
      const t = s / 26;
      const bx = cx + dir * (1.5 + t * 9.8);
      const by = 178.4 - t * 9.2 + Math.sin(t * Math.PI) * 1.1;
      const bz = 11.4 - t * 5.2 + Math.sin(t * Math.PI) * 0.9;
      const r = 1.65 - t * 0.42;
      stampSphere(buf, bx, by, bz, r, (px, py, pz) => pickHairTone(pal, px, py, pz, t * 0.16), 'fur');
    }
  }

  // 3. Sculpted pedestal weld connecting crown dome directly to bun core
  const bunX = cx;
  const bunY = underHat ? 186.5 : 191.5;
  const bunZ = underHat ? -6.5 : -4.2;
  const bunR = underHat ? 5.2 : 7.6;

  stampSphere(buf, bunX, bunY - bunR * 0.55, bunZ, bunR * 0.62, (px, py, pz) => pickHairTone(pal, px, py, pz, -0.14), 'fur');

  // 4. Crimson silk ribbon band wrapping bun base + brass studs
  const bandY = bunY - bunR * 0.52;
  for (let i = 0; i < 48; i += 1) {
    const ang = (i / 48) * Math.PI * 2;
    const rx = Math.cos(ang) * (bunR * 0.72);
    const rz = Math.sin(ang) * (bunR * 0.72);
    const isStud = i % 8 === 0;
    for (let dy = -1; dy <= 1; dy += 1) {
      const tone = isStud
        ? pal.brassRamp[(i + dy + 3) % pal.brassRamp.length]
        : pal.bandRamp[dy === 1 ? 2 : dy === 0 ? 1 : 0];
      buf.write(bunX + rx, bandY + dy, bunZ + rz, tone, isStud ? 'brass' : 'silk');
      if (!isStud) {
        buf.write(bunX + rx * 0.86, bandY + dy, bunZ + rz * 0.86, pal.bandRamp[0], 'silk');
      }
    }
  }

  // Rear silk bow loops and short trailing ends anchored to band
  if (!underHat) {
    const bowZ = bunZ - bunR * 0.78;
    for (const sgn of [-1, 1]) {
      for (let t = 0; t <= 12; t += 1) {
        const f = t / 12;
        const lx = bunX + sgn * (0.8 + Math.sin(f * Math.PI) * 3.8);
        const ly = bandY + 0.5 + Math.sin(f * Math.PI * 2) * 1.4;
        const lz = bowZ - f * 1.6;
        stampSphere(buf, lx, ly, lz, 0.9, () => pal.bandRamp[f > 0.5 ? 2 : 1], 'silk');
      }
      // Short trailing tail
      for (let t = 0; t <= 8; t += 1) {
        const f = t / 8;
        const tx = bunX + sgn * (1.2 + f * 2.2);
        const ty = bandY - f * 4.5;
        const tz = bowZ - 0.8 - f * 1.2;
        buf.write(tx, ty, tz, pal.bandRamp[1], 'silk');
        buf.write(tx + sgn, ty, tz, pal.bandRamp[0], 'silk');
      }
    }
  }

  // 5. Spiral fluffy curl coils forming the volumetric high bun
  const coilSteps = 180;
  for (let i = 0; i <= coilSteps; i += 1) {
    const u = i / coilSteps;
    const theta = u * Math.PI * 5.6;
    const phi = (1 - u) * Math.PI * 0.86;
    const radOrbit = bunR * (0.28 + 0.72 * Math.sin(phi));
    const puff = 1.0 + 0.16 * Math.sin(theta * 3.0);
    const px = bunX + Math.cos(theta) * radOrbit * puff;
    const py = bunY + Math.cos(phi) * bunR * 0.78;
    const pz = bunZ + Math.sin(theta) * radOrbit * puff;
    const tubeR = (2.1 + 0.55 * Math.sin(u * Math.PI)) * (underHat ? 0.75 : 1.0);
    stampSphere(buf, px, py, pz, tubeR, (qx, qy, qz) => pickHairTone(pal, qx, qy, qz, u * 0.22 - 0.04), 'fur');
  }

  // 6. Twin asymmetric decorative hairpins (timber shaft + brass finial) piercing the bun
  if (!underHat) {
    const pins = [
      { ox: -11, oy: -4, oz: -2, dx: 22, dy: 9, dz: -2 },
      { ox: 9, oy: -3, oz: -5, dx: -18, dy: 8, dz: 3 },
    ];
    for (let pIdx = 0; pIdx < pins.length; pIdx += 1) {
      const p = pins[pIdx];
      const steps = 28;
      for (let i = 0; i <= steps; i += 1) {
        const f = i / steps;
        const px = bunX + p.ox + p.dx * f;
        const py = bunY + p.oy + p.dy * f;
        const pz = bunZ + p.oz + p.dz * f;
        const isTip = f > 0.86 || f < 0.08;
        const c = isTip ? pal.brassRamp[i % pal.brassRamp.length] : pal.woodRamp[i % pal.woodRamp.length];
        buf.write(px, py, pz, c, isTip ? 'brass' : 'timber');
        buf.write(px, py + 1, pz, c, isTip ? 'brass' : 'timber');
      }
      // Lotus/sphere finial at outer end
      stampSphere(buf, bunX + p.ox + p.dx, bunY + p.oy + p.dy, bunZ + p.oz + p.dz, 1.35, () => pal.brassRamp[2], 'brass');
    }
  }

  return buf.toArray();
}

function makeWearablePayload(voxels) {
  return {
    id: ITEM_ID,
    name: ITEM_ID,
    voxelSizeMeters: VOXEL_M,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts: [
      {
        bone: 'head',
        voxels,
      },
    ],
  };
}

function buildGridFromVoxels(voxels) {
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
  const pad = 2;
  const gx = Math.max(4, maxX - minX + 1 + pad * 2);
  const gy = Math.max(4, maxY - minY + 1 + pad * 2);
  const gz = Math.max(4, maxZ - minZ + 1 + pad * 2);
  const grid = new VoxelCraftGrid(gx, gy, gz, { voxelSizeMeters: VOXEL_M, materialKeys: MAT_KEYS });
  for (const v of voxels) {
    const mIdx = MAT_KEYS.indexOf(v.material);
    grid.set(v.x - minX + pad, v.y - minY + pad, v.z - minZ + pad, v.color, mIdx >= 0 ? mIdx + 1 : 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const variant = VARIANT_MODES.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const underHat = variant !== 'hair.default';
  const pal = resolveBunPalette(opts.dyePalette);
  const voxels = buildBunGeometry(pal, underHat);
  const wearable = makeWearablePayload(voxels);

  if (opts.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = buildGridFromVoxels(voxels);
  const handle = buildCraftAssetHandle(ITEM_ID, grid, {
    lodLevel,
    id: ITEM_ID,
    entryId: ITEM_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: 0.01,
    clearanceM: 0.01,
    optTier: 'G-OPT1',
    hairVariant: variant,
    materialId: 'fur',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOXEL_M },
  });

  const usedMats = new Set(voxels.map((v) => v.material)).size;
  const metaObj = { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOXEL_M };
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: usedMats },
    wearable,
    grid,
    materialKeys: MAT_KEYS,
    dyePalette: pal,
    garmentMeta: metaObj,
    meta: metaObj,
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
