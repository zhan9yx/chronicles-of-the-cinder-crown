/**
 * @file src/content/packs/props_civic/city_enrichment_v2/w24_loot_supply_barrel_stash.js
 * Wave-25C2 rebuild of mc_loot_supply_barrel_stash.
 * Smoothly curved oak stave barrel with recessed chime rim and individual
 * plank seams on top lid, circular turned wooden bung plug with iron latch,
 * raised 1-voxel relief iron hoops with rivets, plus coiled hemp rope and
 * small strapped supply parcel tucked beside the base.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_loot_supply_barrel_stash';
const VS = 0.012;

const MATERIALS = [
  'timber',
  'endgrain',
  'iron',
  'brass',
  'fabric',
];

export const atomicSpec = {
  id: entryId,
  name: 'Supply Barrel Stash',
  category: 'props_civic',
  voxelSizeMeters: VS,
  silhouette: 'curved coopered oak barrel with raised riveted iron hoops, recessed plank lid with round bung plug, beside coiled rope and strapped canvas parcel',
  materials: MATERIALS,
};

export function build(ctx = {}) {
  const W = 92;
  const H = 78;
  const D = 88;
  const grid = new VoxelCraftGrid(W, H, D, {
    voxelSizeMeters: VS,
    materialKeys: MATERIALS,
  });

  // Barrel center shifted slightly -X so rope & parcel sit nicely inside bounds
  const cx = 32;
  const cz = 42;
  const barrelH = 71; // y = 0..71
  const rHead = 17.5;
  const rBelly = 22.8;
  const lidY = 66;    // Recessed chime rim rises to y = 71

  // Palette (integer hex only)
  const STAVE_HUES = [0x7b4f2a, 0x8d5c32, 0x6b4322, 0x956438, 0x734926, 0x84542c];
  const STAVE_SEAM = 0x382312;
  const OAK_RIM = 0x5c391c;
  const BUNG_DARK = 0x452a15;
  const BUNG_MID = 0x664123;
  const IRON_DARK = 0x22262d;
  const IRON_MID = 0x39404a;
  const IRON_RIVET = 0x6e7685;
  const BRASS_MID = 0xc99c3c;
  const BRASS_HI = 0xe8c36a;
  const ROPE_LIGHT = 0xc4a46b;
  const ROPE_MID = 0xa6854f;
  const ROPE_DARK = 0x7d6033;
  const CANVAS_BASE = 0x8f8262;
  const CANVAS_SHADOW = 0x695e44;
  const STRAP_DARK = 0x472d19;
  const SEAL_RED = 0x912b2b;

  const paintStave = STAVE_HUES.map((h) =>
    paint('timber', h, { plane: 'xy', plankW: 5, plankLen: 42, mortar: false, variance: 0.06 })
  );
  const paintLidPlank = [0x7c512c, 0x8a5b32, 0x6f4624, 0x83552d].map((h) =>
    paint('timber', h, { plane: 'xz', plankW: 5, plankLen: 36, mortar: false, variance: 0.05 })
  );
  const paintIron = paint('metal', IRON_MID, { variance: 0.05 });
  const paintCanvas = paint('silk', CANVAS_BASE, { variance: 0.06 });
  const paintEnd = paint('endgrain', BUNG_MID, { variance: 0.06 });

  function barrelRadiusAtY(y) {
    const t = (y - barrelH * 0.5) / (barrelH * 0.5); // -1..+1
    return rBelly - (rBelly - rHead) * (t * t);
  }

  // Iron hoop bands (1 voxel raised relief outside barrel radius)
  const hoops = [
    [4, 8],
    [19, 23],
    [48, 52],
    [63, 67],
  ];

  function isHoopY(y) {
    for (const [y0, y1] of hoops) {
      if (y >= y0 && y <= y1) return [y0, y1];
    }
    return null;
  }

  // 1. Smoothly curved coopered oak stave barrel (y = 0..71)
  const numStaves = 20;
  for (let y = 0; y <= barrelH; y++) {
    const r = barrelRadiusAtY(y);
    const hoopRange = isHoopY(y);
    const isHoopEdge = hoopRange && (y === hoopRange[0] || y === hoopRange[1]);
    const isHoopMid = hoopRange && y === Math.floor((hoopRange[0] + hoopRange[1]) * 0.5);
    const rMax = Math.ceil(r + (hoopRange ? 2 : 1));

    for (let z = cz - rMax; z <= cz + rMax; z++) {
      for (let x = cx - rMax; x <= cx + rMax; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const dist = Math.hypot(dx, dz);

        // Chime hollow above lidY
        if (y > lidY) {
          const innerChimeR = r - 2.3;
          if (dist < innerChimeR) continue;
        }
        // Subtle hollow bottom underside
        if (y < 3) {
          if (dist < r - 2.8) continue;
        }

        // Raised 1-voxel relief iron hoop outside stave wall
        if (hoopRange && dist > r && dist <= r + 1.15) {
          const ang = Math.atan2(dz, dx) + Math.PI; // 0..2pi
          const hoopSeg = (ang / (Math.PI * 2)) * 12;
          const isRivet = isHoopMid && Math.abs(hoopSeg - Math.round(hoopSeg)) < 0.08;
          if (isRivet) {
            const rx = cx + Math.round((dx / dist) * (r + 1.35));
            const rz = cz + Math.round((dz / dist) * (r + 1.35));
            grid.set(rx, y, rz, IRON_RIVET, 'iron');
          }
          grid.set(x, y, z, isHoopEdge ? IRON_DARK : paintIron(x, y, z), 'iron');
          continue;
        }

        if (dist <= r) {
          // Only fill shell near surface, plus top lid & bottom floor
          const isShell = (dist >= r - 2.4) || (y >= lidY - 2 && y <= lidY) || (y >= 3 && y <= 5);
          if (!isShell) continue;

          if (y === lidY && dist < r - 2.1) {
            // Top lid with individual horizontal plank seams
            const py = (z - (cz - 20));
            const isSeam = (py % 6 === 0);
            const pIdx = Math.abs(Math.floor(py / 6)) % paintLidPlank.length;
            grid.set(x, y, z, isSeam ? STAVE_SEAM : paintLidPlank[pIdx](x, y, z), 'timber');
            continue;
          }

          if (y === barrelH) {
            // Beveled top chime rim edge
            grid.set(x, y, z, dist >= r - 1.2 ? OAK_RIM : STAVE_SEAM, 'endgrain');
            continue;
          }

          // Vertical oak staves with subtle recessed seam lines
          const ang = Math.atan2(dz, dx) + Math.PI;
          const stavePos = (ang / (Math.PI * 2)) * numStaves;
          const staveIdx = Math.floor(stavePos) % numStaves;
          const staveFrac = stavePos - Math.floor(stavePos);
          const isSeam = (dist >= r - 1.0) && (staveFrac < 0.08 || staveFrac > 0.92);

          if (isSeam) {
            grid.set(x, y, z, STAVE_SEAM, 'timber');
          } else {
            grid.set(x, y, z, paintStave[staveIdx % paintStave.length](x, y, z), 'timber');
          }
        }
      }
    }
  }

  // 2. Circular turned wooden bung plug with iron latch on top lid
  const bungX = cx + 4;
  const bungZ = cz + 5;
  for (let dz = -4; dz <= 4; dz++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 4.1) {
        // Dark collar groove around circular bung
        grid.set(bungX + dx, lidY, bungZ + dz, STAVE_SEAM, 'timber');
      }
      if (d <= 3.5) {
        grid.set(bungX + dx, lidY + 1, bungZ + dz, d > 2.6 ? BUNG_DARK : paintEnd(bungX + dx, lidY + 1, bungZ + dz), 'endgrain');
      }
      if (d <= 2.3) {
        grid.set(bungX + dx, lidY + 2, bungZ + dz, d > 1.4 ? BUNG_MID : BUNG_DARK, 'endgrain');
      }
    }
  }
  // Flat forged iron retaining latch bar & staple across circular bung plug
  for (let dx = -5; dx <= 5; dx++) {
    grid.set(bungX + dx, lidY + (Math.abs(dx) <= 2 ? 3 : Math.abs(dx) <= 3 ? 2 : 1), bungZ, IRON_MID, 'iron');
  }
  grid.set(bungX - 5, lidY + 1, bungZ, IRON_RIVET, 'iron');
  grid.set(bungX + 5, lidY + 1, bungZ, IRON_RIVET, 'iron');
  grid.set(bungX, lidY + 3, bungZ, IRON_RIVET, 'iron');

  // Side round cooper's tap/bung boss on front belly stave (+Z)
  const tapY = 34;
  const tapZ = Math.round(cz + barrelRadiusAtY(tapY));
  for (let dy = -3; dy <= 3; dy++) {
    for (let dx = -3; dx <= 3; dx++) {
      const d = Math.hypot(dx, dy);
      if (d <= 3.2 && d >= 1.8) {
        grid.set(cx + dx, tapY + dy, tapZ, IRON_MID, 'iron');
      } else if (d < 1.8) {
        grid.set(cx + dx, tapY + dy, tapZ + 1, BUNG_MID, 'endgrain');
        grid.set(cx + dx, tapY + dy, tapZ, BUNG_DARK, 'endgrain');
      }
    }
  }

  // 3. Coiled hemp rope tucked tightly beside the base (+X, +Z)
  const ropeCX = 63;
  const ropeCZ = 55;
  const ropeTurns = [
    { rMajor: 10.5, rMinor: 2.3, yCenter: 2 },
    { rMajor: 6.2, rMinor: 2.2, yCenter: 2 },
    { rMajor: 8.3, rMinor: 2.1, yCenter: 5.5 },
    { rMajor: 4.5, rMinor: 1.9, yCenter: 6.5 },
  ];

  for (const turn of ropeTurns) {
    const steps = 64;
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      const tx = ropeCX + Math.cos(a) * turn.rMajor;
      const tz = ropeCZ + Math.sin(a) * turn.rMajor;
      for (let dy = -3; dy <= 3; dy++) {
        for (let dz = -3; dz <= 3; dz++) {
          for (let dx = -3; dx <= 3; dx++) {
            const x = Math.round(tx + dx);
            const y = Math.round(turn.yCenter + dy);
            const z = Math.round(tz + dz);
            if (y < 0) continue;
            const dMinor = Math.hypot(dx, dy, dz);
            if (dMinor <= turn.rMinor) {
              // Twisted diagonal hemp strand shading
              const twist = Math.sin(a * 14 + dy * 1.1);
              const col = twist > 0.35 ? ROPE_LIGHT : twist < -0.35 ? ROPE_DARK : ROPE_MID;
              grid.set(x, y, z, col, 'fabric');
            }
          }
        }
      }
    }
  }
  // Trailing loose rope tail connecting coil right up to the barrel base
  for (let i = 0; i <= 20; i++) {
    const t = i / 20;
    const tx = ropeCX - 8 - t * 10;
    const tz = ropeCZ - 7 - Math.sin(t * Math.PI) * 3;
    for (let dy = 0; dy <= 2; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        const x = Math.round(tx);
        const z = Math.round(tz + dz);
        if (Math.abs(dz) + dy <= 2) {
          grid.set(x, dy, z, (i + dy) % 3 === 0 ? ROPE_DARK : ROPE_MID, 'fabric');
        }
      }
    }
  }

  // 4. Small strapped supply parcel tucked beside the base (+X, -Z)
  const px0 = 51;
  const px1 = 75;
  const pz0 = 19;
  const pz1 = 38;
  const pH = 17;

  for (let z = pz0; z <= pz1; z++) {
    for (let x = px0; x <= px1; x++) {
      const nx = (x - (px0 + px1) * 0.5) / ((px1 - px0) * 0.5);
      const nz = (z - (pz0 + pz1) * 0.5) / ((pz1 - pz0) * 0.5);
      // Slight rounded canvas pillow silhouette
      const dome = Math.max(0, 1 - 0.18 * (nx * nx + nz * nz));
      const topY = Math.round(pH * dome);

      for (let y = 0; y <= topY; y++) {
        const edgeX = (x === px0 || x === px1);
        const edgeZ = (z === pz0 || z === pz1);
        // Slightly round vertical corners on bottom/top
        if (edgeX && edgeZ && (y === 0 || y === topY)) continue;

        const isStrapX = (Math.abs(x - 58) <= 1 || Math.abs(x - 68) <= 1);
        const isStrapZ = (Math.abs(z - 28.5) <= 1.2);
        const onTop = (y === topY);
        const onSide = (edgeX || edgeZ);

        if ((isStrapX || isStrapZ) && (onTop || onSide)) {
          grid.set(x, y, z, STRAP_DARK, 'timber');
          // Slightly raised strap relief on top
          if (onTop) {
            grid.set(x, y + 1, z, STRAP_DARK, 'timber');
          }
        } else {
          // Subtle fabric fold creases
          const isCrease = ((x + y) % 9 === 0 && onSide);
          grid.set(x, y, z, isCrease ? CANVAS_SHADOW : paintCanvas(x, y, z), 'fabric');
        }
      }
    }
  }
  // Small raised brass buckles where leather straps intersect on top
  for (const bkx of [58, 68]) {
    const by = pH + 1;
    grid.box(bkx - 1, by, 27, bkx + 1, by + 1, 30, BRASS_MID, 'brass');
    grid.set(bkx, by + 1, 28, BRASS_HI, 'brass');
    grid.set(bkx, by + 1, 29, STRAP_DARK, 'timber');
  }
  // Wax seal / crimson supply tag next to front buckle
  for (let dz = -1; dz <= 1; dz++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) + Math.abs(dz) <= 1) {
        grid.set(63 + dx, pH + 1, 33 + dz, SEAL_RED, 'fabric');
      }
    }
  }

  // Ensure solid contact bridge tucked underneath between barrel base and parcel
  grid.box(46, 0, 26, 52, 2, 33, ROPE_DARK, 'fabric');

  grid.pruneFloatingVoxels();
  return buildCraftAssetHandle(entryId, grid, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
    aoStrength: 1.0,
    heightGroundShade: 0.12,
  });
}

export const buildVisual = build;

export const entry = {
  id: entryId,
  name: 'Supply Barrel Stash',
  category: 'props_civic',
  voxelSizeMeters: VS,
  buildVisual: build,
  build,
  atomicSpec,
};

export const entries = [entry];
export default build;
