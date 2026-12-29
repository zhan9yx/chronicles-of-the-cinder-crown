import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_northmarch_wolftooth_axe';

// 北境狼牙斧 (Northmarch Wolftooth Hatchet)
// One-handed northern bearded battleaxe (~0.90m): iron-capped bone pommel,
// leather-wrapped ash haft with shaggy winter wolf-fur hand-cuff, heavy forged
// iron axe eye with frost-rune inlay, deep shield-hooking bearded frost-steel
// blade, and riveted white beast-bone back-spine with 3 jagged wolf-tooth spikes.

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'axe', 'hatchet', 'battleaxe', 'melee', 'provenance', 'portable']),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.90, 0.12]),
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: Object.freeze([0.34, 0.90, 0.12]),
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'weapon_rack_or_surface',
  interactionSockets: Object.freeze([]),
});

const C = {
  // Frost-steel blade & forged iron socket
  edgeBright: 0xebf2f7,
  bevelLight: 0xd0dce6,
  metalLight: 0xb8c6d4,
  metalMid: 0x707e8c,
  ironMid: 0x4c5866,
  ironDark: 0x38414a,
  ironShadow: 0x252c33,

  // Glacial frost-rune inlay
  runeGlow: 0xa6ebff,
  runeCore: 0x4ca3c9,

  // White beast-bone spine brace & wolf fangs
  boneHi: 0xf2ede0,
  boneMain: 0xe8e2d3,
  boneMid: 0xd1c7b2,
  boneShadow: 0xa39782,

  // Shaggy winter wolf-fur cuff
  furLight: 0xd6d1c7,
  furMid: 0xb3aca0,
  furDark: 0x8c857b,
  furShadow: 0x635e57,

  // Northern ash-wood haft
  ashHi: 0xa67c52,
  ashMain: 0x8f6b46,
  ashMid: 0x755536,
  ashDeep: 0x61452a,

  // Wrapped winter-leather grip
  leatherHi: 0x634630,
  leatherMid: 0x4d3624,
  leatherDark: 0x3a2819,
  leatherShadow: 0x291c12,
};

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : ENTRY_ID;
  const lod = Number.isFinite(ctx.lod) ? ctx.lod : 0;
  const finishOpts = { ...ctx, lodStep: lod >= 1 ? 2 : 1 };

  const VS = 1 / 128; // 0.0078125m per voxel; y = 0..115 => ~0.90m
  const W = 48;
  const H = 118;
  const D = 20;
  const cx = 20;
  const cz = 10;

  const g = grid(W, H, D, VS);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  _w7CraftPaint(g, 'timber');

  const put = (x, y, z, color, channel = 'timber') => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= W || iy < 0 || iy >= H || iz < 0 || iz >= D) return;
    g.set(ix, iy, iz, color, channel);
  };

  // Helper: subtle ergonomic S-curve of the ash haft
  const haftCenterX = (y) => {
    if (y < 10) return cx - (10 - y) * 0.14;
    if (y <= 46) return cx + Math.sin(((y - 10) / 36) * Math.PI) * 0.6;
    if (y <= 82) return cx - Math.sin(((y - 46) / 36) * Math.PI) * 0.9;
    return cx;
  };

  // =========================================================================
  // 1. IRON-CAPPED WOLF-FANG BONE POMMEL (y = 0..10) — Grounded at y = 0
  // =========================================================================
  for (let y = 0; y <= 10; y++) {
    const hx = haftCenterX(y);
    const t = y / 10;
    const rx = y <= 2 ? 3.2 : 3.6 - t * 0.6;
    const rz = y <= 2 ? 2.8 : 3.1 - t * 0.5;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        if (y <= 2 || y === 10) {
          const col = y === 0 ? C.ironShadow : (d2 > 0.65 ? C.metalMid : C.ironDark);
          put(hx + dx, y, cz + dz, col, 'forged_metal');
        } else {
          const ridge = (Math.abs(dx) + Math.abs(dz)) % 3 === 0;
          let col = C.boneMain;
          if (dx < -1) col = C.boneHi;
          else if (dx > 1) col = C.boneShadow;
          else if (ridge) col = C.boneMid;
          put(hx + dx, y, cz + dz, col, 'plaster');
        }
      }
    }
  }

  // Pommel rear wolf-fang hook spur on -x side (y = 2..6)
  for (let s = 0; s <= 6; s++) {
    const t = s / 6;
    const sx = haftCenterX(4) - 2.5 - t * 3.5;
    const sy = 5.5 - t * 2.5;
    const rad = 1.6 - t * 0.8;
    for (let dx = -2; dx <= 2; dx++) {
      for (let dy = -2; dy <= 2; dy++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (dx * dx + dy * dy + dz * dz > rad * rad) continue;
          const col = t > 0.65 ? C.boneHi : (dy > 0 ? C.boneMain : C.boneShadow);
          put(sx + dx, sy + dy, cz + dz, col, 'plaster');
        }
      }
    }
  }

  // =========================================================================
  // 2. LEATHER-WRAPPED GRIP (y = 11..30)
  // =========================================================================
  for (let y = 11; y <= 30; y++) {
    const hx = haftCenterX(y);
    const t = (y - 11) / 19;
    const rx = 2.8 + Math.sin(t * Math.PI) * 0.4;
    const rz = 2.4 + Math.sin(t * Math.PI) * 0.35;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        if (y === 11 || y === 30) {
          put(hx + dx, y, cz + dz, d2 > 0.6 ? C.metalMid : C.ironDark, 'forged_metal');
          continue;
        }
        const ang = Math.atan2(dz, dx);
        const strap = ((y * 0.85 + ang * 1.4) % 3.6 + 3.6) % 3.6;
        let col = C.leatherMid;
        if (strap < 0.75) col = C.leatherShadow;
        else if (strap < 1.5) col = C.leatherDark;
        else if (strap > 2.85 && dx < 0) col = C.leatherHi;
        put(hx + dx, y, cz + dz, col, 'fur');
      }
    }
  }

  // =========================================================================
  // 3. SHAGGY WINTER WOLF-FUR HAND-CUFF (y = 31..46)
  // =========================================================================
  for (let y = 31; y <= 46; y++) {
    const hx = haftCenterX(y);
    const t = (y - 31) / 15;
    const baseR = 4.2 + Math.sin(t * Math.PI) * 1.6;
    const isTie = y === 31 || y === 46;

    for (let dx = -7; dx <= 7; dx++) {
      for (let dz = -7; dz <= 7; dz++) {
        const ang = Math.atan2(dz, dx);
        // Organic shaggy fur tufts around perimeter
        const tuft = isTie ? 0 : (Math.sin(ang * 7 + y * 0.55) * 0.55 + Math.cos(ang * 5 - y * 0.4) * 0.35);
        const rx = (isTie ? 4.3 : baseR + tuft);
        const rz = (isTie ? 3.9 : baseR * 0.92 + tuft);
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;

        if (isTie) {
          put(hx + dx, y, cz + dz, (dx + dz) % 2 === 0 ? C.leatherHi : C.leatherDark, 'fur');
        } else {
          const h = Math.abs(Math.round(dx * 5 + y * 7 + dz * 11)) % 7;
          let col = C.furMid;
          if (d2 > 0.72 && (h === 0 || h === 1)) col = C.furLight;
          else if (h === 2 || h === 3) col = C.furDark;
          else if (h === 6) col = C.furShadow;
          put(hx + dx, y, cz + dz, col, 'fur');
        }
      }
    }
  }

  // =========================================================================
  // 4. ASH-WOOD HAFT, IRON LANGETS & BONE TOP FINIAL (y = 47..115)
  // =========================================================================
  for (let y = 47; y <= 108; y++) {
    const hx = haftCenterX(y);
    const rx = y >= 80 ? 3.2 : 2.9;
    const rz = y >= 80 ? 2.7 : 2.4;
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;

        // Iron langet reinforcement straps running down ±z faces below socket (y = 66..83)
        const onLanget = y >= 66 && y <= 83 && Math.abs(dx) <= 1 && Math.abs(dz) >= 2;
        if (onLanget) {
          const isRivet = (y === 70 || y === 76) && dx === 0;
          put(hx + dx, y, cz + dz, isRivet ? C.metalLight : C.ironDark, 'forged_metal');
          continue;
        }

        // Woodgrain shading
        const grain = Math.abs(Math.round(dx * 3 + Math.floor(y / 3) + dz * 2)) % 4;
        let col = C.ashMain;
        if (grain === 0 && dx <= 0) col = C.ashHi;
        else if (grain === 2) col = C.ashMid;
        else if (grain === 3) col = C.ashDeep;
        put(hx + dx, y, cz + dz, col, 'timber');
      }
    }
  }

  // Carved bone crown finial above axe eye (y = 109..115)
  for (let y = 109; y <= 115; y++) {
    const t = (y - 109) / 6;
    const rx = 3.4 * (1 - t * 0.62);
    const rz = 2.9 * (1 - t * 0.62);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        if (y === 109) {
          put(cx + dx, y, cz + dz, C.ironMid, 'forged_metal');
        } else {
          const col = dx < 0 ? C.boneHi : (dx > 1 ? C.boneShadow : C.boneMain);
          put(cx + dx, y, cz + dz, col, 'plaster');
        }
      }
    }
  }

  // =========================================================================
  // 5. HEAVY FORGED IRON AXE SOCKET & FROST-RUNE INLAY (y = 82..108)
  // =========================================================================
  for (let y = 82; y <= 108; y++) {
    const isRim = y <= 84 || y >= 106;
    const halfZ = isRim ? 4 : 3;
    for (let dx = -4; dx <= 5; dx++) {
      for (let dz = -halfZ; dz <= halfZ; dz++) {
        if (Math.abs(dz) === halfZ && (dx === -4 || dx === 5)) continue;
        let col = C.ironDark;
        if (isRim) {
          col = Math.abs(dz) === halfZ ? C.metalMid : C.ironMid;
        } else if (Math.abs(dz) === 3) {
          col = (y % 4 === 0) ? C.ironMid : C.ironDark;
        } else {
          col = C.ironShadow;
        }
        put(cx + dx, y, cz + dz, col, 'forged_metal');
      }
    }
  }

  // Frost-rune diamond medallion inset on both ±z cheeks of the axe socket (y = 91..99)
  for (let side of [-1, 1]) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const manh = Math.abs(dx) + Math.abs(dy);
        if (manh > 4) continue;
        const z = cz + side * 4;
        if (manh <= 2) {
          const col = manh <= 1 ? C.runeGlow : C.runeCore;
          put(cx + dx, 95 + dy, z, col, 'emissive_rune');
        } else {
          put(cx + dx, 95 + dy, z, C.metalLight, 'forged_metal');
        }
      }
    }
  }

  // =========================================================================
  // 6. BEARDED SHIELD-HOOKING FROST-STEEL AXE BLADE (+x side, y = 62..112)
  // =========================================================================
  for (let y = 62; y <= 112; y++) {
    const t = (y - 62) / 50; // 0 at lower beard hook tip, 1 at top horn

    // Sweeping convex cutting edge on +x: widest near mid-upper belly, curved horns at top & bottom
    const edgeCurve = Math.sin(t * Math.PI * 0.92 + 0.12);
    const outerX = cx + 15.5 + edgeCurve * 8.5 + (t > 0.75 ? (t - 0.75) * 6.0 : 0);

    // Inner contour: deep bearded shield-hooking cutout below y = 84
    let innerX;
    if (y < 84) {
      const bt = (84 - y) / 22; // 0 at socket base -> 1 at beard bottom tip
      innerX = cx + 5.0 + Math.pow(bt, 0.72) * 10.5;
    } else if (y > 106) {
      const tt = (y - 106) / 6;
      innerX = cx + 4.0 + tt * 9.0;
    } else {
      innerX = cx + 4.0;
    }

    const xMin = Math.floor(innerX);
    const xMax = Math.ceil(outerX);
    const span = Math.max(1, outerX - innerX);

    for (let ix = xMin; ix <= xMax; ix++) {
      const fromEdge = outerX - ix; // 0 at cutting edge
      const u = clamp((ix - innerX) / span, 0, 1);

      // Taper cross-section thickness from sturdy socket neck to 1-voxel razor edge
      let halfZ;
      if (fromEdge <= 1.2) {
        halfZ = 0; // razor frost-bright edge
      } else if (fromEdge <= 3.6) {
        halfZ = 1; // ground steel bevel
      } else if (y >= 84 && y <= 106 && u < 0.35) {
        halfZ = 2; // reinforced neck near socket
      } else {
        halfZ = 1; // thinned beard & cheek
      }

      // Decorative recessed fuller arc along mid-blade
      const inFuller = fromEdge >= 5.2 && fromEdge <= 7.8 && y >= 72 && y <= 104;

      for (let dz = -halfZ; dz <= halfZ; dz++) {
        let col = C.ironMid;
        if (fromEdge <= 1.2) {
          col = C.edgeBright;
        } else if (fromEdge <= 2.6) {
          col = C.bevelLight;
        } else if (fromEdge <= 4.2) {
          col = C.metalLight;
        } else if (inFuller) {
          col = Math.abs(dz) === halfZ ? C.ironDark : C.ironShadow;
        } else if (fromEdge <= 9.0) {
          col = C.metalMid;
        } else {
          col = Math.abs(dz) === halfZ ? C.ironMid : C.ironDark;
        }

        // Subtle frost-etched northern knotwork dot along upper fuller
        if (inFuller && Math.abs(dz) === halfZ && (y % 6 === 0) && fromEdge >= 6.0 && fromEdge <= 7.0) {
          col = C.runeCore;
        }

        put(ix, y, cz + dz, col, 'forged_metal');
      }
    }
  }

  // =========================================================================
  // 7. RIVETED WHITE BEAST-BONE SPINE BRACE & 3 JAGGED WOLF-TOOTH SPIKES (-x)
  // =========================================================================
  // Heavy carved white bone spine plate riveted onto the rear of the axe eye (y = 83..107)
  for (let y = 83; y <= 107; y++) {
    const taper = (y <= 85 || y >= 105) ? 1 : 0;
    for (let dx = -8 + taper; dx <= -4; dx++) {
      for (let dz = -3 + taper; dz <= 3 - taper; dz++) {
        // Iron rivet heads pinning bone brace to iron socket
        const isRivet = (y === 87 || y === 95 || y === 103) && dx === -5 && Math.abs(dz) === 3 - taper;
        if (isRivet) {
          put(cx + dx, y, cz + dz, C.metalLight, 'forged_metal');
          continue;
        }
        let col = C.boneMain;
        if (dx === -8 + taper) col = C.boneHi;
        else if (Math.abs(dz) === 3 - taper) col = C.boneMid;
        else if (dx === -4) col = C.boneShadow;
        put(cx + dx, y, cz + dz, col, 'plaster');
      }
    }
  }

  // 3 jagged curved wolf-tooth spikes projecting from the bone back-spine (-x)
  const fangs = [
    { y0: 87, len: 9.5, drop: 3.2, r0: 2.2 },
    { y0: 95, len: 11.5, drop: 2.6, r0: 2.5 },
    { y0: 103, len: 9.0, drop: 1.8, r0: 2.1 },
  ];

  for (const fang of fangs) {
    for (let s = 0; s <= 18; s++) {
      const t = s / 18;
      const fx = cx - 7.0 - t * fang.len;
      const fy = fang.y0 - Math.pow(t, 1.45) * fang.drop;
      const rad = fang.r0 * (1 - t * 0.78);
      const rLim = Math.ceil(rad);

      for (let dx = -rLim; dx <= rLim; dx++) {
        for (let dy = -rLim; dy <= rLim; dy++) {
          for (let dz = -rLim; dz <= rLim; dz++) {
            const d2 = (dx * dx + dy * dy + dz * dz) / Math.max(0.25, rad * rad);
            if (d2 > 1.0) continue;
            let col = C.boneMain;
            if (t > 0.72) col = C.boneHi;
            else if (dy > 0) col = C.boneHi;
            else if (dy < 0) col = C.boneShadow;
            else if (t < 0.25) col = C.boneMid;
            put(fx + dx, fy + dy, cz + dz, col, 'plaster');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return finish(entryId, g, finishOpts, { atomicSpec, furnishingMeta, groundOffsetY: 0 });
}

export default { atomicSpec, furnishingMeta, build };

function _w7CraftPaint(g, defaultPreset = 'timber') {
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

export const entryId = 'c9_wpn_northmarch_wolftooth_axe';
