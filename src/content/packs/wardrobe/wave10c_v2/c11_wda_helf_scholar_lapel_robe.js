/**
 * @file src/content/packs/wardrobe/wave10c_v2/c11_wda_helf_scholar_lapel_robe.js
 * Wave-10C V2 Handcrafted Upper Outfit Split Robe (G-OPT12, L3): High-Elf Scholar Lapel Robe.
 * Ceremonial high-collared archivist robe featuring flared wing lapels, broad draped bell sleeves,
 * and wide sweeping front/back split skirt panels with lateral slits >= 45% of skirt height.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, scaleLinearHex, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const HSR_ID = 'c11_wda_helf_scholar_lapel_robe';
const VS = 0.01;
const OFF = 0.038;
const MATS = Object.freeze(['silk', 'forged_metal', 'leather']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: HSR_ID,
  entryId: HSR_ID,
  label: 'High-Elf Scholar Lapel Robe',
  labelZh: '高精学者翻领开衩长袍',
  hostSlot: 'upper_outfit',
  slot: 'upper_outfit',
  mountSlots: Object.freeze(['outer_top']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: OFF,
  clearanceM: OFF,
  optTier: 'G-OPT12',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'skirt_F', 'skirt_B']),
  requiredSockets: Object.freeze([]),
  coverageMask: Object.freeze(['TORSO', 'BACK', 'PELVIS']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['neck_window', 'sleeve.L', 'sleeve.R', 'hem_open', 'side_slit_L', 'side_slit_R']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/civilian_wardrobe_17race_a/mastercraftPart1.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveElvenArchivistDyes(cfg) {
  const input = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const indigo = normalizeHexNumber(input.primary, 0x243b5c);
  const ivory = normalizeHexNumber(input.secondary, 0xddd4be);
  const mithril = normalizeHexNumber(input.metal, 0xcad6ea);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(ivory),
    accent: hexNumberToString(mithril),
    metal: hexNumberToString(mithril),
    leather: hexNumberToString(0x3a2a1e),
    t: { indigo, deep: scaleLinearHex(indigo, 0.72), ivory, mithril },
  };
}

function sculptArchivistBellSleeves(grid, cx, cz, cMain, cTrim, cMetal) {
  for (const dir of [-1, 1]) {
    for (let step = 0; step <= 22; step += 1) {
      const frac = step / 22;
      const anchorX = cx + dir * (15.0 + frac * 17.5);
      const anchorY = 81 - frac * 22;
      // Broad ceremonial bell flare toward wrist
      const radius = 5.4 + Math.pow(frac, 1.7) * 4.8;
      const droop = Math.pow(frac, 1.5) * 4.2;
      for (let vy = -Math.ceil(radius + droop); vy <= Math.ceil(radius); vy += 1) {
        for (let vz = -Math.ceil(radius); vz <= Math.ceil(radius); vz += 1) {
          const wy = vy + droop * 0.45;
          const dist = Math.hypot(wy / (1 + droop * 0.08), vz);
          if (dist > radius || dist < radius - 2.3) continue;
          const gx = Math.round(anchorX);
          const gy = Math.round(anchorY + vy);
          const gz = Math.round(cz + vz);
          if (gx < 1 || gx >= 71 || gy < 1 || gy >= 103 || gz < 1 || gz >= 41) continue;
          const cuffEdge = step >= 20;
          const trimLine = step === 18 || step === 19;
          const paint = cuffEdge ? cMetal : (trimLine ? cTrim : cMain);
          grid.set(gx, gy, gz, paint(gx, gy, gz), cuffEdge ? 2 : 1);
        }
      }
    }
  }
}

function sculptWingCollar(grid, cx, cz, cTrim, cMetal) {
  for (let y = 89; y <= 101; y += 1) {
    const rise = (y - 89) / 12;
    const rx = 10.2 + rise * 4.6;
    const rz = 9.0 + rise * 2.4;
    for (let z = 6; z <= 35; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (dz > 3.5 && Math.abs(dx) < 3.8 + rise * 3.0) continue;
        const outer = (dx / rx) ** 2 + (dz / rz) ** 2;
        const inner = (dx / (rx - 2.2)) ** 2 + (dz / (rz - 2.2)) ** 2;
        if (outer <= 1.0 && inner >= 1.0) {
          const col = y >= 99 ? cMetal(x, y, z) : cTrim(x, y, z);
          grid.set(x, y, z, col, y >= 99 ? 2 : 1);
        }
      }
    }
  }
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const lod = opts.lod === 1 ? 1 : 0;
  const pal = resolveElvenArchivistDyes(opts);
  const g = new VoxelCraftGrid(72, 104, 42, { voxelSizeMeters: VS, materialKeys: MATS });
  const cRobe = makeScaledPaint('silk', pal.t.indigo, VS, { blendBase: 0.36 });
  const cDeep = makeScaledPaint('silk', pal.t.deep, VS, { blendBase: 0.44 });
  const cIvory = makeScaledPaint('silk', pal.t.ivory, VS, { blendBase: 0.34 });
  const cSilver = makeScaledPaint('metal', pal.t.mithril, VS, { blendBase: 0.22 });

  const cx = 36;
  const cz = 21;

  for (let y = 4; y <= 90; y += 1) {
    const inSkirt = y < 48;
    const skirtDrop = inSkirt ? (48 - y) / 44 : 0;
    const rx = inSkirt ? 15.8 + Math.pow(skirtDrop, 1.3) * 9.5 : 15.8 + (y >= 78 ? (y - 78) * 0.12 : 0);
    const rz = inSkirt ? 12.2 + Math.pow(skirtDrop, 1.25) * 6.8 : 12.2;
    for (let z = 2; z <= 39; z += 1) {
      for (let x = 6; x <= 66; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        // Real open lateral skirt slits across bottom 72% of skirt height (y <= 36)
        if (y <= 36 && Math.abs(dx) > rx - 6.5 && Math.abs(dz) < 5.6) continue;
        const eOut = (dx / rx) ** 2 + (dz / rz) ** 2;
        const eIn = (dx / Math.max(2, rx - 2.4)) ** 2 + (dz / Math.max(2, rz - 2.4)) ** 2;
        if (eOut > 1.0 || eIn < 1.0) continue;
        const frontOpening = dz > 5 && y >= 56 && Math.abs(dx) < (y - 52) * 0.18;
        if (frontOpening) continue;
        const onLapel = dz > 6 && y >= 52 && Math.abs(Math.abs(dx) - (y - 50) * 0.20) <= 1.8;
        const onHem = y <= 8;
        const onSlitEdge = y <= 36 && Math.abs(dz) >= 5.6 && Math.abs(dz) <= 7.2 && Math.abs(dx) > rx - 6.5;
        const isSilver = onHem && y <= 5 || (y === 48 && dz > 8 && Math.abs(dx) <= 3);
        const col = isSilver ? cSilver(x, y, z) : (onLapel || onSlitEdge || onHem ? cIvory(x, y, z) : (dz < -5 ? cDeep(x, y, z) : cRobe(x, y, z)));
        g.set(x, y, z, col, isSilver ? 2 : 1);
      }
    }
  }

  // Welded collar yoke connecting wing collar to torso shoulders
  for (let y = 88; y <= 90; y += 1) {
    for (let z = 8; z <= 34; z += 1) {
      for (let x = cx - 16; x <= cx + 16; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if ((dx / 15.8) ** 2 + (dz / 12.2) ** 2 <= 1.0 && (dx / 8.0) ** 2 + (dz / 7.2) ** 2 >= 1.0) {
          g.set(x, y, z, cIvory(x, y, z), 1);
        }
      }
    }
  }

  sculptWingCollar(g, cx, cz, cIvory, cSilver);
  sculptArchivistBellSleeves(g, cx, cz, cRobe, cIvory, cSilver);

  const handle = buildCraftAssetHandle(HSR_ID, g, {
    lodLevel: lod,
    id: HSR_ID,
    entryId: HSR_ID,
    slot: 'upper_outfit',
    hostSlot: 'upper_outfit',
    mountSlots: ['outer_top'],
    layer: 3,
    shellOffsetMeters: OFF,
    clearanceM: OFF,
    optTier: 'G-OPT12',
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    grid: g,
    materialKeys: MATS,
    dyePalette: pal,
    boneParts: ['pelvis', 'spine', 'chest', 'shoulder.L', 'shoulder.R', 'skirt_F', 'skirt_B'],
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
