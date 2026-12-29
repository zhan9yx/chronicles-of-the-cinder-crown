/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p5r_gloomfungus_scythebug.js
 * Phase 5 Wave P5A09 Craft - c7_apex_part_gloomfungus_scythebug (幽菌镰虫菌脉镰刃甲素材 / Gloomfungus Scythebug Part).
 * High-precision hard-surface micro-voxel apex insectoid scythe-forelimb specimen sculpted at 1/80m
 * (0.0125m) grain: heavy segmented ink-black chitin femur and armored elbow joint resting stably on
 * y = 0, sweeping into a giant curved raptorial scythe blade with a serrated forged silver-grey
 * cutting edge (`metallic_forged`), glowing violet-cyan fungal mycelium veins (`emissive_rune` +
 * `translucent_crystal`) running along the blade fuller, tiered hardened violet-teal gloomfungus
 * shelf caps and crystalline spore-cyst nodes fused to the dorsal carapace, and a riveted bronze
 * clamping collar with a hollow mooring ring (`g.clear()`), zero pedestal, groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c7_apex_part_gloomfungus_scythebug';
export const id = entryId;

const VS = 1 / 80; // 0.0125m per voxel
const DIM_X = 52;
const DIM_Y = 48;
const DIM_Z = 68;

const CX = 26;

const SIZE_M = Object.freeze([0.325, 0.525, 0.7]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['monster_part', 'apex_trophy', 'gloomfungus_scythebug', 'scythe_carapace', 'portable']),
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
  style: 'mh_apex_specimen',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Ink-black armored insectoid chitin
  chitinBlack: 0x15171e,
  chitinDeep: 0x222633,
  chitinMid: 0x353b4d,
  chitinSheen: 0x4c546b,

  // Razor silver-grey serrated scythe blade edge (metallic_forged)
  bladeDark: 0x5c6673,
  bladeMid: 0x8f9ba8,
  bladeEdge: 0xc5d0db,
  bladeBright: 0xe6eef5,

  // Hardened parasitic gloomfungus shelf caps & gill ridges
  capDeep: 0x2e1a47,
  capViolet: 0x522b78,
  capPlum: 0x76429e,
  capTeal: 0x26596e,
  capRim: 0x9b6bc2,

  // Luminous violet-cyan fungal mycelium veins & spore cysts
  glowViolet: 0xc084fc,
  glowCyan: 0x22d3ee,
  glowCore: 0xe0f2fe,
  sporeDeep: 0x0e7490,

  // Hunter's forged bronze clamping collar, rivets & leather binding
  bronzeDark: 0x573b1a,
  bronzeMid: 0x9c6d2e,
  brassBright: 0xd9ad52,
  leatherDark: 0x422819,
});

function paintEllipsoid(g, cx, cy, cz, rx, ry, rz, colorFn, mat = 1) {
  const bx = Math.ceil(rx);
  const by = Math.ceil(ry);
  const bz = Math.ceil(rz);
  for (let dy = -by; dy <= by; dy += 1) {
    for (let dz = -bz; dz <= bz; dz += 1) {
      for (let dx = -bx; dx <= bx; dx += 1) {
        const d = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
        if (d > 1.0) continue;
        const x = Math.round(cx) + dx;
        const y = Math.round(cy) + dy;
        const z = Math.round(cz) + dz;
        if (y >= 0 && g.inBounds(x, y, z)) {
          const col = typeof colorFn === 'function' ? colorFn(x, y, z, dx, dy, dz, d) : colorFn;
          g.set(x, y, z, col, mat);
        }
      }
    }
  }
}

function paintFungusCap(g, cx, cy, cz, rx, rz, thick, tiltZ = 0.08) {
  const bx = Math.ceil(rx) + 1;
  const bz = Math.ceil(rz) + 1;
  // Thick calcified fungal stipe anchoring cap firmly to the chitin back
  for (let sy = -5; sy <= 0; sy += 1) {
    const rStipe = 2.0 + Math.abs(sy) * 0.25;
    paintEllipsoid(
      g,
      cx,
      cy + sy,
      cz,
      rStipe,
      1.2,
      rStipe,
      (x, y, z) => (((x + z) & 1) === 0 ? PAL.capDeep : PAL.capTeal),
      1
    );
  }
  // Layered hard-surface domed shelf cap with luminous gill underside
  for (let dz = -bz; dz <= bz; dz += 1) {
    for (let dx = -bx; dx <= bx; dx += 1) {
      const ang = Math.atan2(dz, dx);
      const wave = 1.0 + Math.sin(ang * 7) * 0.09;
      const ell = Math.hypot(dx / (rx * wave), dz / (rz * wave));
      if (ell > 1.0) continue;

      const tiltOff = Math.round(dz * tiltZ);
      const dome = Math.round(Math.pow(Math.max(0, 1 - ell * ell), 0.72) * thick);
      const baseY = Math.round(cy) + tiltOff;
      const topY = baseY + dome + 1;

      for (let y = baseY; y <= topY; y += 1) {
        const px = Math.round(cx) + dx;
        const pz = Math.round(cz) + dz;
        if (y < 0 || !g.inBounds(px, y, pz)) continue;

        if (y === baseY) {
          // Luminous radial fungal gills under the cap rim
          const isGill = Math.abs(Math.sin(ang * 10)) > 0.45 && ell > 0.35;
          if (isGill) {
            g.set(px, y, pz, ell > 0.76 ? PAL.glowCyan : PAL.glowViolet, 'emissive_rune');
          } else {
            g.set(px, y, pz, PAL.capDeep, 'scale');
          }
        } else if (y === topY) {
          // Top calcified violet-teal cap surface with glowing margin spots
          const isSpot = ell > 0.55 && ell < 0.82 && ((Math.abs(dx * 3 + dz * 5) % 11) === 0);
          if (isSpot) {
            g.set(px, y, pz, PAL.glowCore, 'emissive_rune');
          } else if (ell > 0.84) {
            g.set(px, y, pz, ((dx + dz) & 1) === 0 ? PAL.capRim : PAL.capTeal, 'scale');
          } else if (ell > 0.45) {
            g.set(px, y, pz, ((dx + dz) & 1) === 0 ? PAL.capPlum : PAL.capViolet, 'scale');
          } else {
            g.set(px, y, pz, ((dx + dz) & 2) === 0 ? PAL.capDeep : PAL.capViolet, 'scale');
          }
        } else {
          g.set(px, y, pz, PAL.capDeep, 'scale');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  g.materialKeys = ['scale'];
  g._matIndexByKey = new Map([['scale', 1]]);

  // =========================================================================
  // 1. HEAVY INK-BLACK CHITIN FEMUR & ARTICULATED ELBOW JOINT (Grounded y = 0)
  // =========================================================================
  // Grounded rear raptorial femur segment (z = 8..34, y = 0..17) with armored overlapping plates
  for (let z = 8; z <= 34; z += 1) {
    const u = (z - 8) / 26; // 0 = rear severed joint, 1 = massive elbow knuckle
    const halfW = 5.0 + Math.sin(u * Math.PI * 0.85) * 4.5 + u * 1.5;
    const baseY = 0;
    const topY = Math.round(10.0 + u * 12.5 + Math.sin(u * Math.PI) * 3.0);
    const segRidge = ((z - 8) % 6 === 0) ? 1 : 0;

    for (let dx = -12; dx <= 12; dx += 1) {
      const nx = Math.abs(dx) / (halfW + segRidge * 0.7);
      if (nx > 1.0) continue;

      const archTop = Math.round(topY - nx * nx * 5.0 + segRidge);
      for (let y = baseY; y <= archTop; y += 1) {
        const px = CX + dx;
        if (!g.inBounds(px, y, z)) continue;

        const isShell = y >= archTop - 1 || nx > 0.82;
        const isVein = isShell && Math.abs(Math.abs(dx) - Math.round(halfW * 0.45)) <= 0 && (z % 2 === 0);
        if (isVein && y > 3) {
          g.set(px, y, z, (z % 4 === 0) ? PAL.glowViolet : PAL.glowCyan, 'emissive_rune');
        } else if (y === archTop) {
          const col = segRidge ? PAL.chitinSheen : (((dx + z) & 2) === 0 ? PAL.chitinMid : PAL.chitinDeep);
          g.set(px, y, z, col, 'scale');
        } else if (isShell) {
          g.set(px, y, z, ((y + z) & 1) === 0 ? PAL.chitinDeep : PAL.chitinBlack, 'scale');
        } else {
          g.set(px, y, z, PAL.chitinBlack, 'scale');
        }
      }
    }
  }

  // Hollow out rear severed joint socket cleanly via g.clear() for anatomical realism
  for (let z = 8; z <= 12; z += 1) {
    for (let y = 3; y <= 8; y += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        if (Math.hypot(dx / 3.2, (y - 5.5) / 2.6) <= 1.0) {
          g.clear(CX + dx, y, z);
        }
      }
    }
  }

  // Massive armored dorsal elbow knuckle & spur crests (z = 26..36, y = 12..29)
  paintEllipsoid(
    g,
    CX,
    18,
    31,
    10.5,
    10.5,
    7.5,
    (x, y, z, dx, dy) => {
      if (dy > 6 && Math.abs(dx) <= 2) return PAL.chitinSheen;
      return ((x + y + z) & 2) === 0 ? PAL.chitinMid : PAL.chitinDeep;
    },
    1
  );

  // =========================================================================
  // 2. GIANT CURVED RAPTORIAL SCYTHE BLADE WITH METALLIC RAZOR EDGE (z = 28..63)
  // =========================================================================
  const bladeSteps = 68;
  for (let s = 0; s <= bladeSteps; s += 1) {
    const u = s / bladeSteps; // 0 = elbow root, 1 = curved needle tip
    // Sweeping crescent spine rising high over the elbow then plunging forward to tip
    const zSpine = 30.0 + u * 33.0;
    const ySpine = 24.0 + Math.sin(u * Math.PI * 0.78) * 11.0 - Math.pow(u, 2.2) * 24.0;
    const bladeDepth = Math.max(1.8, (1 - Math.pow(u, 1.5)) * 12.5);
    const halfThick = Math.max(1.0, (1 - u * 0.85) * 4.4);

    // Sawtooth ventral serrations along the inner concave cutting edge
    const serration = (u > 0.14 && u < 0.86) ? (Math.sin(u * Math.PI * 16) > 0.35 ? 1.8 : 0) : 0;
    const totalDepth = bladeDepth + serration;

    const iz = Math.round(zSpine);
    for (let d = 0; d <= Math.ceil(totalDepth); d += 1) {
      const v = d / Math.max(1, totalDepth); // 0 = thick dorsal chitin spine, 1 = razor inner edge
      const iy = Math.round(ySpine - d);
      if (iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) continue;

      // Cross-section tapers sharply from thick chitin spine to razor-thin forged edge
      const localHalfX = v < 0.48
        ? Math.max(1, Math.round(halfThick * (1 - v * 0.55)))
        : Math.max(0, Math.round(halfThick * 0.72 * (1 - v) / 0.52));

      for (let dx = -localHalfX; dx <= localHalfX; dx += 1) {
        const px = CX + dx;
        if (!g.inBounds(px, iy, iz)) continue;

        if (v >= 0.64) {
          // Forged silver-grey razor cutting bevel & serrations (metallic_forged)
          const col = v >= 0.88
            ? PAL.bladeBright
            : (v >= 0.76 ? PAL.bladeEdge : ((iy + iz) & 1) === 0 ? PAL.bladeMid : PAL.bladeDark);
          g.set(px, iy, iz, col, 'forged_metal');
        } else if (v >= 0.44 && v <= 0.58 && Math.abs(dx) === localHalfX && u < 0.88) {
          // Recessed luminous violet-cyan fungal mycelium fuller groove
          const isPulse = ((s + d) % 4 === 0);
          g.set(px, iy, iz, isPulse ? PAL.glowCore : (s % 2 === 0 ? PAL.glowCyan : PAL.glowViolet), isPulse ? 'emissive_rune' : 'glass');
        } else {
          // Dorsal ink-black chitin spine armor
          const col = d <= 1
            ? PAL.chitinSheen
            : (Math.abs(dx) === localHalfX ? PAL.chitinMid : PAL.chitinDeep);
          g.set(px, iy, iz, col, 'scale');
        }
      }
    }
  }

  // Forward chitin ground-prop talon under the lower curve so the scythe rests stably with dual-point contact
  for (let y = 0; y <= 14; y += 1) {
    const t = y / 14;
    const zPos = Math.round(35 + t * 4);
    const rad = 2.8 - t * 1.1;
    paintEllipsoid(
      g,
      CX,
      y,
      zPos,
      rad,
      1.1,
      rad,
      (x, py) => (py < 3 ? PAL.bladeEdge : PAL.chitinDeep),
      y < 3 ? 'forged_metal' : 'scale'
    );
  }

  // =========================================================================
  // 3. HARDENED PARASITIC GLOOMFUNGUS CAPS & SPORE-CYST NODES (y = 18..43)
  // =========================================================================
  // Tier 1: Sovereign crown gloomfungus cap crowning the elbow knuckle
  paintFungusCap(g, CX - 1, 31, 32, 11.0, 10.5, 7.5, -0.06);
  // Tier 2: Mid-blade forward shelf cap
  paintFungusCap(g, CX + 4, 34, 42, 7.5, 7.0, 5.5, 0.1);
  // Tier 3: Left-flank secondary shelf cap
  paintFungusCap(g, CX - 7, 24, 24, 6.8, 6.5, 4.8, -0.12);
  // Tier 4: Rear dorsal lower cap
  paintFungusCap(g, CX + 3, 21, 17, 6.0, 5.8, 4.2, -0.08);

  // Translucent glowing spore-cyst ridge nodes clustered around the mycelium roots
  const sporeNodes = [
    [CX + 7, 23, 30, 2.4],
    [CX - 8, 19, 34, 2.3],
    [CX + 5, 29, 37, 2.1],
    [CX - 5, 16, 16, 2.2],
    [CX + 6, 15, 22, 2.0],
    [CX - 3, 29, 46, 1.8],
  ];
  for (const [sx, sy, sz, sr] of sporeNodes) {
    paintEllipsoid(
      g,
      sx,
      sy,
      sz,
      sr,
      sr * 1.1,
      sr,
      (x, y, z, dx, dy, dz, d) => {
        if (d < 0.35) return PAL.glowCore;
        if (dy > 0) return PAL.glowCyan;
        return ((x + z) & 1) === 0 ? PAL.glowViolet : PAL.sporeDeep;
      },
      'glass'
    );
  }

  // =========================================================================
  // 4. HUNTER'S FORGED BRONZE CLAMPING COLLAR & HOLLOW MOORING RING
  // =========================================================================
  // Riveted bronze band & dark leather wrap clasping the femur shaft (z = 19..23)
  for (let z = 19; z <= 23; z += 1) {
    const isBronzeEdge = z === 19 || z === 23;
    const isCenterBand = z === 21;
    for (let dx = -10; dx <= 10; dx += 1) {
      for (let y = 0; y <= 20; y += 1) {
        const px = CX + dx;
        if (!g.inBounds(px, y, z)) continue;
        // Wrap directly over outer shell boundary
        const nx = Math.abs(dx) / 9.6;
        const ny = (y - 9) / 9.8;
        const r = Math.hypot(nx, ny);
        if (r >= 0.88 && r <= 1.08) {
          if (isBronzeEdge || isCenterBand) {
            const isRivet = isCenterBand && (y === 9 || Math.abs(dx) === 6);
            const col = isRivet ? PAL.brassBright : (isBronzeEdge ? PAL.bronzeDark : PAL.bronzeMid);
            g.set(px, y, z, col, 'forged_metal');
          } else {
            g.set(px, y, z, PAL.leatherDark, 'fur');
          }
        }
      }
    }
  }

  // Side forged-bronze trophy mooring ring bolted to the left flank of the bronze collar (hollow via g.clear())
  const ringX = CX - 11;
  const ringY = 8;
  const ringZ = 21;
  g.box(CX - 10, 7, 20, ringX, 9, 22, PAL.bronzeMid, 'forged_metal');
  for (let dy = -3; dy <= 3; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      const r = Math.hypot(dy, dz);
      const py = ringY + dy;
      const pz = ringZ + dz;
      if (py < 0 || !g.inBounds(ringX, py, pz)) continue;
      if (r >= 1.8 && r <= 3.3) {
        const col = r > 2.7 ? PAL.brassBright : ((dy + dz) & 1) === 0 ? PAL.bronzeMid : PAL.bronzeDark;
        g.set(ringX, py, pz, col, 'forged_metal');
      } else if (r < 1.8) {
        g.clear(ringX, py, pz);
      }
    }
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
  name: '幽菌镰虫菌脉镰刃甲素材',
  nameEn: 'Gloomfungus Scythebug Part',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'scale') {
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
