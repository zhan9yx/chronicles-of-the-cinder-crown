/**
 * @file src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_high_swordsman_topknot.js
 * Hero Wearable v3 Hair: Martial Swordsman Guan Topknot (c7_cloth_hair_high_swordsman_topknot).
 * Charcoal-jet slicked-back crown with razor sideburns, vertical martial topknot
 * cinched in a flanged antique-brass guan coronet pierced by a celadon-glaze
 * tipped hairpin, plus twin fluttering vermilion silk ribbons.
 * Pure-data v3 wearable schema, zero three imports.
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

const SPEC_ID = 'c7_cloth_hair_high_swordsman_topknot';
const VOX_SIZE = 0.01;
const MAT_PALETTE = Object.freeze(['silk', 'brass', 'fabric', 'glaze']);
const SAFE_ZONES = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const COEX_MODES = Object.freeze(['hair.default', 'hair.under_hat', 'hair.under_helmet']);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 3,
  id: SPEC_ID,
  entryId: SPEC_ID,
  label: 'Swordsman Guan Topknot',
  labelZh: '侠客束冠高发髻',
  hostSlot: 'hair',
  slot: 'hair',
  mountSlot: 'hair',
  mountSlots: Object.freeze(['hair']),
  layer: 1,
  layerToken: 'L1',
  rigSchema: 'voxel_v3_wearable',
  cageId: 'body_cage_8head_v1',
  voxelSizeMeters: VOX_SIZE,
  materialId: 'silk',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['head', 'neck', 'chest']),
  requiredSockets: Object.freeze(['head.crown']),
  occludesBodyRegions: Object.freeze([]),
  coverageMask: Object.freeze([]),
  preserveMask: SAFE_ZONES,
  declaredOpenings: Object.freeze(['head', 'neck']),
  hairCoexistence: Object.freeze({
    supportedVariants: COEX_MODES,
    neverCulls: Object.freeze(['HEAD']),
  }),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
  expectedConnectedComponents: 1,
  sourceRefPath: 'src/content/packs/wardrobe/wave9c_v2/c7_cloth_hair_high_swordsman_topknot.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function mixColor(hA, hB, ratio) {
  const r = clamp(ratio, 0, 1);
  const red = Math.round(((hA >> 16) & 255) * (1 - r) + ((hB >> 16) & 255) * r);
  const grn = Math.round(((hA >> 8) & 255) * (1 - r) + ((hB >> 8) & 255) * r);
  const blu = Math.round((hA & 255) * (1 - r) + (hB & 255) * r);
  return ((red & 255) << 16) | ((grn & 255) << 8) | (blu & 255);
}

function createGuanPalette(opts) {
  const src = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const jet = normalizeHexNumber(src.primary, 0x1b1a22);
  const slate = normalizeHexNumber(src.secondary, 0x4f4c60);
  const vermilion = normalizeHexNumber(src.accent, 0xb6322b);
  const guanBrass = normalizeHexNumber(src.metal, 0xe2b955);
  const celadon = 0x5f9e93;
  const darkRoot = scaleLinearHex(jet, 0.56);

  return {
    primary: hexNumberToString(jet),
    secondary: hexNumberToString(slate),
    accent: hexNumberToString(vermilion),
    metal: hexNumberToString(guanBrass),
    hairTones: [
      darkRoot,
      mixColor(darkRoot, jet, 0.5),
      jet,
      mixColor(jet, slate, 0.3),
      mixColor(jet, slate, 0.6),
      slate,
      mixColor(slate, 0x7a7691, 0.45),
    ],
    brassTones: [
      scaleLinearHex(guanBrass, 0.62),
      guanBrass,
      mixColor(guanBrass, 0xfae6a5, 0.55),
      scaleLinearHex(guanBrass, 0.84),
    ],
    ribbonTones: [
      scaleLinearHex(vermilion, 0.64),
      vermilion,
      mixColor(vermilion, 0xe26253, 0.45),
      mixColor(vermilion, 0xf08c7a, 0.4),
    ],
    jadeTones: [
      scaleLinearHex(celadon, 0.72),
      celadon,
      mixColor(celadon, 0xa8e0d4, 0.5),
    ],
  };
}

function collidesHeroBody(x, y, z) {
  if (y >= 157 && y <= 183) {
    const ux = (x + 0.5) / 11.7;
    const uy = (y - 170.2) / 13.7;
    const uz = (z + 0.9) / 13.8;
    if (ux * ux + uy * uy + uz * uz < 1.0) return true;
    const fx = (x + 0.5) / 11.2;
    const fy = (y - 173.0) / 11.2;
    const fz = (z + 1.0) / 13.4;
    if (fx * fx + fy * fy + fz * fz < 1.12) return true;
    if (y === 181 && x >= -2 && x <= 0 && z >= 7 && z <= 9) return true;
  }
  if (y >= 144 && y <= 159) {
    const nx = (x + 0.5) / 6.7;
    const nz = (z + 2.5) / 5.7;
    if (nx * nx + nz * nz < 1.0) return true;
  }
  if (y >= 115 && y <= 149 && x >= -19 && x <= 18 && z >= -11.5 && z <= 10.5) return true;
  if (y >= 98 && y <= 115 && x >= -16 && x <= 15 && z >= -10.5 && z <= 8.5) return true;
  return false;
}

function pickBone(y) {
  if (y >= 157) return { bone: 'head', region: 'HEAD' };
  if (y >= 144) return { bone: 'neck', region: 'NECK' };
  return { bone: 'chest', region: 'BACK' };
}

function buildTopknotVoxels(pal, lowCap) {
  const dict = new Map();
  const add = (x, y, z, color, material) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (iy < 0 || collidesHeroBody(ix, iy, iz)) return;
    const { bone, region } = pickBone(iy);
    dict.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color, material, bone, region });
  };

  const cx = -0.5;
  const cy = 171.2;
  const cz = -1.2;
  const capRy = lowCap ? 15.0 : 16.0;

  // 1. Slicked-back martial skull cap with clear forehead
  for (let y = 161; y <= Math.ceil(cy + capRy + 1); y += 1) {
    for (let z = -17; z <= 15; z += 1) {
      for (let x = -15; x <= 14; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dz = z - cz;
        if ((dx / 10.8) ** 2 + (dy / 12.6) ** 2 + (dz / 12.4) ** 2 < 1.0) continue;
        if ((dx / 14.2) ** 2 + (dy / capRy) ** 2 + (dz / 15.4) ** 2 > 1.0) continue;
        if (dz > 1.8 && dy < 7.8 - 0.045 * dx * dx) continue;
        if (z >= 12 && y >= 177 && y <= 180) continue;
        if (y < 164 && z > -2) continue;

        const block = (Math.floor((x + 20) / 2) + Math.floor(y / 3)) % 2;
        const band = Math.round(clamp((y - 161) / 22, 0, 1) * 5) + block;
        add(x, y, z, pal.hairTones[clamp(band, 0, pal.hairTones.length - 1)], 'silk');
      }
    }
  }

  // 2. Razor-tapered temple sideburns framing jaw cleanly
  for (const sgn of [-1, 1]) {
    for (let i = 0; i <= 10; i += 1) {
      const f = i / 10;
      const sx = cx + sgn * 11.4;
      const sy = 170.0 - f * 9.0;
      const sz = 1.5 - f * 1.2;
      add(sx, sy, sz, pal.hairTones[clamp(2 + Math.round((1 - f) * 2), 0, pal.hairTones.length - 1)], 'silk');
      add(sx + sgn * 0.5, sy, sz - 1, pal.hairTones[1], 'silk');
    }
  }

  // 3. Vertical martial topknot & flanged antique-brass guan coronet
  const knotStartY = lowCap ? 182 : 183;
  const knotHeight = lowCap ? 8 : 16;
  const kz = -2.2;
  for (let ky = 0; ky <= knotHeight; ky += 1) {
    const f = ky / Math.max(1, knotHeight);
    const radius = 4.6 + Math.sin(f * Math.PI) * 1.5 - f * 0.9;
    const isCoronet = ky >= 1 && ky <= 5;
    const isFlange = ky === 1 || ky === 5;
    for (let a = 0; a < 36; a += 1) {
      const ang = (a / 36) * Math.PI * 2;
      const cosA = Math.cos(ang);
      const sinA = Math.sin(ang);
      for (let dr = 0; dr <= Math.ceil(radius + (isFlange ? 1.2 : 0)); dr += 1) {
        if (isCoronet && dr >= radius - 1.0) {
          const bRad = isFlange ? radius + 0.9 : radius + 0.1;
          if (dr <= bRad) {
            const bi = clamp(Math.round((sinA + 1) * 1.5), 0, pal.brassTones.length - 1);
            add(cx + cosA * dr, knotStartY + ky, kz + sinA * dr, pal.brassTones[bi], 'brass');
          }
        } else if (dr <= radius) {
          const hi = clamp(2 + Math.round(f * 4) + (dr > radius - 1.5 ? 1 : 0), 0, pal.hairTones.length - 1);
          add(cx + cosA * dr, knotStartY + ky, kz + sinA * dr, pal.hairTones[hi], 'silk');
        }
      }
    }
  }

  // 4. Horizontal brass hairpin (zan) piercing the guan coronet with celadon-glaze endcaps
  const pinY = knotStartY + 3;
  for (let px = -12; px <= 12; px += 1) {
    const isTip = Math.abs(px) >= 10;
    if (isTip) {
      for (let oy = -1; oy <= 1; oy += 1) {
        for (let oz = -1; oz <= 1; oz += 1) {
          if (Math.abs(oy) + Math.abs(oz) > 1) continue;
          const ji = clamp(oy + 1, 0, pal.jadeTones.length - 1);
          add(cx + px, pinY + oy, kz + oz, pal.jadeTones[ji], 'glaze');
        }
      }
    } else {
      add(cx + px, pinY, kz, pal.brassTones[2], 'brass');
      add(cx + px, pinY, kz + 1, pal.brassTones[1], 'brass');
    }
  }

  // 5. Rear crimson ribbon bridge firmly uniting topknot base to nape skull cap
  for (let by = knotStartY + 2; by >= 171; by -= 1) {
    const t = (knotStartY + 2 - by) / Math.max(1, knotStartY + 2 - 171);
    const bz = kz - 4.0 - t * 9.5;
    for (let ox = -2; ox <= 2; ox += 1) {
      add(cx + ox, by, bz, pal.ribbonTones[1], 'fabric');
      add(cx + ox, by, bz + 1, pal.ribbonTones[0], 'fabric');
    }
  }

  // 6. Twin vermilion silk ribbons anchored directly into rear ribbon bridge & fluttering backward
  for (const side of [-1, 1]) {
    const ribbonLen = lowCap ? 32 : 52;
    for (let i = 0; i <= ribbonLen; i += 1) {
      const t = i / ribbonLen;
      const rx = cx + side * (1.8 + t * 6.0 + Math.sin(t * Math.PI * 2.1 + (side > 0 ? 0.4 : 0)) * 1.4);
      const ry = (knotStartY + 1) - (t ** 1.12) * (lowCap ? 20 : 38);
      const rz = -6.2 - Math.sin(Math.min(1, t * 1.8) * Math.PI * 0.5) * 19.5 - t * 4.5;
      for (let w = -1; w <= 1; w += 1) {
        const ri = clamp(Math.floor(i / 6) % pal.ribbonTones.length, 0, pal.ribbonTones.length - 1);
        add(rx + w * 0.75, ry, rz, pal.ribbonTones[ri], 'fabric');
      }
      if (t < 0.25) {
        add(rx, ry, rz + 1, pal.ribbonTones[0], 'fabric');
      }
    }
  }

  return keepMainShell26(dict);
}

function keepMainShell26(voxMap) {
  const items = [...voxMap.values()];
  if (items.length === 0) return items;
  const lookup = new Map();
  for (let i = 0; i < items.length; i += 1) {
    lookup.set(`${items[i].x},${items[i].y},${items[i].z}`, i);
  }
  const vis = new Uint8Array(items.length);
  let largest = [];
  for (let i = 0; i < items.length; i += 1) {
    if (vis[i]) continue;
    const stack = [i];
    vis[i] = 1;
    const group = [];
    while (stack.length > 0) {
      const id = stack.pop();
      const pt = items[id];
      group.push(pt);
      for (let dz = -1; dz <= 1; dz += 1) {
        for (let dy = -1; dy <= 1; dy += 1) {
          for (let dx = -1; dx <= 1; dx += 1) {
            if (dx === 0 && dy === 0 && dz === 0) continue;
            const n = lookup.get(`${pt.x + dx},${pt.y + dy},${pt.z + dz}`);
            if (n !== undefined && !vis[n]) {
              vis[n] = 1;
              stack.push(n);
            }
          }
        }
      }
    }
    if (group.length > largest.length) largest = group;
  }
  return largest;
}

function serializeWearable(voxels) {
  const split = { head: [], neck: [], chest: [] };
  for (const v of voxels) {
    if (split[v.bone]) split[v.bone].push(v);
  }
  const wearableParts = [];
  for (const bone of ['head', 'neck', 'chest']) {
    if (split[bone].length > 0) wearableParts.push({ bone, voxels: split[bone] });
  }
  return {
    id: SPEC_ID,
    name: SPEC_ID,
    voxelSizeMeters: VOX_SIZE,
    hostSlot: 'hair',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'body_cage_8head_v1',
    mountSlot: 'hair',
    layer: 1,
    occludesBodyRegions: [],
    wearableParts,
  };
}

function rasterizeGrid(voxels, lodLevel) {
  let loX = Infinity, loY = Infinity, loZ = Infinity;
  let hiX = -Infinity, hiY = -Infinity, hiZ = -Infinity;
  for (const v of voxels) {
    if (v.x < loX) loX = v.x;
    if (v.y < loY) loY = v.y;
    if (v.z < loZ) loZ = v.z;
    if (v.x > hiX) hiX = v.x;
    if (v.y > hiY) hiY = v.y;
    if (v.z > hiZ) hiZ = v.z;
  }
  const factor = lodLevel >= 1 ? 2 : 1;
  const grid = new VoxelCraftGrid(
    Math.max(4, Math.ceil((hiX - loX + 1) / factor) + 2),
    Math.max(4, Math.ceil((hiY - loY + 1) / factor) + 2),
    Math.max(4, Math.ceil((hiZ - loZ + 1) / factor) + 2),
    { voxelSizeMeters: VOX_SIZE * factor, materialKeys: MAT_PALETTE }
  );
  for (const v of voxels) {
    const idx = MAT_PALETTE.indexOf(v.material) + 1;
    if (idx >= 1) {
      grid.set(
        Math.floor((v.x - loX) / factor) + 1,
        Math.floor((v.y - loY) / factor) + 1,
        Math.floor((v.z - loZ) / factor) + 1,
        v.color,
        idx
      );
    }
  }
  return grid;
}

export function build(options = {}) {
  const opt = options && typeof options === 'object' ? options : {};
  const variant = COEX_MODES.includes(opt.hairVariant) ? opt.hairVariant : 'hair.default';
  const lowCap = variant !== 'hair.default';
  const pal = createGuanPalette(opt);
  const voxels = buildTopknotVoxels(pal, lowCap);
  const wearable = serializeWearable(voxels);

  if (opt.mode === 'wearable') {
    return wearable;
  }

  const lodLevel = opt.lodLevel >= 1 || opt.lod >= 1 ? 1 : 0;
  const grid = rasterizeGrid(voxels, lodLevel);
  const handle = buildCraftAssetHandle(SPEC_ID, grid, {
    lodLevel,
    id: SPEC_ID,
    entryId: SPEC_ID,
    slot: 'hair',
    hostSlot: 'hair',
    mountSlot: 'hair',
    mountSlots: ['hair'],
    layer: 1,
    hairVariant: variant,
    materialId: 'silk',
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOX_SIZE },
  });

  return {
    ...handle,
    stats: {
      ...(handle.stats || {}),
      drawBatches: Math.max(1, Math.min(4, handle.stats?.drawCalls || MAT_PALETTE.length)),
    },
    wearable,
    grid,
    materialKeys: MAT_PALETTE,
    dyePalette: pal,
    garmentMeta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOX_SIZE },
    meta: { ...ASSET_ENTRY, hairVariant: variant, voxelSizeMeters: VOX_SIZE },
  };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
