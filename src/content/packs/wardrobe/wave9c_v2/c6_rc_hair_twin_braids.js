/**
 * @file src/content/packs/wardrobe/wave9c_v2/c6_rc_hair_twin_braids.js
 * Wave-27F Hero Wearable v3 Hair: Middle-Part Twin Braids (c6_rc_hair_twin_braids).
 * Center-parted cranial crown with two 3-strand interwoven braids draping forward
 * over the shoulders, secured with crimson fabric ribbons and brass clasps.
 * Zero three imports. Lazy build export. Zero U+00B7/emoji.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  clamp,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';

const ENTRY_ID = 'c6_rc_hair_twin_braids';
const VS = 0.01;
const SHELL_OFFSET_M = 0.012;
const MATERIAL_KEYS = Object.freeze(['silk', 'fabric', 'brass']);
const MAT_TO_IDX = Object.freeze({ silk: 1, fabric: 2, brass: 3 });
const PROTECTED = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const HAIR_VARIANTS = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  label: 'Middle-Part Twin Braids',
  labelZh: 'Twin Braids',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  shellOffsetMeters: SHELL_OFFSET_M,
  clearanceM: SHELL_OFFSET_M,
  optTier: 'G-OPT1',
  hasSplitSkirt: false,
  hasDynamicCloth: false,
  voxelSizeMeters: VS,
  materialId: 'silk',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head']),
  requiredSockets: Object.freeze(['head.crown']),
  coverageMask: Object.freeze([]),
  occludesBodyRegions: Object.freeze([]),
  preserveMask: PROTECTED,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: HAIR_VARIANTS,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  clothParts: Object.freeze([]),
  sourceRefPath: 'src/content/packs/wardrobe/route_c_cloaks_hair_expressions/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function resolveBraidColors(opts) {
  const d = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const base = normalizeHexNumber(d.primary, 0x9b6636);
  const light = normalizeHexNumber(d.secondary, 0xd4a46a);
  const ribbon = normalizeHexNumber(d.accent, 0xb63632);
  const clasp = normalizeHexNumber(d.metal, 0xdfba58);
  const strandRamp = [
    scaleLinearHex(base, 0.56),
    scaleLinearHex(base, 0.68),
    scaleLinearHex(base, 0.80),
    scaleLinearHex(base, 0.92),
    base,
    scaleLinearHex(base, 1.10),
    scaleLinearHex(light, 0.88),
    scaleLinearHex(light, 0.96),
    light,
    scaleLinearHex(light, 1.08),
  ];
  const ribRamp = [
    scaleLinearHex(ribbon, 0.72),
    ribbon,
    scaleLinearHex(ribbon, 1.16),
  ];
  const brassRamp = [
    scaleLinearHex(clasp, 0.78),
    clasp,
    scaleLinearHex(clasp, 1.14),
  ];
  return {
    primary: hexNumberToString(base),
    secondary: hexNumberToString(light),
    accent: hexNumberToString(ribbon),
    metal: hexNumberToString(clasp),
    strandRamp,
    ribRamp,
    brassRamp,
  };
}

function insideHeroBodyEnvelope(x, y, z) {
  // Neck column clearance: x=[-6,5], y=[144,158], z=[-7,2]
  if (y >= 144 && y <= 158 && x >= -6 && x <= 5 && z >= -7 && z <= 2) return true;
  // Chest/shoulder box clearance: x=[-19,18], y=[116,149], z=[-11,10]
  if (y >= 116 && y <= 149 && x >= -19 && x <= 18 && z >= -11 && z <= 10) return true;
  // Head/jaw/brow/eyelid outer envelope clearance
  if (y >= 156 && y <= 183) {
    const hdx = (x + 0.5) / 10.9;
    const hdy = (y - 170.0) / 14.3;
    const hdz = (z + 1.0) / 13.2;
    if (hdx * hdx + hdy * hdy + hdz * hdz <= 1.0) return true;
    // Lower jaw & face guard
    if (y >= 156 && y <= 162 && x >= -6 && x <= 5 && z >= 3 && z <= 10) return true;
    // Mid-head & upper cranium boxier corners
    if (y >= 165 && y <= 178 && x >= -10 && x <= 9 && z >= -13 && z <= 11) return true;
    if (y === 179 && x >= -8 && x <= 7 && z >= -10 && z <= 10) return true;
    if (y === 180 && x >= -7 && x <= 6 && z >= -9 && z <= 10) return true;
    if (y === 181 && x >= -5 && x <= 3 && z >= -9 && z <= 8) return true;
    if (y === 182 && x >= -4 && x <= 1 && z >= -6 && z <= 3) return true;
    if (y === 183 && x >= -1 && x <= 1 && z >= -4 && z <= 0) return true;
  }
  return false;
}

function pickRampColor(ramp, value01) {
  const idx = clamp(Math.floor(value01 * (ramp.length - 0.001)), 0, ramp.length - 1);
  return ramp[idx] >>> 0;
}

function assignBoneAndRegion(_y) {
  return { bone: 'head', region: 'HEAD' };
}

function synthesizeTwinBraidsVoxels(opts) {
  const variant = HAIR_VARIANTS.includes(opts.hairVariant) ? opts.hairVariant : 'hair.default';
  const underHat = variant !== 'hair.default';
  const pal = resolveBraidColors(opts);
  const store = new Map();

  function put(x, y, z, color, material) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 134 || insideHeroBodyEnvelope(ix, iy, iz)) return;
    // Leave clean openings for feline ears on HeroBody(ears: 'feline')
    if (iy >= 173 && iy <= 188 && iz >= -5 && iz <= 2 && ((ix >= -14 && ix <= -2) || (ix >= 1 && ix <= 13))) return;
    // Keep front face, eyes, nose, mouth strictly open below forehead line
    if (iz >= 6 && iy < 173 && Math.abs(ix + 0.5) <= 9.5) return;
    // Keep cheek front open except swept outer temples
    if (iz >= 8 && iy < 171 && Math.abs(ix + 0.5) <= 10.5) return;
    const key = `${ix},${iy},${iz}`;
    const br = assignBoneAndRegion(iy);
    store.set(key, { x: ix, y: iy, z: iz, color: color >>> 0, material, bone: br.bone, region: br.region });
  }

  // Head center matches HeroBody 1cm coordinates
  const hx = -0.5;
  const hy = 169.5;
  const hz = -1.0;

  // Center-parted cranial cap with 2-4cm block shading bands
  const capTop = underHat ? 185 : 187;
  for (let y = 158; y <= capTop; y += 1) {
    for (let z = -17; z <= 13; z += 1) {
      for (let x = -14; x <= 13; x += 1) {
        const dx = x - hx;
        const dy = y - hy;
        const dz = z - hz;
        const partNotch = Math.abs(dx) < 1.3 && dy > 7 ? 1.15 : 0;
        const rOut = (dx / 14.2) ** 2 + (dy / ((underHat ? 16.2 : 18.0) - partNotch)) ** 2 + (dz / 16.8) ** 2;
        if (rOut > 1.0) continue;
        // Trim back/sides gently above neck nape
        if (dy < -7.5 && dz > -4.0) continue;
        if (dy < -9.5 && dz <= -4.0) continue;
        // Parted curtain brow sweep at front forehead
        if (dz > 5.0 && dy < 4.5 + 0.02 * Math.abs(dx) * Math.abs(dx)) continue;
        if (dz > 11.5 && dy < 9.5 && Math.abs(dx) < 5.0) continue;
        // 3cm block shading along strand direction
        const bx = Math.floor(dx / 2);
        const by = Math.floor(dy / 2);
        const bz = Math.floor(dz / 2);
        const groove = Math.abs(dx) < 1.4 && dy > 6 ? -0.25 : 0;
        const wave = Math.sin(bx * 0.9 + bz * 0.45) * 0.14;
        const heightTone = clamp((by + 5) / 11 + wave + groove, 0, 1);
        put(x, y, z, pickRampColor(pal.strandRamp, heightTone), 'silk');
      }
    }
  }

  // Swept temple side locks bridging smoothly into each braid root
  for (const side of [-1, 1]) {
    for (let s = 0; s <= 18; s += 1) {
      const f = s / 18;
      const lx = hx + side * (11.2 + Math.sin(f * Math.PI) * 1.4);
      const ly = 171 - f * 10;
      const lz = -3.5 + f * 7.0;
      for (let ox = -1; ox <= 1; ox += 1) {
        for (let oy = -1; oy <= 1; oy += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            if (ox * ox + oy * oy + oz * oz <= 2.2) {
              const tVal = clamp(0.35 + (oy + 1) * 0.2 + (side < 0 ? 0.05 : -0.02), 0, 1);
              put(lx + ox, ly + oy, lz + oz, pickRampColor(pal.strandRamp, tVal), 'silk');
            }
          }
        }
      }
    }

    // Main interwoven 3-strand braid draping forward over the shoulder and chest
    const steps = 64;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const spineX = hx + side * (11.8 + Math.sin(t * Math.PI * 0.75) * 2.2 + t * 0.5);
      const spineY = 162.5 - t * 38.5;
      // Curve smoothly from behind ear (-1..2) forward past front chest (z >= 11)
      let spineZ;
      if (t < 0.35) {
        const u = t / 0.35;
        spineZ = 2.0 + u * 8.5;
      } else {
        const u = (t - 0.35) / 0.65;
        spineZ = 10.5 + Math.sin(u * Math.PI * 0.85) * 2.4 + 1.0;
      }

      // Crimson fabric ribbon & brass bead cuff near bottom tip
      if (t >= 0.82 && t <= 0.90) {
        const isBrass = Math.abs(t - 0.86) < 0.016;
        for (let angI = 0; angI < 20; angI += 1) {
          const ang = (angI / 20) * Math.PI * 2;
          const rx = spineX + Math.cos(ang) * 2.3;
          const rz = spineZ + Math.sin(ang) * 2.1;
          const shade = clamp(0.35 + Math.sin(ang) * 0.35 + (Math.floor(i / 2) % 2) * 0.12, 0, 1);
          if (isBrass) {
            put(rx, spineY, rz, pickRampColor(pal.brassRamp, shade), 'brass');
          } else {
            put(rx, spineY, rz, pickRampColor(pal.ribRamp, shade), 'fabric');
          }
        }
        // Small hanging ribbon tail knot outward
        if (t >= 0.84 && t <= 0.88) {
          for (let k = 1; k <= 3; k += 1) {
            put(spineX + side * (2.0 + k * 0.7), spineY - k * 0.8, spineZ + 1.2, pal.ribRamp[1], 'fabric');
          }
        }
      }

      // Three plait strands braided 120 degrees out of phase
      const taper = t > 0.88 ? 0.52 + (1 - t) * 2.8 : 1.0;
      for (let st = 0; st < 3; st += 1) {
        const ph = t * Math.PI * 11.0 + (st * Math.PI * 2) / 3;
        const px = spineX + Math.cos(ph) * 1.45 * taper;
        const pz = spineZ + Math.sin(ph) * 1.35 * taper;
        const baseTone = st === 0 ? 0.78 : st === 1 ? 0.50 : 0.24;
        const bandShift = ((Math.floor(i / 4) + st) % 3 - 1) * 0.08;
        const col = pickRampColor(pal.strandRamp, clamp(baseTone + bandShift, 0, 1));
        for (let ox = -1; ox <= 1; ox += 1) {
          for (let oz = -1; oz <= 1; oz += 1) {
            if (ox * ox + oz * oz <= 1.2) {
              put(px + ox, spineY, pz + oz, col, 'silk');
            }
          }
        }
      }
      // Solid inner core guarantees single connected component
      put(spineX, spineY, spineZ, pal.strandRamp[1], 'silk');
    }
  }

  return { voxels: [...store.values()], pal, variant };
}

function buildWearablePayload(voxels) {
  const buckets = new Map();
  for (const v of voxels) {
    if (!buckets.has(v.bone)) buckets.set(v.bone, []);
    buckets.get(v.bone).push(v);
  }
  const wearableParts = [];
  for (const bone of ['head', 'neck', 'chest']) {
    const list = buckets.get(bone);
    if (list && list.length > 0) {
      wearableParts.push({ bone, voxels: list });
    }
  }
  return {
    id: ENTRY_ID,
    name: ENTRY_ID,
    voxelSizeMeters: VS,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function buildCraftGridFromVoxels(voxels, lodLevel) {
  let minX = Infinity, minY = Infinity, minZ = Infinity;
  let maxX = -Infinity, maxY = -Infinity, maxZ = -Infinity;
  for (const v of voxels) {
    if (v.x < minX) minX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.x > maxX) maxX = v.x;
    if (v.y > maxY) maxY = v.y;
    if (v.z > maxZ) maxZ = v.z;
  }
  const step = lodLevel >= 1 ? 2 : 1;
  const effVs = VS * step;
  const sx = Math.ceil((maxX - minX + 1) / step) + 2;
  const sy = Math.ceil((maxY - minY + 1) / step) + 2;
  const sz = Math.ceil((maxZ - minZ + 1) / step) + 2;
  const grid = new VoxelCraftGrid(sx, sy, sz, { voxelSizeMeters: effVs, materialKeys: MATERIAL_KEYS });
  for (const v of voxels) {
    const gx = Math.floor((v.x - minX) / step) + 1;
    const gy = Math.floor((v.y - minY) / step) + 1;
    const gz = Math.floor((v.z - minZ) / step) + 1;
    grid.set(gx, gy, gz, v.color, MAT_TO_IDX[v.material] || 1);
  }
  return grid;
}

export function build(options = {}) {
  const opts = options && typeof options === 'object' ? options : {};
  const { voxels, pal, variant } = synthesizeTwinBraidsVoxels(opts);
  const wearable = buildWearablePayload(voxels);
  if (opts.mode === 'wearable') return wearable;

  const lodLevel = opts.lodLevel >= 1 || opts.lod === 1 ? 1 : 0;
  const grid = buildCraftGridFromVoxels(voxels, lodLevel);
  const handle = buildCraftAssetHandle(ENTRY_ID, grid, {
    lodLevel,
    id: ENTRY_ID,
    entryId: ENTRY_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    shellOffsetMeters: SHELL_OFFSET_M,
    clearanceM: SHELL_OFFSET_M,
    optTier: 'G-OPT1',
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  });
  return {
    ...handle,
    stats: { ...handle.stats, drawBatches: handle.stats?.drawCalls ?? MATERIAL_KEYS.length },
    wearable,
    grid,
    materialKeys: MATERIAL_KEYS,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VS },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
