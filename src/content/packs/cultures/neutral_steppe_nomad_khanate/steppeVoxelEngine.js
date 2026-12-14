/**
 * @file src/content/packs/cultures/neutral_steppe_nomad_khanate/steppeVoxelEngine.js
 * V2 VoxelCraftKernel adapter (26-neighbor 4-corner Baked Vertex AO + directional shading),
 * tiered circular/octagonal Golden-Tent ger dome builder, dual-channel garment dye resolver,
 * unit-quaternion rig socket helpers, and 6-connected zero-floating-voxel verifier for
 * `pack_c3_culture_steppe_nomad_khanate` (`domain: 'cultures'`).
 *
 * Strict hygiene:
 * - Relative imports restricted to `../../../../registry/PolymorphicBaseClasses.js` and
 *   `../../../../core/VoxelCraftKernel.js`.
 * - Zero Unicode emoji, zero spaced middle-dot strings, zero smooth Three.js primitives.
 */

import {
  PROSPERITY_STATES,
  normalizeProsperityState,
} from '../../../../registry/PolymorphicBaseClasses.js';
import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export { lerpColorHex, shadeColorHex };

export const MAT_MATTE = 0;
export const MAT_METAL = 1;
export const MAT_EMISSIVE = 2;

export const CH_EMPTY = 0;
export const CH_PRIMARY = 1;
export const CH_SECONDARY = 2;
export const CH_FIXED = 3;

export const STEPPE_PALETTE = Object.freeze({
  stoneBaseA: 0x6b5f50,
  stoneBaseB: 0x574c40,
  stoneTrim: 0x877966,
  earthFloorA: 0x7a6b58,
  earthFloorB: 0x685a49,
  birchWhite: 0xdccfbc,
  birchCarved: 0xc2ae91,
  cedarDark: 0x573a24,
  cedarWarm: 0x785133,
  feltCream: 0xe6ddd0,
  feltWarm: 0xd1c4b2,
  feltShadow: 0xb8aa97,
  madderRed: 0x8f332a,
  safflowerRust: 0xb54b35,
  steppeOchre: 0xc7923e,
  turquoiseInlay: 0x3b827d,
  gildedGold: 0xd4a446,
  agedBronze: 0x9c763c,
  sterlingSilver: 0xd4dce6,
  forgedSteel: 0x9aa3ad,
  darkIron: 0x434852,
  whiteJade: 0xe6f0e8,
  sableFur: 0x362820,
  oxhideLeather: 0x63412c,
  roastCrust: 0x9e5227,
  roastGlaze: 0xc96e32,
  roastMeat: 0x6e3218,
  herbGreen: 0x587a42,
  kumisCream: 0xf2eadc,
  hearthGlow: 0xffba52,
  mossSteppe: 0x636e45,
  charredWood: 0x241d18,
  rubbleStone: 0x5e5347,
  emberGlow: 0xff661a,
  mustangCoat: 0x8f623b,
  mustangDark: 0x6e4829,
  mustangLight: 0xb08054,
  mustangMane: 0x261e19,
  mustangHoof: 0x38322e,
});

function round6(n) {
  const v = Math.round(Number(n) * 1e6) / 1e6;
  return Object.is(v, -0) ? 0 : v;
}

function round3(n) {
  const v = Math.round(Number(n) * 1000) / 1000;
  return Object.is(v, -0) ? 0 : v;
}

export function hashSteppe3(x, y, z) {
  let h = (Math.imul(x | 0, 73856093) ^ Math.imul(y | 0, 19349663) ^ Math.imul(z | 0, 83492791)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

export function parseDyeHex(rawHex, fallbackHex) {
  if (typeof rawHex === 'number' && Number.isFinite(rawHex)) {
    return (Math.trunc(rawHex) & 0xffffff) >>> 0;
  }
  if (typeof rawHex === 'string') {
    const clean = rawHex.trim().replace(/^#/, '').replace(/^0x/i, '');
    if (/^[0-9a-fA-F]{6}$/.test(clean)) {
      return (Number.parseInt(clean, 16) & 0xffffff) >>> 0;
    }
  }
  return (Number(fallbackHex) & 0xffffff) >>> 0;
}

export function scaleRgbHex(hex, factor) {
  const r = Math.max(3, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(3, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(3, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

export function eulerToUnitQuat(rx = 0, ry = 0, rz = 0) {
  const cx = Math.cos(rx * 0.5);
  const sx = Math.sin(rx * 0.5);
  const cy = Math.cos(ry * 0.5);
  const sy = Math.sin(ry * 0.5);
  const cz = Math.cos(rz * 0.5);
  const sz = Math.sin(rz * 0.5);

  const qx = sx * cy * cz + cx * sy * sz;
  const qy = cx * sy * cz - sx * cy * sz;
  const qz = cx * cy * sz + sx * sy * cz;
  const qw = cx * cy * cz - sx * sy * sz;
  const len = Math.hypot(qx, qy, qz, qw) || 1;

  return Object.freeze({
    x: round6(qx / len),
    y: round6(qy / len),
    z: round6(qz / len),
    w: round6(qw / len),
  });
}

export function composeMat4Tuple(pos, quat, scale = { x: 1, y: 1, z: 1 }) {
  const { x, y, z, w } = quat;
  const x2 = x + x;
  const y2 = y + y;
  const z2 = z + z;
  const xx = x * x2;
  const xy = x * y2;
  const xz = x * z2;
  const yy = y * y2;
  const yz = y * z2;
  const zz = z * z2;
  const wx = w * x2;
  const wy = w * y2;
  const wz = w * z2;

  return Object.freeze([
    round6((1 - (yy + zz)) * scale.x),
    round6((xy + wz) * scale.x),
    round6((xz - wy) * scale.x),
    0,
    round6((xy - wz) * scale.y),
    round6((1 - (xx + zz)) * scale.y),
    round6((yz + wx) * scale.y),
    0,
    round6((xz + wy) * scale.z),
    round6((yz - wx) * scale.z),
    round6((1 - (xx + yy)) * scale.z),
    0,
    round6(pos.x),
    round6(pos.y),
    round6(pos.z),
    1,
  ]);
}

export function createSocketTransform(socketId, parentBoneId, pos = { x: 0, y: 0, z: 0 }, eulerRad = [0, 0, 0]) {
  const position = Object.freeze({
    x: round3(pos.x ?? 0),
    y: round3(pos.y ?? 0),
    z: round3(pos.z ?? 0),
  });
  const rotation = eulerToUnitQuat(eulerRad[0] ?? 0, eulerRad[1] ?? 0, eulerRad[2] ?? 0);
  const scale = Object.freeze({ x: 1, y: 1, z: 1 });
  return Object.freeze({
    socketId,
    parentBoneId,
    position,
    rotation,
    scale,
    inheritScale: false,
    localMatrix: composeMat4Tuple(position, rotation, scale),
  });
}

export function createInteractionSocket(
  entityId,
  roleKey,
  actionId,
  contactPos,
  approachDelta = { x: 0, y: 0, z: 0.75 },
  yawRad = 3.141593,
  floorId = 0,
  actorAnchor = 'feet'
) {
  const approachPos = {
    x: contactPos.x + (approachDelta.x ?? 0),
    y: contactPos.y + (approachDelta.y ?? 0),
    z: contactPos.z + (approachDelta.z ?? 0),
  };
  const exitPos = {
    x: contactPos.x + (approachDelta.x ?? 0) * 1.35,
    y: contactPos.y + (approachDelta.y ?? 0),
    z: contactPos.z + (approachDelta.z ?? 0) * 1.35,
  };
  return Object.freeze({
    id: `${entityId}_socket_${roleKey}`,
    entityId,
    floorId,
    actionId,
    approachLocal: createSocketTransform(`${entityId}_${roleKey}_approach`, 'root', approachPos, [0, yawRad, 0]),
    contactLocal: createSocketTransform(`${entityId}_${roleKey}_contact`, 'root', contactPos, [0, yawRad, 0]),
    exitLocal: createSocketTransform(`${entityId}_${roleKey}_exit`, 'root', exitPos, [0, yawRad, 0]),
    actorAnchor,
    approachRadius: 1.15,
    facingTolerance: 0.65,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

export function makeAabbCollider(id, ownerId, min, max, options = {}) {
  return Object.freeze({
    id,
    kind: 'aabb',
    layerMask: options.layerMask ?? 1,
    isTrigger: Boolean(options.isTrigger ?? false),
    ownerId,
    floorId: options.floorId ?? 0,
    revision: 1,
    tag: options.tag || 'solid_body',
    bounds: Object.freeze({
      min: Object.freeze({ x: round3(min.x), y: round3(min.y), z: round3(min.z) }),
      max: Object.freeze({ x: round3(max.x), y: round3(max.y), z: round3(max.z) }),
    }),
  });
}

/**
 * V2 Micro-voxel volume backed by `VoxelCraftGrid`, supporting up to 3 material channels
 * (`MAT_MATTE = 0`, `MAT_METAL = 1`, `MAT_EMISSIVE = 2`) and full V2 sculpting helpers.
 */
export class SteppeVoxelVolume {
  constructor(sx, sy, sz, voxelSize = 0.04, foundationVoxels = 0, materialKeys = null) {
    this.sx = Math.max(4, sx | 0);
    this.sy = Math.max(4, sy | 0);
    this.sz = Math.max(4, sz | 0);
    this.voxelSize = Number(voxelSize);
    this.foundationVoxels = foundationVoxels | 0;
    this.materialKeys =
      Array.isArray(materialKeys) && materialKeys.length > 0
        ? [...materialKeys]
        : ['steppe_birch_felt_matte', 'steppe_gilded_bronze_metal', 'steppe_tallow_hearth_emissive'];
    this.craftGrid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: this.materialKeys,
    });
    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.data = this.craftGrid.cells;
  }

  _matKey(matChannel = MAT_MATTE) {
    const idx = Math.max(0, Math.min(this.materialKeys.length - 1, matChannel | 0));
    return this.materialKeys[idx];
  }

  inBounds(vx, vy, vz) {
    return this.craftGrid.inBounds(Math.trunc(vx), Math.trunc(vy), Math.trunc(vz));
  }

  set(vx, vy, vz, colorOrZero, matChannel = MAT_MATTE) {
    const ix = Math.trunc(vx);
    const iy = Math.trunc(vy);
    const iz = Math.trunc(vz);
    if (!this.craftGrid.inBounds(ix, iy, iz)) return;
    if (!colorOrZero) {
      this.craftGrid.clear(ix, iy, iz);
    } else {
      this.craftGrid.set(ix, iy, iz, Number(colorOrZero) & 0xffffff, this._matKey(matChannel));
    }
  }

  get(vx, vy, vz) {
    return this.craftGrid.get(Math.trunc(vx), Math.trunc(vy), Math.trunc(vz));
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, matChannel = MAT_MATTE) {
    if (colorOrFn === 0 || colorOrFn === null) {
      this.craftGrid.clearBox(x0, y0, z0, x1, y1, z1);
      return;
    }
    const ax0 = Math.max(0, Math.min(x0, x1) | 0);
    const ax1 = Math.min(this.sx - 1, Math.max(x0, x1) | 0);
    const ay0 = Math.max(0, Math.min(y0, y1) | 0);
    const ay1 = Math.min(this.sy - 1, Math.max(y0, y1) | 0);
    const az0 = Math.max(0, Math.min(z0, z1) | 0);
    const az1 = Math.min(this.sz - 1, Math.max(z0, z1) | 0);
    if (ax0 > ax1 || ay0 > ay1 || az0 > az1) return;

    const mKey = this._matKey(matChannel);
    if (typeof colorOrFn === 'function') {
      for (let vy = ay0; vy <= ay1; vy += 1) {
        for (let vz = az0; vz <= az1; vz += 1) {
          for (let vx = ax0; vx <= ax1; vx += 1) {
            const col = colorOrFn(vx, vy, vz);
            if (!col) this.craftGrid.clear(vx, vy, vz);
            else this.craftGrid.set(vx, vy, vz, Number(col) & 0xffffff, mKey);
          }
        }
      }
      return;
    }
    this.craftGrid.box(ax0, ay0, az0, ax1, ay1, az1, Number(colorOrFn) & 0xffffff, mKey);
  }

  /**
   * Stamps a clean beveled octagonal drum/wall (1 crisp chamfer step per corner instead of noisy 1-voxel sawteeth).
   */
  octagonalWall(cx, cz, y0, y1, rx, rz, wallThick, colorOrFn, matChannel = MAT_MATTE) {
    const arx = Math.max(2, rx | 0);
    const arz = Math.max(2, rz | 0);
    const bevX = arx >= 4 ? Math.max(1, Math.round(arx * 0.3)) : 1;
    const bevZ = arz >= 4 ? Math.max(1, Math.round(arz * 0.3)) : 1;
    const irx = wallThick > 0 ? Math.max(0, arx - wallThick) : 0;
    const irz = wallThick > 0 ? Math.max(0, arz - wallThick) : 0;
    const ibevX = irx >= 4 ? Math.max(1, Math.round(irx * 0.3)) : 1;
    const ibevZ = irz >= 4 ? Math.max(1, Math.round(irz * 0.3)) : 1;
    const isFn = typeof colorOrFn === 'function';

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let dz = -arz; dz <= arz; dz += 1) {
        const adz = Math.abs(dz);
        for (let dx = -arx; dx <= arx; dx += 1) {
          const adx = Math.abs(dx);
          const inOuter =
            (adx <= arx && adz <= Math.max(0, arz - bevZ)) ||
            (adx <= Math.max(0, arx - bevX) && adz <= arz);
          if (!inOuter) continue;
          const inInner =
            wallThick > 0 &&
            irx > 0 &&
            irz > 0 &&
            ((adx <= irx && adz <= Math.max(0, irz - ibevZ)) ||
              (adx <= Math.max(0, irx - ibevX) && adz <= irz));
          if (inInner) {
            this.set(cx + dx, vy, cz + dz, 0);
          } else {
            const col = isFn ? colorOrFn(cx + dx, vy, cz + dz, dx, dz) : colorOrFn;
            this.set(cx + dx, vy, cz + dz, col, matChannel);
          }
        }
      }
    }
  }

  ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, matChannel = MAT_MATTE) {
    this.craftGrid.ellipsoid(cx, cy, cz, rx, ry, rz, colorHex, this._matKey(matChannel));
  }

  sculptTaperedSpine(points, options = {}) {
    this.craftGrid.sculptTaperedSpine(points, {
      ...options,
      matKey: options.matKey || this._matKey(options.matChannel ?? MAT_MATTE),
    });
  }

  sculptThinMembrane(pA, pB, pC, options = {}) {
    this.craftGrid.sculptThinMembrane(pA, pB, pC, {
      ...options,
      matKey: options.matKey || this._matKey(options.matChannel ?? MAT_MATTE),
    });
  }

  sculptTaperedBlade(options = {}) {
    this.craftGrid.sculptTaperedBlade({
      ...options,
      matKey: options.matKey || this._matKey(options.matChannel ?? MAT_METAL),
    });
  }

  sculptPitchedGableRoof(options = {}) {
    this.craftGrid.sculptPitchedGableRoof({
      ...options,
      roofMat: options.roofMat || this._matKey(MAT_MATTE),
      wallMat: options.wallMat || this._matKey(MAT_MATTE),
      trimMat: options.trimMat || this._matKey(MAT_MATTE),
    });
  }

  sculptRecessedWindow(options = {}) {
    this.craftGrid.sculptRecessedWindow({
      ...options,
      frameMat: options.frameMat || this._matKey(MAT_MATTE),
      glassMat: options.glassMat || this._matKey(options.glassChannel ?? MAT_EMISSIVE),
    });
  }

  countSolidVoxels() {
    let count = 0;
    const cells = this.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      if (cells[i] !== 0) count += 1;
    }
    return count;
  }
}

/**
 * Strict 6-connected ground flood-fill check from `vy === 0` (optionally mutating to prune floating cells).
 */
export function countUnsupportedFloatingVoxels(vol, mutate = false) {
  const { sx, sy, sz, strideZ, strideY } = vol;
  const cells = vol.craftGrid ? vol.craftGrid.cells : vol.data;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const groundLimit = sx * sz;
  for (let idx = 0; idx < groundLimit; idx += 1) {
    if (cells[idx] !== 0) {
      visited[idx] = 1;
      queue[tail++] = idx;
    }
  }

  while (head < tail) {
    const curr = queue[head++];
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0) {
      const n = curr - 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < sx) {
      const n = curr + 1;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = curr - strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < sz) {
      const n = curr + strideZ;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = curr - strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < sy) {
      const n = curr + strideY;
      if (!visited[n] && cells[n] !== 0) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  let floating = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0 && !visited[i]) {
      floating += 1;
      if (mutate) cells[i] = 0;
    }
  }
  return floating;
}

/**
 * Stamps a V2 sculpted multi-tier heavy-felt circular/octagonal Golden-Tent ger dome
 * (`stepped_octagonal_ger_roof`) with crisp 2-course felt dome tiers (zero alternating-row noise),
 * madder-crimson tension girth band, carved-birch smoke-crown (`toono`) spokes,
 * and gilded bull-horn sun finial.
 */
export function stampSteppedOctagonalGerRoof(vol, cx, cz, baseVy, radiusV, heightV, p, options = {}) {
  const rBase = Math.max(4, radiusV | 0);
  const hSteps = Math.max(4, heightV | 0);
  const midBand = Math.floor(hSteps * 0.5);

  for (let i = 0; i <= hSteps; i += 2) {
    const yEnd = Math.min(baseVy + hSteps, baseVy + i + 1);
    const t = i / hSteps;
    const curR = Math.max(3, Math.round(rBase * (1 - Math.pow(t, 1.2))));
    const tierCol =
      i === 0 || (i <= midBand && i + 1 >= midBand)
        ? p.madderRed
        : i >= hSteps - 1
          ? p.cedarDark
          : p.feltCream;
    vol.octagonalWall(cx, cz, baseVy + i, yEnd, curR, curR, 0, tierCol, MAT_MATTE);
  }

  // Carved birch smoke-wheel (`toono`) & gilded bull-horn sun finial at dome crown
  const apexVy = baseVy + hSteps + 1;
  vol.box(cx - 3, apexVy - 1, cz, cx + 3, apexVy, cz, p.birchCarved, MAT_MATTE);
  vol.box(cx, apexVy - 1, cz - 3, cx, apexVy, cz + 3, p.birchCarved, MAT_MATTE);
  vol.box(cx - 2, apexVy, cz - 2, cx + 2, apexVy, cz + 2, p.cedarDark, MAT_MATTE);
  vol.box(cx - 1, apexVy + 1, cz - 1, cx + 1, apexVy + 2, cz + 1, p.gildedGold, MAT_METAL);
  if (options.hornFinial !== false) {
    vol.box(cx - 3, apexVy + 2, cz, cx - 2, apexVy + 3, cz, p.gildedGold, MAT_METAL);
    vol.box(cx - 4, apexVy + 3, cz, cx - 3, apexVy + 5, cz, p.gildedGold, MAT_METAL);
    vol.box(cx + 2, apexVy + 2, cz, cx + 3, apexVy + 3, cz, p.gildedGold, MAT_METAL);
    vol.box(cx + 3, apexVy + 3, cz, cx + 4, apexVy + 5, cz, p.gildedGold, MAT_METAL);
    vol.box(cx, apexVy + 3, cz, cx, apexVy + 4, cz, p.turquoiseInlay, MAT_METAL);
  } else {
    vol.box(cx, apexVy + 2, cz, cx, apexVy + 4, cz, p.gildedGold, MAT_METAL);
  }
  return apexVy + 5;
}

/**
 * Applies clean, zero-noise 4-tier prosperity & battle-wear states to Steppe buildings.
 */
export function applySteppeBuildingProsperity(vol, metaSpec, p, prosperityState) {
  const state = normalizeProsperityState(prosperityState);
  const { x0, x1, z0, z1, wallTopVy } = metaSpec;
  const bVy = vol.foundationVoxels;

  if (state === PROSPERITY_STATES.PROSPEROUS) {
    for (const tx of [x0 + 3, x1 - 3]) {
      if (tx >= 2 && tx < vol.sx - 2 && z1 + 1 < vol.sz) {
        vol.box(tx, bVy, z1 + 1, tx, wallTopVy + 2, z1 + 1, p.cedarDark, MAT_MATTE);
        vol.box(tx, wallTopVy + 3, z1 + 1, tx, wallTopVy + 4, z1 + 1, p.gildedGold, MAT_METAL);
        vol.box(tx, wallTopVy - 3, z1 + 1, tx, wallTopVy + 1, z1 + 2, p.madderRed, MAT_MATTE);
      }
    }
  } else if (state === PROSPERITY_STATES.WEATHERED) {
    vol.box(x0, Math.max(1, bVy - 4), z0, x0 + 4, bVy + 2, z0 + 1, p.mossSteppe, MAT_MATTE);
    vol.box(x1 - 4, Math.max(1, bVy - 4), z1 - 1, x1, bVy + 2, z1, p.mossSteppe, MAT_MATTE);
  } else if (state === PROSPERITY_STATES.RUINED) {
    // Clean stepped upper corner breach + charred beam ends & grounded stone rubble mound (zero noise speckles!)
    vol.clearBox(x0, wallTopVy - 3, z0, x0 + 6, vol.sy - 1, z0 + 6);
    vol.box(x0, wallTopVy - 5, z0, x0 + 6, wallTopVy - 4, z0 + 6, p.charredWood, MAT_MATTE);
    vol.box(x0, bVy, z0 - 2, x0 + 4, bVy + 3, z0, p.rubbleStone, MAT_MATTE);
  }

  countUnsupportedFloatingVoxels(vol, true);
}

/**
 * Lazily builds a V2 Baked-Vertex-AO `BuiltAssetHandle` with ResourceScope tracking and `dispose()`.
 */
export function buildSteppeVisualHandle(assetId, vol, materialKeys, ctx = {}, extraMeta = {}) {
  const targetKeys = Array.isArray(materialKeys) && materialKeys.length > 0 ? [...materialKeys] : [...vol.materialKeys];
  if (targetKeys.length < vol.materialKeys.length) {
    const maxMatId = targetKeys.length;
    const cells = vol.craftGrid.cells;
    for (let i = 0; i < cells.length; i += 1) {
      const v = cells[i];
      if (v === 0) continue;
      const mId = Math.min(maxMatId, (v >>> 24) & 0xff);
      cells[i] = ((mId << 24) | (v & 0xffffff)) >>> 0;
    }
  }
  vol.craftGrid.materialKeys = [...targetKeys];
  vol.craftGrid._matIndexByKey = new Map(targetKeys.map((k, idx) => [k, idx + 1]));

  const prunedFloatingVoxels = countUnsupportedFloatingVoxels(vol, true);
  const floatingAfterPrune = countUnsupportedFloatingVoxels(vol, false);
  const solidVoxels = vol.countSolidVoxels();

  const craftHandle = buildCraftAssetHandle(assetId, vol.craftGrid, {
    lodLevel: ctx?.lodLevel ?? 0,
    aoStrength: 0.96,
    heightGroundShade: 0.12,
    pivotOrigin: 'feet_bottom_center',
  });

  const yOffsetM = -(vol.foundationVoxels * vol.voxelSize);
  if (Math.abs(yOffsetM) > 1e-6) {
    for (const buf of craftHandle.object3D.buffers) {
      const pos = buf.positions;
      for (let i = 1; i < pos.length; i += 3) {
        pos[i] = Math.round((pos[i] + yOffsetM) * 10000) / 10000;
      }
    }
    craftHandle.bounds.min.y = round3(craftHandle.bounds.min.y + yOffsetM);
    craftHandle.bounds.max.y = round3(craftHandle.bounds.max.y + yOffsetM);
  }

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared =
    ctx && typeof ctx.sharedMaterials === 'object' && ctx.sharedMaterials !== null
      ? ctx.sharedMaterials
      : null;

  const ownedGeometries = [];
  const ownedMaterials = [];
  const retainedHandles = [];
  const children = [];
  const subMeshes = [];

  let minY = Infinity;
  let maxY = -Infinity;

  for (const rawBuf of craftHandle.object3D.buffers) {
    if (rawBuf.vertexCount === 0) continue;
    const matKey = rawBuf.materialKey;
    const m = Math.max(0, targetKeys.indexOf(matKey));
    const posArray = rawBuf.positions;
    const normArray = rawBuf.normals;
    const colArray = rawBuf.colors;
    const idxArray = rawBuf.indices;

    let bMinX = Infinity;
    let bMinY = Infinity;
    let bMinZ = Infinity;
    let bMaxX = -Infinity;
    let bMaxY = -Infinity;
    let bMaxZ = -Infinity;
    for (let pi = 0; pi < posArray.length; pi += 3) {
      const px = posArray[pi];
      const py = posArray[pi + 1];
      const pz = posArray[pi + 2];
      if (px < bMinX) bMinX = px;
      if (px > bMaxX) bMaxX = px;
      if (py < bMinY) bMinY = py;
      if (py > bMaxY) bMaxY = py;
      if (pz < bMinZ) bMinZ = pz;
      if (pz > bMaxZ) bMaxZ = pz;
    }
    if (bMinY < minY) minY = bMinY;
    if (bMaxY > maxY) maxY = bMaxY;

    let geomDisposed = false;
    const geometry = {
      isBufferGeometry: true,
      name: `${assetId}_geo_${matKey}`,
      primitiveKind: 'greedy_voxel_quads',
      attributes: {
        position: { array: posArray, itemSize: 3, count: rawBuf.vertexCount },
        normal: { array: normArray, itemSize: 3, count: rawBuf.vertexCount },
        color: { array: colArray, itemSize: 3, count: rawBuf.vertexCount },
      },
      index: { array: idxArray, itemSize: 1, count: idxArray.length },
      vertexCount: rawBuf.vertexCount,
      quadCount: rawBuf.quadCount,
      boundingBox: {
        min: { x: bMinX, y: bMinY, z: bMinZ },
        max: { x: bMaxX, y: bMaxY, z: bMaxZ },
      },
      get disposed() {
        return geomDisposed;
      },
      dispose() {
        geomDisposed = true;
      },
    };
    ownedGeometries.push(geometry);

    if (scope) {
      retainedHandles.push(
        scope.retain(geometry, {
          kind: 'geometry',
          estimatedGpuBytes:
            posArray.byteLength + normArray.byteLength + colArray.byteLength + idxArray.byteLength,
        })
      );
    }

    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: m === 1 ? 0.35 : 0.8,
        metalness: m === 1 ? 0.85 : 0.05,
        emissiveIntensity: m === 2 ? 0.65 : 0,
        get disposed() {
          return matDisposed;
        },
        dispose() {
          matDisposed = true;
        },
      };
      ownedMaterials.push(material);
      if (scope) {
        retainedHandles.push(
          scope.retain(material, {
            kind: 'material',
            sharedKey: `${assetId}:${matKey}`,
          })
        );
      }
    }

    const channelRole =
      extraMeta.isGarment && m === 1
        ? 'hardware_fixed'
        : extraMeta.isGarment
          ? 'dyeable_fabric'
          : matKey;

    children.push({
      isObject3D: true,
      isMesh: true,
      name: `${assetId}_${matKey}`,
      materialKey: matKey,
      channelRole,
      geometry,
      material,
      castShadow: true,
      receiveShadow: true,
    });

    subMeshes.push({
      materialKey: matKey,
      channelRole,
      primitiveKind: 'greedy_voxel_quads',
      quadCount: rawBuf.quadCount,
      vertexCount: rawBuf.vertexCount,
      positions: posArray,
      normals: normArray,
      colors: colArray,
      indices: idxArray,
    });
  }

  const voxelStats = {
    voxelSizeMeters: vol.voxelSize,
    solidVoxels,
    prunedFloatingVoxels,
    floatingVoxelsAfterPrune: floatingAfterPrune,
    zeroFloatingVoxelsVerified: floatingAfterPrune === 0,
    vertexCount: craftHandle.stats.vertexCount,
    quadCount: craftHandle.stats.quadCount,
    triangleCount: craftHandle.stats.triangleCount,
    distinctColorCount: craftHandle.stats.distinctColorCount,
    drawCalls: children.length,
    hasBakedAO: true,
    boundsMinY: Number.isFinite(minY) ? round3(minY) : 0,
    boundsMaxY: Number.isFinite(maxY) ? round3(maxY) : 0,
  };

  let disposed = false;
  const activeBuffers = [...craftHandle.object3D.buffers];
  const object3D = {
    isObject3D: true,
    isGroup: true,
    name: assetId,
    assetId,
    craftTier: 'v2_sculpted',
    domain: 'cultures',
    polityId: 'neutral_steppe_nomad_khanate',
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    bounds: craftHandle.bounds,
    buffers: activeBuffers,
    stats: craftHandle.stats,
    children,
    voxelStats,
    mesh: {
      geometryMode: 'greedy_micro_voxel',
      usesSmoothPrimitives: false,
      hasBakedAO: true,
      voxelSizeMeters: vol.voxelSize,
      totalQuads: craftHandle.stats.quadCount,
      totalVertices: craftHandle.stats.vertexCount,
      drawCallCount: children.length,
      subMeshes,
    },
    sharedMaterialKeys: [...targetKeys],
    userData: {
      assetId,
      craftTier: 'v2_sculpted',
      hasBakedAO: true,
      stats: craftHandle.stats,
      domain: 'cultures',
      polityId: 'neutral_steppe_nomad_khanate',
      ...extraMeta,
      voxelStats,
      disposed: false,
    },
    get disposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      for (const h of retainedHandles) {
        if (h && typeof h.release === 'function' && !h.disposed) h.release();
      }
      retainedHandles.length = 0;
      for (const geom of ownedGeometries) {
        if (geom && typeof geom.dispose === 'function') geom.dispose();
      }
      ownedGeometries.length = 0;
      for (const mat of ownedMaterials) {
        if (mat && typeof mat.dispose === 'function') mat.dispose();
      }
      ownedMaterials.length = 0;
      activeBuffers.length = 0;
      children.length = 0;
      subMeshes.length = 0;
      object3D.userData.disposed = true;
      craftHandle.dispose();
    },
  };

  return Object.freeze({
    assetId,
    craftTier: 'v2_sculpted',
    bounds: craftHandle.bounds,
    stats: craftHandle.stats,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      object3D.dispose();
    },
  });
}
