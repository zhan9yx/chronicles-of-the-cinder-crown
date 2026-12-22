/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_cape_goldthread_star.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Goldthread Star Sovereign Cape.
 * Imperial crimson brocade cape with a wide scalloped gold-filigree shoulder mantle,
 * radiant 8-pointed goldthread star emblem down the center back, sun-medallion clasps,
 * and 16-field XPBD sovereign brocade clothPart.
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

const STAR_CAPE_ID = 'c9_sig_cape_goldthread_star';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'brass', 'fabric', 'emissive_rune']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const STAR_CLOTH = Object.freeze([
  Object.freeze({
    id: 'goldthread_star_brocade_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.54,
    heightM: 0.94,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.009,
    minClearanceM: 0.042,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.68,
    damping: 0.21,
    windDrag: 0.40,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: STAR_CAPE_ID,
  entryId: STAR_CAPE_ID,
  label: 'Goldthread Star Sovereign Cape',
  labelZh: '金线星辰华贵披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: STAR_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function sovereignColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const crimson = normalizeHexNumber(s.primary, 0x8a1c26);
  const ivory = normalizeHexNumber(s.secondary, 0xede5d2);
  const gold = normalizeHexNumber(s.metal, 0xedb942);
  const starGlow = normalizeHexNumber(s.accent, 0xffe488);
  return {
    primary: hexNumberToString(crimson),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(starGlow),
    metal: hexNumberToString(gold),
    leather: hexNumberToString(scaleLinearHex(crimson, 0.52)),
    v: { crimson, crimsonDk: scaleLinearHex(crimson, 0.56), ivory, gold, starGlow },
  };
}

function isEightPointStar(dx, dy) {
  const r = Math.hypot(dx, dy);
  if (r > 13.5) return false;
  if (r <= 3.0) return true;
  const ang = Math.atan2(dy, dx);
  const ray = Math.abs(Math.cos(ang * 4));
  const limit = 4.2 + Math.pow(ray, 3) * 9.3;
  return r <= limit;
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = sovereignColors(o);

  const g = new VoxelCraftGrid(70, 62, 48, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cCrim = makeScaledPaint('silk', pal.v.crimson, VOX, { blendBase: 0.42 });
  const cCrimDk = makeScaledPaint('silk', pal.v.crimsonDk, VOX, { blendBase: 0.48 });
  const cIvr = makeScaledPaint('silk', pal.v.ivory, VOX, { blendBase: 0.36 });
  const cGold = makeScaledPaint('metal', pal.v.gold, VOX, { blendBase: 0.22 });
  const cGlow = makeScaledPaint('glaze', pal.v.starGlow, VOX, { blendBase: 0.18 });

  const cx = 35;
  const cz = 25;

  // Wide regal cape body with grand 8-pointed goldthread star across center back (y=6..52)
  for (let y = 6; y <= 52; y += 1) {
    const f = (52 - y) / 46;
    const halfW = 18.0 + f * 12.5;
    const zBack = cz - 12.0 - f * 5.2;

    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / halfW;
      const archZ = zBack + (nx * nx) * 8.0;
      const onStar = isEightPointStar(dx, y - 27);
      const isBorder = y <= 8 || Math.abs(Math.abs(dx) - halfW) <= 2.2;

      for (let t = 0; t <= 2; t += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(archZ + t);
        if (px < 2 || px >= 68 || pz < 2 || pz >= 46) continue;
        if (onStar && t === 0) {
          const core = Math.hypot(dx, y - 27) <= 3.0;
          g.set(px, y, pz, core ? cGlow(px, y, pz) : cGold(px, y, pz), core ? 4 : 2);
        } else if (isBorder) {
          g.set(px, y, pz, cGold(px, y, pz), 2);
        } else {
          g.set(px, y, pz, t === 2 ? cIvr(px, y, pz) : (Math.abs(dx) % 6 === 0 ? cCrimDk(px, y, pz) : cCrim(px, y, pz)), t === 2 ? 3 : 1);
        }
      }
    }
  }

  // Wide sculpted royal ivory-and-gold scalloped shoulder yoke collar (y=44..56)
  for (let y = 44; y <= 56; y += 1) {
    const f = (56 - y) / 12;
    const rx = 14.0 + f * 13.5;
    const rz = 12.2 + f * 6.5;
    const wall = 3.0;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        if (dz > 3 && Math.abs(dx) < 5.0) continue;
        const rim = y === 44 || y === 56;
        g.set(x, y, z, rim ? cGold(x, y, z) : cIvr(x, y, z), rim ? 2 : 3);
      }
    }
  }

  // Twin gilded star-medallion front clasps joined by a golden gorget bar
  for (let dx = -8; dx <= 8; dx += 1) {
    const isMedallion = Math.abs(Math.abs(dx) - 6) <= 2;
    for (let dy = -1; dy <= 1; dy += 1) {
      if (!isMedallion && dy !== 0) continue;
      const py = 48 + dy;
      const pz = cz + 14;
      g.set(cx + dx, py, pz, isMedallion && dy === 0 ? cGlow(cx + dx, py, pz) : cGold(cx + dx, py, pz), isMedallion && dy === 0 ? 4 : 2);
    }
  }

  const handle = buildCraftAssetHandle(STAR_CAPE_ID, g, {
    lodLevel: lod,
    id: STAR_CAPE_ID,
    entryId: STAR_CAPE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: STAR_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: g,
    clothParts: STAR_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
