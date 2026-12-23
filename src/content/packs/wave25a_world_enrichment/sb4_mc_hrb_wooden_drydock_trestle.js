import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_hrb_wooden_drydock_trestle';

const SX = 116;
const SY = 64;
const SZ = 60;
const VS = 0.025;
const MAT_KEYS = ['timber', 'endgrain', 'iron', 'forged_metal'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Wooden Drydock Keel-Cradle Trestle',
  category: 'prop',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['harbor', 'drydock', 'trestle', 'keel', 'cradle', 'timber', 'wedge', 'prop']),
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const oakXY = paint('timber', 0x73553a, { plane: 'xy', plankW: 5, plankLen: 28, mortar: true });
  const oakZY = paint('timber', 0x674b32, { plane: 'zy', plankW: 5, plankLen: 24, mortar: true });
  const oakXZ = paint('timber', 0x806043, { plane: 'xz', plankW: 5, plankLen: 30, mortar: true });
  const oakWedge = paint('timber', 0x916e4b, { plane: 'zy', plankW: 4, plankLen: 18, mortar: true });
  const oakDark = paint('timber', 0x543c26, { plane: 'xy', plankW: 5, plankLen: 24, mortar: true });
  const endgrain = paint('endgrain', 0x9c7852, { variance: 0.08 });
  const iron = paint('metal', 0x35393e, { variance: 0.08 });
  const forged = paint('metal', 0x50555c, { variance: 0.07 });

  // Helper: draw a stout sloped timber strut between two points
  const drawBeam = (p0, p1, halfW, halfH, colorFn) => {
    const steps = Math.max(
      Math.abs(p1[0] - p0[0]),
      Math.abs(p1[1] - p0[1]),
      Math.abs(p1[2] - p0[2]),
      1,
    );
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const cx = Math.round(p0[0] + (p1[0] - p0[0]) * t);
      const cy = Math.round(p0[1] + (p1[1] - p0[1]) * t);
      const cz = Math.round(p0[2] + (p1[2] - p0[2]) * t);
      g.box(cx - halfW, cy - halfH, cz - halfW, cx + halfW, cy + halfH, cz + halfW, colorFn, 'timber');
    }
  };

  const zMid = 29;
  const sillXs = [27, 88];

  // --- 1. Broad mortised sill beams grounded at y=0 ---
  for (const sx of sillXs) {
    g.box(sx - 5, 0, 5, sx + 5, 7, 54, oakZY, 'timber');
    // Beveled toe noses
    g.clearBox(sx - 5, 5, 5, sx + 5, 7, 7);
    g.clearBox(sx - 5, 5, 52, sx + 5, 7, 54);
    // Exposed endgrain faces
    g.box(sx - 4, 0, 5, sx + 4, 4, 5, endgrain, 'endgrain');
    g.box(sx - 4, 0, 54, sx + 4, 4, 54, endgrain, 'endgrain');

    // Top iron wear plate straps near toes
    g.box(sx - 5, 8, 8, sx + 5, 8, 12, iron, 'iron');
    g.box(sx - 5, 8, 47, sx + 5, 8, 51, iron, 'iron');
    for (const bx of [sx - 3, sx + 3]) {
      g.set(bx, 9, 10, forged, 'forged_metal');
      g.set(bx, 9, 49, forged, 'forged_metal');
    }

    // Twin heavy vertical posts on each sill
    for (const pz of [22, 36]) {
      g.box(sx - 4, 8, pz - 3, sx + 4, 38, pz + 3, oakXY, 'timber');
      // Base iron collar plate & drift pins
      g.box(sx - 5, 8, pz - 4, sx + 5, 11, pz + 4, iron, 'iron');
      g.set(sx - 5, 9, pz - 2, forged, 'forged_metal');
      g.set(sx + 5, 9, pz - 2, forged, 'forged_metal');
      g.set(sx - 5, 9, pz + 2, forged, 'forged_metal');
      g.set(sx + 5, 9, pz + 2, forged, 'forged_metal');
    }

    // Diagonal knee braces outward along Z toward sill toes
    drawBeam([sx, 8, 9], [sx, 32, 22], 2, 2, oakZY);
    drawBeam([sx, 8, 50], [sx, 32, 36], 2, 2, oakZY);

    // Side iron tie plates at top of brace/post junction
    for (const pz of [22, 36]) {
      g.box(sx - 5, 31, pz - 4, sx + 5, 36, pz + 4, iron, 'iron');
      for (const dy of [32, 35]) {
        g.set(sx - 5, dy, pz - 2, forged, 'forged_metal');
        g.set(sx + 5, dy, pz + 2, forged, 'forged_metal');
      }
    }
  }

  // --- 2. Longitudinal lower sleepers & spreader beam ---
  for (const lz of [20, 38]) {
    g.box(16, 2, lz - 2, 99, 6, lz + 2, oakDark, 'timber');
    g.box(15, 3, lz - 1, 15, 5, lz + 1, endgrain, 'endgrain');
    g.box(100, 3, lz - 1, 100, 5, lz + 1, endgrain, 'endgrain');
  }
  // Mid-height heavy crossbeam connecting left & right trestle legs
  g.box(12, 18, zMid - 4, 103, 24, zMid + 4, oakXY, 'timber');
  g.box(11, 19, zMid - 3, 11, 23, zMid + 3, endgrain, 'endgrain');
  g.box(104, 19, zMid - 3, 104, 23, zMid + 3, endgrain, 'endgrain');

  // Diagonal X-bracing inward along X between left & right frames
  drawBeam([31, 22, zMid], [54, 38, zMid], 2, 2, oakXY);
  drawBeam([84, 22, zMid], [61, 38, zMid], 2, 2, oakXY);
  drawBeam([31, 6, 22], [54, 19, zMid], 2, 2, oakDark);
  drawBeam([84, 6, 22], [61, 19, zMid], 2, 2, oakDark);
  drawBeam([31, 6, 36], [54, 19, zMid], 2, 2, oakDark);
  drawBeam([84, 6, 36], [61, 19, zMid], 2, 2, oakDark);

  // Center forged iron gusset plate binding X-braces
  g.box(52, 17, zMid - 5, 63, 25, zMid + 5, iron, 'iron');
  for (const bx of [54, 57, 61]) {
    g.set(bx, 19, zMid - 5, forged, 'forged_metal');
    g.set(bx, 23, zMid - 5, forged, 'forged_metal');
    g.set(bx, 19, zMid + 5, forged, 'forged_metal');
    g.set(bx, 23, zMid + 5, forged, 'forged_metal');
  }

  // --- 3. Stepped adjustable keel-cradle saddle beam ---
  for (let z = 11; z <= 48; z++) {
    const dist = Math.abs(z - zMid);
    const topY = dist <= 5 ? 43 : dist <= 10 ? 44 : 46;
    for (let x = 9; x <= 106; x++) {
      for (let y = 37; y <= topY; y++) {
        const col = y === topY ? oakXZ(x, y, z) : oakXY(x, y, z);
        g.set(x, y, z, col, 'timber');
      }
    }
  }
  // Exposed saddle endgrain cheeks
  g.box(9, 38, 12, 9, 45, 47, endgrain, 'endgrain');
  g.box(106, 38, 12, 106, 45, 47, endgrain, 'endgrain');

  // Heavy longitudinal iron tie-straps along cradle sides
  for (const sz of [11, 48]) {
    g.box(12, 39, sz, 103, 41, sz, iron, 'iron');
    for (let bx = 18; bx <= 98; bx += 16) {
      g.set(bx, 40, sz + (sz === 11 ? -1 : 1), forged, 'forged_metal');
    }
  }

  // Adjustable height-step ratchet blocks + removable iron drift pins
  for (const rx of [27, 88]) {
    for (const rz of [12, 46]) {
      g.box(rx - 3, 40, rz - 1, rx + 3, 43, rz + 1, forged, 'forged_metal');
      g.box(rx - 1, 44, rz - 1, rx + 1, 47, rz + 1, iron, 'iron');
    }
  }

  // --- 4. Paired tapered oak wedge chocks (front & back cradle shoulders) ---
  for (const wxCenter of [27, 57, 88]) {
    const wHalf = wxCenter === 57 ? 7 : 6;
    for (const side of [-1, 1]) {
      for (let s = 0; s <= 11; s++) {
        const z = zMid + side * (8 + s);
        const h = 2 + Math.floor(s * 0.95);
        for (let y = 45; y <= 45 + h; y++) {
          for (let x = wxCenter - wHalf; x <= wxCenter + wHalf; x++) {
            const isSlopedFace = y === 45 + h || s === 11;
            const col = isSlopedFace ? endgrain(x, y, z) : oakWedge(x, y, z);
            g.set(x, y, z, col, isSlopedFace ? 'endgrain' : 'timber');
          }
        }
      }
      // Small forged iron clamping staple pinning each wedge chock to saddle
      const pinZ = zMid + side * 14;
      g.box(wxCenter - 1, 44, pinZ, wxCenter + 1, 48, pinZ + side * 1, forged, 'forged_metal');
    }
  }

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
