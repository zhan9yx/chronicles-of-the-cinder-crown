/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_fish_tungoil_slicker.js
 * Wave-10C V2 Handcrafted Cloak (G-OPT13, L4): Tung-Oil Fisherman Slicker.
 * Long waxed yellow-ochre storm mantle with sou'wester neck cowl, shoulder rain flap, brass toggles + XPBD cloth panel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const SLK_ID = 'c7_wzone_fish_tungoil_slicker';
const VS = 0.01;
const OFF = 0.064;
const MATS = Object.freeze(['leather', 'brass', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const PANELS = Object.freeze([
  Object.freeze({
    id: 'fish_tungoil_slicker_back',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest']),
    anchorOffset: Object.freeze([0, -0.04, -0.16]),
    widthM: 0.48,
    heightM: 0.96,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 12]),
    thicknessM: 0.009,
    minClearanceM: 0.04,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.82,
    damping: 0.25,
    windDrag: 0.30,
    materialId: 'leather',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SLK_ID,
  entryId: SLK_ID,
  label: 'Tung-Oil Fisherman Slicker',
  labelZh: '桐油渔民防水雨衣披肩',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: PANELS,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveSlickerColors(o) {
  const d = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const oil = normalizeHexNumber(d.primary, 0xb88628);
  const tar = normalizeHexNumber(d.secondary, 0x3b352c);
  const toggle = normalizeHexNumber(d.metal, 0xd9a843);
  return {
    primary: hexNumberToString(oil),
    secondary: hexNumberToString(tar),
    accent: hexNumberToString(toggle),
    metal: hexNumberToString(toggle),
    leather: hexNumberToString(tar),
    raw: { oil, drip: scaleLinearHex(oil, 0.72), tar, toggle },
  };
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const pal = resolveSlickerColors(opts);
  const g = new VoxelCraftGrid(64, 58, 46, { voxelSizeMeters: VS, materialKeys: MATS });
  const pOil = makeScaledPaint('timber', pal.raw.oil, VS, { blendBase: 0.40 });
  const pDrip = makeScaledPaint('timber', pal.raw.drip, VS, { blendBase: 0.44 });
  const pTar = makeScaledPaint('silk', pal.raw.tar, VS, { blendBase: 0.48 });
  const pBrass = makeScaledPaint('metal', pal.raw.toggle, VS, { blendBase: 0.24 });

  const mx = 32;
  const mz = 22;
  for (let vy = 6; vy <= 50; vy += 1) {
    const isHoodNeck = vy >= 42;
    const isStormFlap = vy >= 28 && vy <= 41;
    const t = isHoodNeck ? (vy - 42) / 8 : (42 - vy) / 36;
    const rx = isHoodNeck ? 11.8 + t * 2.2 : 14.5 + t * 14.0 + (isStormFlap ? 2.2 : 0);
    const rz = isHoodNeck ? 11.2 + t * 1.8 : 12.6 + t * 5.8 + (isStormFlap ? 1.6 : 0);
    for (let vz = Math.floor(mz - rz - 1); vz <= Math.ceil(mz + rz + 1); vz += 1) {
      for (let vx = Math.floor(mx - rx - 1); vx <= Math.ceil(mx + rx + 1); vx += 1) {
        const dx = vx - mx;
        const dz = vz - mz;
        if ((dx / rx) ** 2 + (dz / rz) ** 2 > 1.0) continue;
        if ((dx / Math.max(2, rx - 2.4)) ** 2 + (dz / Math.max(2, rz - 2.4)) ** 2 < 1.0) continue;
        if (dz > 2 && vy >= 43 && Math.abs(dx) < 5.2) continue;
        if (dz > 4 && vy < 36 && Math.abs(dx) < 6.4 + t * 4.2) continue;

        const isBrassBtn = dz > 0 && (vy === 39 || vy === 32 || vy === 25) && Math.abs(Math.abs(dx) - 6.8) <= 1.1;
        const isTarTrim = vy <= 8 || (vy === 28 && isStormFlap);
        const isRainSeam = dz < -1 && Math.abs(dx) % 7 === 0;
        const mat = isBrassBtn ? 2 : isTarTrim ? 3 : 1;
        const col = isBrassBtn ? pBrass(vx, vy, vz) : isTarTrim ? pTar(vx, vy, vz) : isRainSeam ? pDrip(vx, vy, vz) : pOil(vx, vy, vz);
        if (vx >= 2 && vx < 62 && vy >= 2 && vy < 56 && vz >= 2 && vz < 44) g.set(vx, vy, vz, col, mat);
      }
    }
  }

  const handle = buildCraftAssetHandle(SLK_ID, g, {
    lodLevel: lod,
    id: SLK_ID,
    entryId: SLK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: PANELS,
    materialId: 'leather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
