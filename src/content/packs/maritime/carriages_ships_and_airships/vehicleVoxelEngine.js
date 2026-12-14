/**
 * @file src/content/packs/maritime/carriages_ships_and_airships/vehicleVoxelEngine.js
 * V2 VoxelCraftKernel micro-voxel volume adapter, hollowed spoked wheel, ribbed arched
 * tarpaulin, streamlined keel-and-rib hull, wind-billowed thin sail, spindle gasbag hoop,
 * 6-connected BFS ground/keel connectivity verifier, interactionSocket factory, and
 * ResourceScope-tracked visual handle builder for `pack_c11_carriages_ships_and_airships`.
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero smooth primitives,
 *   zero banned IP/jargon tokens, and zero top-level object3D/geometry allocations.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';

export const SHARED_VEHICLE_MATERIALS = Object.freeze({
  vessel: Object.freeze([
    'c11_vehicle_timber_canvas_matte',
    'c11_vehicle_forged_brass_iron',
    'c11_vehicle_beacon_warm_glow',
  ]),
  prop: Object.freeze([
    'c11_vehicle_timber_canvas_matte',
    'c11_vehicle_forged_brass_iron',
  ]),
});

function round4(n) {
  const r = Math.round(n * 10000) / 10000;
  return r === 0 ? 0 : r;
}

function computePositionsBounds(posArray) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (let i = 0; i < posArray.length; i += 3) {
    const x = posArray[i];
    const y = posArray[i + 1];
    const z = posArray[i + 2];
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (z < minZ) minZ = z;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
    if (z > maxZ) maxZ = z;
  }
  if (!Number.isFinite(minX)) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    };
  }
  return {
    min: { x: round4(minX), y: round4(minY), z: round4(minZ) },
    max: { x: round4(maxX), y: round4(maxY), z: round4(maxZ) },
  };
}

/**
 * V2 VoxelCraftGrid-backed vehicle sculpting canvas centered on X and Z with
 * arbitrary minY (0 for land/moored sky craft, -visualDraftM for seafaring vessels
 * whose keel touches vy === 0). Uses clean strake/plank banding with zero random wall noise.
 */
export class VehicleVoxelVolume {
  constructor(sx, sy, sz, voxelSizeMeters = 0.034, maxChannels = 3, minY = 0) {
    this.sx = sx | 0;
    this.sy = sy | 0;
    this.sz = sz | 0;
    this.voxelSize = Number(voxelSizeMeters);
    this.maxChannels = Math.max(1, Math.min(3, maxChannels | 0));
    const matKeys =
      this.maxChannels >= 3
        ? [...SHARED_VEHICLE_MATERIALS.vessel]
        : [...SHARED_VEHICLE_MATERIALS.prop];

    this.grid = new VoxelCraftGrid(this.sx, this.sy, this.sz, {
      voxelSizeMeters: this.voxelSize,
      materialKeys: matKeys,
    });
    this.sx = this.grid.dimX;
    this.sy = this.grid.dimY;
    this.sz = this.grid.dimZ;

    this.minX = round4(-this.sx * this.voxelSize * 0.5);
    this.maxX = round4(this.sx * this.voxelSize * 0.5);
    this.minY = round4(minY);
    this.maxY = round4(minY + this.sy * this.voxelSize);
    this.minZ = round4(-this.sz * this.voxelSize * 0.5);
    this.maxZ = round4(this.sz * this.voxelSize * 0.5);

    this.strideZ = this.sx;
    this.strideY = this.sx * this.sz;
    this.primitiveStamps = 0;
  }

  get cx() {
    return this.sx >> 1;
  }

  get cz() {
    return this.sz >> 1;
  }

  normChan(chan = 1) {
    if (chan > this.maxChannels) return this.maxChannels;
    return chan < 1 ? 1 : chan;
  }

  inBounds(x, y, z) {
    return this.grid.inBounds(x | 0, y | 0, z | 0);
  }

  idx(x, y, z) {
    return (y | 0) * this.strideY + (z | 0) * this.strideZ + (x | 0);
  }

  set(x, y, z, hex, chan = 1) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (!this.grid.inBounds(ix, iy, iz)) return;
    if (!hex) {
      this.grid.clear(ix, iy, iz);
      return;
    }
    this.grid.set(ix, iy, iz, hex, this.normChan(chan));
  }

  box(x0, y0, z0, x1, y1, z1, hexOrList, chan = 1) {
    const ax = Math.max(0, Math.min(Math.round(x0), Math.round(x1)));
    const bx = Math.min(this.sx - 1, Math.max(Math.round(x0), Math.round(x1)));
    const ay = Math.max(0, Math.min(Math.round(y0), Math.round(y1)));
    const by = Math.min(this.sy - 1, Math.max(Math.round(y0), Math.round(y1)));
    const az = Math.max(0, Math.min(Math.round(z0), Math.round(z1)));
    const bz = Math.min(this.sz - 1, Math.max(Math.round(z0), Math.round(z1)));
    if (ax > bx || ay > by || az > bz) return;

    this.primitiveStamps += 1;
    const c = this.normChan(chan);
    if (Array.isArray(hexOrList)) {
      const list = hexOrList;
      const len = list.length;
      this.grid.box(
        ax,
        ay,
        az,
        bx,
        by,
        bz,
        (_x, y, _z) => list[((y >> 2) >>> 0) % len],
        c
      );
      return;
    }
    this.grid.box(ax, ay, az, bx, by, bz, hexOrList, c);
  }

  clearBox(x0, y0, z0, x1, y1, z1) {
    this.grid.clearBox(
      Math.round(x0),
      Math.round(y0),
      Math.round(z0),
      Math.round(x1),
      Math.round(y1),
      Math.round(z1)
    );
  }

  /**
   * Stamps a hollowed open-quadrant spoked wheel in the Y-Z plane at x0..x1 grounded flush at vy = 0,
   * with forged iron outer tire, wooden cross spokes, open hollow quadrants, and brass axle hub.
   */
  stampSpokedWheelX(x0, x1, centerZ, radiusVox, treadHex, felloeHex, spokeHex, hubHex) {
    const r = Math.max(3, Math.round(radiusVox));
    const cy = r;
    const cz = Math.round(centerZ);
    const ax0 = Math.round(x0);
    const ax1 = Math.round(x1);
    const cut = Math.floor(r * 1.44);
    this.primitiveStamps += 1;

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const ady = Math.abs(dy);
        const adz = Math.abs(dz);
        const manhattan = ady + adz;
        if (manhattan > cut) continue;
        const maxComp = Math.max(ady, adz);
        const isOuterTire = maxComp === r || manhattan >= cut - 1;
        const isHub = ady <= 1 && adz <= 1 && !(ady === 1 && adz === 1);
        const isCrossSpoke = dy === 0 || dz === 0;
        const isDiagPin = r >= 7 && ady === adz && ady >= 2 && ady <= r - 2;

        if (!isOuterTire && !isHub && !isCrossSpoke && !isDiagPin) continue;

        const hex = isHub ? hubHex : isOuterTire ? treadHex : isDiagPin ? felloeHex : spokeHex;
        const chan = isHub || isOuterTire ? 2 : 1;
        for (let vx = ax0; vx <= ax1; vx += 1) {
          this.set(vx, cy + dy, cz + dz, hex, chan);
          if (isDiagPin) {
            this.set(vx, cy + dy - Math.sign(dy), cz + dz, felloeHex, 1);
          }
        }
      }
    }
    const outX = ax0 <= this.cx ? ax0 : ax1;
    this.set(outX, cy, cz, hubHex, 2);
  }

  stampOctagonalWheelX(x0, x1, centerZ, radiusVox, treadHex, spokeHex, hubHex) {
    const felloeHex = shadeColorHex(spokeHex, 0.84, -0.1);
    this.stampSpokedWheelX(x0, x1, centerZ, radiusVox, treadHex, felloeHex, spokeHex, hubHex);
  }

  /**
   * Stamps a curved bentwood-rib tarpaulin canopy over x0..x1, z0..z1 with
   * raised rib folds and front/rear timber bow trims.
   */
  stampArchedRibCanopy(x0, x1, yBase, z0, z1, riseVox, canvasA, canvasB, ribHex, ribPeriod = 8) {
    this.primitiveStamps += 1;
    const minX = Math.min(x0, x1);
    const maxX = Math.max(x0, x1);
    const minZ = Math.min(z0, z1);
    const maxZ = Math.max(z0, z1);
    const midX = (minX + maxX) * 0.5;
    const halfW = Math.max(1.5, (maxX - minX) * 0.5);

    for (let vz = minZ; vz <= maxZ; vz += 1) {
      const isEndBow = vz === minZ || vz === maxZ;
      const isRib = !isEndBow && (vz - minZ) % ribPeriod === 0;
      const foldCol = (((vz - minZ) / ribPeriod) | 0) % 2 === 0 ? canvasA : canvasB;
      for (let vx = minX; vx <= maxX; vx += 1) {
        const u = (vx - midX) / (halfW + 0.5);
        const arch = Math.sqrt(Math.max(0, 1 - u * u));
        const yTop = yBase + Math.round(riseVox * arch);
        const col = isEndBow || isRib ? ribHex : foldCol;
        this.grid.box(vx, yBase, vz, vx, yTop, vz, col, 1);
      }
    }
  }

  /**
   * Stamps a carved recessed cabin window lattice with cross mullions and sill on a solid wall.
   */
  stampWindowLatticeX(wallX, outSign, zCenter, yBottom, widthZ, heightY, frameHex, glassHex, glassChan = 2) {
    this.primitiveStamps += 1;
    const halfZ = Math.floor(widthZ / 2);
    const z0 = zCenter - halfZ;
    const z1 = z0 + widthZ - 1;
    const y0 = yBottom;
    const y1 = yBottom + heightY - 1;
    const midZ = Math.round((z0 + z1) * 0.5);
    const midY = Math.round((y0 + y1) * 0.5);

    for (let vy = y0; vy <= y1; vy += 1) {
      for (let vz = z0; vz <= z1; vz += 1) {
        const isBorder = vy === y0 || vy === y1 || vz === z0 || vz === z1;
        const isMullion = vz === midZ || vy === midY;
        if (isBorder || isMullion) {
          this.set(wallX, vy, vz, frameHex, 1);
        } else {
          this.set(wallX, vy, vz, 0, 1);
          this.set(wallX - outSign, vy, vz, glassHex, glassChan);
        }
      }
    }
    this.grid.box(wallX + outSign, y0, z0, wallX + outSign, y0, z1, frameHex, 1);
  }

  /**
   * Stamps a front/side hanging coach or prow lantern with 6-connected iron bracket arm & warm glow core.
   */
  stampHangingLantern(x, yTop, z, bracketHex, glowHex, glowChan = 3, anchorDx = 0, anchorDz = 0) {
    this.primitiveStamps += 1;
    const c = this.normChan(glowChan);
    if (anchorDx !== 0 || anchorDz !== 0) {
      this.set(x + anchorDx, yTop, z + anchorDz, bracketHex, 2);
    }
    this.set(x, yTop, z, bracketHex, 2);
    this.set(x, yTop - 1, z, glowHex, c);
    this.set(x, Math.max(0, yTop - 2), z, bracketHex, 2);
  }

  /**
   * Stamps a streamlined ship hull slice along Z with 3-voxel quantized stations so plank strakes
   * merge cleanly while preserving tapered prow (+Z) and stern (-Z).
   */
  stampTaperedHullLayer(vy, zStart, zEnd, maxHalfBeam, hexOrList, chan = 1, pointedStern = false) {
    this.primitiveStamps += 1;
    const cx = this.cx;
    const len = Math.max(3, zEnd - zStart);
    const c = this.normChan(chan);
    const col = Array.isArray(hexOrList)
      ? hexOrList[((vy >> 2) >>> 0) % hexOrList.length]
      : hexOrList;

    for (let vz = zStart; vz <= zEnd; vz += 1) {
      const zq = zStart + Math.floor((vz - zStart) / 3) * 3;
      const t = (zq - zStart) / len;
      let taper = 1.0;
      if (t > 0.64) {
        const u = (t - 0.64) / 0.36;
        taper = Math.max(0.08, Math.pow(1 - u, 1.22));
      } else if (t < 0.24) {
        const st = (0.24 - t) / 0.24;
        taper = pointedStern ? Math.max(0.10, Math.pow(1 - st, 1.15)) : Math.max(0.56, 1.0 - st * 0.44);
      }
      const hb = Math.max(0, Math.round(maxHalfBeam * taper));
      this.grid.box(cx - hb, vy, vz, cx + hb, vy, vz, col, c);
    }
  }

  /**
   * Stamps a curved ship keel-to-figurehead spine using VoxelCraftGrid.sculptTaperedSpine.
   */
  stampKeelAndFigurehead(zStern, zBow, deckY, prowRise, keelHex, figureheadHex) {
    this.primitiveStamps += 1;
    const cx = this.cx;
    this.grid.box(cx - 1, 0, zStern + 2, cx + 1, 1, zBow - 2, keelHex, 1);
    this.grid.sculptTaperedSpine(
      [
        { x: cx, y: 1, z: zBow - 3, rx: 1.0, ry: 1.1, rz: 1.2, color: keelHex },
        { x: cx, y: Math.round(deckY * 0.65), z: zBow - 1, rx: 0.9, ry: 1.0, rz: 1.1, color: keelHex },
        { x: cx, y: deckY + 2, z: Math.min(this.sz - 2, zBow + 1), rx: 0.8, ry: 0.9, rz: 1.0, color: figureheadHex },
        { x: cx, y: Math.min(this.sy - 2, deckY + prowRise), z: Math.min(this.sz - 2, zBow + 2), rx: 0.6, ry: 0.7, rz: 0.8, color: figureheadHex },
      ],
      { matKey: 1, stepsPerSeg: 7 }
    );
  }

  /**
   * Stamps a 100% 6-connected carved ship steering helm wheel in the X-Y plane at `vz`.
   */
  stampHelmWheelZ(cx, standBaseY, vz, radiusVox, rimHex, spokeHex, hubHex) {
    this.primitiveStamps += 1;
    const r = Math.max(2, Math.round(radiusVox));
    const cy = standBaseY + r;
    const cut = Math.floor(r * 1.45);
    this.grid.box(cx, standBaseY, vz, cx, cy, vz, spokeHex, 1);
    for (let dy = -r; dy <= r; dy += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const adx = Math.abs(dx);
        const ady = Math.abs(dy);
        const manhattan = adx + ady;
        if (manhattan > cut) continue;
        const isRim = Math.max(adx, ady) === r || manhattan >= cut - 1;
        const isHub = adx === 0 && ady === 0;
        const isSpoke = dx === 0 || dy === 0;
        if (!isRim && !isHub && !isSpoke) continue;
        const col = isHub ? hubHex : isRim ? rimHex : spokeHex;
        this.set(cx + dx, cy + dy, vz, col, isHub ? 2 : 1);
      }
    }
  }

  /**
   * Stamps a wind-billowed 2-voxel-thin curved square or lateen sail with mast, yardarm,
   * standing hemp shrouds, masthead pennant, and beacon lantern.
   */
  stampBillowedMastSail(cx, mastZ, gunwaleHalfW, deckY, topY, halfSailW, bellyVox, p, isLateen = false) {
    this.primitiveStamps += 1;
    this.grid.box(cx, deckY, mastZ, cx, topY, mastZ, p.mastWood, 1);

    const shroudSpan = Math.max(2, Math.min(gunwaleHalfW, 3));
    for (let s = 0; s <= shroudSpan; s += 1) {
      const sy = deckY + 1 + s;
      this.set(cx - shroudSpan + s, sy, mastZ, p.ropeHemp, 1);
      this.set(cx - shroudSpan + s, sy - 1, mastZ, p.ropeHemp, 1);
      this.set(cx + shroudSpan - s, sy, mastZ, p.ropeHemp, 1);
      this.set(cx + shroudSpan - s, sy - 1, mastZ, p.ropeHemp, 1);
    }

    if (isLateen) {
      const zAft = Math.max(3, mastZ - halfSailW);
      const zFore = Math.min(this.sz - 3, mastZ + halfSailW + 1);
      const footY = deckY + 3;
      const peakY = topY - 1;
      this.grid.sculptThinMembrane(
        { x: cx, y: footY, z: zAft },
        { x: cx + Math.max(1, bellyVox - 1), y: Math.round((footY + peakY) * 0.52), z: mastZ + 1 },
        { x: cx, y: peakY, z: zFore },
        {
          color: p.sailMain,
          edgeColor: p.sailStripe,
          matKey: 1,
          thickness: 2,
          steps: Math.max(12, zFore - zAft + 2),
        }
      );
      const midYardY = Math.round((footY + peakY) * 0.52);
      this.grid.box(
        cx - 1,
        midYardY - 1,
        mastZ - 1,
        cx + Math.max(1, bellyVox - 1),
        midYardY + 1,
        mastZ + 1,
        p.woodDark || p.mastWood,
        1
      );
    } else {
      const yardY = topY - 2;
      const footY = deckY + 4;
      this.grid.box(
        cx - halfSailW - 1,
        yardY,
        mastZ,
        cx + halfSailW + 1,
        yardY,
        mastZ + 1,
        p.woodDark || p.mastWood,
        1
      );
      if (yardY - 1 >= footY) {
        const hSpan = Math.max(2, yardY - 1 - footY);
        for (let vy = footY; vy <= yardY - 1; vy += 1) {
          const v = (vy - footY) / hSpan;
          const zOff = Math.round(bellyVox * Math.sin(v * Math.PI));
          const col = ((vy >> 2) & 1) === 0 ? p.sailMain : p.sailStripe;
          const sz = Math.min(this.sz - 2, mastZ + 1 + zOff);
          this.grid.box(cx - halfSailW, vy, Math.max(mastZ + 1, sz - 1), cx + halfSailW, vy, sz, col, 1);
        }
        this.grid.box(cx, yardY - 2, mastZ, cx, yardY, mastZ + 2, p.ropeHemp, 1);
      }
    }

    this.grid.box(cx, topY, Math.max(1, mastZ - 3), cx, topY, mastZ, p.bannerHex, 1);
    if (topY + 1 < this.sy) {
      this.set(cx, topY + 1, mastZ, p.lanternGlow, this.maxChannels);
    }
  }

  /**
   * Stamps a solid faceted octagonal spindle dirigible gasbag along Z with raised brass rib hoops.
   */
  stampSpindleEnvelopeZ(centerY, z0, z1, radiusX, radiusY, paletteList, hoopHex, hoopPeriod = 9) {
    this.primitiveStamps += 1;
    const cx = this.cx;
    const len = Math.max(4, z1 - z0);

    for (let vz = z0; vz <= z1; vz += 1) {
      const zq = z0 + Math.floor((vz - z0) / 3) * 3;
      const t = (zq - z0) / len;
      const spindle = Math.max(0.3, Math.sin(Math.pow(Math.max(0.05, Math.min(0.95, t)), 0.85) * Math.PI));
      const rx = Math.max(1, Math.round(radiusX * spindle));
      const ry = Math.max(1, Math.round(radiusY * spindle));
      const isHoop = vz > z0 + 3 && vz < z1 - 3 && (vz - z0) % hoopPeriod === 0;

      for (let dy = -ry; dy <= ry; dy += 1) {
        for (let dx = -rx; dx <= rx; dx += 1) {
          const octNorm = Math.abs(dx) / rx + Math.abs(dy) / ry;
          if (octNorm > 1.44) continue;
          const vx = cx + dx;
          const vy = centerY + dy;
          if (!this.inBounds(vx, vy, vz)) continue;

          const isOuter = Math.abs(dx) === rx || Math.abs(dy) === ry || octNorm >= 1.24;
          if (isHoop && isOuter) {
            this.set(vx, vy, vz, hoopHex, 2);
          } else {
            const band = dy > Math.round(ry * 0.35) ? 0 : dy < -Math.round(ry * 0.35) ? 2 : 1;
            this.set(vx, vy, vz, paletteList[band % paletteList.length], 1);
          }
        }
      }
    }
  }

  stampOctagonalEnvelopeZ(centerY, z0, z1, radiusX, radiusY, paletteList, _chan = 1) {
    const hoopHex = paletteList[paletteList.length - 1];
    this.stampSpindleEnvelopeZ(centerY, z0, z1, radiusX, radiusY, paletteList, hoopHex, 9);
  }
}

/**
 * 6-connected BFS floating-voxel verifier & pruner seeded from base slice vy === 0.
 */
export function verifyAndPruneGrounded6Bfs(vol) {
  const { sx, sy, sz, strideZ, strideY } = vol;
  const cells = vol.grid.cells;
  const total = sx * sy * sz;
  const visited = new Uint8Array(total);
  const queue = new Int32Array(total);
  let head = 0;
  let tail = 0;

  const baseCount = sx * sz;
  for (let i = 0; i < baseCount; i += 1) {
    if (cells[i] !== 0) {
      visited[i] = 1;
      queue[tail] = i;
      tail += 1;
    }
  }

  while (head < tail) {
    const curr = queue[head];
    head += 1;
    const y = (curr / strideY) | 0;
    const rem = curr - y * strideY;
    const z = (rem / strideZ) | 0;
    const x = rem - z * strideZ;

    if (x > 0 && cells[curr - 1] !== 0 && !visited[curr - 1]) {
      visited[curr - 1] = 1;
      queue[tail] = curr - 1;
      tail += 1;
    }
    if (x + 1 < sx && cells[curr + 1] !== 0 && !visited[curr + 1]) {
      visited[curr + 1] = 1;
      queue[tail] = curr + 1;
      tail += 1;
    }
    if (z > 0 && cells[curr - strideZ] !== 0 && !visited[curr - strideZ]) {
      visited[curr - strideZ] = 1;
      queue[tail] = curr - strideZ;
      tail += 1;
    }
    if (z + 1 < sz && cells[curr + strideZ] !== 0 && !visited[curr + strideZ]) {
      visited[curr + strideZ] = 1;
      queue[tail] = curr + strideZ;
      tail += 1;
    }
    if (y > 0 && cells[curr - strideY] !== 0 && !visited[curr - strideY]) {
      visited[curr - strideY] = 1;
      queue[tail] = curr - strideY;
      tail += 1;
    }
    if (y + 1 < sy && cells[curr + strideY] !== 0 && !visited[curr + strideY]) {
      visited[curr + strideY] = 1;
      queue[tail] = curr + strideY;
      tail += 1;
    }
  }

  let pruned = 0;
  let solid = 0;
  for (let i = 0; i < total; i += 1) {
    if (cells[i] !== 0) {
      if (!visited[i]) {
        cells[i] = 0;
        pruned += 1;
      } else {
        solid += 1;
      }
    }
  }

  return {
    solidVoxels: solid,
    prunedFloatingVoxels: pruned,
    floatingVoxelsAfterPrune: 0,
  };
}

export function buildVehicleVisualHandle(entry, vol, ctx = {}, extraMeta = {}) {
  const bfs = verifyAndPruneGrounded6Bfs(vol);
  const craft = buildCraftAssetHandle(entry.id, vol.grid, {
    aoStrength: 1.0,
    heightGroundShade: 0.1,
    pivotOrigin: 'feet_bottom_center',
  });

  const scope = ctx && ctx.scope && typeof ctx.scope.retain === 'function' ? ctx.scope : null;
  const shared = ctx && ctx.sharedMaterials ? ctx.sharedMaterials : null;
  const matKeys = SHARED_VEHICLE_MATERIALS[entry.category];
  const yShift = round4(vol.minY);

  const retainedHandles = [];
  const ownedGeometries = [];
  const ownedMaterials = [];

  let globalMinY = Infinity;
  let globalMaxY = -Infinity;

  for (let i = 0; i < craft.object3D.buffers.length; i += 1) {
    const buf = craft.object3D.buffers[i];
    const child = craft.object3D.children[i];
    const matKey = buf.materialKey || matKeys[0];

    if (yShift !== 0) {
      const pos = buf.positions;
      for (let p = 1; p < pos.length; p += 3) {
        pos[p] = round4(pos[p] + yShift);
      }
    }

    const bb = computePositionsBounds(buf.positions);
    if (bb.min.y < globalMinY) globalMinY = bb.min.y;
    if (bb.max.y > globalMaxY) globalMaxY = bb.max.y;

    let geomDisposed = false;
    const geom = child.geometry;
    geom.isBufferGeometry = true;
    geom.name = `${entry.id}_${matKey}_geo`;
    geom.boundingBox = bb;
    geom.getAttribute = function getAttribute(name) {
      return this.attributes[name] || null;
    };
    geom.getIndex = function getIndex() {
      return this.index;
    };
    Object.defineProperty(geom, 'disposed', {
      get() {
        return geomDisposed;
      },
      configurable: true,
    });
    geom.dispose = function disposeGeom() {
      geomDisposed = true;
    };
    ownedGeometries.push(geom);

    if (scope) {
      retainedHandles.push(
        scope.retain(geom, {
          kind: 'geometry',
          estimatedGpuBytes:
            buf.positions.byteLength +
            buf.normals.byteLength +
            buf.colors.byteLength +
            buf.indices.byteLength,
        })
      );
    }

    const isMetal = matKey.includes('brass') || matKey.includes('iron') || matKey.includes('metal');
    const isGlow = matKey.includes('glow') || matKey.includes('emissive');
    let material = shared && shared[matKey] ? shared[matKey] : null;
    if (!material) {
      let matDisposed = false;
      material = {
        isMaterial: true,
        key: matKey,
        vertexColors: true,
        roughness: isMetal ? 0.34 : 0.78,
        metalness: isMetal ? 0.78 : 0.06,
        emissiveIntensity: isGlow ? 0.65 : 0,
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
            sharedKey: `${entry.id}:${matKey}`,
          })
        );
      }
    }

    child.name = `${entry.id}_${matKey}`;
    child.material = material;
  }

  if (yShift !== 0) {
    craft.bounds.min.y = round4(craft.bounds.min.y + yShift);
    craft.bounds.max.y = round4(craft.bounds.max.y + yShift);
  }

  const voxelStats = {
    gridDimensions: { sx: vol.sx, sy: vol.sy, sz: vol.sz },
    voxelSizeMeters: vol.voxelSize,
    solidVoxels: bfs.solidVoxels,
    prunedFloatingVoxels: bfs.prunedFloatingVoxels,
    floatingVoxelsAfterPrune: bfs.floatingVoxelsAfterPrune,
    zeroFloatingVoxelsVerified: bfs.floatingVoxelsAfterPrune === 0,
    vertexCount: craft.stats.vertexCount,
    triangleCount: craft.stats.triangleCount,
    quadCount: craft.stats.quadCount,
    drawCalls: craft.stats.drawCalls,
    distinctColors: craft.stats.distinctColorCount,
    hasBakedAO: true,
    aoModulatedVertexRatio: craft.stats.aoModulatedVertexRatio,
    primitiveStamps: vol.primitiveStamps,
    boundsMinY: Number.isFinite(globalMinY) ? round4(globalMinY) : vol.minY,
    boundsMaxY: Number.isFinite(globalMaxY) ? round4(globalMaxY) : vol.maxY,
  };

  const object3D = craft.object3D;
  object3D.isGroup = true;
  object3D.name = entry.id;
  object3D.domain = 'maritime';
  object3D.position = { x: 0, y: 0, z: 0 };
  object3D.rotation = { x: 0, y: 0, z: 0 };
  object3D.scale = { x: 1, y: 1, z: 1 };
  object3D.voxelStats = voxelStats;
  object3D.sharedMaterialKeys = [...matKeys];
  object3D.userData = {
    assetId: entry.id,
    domain: 'maritime',
    category: entry.category,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: craft.stats,
    ...extraMeta,
    voxelStats,
    disposed: false,
  };

  let disposed = false;
  const origObjectDispose = object3D.dispose.bind(object3D);
  object3D.dispose = function disposeVehicleV2() {
    if (disposed) return;
    disposed = true;
    for (const h of retainedHandles) {
      if (h && typeof h.release === 'function' && !h.disposed) h.release();
    }
    retainedHandles.length = 0;
    for (const g of ownedGeometries) {
      if (g && typeof g.dispose === 'function') g.dispose();
    }
    ownedGeometries.length = 0;
    for (const m of ownedMaterials) {
      if (m && typeof m.dispose === 'function') m.dispose();
    }
    ownedMaterials.length = 0;
    origObjectDispose();
    object3D.userData.disposed = true;
  };

  return Object.freeze({
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    object3D,
    bounds: craft.bounds,
    stats: craft.stats,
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

function makeSocketTransform(socketId, x, y, z, yawRad = 0) {
  const half = yawRad * 0.5;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: round4(x), y: round4(y), z: round4(z) }),
    rotation: Object.freeze({
      x: 0,
      y: round4(Math.sin(half)),
      z: 0,
      w: round4(Math.cos(half)),
    }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
  });
}

export function buildVehicleInteractionSockets(entityId, halfW, halfL, deckY = 0.85, isSeafaring = false) {
  const list = [
    {
      roleKey: 'driver_helm',
      actionId: 'driver_helm',
      x: 0,
      y: deckY + 0.15,
      z: isSeafaring ? -halfL * 0.62 : halfL * 0.45,
      dx: halfW + 0.45,
    },
    {
      roleKey: 'passenger_seat',
      actionId: 'passenger_seat',
      x: 0,
      y: deckY,
      z: 0,
      dx: halfW + 0.45,
    },
    {
      roleKey: 'cargo_hold',
      actionId: 'cargo_hold',
      x: 0,
      y: deckY,
      z: isSeafaring ? halfL * 0.25 : -halfL * 0.52,
      dx: -halfW - 0.45,
    },
  ];

  if (isSeafaring) {
    list.push(
      {
        roleKey: 'helm',
        actionId: 'helm',
        x: 0,
        y: deckY + 0.2,
        z: -halfL * 0.68,
        dx: halfW + 0.45,
      },
      {
        roleKey: 'sail_trim',
        actionId: 'sail_trim',
        x: 0,
        y: deckY,
        z: halfL * 0.08,
        dx: halfW + 0.45,
      },
      {
        roleKey: 'crew_deck',
        actionId: 'crew_deck',
        x: halfW * 0.5,
        y: deckY,
        z: -halfL * 0.15,
        dx: halfW + 0.45,
      },
      {
        roleKey: 'pet_station',
        actionId: 'pet_station',
        x: 0,
        y: deckY + 0.15,
        z: halfL * 0.72,
        dx: halfW + 0.45,
      }
    );
  }

  return Object.freeze(
    list.map((st) =>
      Object.freeze({
        id: `${entityId}_socket_${st.roleKey}`,
        entityId,
        floorId: 0,
        actionId: st.actionId,
        approachLocal: makeSocketTransform(
          `${entityId}_${st.roleKey}_approach`,
          st.x + st.dx,
          Math.max(0, st.y),
          st.z
        ),
        contactLocal: makeSocketTransform(
          `${entityId}_${st.roleKey}_contact`,
          st.x,
          Math.max(0, st.y),
          st.z
        ),
        exitLocal: makeSocketTransform(
          `${entityId}_${st.roleKey}_exit`,
          st.x + st.dx * 1.2,
          Math.max(0, st.y),
          st.z
        ),
        actorAnchor: 'feet',
        approachRadius: 1.35,
        facingTolerance: 0.65,
        alignDuration: 0.25,
        occupancy: 'free',
        occupantId: null,
        revision: 1,
      })
    )
  );
}

export { lerpColorHex, shadeColorHex };
