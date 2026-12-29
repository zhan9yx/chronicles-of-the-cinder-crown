import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_stormquartz_faceted_maul';

// 雷晶八棱锤 (Stormquartz Eight-Facet Maul)
// Two-handed clockwork-relic warhammer (~1.30m): brass capacitor butt-cap,
// insulated rubberwood haft spiralled with fine copper induction wire and
// machined brass collars, octagonal violet-cyan Stormquartz prism core locked
// by 4 heavy riveted clockwork brass talon claws, twin forged-steel conductor
// striking faces, and a radiating crystal shard crown.

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'maul', 'warhammer', 'hammer', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 1.30, 0.24]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.46, 1.30, 0.24]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'weapon_rack_or_surface',
  interactionSockets: Object.freeze([]),
});

const C = {
  // Forged conductor steel
  steelBright: 0xe6eef7,
  steelLight: 0xb0bcc9,
  steelMid: 0x6e7a8a,
  steelDark: 0x455061,
  steelShadow: 0x2c3340,

  // Clockwork brass claws & collars
  brassHi: 0xf0c762,
  brassMain: 0xd6a642,
  brassMid: 0xb0842a,
  brassDeep: 0x8a641e,
  brassShadow: 0x5e4212,

  // Copper induction wire & conduits
  copperHi: 0xe39054,
  copperMain: 0xc87438,
  copperDeep: 0x9c5222,

  // Faceted Stormquartz crystal & lightning core
  arcGlow: 0x74ecff,
  arcCore: 0x38bdf8,
  quartzHi: 0xa78bfa,
  quartzBright: 0x7c3aed,
  quartzMain: 0x5c4ce6,
  quartzDeep: 0x4c1d95,
  quartzShadow: 0x311466,

  // Insulated rubberwood haft & rubberized leather grips
  woodHi: 0x826346,
  woodMain: 0x6b4e38,
  woodDark: 0x573e2b,
  gripHi: 0x5e473d,
  gripMid: 0x4a3830,
  gripDark: 0x332620,
};

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : ENTRY_ID;
  const lod = Number.isFinite(ctx.lod) ? ctx.lod : 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const VS = 1 / 80; // 0.0125m per voxel; y = 0..103 => ~1.30m
  const W = 42;
  const H = 106;
  const D = 24;
  const cx = 21;
  const cz = 12;

  const g = _w7CraftPaint(grid(W, H, D, VS));

  const put = (x, y, z, color, channel = 'opaque_voxel') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    if (channel && channel !== 'opaque_voxel') {
      g.set(ix, iy, iz, color, channel);
    } else {
      g.set(ix, iy, iz, color);
    }
  };

  // =========================================================================
  // 1. BRASS CAPACITOR BUTT-CAP & ARC-CELL POMMEL (y = 0..10) — Grounded at y = 0
  // =========================================================================
  for (let y = 0; y <= 10; y++) {
    let rad = 3.2;
    if (y === 0) rad = 2.6;
    else if (y === 1) rad = 3.2;
    else if (y >= 2 && y <= 6) rad = 4.2;
    else if (y === 7 || y === 8) rad = 3.5;
    else rad = 2.9;

    const rLim = Math.ceil(rad);
    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;

        // Glowing arc-cell discharge slits on cardinal faces (y = 3..5)
        const onSlit = y >= 3 && y <= 5 && ((Math.abs(dx) <= 1 && Math.abs(dz) === 4) || (Math.abs(dz) <= 1 && Math.abs(dx) === 4));
        if (onSlit) {
          put(cx + dx, y, cz + dz, y === 4 ? C.arcGlow : C.arcCore, 'emissive_rune');
          continue;
        }

        let col = C.brassMain;
        if (y === 0) col = C.brassShadow;
        else if (y === 2 || y === 6 || y === 9) col = C.brassHi;
        else if (y === 7 || y === 8) col = (dx + dz) % 2 === 0 ? C.copperMain : C.copperDeep;
        else col = dx < 0 ? C.brassMain : C.brassMid;
        put(cx + dx, y, cz + dz, col, 'brass');
      }
    }
  }

  // =========================================================================
  // 2. INSULATED RUBBERWOOD HAFT, COPPER WIRE COILS & BRASS COLLARS (y = 11..74)
  // =========================================================================
  const collarRanges = [
    [30, 32],
    [39, 41],
    [59, 61],
    [70, 73],
  ];

  for (let y = 11; y <= 74; y++) {
    const inCollar = collarRanges.some(([a, b]) => y >= a && y <= b);
    const inGrip = (y >= 11 && y <= 29) || (y >= 42 && y <= 58);
    const rad = inCollar ? 3.2 : (inGrip ? 2.65 : 2.35);
    const rLim = Math.ceil(rad);

    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad) continue;

        if (inCollar) {
          const isRim = y === 30 || y === 32 || y === 39 || y === 41 || y === 59 || y === 61 || y === 70 || y === 73;
          const col = isRim ? C.brassHi : ((Math.abs(dx) + Math.abs(dz)) % 2 === 0 ? C.brassMain : C.brassDeep);
          put(cx + dx, y, cz + dz, col, 'brass');
          continue;
        }

        if (inGrip) {
          // Spiral fine copper induction wire wound over dark rubberized leather
          const ang = Math.atan2(dz, dx);
          const spiral = ((y * 0.95 + ang * 1.15) % 3.0 + 3.0) % 3.0;
          if (oct > rad - 0.85 && spiral < 0.65) {
            put(cx + dx, y, cz + dz, dx < 0 ? C.copperHi : C.copperMain, 'brass');
          } else {
            const col = spiral > 2.3 ? C.gripDark : (dx < 0 ? C.gripHi : C.gripMid);
            put(cx + dx, y, cz + dz, col, 'fur');
          }
          continue;
        }

        // Turned insulated rubberwood shaft with subtle copper conduit wire on ±x
        if (y >= 62 && y <= 69 && Math.abs(dx) === 2 && dz === 0) {
          put(cx + dx, y, cz + dz, C.copperHi, 'brass');
          continue;
        }
        const grain = Math.abs(dx * 3 + Math.floor(y / 3) + dz * 2) % 4;
        const col = grain === 0 ? C.woodHi : (grain === 3 ? C.woodDark : C.woodMain);
        put(cx + dx, y, cz + dz, col, 'timber');
      }
    }
  }

  // =========================================================================
  // 3. OCTAGONAL STORMQUARTZ PRISM CORE (x = cx ± 12, y = 74..94, z = cz ± 7)
  // =========================================================================
  const headCy = 84;
  for (let dx = -12; dx <= 12; dx++) {
    for (let dy = -10; dy <= 10; dy++) {
      for (let dz = -7; dz <= 7; dz++) {
        // Eight-faceted octagonal cross-section in YZ plane
        const octYZ = Math.max(Math.abs(dy) / 9.8, Math.abs(dz) / 7.2, (Math.abs(dy) / 9.8 + Math.abs(dz) / 7.2) * 0.72);
        if (octYZ > 1.0) continue;

        // Slight chamfer at crystal ends near the conductor housings
        if (Math.abs(dx) >= 11 && octYZ > 0.88) continue;

        const y = headCy + dy;
        const isCoreVein = Math.abs(dy) <= 3 && Math.abs(dz) <= 3 && Math.abs(dx) <= 9;
        const isArcStreak = Math.abs(dy - Math.round(Math.sin(dx * 0.55) * 2.2)) <= 1 && Math.abs(dz) >= 5 && Math.abs(dx) <= 8;

        if (isCoreVein || isArcStreak) {
          const bright = Math.abs(dy) <= 1 || isArcStreak;
          put(cx + dx, y, cz + dz, bright ? C.arcGlow : C.arcCore, 'emissive_rune');
        } else {
          // Faceted violet-indigo quartz shading by facet normal
          const onFacetEdge = Math.abs(octYZ - 0.96) < 0.08 && (Math.abs(dy) === 9 || Math.abs(dz) === 7 || Math.abs(Math.abs(dy) - Math.abs(dz)) <= 2);
          let col = C.quartzMain;
          if (onFacetEdge) col = C.quartzHi;
          else if (dy > 4) col = C.quartzBright;
          else if (dy < -4) col = C.quartzShadow;
          else if ((dx + dy + dz) % 4 === 0) col = C.quartzDeep;
          put(cx + dx, y, cz + dz, col, 'glass');
        }
      }
    }
  }

  // =========================================================================
  // 4. CLOCKWORK BRASS UNDER-YOKE & 4 RIVETED TALON LOCKING CLAWS (y = 72..96)
  // =========================================================================
  // Heavy cast-brass under-yoke cradling the prism base (y = 72..75)
  for (let y = 72; y <= 75; y++) {
    const halfX = y === 72 ? 5 : 10;
    const halfZ = y === 72 ? 4 : 5;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        const col = y === 75 ? C.brassHi : (Math.abs(dz) === halfZ ? C.brassMain : C.brassDeep);
        put(cx + dx, y, cz + dz, col, 'brass');
      }
    }
  }

  // 4 arched clockwork brass talon claws wrapping ±z faces at x = cx ± 6..9
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      // Vertical gripping arm along ±z face (y = 74..94)
      for (let y = 74; y <= 94; y++) {
        const t = (y - 74) / 20;
        const archOut = Math.sin(t * Math.PI) * 1.4;
        const zOuter = cz + sz * (7.2 + archOut);
        const xCenter = cx + sx * (6.5 + (1 - Math.sin(t * Math.PI)) * 1.5);

        for (let ddx = -1; ddx <= 1; ddx++) {
          for (let ddz = -1; ddz <= 0; ddz++) {
            const zPos = zOuter + sz * ddz;
            // Gear-tooth notches on outer claw spine
            const isBolt = (y === 78 || y === 84 || y === 90) && ddx === 0 && ddz === 0;
            let col = ddz === 0 ? C.brassMain : C.brassDeep;
            if (isBolt) col = C.copperHi;
            else if (ddx === 0 && ddz === 0) col = C.brassHi;
            put(xCenter + ddx, y, zPos, col, 'brass');
          }
        }
      }

      // Hooked talon tip clamping over the top crystal facet (y = 94..96)
      for (let s = 0; s <= 5; s++) {
        const zHook = cz + sz * (7.2 - s * 0.9);
        const yHook = 94.5 + Math.sin((s / 5) * Math.PI) * 1.3;
        for (let ddx = -1; ddx <= 1; ddx++) {
          put(cx + sx * 7 + ddx, yHook, zHook, ddx === 0 ? C.brassHi : C.brassMid, 'brass');
          put(cx + sx * 7 + ddx, yHook - 1, zHook, C.brassDeep, 'brass');
        }
      }
    }

    // Horizontal brass tie-strap connecting front and back claws across the crystal shoulder (y = 83..85)
    for (let dz = -7; dz <= 7; dz++) {
      put(cx + sx * 10, 84, cz + dz, C.brassHi, 'brass');
      put(cx + sx * 10, 83, cz + dz, C.brassDeep, 'brass');
      put(cx + sx * 10, 85, cz + dz, C.brassDeep, 'brass');
    }
  }

  // Central steel spine tie-bar anchoring both conductor heads through the crystal
  for (let dx = -14; dx <= 14; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dz = -2; dz <= 2; dz++) {
        if (Math.abs(dy) === 2 && Math.abs(dz) === 2) continue;
        if (Math.abs(dx) <= 10) continue; // keep crystal core visible inside
        put(cx + dx, headCy + dy, cz + dz, C.steelDark, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 5. TWIN FORGED-STEEL CONDUCTOR STRIKING FACES (±x ends, x = cx ± 12..18)
  // =========================================================================
  for (const s of [-1, 1]) {
    // Stepped octagonal conductor housing (local ox = 12..16)
    for (let ox = 12; ox <= 16; ox++) {
      const ix = cx + s * ox;
      const isArcSeam = ox === 15;
      const maxY = ox === 12 ? 8.2 : (ox === 16 ? 8.8 : 7.8);
      const maxZ = ox === 12 ? 6.4 : (ox === 16 ? 6.8 : 6.0);

      for (let dy = -9; dy <= 9; dy++) {
        for (let dz = -7; dz <= 7; dz++) {
          const oct = Math.max(Math.abs(dy) / maxY, Math.abs(dz) / maxZ, (Math.abs(dy) / maxY + Math.abs(dz) / maxZ) * 0.72);
          if (oct > 1.0) continue;

          if (isArcSeam && oct > 0.84) {
            put(ix, headCy + dy, cz + dz, (dy + dz) % 2 === 0 ? C.arcGlow : C.arcCore, 'emissive_rune');
            continue;
          }

          let col = C.steelDark;
          let mk = 'forged_metal';
          if (ox === 12) {
            if (oct > 0.85) {
              col = C.brassMain;
              mk = 'brass';
            } else {
              col = C.steelShadow;
            }
          } else if (ox === 16) col = oct > 0.82 ? C.steelLight : C.steelMid;
          else col = (Math.abs(dy) === 0 || Math.abs(dz) === 0) ? C.steelMid : C.steelDark;
          put(ix, headCy + dy, cz + dz, col, mk);
        }
      }
    }

    // Bright forged-steel waffle impact crown (ox = 17..18)
    for (let ox = 17; ox <= 18; ox++) {
      const ix = cx + s * ox;
      const maxY = ox === 17 ? 7.6 : 6.2;
      const maxZ = ox === 17 ? 5.8 : 4.8;
      for (let dy = -8; dy <= 8; dy++) {
        for (let dz = -6; dz <= 6; dz++) {
          const oct = Math.max(Math.abs(dy) / maxY, Math.abs(dz) / maxZ, (Math.abs(dy) / maxY + Math.abs(dz) / maxZ) * 0.72);
          if (oct > 1.0) continue;

          // Sculpted impact studs on outermost striking face (ox = 18)
          if (ox === 18 && (Math.abs(dy) % 3 === 1 || Math.abs(dz) % 3 === 1)) continue;

          const col = ox === 18 ? C.steelBright : (oct > 0.82 ? C.steelBright : C.steelLight);
          put(ix, headCy + dy, cz + dz, col, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 6. RADIATING STORMQUARTZ CRYSTAL SPIRE CROWN (y = 94..103)
  // =========================================================================
  // Central cyan-violet lightning prism spire (y = 94..103)
  for (let y = 94; y <= 103; y++) {
    const t = (y - 94) / 9;
    const rad = 3.2 * (1 - t * 0.82);
    const rLim = Math.ceil(rad);
    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > rad * 1.25) continue;
        const isTip = t > 0.55 || (dx === 0 && dz === 0);
        const col = isTip ? (t > 0.75 ? C.arcGlow : C.arcCore) : (dx < 0 ? C.quartzHi : C.quartzBright);
        put(cx + dx, y, cz + dz, col, isTip ? 'emissive_rune' : 'glass');
      }
    }
  }

  // Two angled flanking violet quartz shards emerging from top crystal shoulders
  for (const sx of [-1, 1]) {
    for (let s = 0; s <= 10; s++) {
      const t = s / 10;
      const sxPos = cx + sx * (4.0 + t * 4.2);
      const syPos = 93.5 + t * 6.8;
      const szPos = cz + sx * (1.0 + t * 1.8);
      const rad = 2.0 * (1 - t * 0.78);
      const rLim = Math.ceil(rad);
      for (let dx = -rLim; dx <= rLim; dx++) {
        for (let dy = -rLim; dy <= rLim; dy++) {
          for (let dz = -rLim; dz <= rLim; dz++) {
            if (dx * dx + dy * dy + dz * dz > rad * rad) continue;
            const col = t > 0.72 ? C.quartzHi : (dy > 0 ? C.quartzBright : C.quartzDeep);
            put(sxPos + dx, syPos + dy, szPos + dz, col, 'glass');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(entryId, g, finishOpts, { atomicSpec, furnishingMeta, groundOffsetY: 0 });
}

export default { atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'metal') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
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

export const entryId = 'c9_wpn_stormquartz_faceted_maul';
