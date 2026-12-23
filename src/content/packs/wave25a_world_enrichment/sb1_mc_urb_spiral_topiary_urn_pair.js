import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_urb_spiral_topiary_urn_pair';

const VS = 0.02;
const SX = 116;
const SY = 102;
const SZ = 52;

const MATERIAL_KEYS = ['ashlar', 'brass', 'soil', 'timber', 'foliage'];

function hash3(x, y, z, seed = 29) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = t < 0 ? 0 : t > 1 ? 1 : t;
  const ar = (a >> 16) & 255;
  const ag = (a >> 8) & 255;
  const ab = a & 255;
  const br = (b >> 16) & 255;
  const bg = (b >> 8) & 255;
  const bb = b & 255;
  return (Math.round(ar + (br - ar) * k) << 16) | (Math.round(ag + (bg - ag) * k) << 8) | Math.round(ab + (bb - ab) * k);
}

export const spec = {
  id: entryId,
  name: '双联螺旋柏树石瓮盆景',
  nameEn: 'Spiral Topiary Fluted Urn Pair',
  category: 'flora',
  voxelSizeMeters: VS,
  bounds: {
    min: { x: -1.1, y: 0, z: -0.475 },
    max: { x: 1.1, y: 1.96, z: 0.475 },
  },
  footprintMeters: { width: 2.2, depth: 0.95, height: 1.96 },
  tags: ['urban', 'topiary', 'urn', 'spiral', 'cypress', 'pair', 'flora', 'wave25a'],
};

function buildOneTopiaryUrn(g, cx, cz, spinDir, seedBase) {
  const paintMarbleXY = paint('ashlar', 0xd5cec0, { plane: 'xy', blockW: 10, courseH: 5, seed: seedBase + 1 });
  const paintMarbleZY = paint('ashlar', 0xcbc3b4, { plane: 'zy', blockW: 10, courseH: 5, seed: seedBase + 3 });
  const paintMarbleXZ = paint('ashlar', 0xdfd8cb, { plane: 'xz', blockW: 10, blockD: 10, seed: seedBase + 5 });
  const paintBrass = paint('metal', 0xc8a14a);
  const paintWood = paint('timber', 0x5c422c, { plane: 'xy', plankW: 3, plankLen: 12 });

  // Stepped square plinth (y = 0..17), solidly grounded on y = 0
  const layers = [
    { y0: 0, y1: 2, hw: 17, mat: 'ashlar' },
    { y0: 3, y1: 4, hw: 15, mat: 'ashlar' },
    { y0: 5, y1: 13, hw: 13, mat: 'ashlar' },
    { y0: 14, y1: 15, hw: 15, mat: 'ashlar' },
    { y0: 16, y1: 17, hw: 16, mat: 'ashlar' },
  ];

  for (const L of layers) {
    for (let y = L.y0; y <= L.y1; y += 1) {
      for (let z = cz - L.hw; z <= cz + L.hw; z += 1) {
        for (let x = cx - L.hw; x <= cx + L.hw; x += 1) {
          // Recessed decorative panel on plinth shaft
          const onShaftSide = L.y0 === 5 && y >= 7 && y <= 11;
          if (onShaftSide) {
            const dx = Math.abs(x - cx);
            const dz = Math.abs(z - cz);
            if ((dx === L.hw && dz <= 7) || (dz === L.hw && dx <= 7)) continue;
          }
          // Subtle corner chamfer on widest tiers
          if ((L.hw >= 16) && Math.abs(x - cx) === L.hw && Math.abs(z - cz) === L.hw && y === L.y1) continue;
          const isTop = y === L.y1;
          const isSideX = Math.abs(x - cx) === L.hw;
          const col = isTop ? paintMarbleXZ(x, y, z) : (isSideX ? paintMarbleZY(x, y, z) : paintMarbleXY(x, y, z));
          g.set(x, y, z, col, L.mat);
        }
      }
    }
  }

  // Fluted marble urn profile [y, outerRadius]
  function urnRadius(y) {
    if (y <= 21) return 10.5 - (y - 18) * 1.1; // base foot tapering inward
    if (y <= 25) return 7.2 + Math.sin(((y - 21) / 4) * Math.PI) * 1.1; // waist collar
    if (y <= 30) return 8.0 + (y - 25) * 1.45; // rising bowl flare
    if (y <= 40) return 15.25 + Math.sin(((y - 30) / 10) * Math.PI) * 2.1; // bulbous fluted belly
    if (y <= 44) return 15.2 - (y - 40) * 0.9; // gentle neck constriction
    if (y <= 49) return 11.6 + (y - 44) * 1.1; // everted wide lip
    return 17.0;
  }

  const numFlutes = 14;
  for (let y = 18; y <= 49; y += 1) {
    const baseR = urnRadius(y);
    const isBandY = y === 25 || y === 26 || y === 43 || y === 44 || y === 49;
    const isBowlHollow = y >= 45;
    const innerR = isBowlHollow ? Math.max(4, baseR - 2.6) : 0;
    const ceilR = Math.ceil(baseR + 1.5);

    for (let z = cz - ceilR; z <= cz + ceilR; z += 1) {
      const dz = z - cz;
      for (let x = cx - ceilR; x <= cx + ceilR; x += 1) {
        const dx = x - cx;
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Sculpt crisp vertical flutes around belly and foot
        const fluteAmp = (y >= 27 && y <= 41) ? 0.72 : (y >= 19 && y <= 23 ? 0.35 : 0.0);
        const rLocal = baseR + Math.cos(ang * numFlutes) * fluteAmp;
        if (dist > rLocal) continue;
        if (isBowlHollow && dist < innerR) continue;

        if (isBandY && dist >= rLocal - 1.7) {
          g.set(x, y, z, paintBrass(x, y, z), 'brass');
        } else {
          const isRimTop = y === 49 && dist >= innerR;
          const col = isRimTop
            ? paintMarbleXZ(x, y, z)
            : (Math.cos(ang * numFlutes) < -0.25 ? mixHex(0xb8b0a2, 0xd8d1c3, 0.25) : mixHex(0xc9c1b2, 0xe5dfd2, 0.6 + Math.sin(ang + 0.6) * 0.3));
          g.set(x, y, z, col, 'ashlar');
        }
      }
    }
  }

  // Twin brass S-scroll handles physically anchored to urn belly (y=33) and upper neck (y=44)
  for (const side of [-1, 1]) {
    const pts = [
      [cx + side * 14, 32, cz],
      [cx + side * 19, 34, cz],
      [cx + side * 21, 38, cz],
      [cx + side * 20, 42, cz],
      [cx + side * 16, 44, cz],
      [cx + side * 12, 43, cz],
    ];
    strand(g, pts, (x, y, z) => paintBrass(x, y, z), 1.15, 'brass');
    // Decorative brass rosette boss where handle meets belly
    g.ellipsoid(cx + side * 16, 32, cz, 1.8, 1.8, 1.8, (x, y, z) => paintBrass(x, y, z), 'brass');
  }

  // Dark rich soil mound inside the urn bowl (y = 43..49)
  for (let y = 43; y <= 49; y += 1) {
    const maxR = y <= 44 ? 11.5 : (y <= 47 ? 13.0 : 12.2 - (y - 47) * 2.5);
    for (let z = cz - Math.ceil(maxR); z <= cz + Math.ceil(maxR); z += 1) {
      for (let x = cx - Math.ceil(maxR); x <= cx + Math.ceil(maxR); x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        const mound = d < 6 ? 1 : 0;
        if (d <= maxR && (y < 49 || mound)) {
          const h = hash3(x, y, z, seedBase + 17);
          const col = h < 0.35 ? 0x332419 : h < 0.72 ? 0x453123 : 0x543c2c;
          g.set(x, y, z, col, 'soil');
        }
      }
    }
  }

  // Central woody cypress trunk rising straight out of the soil mound
  g.sculptTaperedSpine([
    { x: cx, y: 46, z: cz, rx: 2.3, ry: 2.0, rz: 2.3 },
    { x: cx, y: 60, z: cz, rx: 1.9, ry: 1.8, rz: 1.9 },
    { x: cx, y: 76, z: cz, rx: 1.4, ry: 1.4, rz: 1.4 },
    { x: cx, y: 92, z: cz, rx: 0.9, ry: 1.0, rz: 0.9 },
  ], { matKey: 'timber', colorFn: (x, y, z) => paintWood(x, y, z), stepsPerSeg: 10 });

  // Cypress spiral foliage palette
  const cDeep = 0x16331b;
  const cMid = 0x245226;
  const cLight = 0x3b7333;
  const cTip = 0x5c9442;

  function cypressColor(x, y, z, radFrac, topFrac) {
    const h = hash3(x, y, z, seedBase + 71);
    const lit = Math.max(0, Math.min(1, radFrac * 0.52 + topFrac * 0.36 + (h - 0.5) * 0.16));
    if (lit < 0.30) return mixHex(cDeep, cMid, lit / 0.30);
    if (lit < 0.65) return mixHex(cMid, cLight, (lit - 0.30) / 0.35);
    return mixHex(cLight, cTip, (lit - 0.65) / 0.35);
  }

  // True continuous helical spiral-trimmed cypress foliage + internal woody rib supports
  const yStart = 51;
  const yEnd = 93;
  const turns = 3.25;
  const totalSteps = 150;

  for (let i = 0; i <= totalSteps; i += 1) {
    const t = i / totalSteps;
    const py = yStart + (yEnd - yStart) * t;
    const theta = spinDir * (t * turns * Math.PI * 2 + 0.4);
    const helixR = (1 - t * 0.86) * 10.6;
    const sx = cx + Math.cos(theta) * helixR;
    const sz = cz + Math.sin(theta) * helixR;

    // Cross-section thickness tapers smoothly toward pointed top finial
    const tubeR = Math.max(2.1, (1 - t * 0.66) * 4.5);

    // Every 8th step anchor a woody inner branch strut from central trunk to spiral coil
    if (i % 8 === 0) {
      strand(g, [[cx, py - 1, cz], [sx, py, sz]], 0x4b3524, 0.9, 'timber');
    }

    const x0 = Math.floor(sx - tubeR - 1);
    const x1 = Math.ceil(sx + tubeR + 1);
    const y0 = Math.floor(py - tubeR * 0.85);
    const y1 = Math.ceil(py + tubeR * 0.85);
    const z0 = Math.floor(sz - tubeR - 1);
    const z1 = Math.ceil(sz + tubeR + 1);

    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - py) / (tubeR * 0.82);
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - sz) / tubeR;
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - sx) / tubeR;
          const r2 = dx * dx + dy * dy + dz * dz;
          if (r2 > 1.0) continue;
          const h = hash3(x, y, z, seedBase + 113);
          if (r2 > 0.72 && h < 0.28) continue;
          const radFrac = Math.min(1, Math.hypot(x - cx, z - cz) / 14);
          const topFrac = Math.max(0, Math.min(1, (dy + 1) * 0.5 * 0.65 + t * 0.35));
          g.set(x, y, z, cypressColor(x, y, z, radFrac, topFrac), 'foliage');
        }
      }
    }
  }

  // Sculpted dense cypress base collar around trunk bottom (y = 49..53)
  for (let y = 49; y <= 53; y += 1) {
    const cr = 7.5 - (y - 49) * 0.4;
    for (let z = cz - 8; z <= cz + 8; z += 1) {
      for (let x = cx - 8; x <= cx + 8; x += 1) {
        const d = Math.hypot(x - cx, z - cz);
        if (d > cr || (d > cr - 1.2 && hash3(x, y, z, seedBase + 139) < 0.35)) continue;
        g.set(x, y, z, cypressColor(x, y, z, d / 10, 0.25), 'foliage');
      }
    }
  }

  // Crisp tapered finial tip at the apex (y = 92..98)
  for (let y = 92; y <= 98; y += 1) {
    const r = Math.max(0.6, (99 - y) * 0.52);
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      for (let x = cx - 4; x <= cx + 4; x += 1) {
        if (Math.hypot(x - cx, z - cz) <= r) {
          g.set(x, y, z, cypressColor(x, y, z, 0.7, 0.95), 'foliage');
        }
      }
    }
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MATERIAL_KEYS });
  // Twin mirrored spiral topiaries side by side
  buildOneTopiaryUrn(g, 29, 26, 1, 100);
  buildOneTopiaryUrn(g, 86, 26, -1, 300);

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function build(idOrOpts = entryId, maybeOpts = {}) {
  const ctx = (idOrOpts && typeof idOrOpts === 'object') ? idOrOpts : (maybeOpts || {});
  const id = typeof idOrOpts === 'string' ? idOrOpts : entryId;
  const g = buildGrid();
  return finish(id, g, ctx, { category: spec.category, voxelSizeMeters: VS });
}

export function buildVisual(idOrOpts = entryId, maybeOpts = {}) {
  return build(idOrOpts, maybeOpts);
}

export default {
  id: entryId,
  ...spec,
  build,
  buildVisual,
};
