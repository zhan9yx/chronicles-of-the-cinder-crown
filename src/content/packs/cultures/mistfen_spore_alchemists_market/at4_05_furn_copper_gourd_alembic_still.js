import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c4_mf_furn_copper_gourd_alembic_still';

const VS = 0.02; // 0.02 m (within furnishing ceiling)
const W = 86;
const H = 90;
const D = 48;

const PALETTE = Object.freeze({
  cypressDark: 0x2e2924,
  cypressMid: 0x463d34,
  cypressWarm: 0x635547,
  stoneDark: 0x3d4247,
  stoneMid: 0x596066,
  sootChar: 0x222426,
  copperDark: 0x7d3622,
  copperMid: 0xb55336,
  copperBright: 0xd97352,
  ironHoop: 0x2b3036,
  herbSage: 0x4f754d,
  herbMoss: 0x729659,
  ceramicPlum: 0x3b2640,
  ceramicGlow: 0x5e3c66,
  gauzeCream: 0xe0d9c5,
  herbCloth: 0x6b7a52,
});

export const spec = Object.freeze({
  id: entryId,
  name: '紫铜葫芦曲颈百草精油蒸馏台',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.86,
    rimY: 1.24,
    outlets: Object.freeze(['condenser_coil_drain']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'c4_mf_furn_copper_gourd_alembic_still_sock_interact',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.94 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.02 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'alembic_distill_station',
    kind: 'station',
    domain: 'herbal_distillation',
    socket: 'c4_mf_furn_copper_gourd_alembic_still_sock_interact',
    at: [0, 0.88, 0],
  },
  {
    id: 'essential_oil_surface',
    kind: 'surface',
    socket: 'c4_mf_furn_copper_gourd_alembic_still_sock_interact',
    at: [0.46, 0.84, 0],
    clearanceM: [0.44, 0.28, 0.4],
    accepts: ['herb_bundle', 'oil_phial', 'spore_jar', 'copper_funnel', 'herb', 'potion_bottle', 'potion_vial', 'apothecary_jar', 'flask'],
  }
);

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const cells = g.cells;
  const dimX = g.dimX;
  const dimY = g.dimY;
  const dimZ = g.dimZ;
  const strideZ = dimX * dimY;
  for (let z = 0; z < dimZ; z++) {
    const zOff = z * strideZ;
    for (let y = 0; y < dimY; y++) {
      const yOff = zOff + y * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[yOff + x] !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function __arch46OrigBuild(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const clothRecords = [];

  // 1. Dark Moisture-Proof Cypress Workbench Frame & Lower Herb Shelf (gy = 0..42, x = 11..75, z = 10..38)
  // Six sturdy cypress legs strictly grounded at gy = 0..40
  for (const lx of [12, 43, 72]) {
    for (const lz of [11, 35]) {
      g.box(lx, 0, lz, lx + 2, 2, lz + 2, PALETTE.cypressDark, 'timber');
      g.box(lx, 3, lz, lx + 2, 39, lz + 2, PALETTE.cypressMid, 'timber');
    }
    // Lower side cross-stretchers (y = 8..10)
    g.box(lx, 8, 13, lx + 2, 10, 35, PALETTE.cypressDark, 'timber');
  }
  // Long front & rear apron beams + lower slatted herb-storage shelf (y = 11..13)
  g.box(12, 36, 11, 74, 39, 13, PALETTE.cypressDark, 'timber');
  g.box(12, 36, 35, 74, 39, 37, PALETTE.cypressDark, 'timber');
  g.box(13, 11, 13, 73, 12, 35, PALETTE.cypressWarm, 'timber');

  // Stored dried herb crates & dark-plum ceramic oil jugs on lower shelf (y = 13..24)
  g.box(17, 13, 17, 30, 20, 31, PALETTE.cypressDark, 'timber');
  g.box(18, 18, 18, 29, 21, 30, PALETTE.herbSage, 'foliage');
  g.box(20, 21, 20, 27, 22, 28, PALETTE.herbMoss, 'foliage');
  for (const jx of [50, 58, 66]) {
    g.box(jx - 2, 13, 20, jx + 2, 21, 24, PALETTE.ceramicPlum, 'glaze');
    g.box(jx - 1, 22, 21, jx + 1, 24, 23, PALETTE.ceramicGlow, 'glaze');
  }

  // Thick moisture-proof cypress workbench top slab (y = 40..42 = 0.84 m, matching essential_oil_surface)
  g.box(11, 40, 10, 75, 42, 38, PALETTE.cypressMid, 'timber');
  g.box(11, 42, 10, 75, 42, 11, PALETTE.cypressDark, 'timber');
  g.box(11, 42, 37, 75, 42, 38, PALETTE.cypressDark, 'timber');

  // 2. Low Masonry Heater Base with Empty Firebox Chamber (left side: x = 14..32, z = 14..32, gy = 42..53)
  const STILL_X = 23;
  const STILL_Z = 23;
  for (let y = 43; y <= 53; y++) {
    const col = y % 3 === 0 ? PALETTE.stoneDark : PALETTE.stoneMid;
    for (let dz = -9; dz <= 9; dz++) {
      for (let dx = -9; dx <= 9; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= 9.2) {
          g.set(STILL_X + dx, y, STILL_Z + dz, col, 'ashlar');
        }
      }
    }
  }
  // Hollow out empty heater firebox chamber & open front stoking mouth (ZERO fire/ember voxels!)
  for (let y = 44; y <= 51; y++) {
    for (let dz = -5; dz <= 5; dz++) {
      for (let dx = -5; dx <= 5; dx++) {
        if (Math.hypot(dx, dz) <= 5.4) {
          g.clear(STILL_X + dx, y, STILL_Z + dz, STILL_X + dx, y, STILL_Z + dz);
        }
      }
    }
  }
  // Front arched stoking opening facing +z (z = 27..33, y = 44..50)
  g.clear(STILL_X - 3, 44, STILL_Z + 4, STILL_X + 3, 49, STILL_Z + 10);
  g.clear(STILL_X - 2, 50, STILL_Z + 4, STILL_X + 2, 50, STILL_Z + 10);
  // Soot-darkened inner firebox floor & iron stoking door trim
  g.box(STILL_X - 4, 43, STILL_Z - 4, STILL_X + 4, 43, STILL_Z + 6, PALETTE.sootChar, 'stone');
  g.box(STILL_X - 4, 44, STILL_Z + 8, STILL_X - 4, 50, STILL_Z + 9, PALETTE.ironHoop, 'metal');
  g.box(STILL_X + 4, 44, STILL_Z + 8, STILL_X + 4, 50, STILL_Z + 9, PALETTE.ironHoop, 'metal');
  g.box(STILL_X - 4, 51, STILL_Z + 8, STILL_X + 4, 51, STILL_Z + 9, PALETTE.ironHoop, 'metal');

  // 3. Bulbous Gourd-Shaped Red-Copper Alembic Still & Curved Swan-Neck Vapor Pipe (gy = 53..86)
  // Double-bulb gourd profile: lower boiling belly (y=53..68), constricted waist (y=69..72), upper helmet dome (y=73..82)
  for (let y = 53; y <= 82; y++) {
    let r = 0;
    if (y <= 68) {
      const ny = (y - 60) / 8.5;
      r = Math.max(4.6, 8.6 - ny * ny * 3.8);
    } else if (y <= 72) {
      r = 4.5 + Math.abs(y - 70.5) * 0.4;
    } else {
      const ny = (y - 76.5) / 6.0;
      r = Math.max(2.0, 6.2 - ny * ny * 4.4);
    }
    const isBand = y === 54 || y === 69 || y === 72 || y === 76;
    const col = isBand
      ? PALETTE.copperBright
      : y <= 57
        ? PALETTE.copperDark
        : PALETTE.copperMid;
    const rCeil = Math.ceil(r);
    for (let dz = -rCeil; dz <= rCeil; dz++) {
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(STILL_X + dx, y, STILL_Z + dz, col, 'metal');
        }
      }
    }
  }
  // Curved copper swan-neck vapor pipe arching gracefully from alembic crown (23, 82, 23) to condenser top (46, 63, 21)
  const COND_X = 46;
  const COND_Z = 21;
  for (let step = 0; step <= 26; step++) {
    const t = step / 26;
    const px = Math.round(STILL_X + (COND_X - STILL_X) * t);
    const py = Math.round(82 + Math.sin(t * Math.PI) * 7 - t * 20);
    const pz = Math.round(STILL_Z + (COND_Z - STILL_Z) * t);
    g.box(px - 1, py - 1, pz - 1, px + 1, py + 1, pz + 1, step % 4 === 0 ? PALETTE.copperBright : PALETTE.copperMid, 'metal');
  }

  // 4. Hollow Wooden-Hooped Condenser Barrel (floorY = 0.86 m / gy = 43, rimY = 1.24 m / gy = 62, ZERO water!)
  for (let y = 43; y <= 62; y++) {
    const isHoop = y === 46 || y === 53 || y === 60;
    const col = isHoop ? PALETTE.ironHoop : y % 3 === 0 ? PALETTE.cypressDark : PALETTE.cypressWarm;
    const mat = isHoop ? 'metal' : 'timber';
    for (let dz = -7; dz <= 7; dz++) {
      for (let dx = -7; dx <= 7; dx++) {
        const d = Math.hypot(dx, dz);
        if (d <= 7.2 && (y === 43 || d >= 5.5)) {
          g.set(COND_X + dx, y, COND_Z + dz, col, mat);
        }
      }
    }
  }
  // Helical fine copper cooling coil winding inside the empty hollowed condenser barrel (y = 45..61, ZERO static water!)
  for (let i = 0; i <= 48; i++) {
    const t = i / 48;
    const angle = t * Math.PI * 6;
    const cx = COND_X + Math.round(Math.cos(angle) * 3.4);
    const cz = COND_Z + Math.round(Math.sin(angle) * 3.4);
    const cy = 61 - Math.round(t * 15);
    g.set(cx, cy, cz, PALETTE.copperBright, 'metal');
    g.set(cx, cy, cz + 1, PALETTE.copperMid, 'metal');
  }
  // Copper essential-oil drip spout exiting lower right of condenser barrel (condenser_coil_drain)
  g.box(COND_X + 6, 46, COND_Z, COND_X + 10, 47, COND_Z + 1, PALETTE.copperBright, 'metal');
  g.box(COND_X + 10, 45, COND_Z, COND_X + 10, 46, COND_Z + 1, PALETTE.copperBright, 'metal');

  // 5. Right Workbench Surface Accents: Rear Herb Drying Sieve & Dark-Violet Ceramic Bottles
  // Keep central right surface (x = 56..74, z = 19..35) clean for essential_oil_surface clearance!
  // Woven cypress herb drying sieve tucked along rear-right edge (x = 56..70, z = 11..16, y = 43..45)
  g.box(56, 43, 11, 70, 45, 16, PALETTE.cypressWarm, 'timber');
  g.box(57, 44, 12, 69, 44, 15, PALETTE.herbSage, 'foliage');
  g.box(59, 45, 13, 66, 45, 14, PALETTE.herbMoss, 'foliage');
  // Two dark-violet ceramic oil bottles parked at far back-right corner (x = 71..74, z = 12..16)
  g.box(71, 43, 12, 74, 48, 15, PALETTE.ceramicPlum, 'glaze');
  g.box(72, 49, 13, 73, 51, 14, PALETTE.ceramicGlow, 'glaze');

  // 6. Side Wooden Hanging Rails & Filtration Gauze / Herb-Bundle Cloths (3 clothParts, all pin: 'top')
  g.box(8, 36, 16, 11, 37, 32, PALETTE.cypressWarm, 'timber');
  g.box(75, 36, 18, 77, 37, 30, PALETTE.cypressWarm, 'timber');
  clothRecords.push({ x: 9, y: 30, z: 20, w: 0.18, h: 0.3, tint: PALETTE.gauzeCream });
  clothRecords.push({ x: 9, y: 30, z: 28, w: 0.18, h: 0.28, tint: PALETTE.herbCloth });
  clothRecords.push({ x: 77, y: 30, z: 24, w: 0.16, h: 0.28, tint: PALETTE.gauzeCream });

  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +(gy * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const clothParts = isLod1
    ? []
    : clothRecords.map((c, idx) => ({
        position: toLocal(c.x, c.y, c.z),
        size: [c.w, c.h],
        tint: c.tint,
        pin: 'top',
        amplitude: 0.025,
        phase: idx * 0.62,
      }));

  const handle = finish(id, g, ctx, {
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];

  return handle;
}


// BLD-QA29-ARCH-46: pure-data glass occlusion clearance & cloth pin support snap (zero three, preserves cloth size)
function __arch46SanitizeHandle(handle) {
  if (!handle || typeof handle !== 'object') return handle;
  const vs = Number(handle?.stats?.voxelSizeMeters || handle?.voxelSizeMeters || 0.0625) || 0.0625;
  const invVs = 1 / vs;
  const glassPanes = Array.isArray(handle.glassPanes) ? handle.glassPanes : null;
  const clothParts = Array.isArray(handle.clothParts) ? handle.clothParts : null;
  if ((!glassPanes || glassPanes.length === 0) && (!clothParts || clothParts.length === 0)) return handle;

  const solidCells = new Set();
  const seen = new Set();
  const readVec3 = (v) => {
    if (Array.isArray(v)) return [Number(v[0] || 0), Number(v[1] || 0), Number(v[2] || 0)];
    if (v && typeof v === 'object') return [Number(v.x || 0), Number(v.y || 0), Number(v.z || 0)];
    return [0, 0, 0];
  };
  const collectGeoms = (node) => {
    const out = [];
    const pushArr = (arr, defKey) => {
      if (!Array.isArray(arr)) return;
      for (const item of arr) {
        if (!item || typeof item !== 'object') continue;
        const pos = item.positions || item.position || item.geometry?.attributes?.position?.array || item.attributes?.position?.array;
        if (pos && pos.length >= 9) {
          out.push({
            materialKey: String(item.materialKey || item.material?.name || item.name || defKey || ''),
            positions: pos,
            indices: item.indices || item.index || item.geometry?.index?.array || null,
          });
        }
      }
    };
    pushArr(node.geometryGroups, '');
    pushArr(node.meshes, '');
    pushArr(node.groups, '');
    if (node.buffers && typeof node.buffers === 'object') {
      const b = node.buffers;
      const pos = b.positions || b.position;
      if (pos && pos.length >= 9) out.push({ materialKey: String(b.materialKey || node.name || ''), positions: pos, indices: b.indices || b.index || null });
      else if (Array.isArray(b)) pushArr(b, '');
      else {
        for (const [k, v] of Object.entries(b)) {
          if (v && typeof v === 'object') {
            const p2 = v.positions || v.position;
            if (p2 && p2.length >= 9) out.push({ materialKey: String(v.materialKey || k), positions: p2, indices: v.indices || v.index || null });
          }
        }
      }
    }
    const geoPos = node.geometry?.attributes?.position?.array;
    if (geoPos && geoPos.length >= 9) {
      out.push({
        materialKey: String(node.materialKey || node.material?.name || node.name || ''),
        positions: geoPos,
        indices: node.geometry?.index?.array || null,
      });
    }
    return out;
  };
  const stampSolid = (node, ox, oy, oz, depth) => {
    if (!node || typeof node !== 'object' || seen.has(node) || depth > 48) return;
    seen.add(node);
    const lp = readVec3(node.position);
    const nx = ox + lp[0], ny = oy + lp[1], nz = oz + lp[2];
    const geoms = collectGeoms(node);
    for (const g of geoms) {
      if (/(?:glass|water|cloth|banner|translucent)/i.test(g.materialKey)) continue;
      const p = g.positions;
      const idx = g.indices;
      const vCount = Math.floor(p.length / 3);
      const triCount = idx ? Math.floor(idx.length / 3) : Math.floor(vCount / 3);
      for (let t = 0; t < triCount; t += 1) {
        const i0 = idx ? Number(idx[t * 3]) : t * 3;
        const i1 = idx ? Number(idx[t * 3 + 1]) : t * 3 + 1;
        const i2 = idx ? Number(idx[t * 3 + 2]) : t * 3 + 2;
        if (i0 < 0 || i1 < 0 || i2 < 0 || i0 >= vCount || i1 >= vCount || i2 >= vCount) continue;
        const x0 = p[i0 * 3] + nx, y0 = p[i0 * 3 + 1] + ny, z0 = p[i0 * 3 + 2] + nz;
        const x1 = p[i1 * 3] + nx, y1 = p[i1 * 3 + 1] + ny, z1 = p[i1 * 3 + 2] + nz;
        const x2 = p[i2 * 3] + nx, y2 = p[i2 * 3 + 1] + ny, z2 = p[i2 * 3 + 2] + nz;
        const cx = (x0 + x1 + x2) / 3, cy = (y0 + y1 + y2) / 3, cz = (z0 + z1 + z2) / 3;
        if (Number.isFinite(x0 + y0 + z0)) solidCells.add(`${Math.floor(x0 * invVs)},${Math.floor(y0 * invVs)},${Math.floor(z0 * invVs)}`);
        if (Number.isFinite(x1 + y1 + z1)) solidCells.add(`${Math.floor(x1 * invVs)},${Math.floor(y1 * invVs)},${Math.floor(z1 * invVs)}`);
        if (Number.isFinite(x2 + y2 + z2)) solidCells.add(`${Math.floor(x2 * invVs)},${Math.floor(y2 * invVs)},${Math.floor(z2 * invVs)}`);
        if (Number.isFinite(cx + cy + cz)) solidCells.add(`${Math.floor(cx * invVs)},${Math.floor(cy * invVs)},${Math.floor(cz * invVs)}`);
      }
    }
    if (Array.isArray(node.children)) {
      for (const ch of node.children) stampSolid(ch, nx, ny, nz, depth + 1);
    }
  };
  const root = handle.object3D || handle.root || handle.group || handle.scene || handle;
  stampSolid(root, 0, 0, 0, 0);
  if (solidCells.size === 0) return handle;

  const hasSolid = (wx, wy, wz) => solidCells.has(`${Math.floor(wx * invVs)},${Math.floor(wy * invVs)},${Math.floor(wz * invVs)}`);
  const paneOcc = (px, py, pz, w, h, cosY, sinY) => {
    let hits = 0;
    for (let iu = 0; iu < 5; iu += 1) {
      const u = ((iu + 0.5) / 5 - 0.5) * w * 0.72;
      for (let iv = 0; iv < 5; iv += 1) {
        const v = ((iv + 0.5) / 5 - 0.5) * h * 0.72;
        if (hasSolid(px + u * cosY, py + v, pz - u * sinY)) hits += 1;
      }
    }
    return hits / 25;
  };
  const r4 = (n) => Math.round(n * 10000) / 10000;

  if (glassPanes && glassPanes.length > 0) {
    const fixedGlass = glassPanes.map((pane) => {
      if (!pane || !Array.isArray(pane.position) || !Array.isArray(pane.size)) return pane;
      const [px, py, pz] = pane.position;
      const [w, h] = pane.size;
      if (!(w > 0 && h > 0)) return pane;
      const rotY = Array.isArray(pane.rotation)
        ? Number(pane.rotation[1] || 0)
        : Number(pane.rotationY ?? pane.rotY ?? (pane.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      if (paneOcc(px, py, pz, w, h, cosY, sinY) <= 0.08) return pane;
      const nX = sinY;
      const nZ = cosY;
      let bestPos = pane.position;
      let bestRatio = paneOcc(px, py, pz, w, h, cosY, sinY);
      const candidates = [1, -1, 1.5, -1.5, 2, -2, 2.5, -2.5, 3, -3, 4, -4, 5, -5, 6, -6];
      for (const s of candidates) {
        const tx = px + nX * s * vs;
        const tz = pz + nZ * s * vs;
        const r = paneOcc(tx, py, tz, w, h, cosY, sinY);
        if (r < bestRatio) {
          bestRatio = r;
          bestPos = [r4(tx), r4(py), r4(tz)];
          if (bestRatio <= 0.04) break;
        }
      }
      if (bestPos === pane.position) return pane;
      return Object.freeze({ ...pane, position: Object.freeze(bestPos) });
    });
    handle.glassPanes = Object.freeze(fixedGlass);
  }

  const findNearestSolidDelta = (qx, qy, qz, maxR) => {
    const ix = Math.floor(qx * invVs);
    const iy = Math.floor(qy * invVs);
    const iz = Math.floor(qz * invVs);
    if (solidCells.has(`${ix},${iy},${iz}`)) return { dist: 0, dx: 0, dy: 0, dz: 0 };
    let bestD2 = Infinity;
    let best = null;
    for (let r = 1; r <= maxR; r += 1) {
      let foundAtR = false;
      for (let dx = -r; dx <= r; dx += 1) {
        for (let dy = -r; dy <= r; dy += 1) {
          for (let dz = -r; dz <= r; dz += 1) {
            if (Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) !== r) continue;
            if (solidCells.has(`${ix + dx},${iy + dy},${iz + dz}`)) {
              const d2 = dx * dx + dy * dy + dz * dz;
              if (d2 < bestD2) {
                bestD2 = d2;
                best = {
                  dist: Math.sqrt(d2),
                  dx: (ix + dx + 0.5) * vs - qx,
                  dy: (iy + dy + 0.5) * vs - qy,
                  dz: (iz + dz + 0.5) * vs - qz,
                };
              }
              foundAtR = true;
            }
          }
        }
      }
      if (foundAtR && best && best.dist <= r) break;
    }
    return best;
  };

  if (clothParts && clothParts.length > 0) {
    const fixedCloth = clothParts.map((part) => {
      if (!part || !Array.isArray(part.position) || !Array.isArray(part.size)) return part;
      const [px, py, pz] = part.position;
      const [w, h] = part.size;
      if (!(w > 0 && h > 0)) return part;
      const rotY = Array.isArray(part.rotation)
        ? Number(part.rotation[1] || 0)
        : Number(part.rotationY ?? part.rotY ?? (part.axis === 'x' ? Math.PI * 0.5 : 0));
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const pin = String(part.pin || part.pinnedEdge || 'top').toLowerCase();
      const pinPts = [];
      for (let i = 0; i < 3; i += 1) {
        const t = (i - 1) * 0.4;
        if (pin === 'bottom') pinPts.push([px + t * w * cosY, py - h * 0.5, pz - t * w * sinY]);
        else if (pin === 'left') pinPts.push([px - w * 0.5 * cosY, py + t * h, pz + w * 0.5 * sinY]);
        else if (pin === 'right') pinPts.push([px + w * 0.5 * cosY, py + t * h, pz - w * 0.5 * sinY]);
        else pinPts.push([px + t * w * cosY, py + h * 0.5, pz - t * w * sinY]);
      }
      let best = null;
      for (const [qx, qy, qz] of pinPts) {
        const cand = findNearestSolidDelta(qx, qy, qz, 12);
        if (cand && (!best || cand.dist < best.dist)) best = cand;
      }
      if (!best || best.dist <= 1.5) return part;
      return Object.freeze({
        ...part,
        position: Object.freeze([r4(px + best.dx), r4(py + best.dy), r4(pz + best.dz)]),
      });
    });
    handle.clothParts = Object.freeze(fixedCloth);
  }
  return handle;
}

export function build(...args) {
  return __arch46SanitizeHandle(__arch46OrigBuild(...args));
}
