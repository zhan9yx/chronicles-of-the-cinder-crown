/**
 * @file src/content/packs/wardrobe/wave10c_v2/c7_wzone_forge_oxhide_apron.js
 * Wave-27F Hero Wearable v3 Waist Ornament (L3, belt): Forge Oxhide Waist Apron.
 * Heavy smithing oxhide belt with brass double-prong buckle, riveted chest bib,
 * deeply split lower leg-guard flaps with reinforced knee plates, open left-hip
 * hammer ring, and right-hip riveted tongs holster.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const FORGE_ID = 'c7_wzone_forge_oxhide_apron';
const SCALE_CM = 0.01;
const FORGE_MATS = Object.freeze(['fabric', 'iron', 'brass']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: FORGE_ID,
  entryId: FORGE_ID,
  label: 'Forge Oxhide Waist Apron',
  labelZh: '锻炉牛皮铆钉腰裙',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlot: 'belt',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: SCALE_CM,
  materialId: 'fabric',
  hasSplitSkirt: true,
  hasDynamicCloth: false,
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis', 'spine', 'thigh.L', 'thigh.R']),
  requiredSockets: Object.freeze(['pelvis']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/legacy_wardrobe_zone_meta/dailyWorkwearSculptors.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function tintRgb(rgb, k) {
  const rr = Math.max(0, Math.min(255, Math.round(((rgb >> 16) & 0xff) * k)));
  const gg = Math.max(0, Math.min(255, Math.round(((rgb >> 8) & 0xff) * k)));
  const bb = Math.max(0, Math.min(255, Math.round((rgb & 0xff) * k)));
  return (rr << 16) | (gg << 8) | bb;
}

function smithTone(x, y, z, baseHex, spread) {
  const cell = (((x >> 1) * 41) ^ ((y >> 1) * 97) ^ ((z >> 1) * 193)) & 15;
  const factor = 1 - spread * 0.5 + (cell / 15) * spread;
  return tintRgb(baseHex, factor);
}

function deriveSmithColors(cfg) {
  const d = cfg?.dyePalette && typeof cfg.dyePalette === 'object' ? cfg.dyePalette : {};
  const oxhide = normalizeHexNumber(d.primary, 0x5c3621);
  const scorched = tintRgb(oxhide, 0.58);
  const iron = normalizeHexNumber(d.metal, 0x626973);
  const brass = normalizeHexNumber(d.accent, 0xd8a541);
  return {
    primary: hexNumberToString(oxhide),
    secondary: hexNumberToString(scorched),
    accent: hexNumberToString(brass),
    metal: hexNumberToString(iron),
    swatches: { oxhide, scorched, iron, brass },
  };
}

function carveBeltRing(plot, sw) {
  const rxOut = 20.8;
  const rzOut = 13.6;
  const rxIn = 18.8;
  const rzIn = 11.8;
  for (let y = 90; y <= 98; y += 1) {
    for (let x = -21; x <= 20; x += 1) {
      for (let z = -14; z <= 12; z += 1) {
        const dx = x + 0.5;
        const dz = z + 1.0;
        if ((dx / rxOut) ** 2 + (dz / rzOut) ** 2 > 1.0) continue;
        if ((dx / rxIn) ** 2 + (dz / rzIn) ** 2 < 1.0) continue;
        const isRim = y === 90 || y === 98;
        const isStud = !isRim && y === 94 && Math.abs(Math.round(dx)) % 6 === 0 && Math.abs(dx) > 4;
        if (isStud) {
          plot(x, y, z, smithTone(x, y, z, sw.iron, 0.2), 'iron', 'pelvis', 'PELVIS');
        } else {
          const base = isRim ? sw.scorched : sw.oxhide;
          plot(x, y, z, smithTone(x, y, z, base, 0.18), 'fabric', 'pelvis', 'PELVIS');
        }
      }
    }
  }
  // Bold front brass double-prong buckle frame (z=11..13)
  for (let y = 90; y <= 98; y += 1) {
    for (let x = -4; x <= 3; x += 1) {
      const outer = Math.abs(x + 0.5) >= 2.4 || y === 90 || y === 98;
      const prong = (x === -1 || x === 1) && y >= 92 && y <= 96;
      if (outer || prong) {
        plot(x, y, 12, smithTone(x, y, 12, sw.brass, 0.16), 'brass', 'pelvis', 'PELVIS');
        plot(x, y, 13, smithTone(x, y, 13, sw.brass, 0.12), 'brass', 'pelvis', 'PELVIS');
      } else {
        plot(x, y, 12, smithTone(x, y, 12, sw.scorched, 0.12), 'fabric', 'pelvis', 'PELVIS');
      }
    }
  }
}

function carveChestBib(plot, sw) {
  for (let y = 99; y <= 115; y += 1) {
    const frac = (y - 99) / 16;
    const halfW = 12.2 - frac * 4.4;
    for (let x = Math.floor(-0.5 - halfW); x <= Math.ceil(-0.5 + halfW); x += 1) {
      const dx = x + 0.5;
      const zFace = Math.max(9, Math.round(10.6 - (dx * dx) / 48));
      const border = y >= 114 || Math.abs(Math.abs(dx) - halfW) < 1.5;
      const rivet = (y === 113 || y === 106 || y === 100) && Math.abs(dx) <= halfW - 1.2 && Math.abs(Math.round(dx)) % 4 === 0;
      for (let dz = 0; dz < 2; dz += 1) {
        const z = zFace + dz;
        if (rivet) {
          plot(x, y, z, smithTone(x, y, z, sw.iron, 0.18), 'iron', 'spine', 'ABDOMEN');
        } else {
          plot(x, y, z, smithTone(x, y, z, border ? sw.scorched : sw.oxhide, 0.2), 'fabric', 'spine', 'ABDOMEN');
        }
      }
      if (rivet) {
        plot(x, y, zFace + 2, smithTone(x, y, zFace + 2, sw.iron, 0.15), 'iron', 'spine', 'ABDOMEN');
      }
    }
  }
  // Reinforced bridge linking bib into top belt edge
  for (let x = -12; x <= 11; x += 1) {
    plot(x, 98, 10, smithTone(x, 98, 10, sw.scorched, 0.15), 'fabric', 'pelvis', 'PELVIS');
    plot(x, 99, 10, smithTone(x, 99, 10, sw.scorched, 0.15), 'fabric', 'spine', 'ABDOMEN');
  }
}

function carveSplitLegFlaps(plot, sw) {
  for (let y = 52; y <= 90; y += 1) {
    const f = (90 - y) / 38;
    const hw = 15.2 - f * 0.4;
    const splitHalf = y < 80 ? 1.8 + (80 - y) * 0.16 : 0;
    for (let x = Math.floor(-0.5 - hw); x <= Math.ceil(-0.5 + hw); x += 1) {
      const dx = x + 0.5;
      if (splitHalf > 0 && Math.abs(dx) <= splitHalf) continue;
      const bone = y >= 86 ? 'pelvis' : (x <= -1 ? 'thigh.L' : 'thigh.R');
      const region = y >= 86 ? 'PELVIS' : (x <= -1 ? 'THIGH_L' : 'THIGH_R');
      const zSurf = Math.max(10, Math.round(10.6 - (dx * dx) / 60));
      const inKneePlate = y >= 60 && y <= 70 && Math.abs(Math.abs(dx) - 8.5) <= 4.0;
      const plateRim = inKneePlate && (y === 60 || y === 70 || Math.abs(Math.abs(dx) - 8.5) >= 3.2);
      const isRivet = (
        ((y === 88 || y === 54 || y === 81) && Math.abs(Math.round(dx)) % 4 === 0) ||
        (inKneePlate && (y === 61 || y === 69) && (Math.abs(Math.round(dx)) === 5 || Math.abs(Math.round(dx)) === 11))
      );
      const hemDark = y <= 56 || Math.abs(Math.abs(dx) - hw) < 1.2 || (splitHalf > 0 && Math.abs(dx) <= splitHalf + 1.2);
      for (let d = 0; d < 2; d += 1) {
        const z = zSurf + d;
        if (isRivet) {
          plot(x, y, z, smithTone(x, y, z, sw.iron, 0.2), 'iron', bone, region);
        } else {
          const base = (plateRim || hemDark) ? sw.scorched : sw.oxhide;
          plot(x, y, z, smithTone(x, y, z, base, 0.22), 'fabric', bone, region);
        }
      }
      if (inKneePlate && !plateRim) {
        plot(x, y, zSurf + 2, smithTone(x, y, zSurf + 2, isRivet ? sw.iron : sw.scorched, 0.18), isRivet ? 'iron' : 'fabric', bone, region);
      }
    }
  }
}

function carveHipTools(plot, sw) {
  // Left hip: forged iron hammer loop ring anchored to belt (x=-23..-19, y=82..95)
  for (let y = 82; y <= 95; y += 1) {
    for (let z = -6; z <= 2; z += 1) {
      const hole = y >= 84 && y <= 89 && z >= -4 && z <= 0;
      if (hole) continue;
      if (y >= 91) {
        plot(-20, y, z, smithTone(-20, y, z, sw.scorched, 0.16), 'fabric', 'pelvis', 'PELVIS');
        plot(-19, y, z, smithTone(-19, y, z, sw.scorched, 0.16), 'fabric', 'pelvis', 'PELVIS');
        if ((z === -5 || z === 1) && y === 93) {
          plot(-21, y, z, smithTone(-21, y, z, sw.brass, 0.15), 'brass', 'pelvis', 'PELVIS');
        }
      } else {
        plot(-21, y, z, smithTone(-21, y, z, sw.iron, 0.2), 'iron', 'pelvis', 'PELVIS');
        if (y === 82 || y === 83 || y === 90) {
          plot(-22, y, z, smithTone(-22, y, z, sw.iron, 0.18), 'iron', 'pelvis', 'PELVIS');
        }
        plot(-20, y, z, smithTone(-20, y, z, sw.iron, 0.16), 'iron', 'pelvis', 'PELVIS');
      }
    }
  }
  // Right hip: heavy riveted tongs holster pocket (x=19..23, y=80..95)
  for (let y = 80; y <= 95; y += 1) {
    for (let z = -6; z <= 3; z += 1) {
      const maxX = y >= 92 ? 21 : 23;
      for (let x = 19; x <= maxX; x += 1) {
        const isTopBand = y === 92 || y === 91;
        const isCornerStud = x === maxX && (y === 82 || y === 90) && (z === -5 || z === 2);
        if (isCornerStud) {
          plot(x, y, z, smithTone(x, y, z, sw.brass, 0.15), 'brass', 'pelvis', 'PELVIS');
        } else if (isTopBand) {
          plot(x, y, z, smithTone(x, y, z, sw.iron, 0.2), 'iron', 'pelvis', 'PELVIS');
        } else {
          plot(x, y, z, smithTone(x, y, z, y <= 82 ? sw.scorched : sw.oxhide, 0.2), 'fabric', 'pelvis', 'PELVIS');
        }
      }
    }
  }
}

function assembleWearable(voxels) {
  const byBone = new Map();
  for (const vox of voxels) {
    let arr = byBone.get(vox.bone);
    if (!arr) {
      arr = [];
      byBone.set(vox.bone, arr);
    }
    arr.push(vox);
  }
  return {
    id: FORGE_ID,
    name: FORGE_ID,
    voxelSizeMeters: SCALE_CM,
    hostSlot: 'waist_ornament',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'belt',
    layer: 3,
    occludesBodyRegions: [],
    wearableParts: [...byBone.entries()].map(([bone, v]) => ({ bone, voxels: v })),
  };
}

function toCraftGrid(voxels, lod) {
  const xs = voxels.map((v) => v.x);
  const ys = voxels.map((v) => v.y);
  const zs = voxels.map((v) => v.z);
  const minX = Math.min(...xs), maxX = Math.max(...xs);
  const minY = Math.min(...ys), maxY = Math.max(...ys);
  const minZ = Math.min(...zs), maxZ = Math.max(...zs);
  const step = lod >= 1 ? 2 : 1;
  const g = new VoxelCraftGrid(
    Math.max(1, Math.ceil((maxX - minX + 1) / step)),
    Math.max(1, Math.ceil((maxY - minY + 1) / step)),
    Math.max(1, Math.ceil((maxZ - minZ + 1) / step)),
    { voxelSizeMeters: SCALE_CM * step, materialKeys: [...FORGE_MATS] },
  );
  for (const v of voxels) {
    const mi = FORGE_MATS.indexOf(v.material) + 1;
    g.set(
      Math.floor((v.x - minX) / step),
      Math.floor((v.y - minY) / step),
      Math.floor((v.z - minZ) / step),
      v.color,
      mi,
    );
  }
  return g;
}

export function build(options = {}) {
  const cfg = options && typeof options === 'object' ? options : {};
  const pal = deriveSmithColors(cfg);
  const store = new Map();
  const plot = (x, y, z, color, material, bone, region) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0) return;
    store.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region });
  };

  carveBeltRing(plot, pal.swatches);
  carveChestBib(plot, pal.swatches);
  carveSplitLegFlaps(plot, pal.swatches);
  carveHipTools(plot, pal.swatches);

  const voxels = [...store.values()];
  const wearable = assembleWearable(voxels);
  if (cfg.mode === 'wearable') return wearable;

  const lodLevel = cfg.lodLevel ?? cfg.lod ?? 0;
  const grid = toCraftGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(FORGE_ID, grid, {
    lodLevel,
    id: FORGE_ID,
    entryId: FORGE_ID,
    slot: 'waist_ornament',
    hostSlot: 'waist_ornament',
    mountSlots: ['belt'],
    layer: 3,
    materialId: 'fabric',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_CM },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? FORGE_MATS.length },
    wearable,
    grid,
    materialKeys: FORGE_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_CM },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: SCALE_CM },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
