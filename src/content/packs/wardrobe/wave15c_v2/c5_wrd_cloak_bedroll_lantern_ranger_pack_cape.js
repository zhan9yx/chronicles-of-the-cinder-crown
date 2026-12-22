/**
 * @file src/content/packs/wardrobe/wave15c_v2/c5_wrd_cloak_bedroll_lantern_ranger_pack_cape.js
 * Wave-15C V2 Handcrafted Cloak (G-OPT13, L4): Bedroll Lantern Ranger Pack Cape.
 * Moss-green ranger field cloak paired with a diagonally lashed canvas bedroll and a glowing
 * amber brass storm lantern suspended from a right-shoulder iron hook + 16-field XPBD cape.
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

const RANGER_PACK_ID = 'c5_wrd_cloak_bedroll_lantern_ranger_pack_cape';
const VOX = 0.01;
const GAP = 0.064;
const MATS = Object.freeze(['fabric', 'leather', 'brass', 'emissive_rune', 'iron']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

const RANGER_CLOTH = Object.freeze([
  Object.freeze({
    id: 'ranger_pack_cape_drape',
    socketId: 'cape.root',
    anchorBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
    anchorOffset: Object.freeze([0, -0.02, -0.17]),
    widthM: 0.48,
    heightM: 0.84,
    pinnedEdge: 'top',
    gridSize: Object.freeze([8, 11]),
    thicknessM: 0.011,
    minClearanceM: 0.044,
    maxBackwardPenetrationM: 0,
    collisionCapsules: Object.freeze(['head', 'neck', 'chest', 'spine', 'pelvis']),
    stiffness: 0.72,
    damping: 0.24,
    windDrag: 0.36,
    materialId: 'fabric',
  }),
]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: RANGER_PACK_ID,
  entryId: RANGER_PACK_ID,
  label: 'Bedroll Lantern Ranger Pack Cape',
  labelZh: '捆扎睡袋风灯游侠行囊披风',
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
  materialId: 'fabric',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck_window', 'front_open']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: RANGER_CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/c5AdventurerGarments.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function rangerPackColors(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const moss = normalizeHexNumber(s.primary, 0x2f4f38);
  const canvas = normalizeHexNumber(s.secondary, 0xb8a37c);
  const glow = normalizeHexNumber(s.accent, 0xffbe42);
  const brass = normalizeHexNumber(s.metal, 0xc99642);
  const leather = normalizeHexNumber(s.leather, 0x5c3c24);
  return {
    primary: hexNumberToString(moss),
    secondary: hexNumberToString(canvas),
    accent: hexNumberToString(glow),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(leather),
    c: { moss, mossDk: scaleLinearHex(moss, 0.58), canvas, glow, brass, leather, iron: 0x525860 },
  };
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = rangerPackColors(o);

  const g = new VoxelCraftGrid(68, 60, 52, { voxelSizeMeters: VOX, materialKeys: MATS });
  const cMoss = makeScaledPaint('silk', pal.c.moss, VOX, { blendBase: 0.44 });
  const cMossDk = makeScaledPaint('silk', pal.c.mossDk, VOX, { blendBase: 0.48 });
  const cCanv = makeScaledPaint('silk', pal.c.canvas, VOX, { blendBase: 0.40 });
  const cGlow = makeScaledPaint('glaze', pal.c.glow, VOX, { blendBase: 0.18 });
  const cBrass = makeScaledPaint('metal', pal.c.brass, VOX, { blendBase: 0.24 });
  const cHide = makeScaledPaint('timber', pal.c.leather, VOX, { blendBase: 0.44 });
  const cIron = makeScaledPaint('metal', pal.c.iron, VOX, { blendBase: 0.30 });

  const cx = 32;
  const cz = 28;
  const setV = (x, y, z, col, m) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix >= 2 && ix < 66 && iy >= 2 && iy < 58 && iz >= 2 && iz < 50) g.set(ix, iy, iz, col, m);
  };

  for (let y = 8; y <= 48; y += 1) {
    const f = (48 - y) / 40;
    const xMin = -17 - f * 8.0;
    const xMax = 15 + f * 4.5;
    const zBack = cz - 11.5 - f * 5.0;
    for (let dx = Math.floor(xMin); dx <= Math.ceil(xMax); dx += 1) {
      const nx = dx / 20;
      const pz0 = zBack + (nx * nx) * 6.5;
      const isTrim = y <= 10;
      for (let t = 0; t <= 2; t += 1) {
        setV(cx + dx, y, pz0 + t, isTrim ? cHide(cx + dx, y, pz0 + t) : (t === 0 ? cMoss(cx + dx, y, pz0 + t) : cMossDk(cx + dx, y, pz0 + t)), isTrim ? 2 : 1);
      }
    }
  }

  for (let a = 0; a < 108; a += 1) {
    const ang = (a / 108) * Math.PI * 2;
    if (Math.sin(ang) > 0.72 && Math.abs(Math.cos(ang)) < 0.35) continue;
    for (let y = 43; y <= 50; y += 1) {
      const rx = 15.5 + (50 - y) * 0.45;
      const rz = 13.0 + (50 - y) * 0.35;
      for (let r = 0; r <= 2; r += 1) {
        const px = cx + Math.cos(ang) * (rx - r);
        const pz = cz + Math.sin(ang) * (rz - r);
        setV(px, y, pz, y >= 49 ? cHide(px, y, pz) : cMoss(px, y, pz), y >= 49 ? 2 : 1);
      }
    }
  }
  for (let dx = -6; dx <= 6; dx += 1) {
    setV(cx + dx, 45, cz + 13, Math.abs(dx) <= 1 ? cBrass(cx + dx, 45, cz + 13) : cHide(cx + dx, 45, cz + 13), Math.abs(dx) <= 1 ? 3 : 2);
    setV(cx + dx, 44, cz + 13, cHide(cx + dx, 44, cz + 13), 2);
  }

  for (let s = -16; s <= 16; s += 1) {
    const bx = cx + s * 0.85;
    const by = 34 - s * 0.55;
    const fRoll = (48 - by) / 40;
    const nxRoll = (bx - cx) / 20;
    const capeBackAtRoll = cz - 11.5 - fRoll * 5.0 + nxRoll * nxRoll * 6.5;
    const bz = capeBackAtRoll - 5.2;
    const isStrap = Math.abs(s + 7) <= 1 || Math.abs(s - 7) <= 1;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let dz = -5; dz <= 5; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > 4.6) continue;
        // Never allow bedroll canvas to poke through into the dark-moss inner cape lining
        if (dz > 3 && bz + dz > capeBackAtRoll + 0.5) continue;
        const col = isStrap && d > 3.4 ? cHide(bx, by + dy, bz + dz) : cCanv(bx, by + dy, bz + dz);
        setV(bx, by + dy, bz + dz, col, isStrap && d > 3.4 ? 2 : 1);
      }
    }
    // Anchor leather mounting straps cleanly onto back surface of the cloak
    if (isStrap) {
      for (let tz = 0; tz <= 3; tz += 1) {
        setV(bx, by, capeBackAtRoll - tz, cHide(bx, by, capeBackAtRoll - tz), 2);
      }
    }
  }

  // Welded iron lantern bracket rooted deep into right cape shoulder (x=cx+10..cx+26)
  for (let i = 0; i <= 24; i += 1) {
    const f = i / 24;
    const hx = cx + 10 + f * 16;
    const hy = 46 + Math.sin(f * Math.PI) * 9.0;
    const hz = cz - 9 - f * 7;
    for (let dy = 0; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 0; dz += 1) {
        setV(hx, hy + dy, hz + dz, cIron(hx, hy + dy, hz + dz), 5);
      }
    }
  }
  const lanX = cx + 26;
  const lanZ = cz - 16;
  for (let y = 34; y <= 47; y += 1) {
    if (y >= 44) {
      setV(lanX, y, lanZ, y === 44 ? cBrass(lanX, y, lanZ) : cIron(lanX, y, lanZ), y === 44 ? 3 : 5);
      if (y === 44) {
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            if (Math.hypot(dx, dz) <= 2.5) setV(lanX + dx, y, lanZ + dz, cBrass(lanX + dx, y, lanZ + dz), 3);
          }
        }
      }
    } else if (y >= 36) {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          if (Math.hypot(dx, dz) > 3.1) continue;
          const isBar = Math.abs(dx) >= 2 && Math.abs(dz) >= 2;
          setV(lanX + dx, y, lanZ + dz, isBar ? cBrass(lanX + dx, y, lanZ + dz) : cGlow(lanX + dx, y, lanZ + dz), isBar ? 3 : 4);
        }
      }
    } else {
      for (let dx = -3; dx <= 3; dx += 1) {
        for (let dz = -3; dz <= 3; dz += 1) {
          if (Math.hypot(dx, dz) <= 3.1) setV(lanX + dx, y, lanZ + dz, cBrass(lanX + dx, y, lanZ + dz), 3);
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(RANGER_PACK_ID, g, {
    lodLevel: lod,
    id: RANGER_PACK_ID,
    entryId: RANGER_PACK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    clothParts: RANGER_CLOTH,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  });

  return {
    ...handle,
    grid: g,
    clothParts: RANGER_CLOTH,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VOX },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
