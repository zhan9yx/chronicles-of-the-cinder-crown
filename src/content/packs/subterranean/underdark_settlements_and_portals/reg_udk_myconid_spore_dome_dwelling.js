/**
 * @file src/content/packs/subterranean/underdark_settlements_and_portals/reg_udk_myconid_spore_dome_dwelling.js
 * Mastercraft organic Myconid bioluminescent mushroom-cap dwelling (~6.6m x 6.2m x 5.8m tall).
 * Features hollowed stout cream-bark mycelium stalk with arched woven-root doorway, layered pleated
 * cap with glowing cyan-and-amber underside gills, mossy stone terrace steps, recessed porthole
 * windows, and companion night-glow shelf fungi.
 * Zero Three.js imports, zero matte_voxel, strictly canonical semantic_material_table.json keys.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { UDK_PALETTE } from '../underdark_fungi_and_crystals/underdarkVoxelMesher.js';

export const entryId = 'reg_udk_myconid_spore_dome_dwelling';
export const VOXEL_SIZE = 0.05;

const DIM_X = 140;
const DIM_Y = 124;
const DIM_Z = 132;
const CX = 70;
const CZ = 66;

const MAT_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'foliage',
  'emissive_rune',
  'soil',
  'glass',
]);

const r4 = (v) => Number(v.toFixed(4));
const toLocal = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VOXEL_SIZE),
    y: r4(vy * VOXEL_SIZE),
    z: r4((vz - CZ) * VOXEL_SIZE),
  });

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_myconid_doorway',
    kind: 'door',
    label: 'Enter Myconid Spore-Dome Dwelling',
    approachLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 52), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: toLocal(CX, 18, CZ + 24), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: toLocal(CX, 0, CZ + 56), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_myconid_shelf_fungi',
    kind: 'clue',
    label: 'Harvest Night-Glow Shelf Fungi',
    approachLocal: Object.freeze({ position: toLocal(CX + 38, 6, CZ + 18), yaw: -Math.PI * 0.65 }),
    contactLocal: Object.freeze({ position: toLocal(CX + 26, 28, CZ + 10), yaw: -Math.PI * 0.65 }),
    exitLocal: Object.freeze({ position: toLocal(CX + 42, 6, CZ + 22), yaw: -Math.PI * 0.65 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'spore_door',
      kind: 'door',
      socket: 'sock_myconid_doorway',
      at: Object.freeze([0, 0.9, 1.2]),
    }),
    Object.freeze({
      id: 'shelf_fungi_harvest',
      kind: 'clue',
      socket: 'sock_myconid_shelf_fungi',
      at: Object.freeze([1.3, 1.4, 0.5]),
    }),
  ]),
});

function hash2(x, z, seed = 73) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function drawSmallGlowMushroom(g, bx, byBase, bz, stemH, capR, leanX, leanZ, isAmber, paints) {
  const tipX = bx + leanX;
  const tipY = byBase + stemH;
  const tipZ = bz + leanZ;
  strand(g, [
    [bx, byBase, bz],
    [bx + leanX * 0.5, byBase + stemH * 0.5, bz + leanZ * 0.5],
    [tipX, tipY, tipZ],
  ], paints.stemCream, Math.max(1.1, capR * 0.25), 'plaster');

  const domeH = Math.max(3, Math.round(capR * 0.65));
  const ir = Math.ceil(capR);
  for (let dy = 0; dy <= domeH; dy += 1) {
    const t = dy / domeH;
    const lr = capR * Math.sqrt(Math.max(0.08, 1 - t * t * 0.88));
    const lir = Math.ceil(lr);
    for (let dz = -lir; dz <= lir; dz += 1) {
      for (let dx = -lir; dx <= lir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d > lr) continue;
        if (dy === 0) {
          const glowCol = isAmber ? UDK_PALETTE.glowLanternAmber : UDK_PALETTE.glowCyanBright;
          g.set(Math.round(tipX + dx), tipY + dy, Math.round(tipZ + dz), glowCol, 'emissive_rune');
        } else {
          const capCol = isAmber
            ? lerpColorHex(0x6e3a20, UDK_PALETTE.glowGoldVein, t * 0.72)
            : lerpColorHex(UDK_PALETTE.capVioletDark, UDK_PALETTE.glowAquaMint, t * 0.58);
          const isCrownSpot = dy === domeH || (t > 0.45 && hash2(dx + bx, dz + bz, 199) > 0.89);
          g.set(
            Math.round(tipX + dx),
            tipY + dy,
            Math.round(tipZ + dz),
            isCrownSpot ? (isAmber ? UDK_PALETTE.glowGoldVein : UDK_PALETTE.glowAquaMint) : capCol,
            isCrownSpot ? 'emissive_rune' : 'foliage'
          );
        }
      }
    }
  }
}

function drawShelfFungus(g, ax, ay, az, outAngle, radius, isAmber, paints) {
  const dirX = Math.cos(outAngle);
  const dirZ = Math.sin(outAngle);
  const cx = ax + dirX * (radius * 0.45);
  const cz = az + dirZ * (radius * 0.45);
  const ir = Math.ceil(radius);
  for (let dz = -ir; dz <= ir; dz += 1) {
    for (let dx = -ir; dx <= ir; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d > radius) continue;
      // Fan semicircular outward projection
      const proj = (dx * dirX + dz * dirZ);
      if (proj < -radius * 0.25) continue;
      const wx = Math.round(cx + dx);
      const wz = Math.round(cz + dz);
      const thick = d < radius * 0.55 ? 2 : 1;
      for (let dy = 0; dy <= thick; dy += 1) {
        if (dy === 0) {
          g.set(wx, ay, wz, isAmber ? UDK_PALETTE.glowLanternAmber : UDK_PALETTE.glowCyanBright, 'emissive_rune');
        } else {
          const rimT = d / radius;
          const col = isAmber
            ? lerpColorHex(UDK_PALETTE.woodearBrown, UDK_PALETTE.glowLanternAmber, rimT * 0.65)
            : lerpColorHex(UDK_PALETTE.capVioletDark, UDK_PALETTE.glowCyanDeep, rimT * 0.72);
          g.set(wx, ay + dy, wz, col, 'foliage');
        }
      }
    }
  }
  // Anchor lip firmly back into stalk
  g.box(Math.round(ax) - 1, ay, Math.round(az) - 1, Math.round(ax) + 1, ay + 2, Math.round(az) + 1, paints.stemTaupe, 'plaster');
}

function drawMyceliumCap(g, capCx, capCz, gillBaseY, rx, rz, domeH, rimDroop, pleats, isSecondary, paints) {
  const irx = Math.ceil(rx + 2);
  const irz = Math.ceil(rz + 2);

  for (let dz = -irz; dz <= irz; dz += 1) {
    for (let dx = -irx; dx <= irx; dx += 1) {
      const ang = Math.atan2(dz, dx);
      // Pleated radial scallop waves around cap silhouette
      const scallop = 1.0 + 0.065 * Math.sin(ang * pleats) + 0.03 * Math.cos(ang * (pleats * 0.5));
      const nx = dx / (rx * scallop);
      const nz = dz / (rz * scallop);
      const r2 = nx * nx + nz * nz;
      if (r2 > 1.0) continue;
      const rNorm = Math.sqrt(r2);

      // Open umbrella underside: subtle upward inner vault so glowing cyan-and-amber gills show brightly!
      const droop = Math.round(Math.pow(rNorm, 2.6) * rimDroop);
      const vaultLift = rNorm < 0.88 ? Math.round(Math.sin(rNorm * Math.PI) * (isSecondary ? 1.5 : 3.2)) : 0;
      const pleatH = Math.round(Math.cos(ang * pleats) * (isSecondary ? 1.0 : 1.6) * rNorm);
      const baseY = gillBaseY - droop + vaultLift;
      const archH = Math.max(2, Math.round(Math.sqrt(Math.max(0.05, 1 - r2 * 0.90)) * domeH) + pleatH);
      const topY = gillBaseY + archH;

      // Glowing radial cyan-and-amber underside gills!
      const gillSector = Math.sin(ang * (isSecondary ? 14 : 20));
      const isGillBlade = gillSector > 0.05 && rNorm > 0.25 && rNorm < 0.97;
      const isAltAmber = (Math.floor(((ang + Math.PI) / (Math.PI * 2)) * (isSecondary ? 8 : 10)) & 1) === 0;

      for (let y = baseY; y <= topY; y += 1) {
        const isBottom = y <= baseY + 1;
        const isTopLayer = y >= topY - 1;
        const isRim = rNorm > 0.93 && y <= baseY + 1;

        if (isBottom && rNorm > 0.25 && rNorm < 0.96) {
          if (isGillBlade) {
            const gCol = isAltAmber
              ? lerpColorHex(UDK_PALETTE.glowLanternAmber, UDK_PALETTE.glowGoldVein, 1.0 - Math.abs(rNorm - 0.62))
              : lerpColorHex(UDK_PALETTE.glowCyanDeep, UDK_PALETTE.glowAquaMint, 1.0 - Math.abs(rNorm - 0.62));
            g.set(capCx + dx, y, capCz + dz, gCol, 'emissive_rune');
          } else if (y === baseY) {
            g.set(capCx + dx, y, capCz + dz, UDK_PALETTE.capIndigo, 'foliage');
          } else {
            g.set(capCx + dx, y, capCz + dz, UDK_PALETTE.capVioletDark, 'foliage');
          }
          continue;
        }

        const heightT = (y - baseY) / Math.max(1, topY - baseY);
        const spotWave = Math.sin(dx * 0.34 + dz * 0.21) * Math.cos(dz * 0.33 - dx * 0.19);
        if (isRim) {
          g.set(
            capCx + dx,
            y,
            capCz + dz,
            isAltAmber ? UDK_PALETTE.glowGoldVein : UDK_PALETTE.glowAquaMint,
            'emissive_rune'
          );
        } else if (isTopLayer && spotWave > 0.72 && rNorm < 0.78) {
          g.set(
            capCx + dx,
            y,
            capCz + dz,
            rNorm < 0.42 ? UDK_PALETTE.glowAquaMint : UDK_PALETTE.glowCyanBright,
            'emissive_rune'
          );
        } else {
          // Smooth velvety pleated cap bands (indigo skirt -> violet -> teal-cyan crown)
          const c = heightT < 0.30
            ? lerpColorHex(UDK_PALETTE.capIndigo, UDK_PALETTE.capVioletDark, Math.floor(heightT * 10) / 3)
            : heightT < 0.70
              ? lerpColorHex(UDK_PALETTE.capVioletDark, isSecondary ? 0x2c6e85 : UDK_PALETTE.capVioletMid, Math.floor((heightT - 0.30) * 10) / 4)
              : lerpColorHex(isSecondary ? 0x2c6e85 : UDK_PALETTE.capVioletMid, 0x3b8f9c, Math.floor((heightT - 0.70) * 10) / 3);
          const shaded = gillSector > 0 ? shadeColorHex(c, 1.08) : shadeColorHex(c, 0.90);
          g.set(capCx + dx, y, capCz + dz, shaded, 'foliage');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MAT_KEYS],
  });

  const paints = {
    basaltXY: paint('ashlar', UDK_PALETTE.basaltBase, { plane: 'xy', courseH: 5, blockW: 11, variance: 0.12 }),
    limestoneXZ: paint('ashlar', UDK_PALETTE.limestoneDark, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.12 }),
    limestoneWarm: paint('ashlar', UDK_PALETTE.limestoneWarm, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.10 }),
    mossDark: paint('fur', 0x265955, { variance: 0.13 }),
    mossBright: paint('fur', 0x3b8f7e, { variance: 0.12 }),
    soil: paint('plaster', 0x352c28, { plane: 'xz', variance: 0.12 }),
    stemCream: paint('plaster', UDK_PALETTE.stemIvory, { plane: 'xy', variance: 0.08 }),
    stemTaupe: paint('plaster', UDK_PALETTE.stemTaupe, { plane: 'xy', variance: 0.09 }),
    rootWood: paint('timber', UDK_PALETTE.fungalTimber, { plane: 'xy', plankW: 3, plankLen: 14, variance: 0.12 }),
    plankFloor: paint('timber', UDK_PALETTE.fungalPlank, { plane: 'xz', plankW: 4, plankLen: 18, variance: 0.10 }),
  };

  // 1. Irregular mossy stone terrace plinth (~6.4m x 6.0m base, y = 0..10)
  for (let y = 0; y <= 10; y += 1) {
    const shrink = y <= 3 ? 0 : y <= 6 ? 4 : 8;
    const rx = 62 - shrink;
    const rz = 56 - shrink;
    for (let z = CZ - rz - 2; z <= CZ + rz + 2; z += 1) {
      for (let x = CX - rx - 2; x <= CX + rx + 2; x += 1) {
        const ang = Math.atan2(z - CZ, x - CX);
        const lobe = 1.0 + 0.08 * Math.sin(ang * 5) + 0.05 * Math.cos(ang * 3 + 0.8);
        const d = Math.hypot((x - CX) / (rx * lobe), (z - CZ) / (rz * lobe));
        if (d > 1.0) continue;
        if (y === 10 || (y >= 6 && d > 0.88)) {
          const isMoss = hash2(x, z, 211) > 0.42 && (d > 0.56 || z < CZ - 16);
          const isSoil = !isMoss && d > 0.68 && hash2(x, z, 223) > 0.62;
          if (isMoss) {
            const glowSpeck = hash2(x, z, 229) > 0.94;
            g.set(x, y, z, glowSpeck ? UDK_PALETTE.glowAquaMint : (hash2(x, z, 227) > 0.48 ? paints.mossBright : paints.mossDark), glowSpeck ? 'emissive_rune' : 'foliage');
          } else if (isSoil) {
            g.set(x, y, z, paints.soil, 'soil');
          } else {
            g.set(x, y, z, y === 10 ? paints.limestoneWarm : paints.limestoneXZ, 'ashlar');
          }
        } else {
          g.set(x, y, z, y < 3 ? paints.basaltXY : paints.limestoneXZ, y < 3 ? 'stone' : 'ashlar');
        }
      }
    }
  }

  // Mossy curved front stone terrace steps ascending toward arched root doorway (+Z)
  const stepData = [
    { z0: CZ + 44, z1: CZ + 55, yTop: 3, halfW: 16 },
    { z0: CZ + 36, z1: CZ + 46, yTop: 6, halfW: 14 },
    { z0: CZ + 28, z1: CZ + 38, yTop: 9, halfW: 13 },
    { z0: CZ + 20, z1: CZ + 31, yTop: 11, halfW: 13 },
  ];
  for (const s of stepData) {
    for (let z = s.z0; z <= s.z1; z += 1) {
      for (let x = CX - s.halfW; x <= CX + s.halfW; x += 1) {
        if (Math.hypot((x - CX) / s.halfW, (z - (s.z0 + 4)) / (s.z1 - s.z0 + 4)) > 1.15) continue;
        g.box(x, 0, z, x, s.yTop, z, paints.limestoneWarm, 'ashlar');
        if (Math.abs(x - CX) >= s.halfW - 2 && hash2(x, z, 241) > 0.35) {
          g.set(x, s.yTop, z, paints.mossBright, 'foliage');
        }
      }
    }
  }

  // 2. Hollowed stout cream-bark mycelium stalk (y = 11..66) with organic S-curve & fluted roots
  const stalkBot = 11;
  const stalkTop = 66;
  const stalkWall = 6;
  const stalkCenter = (y) => {
    const t = (y - stalkBot) / (stalkTop - stalkBot);
    return {
      ox: Math.round(Math.sin(t * Math.PI * 1.1) * 3.0),
      oz: Math.round(Math.cos(t * Math.PI * 0.9) * 1.8 - 1.5),
      r: 22 + Math.pow(Math.max(0, 1 - t * 1.45), 1.8) * 12 + Math.pow(Math.max(0, t - 0.72) / 0.28, 1.5) * 6,
    };
  };

  for (let y = stalkBot; y <= stalkTop; y += 1) {
    const st = stalkCenter(y);
    const scx = CX + st.ox;
    const scz = CZ + st.oz;
    const ir = Math.ceil(st.r + 3);
    for (let z = scz - ir; z <= scz + ir; z += 1) {
      for (let x = scx - ir; x <= scx + ir; x += 1) {
        const ang = Math.atan2(z - scz, x - scx);
        const flute = 1.0 + 0.065 * Math.sin(ang * 9 + y * 0.08);
        const d = Math.hypot(x - scx, z - scz);
        const outerR = st.r * flute;
        if (d > outerR) continue;
        // Hollow dwelling interior (floor slab at y = 11..12)
        if (y > 12 && y < stalkTop - 3 && d < outerR - stalkWall) continue;
        const barkT = 0.5 + 0.5 * Math.sin(ang * 9 + y * 0.1);
        const isBase = y < 18;
        const col = isBase
          ? lerpColorHex(UDK_PALETTE.stemTaupe, UDK_PALETTE.stemIvory, (y - stalkBot) / 7)
          : lerpColorHex(UDK_PALETTE.stemTaupe, UDK_PALETTE.stemIvory, 0.35 + barkT * 0.65);
        g.set(x, y, z, col, 'plaster');
      }
    }
  }

  // Timber dwelling floor inside the hollowed stalk + warm interior glow lamp!
  g.box(CX - 18, 11, CZ - 18, CX + 18, 12, CZ + 18, paints.plankFloor, 'timber');
  g.box(CX - 2, 13, CZ - 4, CX + 2, 19, CZ, UDK_PALETTE.stemTaupe, 'plaster');
  g.box(CX - 2, 20, CZ - 4, CX + 2, 24, CZ, UDK_PALETTE.glowLanternAmber, 'emissive_rune');

  // 3. Arched woven-root doorway (+Z) carved through stalk front wall
  const doorHalfW = 10;
  const doorFloorY = 12;
  const doorTopY = 39;
  for (let y = doorFloorY; y <= doorTopY; y += 1) {
    const t = Math.max(0, (y - 25) / (doorTopY - 25));
    const hw = Math.round(doorHalfW * Math.sqrt(Math.max(0, 1 - t * t)));
    if (hw >= 1) {
      g.clearBox(CX - hw, y, CZ + 6, CX + hw, y, CZ + 38);
    }
  }
  // Braided curved woven roots framing the doorway and anchoring deeply into the terrace
  for (const side of [-1, 1]) {
    strand(g, [
      [CX + side * 16, 8, CZ + 31],
      [CX + side * 14, 18, CZ + 28],
      [CX + side * 12, 29, CZ + 27],
      [CX + side * 6, 39, CZ + 26],
      [CX, 42, CZ + 26],
    ], paints.rootWood, 2.2, 'timber');
    strand(g, [
      [CX + side * 20, 9, CZ + 24],
      [CX + side * 15, 22, CZ + 28],
      [CX + side * 10, 34, CZ + 29],
      [CX + side * 2, 43, CZ + 28],
    ], shadeColorHex(UDK_PALETTE.fungalTimber, 1.18), 1.4, 'timber');
    // Grounded flared root buttresses placed cleanly at flanks & rear (never blocking +Z doorway!)
    const flankAngs = side < 0 ? [Math.PI * 0.88, -Math.PI * 0.72] : [Math.PI * 0.12, -Math.PI * 0.28];
    for (const rAng of flankAngs) {
      strand(g, [
        [CX + Math.cos(rAng) * 20, 26, CZ + Math.sin(rAng) * 18],
        [CX + Math.cos(rAng) * 32, 16, CZ + Math.sin(rAng) * 30],
        [CX + Math.cos(rAng) * 39, 8, CZ + Math.sin(rAng) * 34],
      ], paints.rootWood, 2.5, 'timber');
    }
  }
  // Hanging amber spore lantern under doorway arch peak (solidly suspended from root crest!)
  g.box(CX, 35, CZ + 27, CX, 40, CZ + 27, paints.rootWood, 'timber');
  g.box(CX - 2, 31, CZ + 25, CX + 2, 35, CZ + 29, UDK_PALETTE.glowLanternAmber, 'emissive_rune');
  g.box(CX - 2, 35, CZ + 25, CX + 2, 35, CZ + 29, paints.rootWood, 'timber');
  g.box(CX - 2, 30, CZ + 25, CX + 2, 30, CZ + 29, paints.rootWood, 'timber');

  // 4. Round hobbit-style glowing porthole windows on East (+X), West (-X), and Rear (-Z)
  const portholes = [
    { ang: 0, wy: 32 },
    { ang: Math.PI, wy: 34 },
    { ang: -Math.PI * 0.5, wy: 36 },
    { ang: -Math.PI * 0.25, wy: 49 },
    { ang: Math.PI * 1.25, wy: 48 },
  ];
  for (const ph of portholes) {
    const st = stalkCenter(ph.wy);
    const wx = Math.round(CX + st.ox + Math.cos(ph.ang) * (st.r - 1));
    const wz = Math.round(CZ + st.oz + Math.sin(ph.ang) * (st.r - 1));
    const nx = Math.cos(ph.ang);
    const nz = Math.sin(ph.ang);
    const tx = -nz;
    const tz = nx;
    for (let dy = -5; dy <= 5; dy += 1) {
      for (let du = -5; du <= 5; du += 1) {
        const d = Math.hypot(du, dy);
        if (d > 5.4) continue;
        const px = Math.round(wx + tx * du);
        const py = ph.wy + dy;
        const pz = Math.round(wz + tz * du);
        if (d > 3.5) {
          g.box(px, py, pz, Math.round(px + nx * 2), py, Math.round(pz + nz * 2), paints.rootWood, 'timber');
        } else {
          g.clearBox(Math.round(px - nx * 4), py, Math.round(pz - nz * 4), Math.round(px + nx * 2), py, Math.round(pz + nz * 2));
          g.set(Math.round(px - nx * 2), py, Math.round(pz - nz * 2), (ph.wy % 4 === 0 ? UDK_PALETTE.glowLanternAmber : UDK_PALETTE.glowCyanBright), 'emissive_rune');
          g.set(px, py, pz, ph.wy % 4 === 0 ? 0xf5cf7a : 0x56d8e0, 'glass');
        }
      }
    }
  }

  // 5. Layered pleated main mushroom cap (~5.8m wide!) + offset upper secondary crown cap
  const topSt = stalkCenter(stalkTop);
  drawMyceliumCap(g, CX + topSt.ox, CZ + topSt.oz, 65, 57, 53, 30, 3, 14, false, paints);
  // Secondary offset tiered mini-cap awning above main dome for unmistakable layered Myconid silhouette
  drawMyceliumCap(g, CX + topSt.ox + 10, CZ + topSt.oz - 6, 91, 28, 26, 19, 2, 10, true, paints);
  // Mycelial neck bridging main cap seamlessly into secondary crown cap
  strand(g, [
    [CX + topSt.ox + 4, 80, CZ + topSt.oz - 3],
    [CX + topSt.ox + 9, 93, CZ + topSt.oz - 6],
  ], paints.stemCream, 6.2, 'plaster');

  // 6. Spiraling night-glow shelf fungi bracket ledges clinging up the stalk exterior
  const shelves = [
    { ang: 0.45, y: 24, r: 9.5, amber: false },
    { ang: 0.92, y: 36, r: 8.5, amber: true },
    { ang: 2.35, y: 26, r: 9.0, amber: false },
    { ang: 2.75, y: 40, r: 7.5, amber: true },
    { ang: -1.1, y: 28, r: 10.0, amber: false },
    { ang: -2.0, y: 46, r: 8.0, amber: false },
  ];
  for (const sf of shelves) {
    const st = stalkCenter(sf.y);
    const ax = CX + st.ox + Math.cos(sf.ang) * (st.r - 1);
    const az = CZ + st.oz + Math.sin(sf.ang) * (st.r - 1);
    drawShelfFungus(g, ax, sf.y, az, sf.ang, sf.r, sf.amber, paints);
  }

  // 7. Cluster of small companion night-glow mushrooms grounded on the mossy terrace
  drawSmallGlowMushroom(g, CX - 30, 9, CZ + 24, 14, 9.0, -3, 2, false, paints);
  drawSmallGlowMushroom(g, CX - 39, 8, CZ + 15, 9, 6.0, -2, -1, true, paints);
  drawSmallGlowMushroom(g, CX + 31, 9, CZ + 22, 16, 10.0, 3, 2, true, paints);
  drawSmallGlowMushroom(g, CX + 40, 8, CZ + 10, 10, 6.5, 2, 0, false, paints);
  drawSmallGlowMushroom(g, CX + 28, 9, CZ - 30, 13, 8.5, 2, -2, false, paints);
  drawSmallGlowMushroom(g, CX - 26, 9, CZ - 28, 11, 7.2, -2, -2, true, paints);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrCtx = entryId, maybeCtx = {}) {
  const id = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx) || {};
  const g = buildGrid();
  return finish(id, g, ctx, {
    entryId,
    voxelSize: VOXEL_SIZE,
    fluidContainers,
    fluidSources,
    interactionSockets,
    atomicSpec,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
