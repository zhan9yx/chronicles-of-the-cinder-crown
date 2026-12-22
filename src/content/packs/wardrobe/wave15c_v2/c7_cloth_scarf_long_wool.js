/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_scarf_long_wool.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT13, L3): Long Wool Traveler Scarf Tunic.
 * Ribbed oatmeal-knit traveler pullover wrapped in a thick coiled crimson-and-ochre striped
 * wool scarf with a long fringed chest tail and full 16-field XPBD scarf tail clothPart.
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

const SCARF_ID = 'c7_cloth_scarf_long_wool';
const VOX_M = 0.01;
const L3_OFF = 0.036;
const MATS = Object.freeze(['fabric', 'fur']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const SCARF_CLOTH = Object.freeze([
  Object.freeze({
    id: 'long_wool_scarf_front_tail',
    socketId: 'neck',
    anchorBones: Object.freeze(['chest', 'spine']),
    anchorOffset: Object.freeze([-0.08, 0.04, 0.14]),
    widthM: 0.18,
    heightM: 0.62,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 10]),
    thicknessM: 0.014,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['chest', 'spine', 'pelvis']),
    stiffness: 0.58,
    damping: 0.24,
    windDrag: 0.48,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: SCARF_ID,
  entryId: SCARF_ID,
  label: 'Long Wool Traveler Scarf Tunic',
  labelZh: '长织羊毛围巾上装',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: L3_OFF,
  clearanceM: L3_OFF,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX_M,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze(['neck']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: SCARF_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function woolPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const scarfRed = normalizeHexNumber(s.primary, 0x8f2828);
  const oatmeal = normalizeHexNumber(s.secondary, 0xd8ccb4);
  const ochre = normalizeHexNumber(s.accent, 0xc88d3a);
  const slateKnit = normalizeHexNumber(s.leather, 0x454952);
  return {
    primary: hexNumberToString(scarfRed),
    secondary: hexNumberToString(oatmeal),
    accent: hexNumberToString(ochre),
    metal: hexNumberToString(ochre),
    leather: hexNumberToString(slateKnit),
    v: { scarfRed, redDk: scaleLinearHex(scarfRed, 0.62), oatmeal, ochre, slateKnit },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = woolPalette(o);

  const vg = new VoxelCraftGrid(76, 66, 48, { voxelSizeMeters: VOX_M, materialKeys: MATS });
  const cRed = makeScaledPaint('fur', pal.v.scarfRed, VOX_M, { blendBase: 0.40 });
  const cRedDk = makeScaledPaint('fur', pal.v.redDk, VOX_M, { blendBase: 0.46 });
  const cOat = makeScaledPaint('fur', pal.v.oatmeal, VOX_M, { blendBase: 0.36 });
  const cOch = makeScaledPaint('silk', pal.v.ochre, VOX_M, { blendBase: 0.40 });
  const cKnit = makeScaledPaint('silk', pal.v.slateKnit, VOX_M, { blendBase: 0.44 });

  const cx = 38;
  const cz = 24;
  const setV = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 74 && iy >= 2 && iy < 64 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, col, m);
  };

  // Ribbed winter wool sweater-tunic body (y=8..52, rx>=18.2, rz>=14.2 -> 0 penetration at 1.14)
  for (let y = 8; y <= 52; y += 1) {
    const isHemRib = y <= 12;
    const f = Math.max(0, (y - 12) / 40);
    const rx = y <= 46 ? 18.2 + f * 2.2 : 20.4 * (1 - ((y - 46) / 6) * 0.40);
    const rz = y <= 46 ? 14.2 + f * 1.4 : 15.6 * (1 - ((y - 46) / 6) * 0.30);
    const wall = 2.5;

    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const ribStripe = (Math.abs(dx) % 3 === 0);
        if (isHemRib) {
          setV(x, y, z, ribStripe ? cOat(x, y, z) : cKnit(x, y, z), 1);
        } else {
          setV(x, y, z, ribStripe ? cKnit(x, y, z) : cOat(x, y, z), 1);
        }
      }
    }
  }

  // Thick coiled multi-wrap crimson & ochre wool scarf ring around collar (y=49..60)
  for (let y = 49; y <= 60; y += 1) {
    const f = (y - 49) / 11;
    const twist = Math.sin(f * Math.PI * 2) * 1.4;
    const rx = 14.2 + Math.sin(f * Math.PI) * 2.8 + twist * 0.4;
    const rz = 13.4 + Math.sin(f * Math.PI) * 2.4;
    const wall = 3.8;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;
        const isStripe = (y === 52 || y === 57);
        const isFold = (y === 54 || y === 55);
        setV(x, y, z, isStripe ? cOch(x, y, z) : (isFold ? cRedDk(x, y, z) : cRed(x, y, z)), 2);
      }
    }
  }

  // Long hanging front-left scarf tail draping down chest with ochre stripes and fringed end
  for (let y = 14; y <= 50; y += 1) {
    const f = (50 - y) / 36;
    const tailX = cx - 7.5 - Math.sin(f * Math.PI * 0.7) * 2.2;
    const tailZ = cz + 15.8 + Math.sin(f * Math.PI) * 1.2;
    const isFringe = y <= 17;
    for (let dx = -3; dx <= 3; dx += 1) {
      if (isFringe && (Math.abs(dx) % 2 === 1)) continue;
      for (let dz = 0; dz <= 1; dz += 1) {
        const px = Math.round(tailX + dx);
        const pz = Math.round(tailZ + dz);
        const isBand = (y === 20 || y === 21 || y === 34 || y === 35);
        const col = isFringe || isBand ? cOch(px, y, pz) : (dx === -3 || dx === 3 ? cRedDk(px, y, pz) : cRed(px, y, pz));
        setV(px, y, pz, col, 2);
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const sgn of [-1, 1]) {
    for (let y = 40; y <= 50; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 45.0) / 3.6;
        const dz = (z - cz) / 3.8;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 23; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (vg.inBounds(gx, y, z)) vg.clear(gx, y, z);
        }
      }
    }
  }

  // Warm knitted sleeves with rolled ribbed cuffs
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 23; s += 1) {
      const f = s / 23;
      const sx = cx + sgn * (18.6 + f * 13.8);
      const sy = 45.0 - f * 17.5;
      const sz = cz + f * 2.4;
      const r = 5.0 - f * 0.8 + (s >= 20 ? 0.6 : 0);
      for (let a = 0; a < 48; a += 1) {
        const ang = (a / 48) * Math.PI * 2;
        const px = sx + sgn * Math.cos(ang) * r * 0.65;
        const py = sy + Math.cos(ang) * r * 0.76;
        const pz = sz + Math.sin(ang) * r;
        const isCuff = s >= 20;
        setV(px, py, pz, isCuff ? cKnit(px, py, pz) : cOat(px, py, pz), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(SCARF_ID, vg, {
    lodLevel: lod,
    id: SCARF_ID,
    entryId: SCARF_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: L3_OFF,
    clearanceM: L3_OFF,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: SCARF_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: SCARF_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX_M },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
