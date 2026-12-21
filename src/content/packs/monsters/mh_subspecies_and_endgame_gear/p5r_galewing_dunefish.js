/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_galewing_dunefish.js
 * Phase 5 Wave P5A19 - c8_end_part_galewing_dunefish (疾风翼沙鱼砂金翼鳍骨素材 / Galewing Dunefish Part)
 *
 * Pure hard-surface micro-voxel endgame subspecies monster specimen (VS = 0.008m, groundOffsetY === 0):
 * - Grounded desert-slate & forged-brass specimen plinth (metallic_forged) with carved wind-fluted
 *   under-archways (g.clear()) and swept clavicle cradle.
 * - Aerodynamic sandfish pectoral clavicle hub layered with gilded desert scales, carved side airflow
 *   vents (g.clear()), and a recessed jade-teal wind-crystal core (emissive_rune + translucent_crystal).
 * - Twin dihedral-swept gliding pectoral fin-fans: 14 slender wind-blade gilded fin spines (metallic_forged)
 *   bridged by layered jade-teal crystalline vanes, gilded sand-scale chevrons, glowing wind-crystal veins
 *   (emissive_rune), and carved trailing airflow scallops (g.clear()).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c8_end_part_galewing_dunefish';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.712, 0.424, 0.328]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'breakable_part',
      'endgame_trophy',
      'relic',
      'galewing_dunefish',
      'gliding_fin_fan',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'cargo',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'relic',
  subcategory: 'endgame_monster_part',
  functionalSlotType: 'trophy_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_specimen',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.58 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.22, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.74 }) }),
    }),
  ]),
});

// Valid engine material channels
const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';
const MAT_CRYSTAL = 'translucent_crystal';

// 22-shade flat integer hex palette (zero 0x000000)
const PAL = Object.freeze({
  // Desert sandstone, dark dune-slate & bone clavicle (6)
  slateVoid: 0x262421,
  slateDark: 0x3d3832,
  sandUmber: 0x6b5a44,
  sandOchre: 0xa6895b,
  boneIvory: 0xd6c39c,
  sandLight: 0xede0c2,

  // Gilded sand-gold fin spines & desert scales (6)
  goldShadow: 0x6b4d1d,
  goldDark: 0x946c27,
  goldMid: 0xc29238,
  goldBright: 0xe3b854,
  goldChampagne: 0xf5d984,
  electrumEdge: 0xfff0ba,

  // Jade-teal & celadon crystalline fin membranes (5)
  jadeDeep: 0x114742,
  jadeMid: 0x1b7369,
  jadeTurquoise: 0x2ca394,
  celadonLight: 0x5cc7b8,
  seafoamEdge: 0x96e3d8,

  // Glowing wind-crystal micro-veins & resonance core (5)
  windEmerald: 0x1ee0a8,
  windJade: 0x3ef2c8,
  windAqua: 0x7dfae0,
  windCyan: 0xb5fff0,
  windCore: 0xe8fffb,
});

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647);
  n = Math.imul(n ^ (n >>> 13), 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function resolveBuildArgs(idOrCtx, maybeCtx) {
  if (typeof idOrCtx === 'string') {
    return { targetId: idOrCtx, ctx: maybeCtx && typeof maybeCtx === 'object' ? maybeCtx : {} };
  }
  if (idOrCtx && typeof idOrCtx === 'object') {
    return { targetId: id, ctx: idOrCtx };
  }
  return { targetId: id, ctx: {} };
}

export function build(idOrCtx = {}, maybeCtx) {
  const { targetId, ctx } = resolveBuildArgs(idOrCtx, maybeCtx);
  const lod = Number.isInteger(ctx.lodLevel)
    ? ctx.lodLevel
    : (Number.isInteger(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 96;
  const H = 60;
  const D = 56;
  const cx = 48;
  const cz = 28;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const setV = (x, y, z, color, mat = MAT_SOLID) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.set(xi, yi, zi, color, mat);
  };

  const clearV = (x, y, z) => {
    const xi = Math.round(x);
    const yi = Math.round(y);
    const zi = Math.round(z);
    if (xi < 0 || xi >= W || yi < 0 || yi >= H || zi < 0 || zi >= D) return;
    g.clear(xi, yi, zi);
  };

  const stampSegment = (p0, p1, radiusFn, colorFn, matFn) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const len = Math.hypot(dx, dy, dz);
    const steps = Math.max(2, Math.ceil(len * 2.2));
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = typeof radiusFn === 'function' ? radiusFn(t) : radiusFn;
      const ri = Math.ceil(r + 0.3);
      for (let ox = -ri; ox <= ri; ox++) {
        for (let oy = -ri; oy <= ri; oy++) {
          for (let oz = -ri; oz <= ri; oz++) {
            const x = Math.round(px + ox);
            const y = Math.round(py + oy);
            const z = Math.round(pz + oz);
            const d = Math.hypot(x - px, y - py, z - pz);
            if (d <= r) {
              const col = typeof colorFn === 'function' ? colorFn(x, y, z, t, d) : colorFn;
              const mat = typeof matFn === 'function' ? matFn(x, y, z, t, d) : matFn;
              setV(x, y, z, col, mat);
            }
          }
        }
      }
    }
  };

  // =========================================================================
  // 1. DESERT-SLATE & FORGED-BRASS SPECIMEN PLINTH (y = 0..10)
  // =========================================================================
  for (let y = 0; y <= 4; y++) {
    const rx = y === 0 ? 22.5 : (y === 4 ? 19.5 : 21.0);
    const rz = y === 0 ? 15.5 : (y === 4 ? 13.0 : 14.2);
    for (let x = cx - 24; x <= cx + 24; x++) {
      for (let z = cz - 17; z <= cz + 17; z++) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        const chamfer = (dx / rx) * 0.72 + (dz / rz) * 0.72;
        if (dx > rx || dz > rz || chamfer > 1.06) continue;

        const onEdge = dx >= rx - 1.4 || dz >= rz - 1.4 || chamfer >= 0.99;
        const h = hash3(x, y, z);
        if (onEdge) {
          const col = y === 4 ? PAL.goldBright : (y === 0 ? PAL.goldShadow : PAL.goldDark);
          setV(x, y, z, col, MAT_METAL);
        } else {
          const col = y === 0 ? PAL.slateVoid : (h > 0.55 ? PAL.slateDark : PAL.sandUmber);
          setV(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve wind-fluted under-archways along front & back of plinth (g.clear())
  for (let y = 0; y <= 1; y++) {
    for (let ox = -6; ox <= 6; ox++) {
      if (y === 1 && Math.abs(ox) >= 5) continue;
      for (let z = cz - 16; z <= cz + 16; z++) {
        if (Math.abs(z - cz) >= 9) {
          clearV(cx + ox, y, z);
        }
      }
    }
  }

  // Riveted brass corner shoes + swept central clavicle pedestal (y = 4..14)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      stampSegment(
        [cx + sx * 18.0, 0, cz + sz * 11.5],
        [cx + sx * 16.0, 5.2, cz + sz * 9.8],
        1.6,
        (_x, y) => (y >= 4 ? PAL.goldChampagne : PAL.goldMid),
        MAT_METAL
      );
    }
    // Swept forged-gold twin support struts cradling the pectoral yoke
    stampSegment(
      [cx + sx * 9.5, 4, cz + 1],
      [cx + sx * 11.5, 13.5, cz + 3],
      (t) => 2.1 - t * 0.35,
      (_x, _y, _z, t) => (t > 0.65 ? PAL.goldBright : PAL.goldDark),
      MAT_METAL
    );
  }
  // Central aerodynamic keel pylon (y = 4..14)
  stampSegment(
    [cx, 4, cz - 1],
    [cx, 14, cz + 3],
    (t) => 3.6 - t * 0.6,
    (_x, _y, _z, t) => (t > 0.7 ? PAL.goldMid : PAL.slateDark),
    (_x, _y, _z, t) => (t > 0.7 ? MAT_METAL : MAT_SOLID)
  );

  // =========================================================================
  // 2. AERODYNAMIC SANDFISH CLAVICLE YOKE & WIND-CRYSTAL CORE (y = 11..28)
  // =========================================================================
  for (let y = 11; y <= 27; y++) {
    const ny = (y - 18.5) / 8.5; // -1..+1
    const env = Math.sqrt(Math.max(0, 1 - ny * ny * 0.85));
    const maxX = 12.5 * env;
    const maxZ = 10.5 * env;
    for (let dx = -14; dx <= 14; dx++) {
      for (let dz = -12; dz <= 12; dz++) {
        // Streamlined chevron-keel cross section (pointed prow toward +Z, swept back toward -Z)
        const zShift = dz - 3 + Math.abs(dx) * 0.32;
        const norm = (dx * dx) / (maxX * maxX + 0.01) + (zShift * zShift) / (maxZ * maxZ + 0.01);
        if (norm > 1.0) continue;

        const h = hash3(cx + dx, y, cz + dz);
        const isDorsalRidge = Math.abs(dx) <= 1.5 && y >= 22;
        const isGildedScale = norm > 0.68 && (Math.floor((y + Math.abs(dx)) / 2) % 2 === 0);

        if (isDorsalRidge) {
          setV(cx + dx, y, cz + dz, PAL.goldBright, MAT_METAL);
        } else if (isGildedScale) {
          setV(cx + dx, y, cz + dz, h > 0.5 ? PAL.goldMid : PAL.goldDark, MAT_METAL);
        } else {
          const col = y > 20 ? PAL.boneIvory : (h > 0.5 ? PAL.sandOchre : PAL.sandUmber);
          setV(cx + dx, y, cz + dz, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve twin lateral gill/airflow vents in clavicle flanks with g.clear()
  for (const side of [-1, 1]) {
    for (let oy = -2; oy <= 2; oy++) {
      clearV(cx + side * 8, 17 + oy, cz + 2);
      clearV(cx + side * 7, 17 + oy, cz + 1);
    }
  }

  // Forward aerodynamic prow dorsal fin-crest rising from clavicle (y = 22..36)
  stampSegment(
    [cx, 23, cz + 7.5],
    [cx, 35.5, cz - 3.5],
    (t) => 2.6 * (1 - t * 0.72),
    (_x, _y, _z, t) => (t > 0.75 ? PAL.electrumEdge : (t > 0.35 ? PAL.goldBright : PAL.goldMid)),
    MAT_METAL
  );
  // Glowing wind-crystal ridge inlaid along the dorsal prow crest
  stampSegment(
    [cx, 25, cz + 4.5],
    [cx, 33.5, cz - 2.5],
    (t) => 1.15 * (1 - t * 0.45),
    (_x, _y, _z, t) => (t > 0.5 ? PAL.windCyan : PAL.windJade),
    MAT_RUNE
  );

  // Recessed jade-teal wind-crystal resonance core mounted at front clavicle apex (y = 15..24, z = cz + 10)
  for (let y = 15; y <= 24; y++) {
    const ny = (y - 19.5) / 4.8;
    const rad = 3.8 * Math.sqrt(Math.max(0, 1 - ny * ny));
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dx, dz);
        if (d > rad) continue;
        const isInner = d <= rad * 0.58;
        if (isInner) {
          setV(cx + dx, y, cz + 9 + dz, Math.abs(ny) < 0.4 ? PAL.windCore : PAL.windAqua, MAT_RUNE);
        } else {
          setV(cx + dx, y, cz + 9 + dz, PAL.jadeTurquoise, MAT_CRYSTAL);
        }
      }
    }
  }
  // Forged-gold bezel ring framing the wind-crystal core
  for (let a = 0; a < 24; a++) {
    const ang = (a / 24) * Math.PI * 2;
    setV(
      cx + Math.cos(ang) * 4.1,
      19.5 + Math.sin(ang) * 4.8,
      cz + 9.2,
      a % 4 === 0 ? PAL.goldChampagne : PAL.goldMid,
      MAT_METAL
    );
  }

  // =========================================================================
  // 3. TWIN SWEPT-BACK GLIDING PECTORAL FIN-FANS (7 WIND-BLADE SPINES PER SIDE)
  // =========================================================================
  // Evaluate point along spine k (0 = leading primary wind-blade, 6 = trailing inner spine) at param t in [0..1]
  const evalSpine = (side, k, t) => {
    const kFrac = k / 6; // 0 (leading top-front) -> 1 (trailing lower-rear)
    // Root socket on clavicle flank
    const x0 = cx + side * (9.5 - kFrac * 2.5);
    const y0 = 21.5 - kFrac * 7.5;
    const z0 = cz + 5.5 - kFrac * 8.5;

    // Swept dihedral wing span: leading spines reach widest & highest, trailing spines fan lower & rear
    const spanX = 35.5 - kFrac * 15.5 + Math.sin(kFrac * Math.PI) * 3.5;
    const liftY = 30.5 - kFrac * 22.0;
    const sweepZ = -14.5 - kFrac * 8.5;

    // Graceful wind-blade upward camber + rearward sweep curve
    const x = x0 + side * (Math.pow(t, 0.88) * spanX);
    const y = y0 + Math.pow(t, 1.18) * liftY + Math.sin(t * Math.PI) * (3.2 - kFrac * 1.4);
    const z = z0 + Math.pow(t, 1.25) * sweepZ + Math.sin(t * Math.PI) * (2.5 * (1 - kFrac));
    const r = (k === 0 ? 2.35 : (1.55 - kFrac * 0.35)) * (1 - t * 0.68);
    return [x, y, z, Math.max(0.65, r)];
  };

  for (const side of [-1, 1]) {
    // 3A. Build layered rigid jade-teal crystalline fin membranes & gilded sand-scale root chevrons
    //     between adjacent spines k and k+1
    for (let k = 0; k < 6; k++) {
      const stepsT = 36;
      for (let it = 1; it <= stepsT; it++) {
        const t = it / stepsT;
        // Scalloped trailing cutout near outer tip between spines
        const pA = evalSpine(side, k, t);
        const pB = evalSpine(side, k + 1, t);

        const stepsU = 10;
        for (let iu = 1; iu < stepsU; iu++) {
          const u = iu / stepsU;
          // Scallop inward at mid-web (u ~ 0.5) near the outer wing margin (t > 0.86)
          const scallopCut = 0.86 + Math.abs(u - 0.5) * 0.28;
          if (t > scallopCut) continue;

          const px = pA[0] + (pB[0] - pA[0]) * u;
          const py = pA[1] + (pB[1] - pA[1]) * u;
          const pz = pA[2] + (pB[2] - pA[2]) * u;

          // Subtle aerodynamic camber lift across web
          const camber = Math.sin(u * Math.PI) * 0.85;
          const vx = Math.round(px);
          const vy = Math.round(py + camber);
          const vz = Math.round(pz);

          // Proximal third (t < 0.34): overlapping gilded desert sand-scale armor chevrons
          if (t < 0.34) {
            const scaleRing = Math.floor(t * 18);
            const col = scaleRing % 2 === 0
              ? (u < 0.5 ? PAL.goldMid : PAL.goldBright)
              : (u < 0.5 ? PAL.sandOchre : PAL.goldDark);
            const mat = scaleRing % 2 === 0 ? MAT_METAL : MAT_SOLID;
            setV(vx, vy, vz, col, mat);
            setV(vx, vy - 1, vz, PAL.goldShadow, MAT_METAL);
          } else {
            // Distal two-thirds: thin translucent jade-teal crystal wind vanes + emissive wind-crystal micro-veins
            const isVein =
              Math.abs(u - 0.5) < 0.08 ||
              (Math.abs(t - 0.54) < 0.032) ||
              (Math.abs(t - 0.74) < 0.028);
            if (isVein) {
              const vCol = t > 0.65 ? PAL.windAqua : (t > 0.48 ? PAL.windJade : PAL.windEmerald);
              setV(vx, vy, vz, vCol, MAT_RUNE);
            } else {
              const cCol = t > 0.76
                ? PAL.seafoamEdge
                : (t > 0.58 ? PAL.celadonLight : (t > 0.44 ? PAL.jadeTurquoise : PAL.jadeMid));
              setV(vx, vy, vz, cCol, MAT_CRYSTAL);
              // Reinforce mid-web underside with deep jade crystal depth
              if (t < 0.68 && (iu % 2 === 0)) {
                setV(vx, vy - 1, vz, PAL.jadeDeep, MAT_CRYSTAL);
              }
            }
          }
        }
      }

      // Carve crisp aerodynamic crescent airflow slots near outer web with g.clear()
      for (const slotT of [0.64, 0.79]) {
        const pA = evalSpine(side, k, slotT);
        const pB = evalSpine(side, k + 1, slotT);
        const sx = Math.round((pA[0] + pB[0]) * 0.5);
        const sy = Math.round((pA[1] + pB[1]) * 0.5 + 0.8);
        const sz = Math.round((pA[2] + pB[2]) * 0.5);
        for (let oy = -1; oy <= 1; oy++) {
          clearV(sx, sy + oy, sz);
        }
      }
    }

    // 3B. Sculpt the 7 slender curved sand-gold wind-blade fin spines (metallic_forged)
    for (let k = 0; k < 7; k++) {
      const segs = 22;
      for (let i = 0; i < segs; i++) {
        const t0 = i / segs;
        const t1 = (i + 1) / segs;
        const p0 = evalSpine(side, k, t0);
        const p1 = evalSpine(side, k, t1);
        stampSegment(
          p0,
          p1,
          (u) => p0[3] + (p1[3] - p0[3]) * u,
          (_x, _y, _z, u) => {
            const t = t0 + (t1 - t0) * u;
            if (t > 0.82) return PAL.electrumEdge;
            if (t > 0.52) return k === 0 ? PAL.goldChampagne : PAL.goldBright;
            if (t > 0.22) return PAL.goldMid;
            return k === 0 ? PAL.goldDark : PAL.boneIvory;
          },
          (_x, _y, _z, u) => {
            const t = t0 + (t1 - t0) * u;
            return (t < 0.16 && k > 0) ? MAT_SOLID : MAT_METAL;
          }
        );
      }

      // Serrated wind-blade leading-edge barbs along the primary spine (k === 0)
      if (k === 0) {
        for (let b = 0; b < 5; b++) {
          const tb = 0.22 + b * 0.16;
          const bp = evalSpine(side, 0, tb);
          stampSegment(
            [bp[0], bp[1], bp[2]],
            [bp[0] + side * 2.2, bp[1] + 2.8, bp[2] + 1.8],
            (u) => 1.2 * (1 - u * 0.72),
            (_x, _y, _z, u) => (u > 0.65 ? PAL.windCyan : PAL.goldChampagne),
            (_x, _y, _z, u) => (u > 0.65 ? MAT_RUNE : MAT_METAL)
          );
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});

function _w7CraftPaint(g, defaultPreset = 'feather') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
