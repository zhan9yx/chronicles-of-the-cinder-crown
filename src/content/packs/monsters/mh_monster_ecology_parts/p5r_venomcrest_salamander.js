/**
 * @file src/content/packs/monsters/mh_monster_ecology_parts/p5r_venomcrest_salamander.js
 * Phase 5 Wave P5A07 - c6_mhe_part_venomcrest_salamander (毒冠蝾螈荧光毒冠背鳍素材 / Venomcrest Salamander Part)
 *
 * Pure hard-surface micro-voxel monster ecology specimen (VS = 0.008m, groundOffsetY === 0):
 * - Chamfered dark wet-slate specimen plinth with recessed under-cut channels (g.clear()) and
 *   riveted forged-brass specimen buckle rings and arch clamps (metallic_forged) firmly grounded at y = 0.
 * - Arched glossy-black mottled amphibian cranial-dorsal bone ridge with specular highlight bands,
 *   carved lateral gill-slit notches (g.clear()), and twin distended lateral parotoid venom sacs.
 * - Twin flared serrated lateral venom-frill fins and a tall central sagittal crest fin with curved
 *   ossified fin spines, concave scalloped webs, and glowing emerald-green and toxic-violet venom
 *   gland veins and nodes (emissive_rune).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhe_part_venomcrest_salamander';
export const entryId = id;

const VS = 0.008; // 8mm ultra-fine specimen micro-voxel scale
const SIZE_M = Object.freeze([0.680, 0.600, 0.440]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'monster_part',
      'carvable_trophy',
      'relic',
      'venom_gland',
      'venomcrest_salamander',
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
  subcategory: 'monster_ecology_part',
  functionalSlotType: 'trophy_specimen',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'inspect_front',
      role: 'inspect_specimen',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.76 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.28, z: 0.26 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.90 }) }),
    }),
  ]),
});

const MAT_SOLID = 1;
const MAT_METAL = 'metallic_forged';
const MAT_RUNE = 'emissive_rune';

// 22-shade wet-slate plinth, glossy dark-mottled amphibian hide, toxic plum/emerald webs, glowing venom veins & brass
const PAL = Object.freeze({
  // Wet-slate specimen plinth
  slateDeep: 0x161920,
  slateMid: 0x252a36,
  slateEdge: 0x384052,

  // Glossy wet-black amphibian dorsal skin with crisp hard-surface specular highlight steps
  skinVoid: 0x0e1117,
  skinDark: 0x1a202b,
  skinMid: 0x2b3545,
  skinWetGlint: 0x46566e,
  skinSpecular: 0x7187a3,

  // Aposematic purple-plum & deep emerald dermal mottling and fin membrane webs
  plumDeep: 0x2c1438,
  plumMid: 0x4a1d5e,
  plumBright: 0x6e288a,
  emeraldDeep: 0x1c4a36,

  // Ossified crest vertebrae & fin spine bone tips
  boneDark: 0x8c8778,
  boneLight: 0xc7c2b0,

  // Bioluminescent emerald-chartreuse & toxic-violet venom gland veins (emissive_rune)
  venomEmeraldDark: 0x169c4f,
  venomEmerald: 0x35e06d,
  venomLimeCore: 0xa8ff52,
  venomViolet: 0x8f2be0,
  venomMagenta: 0xd95cff,

  // Forged-brass specimen clamps, rivets & retaining rings (metallic_forged)
  brassDark: 0x6b4e22,
  brassMid: 0xa67c35,
  brassBright: 0xdcb158,
});

function hash3(x, y, z) {
  let n = (Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647)) | 0;
  n = (n ^ (n >>> 13)) | 0;
  n = Math.imul(n, 1274126177);
  return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
}

export function build(idOrCtx = {}, maybeCtx) {
  const isId = typeof idOrCtx === 'string';
  const targetId = isId && idOrCtx ? idOrCtx : (idOrCtx?.id || id);
  const ctx = (isId ? maybeCtx : idOrCtx) || {};
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);
  const finishOpts = { ...ctx, lodLevel: lod };

  const W = 86;
  const H = 76;
  const D = 76;
  const cx = 43;
  const cz = 38;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const put = (x, y, z, color, mat = MAT_SOLID) => {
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

  const fillSphere = (px, py, pz, rx, ry, rz, colFn, mat = MAT_SOLID) => {
    const x0 = Math.max(0, Math.floor(px - rx));
    const x1 = Math.min(W - 1, Math.ceil(px + rx));
    const y0 = Math.max(0, Math.floor(py - ry));
    const y1 = Math.min(H - 1, Math.ceil(py + ry));
    const z0 = Math.max(0, Math.floor(pz - rz));
    const z1 = Math.min(D - 1, Math.ceil(pz + rz));
    for (let y = y0; y <= y1; y += 1) {
      const dy = (y - py) / ry;
      for (let z = z0; z <= z1; z += 1) {
        const dz = (z - pz) / rz;
        for (let x = x0; x <= x1; x += 1) {
          const dx = (x - px) / rx;
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            const col = typeof colFn === 'function' ? colFn(x, y, z, dx, dy, dz) : colFn;
            g.set(x, y, z, col, mat);
          }
        }
      }
    }
  };

  const wetHideShade = (x, y, z, dy = 0) => {
    // Hard-surface wet-specular amphibian hide with dark-purple & emerald mottling spots
    const spotA = Math.sin(x * 0.42 + z * 0.31) * Math.cos(y * 0.45 - z * 0.28);
    const spotB = Math.sin(x * 0.27 - y * 0.35 + z * 0.33);
    const n = hash3(x, y, z);
    if (dy > 0.68 && spotA > 0.25) return PAL.skinSpecular;
    if (dy > 0.42 && n > 0.45) return PAL.skinWetGlint;
    if (spotA > 0.56) return PAL.plumBright;
    if (spotA > 0.35) return PAL.plumMid;
    if (spotB > 0.62) return PAL.emeraldDeep;
    if (dy < -0.25) return PAL.skinVoid;
    return n > 0.55 ? PAL.skinMid : PAL.skinDark;
  };

  // =========================================================================
  // 1. CHAMFERED WET-SLATE SPECIMEN PLINTH & BRASS BUCKLE RINGS (y = 0..10)
  // =========================================================================
  for (let y = 0; y <= 6; y += 1) {
    const rx = y <= 2 ? 22.5 : (y <= 4 ? 20.8 : 19.0);
    const rz = y <= 2 ? 27.5 : (y <= 4 ? 25.5 : 23.5);
    for (let z = cz - 29; z <= cz + 29; z += 1) {
      for (let x = cx - 24; x <= cx + 24; x += 1) {
        const ax = Math.abs(x - cx) / rx;
        const az = Math.abs(z - cz) / rz;
        if (ax <= 1.0 && az <= 1.0 && ax + az <= 1.56) {
          const isRim = ax > 0.88 || az > 0.88 || ax + az > 1.44;
          const col = y === 6
            ? (isRim ? PAL.slateEdge : PAL.slateMid)
            : (isRim ? PAL.slateMid : PAL.slateDeep);
          put(x, y, z, col, MAT_SOLID);
        }
      }
    }
  }

  // Carve recessed under-arch specimen plinth grooves via g.clear()
  for (let y = 0; y <= 2; y += 1) {
    for (let z = cz - 14; z <= cz + 14; z += 1) {
      if (Math.abs(z - cz) <= 12 - y * 2) {
        for (let x = cx - 23; x <= cx + 23; x += 1) {
          if (Math.abs(x - cx) >= 16) clearAt(x, y, z);
        }
      }
    }
  }

  // Four corner forged-brass tie-down rings & front specimen tag plate (metallic_forged)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const rx = cx + sx * 16;
      const rz = cz + sz * 21;
      for (let y = 1; y <= 8; y += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const d = Math.abs(dx) + Math.abs(dz);
            if (d <= 3) {
              const isStud = y >= 7 || (y === 4 && d === 0);
              put(rx + dx, y, rz + dz, isStud ? PAL.brassBright : (y <= 3 ? PAL.brassDark : PAL.brassMid), MAT_METAL);
            }
          }
        }
      }
    }
  }
  for (let y = 1; y <= 4; y += 1) {
    for (let x = cx - 7; x <= cx + 7; x += 1) {
      const isBorder = y === 1 || y === 4 || Math.abs(x - cx) === 7;
      put(x, y, cz + 27, isBorder ? PAL.brassDark : (Math.abs(x - cx) === 6 ? PAL.brassBright : PAL.brassMid), MAT_METAL);
    }
  }

  // =========================================================================
  // 2. ARCHED GLOSSY-MOTTLED CRANIAL-DORSAL BONE RIDGE & VENOM SACS (y = 6..34)
  // =========================================================================
  // Sweeping arched amphibian dorsal spine crest running from back (-Z) to armored snout (+Z)
  const ridgeZ0 = cz - 23;
  const ridgeZ1 = cz + 24;
  const ridgeSpan = ridgeZ1 - ridgeZ0;

  const ridgeCenterY = (u) => 11.5 + Math.sin(u * Math.PI) * 14.5 + Math.sin(u * Math.PI * 2) * 1.8;

  for (let i = 0; i <= 94; i += 1) {
    const u = i / 94; // 0 = rear occipital tail base (-Z), 1 = armored frontal snout (+Z)
    const pz = ridgeZ0 + u * ridgeSpan;
    const py = ridgeCenterY(u);
    const rx = 6.2 + Math.sin(u * Math.PI) * 5.2 - (u > 0.7 ? (u - 0.7) * 8.5 : 0);
    const ry = 5.4 + Math.sin(u * Math.PI) * 3.8;

    // Main arched muscular-bony dorsal crest body
    fillSphere(cx, py, pz, rx, ry, 2.2, (x, y, z, dx, dy) => {
      // Raised pale-bone segmented dorsal vertebrae plates along the crown spine
      if (Math.abs(dx) < 0.24 && dy > 0.55) {
        return i % 8 < 5 ? PAL.boneLight : PAL.boneDark;
      }
      return wetHideShade(x, y, z, dy);
    }, MAT_SOLID);

    // Solid grounding piers at front (u > 0.84) & back (u < 0.16) anchoring the arch firmly to plinth
    if (u < 0.18 || u > 0.82) {
      for (let y = 6; y <= Math.floor(py); y += 1) {
        for (let dx = -Math.round(rx * 0.7); dx <= Math.round(rx * 0.7); dx += 1) {
          put(cx + dx, y, pz, wetHideShade(cx + dx, y, pz, -0.3), MAT_SOLID);
        }
      }
    }
  }

  // Carve hollow ventral tunnel beneath the arched salamander spine via g.clear()
  for (let z = cz - 10; z <= cz + 11; z += 1) {
    for (let y = 7; y <= 14; y += 1) {
      for (let x = cx - 6; x <= cx + 6; x += 1) {
        if (Math.hypot((x - cx) / 5.5, (y - 9.5) / 4.2, (z - cz) / 10.5) <= 1.0) {
          clearAt(x, y, z);
        }
      }
    }
  }

  // Twin distended ribbed parotoid venom sacs bulging symmetrically on left & right flanks (y = 7..28)
  for (const sx of [-1, 1]) {
    const gx = cx + sx * 12.5;
    const gy = 17.5;
    const gz = cz - 2;
    fillSphere(gx, gy, gz, 8.2, 9.8, 11.2, (x, y, z, dx, dy, dz) => {
      // Glowing emerald & violet branching subdermal venom gland veins across the sac
      const veinA = Math.abs(Math.sin(y * 0.45 + z * 0.28 + sx * x * 0.22));
      const veinB = Math.abs(Math.cos(y * 0.35 - z * 0.42));
      if (veinA > 0.93 && Math.hypot(dx, dy, dz) > 0.72) return PAL.venomLimeCore;
      if (veinA > 0.86 && Math.hypot(dx, dy, dz) > 0.72) return PAL.venomEmerald;
      if (veinB > 0.92 && Math.hypot(dx, dy, dz) > 0.74) return PAL.venomMagenta;
      return wetHideShade(x, y, z, dy);
    }, MAT_SOLID);

    // Paint glowing emissive_rune venom pores & main excretory duct channels on outer sac surface
    for (let p = 0; p < 5; p += 1) {
      const ang = -0.7 + p * 0.36;
      const vx = gx + sx * (Math.cos(ang) * 7.6);
      const vy = gy + Math.sin(ang) * 7.8;
      const vz = gz + (p - 2) * 3.8;
      fillSphere(vx, vy, vz, 1.45, 1.45, 1.45, p % 2 === 0 ? PAL.venomLimeCore : PAL.venomMagenta, MAT_RUNE);
    }

    // Carve 3 recessed gill-slit notches along neck front flanks via g.clear()
    for (let s = 0; s < 3; s += 1) {
      const sz = cz + 11 + s * 3.5;
      for (let dy = -2; dy <= 2; dy += 1) {
        clearAt(cx + sx * 8, 16 + dy - s, sz);
        clearAt(cx + sx * 7, 16 + dy - s, sz);
      }
    }
  }

  // Two heavy forged-brass arched specimen retaining straps clamping the salamander ridge to the plinth
  for (const bz of [cz - 16, cz + 15]) {
    const u = (bz - ridgeZ0) / ridgeSpan;
    const topY = ridgeCenterY(u) + 7.5;
    for (let a = 0; a <= 44; a += 1) {
      const ang = (a / 44) * Math.PI;
      const bx = cx + Math.cos(ang) * 14.5;
      const by = 5.5 + Math.sin(ang) * (topY - 4.5);
      for (let dz = -1; dz <= 1; dz += 1) {
        const isEdge = Math.abs(dz) === 1;
        const isRivet = dz === 0 && a % 6 === 0;
        fillSphere(
          bx,
          by,
          bz + dz,
          1.15,
          1.15,
          0.85,
          isRivet ? PAL.brassBright : (isEdge ? PAL.brassDark : PAL.brassMid),
          MAT_METAL
        );
      }
    }
  }

  // =========================================================================
  // 3. SERRATED LATERAL & CENTRAL FLUORESCENT VENOM-CREST FINS (y = 18..68)
  // =========================================================================
  // Helper to sculpt a curved ossified fin spine with inlaid glowing venom channel
  const evalSpine = (base, tip, bowX, bowY, bowZ, t) => {
    const s = Math.sin(t * Math.PI);
    return [
      base[0] + (tip[0] - base[0]) * t + bowX * s,
      base[1] + (tip[1] - base[1]) * t + bowY * s,
      base[2] + (tip[2] - base[2]) * t + bowZ * s,
    ];
  };

  // Sculpt a flared serrated fin fan (curved bone spines + scalloped concave toxic membrane webs)
  const buildFinFan = (spines, isCenter) => {
    // 1. Curved spines with glowing venom veins & bulbous gland nodes at roots
    for (let k = 0; k < spines.length; k += 1) {
      const sp = spines[k];
      const steps = 42;
      // Glowing bulbous venom gland node at spine root
      fillSphere(sp.base[0], sp.base[1], sp.base[2], 2.2, 2.2, 2.2, k % 2 === 0 ? PAL.venomEmerald : PAL.venomViolet, MAT_RUNE);

      for (let i = 0; i <= steps; i += 1) {
        const t = i / steps;
        const [px, py, pz] = evalSpine(sp.base, sp.tip, sp.bow[0], sp.bow[1], sp.bow[2], t);
        const r = Math.max(0.7, (isCenter ? 2.1 : 1.85) * (1 - t * 0.66));
        const isGlowVein = t > 0.08 && t < 0.84 && (i % 2 === 0);
        fillSphere(px, py, pz, r, r, r, (x, y, z, dx, dy) => {
          if (t > 0.84) return PAL.boneLight;
          if (isGlowVein && dy > 0.0) {
            return k % 2 === 0
              ? (t > 0.5 ? PAL.venomLimeCore : PAL.venomEmerald)
              : (t > 0.5 ? PAL.venomMagenta : PAL.venomViolet);
          }
          return t > 0.65 ? PAL.boneDark : wetHideShade(x, y, z, dy);
        }, (isGlowVein && t > 0.15 && t < 0.78 && i % 3 === 0) ? MAT_RUNE : MAT_SOLID);
      }
    }

    // 2. Scalloped concave serrated membrane webs spanning between adjacent spines
    for (let k = 0; k < spines.length - 1; k += 1) {
      const spA = spines[k];
      const spB = spines[k + 1];
      const uSteps = 26;
      const vSteps = 18;
      for (let iu = 1; iu < uSteps; iu += 1) {
        const u = iu / uSteps; // 0 = spine A, 1 = spine B
        // Deep concave scalloped notch between spine tips so silhouette is jagged & serrated
        const maxT = 0.86 - Math.sin(u * Math.PI) * 0.24;
        for (let iv = 2; iv <= vSteps; iv += 1) {
          const t = (iv / vSteps) * maxT;
          const pA = evalSpine(spA.base, spA.tip, spA.bow[0], spA.bow[1], spA.bow[2], t);
          const pB = evalSpine(spB.base, spB.tip, spB.bow[0], spB.bow[1], spB.bow[2], t);
          const px = pA[0] + (pB[0] - pA[0]) * u;
          const py = pA[1] + (pB[1] - pA[1]) * u;
          const pz = pA[2] + (pB[2] - pA[2]) * u;

          const nearScallopEdge = t >= maxT - 0.11;
          const onCrossVein = Math.abs(Math.sin(t * Math.PI * 5 + u * Math.PI * 2)) > 0.90;

          let col = (k % 2 === 0) ? PAL.plumDeep : PAL.emeraldDeep;
          let mat = MAT_SOLID;
          if (nearScallopEdge) {
            col = k % 2 === 0 ? PAL.venomLimeCore : PAL.venomMagenta;
            mat = MAT_RUNE;
          } else if (onCrossVein) {
            col = k % 2 === 0 ? PAL.venomEmerald : PAL.venomViolet;
            mat = MAT_RUNE;
          } else if (t > 0.55) {
            col = k % 2 === 0 ? PAL.plumBright : PAL.venomEmeraldDark;
          } else if (t > 0.28) {
            col = PAL.plumMid;
          }
          fillSphere(px, py, pz, 0.95, 0.95, 0.95, col, mat);
        }
      }
    }
  };

  // Central tall sagittal venom-crest fin (5 arched spines rising to y = 67)
  const centerSpines = [];
  for (let i = 0; i < 5; i += 1) {
    const f = i / 4; // 0 = rear, 1 = front
    const bz = cz - 16 + f * 32;
    const u = (bz - ridgeZ0) / ridgeSpan;
    const by = ridgeCenterY(u) + 5.5;
    const h = 28 + Math.sin(f * Math.PI) * 14 - (f > 0.7 ? 6 : 0);
    centerSpines.push({
      base: [cx, by, bz],
      tip: [cx, by + h, bz - 5.5 + f * 3.0],
      bow: [0, 3.5, -2.5],
    });
  }
  buildFinFan(centerSpines, true);

  // Twin lateral flared serrated venom-gland frill fins sweeping wide outward (±X) & upward
  for (const sx of [-1, 1]) {
    const sideSpines = [];
    for (let i = 0; i < 6; i += 1) {
      const f = i / 5; // 0 = rear, 1 = front
      const bz = cz - 15 + f * 30;
      const u = (bz - ridgeZ0) / ridgeSpan;
      const by = ridgeCenterY(u) + 2.0;
      const spreadX = 24 + Math.sin(f * Math.PI) * 11;
      const riseY = 22 + Math.sin(f * Math.PI) * 14;
      sideSpines.push({
        base: [cx + sx * 7.5, by, bz],
        tip: [cx + sx * (7.5 + spreadX), by + riseY, bz - 6.0 + f * 4.0],
        bow: [sx * 4.0, 4.5, -2.0],
      });
    }
    buildFinFan(sideSpines, false);
  }

  g.pruneFloatingVoxels({ policy: 'ground' });

  return finish(targetId, __w25bTagGrid(g, __W25B_RULES), finishOpts, {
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

function _w7CraftPaint(g, defaultPreset = 'scale') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === '1') return defaultPreset;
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




function __w25bClassifyColor(rgb, rules) {
  const r = (rgb >> 16) & 255;
  const g = (rgb >> 8) & 255;
  const b = rgb & 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max / 255;
  let h = 0;
  if (d > 0) {
    if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
    else if (max === g) h = ((b - r) / d + 2) * 60;
    else h = ((r - g) / d + 4) * 60;
  }
  for (const rule of rules) {
    if (rule(r, g, b, h, s, v)) return rule.key;
  }
  return rules.fallback;
}
function __w25bTagGrid(gridObj, rules) {
  if (!gridObj || !gridObj.cells || !Array.isArray(gridObj.materialKeys)) return gridObj;
  const newKeys = [];
  const keyToId = new Map();
  const getId = (k) => {
    if (keyToId.has(k)) return keyToId.get(k);
    newKeys.push(k);
    const id = newKeys.length;
    keyToId.set(k, id);
    return id;
  };
  const cells = gridObj.cells;
  for (let i = 0; i < cells.length; i++) {
    const val = cells[i];
    if (val === 0) continue;
    const rgb = val & 0xffffff;
    const key = __w25bClassifyColor(rgb, rules);
    const mid = getId(key);
    cells[i] = (((mid & 0xff) << 24) | rgb) >>> 0;
  }
  gridObj.materialKeys = newKeys.length > 0 ? newKeys : [rules.fallback];
  gridObj._matIndexByKey = new Map(gridObj.materialKeys.map((k, idx) => [k, idx + 1]));
  return gridObj;
}
function __w25bRule(key, fn) { fn.key = key; return fn; }
function __w25bWrapHandle(buildFn, rules) {
  return function(...args) {
    let lastGrid = null;
    const ctxIdx = args.length >= 2 ? 1 : (args.length === 1 && args[0] && typeof args[0] === 'object' ? 0 : -1);
    if (ctxIdx >= 0 && args[ctxIdx] && typeof args[ctxIdx] === 'object') {
      const origInspect = args[ctxIdx].inspectGrid;
      args[ctxIdx] = {
        ...args[ctxIdx],
        inspectGrid: (g, name) => {
          __w25bTagGrid(g, rules);
          lastGrid = g;
          if (typeof origInspect === 'function') origInspect(g, name);
        },
      };
    }
    const res = buildFn(...args);
    if (res && res.object3D && lastGrid) {
      const mKeys = lastGrid.materialKeys;
      res.object3D.traverse?.((node) => {
        if (node && node.userData && (!node.userData.materialKey || /^matte(?:_|$)/.test(node.userData.materialKey))) {
          node.userData.materialKey = mKeys[0] || rules.fallback;
        }
      });
    }
    return res;
  };
}

const __W25B_RULES = (() => {
      const rules = [
        __w25bRule('emissive_rune', (r,g,b,h,s,v) => h >= 65 && h <= 145 && s > 0.45 && v > 0.50),
        __w25bRule('brass', (r,g,b,h,s,v) => h >= 30 && h <= 58 && s > 0.42 && v > 0.42),
        __w25bRule('stone', (r,g,b,h,s,v) => s < 0.18 && v < 0.48),
      ]; rules.fallback = 'scale'; return rules;
    })();
