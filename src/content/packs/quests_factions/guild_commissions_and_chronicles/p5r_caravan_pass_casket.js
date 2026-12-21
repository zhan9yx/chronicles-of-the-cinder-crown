/**
 * @file src/content/packs/quests_factions/guild_commissions_and_chronicles/p5r_caravan_pass_casket.js
 * Phase 5 Wave P5A18 Craft - c8_chr_caravan_pass_casket (商队通行凭证匣 / Caravan Pass Casket).
 * High-precision hard-surface micro-voxel guild chronicle ironwood & brass-bound transit-charter
 * casket sculpted at 1/100m (0.01m) grain: dark walnut/ironwood chest resting stably on y = 0 on
 * four forged-brass corner feet, reinforced with riveted brass corner brackets and a front guild
 * cartwheel-emblem lock escutcheon (`metallic_forged`), arched barrel-vaulted lid propped half-open
 * at 52 deg with a brass stay-strut, hollowed burgundy-lined interior compartments (`g.clear()`),
 * rolled aged-parchment transit scrolls stamped with vermilion wax seals, and three upright forged-
 * brass caravan road-pass tokens with pierced lanyard holes (`g.clear()`), groundOffsetY = 0.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_chr_caravan_pass_casket';
export const id = entryId;

const VS = 1 / 100; // 0.01m per voxel
const DIM_X = 54;
const DIM_Y = 42;
const DIM_Z = 44;

const CX = 27;
const CZ = 24;

const SIZE_M = Object.freeze([0.43, 0.34, 0.28]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['quest_relic', 'guild_chronicle', 'caravan_casket', 'brass_tokens', 'portable']),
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
  style: 'guild_chronicle_casket',
  portable: true,
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  // Dark ironwood & walnut casket planks
  woodBlack: 0x24150e,
  woodDeep: 0x3b2216,
  woodMid: 0x573422,
  woodWarm: 0x73472e,

  // Forged bronze/brass straps, wheel emblem, clasp & road-pass tokens (metallic_forged)
  ironBand: 0x343a45,
  bronzeDark: 0x593e18,
  bronzeMid: 0x8f6626,
  brassGold: 0xc79536,
  brassBright: 0xedd06f,

  // Burgundy-lacquered interior compartment lining
  trayDeep: 0x45121a,
  trayCrimson: 0x6e1d29,
  trayLight: 0x8c2735,

  // Rolled aged-parchment transit charter scrolls
  parchDark: 0xb89f74,
  parchMid: 0xd9c398,
  parchLight: 0xede0be,
  parchCream: 0xf7f0dc,
  inkBrown: 0x4a3525,

  // Vermilion-red wax seal stamps & guild wax crest
  waxDeep: 0x8f1818,
  waxVermilion: 0xd62828,
  waxBright: 0xf0544f,
  sealGold: 0xf5b841,
});

function paintScroll(g, x0, x1, cy, cz, rad, tiltY = 0, tiltZ = 0) {
  const len = Math.max(1, x1 - x0);
  const r = Math.ceil(rad);
  for (let x = x0; x <= x1; x += 1) {
    const u = (x - x0) / len;
    const fx = x;
    const fy = cy + (u - 0.5) * tiltY;
    const fz = cz + (u - 0.5) * tiltZ;
    const isRibbon = Math.abs(u - 0.5) < 0.085;
    const isEnd = x <= x0 + 1 || x >= x1 - 1;

    for (let dy = -r; dy <= r; dy += 1) {
      for (let dz = -r; dz <= r; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > rad) continue;
        const px = Math.round(fx);
        const py = Math.round(fy) + dy;
        const pz = Math.round(fz) + dz;
        if (py < 0 || !g.inBounds(px, py, pz)) continue;

        if (isEnd && d < rad - 1.15) {
          // Hollow rolled parchment tube core at both ends via g.clear()
          g.clear(px, py, pz);
          continue;
        }
        if (isRibbon && d >= rad - 1.0) {
          g.set(px, py, pz, dy >= 0 ? PAL.waxVermilion : PAL.waxDeep, 1);
        } else {
          const isEdgeTrim = (x === x0 || x === x1) && d >= rad - 1.1;
          const col = isEdgeTrim
            ? PAL.parchDark
            : (dy >= 1 ? PAL.parchCream : (dy === 0 ? PAL.parchLight : (((x + dz) & 1) === 0 ? PAL.parchMid : PAL.parchDark)));
          g.set(px, py, pz, col, 1);
        }
      }
    }
  }

  // Prominent vermilion wax seal stamp embossed on top-front center of the rolled scroll
  const sx = Math.round((x0 + x1) * 0.5);
  const sy = Math.round(cy + rad * 0.72);
  const sz = Math.round(cz + rad * 0.65);
  for (let dy = -2; dy <= 2; dy += 1) {
    for (let dx = -2; dx <= 2; dx += 1) {
      const d = Math.hypot(dx, dy);
      if (d > 2.2) continue;
      const px = sx + dx;
      const py = sy + dy;
      const pz = sz;
      if (g.inBounds(px, py, pz)) {
        const col = d < 0.9 ? PAL.sealGold : (d < 1.5 ? PAL.waxBright : (dy < 0 ? PAL.waxDeep : PAL.waxVermilion));
        g.set(px, py, pz, col, d < 0.9 ? 'metallic_forged' : 1);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  const X0 = CX - 21; // 6
  const X1 = CX + 21; // 48
  const Z0 = CZ - 8;  // 16 (rear hinge line)
  const Z1 = CZ + 14; // 38 (front clasp face)

  // =========================================================================
  // 1. FOUR FORGED-BRASS CORNER FEET & DARK IRONWOOD CASKET LOWER BODY (y = 0..14)
  // =========================================================================
  // Four low forged-brass corner feet resting solidly on y = 0..1
  for (const fx of [X0, X1 - 4]) {
    for (const fz of [Z0, Z1 - 4]) {
      g.box(fx, 0, fz, fx + 4, 1, fz + 4, PAL.bronzeDark, 'metallic_forged');
      g.box(fx + 1, 1, fz + 1, fx + 3, 1, fz + 3, PAL.brassGold, 'metallic_forged');
    }
  }

  // Main dark ironwood lower chest body (y = 1..14)
  for (let y = 1; y <= 14; y += 1) {
    for (let z = Z0; z <= Z1; z += 1) {
      for (let x = X0; x <= X1; x += 1) {
        if (!g.inBounds(x, y, z)) continue;

        const onOuterX = x <= X0 + 1 || x >= X1 - 1;
        const onOuterZ = z <= Z0 + 1 || z >= Z1 - 1;
        const isWall = onOuterX || onOuterZ;

        // Hollow interior tray compartment (y = 4..14) via g.clear()
        if (y >= 4 && !isWall) {
          g.clear(x, y, z);
          continue;
        }

        if (y === 3 && !isWall) {
          // Deep burgundy-lacquered interior tray floor
          const col = ((x + z) & 2) === 0 ? PAL.trayCrimson : PAL.trayDeep;
          g.set(x, y, z, col, 1);
          continue;
        }

        if (y <= 2 && !isWall) {
          g.set(x, y, z, PAL.woodBlack, 1);
          continue;
        }

        // Exterior walls: forged-brass corner brackets, vertical straps, top rim trim & ironwood planks
        const inCornerBracket = (x <= X0 + 4 || x >= X1 - 4) && (z <= Z0 + 4 || z >= Z1 - 4) && (y <= 4 || y >= 11);
        const onVerticalStrap = (Math.abs(x - (CX - 11)) <= 1 || Math.abs(x - (CX + 11)) <= 1) && onOuterZ;
        const onTopRim = y === 14;
        const onBottomRim = y === 1;
        const isRivet = (y === 3 || y === 12) && (onVerticalStrap || inCornerBracket) && ((x + z) % 3 === 0);

        if (isRivet) {
          g.set(x, y, z, PAL.brassBright, 'metallic_forged');
        } else if (inCornerBracket || onVerticalStrap || onTopRim || onBottomRim) {
          const col = onTopRim
            ? PAL.brassGold
            : (onVerticalStrap ? (Math.abs(x - CX) === 11 ? PAL.brassBright : PAL.bronzeMid) : PAL.bronzeDark);
          g.set(x, y, z, col, 'metallic_forged');
        } else {
          // Horizontal dark walnut/ironwood plank grain
          const isPlankSeam = y === 6 || y === 10;
          const col = isPlankSeam
            ? PAL.woodBlack
            : (((x + y * 3) & 3) === 0 ? PAL.woodWarm : (((x + z) & 1) === 0 ? PAL.woodMid : PAL.woodDeep));
          g.set(x, y, z, col, 1);
        }
      }
    }
  }

  // Interior burgundy lining along inner walls & wooden compartment divider (x = CX + 4)
  for (let y = 4; y <= 13; y += 1) {
    for (let z = Z0 + 2; z <= Z1 - 2; z += 1) {
      g.set(X0 + 2, y, z, y === 13 ? PAL.trayLight : PAL.trayCrimson, 1);
      g.set(X1 - 2, y, z, y === 13 ? PAL.trayLight : PAL.trayCrimson, 1);
      // Partition divider separating left scroll bay from right 3-token rack
      if (y <= 11) {
        g.set(CX + 4, y, z, y === 11 ? PAL.brassGold : PAL.woodMid, y === 11 ? 'metallic_forged' : 1);
      }
    }
    for (let x = X0 + 2; x <= X1 - 2; x += 1) {
      g.set(x, y, Z0 + 2, y === 13 ? PAL.trayLight : PAL.trayDeep, 1);
      g.set(x, y, Z1 - 2, y === 13 ? PAL.trayLight : PAL.trayCrimson, 1);
    }
  }

  // =========================================================================
  // 2. FRONT FORGED-BRASS LOCK CLASP WITH GUILD CARTWHEEL EMBLEM RELIEF (z = Z1 + 1..2)
  // =========================================================================
  // Ornate stepped lock plate on front center (x = CX - 5..CX + 5, y = 5..14, z = Z1 + 1)
  for (let y = 5; y <= 14; y += 1) {
    for (let dx = -5; dx <= 5; dx += 1) {
      const dist = Math.hypot(dx / 5.0, (y - 9.5) / 4.8);
      if (dist > 1.05) continue;
      const px = CX + dx;
      const onRim = dist > 0.78;
      // Cartwheel guild crest relief: central hub + 4 spokes + wheel rim
      const onHub = dist < 0.28;
      const onSpoke = (Math.abs(dx) === 0 || Math.abs(y - 9.5) <= 0.6 || Math.abs(Math.abs(dx) - Math.abs(y - 9.5)) <= 0.6) && dist < 0.8;
      const col = (onHub || onSpoke)
        ? PAL.brassBright
        : (onRim ? PAL.brassGold : PAL.bronzeDark);
      g.set(px, y, Z1 + 1, col, 'metallic_forged');
      if (onHub || onRim) {
        g.set(px, y, Z1 + 2, onHub ? PAL.brassBright : PAL.bronzeMid, 'metallic_forged');
      }
    }
  }
  // Keyhole slot carved cleanly into lower lock plate
  g.clear(CX, 7, Z1 + 2);
  g.set(CX, 7, Z1 + 1, PAL.ironBand, 'metallic_forged');

  // =========================================================================
  // 3. INTERIOR CONTENTS: TWO WAX-SEALED PARCHMENT SCROLLS & THREE BRASS ROAD-PASS TOKENS
  // =========================================================================
  // Scroll 1: Main rolled guild transit charter resting horizontally in the rear-left bay
  paintScroll(g, X0 + 4, CX + 2, 7.2, CZ - 1, 3.0, 0.5, 0);
  // Scroll 2: Secondary sealed caravan manifest propped slightly forward & tilted over front scroll
  paintScroll(g, X0 + 5, CX + 1, 10.6, CZ + 6, 2.7, 2.2, 1.5);

  // Slotted walnut rack base in the right compartment holding 3 upright brass road-pass tokens
  g.box(CX + 6, 4, Z0 + 4, X1 - 4, 6, Z1 - 4, PAL.woodDeep, 1);

  // Three forged-brass octagonal Caravan Road-Pass Tokens standing upright in staggered display rows
  const tokenPositions = [
    { cx: CX + 9, cz: CZ - 1, topY: 19 },
    { cx: CX + 13, cz: CZ + 4, topY: 20 },
    { cx: CX + 17, cz: CZ + 9, topY: 18 },
  ];
  for (const tk of tokenPositions) {
    for (let y = 6; y <= tk.topY; y += 1) {
      const hFrac = (y - 6) / (tk.topY - 6);
      const hw = (hFrac > 0.82 || hFrac < 0.12) ? 2 : 3;
      for (let dz = -hw; dz <= hw; dz += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          const px = tk.cx + dx;
          const pz = tk.cz + dz;
          if (!g.inBounds(px, y, pz)) continue;

          // Pierced lanyard hole near top of each brass road-pass token via g.clear()
          if (y === tk.topY - 2 && dz === 0) {
            g.clear(px, y, pz);
            continue;
          }
          const isRim = Math.abs(dz) === hw || y === tk.topY;
          const isSealMark = Math.abs(dz) <= 1 && Math.abs(y - (tk.topY - 6)) <= 1 && dx === 1;
          const col = isSealMark
            ? PAL.waxVermilion
            : (isRim ? PAL.brassBright : (dx === 0 ? PAL.brassGold : PAL.bronzeMid));
          g.set(px, y, pz, col, isSealMark ? 1 : 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 4. ARCHED VAULTED LID PROPPED HALF-OPEN AT 52 DEGREES & BRASS HINGES (y = 14..36)
  // =========================================================================
  // Twin rear forged-brass barrel hinges at z = Z0, y = 14..15
  for (const hx of [CX - 12, CX + 12]) {
    g.box(hx - 2, 13, Z0 - 1, hx + 2, 16, Z0 + 1, PAL.brassBright, 'metallic_forged');
  }

  // Vaulted barrel-arch lid tilted open at 52 deg around rear hinge line (z = Z0, y = 14.5)
  const openRad = (52 * Math.PI) / 180;
  const dirZ = Math.cos(openRad);  // forward component along lid depth (~0.6157)
  const dirY = Math.sin(openRad);  // upward component along lid depth (~0.7880)
  // Upward-outward normal perpendicular to lid base plane: (-dirY, dirZ) in (z, y)
  const normZ = -dirY;
  const normY = dirZ;

  const lidDepth = Z1 - Z0; // 22 voxels
  for (let u = 0; u <= lidDepth; u += 0.5) {
    const frac = u / lidDepth; // 0 = rear hinge, 1 = front lid lip
    // Barrel vault arch height profile rising to 7.5 voxels at lid crown
    const archH = Math.sin(frac * Math.PI) * 7.5 + 1.5;

    for (let x = X0; x <= X1; x += 1) {
      const isEndCap = x <= X0 + 1 || x >= X1 - 1;
      const onStrap = Math.abs(x - (CX - 11)) <= 1 || Math.abs(x - (CX + 11)) <= 1 || Math.abs(x - CX) <= 1;
      const isRim = u <= 1.2 || u >= lidDepth - 1.2;

      for (let h = 0; h <= Math.ceil(archH); h += 0.6) {
        const isVaultShell = h >= archH - 1.6 || isEndCap || isRim;
        if (!isVaultShell) continue; // keep underside of vaulted lid genuinely hollow!

        const py = Math.round(14.5 + u * dirY + h * normY);
        const pz = Math.round(Z0 + u * dirZ + h * normZ);
        if (py < 0 || !g.inBounds(x, py, pz)) continue;

        const isOuter = h >= archH - 0.85 || isEndCap || isRim;
        // Raised forged-bronze guild cartwheel medallion centered on the vaulted lid crown
        const wheelDist = Math.hypot((x - CX) / 4.2, (u - lidDepth * 0.52) / 4.2);
        const onLidWheel = isOuter && wheelDist <= 1.05;

        if (onLidWheel) {
          const isSpoke = wheelDist < 0.28 || wheelDist > 0.78 || Math.abs(x - CX) <= 0.6 || Math.abs(u - lidDepth * 0.52) <= 0.6;
          g.set(x, py, pz, isSpoke ? PAL.brassBright : PAL.bronzeDark, 'metallic_forged');
        } else if (isOuter && (onStrap || isRim || x === X0 || x === X1)) {
          const isRivet = onStrap && (Math.round(u) % 5 === 0);
          const col = isRivet ? PAL.brassBright : (isRim ? PAL.brassGold : PAL.bronzeMid);
          g.set(x, py, pz, col, 'metallic_forged');
        } else if (isOuter) {
          const col = ((Math.round(u) + x) & 2) === 0 ? PAL.woodWarm : PAL.woodMid;
          g.set(x, py, pz, col, 1);
        } else {
          // Burgundy-lacquered vaulted lid interior lining
          g.set(x, py, pz, ((x + Math.round(u)) & 1) === 0 ? PAL.trayCrimson : PAL.trayDeep, 1);
        }
      }
    }
  }

  // Slender forged-brass lid-stay hinge arm on left inner wall bracing the half-open lid solidly
  for (let s = 0; s <= 14; s += 1) {
    const t = s / 14;
    const sy = Math.round(13 + t * 9);
    const sz = Math.round(Z0 + 8 - t * 2);
    if (g.inBounds(X0 + 2, sy, sz)) {
      g.set(X0 + 2, sy, sz, (s & 1) === 0 ? PAL.brassBright : PAL.brassGold, 'metallic_forged');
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
  name: '商队通行凭证匣',
  nameEn: 'Caravan Pass Casket',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});

function _w7CraftPaint(g, defaultPreset = 'timber') {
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
