/**
 * @file src/content/packs/wardrobe/wave17b_v2/c11_wdb_clifferry_astrolabe_crest.js
 * Wave-27C Hero Wearable v3 Headwear (L2): Clifferry Folk Brass Astrolabe Hair Crest.
 * Open filigree brass circlet band with intersecting meridian and equatorial star-rings,
 * forehead pointer crest, and suspended glowing azure wind-prism diamond at the apex.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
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

const CREST_ID = 'c11_wdb_clifferry_astrolabe_crest';
const RES = 0.01;
const MATS = Object.freeze(['brass', 'metal', 'glass', 'emissive_rune']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CREST_ID,
  entryId: CREST_ID,
  label: 'Clifferry Folk Brass Astrolabe Hair Crest',
  labelZh: '崖渡民黄铜星盘发冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlots: Object.freeze(['hat']),
  layer: 2,
  layerToken: 'L2',
  shellOffsetMeters: 0.024,
  clearanceM: 0.024,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: RES,
  materialId: 'brass',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_b/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function astroSwatches(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const brass = normalizeHexNumber(s.metal, 0xd8a845);
  const bronze = normalizeHexNumber(s.secondary, 0x8d6129);
  const azure = normalizeHexNumber(s.accent, 0x4bb7da);
  const rune = normalizeHexNumber(s.primary, 0x8de7ff);
  return {
    primary: hexNumberToString(brass),
    secondary: hexNumberToString(bronze),
    accent: hexNumberToString(azure),
    metal: hexNumberToString(brass),
    brass,
    brassHi: scaleLinearHex(brass, 1.24),
    brassLo: scaleLinearHex(brass, 0.85),
    bronze,
    bronzeDk: scaleLinearHex(bronze, 0.72),
    azure,
    azureDk: scaleLinearHex(azure, 0.64),
    rune,
  };
}

function shimmerHex(hex, idx) {
  const delta = ((idx * 17) % 11) - 5;
  const f = 1 + delta * 0.018;
  const r = Math.max(0, Math.min(255, Math.round(((hex >> 16) & 255) * f)));
  const g = Math.max(0, Math.min(255, Math.round(((hex >> 8) & 255) * f)));
  const b = Math.max(0, Math.min(255, Math.round((hex & 255) * f)));
  return (r << 16) | (g << 8) | b;
}

function stampOctahedron(writer, cx, cy, cz, radius, pal) {
  for (let dy = -radius; dy <= radius; dy += 1) {
    const span = radius - Math.abs(dy);
    for (let dx = -span; dx <= span; dx += 1) {
      for (let dz = -span; dz <= span; dz += 1) {
        if (Math.abs(dx) + Math.abs(dz) > span) continue;
        const isCore = Math.abs(dy) <= 1 && Math.abs(dx) + Math.abs(dz) <= 1;
        writer(
          cx + dx,
          cy + dy,
          cz + dz,
          shimmerHex(isCore ? pal.rune : (dy >= 0 ? pal.azure : pal.azureDk), dx + dy * 3 + dz),
          isCore ? 'emissive_rune' : 'glass'
        );
      }
    }
  }
}

function sampleAstrolabe(opts) {
  const pal = astroSwatches(opts);
  const cells = new Map();
  const cx = -0.5;
  const cz = -1.0;

  const write = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    cells.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  // Hollow forehead circlet band (y = 173..175) clearing HeroBody head completely
  const bandRx = 12.6;
  const bandRz = 13.8;
  for (let step = 0; step < 260; step += 1) {
    const ang = (step / 260) * Math.PI * 2;
    const ox = cx + Math.cos(ang) * bandRx;
    const oz = cz + Math.sin(ang) * bandRz;
    const ix = cx + Math.cos(ang) * (bandRx - 0.9);
    const iz = cz + Math.sin(ang) * (bandRz - 0.9);
    const tick = step % 20 === 0;
    for (let y = 173; y <= 175; y += 1) {
      const col = tick ? pal.brassHi : (y === 173 ? pal.bronze : pal.brass);
      write(ox, y, oz, shimmerHex(col, step + y), y === 173 ? 'metal' : 'brass');
    }
  }

  // Primary meridian astrolabe halo arch over crown connected cleanly to circlet at both temples
  for (let a = 0; a <= 180; a += 1) {
    const th = (a / 180) * Math.PI;
    const hx = cx + Math.cos(th) * bandRx;
    const hy = 175.0 + Math.sin(th) * 17.0;
    const hz = cz - Math.sin(th) * 1.5;
    write(hx, hy, hz, shimmerHex(pal.brass, a), 'brass');
    write(hx, hy - 0.9, hz, shimmerHex(pal.bronze, a), 'metal');
    write(hx, hy, hz - 0.8, shimmerHex(pal.brassLo, a), 'brass');
    if (a % 30 === 0 && a > 0 && a < 180) {
      write(hx, hy + 1.1, hz, pal.brassHi, 'brass');
      write(hx, hy + 2.0, hz, pal.brassHi, 'brass');
    }
  }

  // Secondary slanted equatorial star-ring intersecting meridian arch
  for (let a = 0; a <= 180; a += 1) {
    const th = (a / 180) * Math.PI;
    const hx = cx + Math.cos(th) * bandRx;
    const hy = 175.0 + Math.sin(th) * 12.2;
    const hz = cz + Math.sin(th) * 8.2;
    const isStar = a % 20 === 0;
    write(hx, hy, hz, shimmerHex(isStar ? pal.brassHi : pal.bronze, a), isStar ? 'brass' : 'metal');
    write(hx, hy - 0.8, hz + 0.5, shimmerHex(pal.brassLo, a), 'brass');
  }

  // Rear stabilizer meridian arc locking back of circlet to apex
  for (let a = 0; a <= 180; a += 1) {
    const th = (a / 180) * Math.PI;
    const hx = cx;
    const hy = 175.0 + Math.sin(th) * 16.5;
    const hz = cz + Math.cos(th) * bandRz;
    write(hx, hy, hz, shimmerHex(a % 25 === 0 ? pal.brassHi : pal.brassLo, a), 'brass');
    write(hx, hy - 0.9, hz, shimmerHex(pal.bronze, a), 'metal');
  }

  // Front forehead pointer crest linking circlet upward with inset azure glass jewel
  for (let y = 173; y <= 182; y += 1) {
    const half = y >= 177 && y <= 179 ? 2 : (y >= 175 ? 1 : 0);
    for (let dx = -half; dx <= half; dx += 1) {
      const jewel = y === 178 && dx === 0;
      write(
        cx + dx,
        y,
        13,
        jewel ? pal.rune : shimmerHex(pal.brassHi, y + dx),
        jewel ? 'emissive_rune' : 'brass'
      );
      if (y === 178 && Math.abs(dx) === 1) {
        write(cx + dx, y, 13, pal.azure, 'glass');
      }
    }
  }

  // Suspended celestial compass diamond at the astrolabe apex (connected into meridian & rear arcs)
  stampOctahedron(write, Math.round(cx), 192, Math.round(cz - 1), 3, pal);
  // Thin brass apex finial spire rising above the crystal
  for (let y = 195; y <= 198; y += 1) {
    write(Math.round(cx), y, Math.round(cz - 1), shimmerHex(pal.brassHi, y), 'brass');
  }

  return { pal, voxels: [...cells.values()] };
}

function toCraftGrid(voxels, lodLevel) {
  const mapMat = { brass: 1, metal: 2, glass: 3, emissive_rune: 4 };
  let active = voxels;
  if (lodLevel >= 1) {
    const reduced = new Map();
    for (const v of voxels) {
      const bx = Math.floor(v.x / 2);
      const by = Math.floor(v.y / 2);
      const bz = Math.floor(v.z / 2);
      const k = `${bx}:${by}:${bz}`;
      if (!reduced.has(k)) reduced.set(k, { x: bx, y: by, z: bz, color: v.color, material: v.material });
    }
    active = [...reduced.values()];
  }

  let x0 = Infinity, x1 = -Infinity;
  let y0 = Infinity, y1 = -Infinity;
  let z0 = Infinity, z1 = -Infinity;
  for (const v of active) {
    if (v.x < x0) x0 = v.x;
    if (v.x > x1) x1 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.y > y1) y1 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.z > z1) z1 = v.z;
  }

  const grid = new VoxelCraftGrid(
    Math.max(4, x1 - x0 + 5),
    Math.max(4, y1 - y0 + 5),
    Math.max(4, z1 - z0 + 5),
    { voxelSizeMeters: lodLevel >= 1 ? RES * 2 : RES, materialKeys: MATS }
  );
  for (const v of active) {
    grid.set(v.x - x0 + 2, v.y - y0 + 2, v.z - z0 + 2, v.color, mapMat[v.material] || 1);
  }
  return grid;
}

export function buildVisual(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const { pal, voxels } = sampleAstrolabe(opt);
  const wearable = {
    id: CREST_ID,
    name: ASSET_ENTRY.label,
    voxelSizeMeters: RES,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 2,
    occludesBodyRegions: [],
    wearableParts: [{ bone: 'head', voxels }],
  };
  if (opt.mode === 'wearable') return wearable;

  const lodLevel = opt.lodLevel >= 1 || opt.lod >= 1 ? 1 : 0;
  const grid = toCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(CREST_ID, grid, {
    lodLevel: 0,
    id: CREST_ID,
    entryId: CREST_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlots: ['hat'],
    layer: 2,
    shellOffsetMeters: 0.024,
    clearanceM: 0.024,
    optTier: 'G-OPT1',
    materialId: 'brass',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: RES },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
