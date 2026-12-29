/**
 * @file src/content/packs/wardrobe/wave17a_v2/c11_mhg_sulfurox_bighorn_warcrown.js
 * Wave-27C Hero Wearable v3 Headwear Hat (G-OPT1, L3): Sulfur-Ox Bighorn Hunter Warcrown.
 * Forged iron brow circlet with brass rims, front crest plate, sweeping ringed obsidian
 * bighorns, and draped sulfur-ochre oxhide neck curtain.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  makeScaledPaint,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CROWN_ID = 'c11_mhg_sulfurox_bighorn_warcrown';
const VOX = 0.01;
const MAT_LIST = Object.freeze(['iron', 'forged_metal', 'fabric', 'brass']);
const CLEAR_LIST = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const WARCROWN_V7_META = Object.freeze({
  hairCoexistenceTier: 'OPEN_CROWN',
  organCutouts: Object.freeze(['horns']),
  hornReliefScale: 0.96,
  yLiftOffsetV: -0.85,
  v7Tier3Polished: true,
});

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CROWN_ID,
  entryId: CROWN_ID,
  label: 'Sulfur-Ox Bighorn Hunter Warcrown',
  labelZh: '双角牛骨战冠',
  hostSlot: 'headwear_hat',
  slot: 'headwear_hat',
  mountSlot: 'hat',
  mountSlots: Object.freeze(['hat']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  shellOffsetMeters: 0.025,
  clearanceM: 0.025,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VOX,
  materialId: 'iron',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: CLEAR_LIST,
  declaredOpenings: Object.freeze(['head_socket']),
  hairCoexistence: Object.freeze({ supportedVariants: Object.freeze(['hair.under_hat']) }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'fabric']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  v7Meta: WARCROWN_V7_META,
  sourceRefPath: 'src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function buildOxPalette(opt) {
  const s = opt?.dyePalette && typeof opt.dyePalette === 'object' ? opt.dyePalette : {};
  const iron = normalizeHexNumber(s.metal, 0x4f5660);
  const ironDark = scaleLinearHex(iron, 0.62);
  const horn = normalizeHexNumber(s.primary, 0x222026);
  const hornRing = normalizeHexNumber(s.secondary, 0x44404d);
  const curtain = normalizeHexNumber(s.fabric, 0xa88b37);
  const brass = normalizeHexNumber(s.accent, 0xc8a146);
  return {
    primary: hexNumberToString(horn),
    secondary: hexNumberToString(hornRing),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    fabric: hexNumberToString(curtain),
    rgb: { iron, ironDark, horn, hornRing, curtain, brass },
  };
}

function hitHeroHead(x, y, z) {
  if (y < 156 || y > 183 || x < -10 || x > 9 || z < -13 || z > 11) return false;
  if (y <= 158) return x >= -5 && x <= 4 && z >= -6 && z <= 8;
  if (y <= 161) return x >= -6 && x <= 5 && z >= -9 && z <= 9;
  if (y <= 164) return x >= -9 && x <= 8 && z >= -11 && z <= 10;
  if (y <= 167) return x >= -10 && x <= 9 && z >= -12 && z <= 10;
  if (y <= 173) {
    return ((x + 0.5) / 10.6) ** 2 + ((z + 1.0) / 12.6) ** 2 <= 1.0;
  }
  if (y <= 178) {
    return ((x + 0.5) / 11.6) ** 2 + ((z + 1.0) / 13.8) ** 2 <= 1.0;
  }
  return x >= -8 && x <= 7 && z >= -10 && z <= 10;
}

function generateWarcrownVoxels(rgb) {
  const fIron = makeScaledPaint('metal', rgb.iron, VOX, { blendBase: 0.28 });
  const fIronD = makeScaledPaint('metal', rgb.ironDark, VOX, { blendBase: 0.34 });
  const fHorn = makeScaledPaint('metal', rgb.horn, VOX, { blendBase: 0.34 });
  const fHornR = makeScaledPaint('metal', rgb.hornRing, VOX, { blendBase: 0.28 });
  const fCloth = makeScaledPaint('silk', rgb.curtain, VOX, { blendBase: 0.36 });
  const fBrass = makeScaledPaint('metal', rgb.brass, VOX, { blendBase: 0.20 });

  const store = new Map();
  const emit = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (hitHeroHead(ix, iy, iz)) return;
    store.set(`${ix},${iy},${iz}`, {
      x: ix,
      y: iy,
      z: iz,
      color: color & 0xffffff,
      material,
      bone: 'head',
      region: 'HEAD',
    });
  };

  const cx = -0.5;
  const cz = -1.0;

  // Heavy forged iron brow circlet ring (y=172..178) with brass upper/lower rims
  for (let y = 172; y <= 178; y += 1) {
    const rx = 11.4 + (y === 172 || y === 178 ? 0.6 : 0.2);
    const rz = 13.5 + (y === 172 || y === 178 ? 0.6 : 0.2);
    for (let i = 0; i < 180; i += 1) {
      const a = (i / 180) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      const px = cx + ca * rx;
      const pz = cz + sa * rz;
      const isRim = y === 172 || y === 178;
      emit(
        px,
        y,
        pz,
        isRim ? fBrass(px, y, pz) : (sa < 0 ? fIronD(px, y, pz) : fIron(px, y, pz)),
        isRim ? 'brass' : 'iron'
      );
      if (y >= 173 && y <= 177) {
        const px2 = cx + ca * (rx + 0.9);
        const pz2 = cz + sa * (rz + 0.9);
        const isStud = i % 15 === 0 && y === 175;
        emit(
          px2,
          y,
          pz2,
          isStud ? fBrass(px2, y, pz2) : fIron(px2, y, pz2),
          isStud ? 'brass' : 'iron'
        );
      }
    }
  }

  // Pointed iron & brass front crest plate rising above brow (y=177..184) with stepped central boss
  for (let y = 177; y <= 184; y += 1) {
    const hw = Math.max(0, 4 - Math.floor((y - 177) * 0.6));
    for (let dx = -hw; dx <= hw; dx += 1) {
      const edge = Math.abs(dx) === hw || y === 184;
      const pz = 13;
      emit(cx + dx, y, pz, edge ? fBrass(cx + dx, y, pz) : fIron(cx + dx, y, pz), edge ? 'brass' : 'iron');
      emit(cx + dx, y, pz - 1, fIronD(cx + dx, y, pz - 1), 'iron');
      if (y >= 178 && y <= 181 && Math.abs(dx) <= 1) {
        emit(cx + dx, y, pz + 1, fBrass(cx + dx, y, pz + 1), 'brass');
      }
    }
  }

  // Sweeping twin curved obsidian sulfur-ox bighorns anchored directly into side circlet with brass collar sockets
  for (const side of [-1, 1]) {
    const steps = 42;
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const hx = cx + side * (11.2 + Math.sin(u * Math.PI * 0.66) * 14.2);
      const hy = 175.0 + Math.pow(u, 1.25) * 16.5 - Math.sin(u * Math.PI) * 3.5;
      const hz = cz + 1.5 + Math.sin(u * Math.PI * 0.88) * 7.8 - u * 4.5;
      const isCollar = s <= 3;
      const isRing = s > 3 && s % 4 === 0 && u < 0.80;
      const rad = Math.max(1.15, (3.4 + (isCollar ? 0.55 : (isRing ? 0.35 : 0))) * (1 - u * 0.70));
      const segs = 16;
      for (let k = 0; k < segs; k += 1) {
        const th = (k / segs) * Math.PI * 2;
        const px = hx + Math.cos(th) * rad * 0.62;
        const py = hy + Math.sin(th) * rad;
        const pz = hz + Math.cos(th) * rad * 0.86;
        emit(
          px,
          py,
          pz,
          isCollar ? fBrass(px, py, pz) : (isRing ? fHornR(px, py, pz) : fHorn(px, py, pz)),
          isCollar ? 'brass' : 'forged_metal'
        );
      }
      // Solid core along horn centerline so tips stay watertight
      emit(hx, hy, hz, fHorn(hx, hy, hz), 'forged_metal');
    }
  }

  // Heat-resistant sulfur-ochre oxhide rear neck curtain (y=157..172)
  for (let y = 157; y <= 172; y += 1) {
    const drop = (172 - y) / 15;
    for (let deg = 115; deg <= 245; deg += 2) {
      const a = (deg * Math.PI) / 180;
      const rx = 11.4 + drop * 1.4;
      const rz = 13.8 + drop * 2.1;
      const px = cx + Math.sin(a) * rx;
      const pz = cz + Math.cos(a) * rz;
      const trim = y <= 158 || y === 172 || deg <= 119 || deg >= 241;
      emit(px, y, pz, trim ? fBrass(px, y, pz) : fCloth(px, y, pz), trim ? 'brass' : 'fabric');
      emit(px, y, pz - 0.9, fCloth(px, y, pz - 0.9), 'fabric');
    }
  }

  return [...store.values()];
}

function buildCraftGrid(voxels, coarse) {
  const matMap = new Map();
  MAT_LIST.forEach((k, idx) => matMap.set(k, idx + 1));
  const mul = coarse ? 0.5 : 1;
  const vs = coarse ? 0.02 : VOX;
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    const qx = Math.floor(v.x * mul);
    const qy = Math.floor(v.y * mul);
    const qz = Math.floor(v.z * mul);
    if (qx < loX) loX = qx;
    if (qy < loY) loY = qy;
    if (qz < loZ) loZ = qz;
    if (qx > hiX) hiX = qx;
    if (qy > hiY) hiY = qy;
    if (qz > hiZ) hiZ = qz;
  }
  const vg = new VoxelCraftGrid(
    Math.max(2, hiX - loX + 3),
    Math.max(2, hiY - loY + 3),
    Math.max(2, hiZ - loZ + 3),
    { voxelSizeMeters: vs, materialKeys: MAT_LIST }
  );
  for (const v of voxels) {
    vg.set(
      Math.floor(v.x * mul) - loX + 1,
      Math.floor(v.y * mul) - loY + 1,
      Math.floor(v.z * mul) - loZ + 1,
      v.color,
      matMap.get(v.material) || 1
    );
  }
  return vg;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = buildOxPalette(cfg);
  const voxels = generateWarcrownVoxels(pal.rgb);

  const wearable = {
    id: CROWN_ID,
    name: CROWN_ID,
    voxelSizeMeters: VOX,
    hostSlot: 'headwear_hat',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hat',
    layer: 3,
    occludesBodyRegions: [],
    v7Meta: WARCROWN_V7_META,
    wearableParts: [{ bone: 'head', voxels }],
  };

  if (cfg.mode === 'wearable') {
    return wearable;
  }

  const coarse = (cfg.lodLevel ?? cfg.lod ?? 0) >= 1;
  const vg = buildCraftGrid(voxels, coarse);
  const handle = buildCraftAssetHandle(CROWN_ID, vg, {
    lodLevel: 0,
    id: CROWN_ID,
    entryId: CROWN_ID,
    slot: 'headwear_hat',
    hostSlot: 'headwear_hat',
    mountSlot: 'hat',
    mountSlots: ['hat'],
    layer: 3,
    shellOffsetMeters: 0.025,
    clearanceM: 0.025,
    optTier: 'G-OPT1',
    materialId: 'iron',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    wearable,
    grid: vg,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
