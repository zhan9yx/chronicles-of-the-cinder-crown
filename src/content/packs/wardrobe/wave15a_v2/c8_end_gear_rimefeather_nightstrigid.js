/**
 * @file src/content/packs/wardrobe/wave15a_v2/c8_end_gear_rimefeather_nightstrigid.js
 * Wave-27A V3 Wearable Cloak Backpiece (G-OPT13, L4): Rimefeather Nightstrigid Cloak.
 * Endgame frost-owl mantle in midnight indigo plumage with jagged rime-ice shoulder horns,
 * glowing ice-cyan feather tips, snowy fur ruff, and silver moon-disc throat clasp.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const CLOAK_ID = 'c8_end_gear_rimefeather_nightstrigid';
const UNIT_M = 0.01;
const OWL_MATS = Object.freeze(['feather', 'ice', 'metal', 'fur']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: CLOAK_ID,
  entryId: CLOAK_ID,
  label: 'Rimefeather Nightstrigid Cloak',
  labelZh: '霜羽夜枭终极披风',
  hostSlot: 'cloak_backpiece',
  slot: 'cloak_backpiece',
  mountSlots: Object.freeze(['cape']),
  layer: 4,
  layerToken: 'L4',
  shellOffsetMeters: 0.064,
  clearanceM: 0.064,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: UNIT_M,
  materialId: 'feather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
  requiredSockets: Object.freeze(['cape.root']),
  coverageMask: Object.freeze(['BACK']),
  preserveMask: Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']),
  declaredOpenings: Object.freeze(['neck_ring', 'front_open', 'serrated_hem']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([
    Object.freeze({
      id: 'rimefeather_wing_drape',
      socketId: 'cape.root',
      anchorBones: Object.freeze(['chest', 'shoulder.L', 'shoulder.R']),
      pinnedEdge: 'top',
      minClearanceM: 0.025,
      materialId: 'feather',
    }),
  ]),
  sourceRefPath: 'src/content/packs/monsters/mh_subspecies_and_endgame_gear/endgameGearSpecs.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function owlPalette(opts) {
  const s = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const indigo = normalizeHexNumber(s.primary, 0x1a2542);
  const snow = normalizeHexNumber(s.secondary, 0xddebf5);
  const rime = normalizeHexNumber(s.accent, 0x86e0fa);
  const silver = normalizeHexNumber(s.metal, 0xbecbd9);
  return {
    primary: hexNumberToString(indigo),
    secondary: hexNumberToString(snow),
    accent: hexNumberToString(rime),
    metal: hexNumberToString(silver),
    tones: {
      plumeDeep: scaleLinearHex(indigo, 0.72),
      plumeMid: indigo,
      plumeSlate: scaleLinearHex(indigo, 1.38),
      plumeAzure: 0x2c4875,
      snowBright: 0xedf6fc,
      snowMid: snow,
      snowCool: scaleLinearHex(snow, 0.85),
      iceCore: 0xbaf2ff,
      iceMid: rime,
      iceDeep: scaleLinearHex(rime, 0.72),
      silvBright: 0xd9e4ee,
      silvMid: silver,
      silvDark: scaleLinearHex(silver, 0.70),
    },
  };
}

function assembleNightstrigid(opts) {
  const pal = owlPalette(opts);
  const t = pal.tones;
  const map = new Map();

  const put = (x, y, z, color, material, bone, region, cloth = false) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    const v = { x: ix, y: iy, z: iz, color: color & 0xffffff, material, bone, region };
    if (cloth) v.cloth = true;
    map.set(`${ix},${iy},${iz}`, v);
  };

  const cx = -0.5;

  // Myconid-safe nape-cradle ceiling clearing fungal_cap while allowing dramatic lateral rime-ice horns
  const owlMaxY = (ax) => {
    if (ax <= 5.5) return 139;
    if (ax <= 8.5) return 140;
    if (ax <= 11.5) return 141;
    if (ax <= 13.5) return 143;
    if (ax <= 15.5) return 145;
    if (ax <= 17.5) return 148;
    if (ax <= 19.5) return 150;
    return 152;
  };

  // 1) Compact rear owl-ruff shoulder yoke & crescent moon clasp (y=135..142, |x|<=13, z=-17..-15)
  for (let dx = -13; dx <= 13; dx += 1) {
    const ax = Math.abs(cx + dx);
    const yTop = Math.min(142, owlMaxY(ax));
    for (let y = 135; y <= yTop; y += 1) {
      for (let z = -17; z <= -15; z += 1) {
        const isMoonClasp = z === -17 && y >= 135 && y <= 139 && Math.hypot(dx, y - 137) <= 2.4;
        const isClaspRim = z === -17 && y >= 135 && y <= 139 && Math.hypot(dx, y - 137) <= 3.3;
        if (isMoonClasp) {
          const core = Math.hypot(dx, y - 137) <= 1.1;
          put(cx + dx, y, z, core ? t.iceCore : t.silvBright, core ? 'ice' : 'metal', 'chest', 'BACK');
        } else if (isClaspRim) {
          put(cx + dx, y, z, t.silvMid, 'metal', 'chest', 'BACK');
        } else if (y >= yTop - 1) {
          put(cx + dx, y, z, (dx + y) % 2 === 0 ? t.snowBright : t.snowMid, 'fur', 'chest', 'BACK');
        } else {
          put(cx + dx, y, z, (z % 2 === 0) ? t.snowCool : t.plumeSlate, (z % 2 === 0) ? 'fur' : 'feather', 'chest', 'BACK');
        }
      }
    }
  }

  // 2) Twin jagged rime-ice horns anchored rearward on outer back yoke, sweeping laterally back & up clear of arms/fungal_cap
  for (const sgn of [-1, 1]) {
    for (let k = 0; k <= 15; k += 1) {
      const f = k / 15;
      const hx = cx + sgn * (11.5 + f * 12.5);
      const hy = 139.0 + f * 12.5;
      const hz = -16.5 - f * 7.2;
      const r = 2.2 * (1 - f * 0.56);
      for (let dy = -2; dy <= 2; dy += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          for (let dz = -2; dz <= 2; dz += 1) {
            if (Math.hypot(dx, dy, dz) > r) continue;
            const px = Math.round(hx + dx);
            const py = Math.round(hy + dy);
            const pz = Math.max(-24, Math.min(-15, Math.round(hz + dz)));
            if (py > owlMaxY(Math.abs(px))) continue;
            if (f < 0.28) {
              put(px, py, pz, py % 2 === 0 ? t.silvMid : t.silvDark, 'metal', 'chest', 'BACK');
            } else {
              const crystalShift = ((px + py + pz) & 1) === 0;
              const col = f > 0.70
                ? (crystalShift ? t.iceCore : t.snowBright)
                : (f > 0.44 ? (crystalShift ? t.iceMid : t.iceCore) : t.iceDeep);
              put(px, py, pz, col, 'ice', 'chest', 'BACK');
            }
          }
        }
      }
    }
  }

  // 3) Rear serrated owl-wing plumage drape (cloth: true for y<=138, chest/BACK, z=-24..-16)
  // Upper section stays narrow (clears Gnome upperArm.L auto-pin); moderate lower span clears Half-Orc thighs
  for (let y = 74; y <= 139; y += 1) {
    const f = (139 - y) / 65;
    const halfSpan = 12.5 + Math.pow(f, 1.55) * 10.2;
    const spanInt = Math.min(23, Math.floor(halfSpan));
    for (let dx = -spanInt; dx <= spanInt; dx += 1) {
      const nx = dx / Math.max(1, halfSpan);
      // 7 pointed owl primary feather tips along hem (smooth slope keeps 100% 4-connected isOpenSheet)
      const featherWave = Math.abs(Math.sin(nx * Math.PI * 3.5));
      const tipFloor = 74 + featherWave * 5.2 + Math.abs(nx) * 2.2;
      if (y < tipFloor) continue;

      const rearCrown = -(1 - nx * nx) * 1.4;
      const zOuter = Math.max(-24, Math.round(-17.8 - f * 3.0 + rearCrown));
      const isFeatherTip = y <= tipFloor + 5.2;
      const isEdgeGlow = Math.abs(nx) > 0.86 && y < 126;
      const isMidShaft = Math.abs((dx + 60) % 6 - 3.0) <= 0.5;
      const barbBand = ((Math.abs(dx) + Math.floor(y / 2)) % 3);
      const isChevron = ((Math.floor(Math.abs(dx) / 2) + Math.floor(y / 2)) % 2) === 0;
      const isUpperSnow = y >= 129 && y <= 139 && (y >= 135 || Math.abs(Math.sin(dx * 0.48)) > 0.32);

      // Connect top edge solidly to rigid back yoke
      const isCloth = y <= 138;
      for (let tLayer = 0; tLayer < 2; tLayer += 1) {
        const pz = Math.min(-16, zOuter + tLayer);
        if (isUpperSnow && tLayer === 0) {
          const snowCol = (y + Math.abs(dx)) % 2 === 0 ? t.snowBright : (y >= 136 ? t.snowMid : t.snowCool);
          put(cx + dx, y, pz, snowCol, 'fur', 'chest', 'BACK', isCloth);
        } else if (isFeatherTip || isEdgeGlow) {
          const glow = y <= tipFloor + 2.2
            ? ((dx + y) % 2 === 0 ? t.iceCore : t.iceMid)
            : (tLayer === 0 ? (barbBand === 0 ? t.iceCore : t.iceMid) : t.iceDeep);
          put(cx + dx, y, pz, glow, 'ice', 'chest', 'BACK', isCloth);
        } else if (isMidShaft && tLayer === 0) {
          put(cx + dx, y, pz, y % 2 === 0 ? t.silvMid : t.silvDark, 'metal', 'chest', 'BACK', isCloth);
        } else {
          const plumeCol = tLayer === 1
            ? (barbBand === 0 ? t.plumeMid : t.plumeDeep)
            : (isChevron
              ? (barbBand === 0 ? t.plumeSlate : t.plumeAzure)
              : (barbBand === 2 ? t.plumeDeep : t.plumeMid));
          put(cx + dx, y, pz, plumeCol, 'feather', 'chest', 'BACK', isCloth);
        }
      }
    }
  }

  const boneBuckets = new Map();
  for (const v of map.values()) {
    let bucket = boneBuckets.get(v.bone);
    if (!bucket) {
      bucket = [];
      boneBuckets.set(v.bone, bucket);
    }
    bucket.push(v);
  }
  const wearableParts = [...boneBuckets.entries()].map(([bone, voxels]) => ({ bone, voxels }));

  return {
    pal,
    wearable: {
      id: CLOAK_ID,
      name: ASSET_ENTRY.label,
      voxelSizeMeters: UNIT_M,
      hostSlot: 'cloak_backpiece',
      rigSchema: 'voxel_v3_wearable',
      cageId: 'body_cage_8head_v1',
      mountSlot: 'cape',
      layer: 4,
      occludesBodyRegions: [],
      wearableParts,
      clothPanel: { pinnedEdge: 'top', minClearanceM: 0.025 },
    },
    allVoxels: [...map.values()],
  };
}

function makeOwlGrid(voxels, lodLevel) {
  let x0 = Infinity, y0 = Infinity, z0 = Infinity;
  let x1 = -Infinity, y1 = -Infinity, z1 = -Infinity;
  for (const v of voxels) {
    if (v.x < x0) x0 = v.x;
    if (v.y < y0) y0 = v.y;
    if (v.z < z0) z0 = v.z;
    if (v.x > x1) x1 = v.x;
    if (v.y > y1) y1 = v.y;
    if (v.z > z1) z1 = v.z;
  }
  const matMap = new Map(OWL_MATS.map((m, i) => [m, i + 1]));
  const ox = 2 - x0;
  const oy = 2 - y0;
  const oz = 2 - z0;
  if (lodLevel >= 1) {
    const sx = Math.max(8, Math.ceil((x1 - x0 + 5) / 2) + 2);
    const sy = Math.max(8, Math.ceil((y1 - y0 + 5) / 2) + 2);
    const sz = Math.max(8, Math.ceil((z1 - z0 + 5) / 2) + 2);
    const g = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: UNIT_M * 2, materialKeys: OWL_MATS });
    for (const v of voxels) {
      if ((v.x & 1) || (v.y & 1)) continue;
      const gx = (v.x + ox) >> 1;
      const gy = (v.y + oy) >> 1;
      const gz = (v.z + oz) >> 1;
      if (gx >= 0 && gx < sx && gy >= 0 && gy < sy && gz >= 0 && gz < sz) {
        g.set(gx, gy, gz, v.color, matMap.get(v.material) || 1);
      }
    }
    return g;
  }
  const g = new VoxelCraftGrid(x1 - x0 + 5, y1 - y0 + 5, z1 - z0 + 5, { voxelSizeMeters: UNIT_M, materialKeys: OWL_MATS });
  for (const v of voxels) {
    g.set(v.x + ox, v.y + oy, v.z + oz, v.color, matMap.get(v.material) || 1);
  }
  g.pruneFloatingVoxels?.({ policy: 'largest_component' });
  return g;
}

export function buildVisual(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { pal, wearable, allVoxels } = assembleNightstrigid(opts);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = Number(opts.lodLevel ?? opts.lod ?? 0) >= 1 ? 1 : 0;
  const grid = makeOwlGrid(allVoxels, lodLevel);
  const handle = buildCraftAssetHandle(CLOAK_ID, grid, {
    lodLevel,
    id: CLOAK_ID,
    entryId: CLOAK_ID,
    slot: 'cloak_backpiece',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['cape'],
    layer: 4,
    shellOffsetMeters: 0.064,
    clearanceM: 0.064,
    optTier: 'G-OPT13',
    hasDynamicCloth: true,
    materialId: 'feather',
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  });

  return {
    ...handle,
    wearable,
    grid,
    materialKeys: OWL_MATS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
    meta: { ...ASSET_ENTRY, voxelSizeMeters: UNIT_M },
  };
}

export const build = buildVisual;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
