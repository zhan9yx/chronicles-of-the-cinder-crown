/**
 * @file src/content/packs/monsters/mh_apex_monsters_and_gear/p4w_gear_goldplate_scorpking.js
 * Phase 4 Wave P4A21 - c7_apex_gear_goldplate_scorpking (金螯重塔盾).
 *
 * Portable S-rank apex monster-forged tower greatshield sculpted at 1/64m lattice
 * (height 1.25m, width 0.72m, depth 0.34m, grounded directly on its reinforced gilded
 * lower chape at y = 0 with no base or display pedestal):
 * - Vaulted symmetrical twin-pincer gilded-gold carapace tower shield face
 *   (metallic_forged) divided by a dark-chitin royal spine and overlapping desert-gold
 *   armor bands.
 * - Protruding white ivory pincer serration teeth along both outer flanks and upper
 *   pincer-crown horns for shield-bash counterstrikes.
 * - Central royal scorpion-crest boss inlaid with a glowing crimson-ruby venom core
 *   and flanking ruby slit runes (emissive_rune).
 * - Concave rear desert-cedar plank core, twin cast-bronze horizontal cross-braces,
 *   quilted leather forearm pad with arched gold-buckled arm strap, and vertical grip.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c7_apex_gear_goldplate_scorpking';

const VS = 1 / 64;
const W = 52;
const H = 82;
const D = 28;
const CX = 26;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'shield', 'greatshield', 'monster_forged', 'apex_gear', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.72, 1.25, 0.34]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.72, 1.25, 0.34]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'apex_greatshield',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  goldDeep: 0x8c5611,
  goldAmber: 0xc47b16,
  goldBright: 0xebb026,
  goldShine: 0xfce078,
  bronzeDark: 0x593914,
  chitinDeep: 0x2b170a,
  chitinDark: 0x4f280e,
  chitinMid: 0x75421b,
  toothRoot: 0xaba084,
  toothIvory: 0xe8dfc2,
  toothTip: 0xfcf6dc,
  rubyDark: 0x9e1616,
  rubyBright: 0xef3326,
  rubyCore: 0xff9478,
  cedarDark: 0x4a2c1a,
  cedarMid: 0x6b4126,
  leatherDark: 0x332018,
  leatherStitch: 0x8c5838,
});

function shieldHalfWidth(y) {
  const t = y / 79;
  if (t < 0.14) {
    const k = t / 0.14;
    return Math.round(5.0 + 10.0 * Math.pow(k, 0.72));
  }
  if (t < 0.76) {
    const k = (t - 0.14) / 0.62;
    return Math.round(15.0 + 4.5 * Math.sin(k * Math.PI * 0.85) + 1.5 * k);
  }
  const k = (t - 0.76) / 0.24;
  return Math.round(18.5 * Math.cos(k * Math.PI * 0.34));
}

function shieldFrontZ(x, y, halfW) {
  const t = y / 79;
  const nx = Math.max(-1, Math.min(1, (x - CX) / Math.max(4, halfW)));
  // Vaulted twin-pincer convex dome with subtle central vertical seam crest
  const archX = (1 - nx * nx) * 5.2;
  const archY = Math.sin(t * Math.PI) * 2.8;
  const spineCrest = Math.exp(-Math.pow(nx * 5.5, 2)) * 1.6 * Math.sin(t * Math.PI);
  return Math.round(13.5 + archX + archY + spineCrest);
}

function sculptGildedPincerBody(g) {
  for (let y = 0; y <= 79; y++) {
    const halfW = shieldHalfWidth(y);
    for (let dx = -halfW; dx <= halfW; dx++) {
      // Upper twin-pincer V-cleft notch (y = 72..79) creating horned scorpking crown
      if (y >= 72 && Math.abs(dx) <= Math.floor((y - 71) * 0.85)) {
        continue;
      }

      const x = CX + dx;
      const ax = Math.abs(dx);
      const zF = shieldFrontZ(x, y, halfW);
      const edgeDist = halfW - ax;
      const isOuterRim = edgeDist <= 1 || y <= 3 || y >= 75;
      const isCenterSeam = ax <= 1 && y >= 8 && y <= 71;

      // Segmented overlapping gold-plate chevron bands across the twin pincers
      const chevronPhase = (y + Math.floor(ax * 0.45)) % 11;
      let col = PAL.goldBright;
      let mat = 'brass';

      if (isOuterRim) {
        col = edgeDist === 0 ? PAL.chitinDeep : PAL.chitinDark;
        mat = 'scale';
      } else if (isCenterSeam) {
        col = ax === 0 ? PAL.chitinDeep : PAL.goldDeep;
        mat = ax === 0 ? 'scale' : 'brass';
      } else if (chevronPhase === 0) {
        col = PAL.chitinDark;
        mat = 'scale';
      } else if (chevronPhase === 1) {
        col = PAL.goldDeep;
      } else if (chevronPhase === 2) {
        col = PAL.goldShine;
      } else if (chevronPhase >= 7) {
        col = PAL.goldAmber;
      }

      const thick = isOuterRim ? 4 : 3;
      for (let dz = 0; dz < thick; dz++) {
        g.set(x, y, zF - dz, dz === 0 ? col : (dz === 1 ? PAL.goldDeep : PAL.chitinDark), dz === 0 ? mat : (dz === 1 ? 'brass' : 'scale'));
      }

      // Inner desert-cedar plank core lining behind the gold carapace
      if (!isOuterRim && y >= 6 && y <= 71 && edgeDist >= 2) {
        const plankCol = (Math.floor((dx + 20) / 4) % 2 === 0) ? PAL.cedarDark : PAL.cedarMid;
        const zCedar = zF - thick;
        g.set(x, y, zCedar, plankCol, 'timber');
        g.set(x, y, zCedar - 1, plankCol, 'timber');
      }
    }
  }
}

function sculptWhitePincerTeethAndCrown(g) {
  // 6 symmetrical pairs of bold white ivory pincer serration teeth along both outer flanks
  const teethYs = [16, 26, 36, 46, 56, 65];
  for (const side of [-1, 1]) {
    for (let i = 0; i < teethYs.length; i++) {
      const yc = teethYs[i];
      const len = (i === 2 || i === 3) ? 5 : 4;
      for (let dy = -2; dy <= 2; dy++) {
        const y = yc + dy;
        const halfW = shieldHalfWidth(y);
        const xEdge = CX + side * halfW;
        const zBase = shieldFrontZ(xEdge, y, halfW);
        const reach = Math.max(1, len - Math.abs(dy));
        for (let step = -1; step <= reach; step++) {
          const x = xEdge + side * step;
          if (x < 0 || x >= W) continue;
          const col = step <= 0 ? PAL.toothRoot : (step >= reach - 1 ? PAL.toothTip : PAL.toothIvory);
          const zOff = step >= 2 ? 1 : 0;
          g.set(x, y, zBase + zOff, col, 'plaster');
          g.set(x, y, zBase + zOff - 1, col, 'plaster');
          if (Math.abs(dy) <= 1 && step <= reach - 1) {
            g.set(x, y, zBase + zOff - 2, PAL.toothRoot, 'plaster');
          }
        }
      }
    }
  }

  // Twin gilded upper pincer-crown rim caps flanking the V-cleft (y = 73..79)
  for (const side of [-1, 1]) {
    for (let y = 73; y <= 79; y++) {
      const halfW = shieldHalfWidth(y);
      const cleftX = Math.floor((y - 71) * 0.85) + 1;
      for (let ax = cleftX; ax <= halfW; ax++) {
        if (y < 78 && ax > cleftX + 1 && ax < halfW - 1) continue;
        const x = CX + side * ax;
        const zF = shieldFrontZ(x, y, halfW);
        g.set(x, y, zF + 1, y >= 78 ? PAL.goldShine : PAL.goldBright, 'brass');
      }
    }
  }
}

function sculptRoyalBossAndRubyVenomCore(g) {
  // Reinforced lower gilded-bronze chape spike grounded at y = 0..7
  for (let y = 0; y <= 7; y++) {
    const halfW = shieldHalfWidth(y);
    for (let dx = -halfW; dx <= halfW; dx++) {
      const x = CX + dx;
      const zF = shieldFrontZ(x, y, halfW);
      const isTrim = Math.abs(dx) >= halfW - 1 || y <= 2 || Math.abs(dx) <= 1;
      const col = isTrim ? PAL.goldShine : PAL.bronzeDark;
      g.set(x, y, zF + 1, col, 'brass');
      g.set(x, y, zF, col, 'brass');
    }
  }

  // Twin horizontal gilded-bronze framing bands with domed rivets (y = 22 and y = 58)
  for (const by of [22, 58]) {
    const halfW = shieldHalfWidth(by);
    for (let dy = -1; dy <= 1; dy++) {
      const y = by + dy;
      for (let dx = -(halfW - 2); dx <= halfW - 2; dx++) {
        const x = CX + dx;
        const zF = shieldFrontZ(x, y, halfW);
        const col = dy === 0 ? PAL.goldShine : PAL.bronzeDark;
        g.set(x, y, zF + 1, col, 'brass');
      }
    }
    for (let dx = -(halfW - 4); dx <= halfW - 4; dx += 6) {
      const x = CX + dx;
      const zF = shieldFrontZ(x, by, halfW);
      g.set(x, by, zF + 2, PAL.goldShine, 'brass');
    }
  }

  // Central sculpted royal scorpion-crown shield boss (y = 33..49, x = CX - 6 .. CX + 6)
  for (let y = 33; y <= 49; y++) {
    const halfW = shieldHalfWidth(y);
    const dy = y - 41;
    const spanX = Math.max(2, Math.round(6.2 * (1 - Math.abs(dy) / 10.5)));
    for (let dx = -spanX; dx <= spanX; dx++) {
      const x = CX + dx;
      const zF = shieldFrontZ(x, y, halfW);
      const dist = Math.hypot(dx / 5.5, dy / 7.5);
      if (dist > 1.05) continue;

      if (dist <= 0.48) {
        // Glowing crimson-ruby venom core jewel
        const rCol = dist <= 0.22 ? PAL.rubyCore : (dist <= 0.36 ? PAL.rubyBright : PAL.rubyDark);
        g.set(x, y, zF + 1, rCol, 'emissive_rune');
        g.set(x, y, zF + 2, rCol, 'emissive_rune');
        if (dist <= 0.26) {
          g.set(x, y, zF + 3, PAL.rubyCore, 'emissive_rune');
        }
      } else {
        // Ornate gilded bezel framing the ruby core
        const col = dist > 0.82 ? PAL.bronzeDark : (dist < 0.66 ? PAL.goldShine : PAL.goldBright);
        g.set(x, y, zF + 1, col, 'brass');
        if (dist <= 0.78) {
          g.set(x, y, zF + 2, col, 'brass');
        }
      }
    }
  }

  // Flanking ruby venom slit runes on the upper pincer cheeks (y = 48..54)
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 4; i++) {
      const x = CX + side * (8 + i);
      const y = 49 + Math.floor(i * 0.8);
      const halfW = shieldHalfWidth(y);
      const zF = shieldFrontZ(x, y, halfW);
      g.set(x, y, zF + 1, i === 2 ? PAL.rubyCore : PAL.rubyBright, 'emissive_rune');
      g.set(x, y - 1, zF + 1, PAL.chitinMid, 'scale');
    }
  }
}

function sculptRearHarness(g) {
  // Twin rear horizontal cast-bronze structural cross-braces
  for (const by of [22, 58]) {
    const halfW = shieldHalfWidth(by);
    const span = halfW - 4;
    for (let y = by - 1; y <= by + 1; y++) {
      for (let dx = -span; dx <= span; dx++) {
        const x = CX + dx;
        const zBack = shieldFrontZ(x, y, halfW) - 5;
        g.set(x, y, zBack, PAL.bronzeDark, 'brass');
        g.set(x, y, zBack - 1, PAL.goldDeep, 'brass');
      }
    }
  }

  // Central vertical cast-bronze & cedar structural spine (y = 14..65)
  for (let y = 14; y <= 65; y++) {
    const halfW = shieldHalfWidth(y);
    for (let dx = -2; dx <= 2; dx++) {
      const x = CX + dx;
      const zBack = shieldFrontZ(x, y, halfW) - 5;
      g.set(x, y, zBack, Math.abs(dx) === 2 ? PAL.bronzeDark : PAL.cedarMid, Math.abs(dx) === 2 ? 'brass' : 'timber');
      g.set(x, y, zBack - 1, PAL.cedarDark, 'timber');
    }
  }

  // Quilted leather forearm pad (left-center rear, y = 31..49, x = CX - 10 .. CX - 2)
  for (let y = 31; y <= 49; y++) {
    const halfW = shieldHalfWidth(y);
    for (let x = CX - 10; x <= CX - 2; x++) {
      const zBack = shieldFrontZ(x, y, halfW) - 5;
      const isEdge = x === CX - 10 || x === CX - 2 || y === 31 || y === 49;
      const col = isEdge ? PAL.leatherStitch : PAL.leatherDark;
      g.set(x, y, zBack, col, 'fur');
      g.set(x, y, zBack - 1, col, 'fur');
      if (!isEdge) g.set(x, y, zBack - 2, PAL.leatherDark, 'fur');
    }
  }

  // Arched leather forearm strap with gilded buckle (y = 37..43)
  const sx0 = CX - 11;
  const sx1 = CX - 1;
  for (let y = 37; y <= 43; y++) {
    const halfW = shieldHalfWidth(y);
    const isEdge = y === 37 || y === 43;
    for (let x = sx0; x <= sx1; x++) {
      const nx = (x - (CX - 6)) / 5;
      const arch = Math.round((1 - nx * nx) * 5.5);
      const zAnchor = shieldFrontZ(x, y, halfW) - 6;
      const zStrap = zAnchor - arch;
      const col = isEdge ? PAL.leatherStitch : PAL.leatherDark;
      g.set(x, y, zStrap, col, 'fur');
      g.set(x, y, zStrap - 1, col, 'fur');
      if (x === sx0 || x === sx1) {
        for (let z = zStrap; z <= zAnchor + 2; z++) {
          g.set(x, y, z, PAL.goldBright, 'brass');
        }
      }
    }
    if (y >= 38 && y <= 42) {
      const zApex = shieldFrontZ(CX - 6, y, halfW) - 12;
      g.set(CX - 6, y, zApex - 1, PAL.goldShine, 'brass');
      g.set(CX - 5, y, zApex - 1, PAL.goldAmber, 'brass');
    }
  }

  // Vertical wrapped-leather hand grip bar (right-center rear, x = CX + 6 .. CX + 8, y = 31..49)
  const gx = CX + 7;
  for (let y = 31; y <= 49; y++) {
    const halfW = shieldHalfWidth(y);
    const zBase = shieldFrontZ(gx, y, halfW) - 5;
    if (y <= 33 || y >= 47) {
      for (let z = zBase - 6; z <= zBase + 1; z++) {
        for (let dx = -1; dx <= 1; dx++) {
          g.set(gx + dx, y, z, PAL.goldBright, 'brass');
        }
      }
    } else {
      const col = (y % 3 === 0) ? PAL.leatherStitch : PAL.leatherDark;
      for (let z = zBase - 7; z <= zBase - 5; z++) {
        for (let dx = -1; dx <= 1; dx++) {
          g.set(gx + dx, y, z, col, 'fur');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const g = _w7CraftPaint(grid(W, H, D, VS));
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);

  sculptGildedPincerBody(g);
  sculptWhitePincerTeethAndCrown(g);
  sculptRoyalBossAndRubyVenomCore(g);
  sculptRearHarness(g);

  g.pruneFloatingVoxels({ policy: 'ground' });

  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };
  return finish(entryId, g, finishOpts, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export default { id, atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'metal') {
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

export const entryId = 'c7_apex_gear_goldplate_scorpking';
export const kineticParts = Object.freeze([]);
