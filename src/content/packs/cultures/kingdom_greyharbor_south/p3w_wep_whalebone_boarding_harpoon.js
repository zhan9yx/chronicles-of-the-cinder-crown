/**
 * @file src/content/packs/cultures/kingdom_greyharbor_south/p3w_wep_whalebone_boarding_harpoon.js
 * Wave P3A29 - Portable Weapon (AtomicSpec v1 `item`):
 * `c3_gh_wep_whalebone_boarding_harpoon` - 鲸骨登船鱼叉
 * (Whalebone Boarding Harpoon).
 *
 * Sculpted at 8mm voxel resolution (<= 0.009m, ~1.84m Greyharbor naval boarding harpoon
 * resting directly on its forged iron butt ferrule at Y = 0 - NO welded display base):
 *  - Carved ivory-white whalebone twin-winged barbed harpoon head with serrated inner
 *    fluke teeth, scrimshaw wave notches, and pierced bone lashing eyelet.
 *  - Riveted forged-iron socket sleeve with twin shaft langet straps (`metallic_forged`)
 *    and burnished brass anchor-shackle ring (`黄铜船锚环`) mounted at the collar.
 *  - Oil-darkened naval teak long shaft with hemp rope grip bindings and a braided hemp
 *    boarding lanyard coil slung neatly from the brass anchor ring.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_gh_wep_whalebone_boarding_harpoon';
export const entryId = id;

const VS = 0.008; // 8mm naval craftsmanship (<= 0.009m)
const DIM_X = 44; // 0.352m grid span
const DIM_Y = 236; // 1.888m grid span
const DIM_Z = 28; // 0.224m grid span
const CX = 22;
const CZ = 14;

const MAT_METAL = 'iron';
const MAT_BRASS = 'brass';
const MAT_TIMBER = 'timber';
const MAT_ROPE = 'fabric';
const MAT_BONE = 'plaster';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.248, 1.848, 0.072]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'harpoon',
      'polearm',
      'greyharbor',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function pickPalette(palette, t) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(t * palette.length)));
  return palette[idx];
}

// Carved ivory-white whalebone shades
const BONE_GROOVE = 0x8d7b62;
const BONE_AGED = 0xb8a588;
const BONE_MID = 0xd6c7ad;
const BONE_LIGHT = 0xe8dec8;
const BONE_IVORY = 0xf4eee0;
const BONE_PAL = [BONE_AGED, BONE_MID, BONE_LIGHT, BONE_IVORY];

// Oil-darkened naval teak shaft shades
const TEAK_DEEP = 0x382214;
const TEAK_DARK = 0x4d301c;
const TEAK_MID = 0x664126;
const TEAK_WARM = 0x7d5131;
const TEAK_LIGHT = 0x91613d;
const TEAK_PAL = [TEAK_DEEP, TEAK_DARK, TEAK_MID, TEAK_WARM, TEAK_LIGHT];

// Braided maritime hemp rope shades
const ROPE_CREVICE = 0x7a6340;
const ROPE_DARK = 0x997f54;
const ROPE_MID = 0xb89c6d;
const ROPE_LIGHT = 0xd1b88a;
const ROPE_PAL = [ROPE_DARK, ROPE_MID, ROPE_LIGHT];

// Forged salt-weathered iron shades
const IRON_DARK = 0x262b32;
const IRON_MID = 0x39414c;
const IRON_LIGHT = 0x525d6b;
const IRON_SPEC = 0x6f7c8c;
const IRON_PAL = [IRON_DARK, IRON_MID, IRON_LIGHT, IRON_SPEC];

// Burnished maritime brass shades
const BRASS_DARK = 0x8f6b24;
const BRASS_MID = 0xbd9338;
const BRASS_BRIGHT = 0xdeb654;
const BRASS_SPEC = 0xf2d279;
const BRASS_PAL = [BRASS_DARK, BRASS_MID, BRASS_BRIGHT, BRASS_SPEC];

function sculptHarpoon(g) {
  // ---------------------------------------------------------------------------
  // 1. Forged Iron Butt Ferrule & Deck-Spike (`y = 0..15`, resting on Y = 0)
  //    NO welded base or pedestal
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 15; y++) {
    let r = 2.4;
    if (y === 0) r = 1.1;
    else if (y === 1) r = 1.45;
    else if (y <= 4) r = 1.7 + (y - 1) * 0.2;
    else if (y === 8 || y === 15) r = 2.75; // raised iron/brass collar rings
    else r = 2.38;

    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);
        if (y === 15 || (y === 8 && (Math.abs(dx) === 2 || Math.abs(dz) === 2))) {
          g.set(x, y, z, pickPalette(BRASS_PAL, 0.35 + n * 0.6), MAT_BRASS);
        } else {
          g.set(x, y, z, pickPalette(IRON_PAL, 0.2 + n * 0.7), MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Oiled Naval Teak Long Shaft (`浸油柚木长柄`, y = 16..158)
  //    with twin hemp rope grip bindings & brass-riveted iron langet straps
  // ---------------------------------------------------------------------------
  for (let y = 16; y <= 158; y++) {
    const inLowerRope = y >= 40 && y <= 62;
    const inUpperRope = y >= 94 && y <= 122;
    const inRope = inLowerRope || inUpperRope;
    const isRopeWhip =
      y === 40 || y === 62 || y === 94 || y === 122;

    let baseR = 2.25;
    if (y >= 140) baseR = 2.25 + ((y - 140) / 18) * 0.45;
    if (inRope) baseR += 0.42;

    const rCeil = Math.ceil(baseR + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > baseR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Twin forged iron langet straps descending from the socket (y = 128..154)
        const onLanget =
          y >= 128 &&
          y <= 154 &&
          Math.abs(dz) <= 1 &&
          Math.abs(dx) >= Math.floor(baseR - 0.35);

        if (onLanget) {
          const isBrassRivet = dz === 0 && (y === 132 || y === 140 || y === 148);
          if (isBrassRivet) {
            g.set(x, y, z, BRASS_SPEC, MAT_BRASS);
          } else {
            g.set(x, y, z, pickPalette(IRON_PAL, 0.25 + n * 0.65), MAT_METAL);
          }
        } else if (isRopeWhip && dist >= baseR - 0.9) {
          // Burnished brass whipping ring framing each rope grip
          g.set(x, y, z, pickPalette(BRASS_PAL, 0.3 + n * 0.65), MAT_BRASS);
        } else if (inRope) {
          // Tightly wound helical hemp rope strands
          const ang = Math.atan2(dz, dx);
          const coil = ((y * 0.72 + (ang / Math.PI) * 1.0) % 2.1 + 2.1) % 2.1;
          const twist = ((y * 1.4 - (ang / Math.PI) * 3.0) % 2.0 + 2.0) % 2.0;
          if (coil < 0.38) {
            g.set(x, y, z, ROPE_CREVICE, MAT_ROPE);
          } else {
            const shade = twist < 0.8 ? 0.2 + n * 0.4 : 0.5 + n * 0.5;
            g.set(x, y, z, pickPalette(ROPE_PAL, shade), MAT_ROPE);
          }
        } else {
          // Oiled naval teak grain
          const grain = Math.sin(y * 0.15 + dx * 1.3 - dz * 0.9) * 0.5 + 0.5;
          g.set(x, y, z, pickPalette(TEAK_PAL, grain * 0.65 + n * 0.35), MAT_TIMBER);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Forged Iron Socket Sleeve (`锻铁固定套筒`, y = 152..174)
  //    clamping the base of the carved whalebone harpoon head
  // ---------------------------------------------------------------------------
  for (let y = 152; y <= 174; y++) {
    const t = (y - 152) / 22;
    let rx = 2.95 + Math.sin(t * Math.PI) * 0.65;
    let rz = 2.85 + Math.sin(t * Math.PI) * 0.45;
    if (y === 153 || y === 163 || y === 173) {
      rx += 0.4;
      rz += 0.4;
    }
    const xCeil = Math.ceil(rx + 0.5);
    const zCeil = Math.ceil(rz + 0.5);

    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        const nx = dx / rx;
        const nz = dz / rz;
        if (nx * nx + nz * nz > 1.0) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        const isBrassBand = y === 153 || y === 173;
        const isRivet =
          (y === 158 || y === 168) &&
          (Math.abs(dz) >= Math.floor(rz - 0.5) && Math.abs(dx) <= 1);

        if (isBrassBand || isRivet) {
          g.set(x, y, z, pickPalette(BRASS_PAL, 0.35 + n * 0.6), MAT_BRASS);
        } else {
          g.set(x, y, z, pickPalette(IRON_PAL, 0.2 + n * 0.72), MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Burnished Brass Anchor-Shackle Ring (`黄铜船锚环`) on +X side of socket
  //    plus a miniature decorative anchor crossbar & shackle lug
  // ---------------------------------------------------------------------------
  // Iron lug bracket protruding on +X at y = 160..164
  for (let dx = 3; dx <= 6; dx++) {
    for (let y = 161; y <= 163; y++) {
      g.set(CX + dx, y, CZ, IRON_LIGHT, MAT_METAL);
      if (dx <= 5) {
        g.set(CX + dx, y, CZ - 1, IRON_MID, MAT_METAL);
        g.set(CX + dx, y, CZ + 1, IRON_MID, MAT_METAL);
      }
    }
  }

  // Brass anchor-ring torus centered at (CX + 8.5, 162, CZ), radius 3.4 in XY plane
  const ringCx = CX + 8.5;
  const ringCy = 162;
  const ringR = 3.3;
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const rx = Math.round(ringCx + Math.cos(ang) * ringR);
    const ry = Math.round(ringCy + Math.sin(ang) * ringR);
    const col = a % 6 === 0 ? BRASS_SPEC : (a % 2 === 0 ? BRASS_BRIGHT : BRASS_MID);
    g.set(rx, ry, CZ, col, MAT_BRASS);
    if (a % 3 === 0) {
      g.set(rx, ry, CZ + 1, BRASS_DARK, MAT_BRASS);
    }
  }
  // Miniature anchor stock bar across the brass ring hub
  for (let dy = -2; dy <= 2; dy++) {
    g.set(Math.round(ringCx), ringCy + dy, CZ, BRASS_SPEC, MAT_BRASS);
  }
  g.set(Math.round(ringCx) - 1, ringCy + 1, CZ, BRASS_BRIGHT, MAT_BRASS);
  g.set(Math.round(ringCx) + 1, ringCy + 1, CZ, BRASS_BRIGHT, MAT_BRASS);

  // ---------------------------------------------------------------------------
  // 5. Braided Hemp Boarding Lanyard Coil (`缠绕麻绳索圈`)
  //    Slung from the brass anchor ring down alongside the upper shaft (y = 110..159)
  // ---------------------------------------------------------------------------
  // Two nested hanging rope loops slung from (CX + 9, 159, CZ) down to y = 112
  const loops = [
    { xCenter: CX + 7.2, yTop: 159, yBot: 112, xRad: 3.4, zOff: 0.4, zWave: 2.2 },
    { xCenter: CX + 6.4, yTop: 158, yBot: 118, xRad: 2.8, zOff: -0.6, zWave: -2.0 },
  ];
  for (const lp of loops) {
    const yMid = (lp.yTop + lp.yBot) * 0.5;
    const yRad = (lp.yTop - lp.yBot) * 0.5;
    for (let a = 0; a < 120; a++) {
      const ang = (a / 120) * Math.PI * 2;
      const px = lp.xCenter + Math.cos(ang) * lp.xRad;
      const py = yMid + Math.sin(ang) * yRad;
      const pz = CZ + lp.zOff + Math.sin(ang * 2) * lp.zWave;

      // Skip inner part that clips straight through shaft core
      if (Math.hypot(px - CX, pz - CZ) < 2.3) continue;

      const gx = Math.round(px);
      const gy = Math.round(py);
      const gz = Math.round(pz);
      const twist = a % 4;
      const col = twist === 0 ? ROPE_CREVICE : twist === 2 ? ROPE_LIGHT : ROPE_MID;
      g.set(gx, gy, gz, col, MAT_ROPE);
      // Give the hemp rope natural 2-voxel braided thickness
      if (a % 2 === 0) {
        g.set(gx, gy, gz + (lp.zOff >= 0 ? 1 : -1), ROPE_DARK, MAT_ROPE);
      }
    }
  }
  // Whipped hitch knot binding the rope to the brass ring
  for (let dx = 7; dx <= 10; dx++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dy) + Math.abs(dz) > 1) continue;
        g.set(CX + dx, 158 + dy, CZ + dz, (dx + dy) % 2 === 0 ? ROPE_LIGHT : ROPE_DARK, MAT_ROPE);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Carved Ivory-White Whalebone Barbed Twin-Wing Harpoon Head
  //    (`精雕象牙白鲸骨倒钩双翼枪头`, y = 172..230 => 1.848m total height)
  // ---------------------------------------------------------------------------
  // 6a. Central tapered whalebone spearhead blade & raised marrow spine
  for (let y = 172; y <= 230; y++) {
    const t = (y - 172) / 58; // 0 at socket -> 1 at razor bone tip

    // Profile width of main spearhead body
    let halfW;
    if (y < 184) {
      // Narrow neck emerging from forged iron socket
      halfW = 2.4 + ((y - 172) / 12) * 1.4;
    } else if (y < 204) {
      // Broad leaf-shaped harpoon blade waist
      const u = (y - 184) / 20;
      halfW = 3.8 + Math.sin(u * Math.PI * 0.75) * 3.8;
    } else {
      // Long tapering thrusting spear point to y = 230
      const u = (y - 204) / 26;
      halfW = Math.max(0.5, 6.5 * Math.pow(1 - u, 1.15));
    }

    // Thickness tapers from 2.8 at socket to sharp bevel at edges and tip
    const maxThick = Math.max(0.65, 2.75 * (1 - t * 0.72));
    const xCeil = Math.ceil(halfW + 0.5);

    for (let dx = -xCeil; dx <= xCeil; dx++) {
      const adx = Math.abs(dx);
      if (adx > halfW) continue;

      // Pierced lashing eyelet hole through lower bone neck (y = 178..183)
      if (y >= 178 && y <= 183 && Math.hypot(dx, y - 180.5) <= 1.35) continue;

      const edgeRatio = adx / Math.max(0.5, halfW);
      const localThick = maxThick * (1 - edgeRatio * 0.78);
      const zSpan = Math.max(0, Math.round(localThick));

      for (let dz = -zSpan; dz <= zSpan; dz++) {
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Raised ivory central ridge & razor honed whalebone edges
        const isCenterRidge = adx <= 1 && Math.abs(dz) === zSpan;
        const isEdge = edgeRatio > 0.76 || y >= 224;
        // Scrimshaw carved maritime chevron grooves along mid-blade
        const isScrimshaw =
          y >= 188 &&
          y <= 214 &&
          Math.abs(dz) === zSpan &&
          adx >= 1 &&
          adx <= 3 &&
          ((y - adx) % 5 === 0);

        if (isScrimshaw) {
          g.set(x, y, z, BONE_GROOVE, MAT_BONE);
        } else if (isEdge || isCenterRidge) {
          g.set(x, y, z, n > 0.3 ? BONE_IVORY : BONE_LIGHT, MAT_BONE);
        } else {
          // Subtle longitudinal fibrous whalebone grain
          const grain = Math.sin(y * 0.22 + dx * 1.5) * 0.5 + 0.5;
          g.set(x, y, z, pickPalette(BONE_PAL, grain * 0.55 + n * 0.45), MAT_BONE);
        }
      }
    }
  }

  // 6b. Sweeping Carved Whalebone Twin Rear-Facing Boarding Barbs (`倒钩双翼`)
  //     Curving outward and downward from y = 208 down to y = 178 (spanning +/- 14.5 voxels)
  for (const side of [-1, 1]) {
    // Primary upper wing barb curving out from (CX + side*5, 208) to sharp hook tip (CX + side*15, 179)
    for (let i = 0; i <= 56; i++) {
      const f = i / 56; // 0 at shoulder -> 1 at sharp rear hook tip
      const wy = 208 - f * 29;
      // Graceful whale-fluke S-curve outward
      const wx = CX + side * (4.5 + Math.pow(f, 0.72) * 10.5 - Math.sin(f * Math.PI) * 0.8);
      // Wing cross-section width tapers cleanly to a needle-sharp barb point
      const wingW = Math.max(0.55, (1 - f) * 3.2 + Math.sin(f * Math.PI) * 0.9);
      const wingZ = Math.max(0.5, (1 - f * 0.75) * 1.75);

      const xSpan = Math.ceil(wingW);
      const zSpan = Math.max(0, Math.round(wingZ));

      for (let ox = -xSpan; ox <= xSpan; ox++) {
        if (Math.abs(ox) > wingW) continue;
        // Serrated inner tooth notches along the trailing underside of each wing
        const isInner = ox * side < 0;
        if (isInner && f > 0.22 && f < 0.82 && i % 9 === 0 && Math.abs(ox) >= wingW - 1.1) {
          continue;
        }
        const gx = Math.round(wx + ox);
        const gy = Math.round(wy);
        for (let dz = -zSpan; dz <= zSpan; dz++) {
          const gz = CZ + dz;
          const n = hash3(gx, gy, gz);
          const isOuterEdge = ox * side > wingW - 1.1 || f > 0.86;
          const isGroove = Math.abs(dz) === zSpan && Math.abs(ox) <= 0.6 && i % 7 === 0 && f < 0.75;
          if (isGroove) {
            g.set(gx, gy, gz, BONE_GROOVE, MAT_BONE);
          } else if (isOuterEdge) {
            g.set(gx, gy, gz, BONE_IVORY, MAT_BONE);
          } else {
            g.set(gx, gy, gz, pickPalette(BONE_PAL, 0.25 + n * 0.7), MAT_BONE);
          }
        }
      }
    }

    // Secondary smaller serrated spur barb higher up on the spearhead (y = 216 -> 209)
    for (let i = 0; i <= 14; i++) {
      const f = i / 14;
      const sx = Math.round(CX + side * (3.2 + f * 5.2));
      const sy = Math.round(216 - f * 7.2);
      g.set(sx, sy, CZ, f > 0.6 ? BONE_IVORY : BONE_LIGHT, MAT_BONE);
      if (f < 0.65) {
        g.set(sx, sy + 1, CZ, BONE_MID, MAT_BONE);
        g.set(sx, sy, CZ + 1, BONE_AGED, MAT_BONE);
        g.set(sx, sy, CZ - 1, BONE_AGED, MAT_BONE);
      }
    }
  }
}

function alignFloorToZero(handle) {
  const root = handle?.mesh ?? handle?.group ?? handle;
  if (!root || !root.isObject3D) return;
  if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  let minY = Infinity;
  const visit = (node) => {
    if (!node) return;
    const pos = node.geometry?.attributes?.position?.array;
    if (pos && pos.length >= 3) {
      const e = node.matrixWorld?.elements;
      if (e && e.length === 16) {
        const e1 = e[1], e5 = e[5], e9 = e[9], e13 = e[13];
        for (let i = 0; i < pos.length; i += 3) {
          const wy = e1 * pos[i] + e5 * pos[i + 1] + e9 * pos[i + 2] + e13;
          if (wy < minY) minY = wy;
        }
      } else {
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < minY) minY = pos[i];
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) visit(node.children[i]);
    }
  };
  visit(root);
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6 && root.position) {
    root.position.y -= minY;
    if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['iron'];
  g._matIndexByKey = new Map([['iron', 1]]);

  sculptHarpoon(g);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  entryId,
  name: '鲸骨登船鱼叉',
  englishName: 'Whalebone Boarding Harpoon',
  category: 'weapon',
  subcategory: 'harpoon',
  culture: 'kingdom_greyharbor_south',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
