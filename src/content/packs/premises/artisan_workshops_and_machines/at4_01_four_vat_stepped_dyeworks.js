import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c11_mch_four_vat_stepped_dyeworks';

const VS = 0.02; // 0.02 m
const W = 128;
const H = 92;
const D = 64;
const CZ = 32;

const PALETTE = Object.freeze({
  stoneDark: 0x4b5057,
  stoneMid: 0x6b727a,
  stoneLight: 0x9198a1,
  oakDark: 0x4a3320,
  oakMid: 0x6e4d30,
  oakLight: 0x966e48,
  ceramicBody: 0x7d5843,
  ceramicDark: 0x5c3e2e,
  ironDark: 0x24282e,
  ironMid: 0x3f464f,
  dyeIndigo: 0x26447a,
  dyeMadder: 0x9c2f36,
  dyeTurmeric: 0xc9962c,
  dyePine: 0x2e6b48,
});

export const spec = Object.freeze({
  id: entryId,
  name: '四缸阶梯染槽',
  category: 'furnishing',
  voxelSizeMeters: VS,
  signals: Object.freeze(['station']),
  waterBasin: Object.freeze({
    floorY: 0.32,
    rimY: 0.92,
    outlets: Object.freeze(['step_spill_chute', 'bottom_drain']),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'workbench_anvil',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_c11_mch_four_vat_stepped_dyeworks_operator',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.38 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.06 }) }),
    }),
    Object.freeze({
      id: 'sock_c11_mch_four_vat_stepped_dyeworks_assistant',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -0.98 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: -0.38 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: -1.06 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  {
    id: 'dyeworks_station',
    kind: 'station',
    domain: 'dyeing',
    socket: 'sock_c11_mch_four_vat_stepped_dyeworks_operator',
    at: [0, 0.92, 0],
  },
  {
    id: 'dyed_bolt_rack_surface',
    kind: 'surface',
    socket: 'sock_c11_mch_four_vat_stepped_dyeworks_assistant',
    at: [0, 1.36, -0.18],
    clearanceM: [1.1, 0.36, 0.38],
    accepts: ['cloth_bolt', 'dye_pigment', 'mordant_jar', 'apothecary_jar', 'bottle', 'bowl', 'wooden_bucket'],
  },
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

function buildHollowDyeVat(g, cx, cz, baseY, rimY, floorY, stainColor) {
  const R = 11;
  // Thick rounded-octagonal ceramic & stave vat exterior
  for (let dz = -R; dz <= R; dz++) {
    for (let dx = -R; dx <= R; dx++) {
      const m = Math.abs(dx) + Math.abs(dz);
      if (m <= 16) {
        const isEdge = Math.abs(dx) >= R - 1 || Math.abs(dz) >= R - 1 || m >= 15;
        const bodyCol = isEdge ? PALETTE.ceramicDark : PALETTE.ceramicBody;
        g.box(cx + dx, baseY, cz + dz, cx + dx, rimY - 2, cz + dz, bodyCol, 'glaze');
        // Pigment-stained upper vat rim collar
        g.box(cx + dx, rimY - 1, cz + dz, cx + dx, rimY, cz + dz, stainColor, 'glaze');
      }
    }
  }
  // Twin forged-iron tension hoops around the vat
  for (const hy of [baseY + 6, rimY - 6]) {
    for (let dz = -R - 1; dz <= R + 1; dz++) {
      for (let dx = -R - 1; dx <= R + 1; dx++) {
        const m = Math.abs(dx) + Math.abs(dz);
        if (m >= 16 && m <= 17 && Math.abs(dx) <= R + 1 && Math.abs(dz) <= R + 1) {
          g.box(cx + dx, hy, cz + dz, cx + dx, hy + 1, cz + dz, PALETTE.ironDark, 'forged_metal');
        }
      }
    }
  }
  // Hollow dry vat cavity down to floorY (ZERO static water voxels!)
  for (let dz = -(R - 3); dz <= R - 3; dz++) {
    for (let dx = -(R - 3); dx <= R - 3; dx++) {
      if (Math.abs(dx) + Math.abs(dz) <= 11) {
        g.clearBox(cx + dx, floorY, cz + dz, cx + dx, rimY + 1, cz + dz);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx && ctx.lodLevel) === 1;
  const g = grid(W, H, D, VS);
  const clothRecords = [];

  // 1. Four-Tier Stepped Stone Masonry Terrace Base (grounded strictly at gy = 0)
  const VATS = [
    { x0: 10, x1: 38, cx: 24, baseY: 18, floorY: 28, rimY: 46, stain: PALETTE.dyeIndigo },
    { x0: 38, x1: 64, cx: 51, baseY: 14, floorY: 24, rimY: 42, stain: PALETTE.dyeMadder },
    { x0: 64, x1: 90, cx: 77, baseY: 10, floorY: 20, rimY: 38, stain: PALETTE.dyeTurmeric },
    { x0: 90, x1: 118, cx: 104, baseY: 6, floorY: 16, rimY: 34, stain: PALETTE.dyePine },
  ];

  for (const v of VATS) {
    g.box(v.x0, 0, 14, v.x1, Math.max(2, v.baseY - 2), 50, PALETTE.stoneDark, 'ashlar');
    g.box(v.x0, Math.max(2, v.baseY - 2), 13, v.x1, v.baseY, 51, PALETTE.stoneLight, 'ashlar');
    // Stone step coping along front edge
    g.box(v.x0 + 1, 0, 50, v.x1 - 1, Math.max(2, v.baseY - 3), 52, PALETTE.stoneMid, 'ashlar');
  }
  // Rightmost bottom drain spout (bottom_drain) protruding from Tier 4 stone plinth
  g.box(118, 8, CZ - 2, 123, 11, CZ + 2, PALETTE.ironMid, 'forged_metal');
  g.clear(119, 9, CZ - 1, 123, 10, CZ + 1);

  // 2. Four Stepped Hollow Dye Vats (ZERO static water voxels!) & Inter-Vat Spill Chutes
  for (const v of VATS) {
    buildHollowDyeVat(g, v.cx, CZ + 3, v.baseY, v.rimY, v.floorY, v.stain);
  }
  // Wooden overflow spill chutes connecting each vat step downward (step_spill_chute)
  for (let i = 0; i < VATS.length - 1; i++) {
    const hi = VATS[i];
    const lo = VATS[i + 1];
    const chuteY = hi.rimY - 3;
    const xStart = hi.cx + 9;
    const xEnd = lo.cx - 8;
    // U-shaped timber overflow trough
    g.box(xStart, chuteY - 1, CZ + 1, xEnd, chuteY + 1, CZ + 5, PALETTE.oakMid, 'timber');
    g.clear(xStart, chuteY, CZ + 2, xEnd, chuteY + 2, CZ + 4);
    g.box(xStart + 2, chuteY - 2, CZ + 1, xStart + 4, chuteY - 1, CZ + 5, PALETTE.ironDark, 'forged_metal');
  }

  // 3. Long-Handled Dye-Stirring Paddles leaning against Vat 1 & Vat 3
  for (const [vx, baseY, rimY, tipCol] of [
    [VATS[0].cx - 7, VATS[0].baseY, VATS[0].rimY, PALETTE.dyeIndigo],
    [VATS[2].cx + 7, VATS[2].baseY, VATS[2].rimY, PALETTE.dyeTurmeric],
  ]) {
    for (let s = 0; s < 32; s++) {
      const py = baseY + 14 + s;
      const pz = CZ + 5 + Math.round(s * 0.16);
      const col = s < 8 ? tipCol : PALETTE.oakLight;
      const mat = s < 8 ? 'fabric' : 'timber';
      g.box(vx - 1, py, pz, vx, py, pz + 1, col, mat);
    }
  }

  // 4. Overhead Twin-Post Timber Cloth-Drying Rack (rear side, grounded at gy = 0)
  const RACK_Z = 18;
  const BAR_Y = 68; // 1.36 m
  for (const px of [13, 113]) {
    g.box(px, 0, RACK_Z - 2, px + 4, 84, RACK_Z + 2, PALETTE.oakDark, 'timber');
    g.box(px - 1, 0, RACK_Z - 3, px + 5, 3, RACK_Z + 3, PALETTE.ironDark, 'forged_metal');
    // Diagonal timber knee braces supporting horizontal drying crossbar
    for (let k = 0; k < 10; k++) {
      const dir = px < 64 ? 1 : -1;
      g.box(px + dir * (4 + k), BAR_Y - 10 + k, RACK_Z - 1, px + dir * (5 + k), BAR_Y - 9 + k, RACK_Z + 1, PALETTE.oakMid, 'timber');
    }
  }
  // Primary cloth-drying crossbar at y = 68..70 (1.36 m) & upper auxiliary bar at y = 80..82
  g.box(12, BAR_Y, RACK_Z - 1, 118, BAR_Y + 2, RACK_Z + 1, PALETTE.oakLight, 'timber');
  g.box(12, 80, RACK_Z - 1, 118, 82, RACK_Z + 1, PALETTE.oakMid, 'timber');
  // Iron tie-straps securing crossbars to uprights
  for (const px of [13, 113]) {
    g.box(px - 1, BAR_Y - 1, RACK_Z - 2, px + 5, BAR_Y + 3, RACK_Z + 2, PALETTE.ironMid, 'forged_metal');
  }

  // 5. Four Draped Dyed Cloth Bolts (Indigo, Madder Red, Turmeric Gold, Pine Green; pin: 'top')
  for (const v of VATS) {
    clothRecords.push({
      x: v.cx,
      y: BAR_Y - 17,
      z: RACK_Z + 1,
      w: 0.42,
      h: 0.68,
      tint: v.stain,
    });
  }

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
        amplitude: 0.036,
        phase: idx * 0.52,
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
