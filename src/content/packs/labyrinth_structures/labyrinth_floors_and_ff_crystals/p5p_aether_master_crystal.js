/**
 * @file src/content/packs/labyrinth_structures/labyrinth_floors_and_ff_crystals/p5p_aether_master_crystal.js
 * Phase 5 Wave P5A01 - c6_lab_aether_master_crystal (以太主晶簇 / Aether Master Crystal)
 *
 * Pure hard-surface micro-voxel mastercraft (VS = 0.025m, ~2.20m x 3.70m x 2.20m, groundOffsetY === 0):
 * - Stepped octagonal obsidian & dark-granite rune plinth with 8 radiating emissive aether conduit channels.
 * - Four sweeping forged-bronze containment claw arms rising from diagonal buttresses to clamp the crystal core.
 * - Central towering hexagonal faceted Mother-Crystal (translucent_crystal + internal emissive_rune core veins)
 *   flanked by 6 tilted asymmetric satellite sub-crystals.
 * - Upper double-tilted micro-voxel astrolabe star-ring frame (metallic_forged + emissive_rune nodes)
 *   with kineticParts slow Y-axis rotation metadata.
 */

import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_lab_aether_master_crystal';
export const entryId = id;

const VS = 0.025; // 0.025m per voxel
const SIZE_M = Object.freeze([2.2, 3.7, 2.2]);

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'aether_astrolabe_ring',
    mode: 'rotate',
    axis: Object.freeze([0, 1, 0]),
    speed: 0.35,
    pivot: Object.freeze([0, 2.7, 0]),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'aether_crystal',
  functionalSlotType: 'labyrinth_conduit_core',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'attune_front',
      role: 'attune_conduit',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.55 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 1.1, z: 0.92 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.75 }) }),
    }),
  ]),
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'conduit_control',
      kind: 'control',
      socket: 'attune_front',
      at: Object.freeze([0, 1.1, 0.92]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

// Material channels
const MAT_STONE = 'stone';
const MAT_METAL = 'brass';
const MAT_RUNE = 'emissive_rune';
const MAT_CRYSTAL = 'glass';

// 21-shade obsidian, granite, forged bronze, and cerulean aether crystal palette (flat hex ints)
const PAL = Object.freeze({
  // Obsidian & dark granite plinth
  obsVoid: 0x161926,
  obsDark: 0x222638,
  obsMid: 0x2e344d,
  graniteMid: 0x3b425e,
  graniteLight: 0x525c7d,
  graniteTrim: 0x6c7799,

  // Forged bronze claws & astrolabe star-rings
  bronzeShadow: 0x523b1a,
  bronzeDark: 0x6e5126,
  bronzeMid: 0x997131,
  brassMain: 0xc2923e,
  brassHi: 0xe3b652,
  giltBright: 0xf5d47a,

  // Hexagonal aether crystal facets
  cAbyss: 0x083352,
  cDeep: 0x0c4a6e,
  cMid: 0x0369a1,
  cCerulean: 0x0284c7,
  cSky: 0x38bdf8,
  cBright: 0x7dd3fc,
  cIce: 0xbae6fd,
  cTip: 0xe0f2fe,
  cWhite: 0xf4fbff,
});

function inOctagon(dx, dz, r) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return ax <= r && az <= r && (ax + az) <= r * 1.4142;
}

function hexDist(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, ax * 0.5 + az * 0.8660254);
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const W = 96;
  const H = 152;
  const D = 96;
  const cx = 48;
  const cz = 48;

  const g = grid(W, H, D, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const put = (x, y, z, color, mat = MAT_STONE) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, mat);
  };

  const stampTube = (pts, radFn, colFn, matFn = MAT_METAL) => {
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
              if (dx * dx + dy * dy + dz * dz > r * r + 0.12) continue;
              const vx = Math.round(px + dx);
              const vy = Math.round(py + dy);
              const vz = Math.round(pz + dz);
              const col = typeof colFn === 'function' ? colFn(vx, vy, vz, i, t) : colFn;
              const mat = typeof matFn === 'function' ? matFn(vx, vy, vz, i, t) : matFn;
              put(vx, vy, vz, col, mat);
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. STEPPED OCTAGONAL OBSIDIAN & GRANITE RUNE PLINTH (y = 0..24)
  // =========================================================================
  const tiers = [
    { y0: 0, y1: 5, r: 35, body: PAL.obsDark, rim: PAL.graniteMid, brassY: 5 },
    { y0: 6, y1: 11, r: 30, body: PAL.obsMid, rim: PAL.graniteLight, brassY: 11 },
    { y0: 12, y1: 17, r: 25, body: PAL.obsDark, rim: PAL.graniteMid, brassY: 17 },
    { y0: 18, y1: 23, r: 20, body: PAL.graniteMid, rim: PAL.graniteTrim, brassY: 23 },
  ];

  for (const tier of tiers) {
    const rLim = Math.ceil(tier.r);
    for (let y = tier.y0; y <= tier.y1; y += 1) {
      for (let dx = -rLim; dx <= rLim; dx += 1) {
        for (let dz = -rLim; dz <= rLim; dz += 1) {
          if (!inOctagon(dx, dz, tier.r)) continue;
          const onOuter = !inOctagon(dx, dz, tier.r - 1.6);
          const onBrassLip = y === tier.brassY && onOuter;

          // 8 radiating rune conduit grooves on the top face of each tier
          const onCardinal = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
          const onDiag = Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          const onRuneChannel = y === tier.y1 && (onCardinal || onDiag) && inOctagon(dx, dz, tier.r - 2.2) && (Math.abs(dx) > 6 || Math.abs(dz) > 6);

          if (onRuneChannel) {
            const bright = (Math.abs(dx) + Math.abs(dz)) % 4 === 0;
            put(cx + dx, y, cz + dz, bright ? PAL.cBright : PAL.cSky, MAT_RUNE);
          } else if (onBrassLip) {
            const stud = ((dx + dz) & 3) === 0;
            put(cx + dx, y, cz + dz, stud ? PAL.giltBright : PAL.brassMain, MAT_METAL);
          } else if (onOuter) {
            const ashlar = ((Math.floor((dx + dz) / 4) + y) & 1) === 0;
            put(cx + dx, y, cz + dz, ashlar ? tier.rim : tier.body, MAT_STONE);
          } else {
            const mottle = Math.abs(dx * 5 + y * 3 + dz * 7) % 5;
            const col = mottle === 0 ? PAL.obsVoid : (mottle === 4 ? PAL.graniteMid : tier.body);
            put(cx + dx, y, cz + dz, col, MAT_STONE);
          }
        }
      }
    }
  }

  // 4 cardinal obsidian rune-bollard anchor piers around the plinth skirt (y = 0..15)
  for (const [sx, sz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    const px = cx + sx * 33;
    const pz = cz + sz * 33;
    for (let y = 0; y <= 15; y += 1) {
      const half = y <= 3 ? 4 : (y <= 12 ? 3 : 2);
      for (let dx = -half; dx <= half; dx += 1) {
        for (let dz = -half; dz <= half; dz += 1) {
          if (Math.abs(dx) === half && Math.abs(dz) === half) continue;
          const isCap = y === 13 || y === 15;
          const isSigil = y >= 7 && y <= 10 && ((sx !== 0 && dx === sx * half && dz === 0) || (sz !== 0 && dz === sz * half && dx === 0));
          if (isSigil) {
            put(px + dx, y, pz + dz, y === 8 || y === 9 ? PAL.cTip : PAL.cSky, MAT_RUNE);
          } else if (isCap) {
            put(px + dx, y, pz + dz, y === 15 ? PAL.giltBright : PAL.brassMain, MAT_METAL);
          } else {
            put(px + dx, y, pz + dz, (dx + y + dz) % 3 === 0 ? PAL.graniteMid : PAL.obsDark, MAT_STONE);
          }
        }
      }
    }
  }

  // =========================================================================
  // 2. CENTRAL HEXAGONAL FACETED MOTHER-CRYSTAL (y = 18..146)
  // =========================================================================
  const crystalY0 = 18;
  const crystalY1 = 146;
  for (let y = crystalY0; y <= crystalY1; y += 1) {
    const t = (y - crystalY0) / (crystalY1 - crystalY0); // 0 -> 1
    let rad;
    if (t < 0.25) {
      rad = 9.5 + (t / 0.25) * 3.0; // swells from cradle to 12.5
    } else if (t < 0.72) {
      rad = 12.5 - ((t - 0.25) / 0.47) * 2.2; // subtle taper along shaft
    } else {
      // Faceted hexagonal pyramid spire tip
      const tt = (t - 0.72) / 0.28;
      rad = Math.max(0.6, 10.3 * (1 - Math.pow(tt, 1.08)));
    }

    const rLim = Math.ceil(rad);
    for (let dx = -rLim; dx <= rLim; dx += 1) {
      for (let dz = -rLim; dz <= rLim; dz += 1) {
        const hd = hexDist(dx, dz);
        if (hd > rad) continue;

        const normR = hd / Math.max(0.5, rad);
        // Spiral aether rune vein winding up the outer crystal surface
        const ang = Math.atan2(dz, dx);
        const spiralPhase = ((y * 0.22 + ang * 1.9) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const onVein = normR > 0.76 && (spiralPhase < 0.32 || Math.abs(spiralPhase - Math.PI) < 0.32) && t > 0.08 && t < 0.90;
        const inCore = normR < 0.40 && t > 0.06 && t < 0.95;
        const onApex = t > 0.88;

        if (inCore || onVein || onApex) {
          const col = (onApex || normR < 0.22) ? PAL.cWhite : (t > 0.55 ? PAL.cBright : PAL.cSky);
          put(cx + dx, y, cz + dz, col, MAT_RUNE);
          continue;
        }

        // Faceted directional shading across the 6 prism faces
        const onFacetRidge = normR > 0.84 && (Math.abs(Math.abs(dx) - Math.abs(dz) * 0.577) < 1.1 || Math.abs(dz) < 1.1);
        let col = PAL.cCerulean;
        if (onFacetRidge) {
          col = t > 0.45 ? PAL.cIce : PAL.cBright;
        } else if (t < 0.16) {
          col = dx < 0 ? PAL.cDeep : PAL.cAbyss;
        } else if (t < 0.45) {
          col = dx < 0 ? PAL.cCerulean : PAL.cMid;
        } else if (t < 0.75) {
          col = dx < 0 ? PAL.cSky : PAL.cCerulean;
        } else {
          col = dx < 0 ? PAL.cTip : PAL.cIce;
        }
        put(cx + dx, y, cz + dz, col, MAT_CRYSTAL);
      }
    }
  }

  // Two forged-bronze mana-collector collar bands hugging the central crystal (y = 44..47 & y = 80..83)
  for (const [cy0, cy1, cRad] of [[44, 47, 13.4], [80, 83, 12.2]]) {
    const rLim = Math.ceil(cRad);
    for (let y = cy0; y <= cy1; y += 1) {
      for (let dx = -rLim; dx <= rLim; dx += 1) {
        for (let dz = -rLim; dz <= rLim; dz += 1) {
          const hd = hexDist(dx, dz);
          if (hd > cRad || hd < cRad - 2.2) continue;
          const isRim = y === cy0 || y === cy1;
          const isRuneNode = !isRim && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1);
          if (isRuneNode) {
            put(cx + dx, y, cz + dz, PAL.cBright, MAT_RUNE);
          } else {
            put(cx + dx, y, cz + dz, isRim ? PAL.giltBright : PAL.brassMain, MAT_METAL);
          }
        }
      }
    }
  }

  // =========================================================================
  // 3. SIX ASYMMETRIC TILTED SATELLITE SUB-CRYSTALS (y = 14..78)
  // =========================================================================
  const subSpecs = [
    { deg: 15, dist: 16, y0: 18, len: 52, rad: 5.2, tilt: 0.22 },
    { deg: 75, dist: 18, y0: 16, len: 42, rad: 4.5, tilt: 0.26 },
    { deg: 135, dist: 15, y0: 18, len: 58, rad: 5.5, tilt: 0.18 },
    { deg: 195, dist: 17, y0: 16, len: 38, rad: 4.4, tilt: 0.28 },
    { deg: 255, dist: 16, y0: 18, len: 48, rad: 4.9, tilt: 0.21 },
    { deg: 315, dist: 18, y0: 16, len: 34, rad: 4.1, tilt: 0.30 },
  ];

  for (const sub of subSpecs) {
    const a = (sub.deg * Math.PI) / 180;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const bx0 = cx + ca * sub.dist;
    const bz0 = cz + sa * sub.dist;

    for (let s = 0; s <= sub.len; s += 1) {
      const t = s / sub.len;
      const px = bx0 + ca * s * sub.tilt;
      const py = sub.y0 + s;
      const pz = bz0 + sa * s * sub.tilt;
      const rad = t < 0.72
        ? sub.rad * (1 - t * 0.18)
        : Math.max(0.5, sub.rad * 0.87 * (1 - (t - 0.72) / 0.28));
      const rLim = Math.ceil(rad);

      for (let dx = -rLim; dx <= rLim; dx += 1) {
        for (let dz = -rLim; dz <= rLim; dz += 1) {
          const hd = hexDist(dx, dz);
          if (hd > rad) continue;
          const isTip = t > 0.84;
          const isCore = hd < rad * 0.35 && t > 0.2;
          if (isTip || isCore) {
            put(px + dx, py, pz + dz, isTip ? PAL.cTip : PAL.cBright, MAT_RUNE);
          } else {
            let col = PAL.cMid;
            if (t < 0.25) col = PAL.cDeep;
            else if (t < 0.6) col = dx < 0 ? PAL.cCerulean : PAL.cMid;
            else col = dx < 0 ? PAL.cIce : PAL.cSky;
            put(px + dx, py, pz + dz, col, MAT_CRYSTAL);
          }
        }
      }
    }
  }

  // =========================================================================
  // 4. FOUR SWEEPING FORGED-BRONZE CONTAINMENT CLAW ARMS (45/135/225/315 deg)
  // =========================================================================
  for (let k = 0; k < 4; k += 1) {
    const a = ((k * 90 + 45) * Math.PI) / 180;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const pt = (r, y) => [cx + ca * r, y, cz + sa * r];

    // Main arched claw rib rising from outer plinth buttress up to upper crystal collar
    stampTube(
      [
        pt(33, 3),
        pt(31, 16),
        pt(28, 34),
        pt(23, 52),
        pt(17, 68),
        pt(12, 81),
      ],
      (seg, t) => {
        const u = (seg + t) / 5;
        return 2.6 - u * 1.05;
      },
      (vx, vy, vz, seg, t) => {
        const u = (seg + t) / 5;
        const distFromAxis = Math.hypot(vx - cx, vz - cz);
        if (u > 0.2 && u < 0.85 && distFromAxis < 24 && (vy % 5 === 0)) return PAL.cSky;
        if (seg === 0) return PAL.bronzeDark;
        if (u > 0.82) return PAL.giltBright;
        return ((vx + vy + vz) & 3) === 0 ? PAL.brassHi : PAL.brassMain;
      },
      (vx, vy, vz, seg, t) => {
        const u = (seg + t) / 5;
        const distFromAxis = Math.hypot(vx - cx, vz - cz);
        if (u > 0.2 && u < 0.85 && distFromAxis < 24 && (vy % 5 === 0)) return MAT_RUNE;
        return MAT_METAL;
      }
    );

    // Lower inner clamping talon tying the claw arm into the lower bronze crystal collar (y = 45)
    stampTube(
      [pt(25, 42), pt(18, 46), pt(12, 46)],
      (seg, t) => 1.7 - (seg + t) * 0.25,
      (_x, y) => (y >= 46 ? PAL.giltBright : PAL.bronzeMid),
      MAT_METAL
    );

    // Decorative outer bronze fin knee at plinth shoulder (y = 14..26)
    stampTube(
      [pt(32, 12), pt(35, 22), pt(30, 30)],
      1.5,
      (_x, y) => (y > 22 ? PAL.brassHi : PAL.bronzeShadow),
      MAT_METAL
    );
  }

  // =========================================================================
  // 5. UPPER MICRO-VOXEL ASTROLABE STAR-RING FRAME (y = 88..134)
  // =========================================================================
  const rings = [
    { ry: 98, rad: 23, tiltX: 0.26, tiltZ: 0.14, thick: 1.35 },
    { ry: 118, rad: 17.5, tiltX: -0.24, tiltZ: 0.18, thick: 1.2 },
  ];

  for (const ring of rings) {
    const pts = [];
    const segs = 36;
    for (let i = 0; i <= segs; i += 1) {
      const th = (i / segs) * Math.PI * 2;
      const rx = Math.cos(th) * ring.rad;
      const rz = Math.sin(th) * ring.rad;
      const dy = rx * ring.tiltX + rz * ring.tiltZ;
      pts.push([cx + rx, ring.ry + dy, cz + rz]);
    }
    stampTube(
      pts,
      ring.thick,
      (vx, vy, vz, seg) => {
        if (seg % 9 === 0) return PAL.cBright;
        return (seg % 3 === 0) ? PAL.giltBright : PAL.brassMain;
      },
      (_x, _y, _z, seg) => (seg % 9 === 0 ? MAT_RUNE : MAT_METAL)
    );

    // 4 slender radial brass anchor struts tying the astrolabe ring cleanly to the crystal shaft
    for (let k = 0; k < 4; k += 1) {
      const th = (k * Math.PI) / 2;
      const rx = Math.cos(th) * ring.rad;
      const rz = Math.sin(th) * ring.rad;
      const dy = rx * ring.tiltX + rz * ring.tiltZ;
      stampTube(
        [
          [cx + Math.cos(th) * 8, ring.ry, cz + Math.sin(th) * 8],
          [cx + rx, ring.ry + dy, cz + rz],
        ],
        0.95,
        (_x, _y, _z, _seg, t) => (t > 0.8 ? PAL.giltBright : PAL.bronzeMid),
        MAT_METAL
      );

      // Outer cardinal star-pointer finial
      stampTube(
        [
          [cx + rx, ring.ry + dy, cz + rz],
          [cx + rx * 1.16, ring.ry + dy * 1.16 + 1.5, cz + rz * 1.16],
        ],
        (_seg, t) => 1.15 * (1 - t * 0.55),
        (_x, _y, _z, _seg, t) => (t > 0.6 ? PAL.cTip : PAL.giltBright),
        (_x, _y, _z, _seg, t) => (t > 0.6 ? MAT_RUNE : MAT_METAL)
      );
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
  const ringG = grid(6, 4, 6, VS);
  ringG.materialKeys = ['brass'];
  ringG._matIndexByKey = new Map([['brass', 1]]);
  ringG.box(1, 1, 1, 4, 2, 4, PAL.giltBright, MAT_METAL);
  attachKineticNode(handle, 'aether_astrolabe_ring', ringG, [0, 2.7, 0], finishOpts?.lodStep || 1, MAT_METAL);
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
