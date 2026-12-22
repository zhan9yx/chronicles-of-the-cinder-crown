/**
 * @file src/content/packs/wardrobe/wave15c_v2/c7_apex_gear_coralback_seaturtle.js
 * Wave-15C V2 Handcrafted Upper Outfit (G-OPT1, L3): Coralback Seaturtle Shell Cuirass.
 * Apex sea-turtle carapace cuirass with hexagonal jade-chitin plastron & domed dorsal shell,
 * living branching reef-coral shoulder growths, pearl rivets, and sturdy strapped pauldrons.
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

const CORAL_ID = 'c7_apex_gear_coralback_seaturtle';
const VS = 0.01;
const GAP = 0.032;
const MATS = Object.freeze(['scale', 'bone', 'leather', 'glaze']);
const SAFE = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CORAL_ID,
  entryId: CORAL_ID,
  label: 'Coralback Seaturtle Shell Cuirass',
  labelZh: '珊甲护胸铠',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'scale',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze([
    'pelvis', 'spine', 'chest',
    'shoulder.L', 'shoulder.R', 'upperArm.L', 'upperArm.R',
  ]),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R']),
  preserveMask: SAFE,
  declaredOpenings: Object.freeze(['neck', 'armhole.L', 'armhole.R', 'hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/monsters/mh_apex_monsters_and_gear/apexGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function reefPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const jadeShell = normalizeHexNumber(s.primary, 0x265e54);
  const plastron = normalizeHexNumber(s.secondary, 0xcab88c);
  const coral = normalizeHexNumber(s.accent, 0xe05845);
  const pearl = normalizeHexNumber(s.metal, 0xeef3f0);
  const kelpHide = normalizeHexNumber(s.leather, 0x3b4032);
  return {
    primary: hexNumberToString(jadeShell),
    secondary: hexNumberToString(plastron),
    accent: hexNumberToString(coral),
    metal: hexNumberToString(pearl),
    leather: hexNumberToString(kelpHide),
    v: { jadeShell, jadeDk: scaleLinearHex(jadeShell, 0.56), plastron, coral, coralHi: scaleLinearHex(coral, 1.24), pearl, kelpHide },
  };
}

function sculptCoralBranch(g, start, stepVec, len, rad, cCoral, cHi) {
  for (let i = 0; i <= len; i += 1) {
    const t = i / len;
    const r = Math.max(0.8, rad * (1 - t * 0.55));
    const px = start.x + stepVec.x * i;
    const py = start.y + stepVec.y * i;
    const pz = start.z + stepVec.z * i;
    const rc = Math.ceil(r);
    for (let dx = -rc; dx <= rc; dx += 1) {
      for (let dy = -rc; dy <= rc; dy += 1) {
        for (let dz = -rc; dz <= rc; dz += 1) {
          if (Math.hypot(dx, dy, dz) > r) continue;
          const gx = Math.round(px + dx);
          const gy = Math.round(py + dy);
          const gz = Math.round(pz + dz);
          if (gx < 2 || gx >= 78 || gy < 2 || gy >= 64 || gz < 2 || gz >= 52) continue;
          g.set(gx, gy, gz, t > 0.65 ? cHi(gx, gy, gz) : cCoral(gx, gy, gz), 4);
        }
      }
    }
  }
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const pal = reefPalette(o);

  const g = new VoxelCraftGrid(80, 66, 54, { voxelSizeMeters: VS, materialKeys: MATS });
  const cJade = makeScaledPaint('scale', pal.v.jadeShell, VS, { blendBase: 0.40 });
  const cJadeDk = makeScaledPaint('scale', pal.v.jadeDk, VS, { blendBase: 0.48 });
  const cPlas = makeScaledPaint('ashlar', pal.v.plastron, VS, { blendBase: 0.36 });
  const cCoral = makeScaledPaint('glaze', pal.v.coral, VS, { blendBase: 0.28 });
  const cCoralHi = makeScaledPaint('glaze', pal.v.coralHi, VS, { blendBase: 0.22 });
  const cPearl = makeScaledPaint('glaze', pal.v.pearl, VS, { blendBase: 0.20 });
  const cHide = makeScaledPaint('timber', pal.v.kelpHide, VS, { blendBase: 0.44 });

  const cx = 40;
  const cz = 28;

  // Sculpted sea-turtle shell cuirass (y=8..54, contoured neckline/waist + domed dorsal carapace)
  for (let y = 8; y <= 54; y += 1) {
    const f = (y - 8) / 46;
    const domeBulge = Math.sin(f * Math.PI);
    // Slight anatomical taper at waist and shoulders instead of a straight barrel
    const waistPinch = y < 28 ? Math.sin(((28 - y) / 20) * Math.PI) * -1.4 : 0;
    const shoulderNarrow = y > 47 ? (y - 47) * 0.65 : 0;
    const rx = 18.8 + domeBulge * 3.8 + waistPinch - shoulderNarrow;
    // Pronounced domed carapace bulge on back (-Z)
    const rzFront = 14.8 + domeBulge * 1.4 - shoulderNarrow * 0.45;
    const rzBack = 16.5 + domeBulge * 6.8 - shoulderNarrow * 0.45;
    const wall = 3.0;

    for (let z = Math.floor(cz - rzBack - 1); z <= Math.ceil(cz + rzFront + 1); z += 1) {
      for (let x = Math.floor(cx - rx - 1); x <= Math.ceil(cx + rx + 1); x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const rzUse = dz < 0 ? rzBack : rzFront;
        const qo = (dx / rx) ** 2 + (dz / rzUse) ** 2;
        const qi = (dx / Math.max(4, rx - wall)) ** 2 + (dz / Math.max(4, rzUse - wall)) ** 2;
        if (qo > 1.0 || qi < 1.0) continue;

        // Contoured U-neckline dip in front (+Z) & slight collar rise in back (-Z)
        if (y >= 49 && dz > 3 && Math.abs(dx) < (y - 48) * 1.45) continue;
        // Subtle arch cut at bottom hem flanks for leg mobility
        if (y <= 11 && Math.abs(dx) > 12 && Math.abs(dz) < 8) continue;

        const isPlastronFront = dz > 5 && Math.abs(dx) < 13 && y >= 14 && y <= 46;
        const isScuteSeam = dz < -3 && ((y % 9 === 0) || (Math.abs(dx) % 8 === 0));
        const isSideStrap = Math.abs(dz) <= 4 && (y === 18 || y === 28 || y === 38);
        const isPearlRivet = isSideStrap && Math.abs(dz) <= 1;

        if (isPearlRivet) {
          g.set(x, y, z, cPearl(x, y, z), 2);
        } else if (isSideStrap) {
          g.set(x, y, z, cHide(x, y, z), 3);
        } else if (isPlastronFront) {
          const seam = (y % 8 === 0) || Math.abs(dx) <= 0.5;
          g.set(x, y, z, seam ? cHide(x, y, z) : cPlas(x, y, z), seam ? 3 : 2);
        } else {
          g.set(x, y, z, isScuteSeam ? cJadeDk(x, y, z) : cJade(x, y, z), 1);
        }
      }
    }
  }

  // Genuine open oval side armhole apertures carved straight through torso flank walls (y=36..49)
  for (const sgn of [-1, 1]) {
    const holeCY = 42.5;
    const holeCZ = cz + 0.5;
    const holeRY = 6.5;
    const holeRZ = 6.8;
    for (let y = 35; y <= 50; y += 1) {
      for (let z = cz - 8; z <= cz + 9; z += 1) {
        const dy = (y - holeCY) / holeRY;
        const dz = (z - holeCZ) / holeRZ;
        const d2 = dy * dy + dz * dz;
        for (let xOff = 12; xOff <= 28; xOff += 1) {
          const gx = cx + sgn * xOff;
          if (!g.inBounds(gx, y, z)) continue;
          if (d2 <= 1.0) {
            g.clear(gx, y, z);
          } else if (d2 <= 1.32 && xOff >= 15 && xOff <= 24 && g.get(gx, y, z) !== 0) {
            g.set(gx, y, z, cHide(gx, y, z), 3);
          }
        }
      }
    }
  }

  // Sculpted curved chitinous turtle-scute shoulder pauldrons arching cleanly over the open armholes
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 10; i += 1) {
      const f = i / 10;
      const ox = cx + sgn * (15.5 + f * 9.5);
      const archY = 53.0 - Math.sin(f * Math.PI * 0.55) * 4.5 - f * 2.5;
      const zSpan = 9.0 - f * 1.5;
      for (let dz = -Math.ceil(zSpan); dz <= Math.ceil(zSpan); dz += 1) {
        const zCurve = Math.round((dz / Math.max(1, zSpan)) ** 2 * 2.2);
        const py = Math.round(archY - zCurve);
        // Keep pauldron canopy strictly above the lower armhole clearance (py >= 46)
        if (py < 46) continue;
        const isRim = i === 10 || Math.abs(dz) >= Math.ceil(zSpan) - 1;
        const isRidge = Math.abs(dz) <= 1;
        for (let dy = 0; dy <= 1; dy += 1) {
          const gy = py + dy;
          const gx = Math.round(ox);
          const gz = cz + dz;
          if (!g.inBounds(gx, gy, gz)) continue;
          const col = isRim || isRidge ? cPlas(gx, gy, gz) : (i % 3 === 0 ? cJadeDk(gx, gy, gz) : cJade(gx, gy, gz));
          g.set(gx, gy, gz, col, isRim || isRidge ? 2 : 1);
        }
      }
    }
    // Bridge top arch into shoulder strap so pauldron seats solidly above the carved armhole
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let xOff = 14; xOff <= 18; xOff += 1) {
        const gx = cx + sgn * xOff;
        if (g.inBounds(gx, 50, cz + dz)) g.set(gx, 50, cz + dz, cJade(gx, 50, cz + dz), 1);
        if (g.inBounds(gx, 51, cz + dz)) g.set(gx, 51, cz + dz, cPlas(gx, 51, cz + dz), 2);
      }
    }
  }

  // Living branching crimson reef-coral antlers sprouting from dorsal carapace & right shoulder
  sculptCoralBranch(g, { x: cx - 10, y: 46, z: cz - 17 }, { x: -0.45, y: 0.80, z: -0.35 }, 11, 2.3, cCoral, cCoralHi);
  sculptCoralBranch(g, { x: cx - 14, y: 52, z: cz - 19 }, { x: 0.25, y: 0.90, z: -0.15 }, 7, 1.6, cCoral, cCoralHi);
  sculptCoralBranch(g, { x: cx + 12, y: 45, z: cz - 16 }, { x: 0.55, y: 0.78, z: -0.25 }, 12, 2.4, cCoral, cCoralHi);
  sculptCoralBranch(g, { x: cx + 17, y: 51, z: cz - 18 }, { x: -0.20, y: 0.88, z: -0.25 }, 7, 1.5, cCoral, cCoralHi);
  sculptCoralBranch(g, { x: cx + 22, y: 49, z: cz - 2 }, { x: 0.65, y: 0.72, z: -0.10 }, 8, 1.9, cCoral, cCoralHi);

  const handle = buildCraftAssetHandle(CORAL_ID, g, {
    lodLevel: lod,
    id: CORAL_ID,
    entryId: CORAL_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: GAP,
    clearanceM: GAP,
    optTier: 'G-OPT1',
    materialId: 'scale',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });

  return {
    ...handle,
    grid: g,
    clothParts: ASSET_ENTRY.clothParts,
    materialKeys: MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
