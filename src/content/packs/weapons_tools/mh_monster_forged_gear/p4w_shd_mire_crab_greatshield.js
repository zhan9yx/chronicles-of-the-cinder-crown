/**
 * @file src/content/packs/weapons_tools/mh_monster_forged_gear/p4w_shd_mire_crab_greatshield.js
 * Phase 4 Wave P4A14 - c6_mhg_shd_mire_crab_greatshield (泥沼巨蟹甲壳巨盾).
 *
 * Portable handheld monster-forged greatshield sculpted at 1/64m lattice (height 1.25m,
 * width 0.69m, depth 0.34m, grounded directly on its lower bronze chape at y = 0 with no
 * base or display pedestal):
 * - Vaulted mire king-crab crusher-claw carapace shield face with horizontal growth ridges,
 *   teal-brown and mire-moss mottling, and a raised central dorsal keel.
 * - Serrated ivory crab-tooth guard edges along the outer claw rims for blade-catching.
 * - Forged bronze reinforcement straps, dome rivets, salt-marsh verdigris patina, and
 *   clustered chalk-ivory barnacle nodules.
 * - Rear wetland bog-oak plank lining, twin horizontal bronze cross-braces, quilted
 *   forearm pad with arched leather arm strap and buckle, and vertical wrapped-leather grip.
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c6_mhg_shd_mire_crab_greatshield';

const VS = 1 / 64;
const W = 50;
const H = 82;
const D = 28;
const CX = 25;

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'shield', 'greatshield', 'monster_forged', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.69, 1.25, 0.34]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.69, 1.25, 0.34]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'monster_greatshield',
  interactionSockets: Object.freeze([]),
});

const PAL = Object.freeze({
  shellDeep: 0x2d3a2c,
  shellDark: 0x3e4d38,
  shellMid: 0x536345,
  shellUmber: 0x63573f,
  shellWarm: 0x7a6a4a,
  shellRim: 0x363228,
  toothBase: 0x9e9278,
  toothIvory: 0xd2c7aa,
  barnacleShell: 0xbcb5a2,
  barnaclePore: 0x302e29,
  mossDark: 0x3b5932,
  mossBright: 0x5b7c3e,
  bronzeDark: 0x5d4a2d,
  bronzeMid: 0x8c6d3b,
  bronzeVerd: 0x4d7767,
  oakDark: 0x443222,
  oakMid: 0x5c442e,
  leatherDark: 0x3d2418,
  leatherStitch: 0x785032,
});

function shieldProfile(y) {
  const t = y / 79;
  let halfL;
  let halfR;
  if (t < 0.12) {
    const k = t / 0.12;
    halfL = 4.2 + 7.8 * Math.pow(k, 0.72);
    halfR = 4.2 + 8.6 * Math.pow(k, 0.72);
  } else if (t < 0.78) {
    const k = (t - 0.12) / 0.66;
    const swell = Math.sin(k * Math.PI);
    halfL = 12.0 + 7.2 * Math.pow(k, 0.55) + 1.8 * swell;
    halfR = 12.8 + 8.0 * Math.pow(k, 0.55) + 2.2 * swell;
  } else {
    const k = (t - 0.78) / 0.22;
    halfL = 19.2 * Math.cos(k * Math.PI * 0.44);
    halfR = 20.8 * Math.cos(k * Math.PI * 0.41);
  }
  const curveOffset = Math.sin(t * Math.PI) * 1.1;
  return {
    xMin: Math.round(CX - halfL + curveOffset),
    xMax: Math.round(CX + halfR + curveOffset),
    center: CX + curveOffset,
    halfW: 0.5 * (halfL + halfR),
  };
}

function carapaceFrontZ(x, y, prof) {
  const t = y / 79;
  const nx = Math.max(-1, Math.min(1, (x - prof.center) / Math.max(4, prof.halfW)));
  const archX = (1 - nx * nx) * 5.2;
  const archY = Math.sin(t * Math.PI) * 3.0;
  const ridge = Math.exp(-Math.pow((nx - 0.04) * 4.5, 2)) * 1.8 * Math.sin(t * Math.PI);
  return Math.round(13.5 + archX + archY + ridge);
}

function chooseCarapaceColor(x, y, nx, isRim, isKeel) {
  if (isRim) return PAL.shellRim;
  if (isKeel) return (y % 6 === 0) ? PAL.shellDeep : PAL.shellWarm;

  const bandPhase = (y + Math.round(nx * nx * 7)) % 10;
  if (bandPhase === 0) return PAL.shellDeep;
  if (bandPhase === 1 || bandPhase === 2) return PAL.shellDark;

  const mottle = Math.sin(x * 0.31 + y * 0.19) + Math.cos(x * 0.17 - y * 0.27);
  if (y < 24 && mottle > 0.65) return PAL.mossDark;
  if (y < 18 && mottle > 1.15) return PAL.mossBright;
  if (y > 46 && nx < -0.25 && mottle > 0.7) return PAL.mossDark;
  if (mottle > 0.55) return PAL.shellWarm;
  if (mottle > -0.15) return PAL.shellUmber;
  return PAL.shellMid;
}

function sculptCarapaceAndOakCore(g) {
  for (let y = 0; y <= 79; y++) {
    const prof = shieldProfile(y);
    const t = y / 79;
    for (let x = prof.xMin; x <= prof.xMax; x++) {
      // Upper pincer-crown cleft notch
      if (y >= 74 && Math.abs(x - (prof.center - 1)) <= Math.floor((y - 73) * 0.65)) {
        continue;
      }

      const zFront = carapaceFrontZ(x, y, prof);
      const nx = (x - prof.center) / Math.max(4, prof.halfW);
      const edgeDist = Math.min(x - prof.xMin, prof.xMax - x);
      const isRim = edgeDist <= 1 || y <= 3 || y >= 76;
      const isKeel = Math.abs(nx - 0.04) < 0.12 && y >= 12 && y <= 68;

      const shellColor = chooseCarapaceColor(x, y, nx, isRim, isKeel);
      const shellThick = isRim ? 4 : 3;

      for (let dz = 0; dz < shellThick; dz++) {
        g.set(x, y, zFront - dz, shellColor, 'scale');
      }

      // Inner wetland bog-oak plank lining (flush behind the carapace dome)
      if (!isRim && y >= 6 && y <= 73 && edgeDist >= 2) {
        const plankColor = (Math.floor((x - CX + 20) / 4) % 2 === 0) ? PAL.oakDark : PAL.oakMid;
        const zOakBack = zFront - shellThick;
        g.set(x, y, zOakBack, plankColor, 'timber');
        g.set(x, y, zOakBack - 1, plankColor, 'timber');
      }
    }

    // Thickened outer chitin roll on left & right flanks
    if (t > 0.08 && t < 0.94) {
      const zL = carapaceFrontZ(prof.xMin, y, prof);
      const zR = carapaceFrontZ(prof.xMax, y, prof);
      g.set(prof.xMin, y, zL + 1, PAL.shellRim, 'scale');
      g.set(prof.xMax, y, zR + 1, PAL.shellRim, 'scale');
    }
  }
}

function sculptSerratedCrabTeeth(g) {
  // Right outer crusher edge: 6 bold interlocking serrated crab teeth
  const rightTeethY = [16, 26, 36, 46, 56, 65];
  for (let i = 0; i < rightTeethY.length; i++) {
    const yc = rightTeethY[i];
    const len = (i === 2 || i === 3) ? 5 : 4;
    for (let dy = -2; dy <= 2; dy++) {
      const y = yc + dy;
      const prof = shieldProfile(y);
      const zBase = carapaceFrontZ(prof.xMax, y, prof);
      const reach = Math.max(1, len - Math.abs(dy));
      for (let dx = -1; dx <= reach; dx++) {
        const x = prof.xMax + dx;
        if (x >= W) continue;
        const col = dx <= 1 ? PAL.toothBase : PAL.toothIvory;
        const zOff = dx >= 2 ? 1 : 0;
        g.set(x, y, zBase + zOff, col, 'plaster');
        g.set(x, y, zBase + zOff - 1, col, 'plaster');
        if (Math.abs(dy) <= 1 && dx <= reach - 1) {
          g.set(x, y, zBase + zOff - 2, PAL.toothBase, 'plaster');
        }
      }
    }
  }

  // Left upper-flank serrated guard teeth (4 asymmetrical catcher spurs)
  const leftTeethY = [24, 38, 52, 64];
  for (let i = 0; i < leftTeethY.length; i++) {
    const yc = leftTeethY[i];
    const len = i === 1 || i === 2 ? 4 : 3;
    for (let dy = -2; dy <= 2; dy++) {
      const y = yc + dy;
      const prof = shieldProfile(y);
      const zBase = carapaceFrontZ(prof.xMin, y, prof);
      const reach = Math.max(1, len - Math.abs(dy));
      for (let dx = -1; dx <= reach; dx++) {
        const x = prof.xMin - dx;
        if (x < 0) continue;
        const col = dx <= 1 ? PAL.toothBase : PAL.toothIvory;
        const zOff = dx >= 2 ? 1 : 0;
        g.set(x, y, zBase + zOff, col, 'plaster');
        g.set(x, y, zBase + zOff - 1, col, 'plaster');
        if (Math.abs(dy) <= 1 && dx <= reach - 1) {
          g.set(x, y, zBase + zOff - 2, PAL.toothBase, 'plaster');
        }
      }
    }
  }
}

function sculptBronzeStrapsAndChape(g) {
  // Grounded forged-bronze lower chape (y = 0..7)
  for (let y = 0; y <= 7; y++) {
    const prof = shieldProfile(y);
    for (let x = prof.xMin; x <= prof.xMax; x++) {
      const zF = carapaceFrontZ(x, y, prof);
      const isEdge = x <= prof.xMin + 1 || x >= prof.xMax - 1 || y <= 2;
      const col = isEdge ? PAL.bronzeMid : PAL.bronzeDark;
      g.set(x, y, zF + 1, col, 'brass');
      g.set(x, y, zF, col, 'brass');
      if (y <= 3) {
        g.set(x, y, zF - 1, PAL.bronzeDark, 'brass');
        g.set(x, y, zF - 2, PAL.bronzeDark, 'brass');
      }
    }
  }

  // Twin curved front bronze reinforcement bands + domed rivets
  const bandYs = [22, 54];
  for (const by of bandYs) {
    for (let dy = -1; dy <= 1; dy++) {
      const y = by + dy;
      const prof = shieldProfile(y);
      for (let x = prof.xMin + 1; x <= prof.xMax - 1; x++) {
        const zF = carapaceFrontZ(x, y, prof);
        const col = dy === 0 ? PAL.bronzeMid : PAL.bronzeDark;
        g.set(x, y, zF + 1, col, 'brass');
      }
    }
    const profMid = shieldProfile(by);
    for (let rx = profMid.xMin + 4; rx <= profMid.xMax - 4; rx += 6) {
      const zF = carapaceFrontZ(rx, by, profMid);
      g.set(rx, by, zF + 2, PAL.bronzeMid, 'brass');
      if ((rx + by) % 12 === 0) {
        g.set(rx, by - 1, zF + 1, PAL.bronzeVerd, 'brass');
      }
    }
  }

  // Central dorsal bronze spine boss (y = 32..46)
  for (let y = 32; y <= 46; y++) {
    const prof = shieldProfile(y);
    const xc = Math.round(prof.center + 0.8);
    const halfSpan = y >= 36 && y <= 42 ? 3 : 2;
    for (let dx = -halfSpan; dx <= halfSpan; dx++) {
      const x = xc + dx;
      const zF = carapaceFrontZ(x, y, prof);
      const isCrown = Math.abs(dx) <= 1 && y >= 35 && y <= 43;
      g.set(x, y, zF + 1, isCrown ? PAL.bronzeMid : PAL.bronzeDark, 'brass');
      if (isCrown && Math.abs(dx) === 0 && y >= 37 && y <= 41) {
        g.set(x, y, zF + 2, PAL.bronzeMid, 'brass');
      }
    }
  }
}

function sculptBarnaclesAndMoss(g) {
  const barnacles = [
    { x: 16, y: 15, r: 2 },
    { x: 19, y: 19, r: 1 },
    { x: 14, y: 29, r: 2 },
    { x: 35, y: 61, r: 2 },
    { x: 32, y: 65, r: 1 },
    { x: 37, y: 49, r: 2 },
    { x: 17, y: 63, r: 2 },
    { x: 21, y: 68, r: 1 },
  ];

  for (const b of barnacles) {
    const prof = shieldProfile(b.y);
    if (b.x <= prof.xMin + 2 || b.x >= prof.xMax - 2) continue;
    for (let dy = -b.r; dy <= b.r; dy++) {
      for (let dx = -b.r; dx <= b.r; dx++) {
        const d2 = dx * dx + dy * dy;
        if (d2 > b.r * b.r + 1) continue;
        const x = b.x + dx;
        const y = b.y + dy;
        const p2 = shieldProfile(y);
        const zF = carapaceFrontZ(x, y, p2);
        const isCenter = dx === 0 && dy === 0;
        g.set(x, y, zF + 1, isCenter ? PAL.barnaclePore : PAL.barnacleShell, 'plaster');
        if (b.r >= 2 && d2 <= 1 && !isCenter) {
          g.set(x, y, zF + 2, PAL.barnacleShell, 'plaster');
        }
      }
    }
  }

  // Moss tufts tucked along lower & upper carapace seams
  const mossClusters = [
    { x: 17, y: 12, rx: 3, ry: 2 },
    { x: 31, y: 14, rx: 3, ry: 2 },
    { x: 16, y: 50, rx: 2, ry: 3 },
    { x: 33, y: 58, rx: 2, ry: 2 },
  ];
  for (const mc of mossClusters) {
    for (let dy = -mc.ry; dy <= mc.ry; dy++) {
      for (let dx = -mc.rx; dx <= mc.rx; dx++) {
        if ((dx * dx) / (mc.rx * mc.rx) + (dy * dy) / (mc.ry * mc.ry) > 1.0) continue;
        const x = mc.x + dx;
        const y = mc.y + dy;
        const prof = shieldProfile(y);
        if (x <= prof.xMin + 2 || x >= prof.xMax - 2) continue;
        const zF = carapaceFrontZ(x, y, prof);
        const col = ((dx + dy) & 1) === 0 ? PAL.mossBright : PAL.mossDark;
        g.set(x, y, zF + 1, col, 'foliage');
      }
    }
  }
}

function sculptRearHarness(g) {
  // Twin rear horizontal forged-bronze cross-braces anchored into the bog-oak core
  const braceYs = [22, 54];
  for (const by of braceYs) {
    const prof = shieldProfile(by);
    const x0 = prof.xMin + 4;
    const x1 = prof.xMax - 4;
    for (let y = by - 1; y <= by + 1; y++) {
      for (let x = x0; x <= x1; x++) {
        const zBack = carapaceFrontZ(x, y, prof) - 5;
        g.set(x, y, zBack, PAL.bronzeDark, 'brass');
        g.set(x, y, zBack - 1, PAL.bronzeMid, 'brass');
      }
    }
  }

  // Vertical bog-oak central reinforcement spine on rear (y = 14..64)
  for (let y = 14; y <= 64; y++) {
    const prof = shieldProfile(y);
    const xc = Math.round(prof.center);
    for (let dx = -2; dx <= 2; dx++) {
      const x = xc + dx;
      const zBack = carapaceFrontZ(x, y, prof) - 5;
      g.set(x, y, zBack, PAL.oakMid, 'timber');
      g.set(x, y, zBack - 1, PAL.oakDark, 'timber');
    }
  }

  // Quilted leather forearm pad (left-center rear, y = 30..48, x = 16..24)
  for (let y = 30; y <= 48; y++) {
    const prof = shieldProfile(y);
    for (let x = 16; x <= 24; x++) {
      const zBack = carapaceFrontZ(x, y, prof) - 5;
      const isBorder = x === 16 || x === 24 || y === 30 || y === 48;
      const col = isBorder ? PAL.leatherStitch : PAL.leatherDark;
      g.set(x, y, zBack, col, 'fur');
      g.set(x, y, zBack - 1, col, 'fur');
      if (!isBorder) {
        g.set(x, y, zBack - 2, PAL.leatherDark, 'fur');
      }
    }
  }

  // Arched leather forearm strap + bronze buckle spanning the pad (y = 36..42)
  const strapY0 = 36;
  const strapY1 = 42;
  const strapX0 = 15;
  const strapX1 = 25;
  for (let y = strapY0; y <= strapY1; y++) {
    const prof = shieldProfile(y);
    const isStitch = y === strapY0 || y === strapY1;
    for (let x = strapX0; x <= strapX1; x++) {
      const nx = (x - 20) / 5;
      const arch = Math.round((1 - nx * nx) * 5.5);
      const zAnchor = carapaceFrontZ(x, y, prof) - 6;
      const zStrap = zAnchor - arch;
      const col = isStitch ? PAL.leatherStitch : PAL.leatherDark;
      g.set(x, y, zStrap, col, 'fur');
      g.set(x, y, zStrap - 1, col, 'fur');
      // Connect anchor ends solidly into the oak backing
      if (x === strapX0 || x === strapX1) {
        for (let z = zStrap; z <= zAnchor + 2; z++) {
          g.set(x, y, z, PAL.bronzeMid, 'brass');
        }
      }
    }
    // Bronze buckle on the outer apex of the forearm strap
    if (y >= 37 && y <= 41) {
      const zApex = carapaceFrontZ(20, y, prof) - 12;
      g.set(20, y, zApex - 1, PAL.bronzeMid, 'brass');
      g.set(21, y, zApex - 1, PAL.bronzeDark, 'brass');
    }
  }

  // Vertical wrapped-leather hand grip bar (right-center rear, x = 31..33, y = 30..48)
  const gripX = 32;
  for (let y = 30; y <= 48; y++) {
    const prof = shieldProfile(y);
    const zBase = carapaceFrontZ(gripX, y, prof) - 5;
    if (y <= 32 || y >= 46) {
      // Forged bronze U-brackets connecting handle into oak backing
      for (let z = zBase - 6; z <= zBase + 1; z++) {
        for (let dx = -1; dx <= 1; dx++) {
          g.set(gripX + dx, y, z, PAL.bronzeMid, 'brass');
        }
      }
    } else {
      // Wrapped leather grip shaft
      const wrapCol = (y % 3 === 0) ? PAL.leatherStitch : PAL.leatherDark;
      for (let z = zBase - 7; z <= zBase - 5; z++) {
        for (let dx = -1; dx <= 1; dx++) {
          g.set(gripX + dx, y, z, wrapCol, 'fur');
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const entryId = typeof idOrCtx === 'string' ? idOrCtx : (ctx.id || id);
  const lod = Math.max(0, Math.floor(ctx.lodLevel ?? ctx.lod ?? 0));

  const baseGrid = grid(W, H, D, VS);
  baseGrid.materialKeys = ['scale'];
  baseGrid._matIndexByKey = new Map([['scale', 1]]);
  const g = _w7CraftPaint(baseGrid, 'scale');

  sculptCarapaceAndOakCore(g);
  sculptSerratedCrabTeeth(g);
  sculptBronzeStrapsAndChape(g);
  sculptBarnaclesAndMoss(g);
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

export const entryId = 'c6_mhg_shd_mire_crab_greatshield';
