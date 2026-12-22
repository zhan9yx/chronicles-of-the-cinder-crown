/**
 * @file src/content/packs/wardrobe/wave15b_v2/c6_mhg_arm_redscale_cuirass.js
 * Wave-15B V2 Handcrafted Upper Armor (G-OPT1, L3): Redscale Cuirass.
 * Monster-forged overlapping crimson wyvern-scale breastplate with forged iron ridge pauldrons and leather flank harness.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CUIRASS_ID = 'c6_mhg_arm_redscale_cuirass';
const STEP = 0.01;
const SHELL_OFF = 0.036;
const MATS = Object.freeze(['scale', 'forged_metal', 'leather', 'bone']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CUIRASS_ID,
  entryId: CUIRASS_ID,
  label: 'Redscale Cuirass',
  labelZh: '赤鳞胸甲',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: SHELL_OFF,
  clearanceM: SHELL_OFF,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: STEP,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'waist']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/weapons_tools/mh_monster_forged_gear/armorSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const dp = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const scaleRed = normalizeHexNumber(dp.primary, 0x9b2421);
  const scaleBright = normalizeHexNumber(dp.secondary, 0xc7422c);
  const iron = normalizeHexNumber(dp.metal, 0x3b3f47);
  const hide = normalizeHexNumber(dp.leather, 0x4a2f22);
  const horn = normalizeHexNumber(dp.accent, 0xd8c7a3);

  const pal = {
    primary: hexNumberToString(scaleRed),
    secondary: hexNumberToString(scaleBright),
    accent: hexNumberToString(horn),
    metal: hexNumberToString(iron),
    leather: hexNumberToString(hide),
  };

  const g = new VoxelCraftGrid(58, 52, 38, { voxelSizeMeters: STEP, materialKeys: MATS });
  const cRed = makeScaledPaint('glaze', scaleRed, STEP, { blendBase: 0.4 });
  const cRedD = makeScaledPaint('glaze', scaleLinearHex(scaleRed, 0.62), STEP, { blendBase: 0.44 });
  const cFlame = makeScaledPaint('glaze', scaleBright, STEP, { blendBase: 0.34 });
  const cIron = makeScaledPaint('metal', iron, STEP, { blendBase: 0.28 });
  const cHide = makeScaledPaint('timber', hide, STEP, { blendBase: 0.42 });
  const cHorn = makeScaledPaint('timber', horn, STEP, { blendBase: 0.3 });

  const cx = 29;
  const cz = 19;

  // Sculpted armored cuirass torso with overlapping wyvern scale ridges and central keel
  for (let y = 8; y <= 44; y += 1) {
    const frac = (y - 8) / 36;
    const isFauld = y <= 14;
    const isChest = y >= 24 && y <= 40;
    const rx = isFauld ? 18.2 + (14 - y) * 0.25 : 17.5 + Math.sin(frac * Math.PI * 0.85) * 3.8;
    const rz = isFauld ? 13.6 + (14 - y) * 0.15 : 13.4 + (isChest ? 2.4 : 0.8);
    const wall = 2.8;

    for (let z = 2; z <= 35; z += 1) {
      for (let x = 2; x <= 55; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        // Raised central breastbone keel
        const keelBoost = (dz > 6 && isChest) ? Math.max(0, 1.8 - Math.abs(dx) * 0.35) : 0;
        const scaleTier = ((y >> 2) + (Math.floor(Math.atan2(dz, dx) * 5))) & 1;
        const scaleBump = (isChest && scaleTier === 0) ? 0.55 : 0;
        const rxe = rx + scaleBump;
        const rze = rz + keelBoost + scaleBump;

        const outE = (dx / rxe) ** 2 + (dz / rze) ** 2;
        const inE = (dx / (rx - wall)) ** 2 + (dz / (rz - wall)) ** 2;
        if (outE > 1.0 || inE < 1.0) continue;

        // Cut clean armholes on high flanks
        if (y >= 30 && y <= 42 && Math.abs(dx) > rx - 3.0 && Math.abs(dz) < 6.5) continue;
        // Cut deep V-neck gorget opening in front
        if (y >= 41 && dz > 5 && Math.abs(dx) < 6.5) continue;

        const isFlankStrap = Math.abs(dz) < 4.5 && (y === 18 || y === 24);
        const isIronRim = y === 8 || y === 44 || (isChest && Math.abs(dx) <= 1.2 && dz > 8);
        let col = scaleTier ? cRed(x, y, z) : cRedD(x, y, z);
        let mat = 1;
        if (isIronRim) {
          col = cIron(x, y, z);
          mat = 2;
        } else if (isFlankStrap) {
          col = cHide(x, y, z);
          mat = 3;
        } else if (isChest && dz > 6 && (y % 4 === 0)) {
          col = cFlame(x, y, z);
          mat = 1;
        }
        g.set(x, y, z, col, mat);
      }
    }
  }

  // Heavy layered wyvern-scale shoulder pauldrons with bone horn crests (connected solidly to yoke)
  for (const sgn of [-1, 1]) {
    for (let layer = 0; layer < 3; layer += 1) {
      const py0 = 43 - layer * 3.5;
      const px0 = cx + sgn * (19.5 + layer * 2.4);
      const rad = 6.2 + layer * 0.5;
      for (let dz = -7; dz <= 7; dz += 1) {
        for (let dy = -3; dy <= 4; dy += 1) {
          for (let dx = -5; dx <= 5; dx += 1) {
            const dist = Math.hypot(dx * 0.9, dy * 1.1, dz * 0.85);
            if (dist > rad || dist < rad - 2.3) continue;
            if (dy < -1) continue;
            const ix = Math.round(px0 + dx);
            const iy = Math.round(py0 + dy);
            const iz = Math.round(cz + dz);
            if (ix >= 2 && ix < 56 && iy >= 2 && iy < 50 && iz >= 2 && iz < 36) {
              const isEdge = dy === 0 || Math.abs(dz) >= 6;
              g.set(ix, iy, iz, isEdge ? cIron(ix, iy, iz) : (layer === 0 ? cFlame(ix, iy, iz) : cRed(ix, iy, iz)), isEdge ? 2 : 1);
            }
          }
        }
      }
    }
    // Swept bone horn spike atop each pauldron
    for (let t = 0; t <= 8; t += 1) {
      const f = t / 8;
      const hx = Math.round(cx + sgn * (20.5 + f * 5.2));
      const hy = Math.round(45.5 + f * 4.5);
      const hz = Math.round(cz - f * 2.5);
      const hr = f > 0.6 ? 0 : 1;
      for (let ox = -hr; ox <= hr; ox += 1) {
        for (let oy = -hr; oy <= hr; oy += 1) {
          if (hx + ox >= 2 && hx + ox < 56 && hy + oy >= 2 && hy + oy < 50) {
            g.set(hx + ox, hy + oy, hz, cHorn(hx + ox, hy + oy, hz), 4);
          }
        }
      }
    }
  }

  const handle = buildCraftAssetHandle(CUIRASS_ID, g, {
    lodLevel: lod,
    id: CUIRASS_ID,
    entryId: CUIRASS_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: SHELL_OFF,
    clearanceM: SHELL_OFF,
    optTier: 'G-OPT1',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: STEP },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
