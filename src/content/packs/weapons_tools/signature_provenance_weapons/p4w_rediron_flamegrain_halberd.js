import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_rediron_flamegrain_halberd';

// 赤铁火纹戟 (Red-Iron Flamegrain Halberd)
// Two-handed forged polearm (~2.30m): faceted brass counterweight butt-cap,
// seasoned white-ash pole with dual leather grips and crossed wrought-iron
// langet straps, cast-brass socket block with forge-ember rune inlay, wide
// crescent acid-etched flame-Damascus axe blade with gothic cutout, rear
// downward-curving armor-piercing beak fluke, and tall top thrusting pike.

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'halberd', 'polearm', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.50, 2.30, 0.15]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.50, 2.30, 0.15]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'weapon_rack_or_surface',
  interactionSockets: Object.freeze([]),
});

const C = {
  // Honed steel & dark wrought iron
  edgeBright: 0xf4eee8,
  bevelLight: 0xc2b8b0,
  metalMid: 0x736a65,
  ironMid: 0x524a47,
  ironDark: 0x383230,
  ironShadow: 0x24201f,

  // Acid-etched red-iron flame-Damascus steel
  flameHi: 0xe66f38,
  redIron: 0xd4582a,
  redMid: 0xb0421c,
  deepFlame: 0x873014,
  flameShadow: 0x542214,

  // Forge-ember rune inlay
  emberGlow: 0xffd269,
  emberCore: 0xf08c24,

  // Cast brass hardware
  brassHi: 0xe3bc5b,
  brassMain: 0xc99c3c,
  brassMid: 0x9c7526,
  brassDeep: 0x6e5118,

  // Seasoned white-ash pole
  ashHi: 0xbd9f75,
  ashMain: 0xa88a62,
  ashMid: 0x8c704c,
  ashDeep: 0x70583b,

  // Stitched oxblood-brown leather grips
  leatherHi: 0x69402e,
  leatherMid: 0x523224,
  leatherDark: 0x3b2218,
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : ENTRY_ID;
  const lod = Number.isFinite(ctx.lod) ? ctx.lod : 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const VS = 1 / 80; // 0.0125m per voxel; y = 0..183 => ~2.30m
  const W = 54;
  const H = 186;
  const D = 18;
  const cx = 24;
  const cz = 9;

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
  // 1. BRASS & IRON COUNTERWEIGHT BUTT-CAP (y = 0..14) — Grounded at y = 0
  // =========================================================================
  for (let y = 0; y <= 14; y++) {
    let rad = 2.4;
    if (y <= 1) rad = 2.0;
    else if (y <= 4) rad = 2.6 + (y - 2) * 0.35;
    else if (y <= 8) rad = 3.3;
    else if (y <= 11) rad = 2.7;
    else rad = 2.4;

    const rLim = Math.ceil(rad);
    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        // Octagonal chamfered cross-section
        const dist = Math.hypot(dx, dz);
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);
        if (oct > rad || dist > rad + 0.35) continue;

        let col = C.brassMain;
        if (y === 0) col = C.ironDark;
        else if (y === 5 || y === 8 || y === 12) col = C.brassHi;
        else if (y >= 12) col = (dx + dz) % 2 === 0 ? C.ironMid : C.ironDark;
        else col = dx < 0 ? C.brassMain : C.brassMid;
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 2. SEASONED WHITE-ASH POLE, DUAL LEATHER GRIPS & CROSSED LANGETS (y = 15..147)
  // =========================================================================
  for (let y = 15; y <= 147; y++) {
    const inGrip1 = y >= 38 && y <= 60;
    const inGrip2 = y >= 82 && y <= 104;
    const inGrip = inGrip1 || inGrip2;
    const isGripRing = y === 38 || y === 60 || y === 82 || y === 104;
    const hasLangets = y >= 105 && y <= 147;

    const rad = inGrip ? 2.65 : 2.15;
    const rLim = 3;

    for (let dx = -rLim; dx <= rLim; dx++) {
      for (let dz = -rLim; dz <= rLim; dz++) {
        const oct = Math.max(Math.abs(dx), Math.abs(dz), (Math.abs(dx) + Math.abs(dz)) * 0.72);

        // Crossed wrought-iron langet straps extending slightly past the pole on ±x and ±z
        if (hasLangets && ((Math.abs(dx) <= 1 && Math.abs(dz) === 2) || (Math.abs(dz) <= 1 && Math.abs(dx) === 2))) {
          const isStud = (y % 8 === 0) && (dx === 0 || dz === 0);
          put(cx + dx, y, cz + dz, isStud ? C.brassHi : ((y % 3 === 0) ? C.ironMid : C.ironDark), 'metallic_forged');
          continue;
        }

        if (oct > rad) continue;

        if (isGripRing) {
          put(cx + dx, y, cz + dz, (dx + dz) % 2 === 0 ? C.brassHi : C.brassMain, 'metallic_forged');
          continue;
        }

        if (inGrip) {
          const ang = Math.atan2(dz, dx);
          const wrap = ((y * 0.9 + ang * 1.3) % 3.4 + 3.4) % 3.4;
          let col = C.leatherMid;
          if (wrap < 0.7) col = C.leatherDark;
          else if (wrap > 2.65 && dx <= 0) col = C.leatherHi;
          put(cx + dx, y, cz + dz, col);
          continue;
        }

        // Seasoned white-ash woodgrain
        const grain = Math.abs(Math.round(dx * 3 + Math.floor(y / 4) + dz * 2)) % 4;
        let col = C.ashMain;
        if (grain === 0 && dx <= 0) col = C.ashHi;
        else if (grain === 2) col = C.ashMid;
        else if (grain === 3) col = C.ashDeep;
        put(cx + dx, y, cz + dz, col);
      }
    }
  }

  // =========================================================================
  // 3. CAST-BRASS HALBERD SOCKET BLOCK & FORGE-EMBER MEDALLION (y = 122..148)
  // =========================================================================
  for (let y = 122; y <= 148; y++) {
    const isFlange = y <= 124 || y >= 146;
    const halfX = isFlange ? 4 : 3;
    const halfZ = isFlange ? 5 : 4;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        let col = C.brassMain;
        if (isFlange) {
          col = (Math.abs(dz) === halfZ || Math.abs(dx) === halfX) ? C.brassHi : C.brassMid;
        } else if (Math.abs(dz) === halfZ) {
          col = (y % 4 === 0) ? C.brassHi : C.brassMain;
        } else {
          col = C.brassDeep;
        }
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // Diamond forge-ember rune medallion on both ±z cheeks (y = 131..139)
  for (let side of [-1, 1]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const manh = Math.abs(dx) + Math.abs(dy);
        if (manh > 4) continue;
        const z = cz + side * 5;
        if (manh <= 2) {
          const col = manh <= 1 ? C.emberGlow : C.emberCore;
          put(cx + dx, 135 + dy, z, col, 'emissive_rune');
        } else {
          put(cx + dx, 135 + dy, z, C.ironDark, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 4. CRESCENT FLAME-DAMASCUS AXE BLADE (+x side, y = 112..156)
  // =========================================================================
  for (let y = 112; y <= 156; y++) {
    const u = (y - 134) / 22; // -1 at lower crescent horn -> +1 at upper crescent horn
    // Broad sweeping crescent cutting edge bulging forward on +x, flaring at horns
    const outerX = cx + 18.5 + (1 - u * u) * 3.8 + Math.pow(Math.abs(u), 2.2) * 4.5;

    // Inner contour: twin neck struts connecting to socket with a gothic cutout window
    let innerX;
    if (y >= 131 && y <= 137) {
      innerX = cx + 10.5; // pierced gothic cutout window in center of axe neck
    } else if (y >= 123 && y <= 145) {
      innerX = cx + 3.0; // sturdy upper & lower neck struts into socket
    } else if (y < 123) {
      const bt = (123 - y) / 11;
      innerX = cx + 4.0 + Math.pow(bt, 0.85) * 14.5;
    } else {
      const tt = (y - 145) / 11;
      innerX = cx + 4.0 + Math.pow(tt, 0.85) * 14.5;
    }

    const xMin = Math.floor(innerX);
    const xMax = Math.ceil(outerX);

    for (let ix = xMin; ix <= xMax; ix++) {
      const fromEdge = outerX - ix;

      // Cross-section taper: 1-voxel razor edge -> 3-voxel bevel -> 5-voxel cheek near socket
      let halfZ;
      if (fromEdge <= 1.2) {
        halfZ = 0;
      } else if (fromEdge <= 3.6) {
        halfZ = 1;
      } else if (ix <= cx + 9 && y >= 124 && y <= 144) {
        halfZ = 2;
      } else {
        halfZ = 1;
      }

      // Sinusoidal acid-etched flame-Damascus grain bands
      const wave = Math.sin(y * 0.34 + ix * 0.42 + Math.sin(y * 0.14) * 1.8);

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        let col = C.redIron;
        if (fromEdge <= 1.2) {
          col = C.edgeBright;
        } else if (fromEdge <= 2.8) {
          col = C.bevelLight;
        } else if (fromEdge <= 4.2) {
          col = wave > 0 ? C.flameHi : C.redIron;
        } else if (ix <= cx + 5) {
          col = Math.abs(dz) === halfZ ? C.ironMid : C.ironDark;
        } else {
          if (wave > 0.52) col = C.flameHi;
          else if (wave > 0.05) col = C.redIron;
          else if (wave > -0.45) col = C.redMid;
          else if (wave > -0.78) col = C.deepFlame;
          else col = C.flameShadow;
        }
        put(ix, y, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 5. REAR DOWNWARD-CURVING ARMOR-PIERCING FLUKE BEAK (-x side, y = 124..143)
  // =========================================================================
  for (let s = 0; s <= 32; s++) {
    const t = s / 32;
    // Sweep backward along -x and hook downward to a piercing war-pick point
    const bx = cx - 3.0 - t * 15.5;
    const by = 140.5 - Math.pow(t, 1.65) * 14.5;
    const halfY = 3.2 * (1 - t * 0.78);
    const halfZ = t > 0.72 ? 0.5 : (t > 0.35 ? 1.2 : 1.8);

    const yLim = Math.ceil(halfY);
    const zLim = Math.round(halfZ);
    for (let dy = -yLim; dy <= yLim; dy++) {
      for (let dz = -zLim; dz <= zLim; dz++) {
        if (Math.abs(dy) / Math.max(0.5, halfY) + Math.abs(dz) / Math.max(0.5, halfZ + 0.5) > 1.35) continue;
        let col = C.ironDark;
        if (t > 0.78) {
          col = C.edgeBright;
        } else if (dy <= -yLim + 1) {
          col = C.bevelLight; // honed underside hook edge
        } else if (dy === 0 && Math.abs(dz) === zLim) {
          col = C.redIron; // raised red-iron central spine rib
        } else if (dy > 0) {
          col = C.deepFlame;
        } else {
          col = C.ironMid;
        }
        put(bx, by + dy, cz + dz, col, 'metallic_forged');
      }
    }
  }

  // =========================================================================
  // 6. TALL DOUBLE-EDGED FLAME-RIDGED TOP THRUSTING PIKE (y = 148..183)
  // =========================================================================
  // Flared brass collar guard at pike base (y = 148..150)
  for (let y = 148; y <= 150; y++) {
    const halfX = y === 149 ? 5 : 4;
    const halfZ = y === 149 ? 4 : 3;
    for (let dx = -halfX; dx <= halfX; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dx) === halfX && Math.abs(dz) === halfZ) continue;
        put(cx + dx, y, cz + dz, Math.abs(dx) >= halfX - 1 ? C.brassHi : C.brassMain, 'metallic_forged');
      }
    }
  }

  // Diamond-section double-edged top thrusting spike (y = 151..183)
  for (let y = 151; y <= 183; y++) {
    const t = (y - 151) / (183 - 151); // 0 at base -> 1 at needle tip
    // Slight spearhead leaf swell near lower third, then crisp taper to point
    const halfX = t < 0.25
      ? 3.4 + (t / 0.25) * 0.9
      : Math.max(0.4, 4.3 * Math.pow(1 - (t - 0.25) / 0.75, 1.15));
    const maxZ = t < 0.72 ? 2.0 : (t < 0.90 ? 1.0 : 0.4);

    const xLim = Math.ceil(halfX);
    for (let dx = -xLim; dx <= xLim; dx++) {
      const ux = Math.abs(dx) / Math.max(0.5, halfX);
      if (ux > 1.02) continue;

      // Diamond cross-section thickness: thickest at central ridge (dx = 0), 1-voxel at edges
      const zLim = Math.round(maxZ * (1 - ux * 0.92));
      for (let dz = -zLim; dz <= zLim; dz++) {
        let col = C.ironMid;
        if (ux > 0.76 || t > 0.88) {
          col = C.edgeBright;
        } else if (ux > 0.50) {
          col = C.bevelLight;
        } else if (dx === 0) {
          // Central flame-etched red-iron spine rib
          col = (y % 4 === 0) ? C.flameHi : C.redIron;
        } else {
          col = (y % 3 === 0) ? C.deepFlame : C.ironDark;
        }
        put(cx + dx, y, cz + dz, col, 'metallic_forged');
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

export const entryId = 'c9_wpn_rediron_flamegrain_halberd';
