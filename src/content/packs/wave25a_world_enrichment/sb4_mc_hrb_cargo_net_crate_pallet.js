import { VoxelCraftGrid } from '../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mc_hrb_cargo_net_crate_pallet';

const SX = 104;
const SY = 84;
const SZ = 94;
const VS = 0.02;
const MAT_KEYS = ['timber', 'endgrain', 'iron', 'fabric', 'brass'];

export const spec = Object.freeze({
  id: entryId,
  name: 'Cargo Net Crate Pallet',
  category: 'prop',
  voxelSizeMeters: VS,
  grid: Object.freeze([SX, SY, SZ]),
  materialKeys: Object.freeze([...MAT_KEYS]),
  bounds: Object.freeze({
    min: Object.freeze({ x: +(SX * -0.5 * VS).toFixed(4), y: 0, z: +(SZ * -0.5 * VS).toFixed(4) }),
    max: Object.freeze({ x: +(SX * 0.5 * VS).toFixed(4), y: +(SY * VS).toFixed(4), z: +(SZ * 0.5 * VS).toFixed(4) }),
  }),
  tags: Object.freeze(['harbor', 'cargo', 'crate', 'barrel', 'sack', 'net', 'pallet', 'prop']),
});

function resolveOpts(idOrOpts, maybeOpts) {
  if (idOrOpts && typeof idOrOpts === 'object') return idOrOpts;
  return maybeOpts && typeof maybeOpts === 'object' ? maybeOpts : {};
}

function sculpt() {
  const g = new VoxelCraftGrid(SX, SY, SZ, { voxelSizeMeters: VS, materialKeys: MAT_KEYS });

  const palletWood = paint('timber', 0x7a5c3d, { plane: 'xz', plankW: 5, plankLen: 32, mortar: true });
  const palletSide = paint('timber', 0x674b30, { plane: 'zy', plankW: 4, plankLen: 26, mortar: true });
  const endgrain = paint('endgrain', 0x8e6d4b, { variance: 0.08 });

  const crateWoodXY = (base) => paint('timber', base, { plane: 'xy', plankW: 5, plankLen: 24, mortar: true });
  const crateWoodZY = (base) => paint('timber', base, { plane: 'zy', plankW: 5, plankLen: 24, mortar: true });
  const crateWoodXZ = (base) => paint('timber', base, { plane: 'xz', plankW: 5, plankLen: 24, mortar: true });

  const iron = paint('metal', 0x383c41, { variance: 0.08 });
  const brass = paint('metal', 0xc49a3f, { variance: 0.07 });
  const stencilDark = paint('timber', 0x3a2a1d, { plane: 'xy', plankW: 4, plankLen: 12, mortar: false });
  const canvasSack = paint('silk', 0xb6a17a, { variance: 0.09 });
  const sackShadow = paint('silk', 0x8c7754, { variance: 0.08 });
  const netRope = (x, y, z) => {
    const t = Math.sin(x * 1.1 + y * 1.2 + z * 1.0);
    return paint('silk', t > 0.1 ? 0x9b8052 : 0x6e5836)(x, y, z);
  };

  // Helper: framed iron-bound crate with recessed plank panels & diagonal brace
  function drawCrate(x0, y0, z0, x1, y1, z1, baseHex, frameHex, hasStencil = false) {
    const pXY = crateWoodXY(baseHex);
    const pZY = crateWoodZY(baseHex);
    const pXZ = crateWoodXZ(baseHex);
    const fXY = crateWoodXY(frameHex);
    const fZY = crateWoodZY(frameHex);
    const fXZ = crateWoodXZ(frameHex);

    // Recessed core box
    for (let y = y0 + 1; y <= y1 - 1; y++) {
      for (let z = z0 + 1; z <= z1 - 1; z++) {
        for (let x = x0 + 1; x <= x1 - 1; x++) {
          let c;
          if (y === y1 - 1) c = pXZ(x, y, z);
          else if (x === x0 + 1 || x === x1 - 1) c = pZY(x, y, z);
          else c = pXY(x, y, z);
          g.set(x, y, z, c, 'timber');
        }
      }
    }

    const fw = 3;
    // Raised corner vertical posts
    for (const [cx0, cx1] of [[x0, x0 + fw - 1], [x1 - fw + 1, x1]]) {
      for (const [cz0, cz1] of [[z0, z0 + fw - 1], [z1 - fw + 1, z1]]) {
        g.box(cx0, y0, cz0, cx1, y1, cz1, fXY, 'timber');
      }
    }
    // Raised top/bottom perimeter rails
    for (const [ry0, ry1] of [[y0, y0 + 2], [y1 - 2, y1]]) {
      g.box(x0, ry0, z0, x1, ry1, z0 + 1, fXY, 'timber');
      g.box(x0, ry0, z1 - 1, x1, ry1, z1, fXY, 'timber');
      g.box(x0, ry0, z0, x0 + 1, ry1, z1, fZY, 'timber');
      g.box(x1 - 1, ry0, z0, x1, ry1, z1, fZY, 'timber');
    }
    // Lid planks top perimeter + center batten
    const midZ = Math.round((z0 + z1) * 0.5);
    g.box(x0, y1, z0, x1, y1, z0 + 2, fXZ, 'timber');
    g.box(x0, y1, z1 - 2, x1, y1, z1, fXZ, 'timber');
    g.box(x0, y1, midZ - 1, x1, y1, midZ + 1, fXZ, 'timber');

    // Diagonal bracing slat on +Z and -Z faces
    const spanX = x1 - x0 - 4;
    const spanY = y1 - y0 - 4;
    const steps = Math.max(spanX, spanY);
    for (let i = 0; i <= steps; i++) {
      const t = i / Math.max(1, steps);
      const bx = Math.round(x0 + 2 + t * spanX);
      const by = Math.round(y0 + 2 + t * spanY);
      g.box(bx - 1, by - 1, z1, bx + 1, by, z1, fXY, 'timber');
      g.box(bx - 1, by - 1, z0, bx + 1, by, z0, fXY, 'timber');
    }

    // Iron corner L-straps & rivets
    for (const cy of [y0 + 1, y1 - 1]) {
      for (const cx of [x0, x1]) {
        for (const cz of [z0, z1]) {
          const sx = cx === x0 ? 1 : -1;
          const sz = cz === z0 ? 1 : -1;
          g.box(cx, cy - 1, cz, cx + sx * 5, cy + 1, cz, iron, 'iron');
          g.box(cx, cy - 1, cz, cx, cy + 1, cz + sz * 5, iron, 'iron');
          g.set(cx + sx * 4, cy, cz, brass, 'brass');
        }
      }
    }

    // Subtle harbor diamond stencil on front +Z recessed face
    if (hasStencil) {
      const sx = Math.round((x0 + x1) * 0.5);
      const sy = Math.round((y0 + y1) * 0.5);
      for (let d = -4; d <= 4; d++) {
        for (let dy = -4; dy <= 4; dy++) {
          if (Math.abs(d) + Math.abs(dy) === 4 || (Math.abs(d) <= 1 && Math.abs(dy) <= 1)) {
            g.set(sx + d, sy + dy, z1 - 1, stencilDark, 'timber');
          }
        }
      }
    }
  }

  // --- 1. Heavy slatted shipping pallet grounded at y=0 ---
  for (const rx of [11, 51, 90]) {
    g.box(rx - 3, 0, 8, rx + 3, 6, 85, palletSide, 'timber');
    g.box(rx - 2, 1, 8, rx + 2, 5, 8, endgrain, 'endgrain');
    g.box(rx - 2, 1, 85, rx + 2, 5, 85, endgrain, 'endgrain');
  }
  // 8 slatted top deck boards with crisp gaps
  for (let i = 0; i < 8; i++) {
    const z0 = 9 + i * 10;
    const z1 = z0 + 6;
    g.box(6, 7, z0, 97, 9, z1, palletWood, 'timber');
    for (const rx of [11, 51, 90]) {
      g.set(rx, 9, z0 + 2, iron, 'iron');
      g.set(rx, 9, z0 + 4, iron, 'iron');
    }
  }

  // --- 2. Asymmetrically stacked iron-bound stamped crates ---
  // Large lower-left shipping crate
  drawCrate(10, 10, 12, 50, 42, 56, 0x9b7950, 0x745534, true);
  // Medium upper-left crate (stepped/offset)
  drawCrate(14, 43, 18, 46, 68, 50, 0x8e6b46, 0x67492c, true);
  // Low wide supply crate front-right
  drawCrate(53, 10, 49, 92, 29, 82, 0xa28157, 0x775838, true);

  // --- 3. Hooped wooden barrel back-right ---
  const bCx = 72;
  const bCz = 29;
  const barrelStave = (x, y, z) => {
    const ang = Math.atan2(z - bCz, x - bCx);
    const staveIdx = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 18);
    const seam = Math.abs((((ang + Math.PI) / (Math.PI * 2)) * 18) - staveIdx - 0.5) > 0.44;
    if (seam) return 0x4b3520;
    return staveIdx % 2 === 0 ? 0x8a613c : 0x7b5433;
  };
  const barrelProfile = [
    [10, 11.2],
    [14, 12.6],
    [20, 13.8],
    [27, 14.3],
    [34, 13.8],
    [40, 12.6],
    [44, 11.2],
  ];
  lathe(g, bCx, bCz, barrelProfile, barrelStave, 'timber');
  // Recessed barrel top lid
  g.clearBox(bCx - 9, 44, bCz - 9, bCx + 9, 44, bCz + 9);
  for (let z = bCz - 9; z <= bCz + 9; z++) {
    for (let x = bCx - 9; x <= bCx + 9; x++) {
      if (Math.hypot(x - bCx, z - bCz) <= 9.6) {
        g.set(x, 43, z, endgrain, 'endgrain');
      }
    }
  }
  // 4 forged iron hoops around barrel
  for (const hy of [13, 21, 33, 41]) {
    const r = hy === 13 || hy === 41 ? 12.4 : 14.1;
    for (let a = 0; a < 64; a++) {
      const ang = (a / 64) * Math.PI * 2;
      g.ellipsoid(bCx + Math.cos(ang) * r, hy, bCz + Math.sin(ang) * r, 0.9, 0.9, 0.9, iron, 'iron');
    }
  }
  // Brass bung plug on front face of barrel belly
  g.ellipsoid(bCx, 27, bCz + 14.5, 1.8, 1.8, 1.2, brass, 'brass');

  // --- 4. Sculpted burlap/canvas sack resting on front-right crate ---
  const sCx = 71;
  const sCz = 65;
  const sackTone = (x, y, z) => {
    const crease = Math.sin(x * 0.6 + z * 0.5) * Math.cos(y * 0.7);
    return crease < -0.25 ? sackShadow(x, y, z) : canvasSack(x, y, z);
  };
  g.ellipsoid(sCx, 36, sCz, 14.5, 7.2, 11.5, sackTone, 'fabric');
  g.ellipsoid(sCx - 3, 41, sCz - 1, 10.5, 6.5, 9.2, sackTone, 'fabric');
  g.ellipsoid(sCx + 2, 46, sCz, 5.8, 4.2, 5.4, sackTone, 'fabric');
  // Tied pinched neck & cinched rope ring
  g.ellipsoid(sCx + 2, 50, sCz, 2.8, 2.2, 2.8, netRope, 'fabric');
  g.ellipsoid(sCx + 2, 53, sCz, 4.2, 2.0, 3.8, canvasSack, 'fabric');

  // --- 5. Woven cargo net draping tightly over the cargo stack ---
  // Compute surface heightmap of occupied cargo inside pallet bounds
  const topY = (wx, wz) => {
    const ix = Math.max(0, Math.min(SX - 1, Math.round(wx)));
    const iz = Math.max(0, Math.min(SZ - 1, Math.round(wz)));
    for (let y = SY - 2; y >= 9; y--) {
      if (g.isSolid(ix, y, iz)) return y + 1;
    }
    return 10;
  };

  // Drape X-parallel woven cords
  for (let gz = 14; gz <= 80; gz += 11) {
    const pts = [];
    for (let x = 9; x <= 94; x += 2) {
      const y = topY(x, gz);
      pts.push([x, Math.min(SY - 3, y), gz]);
    }
    strand(g, pts, netRope, 0.7, 'fabric');
  }

  // Drape Z-parallel woven cords
  for (let gx = 12; gx <= 92; gx += 11) {
    const pts = [];
    for (let z = 11; z <= 82; z += 2) {
      const y = topY(gx, z);
      pts.push([gx, Math.min(SY - 3, y), z]);
    }
    strand(g, pts, netRope, 0.7, 'fabric');
  }

  // 4 heavy corner hoist ropes rising to central gathering knot + iron hoist ring
  const hoistApex = [51, 78, 46];
  const corners = [
    [9, 9, 10],
    [94, 9, 10],
    [9, 9, 83],
    [94, 9, 83],
  ];
  for (const [cx, cy, cz] of corners) {
    const pts = [];
    for (let i = 0; i <= 18; i++) {
      const t = i / 18;
      const lx = cx + (hoistApex[0] - cx) * t;
      const lz = cz + (hoistApex[2] - cz) * t;
      const baseH = topY(lx, lz);
      const lineY = cy + (hoistApex[1] - cy) * t;
      pts.push([lx, Math.max(baseH, lineY), lz]);
    }
    strand(g, pts, netRope, 1.0, 'fabric');
  }

  // Gathering hemp knot & forged iron hoisting ring at apex
  g.ellipsoid(hoistApex[0], hoistApex[1] - 1, hoistApex[2], 3.2, 2.5, 3.2, netRope, 'fabric');
  g.ellipsoid(hoistApex[0], hoistApex[1] + 2, hoistApex[2], 2.8, 2.8, 1.2, iron, 'iron');
  g.clear(hoistApex[0], hoistApex[1] + 2, hoistApex[2]);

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
