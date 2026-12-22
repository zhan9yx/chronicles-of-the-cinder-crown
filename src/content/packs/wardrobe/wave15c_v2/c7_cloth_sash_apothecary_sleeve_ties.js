/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_cloth_sash_apothecary_sleeve_ties.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT13, L3): Apothecary Sash & Sleeve-Tie Tunic.
 * Herbalist linen coat crossed by a leather-and-brass potion-vial sash holding 3 glass
 * elixir vials, crimson ribbon-bound gathered forearms, and a 16-field XPBD waist sash tail.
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

const APOTH_ID = 'c7_cloth_sash_apothecary_sleeve_ties';
const VOX = 0.01;
const GAP = 0.032;
const MATS = Object.freeze(['fabric', 'silk', 'leather', 'glass', 'brass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const APOTH_CLOTH = Object.freeze([
  Object.freeze({
    id: 'apothecary_sash_side_ribbon',
    socketId: 'belt.R',
    anchorBones: Object.freeze(['pelvis', 'spine']),
    anchorOffset: Object.freeze([0.14, -0.02, 0.04]),
    widthM: 0.16,
    heightM: 0.54,
    pinnedEdge: 'top',
    gridSize: Object.freeze([6, 9]),
    thicknessM: 0.008,
    minClearanceM: 0.032,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['pelvis', 'thigh.R']),
    stiffness: 0.60,
    damping: 0.22,
    windDrag: 0.46,
    materialId: 'silk',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: APOTH_ID,
  entryId: APOTH_ID,
  label: 'Apothecary Sash & Sleeve-Tie Tunic',
  labelZh: '药师束袖药囊长衫',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VOX,
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R', 'forearm.L', 'forearm.R',
  ]),
  requiredSockets: Object.freeze(['belt.R']),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R', 'FOREARM_L', 'FOREARM_R']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'cuff.L', 'cuff.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: APOTH_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/route_c_soft_cloth_parts/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function herbalistPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const linen = normalizeHexNumber(s.primary, 0xd8cdb4);
  const sage = normalizeHexNumber(s.secondary, 0x3b6e52);
  const elixir = normalizeHexNumber(s.accent, 0x4ae07a);
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  const leather = normalizeHexNumber(s.leather, 0x5c3c24);
  return {
    primary: hexNumberToString(linen),
    secondary: hexNumberToString(sage),
    accent: hexNumberToString(elixir),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(leather),
    c: { linen, linenSh: scaleLinearHex(linen, 0.78), sage, tieRed: 0xa6322e, elixir, amber: 0xf2a638, brass, leather },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = herbalistPalette(o);

  const vg = new VoxelCraftGrid(78, 62, 48, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cLin = makeScaledPaint('silk', pal.c.linen, VOX, { blendBase: 0.36 });
  const cLinSh = makeScaledPaint('silk', pal.c.linenSh, VOX, { blendBase: 0.42 });
  const cSage = makeScaledPaint('silk', pal.c.sage, VOX, { blendBase: 0.42 });
  const cTie = makeScaledPaint('silk', pal.c.tieRed, VOX, { blendBase: 0.36 });
  const cElix = makeScaledPaint('glaze', pal.c.elixir, VOX, { blendBase: 0.20 });
  const cAmb = makeScaledPaint('glaze', pal.c.amber, VOX, { blendBase: 0.22 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VOX, { blendBase: 0.24 });
  const cHide = makeScaledPaint('timber', pal.c.leather, VOX, { blendBase: 0.44 });

  const cx = 39;
  const cz = 24;
  const put = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 76 && iy >= 2 && iy < 60 && iz >= 2 && iz < 46) vg.set(ix, iy, iz, col, m);
  };

  // Apothecary belted coat (y=7..54, rx>=18.5, rz>=14.3 -> 0 penetration at 1.14)
  for (let y = 7; y <= 54; y += 1) {
    let rx = 18.6;
    let rz = 14.4;
    if (y <= 20) {
      const f = (20 - y) / 13;
      rx = 18.6 + f * 3.0;
      rz = 14.4 + f * 2.2;
    } else if (y <= 47) {
      const f = (y - 20) / 27;
      rx = 18.4 + f * 2.4;
      rz = 14.2 + f * 1.4;
    } else {
      const f = (y - 47) / 7;
      rx = 20.8 * (1 - f * 0.42);
      rz = 15.6 * (1 - f * 0.32);
    }

    const wall = 2.4;
    for (let z = Math.floor(cz - rz - 1); z <= Math.ceil(cz + rz + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const qo = (dx / rx) ** 2 + (dz / rz) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rz - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        const isWaistSash = y >= 21 && y <= 26;
        const onBandolier = Math.abs((y - 36) - dx * 0.72) <= 2.4;
        const isHem = y <= 9;

        if (isWaistSash) {
          const knot = dz > 5 && Math.abs(dx - 8) <= 2.4;
          put(x, y, z, knot ? cTie(x, y, z) : cSage(x, y, z), 2);
        } else if (onBandolier) {
          put(x, y, z, cHide(x, y, z), 3);
        } else if (isHem) {
          put(x, y, z, cSage(x, y, z), 2);
        } else {
          put(x, y, z, dz < 0 ? cLinSh(x, y, z) : cLin(x, y, z), 1);
        }
      }
    }
  }

  // Three glass apothecary elixir vials mounted along the front diagonal leather bandolier (+Z)
  const vials = [
    { vx: cx - 7, vy: 31, col: cElix },
    { vx: cx, vy: 36, col: cAmb },
    { vx: cx + 7, vy: 41, col: cElix },
  ];
  for (const v of vials) {
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dx = -1; dx <= 1; dx += 1) {
        const isCork = dy >= 2;
        const isRing = dy === 0;
        const gz = cz + 16;
        put(v.vx + dx, v.vy + dy, gz, isCork ? cHide(v.vx + dx, v.vy + dy, gz) : (isRing ? cBrass(v.vx + dx, v.vy + dy, gz) : v.col(v.vx + dx, v.vy + dy, gz)), isCork ? 3 : (isRing ? 5 : 4));
        put(v.vx + dx, v.vy + dy, gz - 1, isCork ? cHide(v.vx + dx, v.vy + dy, gz - 1) : v.col(v.vx + dx, v.vy + dy, gz - 1), isCork ? 3 : 4);
      }
    }
  }

  // Carve genuine open armhole apertures through torso flank walls aligned with sleeve bores
  for (const sgn of [-1, 1]) {
    for (let y = 41; y <= 52; y += 1) {
      for (let z = cz - 6; z <= cz + 6; z += 1) {
        const dy = (y - 46.5) / 3.6;
        const dz = (z - cz) / 3.6;
        if (dy * dy + dz * dz > 1.0) continue;
        for (let xOff = 13; xOff <= 23; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (vg.inBounds(gx, y, z)) vg.clear(gx, y, z);
        }
      }
    }
  }

  // Gathered billowy apothecary sleeves cinched tightly at mid-forearm with crimson ribbon ties
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 24; s += 1) {
      const f = s / 24;
      const sx = cx + sgn * (18.6 + f * 14.2);
      const sy = 46.5 - f * 18.0;
      const sz = cz + f * 2.8;
      // Billowy upper forearm pinched sharply at sleeve-tie (s=15..17) then flaring slightly
      const isTie = s >= 15 && s <= 17;
      const r = isTie ? 4.4 : (s < 15 ? 4.6 + Math.sin((s / 15) * Math.PI) * 3.4 : 4.6 + (s - 17) * 0.26);
      for (let a = 0; a < 52; a += 1) {
        const ang = (a / 52) * Math.PI * 2;
        const px = sx + sgn * Math.cos(ang) * r * 0.62;
        const py = sy + Math.cos(ang) * r * 0.78;
        const pz = sz + Math.sin(ang) * r;
        const isCuff = s >= 22;
        put(px, py, pz, isTie ? cTie(px, py, pz) : (isCuff ? cSage(px, py, pz) : cLin(px, py, pz)), isTie || isCuff ? 2 : 1);
      }
    }
    // Trailing ribbon tie bows hanging under each forearm sleeve-tie
    const tx = Math.round(cx + sgn * 27.5);
    const ty = 34;
    for (let dy = 0; dy <= 5; dy += 1) {
      put(tx, ty - dy, cz + 2, cTie(tx, ty - dy, cz + 2), 2);
      put(tx + sgn, ty - dy, cz + 2, cTie(tx + sgn, ty - dy, cz + 2), 2);
    }
  }

  // Twin leather-and-brass apothecary herb satchels strapped to the waist sash
  for (const sgn of [-1, 1]) {
    for (let y = 14; y <= 26; y += 1) {
      for (let x = cx + sgn * 15; sgn > 0 ? x <= cx + 24 : x >= cx - 24; x += sgn) {
        for (let z = cz - 4; z <= cz + 5; z += 1) {
          const isFlap = y >= 20;
          const isClasp = y === 20 && Math.abs(z - cz) <= 1 && Math.abs(x - cx) >= 23;
          put(x, y, z, isClasp ? cBrass(x, y, z) : (isFlap ? cSage(x, y, z) : cHide(x, y, z)), isClasp ? 5 : (isFlap ? 2 : 3));
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(APOTH_ID, vg, {
    lodLevel: lod,
    id: APOTH_ID,
    entryId: APOTH_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: APOTH_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: vg,
    clothParts: APOTH_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
