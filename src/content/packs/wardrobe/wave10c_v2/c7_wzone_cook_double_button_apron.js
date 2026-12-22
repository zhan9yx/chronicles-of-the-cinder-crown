/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_cook_double_button_apron.js
 * Wave-10C V2 Handcrafted Waist Ornament (G-OPT13, L3): Cook Double-Button Waist Apron.
 * Wide striped tavern cook waist apron radially clear of waist cage, brass double buttons + 16-field XPBD apron panel.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CDA_ID = 'c7_wzone_cook_double_button_apron';
const VS = 0.01;
const OFF = 0.042;
const MATS = Object.freeze(['fabric', 'brass', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const APRON_CLOTH = Object.freeze([
  Object.freeze({
    id: 'cook_double_button_apron_panel',
    socketId: 'pelvis',
    anchorBones: Object.freeze(['pelvis']),
    anchorOffset: Object.freeze([0, -0.02, 0.16]),
    widthM: 0.36,
    heightM: 0.48,
    pinnedEdge: 'top',
    gridSize: Object.freeze([7, 9]),
    thicknessM: 0.006,
    minClearanceM: 0.036,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['pelvis', 'thigh.L', 'thigh.R']),
    stiffness: 0.78,
    damping: 0.24,
    windDrag: 0.28,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CDA_ID,
  entryId: CDA_ID,
  label: 'Cook Double-Button Apron',
  labelZh: '厨师双排扣腰裙',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze([]),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: APRON_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function cookApronColors(o) {
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const linen = normalizeHexNumber(s.primary, 0xe8e2d5);
  const stripe = normalizeHexNumber(s.secondary, 0x3b5870);
  const brass = normalizeHexNumber(s.metal, 0xd4a442);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(stripe),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(0x543823),
    c: { linen, stripe, brass },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = cookApronColors(o);
  const g = new VoxelCraftGrid(44, 52, 38, { voxelSizeMeters: VS, materialKeys: MATS });
  const cLinen = makeScaledPaint('silk', pal.c.linen, VS, { blendBase: 0.38 });
  const cStripe = makeScaledPaint('silk', pal.c.stripe, VS, { blendBase: 0.42 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VS, { blendBase: 0.24 });
  const cIvory = makeScaledPaint('glaze', 0xf6f0de, VS, { blendBase: 0.25 });

  const cx = 22;
  const cz = 18;
  // Radially expanded waistband hoop (y=31..38) clear of pelvis cage with crisp folded waist sash
  for (let y = 31; y <= 38; y += 1) {
    for (let z = 3; z <= 35; z += 1) {
      for (let x = 2; x <= 42; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 18.6) ** 2 + (dz / 14.2) ** 2 > 1.0) continue;
        if ((dx / 16.0) ** 2 + (dz / 11.8) ** 2 < 1.0) continue;
        const isTrim = y === 31 || y === 38;
        g.set(x, y, z, isTrim ? cStripe(x, y, z) : cLinen(x, y, z), 1);
      }
    }
  }
  // Folded chef bib collar rising above the front waistband (y=38..49), gently curved forward clear of torso
  for (let y = 38; y <= 49; y += 1) {
    const f = (y - 38) / 11;
    const hw = 10.6 - f * 2.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
      const dx = x - cx;
      const zSurf = Math.round(cz + 13.7 - (dx * dx) / 36 + f * 0.6);
      const isFoldedTop = y >= 47;
      const isEdge = Math.abs(Math.abs(dx) - hw) < 1.2;
      for (let k = 0; k < 2; k += 1) {
        const z = zSurf + k;
        const col = isFoldedTop ? cStripe(x, y, z) : isEdge ? cStripe(x, y, z) : cLinen(x, y, z);
        g.set(x, y, z, col, 1);
      }
      // Rolled collar overhang flap on very top (y=46..48, protruding +1 in front)
      if (y >= 46 && y <= 48 && Math.abs(dx) <= hw - 0.5) {
        g.set(x, y, zSurf + 2, y === 46 ? cStripe(x, y, zSurf + 2) : cIvory(x, y, zSurf + 2), 1);
      }
    }
  }
  // Sculpted double-row ivory & brass buttons solidly welded onto front bib and waist (3 rows x 2 columns)
  for (const by of [34, 40, 44]) {
    const fBtn = by > 38 ? (by - 38) / 11 : 0;
    for (const bxOff of [-3.5, 3.5]) {
      const bx = Math.round(cx + bxOff);
      const dx = bx - cx;
      const zFace = by > 38
        ? Math.round(cz + 13.7 - (dx * dx) / 36 + fBtn * 0.6) + 1
        : Math.round(cz + 14.2 * Math.sqrt(Math.max(0, 1 - (dx / 18.6) ** 2)));
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dxx = -1; dxx <= 1; dxx += 1) {
          if (Math.abs(dy) + Math.abs(dxx) > 1) continue;
          const isCenter = dy === 0 && dxx === 0;
          g.set(bx + dxx, by + dy, zFace, isCenter ? cBrass(bx, by, zFace) : cIvory(bx + dxx, by + dy, zFace), isCenter ? 2 : 1);
          g.set(bx + dxx, by + dy, zFace + 1, isCenter ? cBrass(bx, by, zFace + 1) : cIvory(bx + dxx, by + dy, zFace + 1), isCenter ? 2 : 1);
        }
      }
      // Outer protruding brass stud welded to button center
      g.set(bx, by, zFace + 2, cBrass(bx, by, zFace + 2), 2);
    }
  }
  // Pleated flared striped front apron skirt (y=4..32) with twin rounded patch pockets
  for (let y = 4; y <= 32; y += 1) {
    const f = (32 - y) / 28;
    const hw = 14.2 + f * 3.2;
    for (let x = Math.floor(cx - hw); x <= Math.ceil(cx + hw); x += 1) {
      const dx = x - cx;
      const pleat = Math.round(Math.sin(dx * 0.65) * 0.55 * f);
      const zSurf = Math.round(cz + 13.6 - (dx * dx) / 38 + pleat);
      const isStripe = Math.abs(dx) % 5 === 0 || y <= 6;
      const isScallop = y === 4 && Math.abs(dx) % 3 === 0;
      if (isScallop) continue;
      for (let k = 0; k < 2; k += 1) {
        g.set(x, y, zSurf + k, isStripe ? cStripe(x, y, zSurf + k) : cLinen(x, y, zSurf + k), 1);
      }
    }
  }
  // Twin curved front cook pockets (y=16..26) with navy top welting
  for (const sgn of [-1, 1]) {
    for (let y = 16; y <= 26; y += 1) {
      const wOff = y === 16 ? 1 : 0;
      for (let dxAbs = 3 + wOff; dxAbs <= 9 - wOff; dxAbs += 1) {
        const dx = sgn * dxAbs;
        const x = cx + dx;
        const f = (32 - y) / 28;
        const zSurf = Math.round(cz + 13.6 - (dx * dx) / 38 + Math.round(Math.sin(dx * 0.65) * 0.55 * f)) + 2;
        g.set(x, y, zSurf, y === 26 ? cStripe(x, y, zSurf) : cLinen(x, y, zSurf), 1);
      }
    }
  }
  // Folded side dish-towel draped cleanly over right waistband hip (+X)
  for (let y = 20; y <= 37; y += 1) {
    const sway = (37 - y) * 0.08;
    for (let z = 17; z <= 22; z += 1) {
      const tx = Math.round(cx + 18.2 + sway - Math.abs(z - 19.5) * 0.35);
      if (tx >= 43) continue;
      const isEdge = y <= 22 || z === 17 || z === 22;
      g.set(tx, y, z, isEdge ? cStripe(tx, y, z) : cIvory(tx, y, z), 1);
      if (y >= 34 && tx - 1 >= 36) g.set(tx - 1, y, z, cStripe(tx - 1, y, z), 1);
    }
  }

  const handle = buildCraftAssetHandle(CDA_ID, g, {
    lodLevel: lod,
    id: CDA_ID,
    entryId: CDA_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: APRON_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
