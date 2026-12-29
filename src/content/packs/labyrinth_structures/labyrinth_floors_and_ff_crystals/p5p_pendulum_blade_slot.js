/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p5p_pendulum_blade_slot.js
 * Phase 5 Wave P5A02 - c6_lab_pendulum_blade_slot (钟摆断刃槽架 / Pendulum Blade Slot)
 *
 * Pure hard-surface micro-voxel trap mechanism (VS = 0.025m, ~3.05m x 3.55m x 1.75m, groundOffsetY === 0):
 * - Heavy ashlar & basalt floor plinth with real recessed iron-lined blade slot carved via g.clear(),
 *   flanked by honed steel guide rails and emissive_rune warning strips.
 * - Buttressed stone-and-iron arch piers with diagonal iron brackets, side disarm clutch box,
 *   overhead iron gantry beam, and exposed meshing brass escapement gears (metallic_forged).
 * - Suspended double-edged crescent forged-steel pendulum scythe blade with kineticParts oscillate metadata.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_lab_pendulum_blade_slot';
export const entryId = id;

const VS = 0.025; // 0.025m per voxel
const SIZE_M = Object.freeze([3.05, 3.55, 1.75]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'pendulum_blade_arm',
    mode: 'oscillate',
    axis: Object.freeze([0, 0, 1]),
    amplitude: 0.58,
    speed: 1.4,
    pivot: Object.freeze([0, 3.15, 0]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'trap_mechanism',
  functionalSlotType: 'labyrinth_pendulum_trap',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'disarm_side',
      role: 'disarm_trap',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.95, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 1.52, y: 1.15, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 2.15, y: 0, z: 0 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'trap_clutch',
      kind: 'control',
      socket: 'disarm_side',
      at: Object.freeze([1.52, 1.15, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

const MAT_STONE = 'stone';
const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';

// 20-shade basalt, ashlar, wrought iron, honed steel, clockwork brass & warning rune palette
const PAL = Object.freeze({
  // Masonry plinth & piers
  basaltDeep: 0x20242e,
  basaltDark: 0x2e3340,
  stoneDark: 0x3f4657,
  stoneMid: 0x565f73,
  stoneLight: 0x707b91,
  stoneEdge: 0x8994ab,

  // Forged iron frame & pendulum shaft
  ironShadow: 0x1a1e26,
  ironDark: 0x262c38,
  ironMid: 0x3b4354,

  // Honed scythe steel & rails
  steelDark: 0x5c6678,
  steelMid: 0x8592a6,
  steelLight: 0xb6c3d6,
  steelEdge: 0xe6eef7,

  // Clockwork brass gears & axle hardware
  bronzeDeep: 0x6e4f1e,
  brassMid: 0xa67b2e,
  brassMain: 0xc9983e,
  brassHi: 0xf0c95e,

  // Hazard warning rune conduits
  runeRed: 0xdc2626,
  runeOrange: 0xf97316,
  runeCore: 0xfde047,
});

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const W = 128;
  const H = 146;
  const D = 80;
  const cx = 64;
  const cz = 40;

  const g = grid(W, H, D, VS);
  g.materialKeys = [MAT_STONE];
  g._matIndexByKey = new Map([[MAT_STONE, 1]]);

  const put = (x, y, z, color, mat = MAT_STONE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, mat);
  };

  const clearAt = (x, y, z) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.clear(ix, iy, iz);
  };

  const fillBox = (x0, y0, z0, x1, y1, z1, colFn, mat = MAT_STONE) => {
    const ax = Math.max(0, Math.round(x0));
    const bx = Math.min(W - 1, Math.round(x1));
    const ay = Math.max(0, Math.round(y0));
    const by = Math.min(H - 1, Math.round(y1));
    const az = Math.max(0, Math.round(z0));
    const bz = Math.min(D - 1, Math.round(z1));
    for (let y = ay; y <= by; y += 1) {
      for (let z = az; z <= bz; z += 1) {
        for (let x = ax; x <= bx; x += 1) {
          const c = typeof colFn === 'function' ? colFn(x, y, z) : colFn;
          g.set(x, y, z, c, mat);
        }
      }
    }
  };

  const stampTube = (pts, radFn, colFn, mat = MAT_METAL) => {
    for (let i = 0; i < pts.length - 1; i += 1) {
      const a = pts[i];
      const b = pts[i + 1];
      const dist = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
      const steps = Math.max(1, Math.ceil(dist * 2.2));
      for (let s = 0; s <= steps; s += 1) {
        const t = s / steps;
        const px = a[0] + (b[0] - a[0]) * t;
        const py = a[1] + (b[1] - a[1]) * t;
        const pz = a[2] + (b[2] - a[2]) * t;
        const r = typeof radFn === 'function' ? radFn(i, t) : radFn;
        const ri = Math.ceil(r);
        for (let dx = -ri; dx <= ri; dx += 1) {
          for (let dy = -ri; dy <= ri; dy += 1) {
            for (let dz = -ri; dz <= ri; dz += 1) {
              if (dx * dx + dy * dy + dz * dz > r * r + 0.15) continue;
              const vx = Math.round(px + dx);
              const vy = Math.round(py + dy);
              const vz = Math.round(pz + dz);
              const c = typeof colFn === 'function' ? colFn(vx, vy, vz, i, t) : colFn;
              put(vx, vy, vz, c, mat);
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. HEAVY ASHLAR FLOOR PLINTH & RECESSED TWIN-RAIL BLADE SLOT (y = 0..20)
  // =========================================================================
  // Lower basalt curb (y = 0..6)
  fillBox(4, 0, 6, 123, 6, 73, (x, y, z) => {
    if (y === 0) return PAL.basaltDeep;
    const joint = ((x % 12 === 0) || (z % 10 === 0));
    if (joint) return PAL.basaltDeep;
    return (x + y + z) % 3 === 0 ? PAL.stoneDark : PAL.basaltDark;
  }, MAT_STONE);

  // Upper cut-ashlar floor deck (y = 7..20)
  fillBox(7, 7, 10, 120, 20, 69, (x, y, z) => {
    const isTop = y === 20;
    const course = Math.floor(y / 4);
    const stagger = (course & 1) ? 6 : 0;
    const mortar = ((x + stagger) % 12 === 0) || (z % 12 === 0) || (y % 4 === 0 && !isTop);
    if (mortar) return PAL.basaltDark;
    if (isTop) {
      if (x === 7 || x === 120 || z === 10 || z === 69) return PAL.stoneEdge;
      return ((Math.floor(x / 8) + Math.floor(z / 8)) & 1) ? PAL.stoneLight : PAL.stoneMid;
    }
    return ((x + z) & 3) === 0 ? PAL.stoneLight : PAL.stoneMid;
  }, MAT_STONE);

  // Carve real deep central blade slot using g.clear() (x = 24..103, y = 9..20, z = cz-5..cz+5)
  for (let y = 9; y <= 20; y += 1) {
    for (let z = cz - 5; z <= cz + 5; z += 1) {
      for (let x = 24; x <= 103; x += 1) {
        clearAt(x, y, z);
      }
    }
  }

  // Iron-lined slot floor & inner side walls (y = 7..19)
  fillBox(24, 7, cz - 5, 103, 8, cz + 5, (x) => (x % 6 === 0 ? PAL.ironMid : PAL.ironShadow), MAT_METAL);
  for (const sz of [-1, 1]) {
    // Inner iron wall lining the recessed trench
    fillBox(23, 9, cz + sz * 6, 104, 19, cz + sz * 6, (_x, y) => (y % 4 === 0 ? PAL.ironMid : PAL.ironDark), MAT_METAL);
    // Gleaming honed steel guide rails with scrape marks along slot rim (y = 20..21)
    fillBox(24, 20, cz + sz * 6, 103, 21, cz + sz * 7, (x, y) => {
      if (y === 21 && x % 8 < 5) return PAL.steelEdge;
      return x % 4 === 0 ? PAL.steelLight : PAL.steelMid;
    }, MAT_METAL);
    // Warning emissive rune strip recessed beside each rail marking blade swing limits (y = 20)
    for (let x = 28; x <= 99; x += 1) {
      if (x % 6 < 4) {
        const col = (x % 6 === 1 || x % 6 === 2) ? PAL.runeOrange : PAL.runeRed;
        put(x, 20, cz + sz * 9, col, MAT_RUNE);
      } else {
        put(x, 20, cz + sz * 9, PAL.ironDark, MAT_METAL);
      }
    }
  }

  // Iron bumper end-stops at both ends of the blade slot (x = 22..23 and 104..105)
  for (const ex of [22, 104]) {
    fillBox(ex, 9, cz - 7, ex + 1, 21, cz + 7, PAL.brassMid, MAT_METAL);
  }

  // =========================================================================
  // 2. BUTTRESSED STONE-AND-IRON ARCH PIERS & OVERHEAD GANTRY (y = 21..142)
  // =========================================================================
  for (const side of [-1, 1]) {
    const x0 = side < 0 ? 10 : 103;
    const x1 = side < 0 ? 24 : 117;

    // Stepped stone pier plinth skirt (y = 21..30)
    fillBox(x0 - 2, 21, 22, x1 + 2, 30, 57, (x, y, z) => {
      if (y === 30) return PAL.stoneEdge;
      return (x + z) % 5 === 0 ? PAL.stoneDark : PAL.stoneMid;
    }, MAT_STONE);

    // Main stone pier shaft (y = 31..119)
    fillBox(x0, 31, 25, x1, 119, 54, (x, y, z) => {
      const course = Math.floor(y / 6);
      const stag = (course & 1) ? 4 : 0;
      if (y % 6 === 0 || (x + stag) % 8 === 0 || (z + stag) % 8 === 0) return PAL.stoneDark;
      return ((x + z) & 2) ? PAL.stoneLight : PAL.stoneMid;
    }, MAT_STONE);

    // 4 heavy riveted wrought-iron reinforcement collar bands around each pier
    for (const by of [36, 62, 88, 112]) {
      fillBox(x0 - 1, by, 24, x1 + 1, by + 4, 55, (x, y, z) => {
        const isRivet = (y === by + 2) && ((x % 4 === 0) || (z % 4 === 0));
        if (isRivet) return PAL.brassMain;
        return y === by || y === by + 4 ? PAL.ironMid : PAL.ironDark;
      }, MAT_METAL);
    }

    // Diagonal curved iron arch bracket supporting the overhead gantry beam
    const innerX = side < 0 ? x1 : x0;
    const dir = -side;
    for (const bz of [28, 51]) {
      stampTube(
        [
          [innerX, 90, bz],
          [innerX + dir * 7, 103, bz],
          [innerX + dir * 16, 113, bz],
          [innerX + dir * 24, 119, bz],
        ],
        2.1,
        (_x, y) => (y % 4 === 0 ? PAL.brassMid : PAL.ironDark),
        MAT_METAL
      );
    }
  }

  // Side disarm clutch & lever housing on right pier (+X face, x = 118..123, y = 40..54)
  fillBox(118, 40, cz - 5, 121, 54, cz + 5, (_x, y) => (y === 40 || y === 54 ? PAL.brassMain : PAL.ironDark), MAT_METAL);
  fillBox(122, 45, cz - 2, 122, 49, cz + 2, (_x, y) => (y === 47 ? PAL.runeCore : PAL.runeOrange), MAT_RUNE);
  stampTube([[121, 47, cz + 3], [125, 53, cz + 4]], 1.1, PAL.brassHi, MAT_METAL);

  // Overhead heavy wrought-iron gantry beam & stone cornice cap (y = 118..142)
  fillBox(8, 118, 22, 119, 134, 57, (x, y, z) => {
    const isTrim = y === 118 || y === 134 || z === 22 || z === 57;
    if (isTrim && (x % 6 === 0)) return PAL.brassMain;
    if (y === 126 && (z === 22 || z === 57)) return PAL.ironMid;
    return ((x + y) & 3) === 0 ? PAL.ironMid : PAL.ironDark;
  }, MAT_METAL);

  // Recessed central slot inside the bottom of the gantry beam for the pendulum hinge
  for (let y = 118; y <= 122; y += 1) {
    for (let z = cz - 4; z <= cz + 4; z += 1) {
      for (let x = cx - 10; x <= cx + 10; x += 1) {
        clearAt(x, y, z);
      }
    }
  }

  // Stepped stone coping cornice atop the gantry (y = 135..142)
  fillBox(11, 135, 24, 116, 138, 55, (x) => (x % 8 === 0 ? PAL.stoneDark : PAL.stoneMid), MAT_STONE);
  fillBox(16, 139, 27, 111, 142, 52, (x) => (x % 6 === 0 ? PAL.stoneEdge : PAL.stoneLight), MAT_STONE);

  // =========================================================================
  // 3. EXPOSED BRASS ESCAPEMENT GEARBOX (FRONT +Z & BACK -Z FACES, y = 112..140)
  // =========================================================================
  const axleY = 126;
  // Main bronze pendulum axle passing through the entire gantry (z = 17..62)
  for (let z = 17; z <= 62; z += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dy = -3; dy <= 3; dy += 1) {
        if (dx * dx + dy * dy > 10) continue;
        put(cx + dx, axleY + dy, z, (dx === 0 || dy === 0) ? PAL.brassHi : PAL.brassMain, MAT_METAL);
      }
    }
  }

  // Helper: stamp a spoked toothed brass gear wheel on a Z-plane
  const stampGear = (gx, gy, z0, z1, rOut, rIn, teeth) => {
    const rLim = Math.ceil(rOut + 2.5);
    for (let dx = -rLim; dx <= rLim; dx += 1) {
      for (let dy = -rLim; dy <= rLim; dy += 1) {
        const dist = Math.hypot(dx, dy);
        const ang = Math.atan2(dy, dx);
        const toothWave = Math.cos(ang * teeth);
        const effR = toothWave > 0.25 ? rOut + 2.0 : rOut;
        if (dist > effR) continue;

        const inRim = dist >= rIn;
        const inHub = dist <= 4.2;
        const onSpoke = Math.abs(Math.sin(ang * 4)) < 0.24 && dist < rIn;
        if (!inRim && !inHub && !onSpoke) continue;

        let col = PAL.brassMain;
        if (dist > rOut + 0.4) col = PAL.brassHi;
        else if (inHub) col = PAL.bronzeDeep;
        else if (onSpoke) col = PAL.brassMid;

        for (let z = z0; z <= z1; z += 1) {
          put(gx + dx, gy + dy, z, col, MAT_METAL);
        }
      }
    }
  };

  for (const [z0, z1, zFace] of [[58, 61, 62], [18, 21, 17]]) {
    // Central main escapement gear (R = 13, 16 teeth)
    stampGear(cx, axleY, z0, z1, 12.5, 9.2, 16);
    // Flanking meshing pinion gears on left & right
    stampGear(cx - 21, axleY, z0, z1 - 1, 6.2, 3.8, 10);
    stampGear(cx + 21, axleY, z0, z1 - 1, 6.2, 3.8, 10);

    // Emissive hazard warning core set in the central axle boss
    for (let dx = -2; dx <= 2; dx += 1) {
      for (let dy = -2; dy <= 2; dy += 1) {
        const d2 = dx * dx + dy * dy;
        if (d2 > 5) continue;
        const col = d2 <= 1 ? PAL.runeCore : (d2 <= 2 ? PAL.runeOrange : PAL.runeRed);
        put(cx + dx, axleY + dy, zFace, col, MAT_RUNE);
      }
    }
  }

  // =========================================================================
  // 4. SUSPENDED DOUBLE-EDGED CRESCENT PENDULUM SCYTHE BLADE (y = 26..126)
  // =========================================================================
  // Slight dynamic swing angle (~8.5 deg toward +X) for dramatic silhouette
  const swingRad = 0.145;
  const sinS = Math.sin(swingRad);
  const cosS = Math.cos(swingRad);

  // Transform blade-local (lx, ly) where (0, 0) is axle (cx, axleY) and ly goes downward
  const toWorldBlade = (lx, ly) => [
    cx + lx * cosS + ly * sinS,
    axleY - ly * cosS + lx * sinS,
  ];

  // Heavy iron pendulum arm shaft + twin diagonal tension struts
  const [armBotX, armBotY] = toWorldBlade(0, 82);
  stampTube([[cx, axleY, cz], [armBotX, armBotY, cz]], 2.4, (_x, y) => (y % 8 === 0 ? PAL.brassMain : PAL.ironDark), MAT_METAL);

  for (const s of [-1, 1]) {
    const [topX, topY] = toWorldBlade(s * 3, 28);
    const [midX, midY] = toWorldBlade(s * 14, 76);
    stampTube([[topX, topY, cz], [midX, midY, cz]], 1.25, PAL.ironMid, MAT_METAL);
  }

  // Forged bronze & iron blade clamp collar at base of pendulum arm (ly = 72..84)
  for (let ly = 72; ly <= 84; ly += 1) {
    for (let lx = -8; lx <= 8; lx += 1) {
      const [wx, wy] = toWorldBlade(lx, ly);
      const isTrim = ly === 72 || ly === 84 || Math.abs(lx) === 8;
      for (let dz = -3; dz <= 3; dz += 1) {
        if (Math.abs(dz) === 3 && Math.abs(lx) > 5) continue;
        put(wx, wy, cz + dz, isTrim ? PAL.brassMain : PAL.ironDark, MAT_METAL);
      }
    }
  }

  // Massive double-edged crescent guillotine scythe blade (lx = -38..+38)
  for (let lx = -38; lx <= 38; lx += 1) {
    const u = lx / 38; // -1..+1
    // Lower sweeping convex cutting edge (lyBottom) & upper concave spine (lyTop)
    const lyBottom = 97.5 - u * u * 16.5;
    const bladeDepth = Math.max(2.5, 18.0 * (1 - Math.pow(Math.abs(u), 1.45) * 0.72));
    const lyTop = lyBottom - bladeDepth;

    for (let ly = Math.floor(lyTop); ly <= Math.ceil(lyBottom); ly += 1) {
      const fromEdge = lyBottom - ly; // 0 at lower razor cutting edge
      const fromSpine = ly - lyTop;   // 0 at upper spine
      const [wx, wy] = toWorldBlade(lx, ly);

      // Cross-section thickness: razor 1-voxel edge -> 3-voxel bevel -> 5-voxel spine
      let halfZ;
      if (fromEdge <= 1.6) halfZ = 0;
      else if (fromEdge <= 4.5) halfZ = 1;
      else halfZ = 2;

      // Recessed blood-groove fuller along mid-blade
      const inFuller = fromEdge >= 6.0 && fromEdge <= 9.0 && Math.abs(u) < 0.72;
      if (inFuller && halfZ === 2) halfZ = 1;

      for (let dz = -halfZ; dz <= halfZ; dz += 1) {
        let col = PAL.steelDark;
        if (fromEdge <= 1.6) {
          col = PAL.steelEdge;
        } else if (fromEdge <= 3.5) {
          col = PAL.steelLight;
        } else if (fromEdge <= 5.5) {
          col = PAL.steelMid;
        } else if (inFuller) {
          col = (Math.abs(lx) % 7 === 0 && Math.abs(dz) === halfZ) ? PAL.runeRed : PAL.ironShadow;
        } else if (fromSpine <= 2.2) {
          col = Math.abs(lx) % 6 === 0 ? PAL.brassMid : PAL.ironDark;
        } else {
          col = PAL.steelDark;
        }
        const mat = (inFuller && Math.abs(lx) % 7 === 0 && Math.abs(dz) === halfZ) ? MAT_RUNE : MAT_METAL;
        put(wx, wy, cz + dz, col, mat);
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  if (typeof ctx.inspectGrid === 'function') {
    ctx.inspectGrid(g);
  }

  const handle = finish(targetId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
  const bladeG = grid(6, 6, 4, VS);
  bladeG.materialKeys = [MAT_METAL];
  bladeG._matIndexByKey = new Map([[MAT_METAL, 1]]);
  bladeG.box(2, 0, 1, 3, 5, 2, PAL.brassMain, MAT_METAL);
  attachKineticNode(handle, 'pendulum_blade_arm', bladeG, [0, 3.15, 0], finishOpts?.lodStep || 1, MAT_METAL);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});

function attachKineticNode(handle, name, subGrid, pos, lodStep = 1, fallbackMat = 'brass') {
  const m = subGrid.meshWithBakedAO({
    lodStep,
    aoStrength: 0.72,
    heightGroundShade: 0,
    pivotOrigin: 'center',
  });
  const buffers = m.buffers.map((b) => ({
    ...b,
    name: b.materialKey || b.name || fallbackMat,
    materialKey: b.materialKey || fallbackMat,
  }));
  const child = {
    isObject3D: true,
    type: 'Group',
    name,
    position: { x: pos[0], y: pos[1], z: pos[2] },
    pivot: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (handle?.object3D && Array.isArray(handle.object3D.children)) {
    handle.object3D.children.push(child);
  }
  let cv = 0;
  let cd = 0;
  for (const buf of buffers) {
    const p = buf?.positions;
    if (p && p.length > 0) { cv += Math.floor(p.length / 3); cd += 1; }
  }
  if (handle?.stats && Number.isFinite(handle.stats.vertexCount) && Number.isFinite(handle.stats.drawCalls)) {
    handle.stats = { ...handle.stats, vertexCount: handle.stats.vertexCount + cv, drawCalls: handle.stats.drawCalls + cd };
  }
  return handle;
}
