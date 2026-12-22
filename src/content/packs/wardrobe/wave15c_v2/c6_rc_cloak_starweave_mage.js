/**
 * @file src/content/packs/wardrobe/wave15c_v2/c6_rc_cloak_starweave_mage.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Starweave Astral Mage Cloak.
 * Midnight-celestial wizard cloak with tall crescent-pointed upturned star collar,
 * glowing constellation star-nodes on the sweeping back cape, silver moon brooches,
 * and 16-field XPBD starweave clothPart. Strict 1-indexed matIds (zero g.set(...,0)).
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

const MAGE_ID = 'c6_rc_cloak_starweave_mage';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['silk', 'emissive_rune', 'forged_metal', 'brass']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const STARWEAVE_CLOTH = Object.freeze([
  Object.freeze({
    id: 'starweave_mage_constellation_cape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.15]),
    widthM: 0.54,
    heightM: 0.96,
    pinnedEdge: 'top',
    gridSize: Object.freeze([9, 12]),
    thicknessM: 0.008,
    minClearanceM: 0.042,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.60,
    damping: 0.19,
    windDrag: 0.48,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: MAGE_ID,
  entryId: MAGE_ID,
  label: 'Starweave Astral Mage Cloak',
  labelZh: '星织秘法长披风',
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
  clothParts: STARWEAVE_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function starweaveColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const midnight = normalizeHexNumber(s.primary, 0x171d3d);
  const nebula = normalizeHexNumber(s.secondary, 0x3b2c6e);
  const starGlow = normalizeHexNumber(s.accent, 0xa8e8ff);
  const silver = normalizeHexNumber(s.metal, 0xd8e0ea);
  const goldStar = 0xf2ca62;
  return {
    primary: hexNumberToString(midnight),
    secondary: hexNumberToString(nebula),
    accent: hexNumberToString(starGlow),
    metal: hexNumberToString(silver),
    leather: hexNumberToString(scaleLinearHex(midnight, 0.55)),
    c: { midnight, midnightDk: scaleLinearHex(midnight, 0.54), nebula, starGlow, silver, goldStar },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = starweaveColors(o);

  const g = new VoxelCraftGrid(68, 70, 48, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cMid = makeScaledPaint('silk', pal.c.midnight, VOX, { blendBase: 0.44 });
  const cMidDk = makeScaledPaint('silk', pal.c.midnightDk, VOX, { blendBase: 0.50 });
  const cNeb = makeScaledPaint('silk', pal.c.nebula, VOX, { blendBase: 0.40 });
  const cStar = makeScaledPaint('glaze', pal.c.starGlow, VOX, { blendBase: 0.18 });
  const cSilv = makeScaledPaint('metal', pal.c.silver, VOX, { blendBase: 0.24 });
  const cGold = makeScaledPaint('metal', pal.c.goldStar, VOX, { blendBase: 0.20 });

  const cx = 34;
  const cz = 26;
  const starNodes = [
    [0, 38], [-9, 32], [8, 30], [-14, 21], [4, 22], [13, 17], [-6, 13], [7, 10],
  ];

  // Tall dramatic crescent-pointed wizard collar framing back of head (y=49..65)
  for (let y = 49; y <= 65; y += 1) {
    const f = (y - 49) / 16;
    const rx = 14.0 + (f ** 1.15) * 9.5;
    const rz = 12.5 + (f ** 1.1) * 5.0;
    const wall = 2.4;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 2) continue; // Tall open-front sorcerous collar behind head
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        // Pointed crescent horns at left/right collar tips
        const crownCeiling = 61 + Math.round(Math.min(4, Math.abs(dx) * 0.22));
        if (y > crownCeiling) continue;
        const isRim = y >= crownCeiling - 1 || Math.abs(dz - 2) <= 1.2;
        g.set(x, y, z, isRim ? cGold(x, y, z) : (dz < -8 ? cNeb(x, y, z) : cMid(x, y, z)), isRim ? 4 : 1);
      }
    }
  }

  // Sweeping starweave dorsal cape (y=4..50) with glowing constellation stars
  for (let y = 4; y <= 50; y += 1) {
    const f = (50 - y) / 46;
    const halfW = 16.0 + f * 13.5;
    const zBack = cz - 12.0 - f * 6.0;
    for (let dx = -Math.ceil(halfW); dx <= Math.ceil(halfW); dx += 1) {
      const nx = dx / halfW;
      const pz0 = zBack + (nx * nx) * 9.0 + Math.sin(nx * Math.PI * 4) * (1.2 * f);
      // Pointed swallowtail center tip at bottom hem
      const hemFloor = 4 + Math.round(Math.abs(nx) * 4.0);
      if (y < hemFloor) continue;

      const isStar = starNodes.some(([sx, sy]) => Math.abs(dx - sx) + Math.abs(y - sy) <= 1);
      const isBorder = y <= hemFloor + 1 || Math.abs(Math.abs(dx) - halfW) <= 1.8;
      for (let t = 0; t <= 2; t += 1) {
        const px = Math.round(cx + dx);
        const pz = Math.round(pz0 + t);
        if (px < 2 || px >= 66 || pz < 2 || pz >= 46) continue;
        if (isStar && t === 0) {
          g.set(px, y, pz, cStar(px, y, pz), 2);
        } else if (isBorder) {
          g.set(px, y, pz, cSilv(px, y, pz), 3);
        } else {
          g.set(px, y, pz, t === 2 ? cNeb(px, y, pz) : (y % 7 === 0 ? cMidDk(px, y, pz) : cMid(px, y, pz)), 1);
        }
      }
    }
  }

  // Forward-draping shoulder mantles + silver crescent-moon throat clasp
  for (const side of [-1, 1]) {
    for (let z = cz - 8; z <= cz + 12; z += 1) {
      const f = (z - (cz - 8)) / 20;
      const sy = Math.round(49 - f * 5.0);
      for (let dx = 9; dx <= 15; dx += 1) {
        g.set(cx + side * dx, sy, z, cMid(cx + side * dx, sy, z), 1);
        g.set(cx + side * dx, sy - 1, z, cNeb(cx + side * dx, sy - 1, z), 1);
      }
    }
  }
  for (let dx = -10; dx <= 10; dx += 1) {
    const isCrescent = Math.abs(dx) <= 3;
    g.set(cx + dx, 44, cz + 12, isCrescent ? cStar(cx + dx, 44, cz + 12) : cSilv(cx + dx, 44, cz + 12), isCrescent ? 2 : 3);
    g.set(cx + dx, 43, cz + 12, cSilv(cx + dx, 43, cz + 12), 3);
  }

  const handle = buildCraftAssetHandle(MAGE_ID, g, {
    lodLevel: lod,
    id: MAGE_ID,
    entryId: MAGE_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: STARWEAVE_CLOTH,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: g,
    clothParts: STARWEAVE_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
