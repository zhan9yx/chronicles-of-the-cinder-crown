/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_blackmire_polyboa.js
 * Phase 5 Wave P5A18 - c8_end_part_blackmire_polyboa (黑沼多首蟒毒牙鳞冠素材 / Blackmire Polyboa Part).
 * Hard-surface micro-voxel endgame monster material trophy sculpted at VS = 0.008m:
 * coiled stacked inky-black and deep-emerald viper scale segments grounded firmly at y = 0,
 * bound with riveted forged-bronze specimen straps (metallic_forged), topped by a flared
 * serrated neck-scale crown, twin pairs of curved hollow venom fangs protruding forward
 * (hollow venom ducts carved via g.clear()), and luminous toxic-green venom crystal veins
 * seeping along scale seams (emissive_rune). Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export { MASTER };

export const entryId = 'c8_end_part_blackmire_polyboa';
export const id = entryId;

const VS = 0.008;
const DIM_X = 68;
const DIM_Y = 54;
const DIM_Z = 64;

const CX = 34;
const CZ = 30;

const SIZE_M = Object.freeze([0.52, 0.42, 0.48]);

export const spec = Object.freeze({
  id: entryId,
  name: '黑沼多首蟒毒牙鳞冠素材',
  nameEn: 'Blackmire Polyboa Part',
  category: 'small_prop',
  subCategory: 'endgame_monster_part',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_material', 'trophy', 'blackmire_polyboa', 'small_prop']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'endgame_monster_part',
  subcategory: 'blackmire_polyboa_part',
  functionalSlotType: 'trophy_material',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_polyboa_part_inspect',
      kind: 'inspect',
      role: 'inspect_monster_material',
      actionId: 'collect_or_inspect_part',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.62 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.18, z: 0.24 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 0.68 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'scale';
const MAT_FANG = 'plaster';
const MAT_FORGED = 'brass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Inky-black & deep-emerald serpent scales
  scaleObsidian: 0x12171a,
  scaleInk: 0x1c2629,
  scaleJadeDark: 0x173b30,
  scaleJadeMid: 0x225946,
  scaleJadeRidge: 0x337a5e,
  scuteBellyDark: 0x4f5443,
  scuteBellyLight: 0x767c63,

  // Aged ivory-bone venom fangs & serrated horn tips
  fangRoot: 0x524534,
  fangMid: 0xb8aa8a,
  fangIvory: 0xded4b8,
  fangTip: 0xf4eee0,

  // Forged cast-bronze specimen straps & rivets (metallic_forged)
  bronzeDeep: 0x422d17,
  bronzeMid: 0x78542a,
  bronzeWarm: 0xa8783b,
  bronzeGold: 0xd9a852,
  ironPin: 0x383e47,

  // Toxic-emerald venom crystal veins (emissive_rune)
  venomDeep: 0x14532d,
  venomMid: 0x16a34a,
  venomBright: 0x4ade80,
  venomCore: 0xd9f99d,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

/**
 * Stamps a sculpted serpent body coil along a parametric path with layered dorsal scales,
 * ventral scutes, ridged keel, and glowing toxic-green venom seams.
 */
function buildCoiledSerpentBody(g, isLod1, inkScalePaint, jadeScalePaint) {
  // Lower heavy coil resting solidly on y = 0..15
  const lowerSteps = 92;
  for (let i = 0; i <= lowerSteps; i += 1) {
    const t = i / lowerSteps;
    const ang = -Math.PI * 0.82 + t * Math.PI * 1.72;
    const rxPath = 17.5 - t * 2.2;
    const rzPath = 15.5 - t * 1.6;
    const cxP = CX + Math.cos(ang) * rxPath;
    const czP = CZ + Math.sin(ang) * rzPath;
    const cyP = 6.2 + Math.sin(t * Math.PI) * 1.4;
    const radXZ = 7.4 - Math.abs(t - 0.5) * 2.2;
    const radY = 6.5 - Math.abs(t - 0.5) * 1.4;

    const x0 = Math.floor(cxP - radXZ);
    const x1 = Math.ceil(cxP + radXZ);
    const y0 = 0;
    const y1 = Math.ceil(cyP + radY + 1);
    const z0 = Math.floor(czP - radXZ);
    const z1 = Math.ceil(czP + radXZ);

    for (let z = z0; z <= z1; z += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cxP) / radXZ;
          const dz = (z - czP) / radXZ;
          // Flatten underside cleanly at y = 0 for rock-solid grounding
          const dy = y <= 1 ? (y - cyP) / (radY * 1.18) : (y - cyP) / radY;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 1.0) continue;

          const isSurface = d2 > 0.72;
          const scalePhase = (Math.floor(i * 0.75) + Math.floor(y * 0.6)) % 5;
          const isVenomSeam = isSurface && dy > -0.15 && dy < 0.75 && scalePhase === 0 && ((x + z) % 3 === 0);

          if (isVenomSeam) {
            const vCol = dy > 0.35 ? PAL.venomBright : PAL.venomMid;
            setV(g, x, y, z, vCol, MAT_EMISSIVE);
          } else if (y <= 2 && dy < -0.45) {
            setV(g, x, y, z, (i % 3 === 0) ? PAL.scuteBellyDark : PAL.scuteBellyLight, MAT_SOLID);
          } else if (dy > 0.58) {
            // Raised deep-emerald dorsal scale ridge
            setV(g, x, y, z, jadeScalePaint(x, y, z), MAT_SOLID);
          } else {
            setV(g, x, y, z, inkScalePaint(x, y, z), MAT_SOLID);
          }
        }
      }
    }

    // Raised dorsal spine keel nodules along the coil top (LOD0 micro-detail)
    if (!isLod1 && i % 5 === 0 && i > 4 && i < lowerSteps - 4) {
      setV(g, cxP, cyP + radY + 1, czP, PAL.scaleJadeRidge, MAT_SOLID);
    }
  }

  // Upper stacked coil arching from rear-left over the lower coil toward the front jaw crest (y = 10..26)
  const upperSteps = 68;
  for (let i = 0; i <= upperSteps; i += 1) {
    const t = i / upperSteps;
    const ang = Math.PI * 1.15 - t * Math.PI * 1.38;
    const rxPath = 13.5 * (1 - t * 0.45);
    const rzPath = 12.0 * (1 - t * 0.25);
    const cxP = CX + Math.cos(ang) * rxPath;
    const czP = CZ - 2 + Math.sin(ang) * rzPath + t * 8.5;
    const cyP = 13.5 + Math.sin(t * Math.PI * 0.85) * 6.2;
    const radXZ = 6.2 - t * 0.9;
    const radY = 5.4 - t * 0.5;

    const x0 = Math.floor(cxP - radXZ);
    const x1 = Math.ceil(cxP + radXZ);
    const y0 = Math.floor(cyP - radY);
    const y1 = Math.ceil(cyP + radY + 1);
    const z0 = Math.floor(czP - radXZ);
    const z1 = Math.ceil(czP + radXZ);

    for (let z = z0; z <= z1; z += 1) {
      for (let y = y0; y <= y1; y += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - cxP) / radXZ;
          const dy = (y - cyP) / radY;
          const dz = (z - czP) / radXZ;
          const d2 = dx * dx + dy * dy + dz * dz;
          if (d2 > 1.0) continue;

          const isSurface = d2 > 0.70;
          const seam = (Math.floor(i * 0.85) + Math.floor((x - z) * 0.35)) % 6;
          if (isSurface && dy > -0.1 && seam === 0) {
            setV(g, x, y, z, dy > 0.45 ? PAL.venomCore : PAL.venomBright, MAT_EMISSIVE);
          } else if (dy > 0.42) {
            setV(g, x, y, z, jadeScalePaint(x + 7, y, z), MAT_SOLID);
          } else {
            setV(g, x, y, z, inkScalePaint(x + 3, y, z), MAT_SOLID);
          }
        }
      }
    }
  }
}

/**
 * Forged-bronze specimen mounting straps wrapping around the coiled scales + grounded clasp pads.
 */
function buildBronzeSpecimenStraps(g, isLod1, bronzePaint) {
  // Strap 1: Left-flank heavy bronze binding collar (x ~ CX - 16, curving over the lower+upper coils)
  const strapAngles = [
    { cxP: CX - 15, czP: CZ - 4, ry: 12, rx: 8.2, dirX: 1, dirZ: 0.35 },
    { cxP: CX + 15, czP: CZ + 1, ry: 10, rx: 7.8, dirX: -1, dirZ: 0.25 },
  ];

  for (const s of strapAngles) {
    for (let a = 0; a < 48; a += 1) {
      const th = (a / 48) * Math.PI * 2;
      const cosT = Math.cos(th);
      const sinT = Math.sin(th);
      const bx = s.cxP + cosT * s.rx * s.dirX;
      const by = Math.max(0, 7.5 + sinT * (s.ry * 0.72));
      const bz = s.czP + cosT * s.rx * s.dirZ;
      for (let w = -1; w <= 1; w += 1) {
        const px = Math.round(bx);
        const py = Math.round(by);
        const pz = Math.round(bz + w);
        const isEdge = Math.abs(w) === 1;
        setV(g, px, py, pz, isEdge ? bronzePaint(px, py, pz) : PAL.bronzeGold, MAT_FORGED);
      }
      if (!isLod1 && a % 8 === 0 && by > 2) {
        setV(g, bx + s.dirX, by + 1, bz, PAL.bronzeGold, MAT_FORGED);
      }
    }
    // Grounded bronze specimen clamp foot at y = 0..3
    for (let y = 0; y <= 3; y += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        for (let dx = -2; dx <= 2; dx += 1) {
          setV(g, s.cxP + s.dirX * 6 + dx, y, s.czP + dz, y === 0 ? PAL.bronzeDeep : bronzePaint(s.cxP + dx, y, s.czP + dz), MAT_FORGED);
        }
      }
    }
  }

  // Front jaw-mount forged-bronze specimen clasp bar anchoring the fang crest
  for (let dx = -14; dx <= 14; dx += 1) {
    const archY = Math.round(14 + Math.cos((dx / 14) * Math.PI * 0.5) * 4);
    for (let dy = -1; dy <= 1; dy += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        const px = CX + dx;
        const py = archY + dy;
        const pz = CZ + 11 + dz;
        const isCenterBoss = Math.abs(dx) <= 2 && dy === 0;
        setV(g, px, py, pz, isCenterBoss ? PAL.venomBright : bronzePaint(px, py, pz), isCenterBoss ? MAT_EMISSIVE : MAT_FORGED);
      }
    }
  }
}

/**
 * Flared serrated neck-scale crown rising behind the front fang crest (y = 18..48).
 */
function buildSerratedScaleCrown(g, isLod1, inkScalePaint, jadeScalePaint) {
  // Armored maxillary brow ridge & neck collar base (z = CZ + 4..13, y = 16..26)
  for (let dz = 4; dz <= 13; dz += 1) {
    const spanX = 14 - Math.abs(dz - 9) * 0.9;
    for (let dx = -Math.ceil(spanX); dx <= Math.ceil(spanX); dx += 1) {
      for (let dy = 16; dy <= 25; dy += 1) {
        const nx = dx / Math.max(1, spanX);
        const ny = (dy - 20.5) / 4.8;
        const nz = (dz - 8.5) / 5.0;
        if (nx * nx + ny * ny + nz * nz > 1.0) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        const isBrowVein = dy === 23 && Math.abs(dx) % 4 === 0 && dz >= 9;
        if (isBrowVein) {
          setV(g, px, dy, pz, PAL.venomBright, MAT_EMISSIVE);
        } else if (dy >= 22) {
          setV(g, px, dy, pz, jadeScalePaint(px, dy, pz), MAT_SOLID);
        } else {
          setV(g, px, dy, pz, inkScalePaint(px, dy, pz), MAT_SOLID);
        }
      }
    }
  }

  // 7 fanning serrated neck-scale crown spines arching upward & backward
  const spineAngles = [-0.88, -0.58, -0.29, 0, 0.29, 0.58, 0.88];
  for (let si = 0; si < spineAngles.length; si += 1) {
    const a = spineAngles[si];
    const isCenter = si === 3;
    const len = isCenter ? 25 : Math.abs(si - 3) === 1 ? 22 : Math.abs(si - 3) === 2 ? 19 : 15;
    const baseR = isCenter ? 2.6 : 2.0;

    for (let step = 0; step <= len; step += 1) {
      const u = step / len;
      const sx = CX + Math.sin(a) * (7 + step * 0.92);
      const sy = 22 + Math.cos(a) * step * 0.95 + Math.sin(u * Math.PI) * 2.4;
      const sz = CZ + 7 - step * 0.36 - u * u * 3.0;
      const r = Math.max(0.65, baseR * (1 - u * 0.72));

      const x0 = Math.floor(sx - r);
      const x1 = Math.ceil(sx + r);
      const y0 = Math.floor(sy - r);
      const y1 = Math.ceil(sy + r);
      const z0 = Math.floor(sz - r * 0.8);
      const z1 = Math.ceil(sz + r * 0.8);

      for (let z = z0; z <= z1; z += 1) {
        for (let y = y0; y <= y1; y += 1) {
          for (let x = x0; x <= x1; x += 1) {
            if (Math.hypot((x - sx) / r, (y - sy) / r, (z - sz) / Math.max(0.7, r * 0.8)) > 1.0) continue;
            if (u > 0.82) {
              setV(g, x, y, z, u > 0.91 ? PAL.fangTip : PAL.fangIvory, MAT_SOLID);
            } else if (Math.abs(x - sx) < 0.7 && z >= Math.round(sz) && step % 3 === 1) {
              setV(g, x, y, z, u > 0.5 ? PAL.venomCore : PAL.venomBright, MAT_EMISSIVE);
            } else if (u > 0.35) {
              setV(g, x, y, z, jadeScalePaint(x, y, z), MAT_SOLID);
            } else {
              setV(g, x, y, z, inkScalePaint(x, y, z), MAT_SOLID);
            }
          }
        }
      }

      // Serrated lateral saw-teeth along the outer edges of each crown spine (LOD0 micro-detail)
      if (!isLod1 && step >= 4 && step <= len - 4 && step % 4 === 0) {
        const toothDir = a >= 0 ? 1 : -1;
        setV(g, sx + toothDir * (r + 1), sy, sz, PAL.fangIvory, MAT_SOLID);
        setV(g, sx + toothDir * (r + 1.6), sy + 1, sz, PAL.fangTip, MAT_SOLID);
      }
    }
  }

  // Thin armored scale-webbing bridging adjacent crown spines near the lower half
  for (let dy = 23; dy <= 34; dy += 1) {
    const u = (dy - 23) / 11;
    const halfSpan = Math.round(12 + u * 8);
    const wz = Math.round(CZ + 6 - u * 4);
    for (let dx = -halfSpan; dx <= halfSpan; dx += 1) {
      const col = (Math.abs(dx) + dy) % 5 === 0 ? PAL.scaleJadeMid : inkScalePaint(CX + dx, dy, wz);
      setV(g, CX + dx, dy, wz, col, MAT_SOLID);
    }
  }
}

/**
 * Twin pairs of curved hollow venom fangs protruding forward from the jaw crest,
 * with internal venom ducts genuinely hollowed via g.clear() and glowing venom drops.
 */
function buildTwinCurvedHollowFangs(g, isLod1) {
  const fangSpecs = [
    // Outer primary sabre fang pair
    { side: -1, baseX: CX - 10, baseY: 20, baseZ: CZ + 11, spreadX: -5.5, reachZ: 17.5, dropY: -10.5, baseR: 3.1, steps: 32 },
    { side: 1, baseX: CX + 10, baseY: 20, baseZ: CZ + 11, spreadX: 5.5, reachZ: 17.5, dropY: -10.5, baseR: 3.1, steps: 32 },
    // Inner secondary needle fang pair
    { side: -1, baseX: CX - 4.5, baseY: 19, baseZ: CZ + 12, spreadX: -1.8, reachZ: 12.5, dropY: -8.0, baseR: 2.3, steps: 24 },
    { side: 1, baseX: CX + 4.5, baseY: 19, baseZ: CZ + 12, spreadX: 1.8, reachZ: 12.5, dropY: -8.0, baseR: 2.3, steps: 24 },
  ];

  for (const f of fangSpecs) {
    const centers = [];
    for (let i = 0; i <= f.steps; i += 1) {
      const u = i / f.steps;
      // Arches slightly upward near the gum root then hooks sharply forward and downward
      const fx = f.baseX + f.spreadX * Math.sin(u * Math.PI * 0.65);
      const fy = f.baseY + Math.sin(u * Math.PI * 0.72) * 3.2 + f.dropY * (u * u);
      const fz = f.baseZ + f.reachZ * Math.pow(u, 0.88);
      const r = Math.max(0.75, f.baseR * (1 - u * 0.74));
      centers.push([fx, fy, fz, r, u]);

      const x0 = Math.floor(fx - r);
      const x1 = Math.ceil(fx + r);
      const y0 = Math.floor(fy - r);
      const y1 = Math.ceil(fy + r);
      const z0 = Math.floor(fz - r);
      const z1 = Math.ceil(fz + r);

      for (let z = z0; z <= z1; z += 1) {
        for (let y = y0; y <= y1; y += 1) {
          for (let x = x0; x <= x1; x += 1) {
            if (Math.hypot(x - fx, y - fy, z - fz) > r) continue;
            let col = PAL.fangIvory;
            if (u < 0.18) col = PAL.fangRoot;
            else if (u < 0.42) col = PAL.fangMid;
            else if (u > 0.78) col = PAL.fangTip;
            setV(g, x, y, z, col, MAT_FANG);
          }
        }
      }
    }

    // Hollow out the internal venom duct canal along the underside/core of each fang using g.clear()
    for (let i = 4; i <= f.steps - 4; i += 1) {
      const [fx, fy, fz, r] = centers[i];
      if (r >= 1.55) {
        clearV(g, fx, fy - 0.6, fz);
        clearV(g, fx, fy - 1.2, fz);
      }
    }

    // Luminous toxic-emerald venom bead clinging near the hollowed fang outlet groove
    const [tx, ty, tz] = centers[f.steps - 3];
    setV(g, tx, ty - 1, tz, PAL.venomBright, MAT_EMISSIVE);
    if (!isLod1) {
      setV(g, tx, ty - 2, tz, PAL.venomCore, MAT_EMISSIVE);
    }

    // Forged-bronze root socket ring anchoring the fang base to the jaw plate
    strand(
      g,
      [
        [f.baseX - 1, f.baseY + 2, f.baseZ],
        [f.baseX + f.side * 2, f.baseY, f.baseZ + 1],
        [f.baseX - 1, f.baseY - 2, f.baseZ],
      ],
      PAL.bronzeWarm,
      0.85,
      MAT_FORGED,
    );
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);

  const inkScalePaint = paint('scale', PAL.scaleInk);
  const jadeScalePaint = paint('scale', PAL.scaleJadeMid);
  const bronzePaint = paint('metal', PAL.bronzeWarm);

  buildCoiledSerpentBody(g, isLod1, inkScalePaint, jadeScalePaint);
  buildBronzeSpecimenStraps(g, isLod1, bronzePaint);
  buildSerratedScaleCrown(g, isLod1, inkScalePaint, jadeScalePaint);
  buildTwinCurvedHollowFangs(g, isLod1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
