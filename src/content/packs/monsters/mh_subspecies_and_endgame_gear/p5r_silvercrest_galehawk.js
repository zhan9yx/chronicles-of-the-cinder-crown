/**
 * @file src/content/packs/monsters/mh_subspecies_and_endgame_gear/p5r_silvercrest_galehawk.js
 * Phase 5 Wave P5A21 Craft - c8_end_part_silvercrest_galehawk (银冠风暴鹰秘银风羽冠素材 / Silvercrest Galehawk Part).
 * High-precision hard-surface micro-voxel endgame subspecies apex trophy sculpted at 1/80m
 * (0.0125m) grain: sweeping multi-tiered fan of 9 razor-edged silver-white and storm-blue hard
 * wind-feather blades with forged mithril-silver quill shafts (`metallic_forged`) and luminous
 * cyan-white gale-vein channels (`emissive_rune` + `translucent_crystal`), sleek armored raptor
 * brow and hooked razor silver beak with a hollowed palate cavity (`g.clear()`), mounted atop a
 * low wind-emblem forged-bronze cradle with twin hollow anchor rings (`g.clear()`), resting stably
 * on y = 0, groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_end_part_silvercrest_galehawk';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 56;
const DIM_Y = 50;
const DIM_Z = 66;

const CX = 28;
const CZ = 33;

const SIZE_M = Object.freeze([0.5876, 0.6, 0.75]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'endgame_trophy', 'silvercrest_galehawk', 'mithril_crest', 'portable']),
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
  category: 'monster_part',
  style: 'mh_endgame_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Mithril-silver quill shafts, hooked razor beak & metallic blade edges (metallic_forged)
  mithrilShadow: 0x5c6878,
  mithrilDark: 0x8291a3,
  mithrilMid: 0xb3c2d4,
  mithrilBright: 0xdce7f2,
  mithrilGleam: 0xf4f9ff,

  // Layered storm-blue & silver-pearl hard-surface plumage vanes
  stormDeep: 0x16294a,
  stormNavy: 0x1e3a6e,
  stormCobalt: 0x255399,
  stormBlue: 0x3b76bd,
  stormMist: 0x6ea6de,
  featherPearl: 0xd8e8f7,

  // Tempest cyan-white wind-energy light veins (emissive_rune / translucent_crystal)
  galeDeep: 0x0284c7,
  galeCyan: 0x38bdf8,
  galeBright: 0x7dd3fc,
  galeWhite: 0xf0f9ff,

  // Wind-emblem forged-bronze cradle mount & rivets (metallic_forged)
  bronzeDark: 0x573b18,
  bronzeMid: 0x8f6426,
  brassGold: 0xc79538,
  brassBright: 0xedd072,
  verdigrisAccent: 0x3e8c82,

  // Inner raptor cranial bone socket
  boneSlate: 0x3a3f4a,
});

// Sculpt a razor-edged blade-like wind-feather plume with central forged mithril shaft & gale veins
function sweepWindPlume(g, pts, halfWidthMax, steps = 42, tiltVec = [0, 1, 0]) {
  for (let s = 0; s <= steps; s += 1) {
    const u = s / steps; // 0 = skull root, 1 = needle sword-feather tip
    const segF = u * (pts.length - 1);
    const i0 = Math.min(pts.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = pts[i0][0] * (1 - f) + pts[i0 + 1][0] * f;
    const y = pts[i0][1] * (1 - f) + pts[i0 + 1][1] * f;
    const z = pts[i0][2] * (1 - f) + pts[i0 + 1][2] * f;

    // Aerodynamic sword-feather blade width envelope: swells at u=0.35 then tapers to a razor point
    const wEnv = Math.sin(Math.pow(u, 0.72) * Math.PI);
    const hw = Math.max(0.6, halfWidthMax * (0.28 + 0.72 * wEnv) * (1 - u * 0.45));
    const wSteps = Math.ceil(hw * 2);

    for (let wi = -wSteps; wi <= wSteps; wi += 1) {
      const wf = wi / Math.max(1, wSteps); // -1..+1 across feather blade width
      const absW = Math.abs(wf);
      const px = Math.round(x + tiltVec[0] * wf * hw);
      const py = Math.round(y + tiltVec[1] * wf * hw);
      const pz = Math.round(z + tiltVec[2] * wf * hw);
      if (py < 0 || !g.inBounds(px, py, pz)) continue;

      // Central raised forged-mithril quill shaft (absW < 0.24)
      const isShaft = absW < 0.24;
      const isGaleVein = !isShaft && absW >= 0.24 && absW <= 0.44 && u > 0.12 && u < 0.88;
      const isBladeEdge = absW > 0.78 || u > 0.85;

      // Thickest along central quill shaft (2-3 voxels), razor-thin (1 voxel) along cutting edges
      const thick = isShaft ? 1 : 0;
      for (let t = -thick; t <= thick; t += 1) {
        const tx = px + (tiltVec[0] === 0 ? t : 0);
        const ty = py + (tiltVec[1] === 0 ? t : 0);
        const tz = pz;
        if (ty < 0 || !g.inBounds(tx, ty, tz)) continue;

        if (isShaft) {
          const col = t === 0
            ? (u > 0.65 ? PAL.mithrilGleam : PAL.mithrilBright)
            : PAL.mithrilMid;
          g.set(tx, ty, tz, col, 'forged_metal');
        } else if (isGaleVein) {
          const isPulse = ((s + Math.abs(wi)) % 4 === 0);
          g.set(
            tx,
            ty,
            tz,
            isPulse ? PAL.galeWhite : (u > 0.55 ? PAL.galeBright : PAL.galeCyan),
            isPulse ? 'emissive_rune' : 'glass'
          );
        } else if (isBladeEdge) {
          // Razor silver-white metallic plumage edge
          const col = u > 0.88 ? PAL.mithrilGleam : (absW > 0.9 ? PAL.mithrilBright : PAL.featherPearl);
          g.set(tx, ty, tz, col, 'forged_metal');
        } else {
          // Layered storm-blue to mist-azure hard feather barbs
          const barbStripe = ((s + Math.abs(wi)) & 2) === 0;
          const col = u < 0.35
            ? (barbStripe ? PAL.stormCobalt : PAL.stormNavy)
            : (u < 0.68 ? (barbStripe ? PAL.stormBlue : PAL.stormCobalt) : (barbStripe ? PAL.stormMist : PAL.featherPearl));
          g.set(tx, ty, tz, col, 'feather');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const rawG = grid(DIM_X, DIM_Y, DIM_Z, VS);
  rawG.materialKeys = ['feather'];
  rawG._matIndexByKey = new Map([['feather', 1]]);
  const g = _w7CraftPaint(rawG, 'feather');

  // =========================================================================
  // 1. WIND-EMBLEM FORGED-BRONZE CRADLE MOUNT (Grounded y = 0..10)
  // =========================================================================
  // Sculpted low-profile elliptical forged-bronze trophy cradle resting firmly on y = 0
  for (let y = 0; y <= 9; y += 1) {
    const rx = y <= 1 ? 11.5 : (y <= 4 ? 10.2 : (y <= 7 ? 8.8 : 9.4));
    const rz = y <= 1 ? 12.5 : (y <= 4 ? 11.2 : (y <= 7 ? 9.8 : 10.6));
    const bx = Math.ceil(rx) + 1;
    const bz = Math.ceil(rz) + 1;

    for (let dz = -bz; dz <= bz; dz += 1) {
      for (let dx = -bx; dx <= bx; dx += 1) {
        const d = Math.hypot(dx / rx, dz / rz);
        if (d > 1.0) continue;
        const px = CX + dx;
        const pz = CZ + dz;
        if (!g.inBounds(px, y, pz)) continue;

        // Hollow recessed underside of bronze cradle at y = 0..1 via g.clear()
        if (y <= 1 && d < 0.62) {
          g.clear(px, y, pz);
          continue;
        }
        const ang = Math.atan2(dz, dx);
        const isRim = d >= 0.82;
        // Wind-spiral filigree emblem relief on front & sides of cradle waist (y = 3..7)
        const isWindCrest = isRim && y >= 3 && y <= 7 && Math.abs(Math.sin(ang * 4 + y * 0.65)) > 0.85;
        const isRivet = (y === 2 || y === 8) && isRim && Math.abs(Math.cos(ang * 4)) > 0.92;

        if (isWindCrest) {
          g.set(px, y, pz, y === 5 ? PAL.galeBright : PAL.brassBright, y === 5 ? 'emissive_rune' : 'brass');
        } else if (isRivet) {
          g.set(px, y, pz, PAL.brassBright, 'brass');
        } else if (y === 0) {
          g.set(px, y, pz, PAL.bronzeDark, 'brass');
        } else if (y === 4 && isRim && ((dx + dz) & 2) === 0) {
          g.set(px, y, pz, PAL.verdigrisAccent, 'glaze');
        } else {
          const col = y === 9
            ? PAL.brassBright
            : (isRim ? PAL.brassGold : PAL.bronzeMid);
          g.set(px, y, pz, col, 'brass');
        }
      }
    }
  }

  // Twin hollow forged-bronze side anchor rings bolted to the cradle flanks (g.clear() centers)
  for (const side of [-1, 1]) {
    const rx = CX + side * 12;
    const ry = 4;
    g.box(CX + side * 9, 3, CZ - 1, rx, 5, CZ + 1, PAL.bronzeMid, 'brass');
    for (let dy = -3; dy <= 3; dy += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const r = Math.hypot(dy, dz);
        const py = ry + dy;
        const pz = CZ + dz;
        if (py < 0 || !g.inBounds(rx, py, pz)) continue;
        if (r >= 1.6 && r <= 3.0) {
          g.set(rx, py, pz, r > 2.4 ? PAL.brassBright : PAL.bronzeDark, 'brass');
        } else if (r < 1.6) {
          g.clear(rx, py, pz);
        }
      }
    }
  }

  // =========================================================================
  // 2. ARMORED RAPTOR CRANIAL BROW & HOOKED RAZOR MITHRIL-SILVER BEAK (y = 8..24)
  // =========================================================================
  // Sleek aerodynamic storm-blue & silver cranial head-plate seated in the bronze cradle (z = CZ - 8..CZ + 14)
  for (let z = CZ - 8; z <= CZ + 14; z += 1) {
    const uz = (z - (CZ - 8)) / 22; // 0 = rear occiput, 1 = brow bridge above beak
    const hwX = 4.5 + Math.sin(uz * Math.PI * 0.82) * 5.2;
    const baseY = 9;
    const topY = Math.round(18.5 + Math.sin(uz * Math.PI * 0.9) * 4.5);

    for (let dx = -10; dx <= 10; dx += 1) {
      const nx = Math.abs(dx) / Math.max(1, hwX);
      if (nx > 1.0) continue;
      const px = CX + dx;
      const archY = Math.round(topY - nx * nx * 5.0);

      for (let y = baseY; y <= archY; y += 1) {
        if (!g.inBounds(px, y, z)) continue;
        const isShell = y >= archY - 1 || nx > 0.78;
        // Fierce glowing cyan-white storm-raptor eye-ridge slits on left & right brow flanks
        const isEyeSlit = nx > 0.76 && uz > 0.48 && uz < 0.78 && y >= 14 && y <= 16;
        const isSilverKeel = y === archY && Math.abs(dx) <= 1;

        if (isEyeSlit) {
          g.set(px, y, z, y === 15 ? PAL.galeWhite : PAL.galeCyan, 'emissive_rune');
        } else if (isSilverKeel) {
          g.set(px, y, z, PAL.mithrilGleam, 'forged_metal');
        } else if (isShell) {
          const col = y >= archY - 1
            ? (nx > 0.55 ? PAL.stormBlue : PAL.stormCobalt)
            : PAL.stormDeep;
          g.set(px, y, z, col, 'feather');
        } else {
          g.set(px, y, z, PAL.boneSlate, 'plaster');
        }
      }
    }
  }

  // Ferocious hooked razor metallic-silver raptor beak sweeping forward & downward (z = CZ + 11..CZ + 30)
  const beakSteps = 34;
  for (let s = 0; s <= beakSteps; s += 1) {
    const u = s / beakSteps; // 0 = cere root, 1 = hooked needle tip
    const bz = CZ + 11.0 + u * 18.5;
    // Aquiline upper culmen curve: arching gently then hooking sharply down at tip
    const topY = 19.5 - Math.pow(u, 1.85) * 11.0;
    const botY = 12.0 + Math.sin(u * Math.PI * 0.6) * 2.5 - Math.pow(u, 2.2) * 6.5;
    const hwX = Math.max(0.6, (1 - Math.pow(u, 0.85)) * 4.8);

    const iz = Math.round(bz);
    for (let y = Math.round(botY); y <= Math.round(topY); y += 1) {
      if (y < 2 || y >= DIM_Y) continue;
      const vy = (y - botY) / Math.max(1, topY - botY); // 0 = cutting tomia edge, 1 = upper culmen ridge
      const localHw = Math.round(hwX * (1 - vy * 0.48));
      for (let dx = -localHw; dx <= localHw; dx += 1) {
        const px = CX + dx;
        if (!g.inBounds(px, y, iz)) continue;

        // Hollow ventral palate groove under the hooked beak via g.clear()
        if (u > 0.15 && u < 0.72 && vy < 0.35 && Math.abs(dx) < Math.max(1, localHw - 1)) {
          g.clear(px, y, iz);
          continue;
        }
        const isCulmen = y === Math.round(topY) && Math.abs(dx) <= 1;
        const isEdge = y === Math.round(botY) || u > 0.82;
        const isNostril = u > 0.16 && u < 0.28 && vy > 0.45 && vy < 0.65 && Math.abs(dx) === localHw;

        if (isNostril) {
          g.set(px, y, iz, PAL.galeCyan, 'emissive_rune');
        } else if (isCulmen || isEdge) {
          g.set(px, y, iz, PAL.mithrilGleam, 'forged_metal');
        } else {
          const col = vy > 0.5 ? PAL.mithrilBright : (((px + y) & 1) === 0 ? PAL.mithrilMid : PAL.mithrilShadow);
          g.set(px, y, iz, col, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 3. SWEEPING BLADE-LIKE SILVER & STORM-BLUE WIND-FEATHER CREST FAN (9 Plumes)
  // =========================================================================
  // Plume 1: Sovereign central sword-plume arcing high & far back to y = 47, z = CZ - 29
  sweepWindPlume(
    g,
    [
      [CX, 21, CZ + 6],
      [CX, 30, CZ - 4],
      [CX, 40, CZ - 16],
      [CX, 46, CZ - 29],
    ],
    4.6,
    46,
    [0, 0.85, -0.52]
  );

  // Plumes 2 & 3: Inner-upper symmetrical silver-blue crest blades fanning up & back
  for (const side of [-1, 1]) {
    sweepWindPlume(
      g,
      [
        [CX + side * 4, 20, CZ + 4],
        [CX + side * 9, 28, CZ - 6],
        [CX + side * 14, 36, CZ - 17],
        [CX + side * 17, 41, CZ - 27],
      ],
      4.0,
      40,
      [side * 0.55, 0.8, -0.2]
    );
  }

  // Plumes 4 & 5: Wide sweeping outer gale-wing plumes flaring dramatically left & right (x = CX +/- 24)
  for (const side of [-1, 1]) {
    sweepWindPlume(
      g,
      [
        [CX + side * 6, 17, CZ + 1],
        [CX + side * 13, 23, CZ - 7],
        [CX + side * 20, 29, CZ - 16],
        [CX + side * 24, 33, CZ - 24],
      ],
      3.8,
      38,
      [side * 0.72, 0.68, -0.15]
    );
  }

  // Plumes 6 & 7: Lower flanking aerodynamic tail-crest blades framing the bronze cradle
  for (const side of [-1, 1]) {
    sweepWindPlume(
      g,
      [
        [CX + side * 7, 13, CZ - 2],
        [CX + side * 14, 16, CZ - 10],
        [CX + side * 20, 19, CZ - 19],
      ],
      3.0,
      28,
      [side * 0.8, 0.55, -0.1]
    );
  }

  // Plumes 8 & 9: Forward-swept brow-tuft metallic silver blades framing the hawk's fierce eyes
  for (const side of [-1, 1]) {
    sweepWindPlume(
      g,
      [
        [CX + side * 4, 20, CZ + 10],
        [CX + side * 8, 25, CZ + 4],
        [CX + side * 11, 29, CZ - 4],
      ],
      2.4,
      22,
      [side * 0.65, 0.75, 0]
    );
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  return finish(resolvedId, g, ctx, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '银冠风暴鹰秘银风羽冠素材',
  nameEn: 'Silvercrest Galehawk Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'feather') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === '1') return defaultPreset;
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
