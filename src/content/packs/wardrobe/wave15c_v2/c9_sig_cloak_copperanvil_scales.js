/**
 * @file src/content/packs/wardrobe/wave15c_v2/c9_sig_cloak_copperanvil_scales.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Copperanvil Scale Cloak.
 * Forged dwarven copper-and-gunmetal overlapping scale shoulder mantle descending into a
 * soot-black anvil-crested heavy cape with twin bronze forge-clasp links and XPBD clothPart.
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

const ANVIL_ID = 'c9_sig_cloak_copperanvil_scales';
const VOX = 0.01;
const GAP = 0.064;
const MAT_LIST = Object.freeze(['scale', 'brass', 'forged_metal', 'fabric']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const ANVIL_CLOTH = Object.freeze([
  Object.freeze({
    id: 'copperanvil_scale_mantle_panel',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.48,
    heightM: 0.84,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 11]),
    thicknessM: 0.013,
    minClearanceM: 0.042,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.84,
    damping: 0.28,
    windDrag: 0.24,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: ANVIL_ID,
  entryId: ANVIL_ID,
  label: 'Copperanvil Scale Cloak',
  labelZh: '铜砧鳞甲披风',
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
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: ANVIL_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function forgePalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const copper = normalizeHexNumber(s.primary, 0xb86437);
  const soot = normalizeHexNumber(s.secondary, 0x2c2b30);
  const ember = normalizeHexNumber(s.accent, 0xe88a32);
  const gunmetal = normalizeHexNumber(s.metal, 0x5c636b);
  return {
    primary: hexNumberToString(copper),
    secondary: hexNumberToString(soot),
    accent: hexNumberToString(ember),
    metal: hexNumberToString(gunmetal),
    leather: hexNumberToString(scaleLinearHex(copper, 0.50)),
    c: { copper, copperHi: scaleLinearHex(copper, 1.25), soot, ember, gunmetal },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = forgePalette(o);

  const grid = new VoxelCraftGrid(66, 58, 46, { voxelSizeMeters: VOX, materialKeys: MAT_LIST });
  const cCop = makeScaledPaint('metal', pal.c.copper, VOX, { blendBase: 0.28 });
  const cCopHi = makeScaledPaint('metal', pal.c.copperHi, VOX, { blendBase: 0.22 });
  const cSoot = makeScaledPaint('silk', pal.c.soot, VOX, { blendBase: 0.46 });
  const cEmb = makeScaledPaint('glaze', pal.c.ember, VOX, { blendBase: 0.24 });
  const cGun = makeScaledPaint('scale', pal.c.gunmetal, VOX, { blendBase: 0.36 });

  const cx = 33;
  const cz = 24;

  // Articulated angular dwarven scale cape (y=6..52) with stepped forge-scale shoulder plates
  for (let y = 6; y <= 52; y += 1) {
    const isScaleMantle = y >= 33;
    const f = (52 - y) / 46;
    const halfX = isScaleMantle ? 14.5 + ((52 - y) / 19) * 14.0 : 22.0 + f * 6.5;
    const zBack = cz - 11.5 - f * 5.0;

    for (let dx = -Math.ceil(halfX); dx <= Math.ceil(halfX); dx += 1) {
      const nx = dx / halfX;
      // Angular faceted dwarven contour instead of soft circle
      const bevelZ = zBack + Math.pow(Math.abs(nx), 1.6) * 8.5;
      const scaleRow = Math.floor(y / 4);
      const scaleStagger = (scaleRow % 2) * 2;
      const scaleRidge = isScaleMantle && ((Math.abs(dx + scaleStagger) % 4) === 0 || (y % 4 === 0));
      const thickness = isScaleMantle ? 3 : 2;

      // Stepped chevron forge hem at bottom
      const hemFloor = 6 + Math.floor(Math.abs(nx) * 5.0);
      if (y < hemFloor) continue;

      for (let t = 0; t < thickness; t += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(bevelZ + t);
        if (px < 2 || px >= 64 || pz < 2 || pz >= 44) continue;
        const isAnvilEmblem = y >= 17 && y <= 29 && Math.abs(dx) <= (y >= 24 ? 7 : 4) && t === 0;
        const isEmberBorder = y <= hemFloor + 1 || Math.abs(Math.abs(dx) - halfX) <= 1.8;

        if (isScaleMantle) {
          grid.set(px, y, pz, scaleRidge ? cGun(px, y, pz) : (t === 0 ? cCopHi(px, y, pz) : cCop(px, y, pz)), scaleRidge ? 3 : 1);
        } else if (isAnvilEmblem) {
          grid.set(px, y, pz, cCopHi(px, y, pz), 2);
        } else if (isEmberBorder) {
          grid.set(px, y, pz, cEmb(px, y, pz), 2);
        } else {
          grid.set(px, y, pz, cSoot(px, y, pz), 4);
        }
      }
    }
  }

  // Forward-wrapping copper scale shoulder straps + twin anvil chest clasps linked by chain
  for (const sgn of [-1, 1]) {
    for (let z = cz - 6; z <= cz + 12; z += 1) {
      const f = (z - (cz - 6)) / 18;
      const sy = Math.round(50 - f * 8.5);
      for (let dx = 9; dx <= 16; dx += 1) {
        const px = cx + sgn * dx;
        grid.set(px, sy, z, (z % 3 === 0) ? cGun(px, sy, z) : cCop(px, sy, z), 1);
        grid.set(px, sy - 1, z, cSoot(px, sy - 1, z), 4);
      }
    }
    // Twin forged anvil medallions at front chest (+Z)
    for (let y = 39; y <= 44; y += 1) {
      for (let dx = 8; dx <= 14; dx += 1) {
        grid.set(cx + sgn * dx, y, cz + 12, cCopHi(cx + sgn * dx, y, cz + 12), 2);
        grid.set(cx + sgn * dx, y, cz + 13, cCop(cx + sgn * dx, y, cz + 13), 2);
      }
    }
  }
  // Forged gunmetal chain link bar joining the two chest clasps
  for (let dx = -8; dx <= 8; dx += 1) {
    const linkY = 41 + ((Math.abs(dx) % 2 === 0) ? 1 : 0);
    grid.set(cx + dx, linkY, cz + 13, cGun(cx + dx, linkY, cz + 13), 3);
    grid.set(cx + dx, linkY - 1, cz + 13, cCop(cx + dx, linkY - 1, cz + 13), 2);
  }

  const handle = buildCraftAssetHandle(ANVIL_ID, grid, {
    lodLevel: lod,
    id: ANVIL_ID,
    entryId: ANVIL_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: ANVIL_CLOTH,
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid,
    clothParts: ANVIL_CLOTH,
    materialKeys: MAT_LIST,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
