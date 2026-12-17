/**
 * c3_it_inst_antler_bowed_tagelharpa — 霜角拉弦里拉琴 (Ironthorn Antler Bowed Tagelharpa)
 * Phase 3 Wave P3A29 (neon04) Part B portable Ironthorn bowed string instrument (AtomicSpec v1 item).
 *
 * Craft highlights:
 * - True 1.75m handheld scale (VS = 0.007m) resting naturally on its flat pine base with zero welded stand
 * - Ironthorn weathered dark-pine rectangular soundbox with genuinely hollowed acoustic cavity,
 *   forged-iron riveted corner straps (metallic_forged), and twin pierced diamond sound holes (g.clear)
 * - Open upper hand-window frame (g.clear) topped by a symmetrical rugged frost-reindeer antler yoke
 *   with fluted bone grain and three-tine sweeping branches clamped by iron straps
 * - Four taut horsehair strings running from an iron-bound tailpiece over a carved arch bridge
 *   across the open hand-window to four antler tuning pegs
 * - Accompanying curved rib-bone bow with leather-wrapped frog and taut horsehair ribbon resting at Y = 0
 * - Top-level static AtomicSpec v1 item validated by readAtomicSpec without calling build()
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

const VS = 0.007;
const W = 72;
const H = 104;
const D = 26;

const CX = 30;
const CZ = 12;

export const id = 'c3_it_inst_antler_bowed_tagelharpa';
export const entryId = id;

// Positive world dimensions (aligned to sculpted LOD0 bounds after verification)
const ITEM_SIZE_M = Object.freeze([0.448, 0.707, 0.105]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'instrument',
      'tagelharpa',
      'string',
      'ironthorn',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: ITEM_SIZE_M,
      }),
    ]),
  }),
});

const PALETTE = Object.freeze({
  pineDeep: 0x261b14,
  pineDark: 0x3b2a1f,
  pineMid: 0x523c2b,
  pineWarm: 0x6b4f38,
  pineGrain: 0x302218,
  antlerDark: 0x6f6353,
  antlerMid: 0x998b77,
  antlerLight: 0xc2b6a2,
  antlerTip: 0xe3ddd0,
  antlerGroove: 0x574d40,
  ironDeep: 0x252a30,
  ironMid: 0x454d56,
  ironBright: 0x76808c,
  horsehairLight: 0xded5c1,
  horsehairDark: 0xb0a58e,
  leatherDark: 0x2c1b13,
  leatherMid: 0x4a2f21,
});

function setMetal(g, x, y, z, col) {
  g.set(x, y, z, col, 'metallic_forged');
}

function setMatte(g, x, y, z, col) {
  g.set(x, y, z, col, 'opaque_voxel');
}

function inBounds(x, y, z) {
  return x >= 0 && x < W && y >= 0 && y < H && z >= 0 && z < D;
}

function pickPineTone(x, y, z) {
  const streak = Math.abs(x * 3 + Math.floor(y / 5) + z * 2) % 6;
  if (streak === 0) return PALETTE.pineGrain;
  if (z >= CZ + 4) return streak === 2 ? PALETTE.pineWarm : PALETTE.pineMid;
  if (z <= CZ - 4) return streak === 1 ? PALETTE.pineDeep : PALETTE.pineDark;
  return streak <= 2 ? PALETTE.pineMid : PALETTE.pineDark;
}

function pickAntlerTone(x, y, z, tipFactor = 0) {
  if (tipFactor > 0.78) return PALETTE.antlerTip;
  const flute = Math.abs(x * 2 + z * 3 + Math.floor(y / 3)) % 5;
  if (flute === 0 && tipFactor < 0.55) return PALETTE.antlerGroove;
  if (tipFactor > 0.45) return flute <= 2 ? PALETTE.antlerLight : PALETTE.antlerMid;
  return flute <= 1 ? PALETTE.antlerDark : PALETTE.antlerMid;
}

function paintSphere(g, cx, cy, cz, r, painter) {
  const rc = Math.ceil(r + 0.5);
  const r2 = r * r;
  for (let dx = -rc; dx <= rc; dx++) {
    for (let dy = -rc; dy <= rc; dy++) {
      for (let dz = -rc; dz <= rc; dz++) {
        if (dx * dx + dy * dy + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          if (inBounds(x, y, z)) {
            painter(g, x, y, z, dx, dy, dz);
          }
        }
      }
    }
  }
}

function paintTaperedCurve(g, pts, rStart, rEnd, painter) {
  const segs = pts.length - 1;
  for (let s = 0; s < segs; s++) {
    const p0 = pts[s];
    const p1 = pts[s + 1];
    const steps = Math.max(8, Math.ceil(Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]) * 2.2));
    for (let i = 0; i <= steps; i++) {
      const localT = i / steps;
      const globalT = (s + localT) / segs;
      const x = p0[0] + (p1[0] - p0[0]) * localT;
      const y = p0[1] + (p1[1] - p0[1]) * localT;
      const z = p0[2] + (p1[2] - p0[2]) * localT;
      const r = rStart + (rEnd - rStart) * globalT;
      paintSphere(g, x, y, z, r, (gr, vx, vy, vz) => painter(gr, vx, vy, vz, globalT));
    }
  }
}

function buildSoundboxAndFrame(g) {
  const xMin = CX - 12; // 18
  const xMax = CX + 12; // 42
  const zMin = CZ - 5;  // 7
  const zMax = CZ + 5;  // 17

  // 1. Rectangular weathered pine soundbox (y = 0..56) with beveled outer edges
  for (let x = xMin; x <= xMax; x++) {
    for (let y = 0; y <= 56; y++) {
      for (let z = zMin; z <= zMax; z++) {
        const edgeX = x === xMin || x === xMax;
        const edgeZ = z === zMin || z === zMax;
        if (edgeX && edgeZ && y > 4 && y < 52) continue; // chamfered vertical ribs
        setMatte(g, x, y, z, pickPineTone(x, y, z));
      }
    }
  }

  // Dark burned-wood border inlay along the soundboard perimeter
  for (let x = xMin + 2; x <= xMax - 2; x++) {
    setMatte(g, x, 5, zMax, PALETTE.pineDeep);
    setMatte(g, x, 51, zMax, PALETTE.pineDeep);
  }
  for (let y = 5; y <= 51; y++) {
    setMatte(g, xMin + 2, y, zMax, PALETTE.pineDeep);
    setMatte(g, xMax - 2, y, zMax, PALETTE.pineDeep);
  }

  // 2. Hollow interior acoustic chamber via g.clear
  for (let x = xMin + 2; x <= xMax - 2; x++) {
    for (let y = 3; y <= 53; y++) {
      for (let z = zMin + 2; z <= zMax - 2; z++) {
        g.clear(x, y, z);
      }
    }
  }

  // 3. Twin genuinely hollowed diamond sound holes on front soundboard (z = zMax-1..zMax)
  const holeCenters = [
    [CX - 5, 32],
    [CX + 5, 32],
  ];
  for (const [hx, hy] of holeCenters) {
    // Carved dark bevel frame around each diamond hole
    for (let dx = -4; dx <= 4; dx++) {
      for (let dy = -5; dy <= 5; dy++) {
        const md = Math.abs(dx) / 3.4 + Math.abs(dy) / 4.4;
        if (md <= 1.25 && md > 0.85) {
          setMatte(g, hx + dx, hy + dy, zMax, PALETTE.pineDeep);
        }
      }
    }
    // Pierce completely into the hollow soundbox via g.clear
    for (let dx = -3; dx <= 3; dx++) {
      for (let dy = -4; dy <= 4; dy++) {
        const md = Math.abs(dx) / 3.0 + Math.abs(dy) / 4.0;
        if (md <= 0.92) {
          g.clear(hx + dx, hy + dy, zMax);
          g.clear(hx + dx, hy + dy, zMax - 1);
        }
      }
    }
  }

  // 4. Forged iron corner straps & raised rivets at bottom and shoulder corners
  const cornerBands = [
    [0, 4],
    [52, 56],
  ];
  for (const [y0, y1] of cornerBands) {
    for (let y = y0; y <= y1; y++) {
      for (let z = zMin; z <= zMax; z++) {
        for (const sx of [xMin, xMin + 1, xMin + 2, xMax - 2, xMax - 1, xMax]) {
          const isOuter = sx === xMin || sx === xMax || z === zMin || z === zMax || y === y0 || y === y1;
          if (isOuter) {
            setMetal(g, sx, y, z, y === y0 + 2 ? PALETTE.ironMid : PALETTE.ironDeep);
          }
        }
      }
    }
    // Protruding forged iron rivets on front & back faces
    for (const rx of [xMin + 1, xMax - 1]) {
      setMetal(g, rx, y0 + 2, zMax + 1, PALETTE.ironBright);
      setMetal(g, rx, y0 + 2, zMin - 1, PALETTE.ironBright);
    }
  }

  // 5. Two sturdy vertical pine side pillars forming the open hand-hole window (y = 57..76)
  for (let y = 57; y <= 76; y++) {
    for (let z = zMin + 1; z <= zMax - 1; z++) {
      for (let dx = 0; dx <= 3; dx++) {
        // Left pillar (x = xMin..xMin+3)
        setMatte(g, xMin + dx, y, z, pickPineTone(xMin + dx, y, z));
        // Right pillar (x = xMax-3..xMax)
        setMatte(g, xMax - dx, y, z, pickPineTone(xMax - dx, y, z));
      }
    }
  }
  // Ensure the open hand-hole window between pillars is completely pierced via g.clear
  for (let x = xMin + 4; x <= xMax - 4; x++) {
    for (let y = 57; y <= 75; y++) {
      for (let z = zMin; z <= zMax; z++) {
        g.clear(x, y, z);
      }
    }
  }
}

function buildAntlerYoke(g) {
  const xMin = CX - 12;
  const xMax = CX + 12;

  // Rugged frost-reindeer antler crossbar spanning across the top of the hand-window (y = 76..81)
  paintTaperedCurve(
    g,
    [
      [xMin - 2, 78, CZ],
      [CX - 6, 79, CZ + 0.5],
      [CX, 78.5, CZ + 0.5],
      [CX + 6, 79, CZ + 0.5],
      [xMax + 2, 78, CZ],
    ],
    2.8,
    2.8,
    (gr, x, y, z) => setMatte(gr, x, y, z, pickAntlerTone(x, y, z, 0.25)),
  );

  // Forged iron strap clamps bolting the antler yoke to the two pine pillars
  for (const cx of [xMin + 1, xMax - 1]) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let y = 74; y <= 81; y++) {
        for (let z = CZ - 4; z <= CZ + 4; z++) {
          const onSurface = Math.abs(dx) === 2 || z === CZ - 4 || z === CZ + 4;
          if (onSurface && Math.abs(dx) <= 2) {
            setMetal(g, cx + dx, y, z, y === 77 ? PALETTE.ironBright : PALETTE.ironMid);
          }
        }
      }
    }
  }

  // Symmetrical sweeping frost-reindeer antlers (left side = -1, right side = +1)
  for (const side of [-1, 1]) {
    const baseX = CX + side * 12;
    // Main sweeping antler beam curving outward and upward to crown tip
    paintTaperedCurve(
      g,
      [
        [baseX, 78.5, CZ],
        [baseX + side * 6, 81.5, CZ - 1],
        [baseX + side * 12, 87, CZ - 1.5],
        [baseX + side * 15, 93, CZ - 0.5],
        [baseX + side * 13, 98.5, CZ + 1.5],
      ],
      2.6,
      1.05,
      (gr, x, y, z, t) => setMatte(gr, x, y, z, pickAntlerTone(x, y, z, t)),
    );

    // Lower forward-sweeping brow tine
    paintTaperedCurve(
      g,
      [
        [baseX + side * 5, 81, CZ - 0.5],
        [baseX + side * 7, 84, CZ + 3.5],
        [baseX + side * 5.5, 87.5, CZ + 6.5],
      ],
      1.75,
      0.85,
      (gr, x, y, z, t) => setMatte(gr, x, y, z, pickAntlerTone(x, y, z, 0.35 + t * 0.65)),
    );

    // Upper outer bez tine branching outward
    paintTaperedCurve(
      g,
      [
        [baseX + side * 11, 86.5, CZ - 1.5],
        [baseX + side * 16.5, 89.5, CZ - 2],
        [baseX + side * 19.5, 94.5, CZ - 1],
      ],
      1.6,
      0.85,
      (gr, x, y, z, t) => setMatte(gr, x, y, z, pickAntlerTone(x, y, z, 0.4 + t * 0.6)),
    );

    // Inner crown fork tine
    paintTaperedCurve(
      g,
      [
        [baseX + side * 14, 92, CZ - 0.5],
        [baseX + side * 10, 96, CZ + 1],
        [baseX + side * 8, 99.5, CZ + 2],
      ],
      1.4,
      0.8,
      (gr, x, y, z, t) => setMatte(gr, x, y, z, pickAntlerTone(x, y, z, 0.5 + t * 0.5)),
    );
  }
}

function buildBridgeStringsAndPegs(g) {
  const zFront = CZ + 5; // 17
  const stringXs = [CX - 5, CX - 2, CX + 2, CX + 5];

  // 1. Iron-bound pine tailpiece anchored at bottom of soundboard (y = 4..10)
  for (let x = CX - 6; x <= CX + 6; x++) {
    for (let y = 4; y <= 10; y++) {
      const col = y <= 5 || y === 10 ? PALETTE.ironMid : PALETTE.pineDark;
      if (y <= 5 || y === 10) {
        setMetal(g, x, y, zFront + 1, col);
      } else {
        setMatte(g, x, y, zFront + 1, col);
      }
    }
  }
  setMetal(g, CX, 5, zFront + 2, PALETTE.ironBright);

  // 2. Carved arch-footed bridge lifting the 4 horsehair strings (y = 18..20)
  for (let x = CX - 7; x <= CX + 7; x++) {
    // Arch feet at left and right ends, open cutout underneath center
    const isFoot = x <= CX - 4 || x >= CX + 4;
    if (isFoot) {
      setMatte(g, x, 18, zFront + 1, PALETTE.pineWarm);
      setMatte(g, x, 19, zFront + 1, PALETTE.pineWarm);
    }
    setMatte(g, x, 19, zFront + 2, PALETTE.pineWarm);
    setMatte(g, x, 20, zFront + 2, PALETTE.antlerLight); // bone saddle ridge
  }

  // 3. Four bone/antler tuning pegs piercing through the antler yoke (y = 78..79)
  for (const sx of stringXs) {
    for (let z = CZ - 4; z <= CZ + 5; z++) {
      setMatte(g, sx, 78, z, z <= CZ - 2 ? PALETTE.antlerTip : PALETTE.antlerMid);
      if (z <= CZ - 3) {
        setMatte(g, sx, 77, z, PALETTE.antlerLight);
        setMatte(g, sx, 79, z, PALETTE.antlerLight);
      }
    }
  }

  // 4. Four taut horsehair strings spanning from tailpiece over bridge across open window to pegs
  for (let i = 0; i < stringXs.length; i++) {
    const sx = stringXs[i];
    for (let y = 10; y <= 78; y++) {
      let sz;
      if (y <= 20) {
        sz = Math.round(zFront + 1 + ((y - 10) / 10) * 1.5);
      } else {
        sz = Math.round(zFront + 2.5 - ((y - 20) / 58) * 3.0);
      }
      const col = (y + i) % 3 === 0 ? PALETTE.horsehairDark : PALETTE.horsehairLight;
      setMatte(g, sx, y, sz, col);
    }
  }
}

function buildCurvedBoneBow(g) {
  // Curved rib-bone bow resting cleanly alongside the right side of the tagelharpa on Y = 0
  // Frog rests at (48, 0..6, CZ+1), curved bone stick arcs outward to x = 62 at mid-height, tip at (50, 68, CZ+1)
  const bowZ = CZ + 1;

  // Forged iron frog & leather grip at the base of the bow (touching Y = 0 cleanly)
  for (let x = 47; x <= 53; x++) {
    for (let y = 0; y <= 4; y++) {
      for (let z = bowZ - 2; z <= bowZ + 2; z++) {
        if (Math.hypot(x - 50, z - bowZ) <= 2.4) {
          setMetal(g, x, y, z, y === 0 || y === 4 ? PALETTE.ironMid : PALETTE.ironDeep);
        }
      }
    }
  }

  // Curved rib-bone bow stick arching gracefully up to the notched tip
  const bowPts = [
    [52, 3, bowZ],
    [56, 14, bowZ + 0.5],
    [60.5, 28, bowZ + 1],
    [61.5, 42, bowZ + 0.5],
    [58.5, 56, bowZ],
    [52.5, 67, bowZ - 0.5],
    [49.5, 69, bowZ - 0.5],
  ];
  paintTaperedCurve(
    g,
    bowPts,
    1.8,
    1.05,
    (gr, x, y, z, t) => {
      // Dark leather hand-wrap near the lower grip (y = 5..14)
      if (y >= 5 && y <= 14) {
        setMatte(gr, x, y, z, (y + x) % 2 === 0 ? PALETTE.leatherMid : PALETTE.leatherDark);
      } else {
        setMatte(gr, x, y, z, pickAntlerTone(x, y, z, 0.25 + t * 0.6));
      }
    },
  );

  // Iron ferrule collar above leather grip
  paintSphere(g, 56, 15, bowZ + 0.5, 1.9, (gr, x, y, z) => {
    setMetal(gr, x, y, z, PALETTE.ironBright);
  });

  // Taut bow horsehair ribbon running straight from frog (48.5, 3, bowZ) to tip (49.5, 68, bowZ-0.5)
  for (let y = 3; y <= 68; y++) {
    const t = (y - 3) / 65;
    const hx = Math.round(48.5 + t * 1.0);
    const hz = Math.round(bowZ - t * 0.5);
    setMatte(g, hx, y, hz, y % 2 === 0 ? PALETTE.horsehairLight : PALETTE.horsehairDark);
    setMatte(g, hx + 1, y, hz, y % 2 === 0 ? PALETTE.horsehairDark : PALETTE.horsehairLight);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(W, H, D, VS);

  buildSoundboxAndFrame(g);
  buildAntlerYoke(g);
  buildBridgeStringsAndPegs(g);
  buildCurvedBoneBow(g);

  ctx.inspectGrid?.(g, 'root');

  const handle = finish(
    assetId,
    g,
    {
      ...ctx,
      lodLevel: lod,
      lodStep: lod >= 1 ? 2 : 1,
    },
    {
      atomicSpec,
      groundOffsetY: 0,
    },
  );
  handle.atomicSpec = atomicSpec;
  handle.spec = spec;
  return handle;
}

export const spec = Object.freeze({
  id,
  name: '霜角拉弦里拉琴',
  nameEn: 'Ironthorn Antler Bowed Tagelharpa',
  category: 'instrument',
  culture: 'marches_ironthorn',
  voxelSizeM: VS,
  sizeM: ITEM_SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
