/**
 * @file src/content/packs/weapons_tools/signature_provenance_weapons/p4w_silvermirror_moonwood_staff.js
 * Phase 4 Part B Craft - c9_wpn_silvermirror_moonwood_staff (银镜月木杖 / Silvermirror Moonwood Staff).
 * High-precision portable provenance lunar monastic staff sculpted at 1/64m (0.015625m) grain for
 * 1.75m human scale (~1.56m tall): silver-white laurel moonwood shaft with spiral-carved gilt
 * conduit groove, dove-grey velvet non-slip grip with dark silk cord bindings, gilded lotus neck
 * collar, sweeping asymmetrical moonwood crescent cradle inlaid with pale-gold trim, polished
 * high-reflectance veinsilver mirror disc (`metallic_forged`) framed by 4 glowing moonstone
 * cabochons (`translucent_crystal` + `emissive_rune`), hanging silver-silk lunar tassel with
 * moonstone bead, and grounded pale-gold ferrule endcap (minY = 0, groundOffsetY = 0, zero pedestal).
 */

import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_wpn_silvermirror_moonwood_staff';
export const id = entryId;

const VS = 1 / 64; // 0.015625m per voxel
const DIM_X = 32;
const DIM_Y = 104;
const DIM_Z = 16;

const CX = 16;
const CZ = 8;

const SIZE_M = Object.freeze([0.375, 1.5625, 0.1406]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze(['weapon', 'staff', 'veinsilver', 'moonstone', 'provenance', 'portable']),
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
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'staff',
  style: 'provenance_lunar',
  portable: true,
  interactionSockets: Object.freeze([]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '银镜月木杖',
  nameEn: 'Silvermirror Moonwood Staff',
  category: 'weapon_tool',
  voxelSizeMeters: VS,
  groundOffsetY: 0,
  atomicSpec,
  furnishingMeta,
});

const PAL = Object.freeze({
  // High-reflectance polished veinsilver mirror & dark silver bezel (metallic_forged)
  mirrorWhite: 0xf7fbff,
  silverBright: 0xd8e6f5,
  silverMid: 0x9ab0c9,
  silverDark: 0x566982,

  // Pale monastic gold ferrule, lotus collar, spiral inlay & crescent trim (metallic_forged)
  goldBright: 0xebd594,
  goldMid: 0xd4be7a,
  goldDeep: 0x8c7840,

  // Silver-white laurel moonwood shaft & crescent cradle
  moonwoodBright: 0xf2efe6,
  moonwoodMid: 0xded8ca,
  moonwoodShade: 0xb8b0a0,

  // Dove-grey velvet wrap & charcoal cord bindings
  velvetLight: 0x8c91a3,
  velvetMid: 0x6e7280,
  velvetDark: 0x4b4f5c,
  cordDark: 0x323540,

  // Silver-silk lunar tassel
  silkLight: 0xe2e8f0,
  silkMid: 0xb6c4d6,

  // Luminous moonstones (translucent_crystal + emissive_rune)
  moonstoneDeep: 0x3b76bd,
  moonstoneMid: 0x75b4f0,
  moonstoneGlow: 0xccebff,
});

function paintSphere(g, cx, cy, cz, rx, ry, rz, color, mat = 1) {
  const ix0 = Math.floor(cx - rx);
  const ix1 = Math.ceil(cx + rx);
  const iy0 = Math.floor(cy - ry);
  const iy1 = Math.ceil(cy + ry);
  const iz0 = Math.floor(cz - rz);
  const iz1 = Math.ceil(cz + rz);
  for (let y = iy0; y <= iy1; y += 1) {
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const nx = (x - cx) / rx;
        const ny = (y - cy) / ry;
        const nz = (z - cz) / rz;
        if (nx * nx + ny * ny + nz * nz <= 1.0) {
          g.set(x, y, z, color, mat);
        }
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'object' && idOrCtx !== null) ? idOrCtx : (maybeCtx || {});
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));

  // =========================================================================
  // 1. GROUNDED PALE-GOLD & VEINSILVER MONASTIC FERRULE (y = 0..7, minY = 0)
  // =========================================================================
  const ferruleR = [1.8, 2.3, 2.7, 2.9, 2.6, 2.3, 2.5, 2.2];
  for (let y = 0; y <= 7; y += 1) {
    const r = ferruleR[y];
    const r2 = r * r;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        if (y === 3 || y === 6) {
          g.set(CX + dx, y, CZ + dz, d2 > r2 * 0.55 ? PAL.silverBright : PAL.silverDark, 'metallic_forged');
        } else {
          const col = y === 0 ? PAL.goldDeep : (d2 > r2 * 0.55 ? PAL.goldBright : PAL.goldMid);
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }

  // =========================================================================
  // 2. SILVER-WHITE MOONWOOD SHAFT WITH SPIRAL GROOVE & VELVET GRIP (y = 8..65)
  // =========================================================================
  for (let y = 8; y <= 65; y += 1) {
    const isGrip = y >= 26 && y <= 47;
    const isGripRing = y === 25 || y === 48;
    const r = isGripRing ? 2.8 : (isGrip ? 2.6 : 2.25);
    const r2 = r * r;
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 3; dz += 1) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;

        if (isGripRing) {
          g.set(CX + dx, y, CZ + dz, d2 > r2 * 0.55 ? PAL.goldBright : PAL.goldMid, 'metallic_forged');
          continue;
        }

        if (isGrip) {
          // Dove-grey velvet wrap with criss-cross charcoal cord lashings
          const cordA = (y + dx + dz + 16) % 5 === 0;
          const cordB = (y - dx + dz + 16) % 5 === 0;
          if (cordA || cordB) {
            g.set(CX + dx, y, CZ + dz, PAL.cordDark, 1);
          } else {
            const col = ((y + dx) & 1) === 0 ? PAL.velvetLight : ((y & 2) === 0 ? PAL.velvetMid : PAL.velvetDark);
            g.set(CX + dx, y, CZ + dz, col, 1);
          }
          continue;
        }

        // Helical pale-gold & veinsilver conduit groove carved around moonwood shaft
        const angleStep = Math.round(Math.atan2(dz, dx) * 2.5);
        const phase = (y + angleStep + 40) % 9;
        if (phase === 0 && d2 > r2 * 0.35) {
          g.set(CX + dx, y, CZ + dz, PAL.goldMid, 'metallic_forged');
        } else if (phase === 1 && d2 > r2 * 0.45) {
          g.set(CX + dx, y, CZ + dz, PAL.silverMid, 'metallic_forged');
        } else {
          const grain = ((y + dx * 2 + dz) % 4 === 0);
          const col = grain ? PAL.moonwoodShade : ((dx + dz) >= 0 ? PAL.moonwoodBright : PAL.moonwoodMid);
          g.set(CX + dx, y, CZ + dz, col, 1);
        }
      }
    }
  }

  // =========================================================================
  // 3. GILDED LOTUS NECK COLLAR & MIRROR CRADLE PEDESTAL (y = 65..74)
  // =========================================================================
  for (let y = 65; y <= 71; y += 1) {
    const t = (y - 65) / 6;
    const rx = 2.6 + Math.sin(t * Math.PI) * 1.9 + t * 0.8;
    const rz = 2.6 + Math.sin(t * Math.PI) * 1.3;
    for (let dx = -5; dx <= 5; dx += 1) {
      for (let dz = -4; dz <= 4; dz += 1) {
        const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (d2 > 1.0) continue;
        const isSilverPetal = y >= 67 && y <= 69 && (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) && d2 > 0.55;
        if (isSilverPetal) {
          g.set(CX + dx, y, CZ + dz, PAL.silverBright, 'metallic_forged');
        } else {
          const col = y === 65 || y === 71 ? PAL.goldDeep : (d2 > 0.6 ? PAL.goldBright : PAL.goldMid);
          g.set(CX + dx, y, CZ + dz, col, 'metallic_forged');
        }
      }
    }
  }
  // Collar front & back moonstone cabochons
  for (const sz of [-4, 4]) {
    g.set(CX, 68, CZ + sz, PAL.moonstoneGlow, 'emissive_rune');
    g.set(CX - 1, 68, CZ + sz, PAL.moonstoneMid, 'translucent_crystal');
    g.set(CX + 1, 68, CZ + sz, PAL.moonstoneMid, 'translucent_crystal');
  }

  // Solid carved moonwood & gold bridge connecting lotus neck to mirror base (y = 71..76)
  g.box(CX - 2, 71, CZ - 2, CX + 3, 76, CZ + 2, PAL.moonwoodMid, 1);
  g.box(CX - 1, 71, CZ - 2, CX + 2, 75, CZ + 2, PAL.goldMid, 'metallic_forged');

  // =========================================================================
  // 4. SWEEPING ASYMMETRICAL MOONWOOD CRESCENT CRADLE (y = 69..99)
  // =========================================================================
  const crescentCtrl = [
    [CX + 2.5, 70.5],
    [CX - 3.5, 72.0],
    [CX - 8.5, 76.5],
    [CX - 10.5, 83.0],
    [CX - 8.5, 90.0],
    [CX - 3.0, 95.5],
    [CX + 3.5, 98.0],
    [CX + 7.5, 97.5],
  ];
  const samples = 56;
  for (let s = 0; s <= samples; s += 1) {
    const u = s / samples;
    const segF = u * (crescentCtrl.length - 1);
    const i0 = Math.min(crescentCtrl.length - 2, Math.floor(segF));
    const f = segF - i0;
    const x = crescentCtrl[i0][0] * (1 - f) + crescentCtrl[i0 + 1][0] * f;
    const y = crescentCtrl[i0][1] * (1 - f) + crescentCtrl[i0 + 1][1] * f;

    // Taper smoothly toward the upper crescent horn tip
    const radXY = 2.4 * (1 - u * 0.52);
    const radZ = 2.2 * (1 - u * 0.45);
    const colWood = (s % 4 === 0) ? PAL.moonwoodShade : ((s & 1) === 0 ? PAL.moonwoodBright : PAL.moonwoodMid);
    paintSphere(g, x, y, CZ, radXY, radXY, radZ, colWood, 1);

    // Outer hammered pale-gold spine trim along the crescent back
    const outX = x - 1.15 * (1 - u * 0.35);
    const outY = y + 0.65 * u;
    paintSphere(g, outX, outY, CZ, Math.max(0.95, radXY * 0.55), Math.max(0.95, radXY * 0.55), Math.max(1.0, radZ * 0.65),
      (s % 3 === 0) ? PAL.goldBright : PAL.goldMid, 'metallic_forged');
  }
  // Tapered gilt crescent horn finial tip
  g.box(CX + 7, 97, CZ - 1, CX + 9, 98, CZ + 1, PAL.goldBright, 'metallic_forged');
  g.set(CX + 10, 97, CZ, PAL.mirrorWhite, 'metallic_forged');

  // =========================================================================
  // 5. POLISHED VEINSILVER MIRROR DISC & 4 MOONSTONES (MX = CX + 1, MY = 83)
  // =========================================================================
  const MX = CX + 1;
  const MY = 83;
  for (let dy = -8; dy <= 8; dy += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r > 7.4) continue;
      if (r >= 5.7) {
        // Beveled dark-silver & pale-gold mirror bezel frame
        const isGoldRim = r >= 6.7 || ((Math.abs(dx) + Math.abs(dy)) % 4 === 0);
        const bezelCol = isGoldRim ? PAL.goldMid : PAL.silverDark;
        g.box(MX + dx, MY + dy, CZ - 2, MX + dx, MY + dy, CZ + 2, bezelCol, 'metallic_forged');
      } else {
        // High-reflectance polished veinsilver mirror plate with diagonal lunar sheen
        const diag = dx + dy;
        let mirrorCol = PAL.silverBright;
        if (diag >= -1 && diag <= 2) {
          mirrorCol = PAL.mirrorWhite;
        } else if (diag <= -4 || diag >= 5) {
          mirrorCol = PAL.silverMid;
        }
        // Subtle etched crescent line inside mirror face
        const innerR = Math.hypot(dx - 0.8, dy);
        if (r > 3.6 && r < 4.5 && innerR > 3.9 && dx < 1) {
          mirrorCol = PAL.silverDark;
        }
        g.box(MX + dx, MY + dy, CZ - 1, MX + dx, MY + dy, CZ + 1, mirrorCol, 'metallic_forged');
      }
    }
  }

  // 4 cardinal glowing moonstones mounted in silver bezels on mirror rim
  const gemOffsets = [
    [MX, MY + 7],
    [MX, MY - 7],
    [MX + 7, MY],
    [MX - 7, MY],
  ];
  for (const [gx, gy] of gemOffsets) {
    g.box(gx - 1, gy - 1, CZ - 2, gx + 1, gy + 1, CZ + 2, PAL.moonstoneDeep, 'translucent_crystal');
    g.box(gx, gy, CZ - 3, gx, gy, CZ + 3, PAL.moonstoneGlow, 'emissive_rune');
    g.set(gx, gy, CZ - 2, PAL.moonstoneMid, 'translucent_crystal');
    g.set(gx, gy, CZ + 2, PAL.moonstoneMid, 'translucent_crystal');
  }

  // =========================================================================
  // 6. RIGHT HANGING SILVER-SILK LUNAR TASSEL & MOONSTONE BEAD (ZERO FLOATING)
  // =========================================================================
  // Gilded hanging ear loop on lower-right mirror rim
  g.box(CX + 7, 77, CZ - 1, CX + 9, 79, CZ + 1, PAL.goldBright, 'metallic_forged');
  // Upper silver-silk cord descending from ear to moonstone bead
  g.box(CX + 9, 71, CZ - 1, CX + 10, 78, CZ + 1, PAL.silkLight, 1);
  // Faceted hanging moonstone bead (y = 68..71)
  g.box(CX + 8, 68, CZ - 1, CX + 11, 71, CZ + 1, PAL.moonstoneMid, 'translucent_crystal');
  g.box(CX + 9, 69, CZ - 2, CX + 10, 70, CZ + 2, PAL.moonstoneGlow, 'emissive_rune');
  // Fluted silver-silk tassel body (y = 58..67)
  for (let y = 58; y <= 67; y += 1) {
    const isBand = y === 67;
    const minX = y <= 61 ? CX + 8 : CX + 9;
    const maxX = y <= 61 ? CX + 11 : CX + 10;
    for (let x = minX; x <= maxX; x += 1) {
      for (let dz = -1; dz <= 1; dz += 1) {
        if (isBand) {
          g.set(x, y, CZ + dz, PAL.goldMid, 'metallic_forged');
        } else {
          const col = ((x + dz) & 1) === 0 ? PAL.silkLight : (y < 61 ? PAL.velvetLight : PAL.silkMid);
          g.set(x, y, CZ + dz, col, 1);
        }
      }
    }
  }
  // Subtle silver-silk tie-cord anchoring lower tassel loop back to shaft (y = 62..64)
  g.box(CX + 2, 63, CZ, CX + 8, 64, CZ, PAL.silkMid, 1);

  g.pruneFloatingVoxels({ policy: 'ground' });
  ctx.inspectGrid?.(g, 'root');
  return finish(resolvedId, g, ctx, { atomicSpec, furnishingMeta, groundOffsetY: 0 });
}

export default spec;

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
