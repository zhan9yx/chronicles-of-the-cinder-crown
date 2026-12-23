import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_hrb_coiled_hawser_rope_rack';

const SX = 104;
const SY = 84;
const SZ = 52;
const VS = 0.02;
const MAT_KEYS = ['timber', 'endgrain', 'iron', 'fabric', 'brass'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Coiled Hawser Rope Rack',
  category: 'prop',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['harbor', 'rope', 'hawser', 'oak', 'rack', 'marlinspike', 'prop']),
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const oakXY = paint('timber', 0x7c5c3e, { plane: 'xy', plankW: 5, plankLen: 26, mortar: true });
  const oakZY = paint('timber', 0x6f5136, { plane: 'zy', plankW: 5, plankLen: 22, mortar: true });
  const oakXZ = paint('timber', 0x866647, { plane: 'xz', plankW: 4, plankLen: 28, mortar: true });
  const oakDark = paint('timber', 0x5c422c, { plane: 'xy', plankW: 4, plankLen: 20, mortar: true });
  const endgrain = paint('endgrain', 0x92704e, { variance: 0.08 });
  const iron = paint('metal', 0x3b3f44, { variance: 0.08 });
  const brass = paint('metal', 0xc29842, { variance: 0.07 });

  const ropeHeavy = (x, y, z) => {
    const t = Math.sin(x * 1.1 + y * 1.4 + z * 0.9);
    return paint('silk', t > 0.1 ? 0x997d50 : 0x6f5834)(x, y, z);
  };
  const ropeMid = (x, y, z) => {
    const t = Math.sin(x * 1.3 + y * 1.5 - z * 1.0);
    return paint('silk', t > 0.1 ? 0xae9260 : 0x846c43)(x, y, z);
  };
  const ropeLight = (x, y, z) => {
    const t = Math.sin(x * 1.5 - y * 1.3 + z * 1.1);
    return paint('silk', t > 0.1 ? 0xc2ab7d : 0x968158)(x, y, z);
  };
  const seizingCord = paint('silk', 0x4e3b27, { variance: 0.07 });

  const frameXs = [15, 88];
  const zCenter = 26;

  // --- 1. Slatted oak A-frame grounded at y=0 ---
  for (const fx of frameXs) {
    // Broad base sled runner at y=0..4
    g.box(fx - 3, 0, 4, fx + 3, 4, 47, oakZY, 'timber');
    // Chamfered sled toe tips
    g.clearBox(fx - 3, 3, 4, fx + 3, 4, 5);
    g.clearBox(fx - 3, 3, 46, fx + 3, 4, 47);
    g.box(fx - 2, 0, 4, fx + 2, 2, 4, endgrain, 'endgrain');
    g.box(fx - 2, 0, 47, fx + 2, 2, 47, endgrain, 'endgrain');

    // Front & back inclined A-frame legs meeting at apex (z=26, y=75)
    for (const side of [-1, 1]) {
      const zBot = zCenter + side * 18;
      const zTop = zCenter + side * 2.5;
      const steps = 72;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const py = Math.round(4 + t * 72);
        const pz = Math.round(zBot + (zTop - zBot) * t);
        g.box(fx - 2, py, pz - 2, fx + 2, py + 1, pz + 2, oakXY, 'timber');
      }

      // Iron corner bracket + rivets at sled-to-leg joint
      const jbZ = zBot;
      g.box(fx - 3, 4, jbZ - 3, fx + 3, 8, jbZ + 3, iron, 'iron');
      g.set(fx - 3, 6, jbZ - 2, brass, 'brass');
      g.set(fx + 3, 6, jbZ - 2, brass, 'brass');
    }

    // Horizontal A-frame tie brace (mid height)
    g.box(fx - 2, 34, 15, fx + 2, 39, 37, oakDark, 'timber');
    // Iron apex saddle gusset cap
    g.box(fx - 3, 72, zCenter - 5, fx + 3, 79, zCenter + 5, iron, 'iron');
    g.set(fx - 3, 75, zCenter, brass, 'brass');
    g.set(fx + 3, 75, zCenter, brass, 'brass');
  }

  // Lower horizontal slatted deck rails & cross slats (y=8..11)
  for (const lz of [12, 21, 31, 40]) {
    g.box(11, 8, lz - 2, 92, 10, lz + 2, oakXZ, 'timber');
    // Exposed endgrain tenon ends
    g.box(10, 8, lz - 1, 10, 10, lz + 1, endgrain, 'endgrain');
    g.box(93, 8, lz - 1, 93, 10, lz + 1, endgrain, 'endgrain');
  }
  // Support ledger cleats under deck slats
  for (const fx of [15, 88]) {
    g.box(fx - 2, 6, 9, fx + 2, 8, 43, oakDark, 'timber');
  }

  // Mid-height spreader rails with iron brackets
  for (const mz of [15, 37]) {
    g.box(10, 35, mz - 2, 93, 39, mz + 2, oakXY, 'timber');
    g.box(9, 36, mz - 1, 9, 38, mz + 1, endgrain, 'endgrain');
    g.box(94, 36, mz - 1, 94, 38, mz + 1, endgrain, 'endgrain');
    for (const fx of frameXs) {
      g.box(fx - 3, 34, mz - 3, fx + 3, 40, mz + 3, iron, 'iron');
    }
  }

  // Upper heavy notched ridge pole (y=74..79)
  g.box(5, 74, zCenter - 3, 98, 79, zCenter + 3, oakXY, 'timber');
  g.box(4, 75, zCenter - 2, 4, 78, zCenter + 2, endgrain, 'endgrain');
  g.box(99, 75, zCenter - 2, 99, 78, zCenter + 2, endgrain, 'endgrain');
  // Iron strap bands along ridge pole
  for (const bx of [15, 39, 64, 88]) {
    g.box(bx - 1, 73, zCenter - 4, bx + 1, 80, zCenter + 4, iron, 'iron');
  }

  // Subtle vertical back-stop slats across the lower frame
  for (const sx of [32, 52, 72]) {
    g.box(sx - 1, 10, 14, sx + 1, 35, 16, oakDark, 'timber');
  }

  // --- 2. Three distinct multi-turn coiled hemp hawsers ---
  const drawHangingCoil = (cx, topY, dropH, turns, spreadX, radZ, tubeR, colorFn) => {
    const steps = turns * 44;
    for (let tIdx = 0; tIdx < turns; tIdx++) {
      const ox = (tIdx - (turns - 1) * 0.5) * spreadX;
      const pts = [];
      const loopRy = dropH * 0.5 - (tIdx % 2) * 0.8;
      const loopCy = topY - loopRy - 0.5;
      const rx = radZ + (tIdx - (turns - 1) * 0.5) * 0.35;
      for (let i = 0; i <= 40; i++) {
        const a = (i / 40) * Math.PI * 2;
        const px = cx + ox + Math.sin(a * 2) * 0.3;
        const py = loopCy + Math.cos(a) * loopRy;
        const pz = zCenter + Math.sin(a) * rx;
        pts.push([px, py, pz]);
      }
      strand(g, pts, colorFn, tubeR, 'fabric');
    }
    // Seizing tie wrap near top neck below ridge pole
    const tiePts = [];
    const span = (turns - 1) * spreadX * 0.5 + tubeR + 1.2;
    for (let i = 0; i <= 24; i++) {
      const a = (i / 24) * Math.PI * 2;
      tiePts.push([
        cx + Math.cos(a) * span,
        topY - 9,
        zCenter + Math.sin(a) * (radZ * 0.55),
      ]);
    }
    strand(g, tiePts, seizingCord, 0.7, 'fabric');
  };

  // Left coil: thickest anchor hawser (5 heavy turns)
  drawHangingCoil(27, 74, 48, 5, 2.7, 9.2, 1.9, ropeHeavy);

  // Center coil: medium mooring line (6 turns)
  drawHangingCoil(52, 74, 39, 6, 2.1, 8.0, 1.45, ropeMid);

  // Right coil: thinnest dock/heaving line (5 neat turns)
  drawHangingCoil(75, 74, 33, 5, 1.7, 6.8, 1.15, ropeLight);

  // Bonus flat spiral coiled hawser resting solidly on the lower slatted shelf
  const flatPts = [];
  const flatSteps = 120;
  for (let i = 0; i <= flatSteps; i++) {
    const t = i / flatSteps;
    const ang = t * Math.PI * 2 * 3.8;
    const r = 3.2 + t * 9.5;
    const py = 11.8 + (t > 0.55 ? 2.4 : 0);
    flatPts.push([52 + Math.cos(ang) * r, py, 27 + Math.sin(ang) * (r * 0.85)]);
  }
  strand(g, flatPts, ropeMid, 1.4, 'fabric');
  // Second flat spare coil on right side of shelf
  const flatPts2 = [];
  for (let i = 0; i <= 84; i++) {
    const t = i / 84;
    const ang = t * Math.PI * 2 * 3.0;
    const r = 2.4 + t * 6.5;
    flatPts2.push([74 + Math.cos(ang) * r, 11.5, 28 + Math.sin(ang) * (r * 0.85)]);
  }
  strand(g, flatPts2, ropeLight, 1.15, 'fabric');

  // --- 3. Hanging brass marlinspike (right end) & rigging hook (left end) ---
  // Right end iron bracket + brass marlinspike
  g.box(91, 74, zCenter - 1, 99, 77, zCenter + 1, iron, 'iron');
  strand(g, [[98, 74, zCenter], [98, 69, zCenter]], iron, 0.7, 'iron');
  const spikeProfile = [
    [48, 0.4],
    [52, 0.8],
    [57, 1.3],
    [62, 1.9],
    [65, 2.3],
    [68, 2.0],
    [69, 1.3],
  ];
  lathe(g, 98, zCenter, spikeProfile, brass, 'brass');

  // Left end iron hook + hanging brass bell hook/shackle
  g.box(4, 74, zCenter - 1, 12, 77, zCenter + 1, iron, 'iron');
  const hookPts = [
    [5, 74, zCenter],
    [5, 67, zCenter],
    [3, 62, zCenter],
    [4, 57, zCenter],
    [8, 56, zCenter],
    [9, 59, zCenter],
  ];
  strand(g, hookPts, brass, 0.95, 'brass');
  // Small shackle ring around neck
  g.ellipsoid(5, 70, zCenter, 2.0, 2.0, 1.0, iron, 'iron');
  g.clear(5, 70, zCenter);

  g.pruneFloatingVoxels();
  return g;
}

export function build(idOrOpts, maybeOpts) {
  const opts = resolveOpts(idOrOpts, maybeOpts);
  const id = typeof idOrOpts === 'string' && idOrOpts ? idOrOpts : entryId;
  const g = sculpt();
  return finish(id, g, opts);
}

export function buildVisual(idOrOpts, maybeOpts) {
  return build(idOrOpts, maybeOpts);
}

export default Object.freeze({
  ...spec,
  build,
  buildVisual,
});
