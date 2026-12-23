/**
 * @file src/content/packs/buildings_rural/farmlands_pastures_and_fences/standalone/w7_flora_c10_frm_irrigated_rice_paddy.js
 * Session 5 Wave 7 Unlocked Flora Standalone Module (OPT1):
 * c10_frm_irrigated_rice_paddy (Irrigated Rice Paddy).
 * Cross-engine compliant: zero three imports, semantic materials, dry hollow aquatic beds,
 * pure-data sidecars, zero top-level eager build().
 */

import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_frm_irrigated_rice_paddy';

export const spec = Object.freeze({
  id: entryId,
  name: 'Irrigated Rice Paddy',
  category: 'flora',
  botanicalTier: 'opt1',
  archetype: 'aquatic_bed',
  voxelSizeMeters: 0.045,
  tags: Object.freeze(['flora', 'opt1', 'aquatic_bed']),
});

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['flora', 'opt1']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.16, 1.35, 2.16]),
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([2.16, 1.35, 2.16]),
      }),
    ]),
  }),
});

export const windSwaySpec = Object.freeze({
  mode: 'botanical_sway',
  tier: 'opt1',
  stiffness: 0.72,
  amplitudeM: 0.06,
  freqHz: 0.95,
  gustResponse: 0.85,
  phaseSeed: 388,
});

export const fluidContainers = Object.freeze([
  Object.freeze({
    id: 'c10_frm_irrigated_rice_paddy_bed',
    kind: 'aquatic_flora_bed',
    closedShell: true,
    initialVolumeLiters: 0,
    initialMass: 0,
    capacityLiters: 48.0,
    floorY: 0.09,
    rimY: 0.27,
    innerBoundsM: { min: [-0.81, 0.09, -0.81], max: [0.81, 0.27, 0.81] },
    fillPort: { localPos: [0, 0.27, 0], normal: [0, 1, 0], radiusM: 0.72 },
    pourPort: { localPos: [0.81, 0.27, 0], normal: [0.707, 0.707, 0], radiusM: 0.22 },
  }),
]);

export function build(id = entryId, ctx = {}) {
  const VS = 0.045;
  const g = grid(56, 38, 56, VS);

  const lod1 = (ctx.lodLevel ?? 0) >= 1;
  let _s = 3617285388 >>> 0;
  const rnd = () => { _s = (Math.imul(_s, 1664525) + 1013904223) >>> 0; return _s / 4294967296; };

  const bundDark = paint('ashlar', 0x473828);
  const bundMid = paint('ashlar', 0x614e39);
  const bundGrass = paint('thatch', 0x527332);
  const bundMoss = paint('thatch', 0x688c3f);
  const mudFloorDark = paint('ashlar', 0x3b2e21);
  const mudFloorMid = paint('ashlar', 0x4f3e2d);
  const sluiceStone = paint('ashlar', 0x737d87);
  const sluiceWood = paint('timber', 0x6b4b2e);
  const bladeDeep = paint('thatch', 0x356926);
  const bladeMid = paint('thatch', 0x518c34);
  const bladeSun = paint('thatch', 0x78b041);
  const grainDark = paint('thatch', 0xc99628);
  const grainGold = paint('thatch', 0xebbd42);
  const grainTip = paint('thatch', 0xf7d560);

  const minX = 4;
  const maxX = 51;
  const minZ = 4;
  const maxZ = 51;

  // Grounded rectangular/square earth foundation (flush at minY = 0)
  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      g.set(x, 0, z, bundDark(x, 0, z), 'soil');
      const isCorner = (x < minX + 2 || x > maxX - 2) && (z < minZ + 2 || z > maxZ - 2);
      if (!isCorner) {
        g.set(x, 1, z, mudFloorDark(x, 1, z), 'soil');
      } else {
        g.set(x, 1, z, bundDark(x, 1, z), 'soil');
      }
    }
  }

  // Strictly DRY recessed terraced mud floor (y = 2) with subtle plowed furrow ridges
  for (let z = minZ + 4; z <= maxZ - 4; z++) {
    const ridge = (z % 6 === 0 || z % 6 === 1);
    for (let x = minX + 4; x <= maxX - 4; x++) {
      const upperSide = x < 26;
      const fy = upperSide ? 2 : 1;
      const col = ridge ? mudFloorMid(x, fy, z) : mudFloorDark(x, fy, z);
      g.set(x, fy, z, col, 'soil');
      if (upperSide && ridge && x > minX + 5 && x < 24 && (x + z) % 3 !== 0) {
        g.set(x, 2, z, mudFloorMid(x, 2, z), 'soil');
      }
    }
  }

  // Raised rectangular mud bund embankment walls around all 4 sides + central terrace divider bund
  const isOuterBund = (x, z) => (
    x <= minX + 4 || x >= maxX - 4 || z <= minZ + 4 || z >= maxZ - 4
  );
  const isDividerBund = (x, z) => (
    x >= 25 && x <= 28 && z >= minZ + 3 && z <= maxZ - 3
  );

  for (let z = minZ; z <= maxZ; z++) {
    for (let x = minX; x <= maxX; x++) {
      const outer = isOuterBund(x, z);
      const divider = isDividerBund(x, z);
      if (!outer && !divider) continue;

      const edgeDist = Math.min(x - minX, maxX - x, z - minZ, maxZ - z);
      const hVar = ((Math.sin(x * 0.45 + z * 0.35) * 0.5 + 0.5) > 0.65) ? 1 : 0;
      const topY = outer ? (edgeDist === 0 ? 3 : edgeDist === 1 ? 5 : 6 + (edgeDist === 2 ? hVar : 0)) : 5;

      // Carve small dry stone sluice notch on divider bund (z = 25..30)
      const isSpillway = divider && z >= 25 && z <= 30;
      const capY = isSpillway ? 3 : topY;

      for (let y = 1; y <= capY; y++) {
        if (isSpillway && y >= 2) {
          g.set(x, y, z, sluiceStone(x, y, z), 'stone');
        } else if (y === capY && y >= 5) {
          const grassCol = ((x + z) % 3 === 0) ? bundMoss(x, y, z) : bundGrass(x, y, z);
          g.set(x, y, z, grassCol, 'foliage');
        } else {
          g.set(x, y, z, y <= 2 ? bundDark(x, y, z) : bundMid(x, y, z), 'soil');
        }
      }
    }
  }

  // Small wooden irrigation sluice gate frame on the outer left bund (x = 4..8, z = 25..30)
  for (let y = 2; y <= 9; y++) {
    g.set(6, y, 25, sluiceWood(6, y, 25), 'timber');
    g.set(6, y, 30, sluiceWood(6, y, 30), 'timber');
  }
  for (let z = 25; z <= 30; z++) {
    g.set(6, 9, z, sluiceWood(6, 9, z), 'timber');
    if (z >= 26 && z <= 29) {
      g.set(6, 3, z, sluiceStone(6, 3, z), 'stone');
      g.clear(5, 4, z);
      g.clear(6, 4, z);
      g.clear(7, 4, z);
      g.clear(8, 4, z);
      g.clear(5, 5, z);
      g.clear(6, 5, z);
      g.clear(7, 5, z);
      g.clear(8, 5, z);
    }
  }

  // Small sparse grass tufts anchored along the outer bund top edges
  const tuftStep = lod1 ? 9 : 6;
  for (let i = minX + 5; i <= maxX - 5; i += tuftStep) {
    for (const [tx, tz] of [[i, minZ + 2], [i, maxZ - 2], [minX + 2, i], [maxX - 2, i]]) {
      if (tx >= 4 && tx <= 8 && tz >= 24 && tz <= 31) continue;
      if (rnd() > 0.55) {
        g.set(tx, 7, tz, bundMoss(tx, 7, tz), 'foliage');
        if (rnd() > 0.5) g.set(tx, 8, tz, bladeSun(tx, 8, tz), 'foliage');
      }
    }
  }

  // Helper to plant a lush tufted grassy rice bunch with arching drooping golden panicles
  const plantRiceBunch = (rx, baseY, rz, swayAng) => {
    // Tight root tiller collar seated directly into dry mud floor
    g.ellipsoid(rx, baseY + 0.8, rz, 1.35, 1.1, 1.35, bladeDeep, 'foliage');

    const bladeCount = lod1 ? 5 : 7;
    for (let b = 0; b < bladeCount; b++) {
      const a = (b / bladeCount) * Math.PI * 2 + rnd() * 0.35;
      const len = 3.2 + rnd() * 2.2;
      const h = 11 + rnd() * 5;
      const midR = len * 0.55;
      const dx = Math.cos(a);
      const dz = Math.sin(a);
      const col = b % 3 === 0 ? bladeSun : b % 2 === 0 ? bladeMid : bladeDeep;
      strand(
        g,
        [
          [rx, baseY, rz],
          [rx + dx * midR, baseY + h * 0.72, rz + dz * midR],
          [rx + dx * len, baseY + h * 0.86, rz + dz * len],
        ],
        col,
        0.58,
        'foliage'
      );
    }

    // Arching golden grain panicles that bow gracefully downward under grain weight
    const panicleCount = lod1 ? 2 : 3;
    for (let p = 0; p < panicleCount; p++) {
      const pa = swayAng + (p - 1) * 0.9 + rnd() * 0.35;
      const pdx = Math.cos(pa);
      const pdz = Math.sin(pa);
      const rise = 16 + rnd() * 4.5;
      const reach = 3.8 + rnd() * 2.0;

      // Upper slender culm rising out of the grassy tuft
      strand(
        g,
        [
          [rx, baseY + 1, rz],
          [rx + pdx * (reach * 0.25), baseY + rise * 0.78, rz + pdz * (reach * 0.25)],
          [rx + pdx * (reach * 0.65), baseY + rise, rz + pdz * (reach * 0.65)],
        ],
        bladeSun,
        0.55,
        'foliage'
      );

      // Drooping golden panicle head arching outward and downward
      const gx0 = rx + pdx * (reach * 0.65);
      const gy0 = baseY + rise;
      const gz0 = rz + pdz * (reach * 0.65);
      const gx1 = rx + pdx * (reach * 1.15);
      const gy1 = baseY + rise - 1.2;
      const gz1 = rz + pdz * (reach * 1.15);
      const gx2 = rx + pdx * (reach * 1.48);
      const gy2 = baseY + rise - 4.0;
      const gz2 = rz + pdz * (reach * 1.48);
      strand(
        g,
        [
          [gx0, gy0, gz0],
          [gx1, gy1, gz1],
          [gx2, gy2, gz2],
        ],
        p === 0 ? grainTip : grainGold,
        0.78,
        'foliage'
      );
      g.set(Math.round(gx1), Math.round(gy1 - 1), Math.round(gz1), grainDark(gx1, gy1, gz1), 'foliage');
      g.set(Math.round(gx2), Math.round(gy2), Math.round(gz2), grainDark(gx2, gy2, gz2), 'foliage');
    }
  };

  // Plant neat agricultural rows in both recessed dry terraces (upper: x=12..22, lower: x=33..43)
  const upperXs = [13, 21];
  const lowerXs = [33, 42];
  const rowZs = [13, 22, 31, 41];
  const baseSway = 0.28;

  for (const rx of upperXs) {
    for (const rz of rowZs) {
      plantRiceBunch(rx + (rnd() - 0.5) * 0.8, 2, rz + (rnd() - 0.5) * 0.8, baseSway + (rnd() - 0.5) * 0.35);
    }
  }
  for (const rx of lowerXs) {
    for (const rz of rowZs) {
      plantRiceBunch(rx + (rnd() - 0.5) * 0.8, 1, rz + (rnd() - 0.5) * 0.8, baseSway + (rnd() - 0.5) * 0.35);
    }
  }

  return finish(id, g, ctx);
}

export default build;
