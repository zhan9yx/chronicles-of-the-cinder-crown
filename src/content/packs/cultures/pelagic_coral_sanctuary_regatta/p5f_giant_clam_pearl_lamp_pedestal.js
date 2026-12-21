/**
 * @file src/content/packs/cultures/pelagic_coral_sanctuary_regatta/p5f_giant_clam_pearl_lamp_pedestal.js
 * Phase 5 Standalone Pure Hard-Voxel Cultural Lighting Module:
 * `c4_pi_furn_giant_clam_pearl_lamp_pedestal` - Giant-Clam Shell Night-Pearl Soft Lamp Pedestal
 * (巨型砗磲贝壳夜明珠柔和灯座).
 *
 * Pure deterministic hard-surface micro-voxel craft (strictly solid obsidian reef basalt,
 * fossilized coral limestone, crimson and ivory coral branches, hammered bronze fittings,
 * fluted cream tridacna shell valves, iridescent violet-blue mother-of-pearl interior lining,
 * and a dual-tone bioluminescent night-pearl sphere):
 *  - Stepped octagonal obsidian sea-reef pedestal grounded cleanly at Y = 0.0m
 *    (`groundOffsetY = 0`, `bufMinY = 0`), wrapped in 6-connected spiraling crimson and ivory
 *    coral boughs rising to a flared calyx capital.
 *  - Deeply fluted cream-white giant tridacna lower shell valve lined with shimmering violet,
 *    indigo, and teal mother-of-pearl cradling a large central night-pearl sphere (`emissive_glow`
 *    + `emissive_rune`) visible from front, side, and rear night angles.
 *  - Hinged upper giant clam shell reflector valve (`clam_upper_valve`, `mode: 'actuator'`,
 *    `travel: 'rotate'`, `axis: [1, 0, 0]`, zero double-offset) wired to static top-level
 *    `atomicSpec` v1 and `furnishingMeta`.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_pi_furn_giant_clam_pearl_lamp_pedestal';

const VS = 0.015;
const NX = 60;
const NY = 86;
const NZ = 56;
// Symmetric octagonal plinth x: 8..51 -> (8+51+1)/2 = 30.0, z: 6..49 -> (6+49+1)/2 = 28.0
const MID_X = 30.0;
const MID_Z = 28.0;

const wx = (gx) => +((gx - MID_X) * VS).toFixed(4);
const wy = (gy) => +(gy * VS).toFixed(4);
const wz = (gz) => +((gz - MID_Z) * VS).toFixed(4);

// Immediate-evaluated surface paints (valid VoxelV3SurfaceCraft surfaces only)
const OBSIDIAN = paint('ashlar', 0x242a34);
const OBSIDIAN_EDGE = paint('ashlar', 0x394252);
const CORAL_STONE = paint('ashlar', 0xded6c5);
const CORAL_SHADOW = paint('ashlar', 0xb8ae9c);
const SHELL_CREAM = paint('plaster', 0xf0eadc);
const SHELL_RIDGE = paint('plaster', 0xdcd2be);
const SHELL_SHADOW = paint('plaster', 0xb7aa95);
const NACRE_VIOLET = paint('glaze', 0x6f5ea8);
const NACRE_INDIGO = paint('glaze', 0x35478c);
const NACRE_TEAL = paint('glaze', 0x76e0d8);
const NACRE_ROSE = paint('glaze', 0xd9a2cf);
const PEARL_WHITE = paint('glaze', 0xf8f6ef);
const CORAL_RED = paint('scale', 0xc83e3b);
const CORAL_ORANGE = paint('scale', 0xe26e48);
const BRASS_BRIGHT = paint('metal', 0xd9aa4c);
const BRASS_AGED = paint('metal', 0x946e2b);

const EMISSIVE_GLOW_HEX = 0xfff0be;
const EMISSIVE_RUNE_HEX = 0x72f5f0;

const MAT_STONE = 'stone';
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glow';
const MAT_RUNE = 'emissive_rune';

const pSet = (g, x, y, z, fn, mat = MAT_STONE) => {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const col = typeof fn === 'function' ? fn(ix, iy, iz) : fn;
  if (!col) return;
  g.set(ix, iy, iz, col, mat);
};

const pBox = (g, x0, y0, z0, x1, y1, z1, fn, mat = MAT_STONE) => {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y += 1) {
    for (let z = az; z <= bz; z += 1) {
      for (let x = ax; x <= bx; x += 1) {
        const col = typeof fn === 'function' ? fn(x, y, z) : fn;
        if (col) g.set(x, y, z, col, mat);
      }
    }
  }
};

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az) <= r && ax + az <= r * 1.42;
}

export const spec = Object.freeze({
  id: entryId,
  name: '巨型砗磲贝壳夜明珠柔和灯座',
  nameEn: 'Giant-Clam Shell Night-Pearl Soft Lamp Pedestal',
  lore: '珊瑚圣所工匠以黑曜海礁与红白珊瑚枝缠绕雕琢的八角石柱座，顶托半开合的乳白波浪纹巨型砗磲双壳。紫蓝珍珠母贝衬底正中托起硕大暖碧夜明珠，微启上贝壳柔和反射珠光，无烟防潮，照亮海岛长屋夜色。',
  category: 'furnishing',
  domain: 'cultures',
  packId: 'pack_c4_culture_pelagic_coral_sanctuary_regatta',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  signals: Object.freeze(['light']),
  tags: Object.freeze([
    'culture_pelagic_regatta',
    'furnishing',
    'lighting',
    'giant_clam_lamp',
    'night_pearl',
    'phase5_hard_voxel',
  ]),
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'clam_upper_valve',
    mode: 'actuator',
    travel: 'rotate',
    axis: Object.freeze([1, 0, 0]),
    speed: 0.6,
  }),
]);

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'lighting',
  footprintMeters: Object.freeze({ width: 0.74, depth: 0.72, height: 1.24 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_pearl_lamp_front',
      role: 'light',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.68 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.88, z: 0.34 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
    Object.freeze({
      id: 'sock_clam_shutter',
      role: 'control',
      part: 'clam_upper_valve',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0.56, y: 0, z: 0.44 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0.24, y: 0.96, z: -0.06 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0.66, y: 0, z: 0.54 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'light_giant_clam_pearl',
      kind: 'light',
      socket: 'sock_pearl_lamp_front',
      at: Object.freeze([0, 0.90, 0.02]),
    }),
    Object.freeze({
      id: 'control_clam_shutter',
      kind: 'control',
      socket: 'sock_clam_shutter',
      node: 'clam_upper_valve',
      at: Object.freeze([0, 0.92, -0.15]),
    }),
  ]),
});

function buildPedestalGrid() {
  const g = new VoxelCraftGrid(NX, NY, NZ, { voxelSizeMeters: VS });
  const cx = 29.5;
  const cz = 27.5;

  // 1. Stepped octagonal obsidian reef base (y = 0..10, exact symmetry on x: 8..51, z: 6..49)
  for (let y = 0; y <= 10; y += 1) {
    let r = 21.6;
    if (y >= 4 && y <= 7) r = 17.6;
    else if (y >= 8) r = 14.6;
    for (let z = 6; z <= 49; z += 1) {
      for (let x = 8; x <= 51; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (!inOctagon(dx, dz, r)) continue;
        const edge = !inOctagon(dx, dz, r - 1.6);
        if (y <= 3) {
          pSet(g, x, y, z, edge && y === 3 ? OBSIDIAN_EDGE : OBSIDIAN, MAT_STONE);
        } else if (y <= 7) {
          const isTrim = y === 5 || y === 6;
          pSet(g, x, y, z, edge && isTrim ? CORAL_STONE : OBSIDIAN_EDGE, MAT_STONE);
        } else if (y === 9 && edge) {
          pSet(g, x, y, z, BRASS_AGED, MAT_METAL);
        } else {
          pSet(g, x, y, z, edge && y === 10 ? BRASS_BRIGHT : OBSIDIAN, y === 10 && edge ? MAT_METAL : MAT_STONE);
        }
      }
    }
  }
  // Cardinal inlaid sea-rune accents on plinth band (visible front/back/left/right at night)
  pBox(g, 28, 5, 45, 31, 6, 45, EMISSIVE_RUNE_HEX, MAT_RUNE);
  pBox(g, 28, 5, 10, 31, 6, 10, EMISSIVE_RUNE_HEX, MAT_RUNE);
  pBox(g, 12, 5, 26, 12, 6, 29, EMISSIVE_RUNE_HEX, MAT_RUNE);
  pBox(g, 47, 5, 26, 47, 6, 29, EMISSIVE_RUNE_HEX, MAT_RUNE);

  // 2. Carved fluted octagonal column shaft (y = 11..39)
  for (let y = 11; y <= 39; y += 1) {
    const isGirdle = y >= 24 && y <= 26;
    const r = isGirdle ? 11.8 : 10.4;
    for (let z = 14; z <= 41; z += 1) {
      for (let x = 16; x <= 43; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (!inOctagon(dx, dz, r)) continue;
        const edge = !inOctagon(dx, dz, r - 1.5);
        if (isGirdle) {
          pSet(g, x, y, z, y === 25 && edge ? BRASS_BRIGHT : BRASS_AGED, MAT_METAL);
        } else {
          const rib = Math.abs(Math.abs(dx) - Math.abs(dz)) < 1.5;
          if (edge && !rib && y >= 14 && y <= 36) {
            pSet(g, x, y, z, (y % 4 === 0) ? CORAL_SHADOW : CORAL_STONE, MAT_STONE);
          } else {
            pSet(g, x, y, z, edge ? OBSIDIAN_EDGE : OBSIDIAN, MAT_STONE);
          }
        }
      }
    }
  }

  // 3. Flared lotus-coral calyx capital cradling the clam (y = 40..47)
  for (let y = 40; y <= 47; y += 1) {
    const t = (y - 40) / 7.0;
    const r = 10.8 + t * 8.2;
    for (let z = 8; z <= 47; z += 1) {
      for (let x = 10; x <= 49; x += 1) {
        const dx = x - cx;
        const dz = z - cz;
        if (!inOctagon(dx, dz, r)) continue;
        const edge = !inOctagon(dx, dz, r - 1.8);
        if (y === 47 && edge) {
          pSet(g, x, y, z, BRASS_BRIGHT, MAT_METAL);
        } else if (y >= 44 && edge) {
          pSet(g, x, y, z, CORAL_STONE, MAT_STONE);
        } else {
          pSet(g, x, y, z, edge ? OBSIDIAN_EDGE : OBSIDIAN, MAT_STONE);
        }
      }
    }
  }

  // 4. Entwined solid-voxel red & ivory reef coral boughs spiraling up the column (y = 4..44)
  // Strictly 6-connected to plinth & column at every vertical step
  const drawCoralHelix = (phaseOffset, primaryCol, tipCol) => {
    for (let y = 4; y <= 43; y += 1) {
      const t = (y - 4) / 39.0;
      const angle = phaseOffset + t * Math.PI * 1.85;
      const rad = y <= 10 ? 15.2 - (y - 4) * 0.55 : (y >= 39 ? 11.2 + (y - 39) * 1.1 : 10.6);
      const bx = Math.round(cx + Math.cos(angle) * rad);
      const bz = Math.round(cz + Math.sin(angle) * rad);
      // Thick core stem anchored inward into the stone column
      const inX = Math.round(cx + Math.cos(angle) * (rad - 2.0));
      const inZ = Math.round(cz + Math.sin(angle) * (rad - 2.0));
      pBox(g, Math.min(bx, inX), y, Math.min(bz, inZ), Math.max(bx, inX), y + 1, Math.max(bz, inZ), primaryCol, MAT_STONE);
      pBox(g, bx - 1, y, bz - 1, bx + 1, y + 1, bz + 1, (y % 3 === 0) ? tipCol : primaryCol, MAT_STONE);

      // Periodic upward-forking coral twigs solidly rooted into the helix stem
      if (y % 8 === 2 && y >= 10 && y <= 36) {
        const outX = Math.round(cx + Math.cos(angle) * (rad + 2.6));
        const outZ = Math.round(cz + Math.sin(angle) * (rad + 2.6));
        pBox(g, Math.min(bx, outX), y, Math.min(bz, outZ), Math.max(bx, outX), y + 1, Math.max(bz, outZ), primaryCol, MAT_STONE);
        pBox(g, outX - 1, y + 1, outZ - 1, outX + 1, y + 4, outZ + 1, tipCol, MAT_STONE);
      }
    }
  };
  drawCoralHelix(0.4, CORAL_RED, CORAL_ORANGE);
  drawCoralHelix(0.4 + Math.PI, CORAL_STONE, SHELL_CREAM);

  // 5. Lower giant tridacna clam valve (y = 46..59, deeply fluted cream exterior + violet-blue nacre interior)
  const clamCx = cx;
  const clamCz = cz + 1.0;
  for (let y = 46; y <= 59; y += 1) {
    const t = (y - 46) / 13.0;
    const rx = 14.5 + t * 10.5;
    const rz = 12.5 + t * 9.0;
    for (let z = 6; z <= 51; z += 1) {
      for (let x = 4; x <= 55; x += 1) {
        const dx = (x - clamCx) / rx;
        const dz = (z - clamCz) / rz;
        const r = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const wave = 1.0 + 0.085 * Math.sin(ang * 9.0);
        // Solid bowl floor for y = 46..50, concave fluted shell walls for y = 51..59
        const lipWaveY = 56.5 + 2.2 * Math.sin(ang * 9.0);
        if (y > lipWaveY) continue;
        if (y <= 50 && r <= wave) {
          const isTopFloor = y === 50 && r < wave - 0.16;
          if (isTopFloor) {
            const band = Math.floor(r * 6) % 3;
            const col = band === 0 ? NACRE_VIOLET : (band === 1 ? NACRE_INDIGO : NACRE_TEAL);
            pSet(g, x, y, z, col, MAT_STONE);
          } else {
            pSet(g, x, y, z, (Math.sin(ang * 9.0) > 0) ? SHELL_CREAM : SHELL_RIDGE, MAT_STONE);
          }
        } else if (y > 50 && r <= wave && r >= wave - 0.23) {
          const isInner = r < wave - 0.10;
          if (isInner) {
            const col = ((x + y + z) % 4 === 0)
              ? NACRE_ROSE
              : (((x + y) % 3 === 0) ? NACRE_TEAL : (y < 54 ? NACRE_INDIGO : NACRE_VIOLET));
            pSet(g, x, y, z, col, MAT_STONE);
          } else {
            const ridge = Math.sin(ang * 9.0);
            const col = ridge > 0.35 ? SHELL_CREAM : (ridge > -0.35 ? SHELL_RIDGE : SHELL_SHADOW);
            pSet(g, x, y, z, col, MAT_STONE);
          }
        }
      }
    }
  }

  // Sculpted rear bronze-and-obsidian clam hinge knuckle (z = 9..15, y = 47..56)
  pBox(g, 24, 47, 9, 35, 55, 14, OBSIDIAN, MAT_STONE);
  pBox(g, 25, 51, 10, 34, 56, 15, BRASS_AGED, MAT_METAL);
  pBox(g, 27, 53, 12, 32, 56, 15, BRASS_BRIGHT, MAT_METAL);

  // 6. Carved brass & nacre 6-prong pearl cradle + Giant Luminous Night-Pearl Sphere (y = 50..67)
  const pCx = cx;
  const pCy = 59.5;
  const pCz = cz + 1.5;
  // Brass pearl-nest ring firmly anchored to lower shell floor (y = 50..54)
  for (let z = 20; z <= 38; z += 1) {
    for (let x = 21; x <= 38; x += 1) {
      const r = Math.hypot(x - pCx, z - pCz);
      if (r <= 7.8) {
        pBox(g, x, 50, z, x, 52, z, r > 5.8 ? BRASS_BRIGHT : NACRE_INDIGO, r > 5.8 ? MAT_METAL : MAT_STONE);
      }
    }
  }
  // Six vertical brass lotus prongs embracing lower hemisphere of the night-pearl
  for (let i = 0; i < 6; i += 1) {
    const a = (i * Math.PI) / 3.0 + 0.3;
    const px = Math.round(pCx + Math.cos(a) * 7.2);
    const pz = Math.round(pCz + Math.sin(a) * 7.2);
    pBox(g, px - 1, 52, pz - 1, px + 1, 57, pz + 1, BRASS_BRIGHT, MAT_METAL);
  }

  // Large central luminous Night-Pearl sphere (radius 7.2 voxels = 21.6 cm diameter!)
  // Dual-tone soft radiance: warm-white `emissive_glow` + sea-cyan `emissive_rune` aurora bands
  for (let y = 52; y <= 67; y += 1) {
    for (let z = 21; z <= 37; z += 1) {
      for (let x = 22; x <= 37; x += 1) {
        const d = Math.hypot(x - pCx, y - pCy, z - pCz);
        if (d <= 7.2) {
          const aurora = Math.abs((y - pCy) - 1.8 * Math.sin((x - pCx) * 0.45 + (z - pCz) * 0.35)) < 1.7;
          if (aurora) {
            pSet(g, x, y, z, EMISSIVE_RUNE_HEX, MAT_RUNE);
          } else {
            pSet(g, x, y, z, EMISSIVE_GLOW_HEX, MAT_GLOW);
          }
        }
      }
    }
  }

  // Four accent moon-pearls nestled along the inner mother-of-pearl bowl rim
  const subPearls = [
    [16, 51, 25], [43, 51, 25], [20, 51, 38], [39, 51, 38],
  ];
  for (const [sx, sy, sz] of subPearls) {
    pBox(g, sx - 1, sy, sz - 1, sx + 1, sy + 2, sz + 1, PEARL_WHITE, MAT_STONE);
    pSet(g, sx, sy + 2, sz, EMISSIVE_RUNE_HEX, MAT_RUNE);
  }

  return g;
}

function makeKineticChild(name, grid, worldPos, lodStep) {
  const meshed = grid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.85,
    heightGroundShade: 0.0,
    pivotOrigin: 'feet_bottom_center',
  });
  const buffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });
  return {
    isObject3D: true,
    isBone: true,
    type: 'Group',
    name,
    position: { x: worldPos.x, y: worldPos.y, z: worldPos.z },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers,
    stats: meshed.stats,
    children: [],
  };
}

function buildUpperClamValveChild(lodStep) {
  // Semi-open fluted upper giant tridacna shell reflector hood (48 x 29 x 26 voxels)
  // localMinY = 0 (hinge umbo at bottom gy = 0..4, gz = 3..9), arching upward & forward to gy = 27
  // Mounted at worldPos (wx(30)=0, wy(54)=0.81, wz(17)=-0.165) -> worldY 0.81..1.23m
  const g = new VoxelCraftGrid(48, 29, 26, { voxelSizeMeters: VS });
  const uCx = 23.5;

  // Hinge base block (strictly grounded at gy = 0..4)
  pBox(g, 19, 0, 2, 28, 4, 7, BRASS_AGED, MAT_METAL);
  pBox(g, 16, 2, 2, 31, 6, 8, SHELL_SHADOW, MAT_STONE);

  // Curved fluted fan shell rising at ~58 degrees as an iridescent reflector hood
  for (let y = 3; y <= 27; y += 1) {
    const t = (y - 3) / 24.0;
    // Fan widens from half-width 7 near hinge to 22.5 at scalloped crest
    const halfW = 7.0 + Math.sin(t * Math.PI * 0.68) * 15.8;
    // Slight concave arch curving forward (+Z) over the glowing night-pearl
    const baseZ = 5.0 + t * 14.5 - Math.sin(t * Math.PI) * 2.2;
    for (let x = 1; x <= 46; x += 1) {
      const dx = x - uCx;
      const nx = dx / Math.max(1, halfW);
      if (Math.abs(nx) > 1.0) continue;
      // Radial angle from hinge for 7 bold flutes
      const ang = Math.atan2(dx, Math.max(2.0, y + 2.0));
      const flute = Math.sin(ang * 13.0);
      // Scalloped upper edge
      const crestLimit = 25.5 + 1.6 * flute - nx * nx * 5.2;
      if (y > crestLimit) continue;

      // Bowl curvature bends outer wings forward (+Z)
      const bowlZ = baseZ + (nx * nx) * 4.2 + flute * 1.1;
      const z0 = Math.max(1, Math.round(bowlZ - 1.5));
      const z1 = Math.min(24, Math.round(bowlZ + 1.5));
      for (let z = z0; z <= z1; z += 1) {
        const isFrontInner = z >= z1 - 1;
        if (isFrontInner) {
          // Luminous violet-blue-teal mother-of-pearl reflector face
          const band = Math.floor((t * 8 + Math.abs(nx) * 3)) % 4;
          const col = band === 0
            ? NACRE_VIOLET
            : (band === 1 ? NACRE_TEAL : (band === 2 ? NACRE_INDIGO : NACRE_ROSE));
          pSet(g, x, y, z, col, MAT_STONE);
        } else {
          // Sculpted fluted cream-white exterior ribs
          const col = flute > 0.35 ? SHELL_CREAM : (flute > -0.35 ? SHELL_RIDGE : SHELL_SHADOW);
          pSet(g, x, y, z, col, MAT_STONE);
        }
      }
      // Subtle turquoise rune accent along central exterior rib for rear-view night beauty
      if (Math.abs(dx) <= 1.2 && y >= 10 && y <= 20 && y % 2 === 0) {
        pSet(g, x, y, Math.max(1, z0 - 1), EMISSIVE_RUNE_HEX, MAT_RUNE);
      }
    }
  }

  return makeKineticChild(
    'clam_upper_valve',
    g,
    { x: wx(30), y: wy(54), z: wz(17) },
    lodStep
  );
}


function countMeshEvidence(node) {
  let vertexCount = 0;
  let drawCalls = 0;
  const seen = new Set();
  function walk(n) {
    if (!n || typeof n !== 'object' || seen.has(n)) return;
    seen.add(n);
    if (n.stats && Number.isFinite(n.stats.vertexCount) && Number.isFinite(n.stats.drawCalls)) {
      vertexCount += n.stats.vertexCount;
      drawCalls += n.stats.drawCalls;
    } else if (Array.isArray(n.buffers)) {
      for (const b of n.buffers) {
        if (!b || typeof b !== 'object') continue;
        const vc = typeof b.vertexCount === 'number' && b.vertexCount > 0
          ? b.vertexCount
          : (b.positions?.length ? Math.floor(b.positions.length / 3)
            : (b.position?.length ? Math.floor(b.position.length / 3)
              : (b.geometry?.attributes?.position?.count || 0)));
        if (vc > 0) {
          vertexCount += vc;
          drawCalls += 1;
        }
      }
    }
    const pos = n.geometry?.attributes?.position;
    if (pos) {
      const cnt = typeof pos.count === 'number' && pos.count > 0
        ? pos.count
        : (pos.array?.length ? Math.floor(pos.array.length / (pos.itemSize || 3)) : 0);
      if (cnt > 0) {
        vertexCount += cnt;
        drawCalls += 1;
      }
    }
    if (Array.isArray(n.children)) {
      for (const c of n.children) walk(c);
    }
  }
  walk(node);
  return { vertexCount, drawCalls };
}

export function build(id = entryId, ctx = {}) {
  const lod = Number(ctx?.lodLevel ?? ctx?.lod ?? 0);
  const lodStep = lod >= 1 ? 2 : 1;

  const g = buildPedestalGrid();
  ctx?.inspectGrid?.(g, 'root');

  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 0.92,
    heightGroundShade: 0.06,
    pivotOrigin: 'feet_bottom_center',
  });

  const rootBuffers = meshed.buffers.map((b) => {
    const mk = b.materialKey || b.name || MAT_STONE;
    return { ...b, name: mk, materialKey: mk };
  });

  const children = [
    buildUpperClamValveChild(lodStep),
  ];

  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${id}_p5_root`,
    assetId: id,
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    buffers: rootBuffers,
    stats: meshed.stats,
    children,
  };

  return {
    id,
    entryId: id,
    lod,
    groundOffsetY: 0,
    bounds: meshed.bounds,
    craftTier: 'v3_mastercraft',
    stats: { voxelSizeMeters: VS * lodStep, ...countMeshEvidence(object3D) },
    spec,
    furnishingMeta,
    atomicSpec,
    kineticParts,
    object3D,
    dispose() {},
  };
}

export default {
  entryId,
  spec,
  furnishingMeta,
  atomicSpec,
  kineticParts,
  build,
};
