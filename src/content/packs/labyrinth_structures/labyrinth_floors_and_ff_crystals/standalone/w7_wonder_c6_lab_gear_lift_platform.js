import { grid, paint, strand, finish } from '../../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_lab_gear_lift_platform';
export const VOXEL_SIZE = 0.05;
const W = 120;
const H = 128;
const D = 120;

const PAL = Object.freeze({
  slateDark: 0x22262e,
  slateMid: 0x363c47,
  ashlar: 0x525a69,
  ashlarPale: 0x707a8c,
  ironDark: 0x2b2f36,
  ironMid: 0x454d59,
  ironLight: 0x677282,
  bronzeDark: 0x593d1f,
  bronzeMid: 0x8f6430,
  brass: 0xd4a34a,
  brassBright: 0xf0c969,
  lantern: 0xffd275,
});

function hash3i(x, y, z, seed = 7103) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647 + seed * 1597334677) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function hash2i(x, z, seed = 7103) {
  return hash3i(x, 0, z, seed);
}

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

export const atmosphereProfile = Object.freeze({
  biome: 'labyrinth_mechanism',
  ambientTint: 0xb5a68f,
  fogColor: 0x26221e,
  fogDensity: 0.017,
  emissiveAccent: 0xffd275,
  gearClatter: true,
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'operate_lift',
    label: 'Operate Gear Lift',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.9 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.85, y: 1.05, z: 1.15 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.0, z: 2.9 }) }),
  }),
  Object.freeze({
    id: 'inspect_gears',
    label: 'Inspect Drive Gears',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -2.85, y: 0.0, z: 0.0 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -1.65, y: 1.25, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -2.85, y: 0.0, z: 0.0 }) }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'control',
      kind: 'control',
      socket: 'operate_lift',
      at: Object.freeze([0.85, 1.15, 1.1]),
    }),
    Object.freeze({
      id: 'inspect',
      kind: 'clue',
      socket: 'inspect_gears',
      at: Object.freeze([-1.6, 1.3, 0.0]),
    }),
  ]),
});

function buildGear(g, gx, gy, gz, radius, thickness, teeth, axis = 'z', colMain = PAL.brass, colRim = PAL.bronzeDark) {
  for (let u = -radius - 3; u <= radius + 3; u++) {
    for (let v = -radius - 3; v <= radius + 3; v++) {
      const r = Math.hypot(u, v);
      const ang = Math.atan2(v, u);
      const toothWave = Math.cos(ang * teeth) > 0.25 ? 2.6 : 0;
      if (r < 3.0) continue; // axle hole
      const isSpoke = r > 5.5 && r < radius - 3.5 && Math.abs(Math.sin(ang * 2.5)) > 0.35;
      if (isSpoke) continue;
      if (r <= radius + toothWave) {
        for (let t = -Math.floor(thickness / 2); t <= Math.floor(thickness / 2); t++) {
          const c = r > radius - 1.5 ? colRim : r > radius - 4 ? colMain : PAL.bronzeMid;
          if (axis === 'z') g.set(Math.round(gx + u), Math.round(gy + v), Math.round(gz + t), c, 'mineral');
          else if (axis === 'x') g.set(Math.round(gx + t), Math.round(gy + v), Math.round(gz + u), c, 'mineral');
          else g.set(Math.round(gx + u), Math.round(gy + t), Math.round(gz + v), c, 'mineral');
        }
      }
    }
  }
}

function buildGrid() {
  const g = grid(W, H, D, VOXEL_SIZE);
  const cx = W * 0.5;
  const cz = D * 0.5;

  // 1. Octagonal masonry foundation plinth with sunken gear pit
  for (let x = 8; x < W - 8; x++) {
    for (let z = 8; z < D - 8; z++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      const oct = Math.max(dx, dz, (dx + dz) * 0.72);
      if (oct > 48) continue;
      const inPit = oct < 28;
      const topY = inPit ? 6 : 12;
      for (let y = 0; y <= topY; y++) {
        const edge = oct > 44 || (!inPit && oct < 31);
        const h = hash3i(x, y, z, 7207);
        const c = y === topY
          ? edge ? PAL.ashlarPale : PAL.ashlar
          : h > 0.55 ? PAL.slateMid : PAL.slateDark;
        g.set(x, y, z, c, 'mineral');
      }
    }
  }

  // 2. Massive vertical drive gears flanking the lift shaft
  buildGear(g, cx - 32, 34, cz, 18, 5, 14, 'x', PAL.brass, PAL.bronzeDark);
  buildGear(g, cx + 32, 34, cz, 18, 5, 14, 'x', PAL.brass, PAL.bronzeDark);
  buildGear(g, cx, 10, cz - 20, 13, 4, 12, 'y', PAL.ironLight, PAL.ironDark);

  // 3. Four heavy guide-rail towers braced at corners
  const corners = [
    [-28, -28],
    [28, -28],
    [-28, 28],
    [28, 28],
  ];
  for (const [ox, oz] of corners) {
    const px = cx + ox;
    const pz = cz + oz;
    for (let y = 10; y <= 108; y++) {
      const band = y % 16 < 2;
      for (let ux = -4; ux <= 4; ux++) {
        for (let uz = -4; uz <= 4; uz++) {
          if (Math.abs(ux) + Math.abs(uz) > 6) continue;
          const c = band ? PAL.brass : Math.abs(ux) <= 1 && Math.abs(uz) <= 1 ? PAL.ironLight : PAL.ironMid;
          g.set(px + ux, y, pz + uz, c, 'mineral');
        }
      }
    }
    // Corner brass beacon lantern atop each guide tower
    for (let ly = 109; ly <= 116; ly++) {
      for (let ux = -2; ux <= 2; ux++) {
        for (let uz = -2; uz <= 2; uz++) {
          const core = ly >= 111 && ly <= 114 && Math.abs(ux) <= 1 && Math.abs(uz) <= 1;
          g.set(px + ux, ly, pz + uz, core ? PAL.lantern : PAL.bronzeDark, 'emissive_lamp');
        }
      }
    }
  }

  // Overhead crossbeams tying the four towers together
  const beams = [
    [[cx - 28, 104, cz - 28], [cx + 28, 104, cz - 28]],
    [[cx - 28, 104, cz + 28], [cx + 28, 104, cz + 28]],
    [[cx - 28, 104, cz - 28], [cx - 28, 104, cz + 28]],
    [[cx + 28, 104, cz - 28], [cx + 28, 104, cz + 28]],
  ];
  for (const pts of beams) {
    strand(g, pts, {
      radiusStart: 2.8,
      radiusEnd: 2.8,
      colorFn: (t) => (t > 0.4 && t < 0.6 ? PAL.brass : PAL.ironDark),
    }, 0, 'metal');
  }

  // 4. Suspended central lift deck hovering mid-shaft
  const deckY = 38;
  for (let x = cx - 26; x <= cx + 26; x++) {
    for (let z = cz - 26; z <= cz + 26; z++) {
      const dx = Math.abs(x - cx);
      const dz = Math.abs(z - cz);
      if (dx > 26 || dz > 26) continue;
      const rim = dx >= 23 || dz >= 23;
      for (let y = deckY - 3; y <= deckY; y++) {
        const c = rim
          ? y === deckY ? PAL.brassBright : PAL.bronzeDark
          : hash2i(x, z, 7507) > 0.55 ? PAL.ironLight : PAL.ironMid;
        g.set(x, y, z, c, 'mineral');
      }
      // Low guardrail on west/east/north edges
      if ((dx === 25 || dz === -25) && (dx % 6 === 0 || dz % 6 === 0)) {
        for (let py = 1; py <= 14; py++) {
          g.set(x, deckY + py, z, py === 14 ? PAL.brassBright : PAL.ironDark, 'metal');
        }
      }
    }
  }
  // Control lever pedestal on the south-east corner of the deck
  for (let y = deckY + 1; y <= deckY + 18; y++) {
    for (let ox = -2; ox <= 2; ox++) {
      for (let oz = -2; oz <= 2; oz++) {
        g.set(cx + 16 + ox, y, cz + 18 + oz, y > deckY + 15 ? PAL.lantern : PAL.bronzeMid, 'emissive_lamp');
      }
    }
  }

  paint(g, 'metal', { seed: 7603, strength: 0.14 });
  return g;
}

export function build(id = entryId, ctx = {}) {
  const g = buildGrid();
  return finish(id, g, ctx, {
    fluidContainers,
    fluidSources,
    atmosphereProfile,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
}

export function buildVisual(ctx = {}) {
  return build(entryId, ctx);
}

export default build;
