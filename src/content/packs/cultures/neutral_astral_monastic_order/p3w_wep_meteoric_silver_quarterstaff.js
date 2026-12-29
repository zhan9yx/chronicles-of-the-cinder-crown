/**
 * @file src/content/packs/cultures/neutral_astral_monastic_order/p3w_wep_meteoric_silver_quarterstaff.js
 * Wave P3A27 - Portable Weapon (AtomicSpec v1 `item`):
 * `c3_as_wep_meteoric_silver_quarterstaff` - 陨银星仪长杖
 * (Meteoric Silver Astral Quarterstaff).
 *
 * Sculpted at 8mm voxel resolution (<= 0.009m, ~1.88m handheld monastic quarterstaff
 * resting directly on its tapered meteoric-silver butt ferrule at Y = 0 - NO welded base):
 *  - Turned monastic ebony shaft with longitudinal wood-grain striations and recessed
 *    astral rune grooves (`emissive_rune`).
 *  - Deep indigo monastic cloth grip wraps with crisscrossed bindings and hanging
 *    astral-blue rune ribbon streamers below the upper collar.
 *  - Hammered meteoric bright-silver (`metallic_forged`) lower ferrule, banded astrolabe
 *    collars, intersecting hollow armillary star-rings, and starburst finial spikes.
 *  - Faceted translucent moonlight crystal core (`translucent_crystal`) suspended inside
 *    the open armillary cage with a glowing astral heart (`emissive_rune`).
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c3_as_wep_meteoric_silver_quarterstaff';
export const entryId = id;

const VS = 0.008; // 8mm fine monastic weapon craft (<= 0.009m)
const DIM_X = 44; // 0.352m grid span
const DIM_Y = 240; // 1.920m grid span
const DIM_Z = 44; // 0.352m grid span
const CX = 22;
const CZ = 22;

const MAT_METAL = 'forged_metal';
const MAT_CRYSTAL = 'glass';
const MAT_RUNE = 'emissive_rune';
const MAT_TIMBER = 'timber';
const MAT_FABRIC = 'fabric';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.28, 1.888, 0.232]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'quarterstaff',
      'staff',
      'astral_order',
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

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function pickPalette(palette, t) {
  const idx = Math.max(0, Math.min(palette.length - 1, Math.floor(t * palette.length)));
  return palette[idx];
}

// Monastic ebony shaft shades
const EBONY_DARK = 0x1a161c;
const EBONY_MID = 0x26202a;
const EBONY_WARM = 0x332b38;
const EBONY_HIGH = 0x413847;
const EBONY_PAL = [EBONY_DARK, EBONY_MID, EBONY_WARM, EBONY_HIGH];

// Meteoric bright silver shades
const SILVER_SHADOW = 0x7b8698;
const SILVER_MID = 0xa8b5c7;
const SILVER_BRIGHT = 0xcfd9e6;
const SILVER_SPEC = 0xe9f0f8;
const SILVER_PAL = [SILVER_SHADOW, SILVER_MID, SILVER_BRIGHT, SILVER_SPEC];

// Deep astral indigo cloth wrap and ribbon shades
const CLOTH_DEEP = 0x15223d;
const CLOTH_INDIGO = 0x1f3259;
const CLOTH_MID = 0x2c4578;
const CLOTH_EDGE = 0x41609c;
const CLOTH_SILVER_TRIM = 0x8ea4c9;
const CLOTH_PAL = [CLOTH_DEEP, CLOTH_INDIGO, CLOTH_MID, CLOTH_EDGE];

// Moonlight translucent crystal shades
const MOON_DEEP = 0x6eaee8;
const MOON_MID = 0x9ed4fa;
const MOON_LIGHT = 0xccecff;
const MOON_PURE = 0xebf8ff;

// Emissive astral rune shades
const RUNE_DEEP = 0x36b5f5;
const RUNE_BRIGHT = 0x6ce3ff;
const RUNE_CORE = 0xb8f6ff;

function sculptQuarterstaff(g) {
  // ---------------------------------------------------------------------------
  // 1. Tapered meteoric-silver butt-cap ferrule resting cleanly on Y = 0
  //    (NO welded pedestal or display base)
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 18; y++) {
    let r = 2.45;
    if (y === 0) r = 1.25;
    else if (y === 1) r = 1.65;
    else if (y === 2) r = 1.95;
    else if (y <= 5) r = 2.15 + (y - 2) * 0.08;
    else if (y === 9 || y === 10 || y === 17 || y === 18) r = 2.75; // raised silver astrolabe bands
    else if (y >= 11 && y <= 16) r = 2.38;

    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const n = hash3(CX + dx, y, CZ + dz);
        const isBand = (y === 9 || y === 10 || y === 17 || y === 18);
        const isNotch = (y === 13 || y === 14) && (Math.abs(dx) === 0 || Math.abs(dz) === 0) && dist > r - 0.9;
        if (isNotch) {
          g.set(CX + dx, y, CZ + dz, RUNE_DEEP, MAT_RUNE);
        } else {
          const col = isBand
            ? (n > 0.45 ? SILVER_SPEC : SILVER_BRIGHT)
            : pickPalette(SILVER_PAL, 0.25 + n * 0.65);
          g.set(CX + dx, y, CZ + dz, col, MAT_METAL);
        }
      }
    }
  }

  // Lower star-ring guard encircling the ferrule collar (y = 10..17)
  const lowerRingY = 14;
  const lowerRingR = 4.6;
  for (let a = 0; a < 48; a++) {
    const ang = (a / 48) * Math.PI * 2;
    const rx = Math.round(CX + Math.cos(ang) * lowerRingR);
    const rz = Math.round(CZ + Math.sin(ang) * lowerRingR);
    const tiltY = Math.round(lowerRingY + Math.sin(ang * 2) * 1.1);
    const col = a % 6 === 0 ? SILVER_SPEC : SILVER_BRIGHT;
    g.set(rx, tiltY, rz, col, MAT_METAL);
    if (a % 12 === 0) {
      // Short radial strut connecting star-ring to lower collar
      for (let s = 2; s <= 4; s++) {
        const sx = Math.round(CX + Math.cos(ang) * s);
        const sz = Math.round(CZ + Math.sin(ang) * s);
        g.set(sx, lowerRingY, sz, SILVER_MID, MAT_METAL);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Main monastic ebony shaft (y = 19..176) with subtle octagonal bevel,
  //    natural ebony grain, recessed astral rune inlays, and cloth grip wraps
  // ---------------------------------------------------------------------------
  for (let y = 19; y <= 176; y++) {
    const inLowerGrip = y >= 56 && y <= 94;
    const inUpperGrip = y >= 112 && y <= 148;
    const inGrip = inLowerGrip || inUpperGrip;

    // Slight entasis near mid-shaft, subtle flare near top collar
    let baseR = 2.22;
    if (y >= 165) baseR = 2.22 + ((y - 165) / 11) * 0.48;
    if (inGrip) baseR = 2.52;

    const rCeil = Math.ceil(baseR + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > baseR) continue;
        const x = CX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (inGrip) {
          // Crisscrossed monastic indigo cloth wrap with helical seam shadows
          const ang = Math.atan2(dz, dx);
          const helixA = ((y * 0.42 + (ang / Math.PI) * 2.0) % 2.4 + 2.4) % 2.4;
          const helixB = ((y * 0.42 - (ang / Math.PI) * 2.0) % 2.4 + 2.4) % 2.4;
          const isSeam = helixA < 0.34 || helixB < 0.34;
          const isRuneStitch =
            (y % 8 === 0) &&
            dist >= baseR - 0.85 &&
            (Math.abs(dx) === 0 || Math.abs(dz) === 0);

          if (isRuneStitch) {
            g.set(x, y, z, RUNE_BRIGHT, MAT_RUNE);
          } else if (isSeam) {
            g.set(x, y, z, CLOTH_DEEP, MAT_FABRIC);
          } else {
            const c = pickPalette(CLOTH_PAL, 0.25 + n * 0.72);
            g.set(x, y, z, c, MAT_FABRIC);
          }
        } else {
          // Carved dark ebony wood with vertical grain and inlaid astral runes
          const grain = Math.sin(y * 0.14 + dx * 1.1 - dz * 0.9) * 0.5 + 0.5;
          const onSurface = dist >= baseR - 0.88;
          const isRuneChannel =
            onSurface &&
            ((y >= 24 && y <= 50) || (y >= 98 && y <= 108) || (y >= 153 && y <= 170)) &&
            ((dx === 0 && (y % 5 === 0 || y % 5 === 1)) ||
              (dz === 0 && (y % 7 === 2 || y % 7 === 3)));

          if (isRuneChannel) {
            g.set(x, y, z, y % 2 === 0 ? RUNE_BRIGHT : RUNE_DEEP, MAT_RUNE);
          } else {
            const c = pickPalette(EBONY_PAL, grain * 0.65 + n * 0.35);
            g.set(x, y, z, c, MAT_TIMBER);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Meteoric-silver astrolabe collar rings framing the grip sections
  // ---------------------------------------------------------------------------
  const collarYs = [54, 96, 110, 150, 174];
  for (const cy of collarYs) {
    const halfH = cy === 174 ? 3 : 2;
    const outerR = cy === 174 ? 3.45 : 2.95;
    for (let dy = -halfH; dy <= halfH; dy++) {
      const y = cy + dy;
      const r = Math.abs(dy) === halfH ? outerR - 0.32 : outerR;
      const rCeil = Math.ceil(r + 0.5);
      for (let dx = -rCeil; dx <= rCeil; dx++) {
        for (let dz = -rCeil; dz <= rCeil; dz++) {
          const dist = Math.hypot(dx, dz);
          if (dist > r || dist < 1.8) continue;
          const n = hash3(CX + dx, y, CZ + dz);
          const isCenterRune =
            dy === 0 &&
            dist >= r - 0.85 &&
            (Math.abs(dx) <= 1 && Math.abs(dz) >= 2 || Math.abs(dz) <= 1 && Math.abs(dx) >= 2);
          if (isCenterRune && (cy === 96 || cy === 110 || cy === 174)) {
            g.set(CX + dx, y, CZ + dz, RUNE_BRIGHT, MAT_RUNE);
          } else {
            const col = dy === 0 ? SILVER_SPEC : pickPalette(SILVER_PAL, 0.3 + n * 0.65);
            g.set(CX + dx, y, CZ + dz, col, MAT_METAL);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Deep-blue astral rune sash ribbons draped below the upper collar
  //    (two flowing monastic cloth tails with silver trim & glowing rune glyphs)
  // ---------------------------------------------------------------------------
  const ribbonSpecs = [
    { side: 1, zOff: 2, len: 34, swayX: 4.5, swayZ: 2.2 },
    { side: -1, zOff: -2, len: 28, swayX: -3.8, swayZ: -2.6 },
  ];
  for (const rb of ribbonSpecs) {
    for (let i = 0; i <= rb.len; i++) {
      const t = i / rb.len;
      const y = 172 - i;
      const cx = CX + rb.side * (3.1 + Math.sin(t * Math.PI * 1.15) * 1.6 + t * Math.abs(rb.swayX));
      const cz = CZ + rb.zOff + Math.sin(t * Math.PI * 1.6) * rb.swayZ;
      const halfW = t > 0.85 ? 0 : 1;
      for (let w = -halfW; w <= halfW; w++) {
        const px = Math.round(cx);
        const pz = Math.round(cz + w);
        const isEdge = Math.abs(w) === halfW && halfW > 0;
        const isRuneDot = w === 0 && i >= 4 && i <= rb.len - 4 && i % 5 === 0;
        if (isRuneDot) {
          g.set(px, y, pz, RUNE_BRIGHT, MAT_RUNE);
        } else if (isEdge && i % 2 === 0) {
          g.set(px, y, pz, CLOTH_SILVER_TRIM, MAT_FABRIC);
        } else {
          const n = hash3(px, y, pz);
          g.set(px, y, pz, pickPalette(CLOTH_PAL, 0.2 + n * 0.75), MAT_FABRIC);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 5. Upper Meteoric-Silver Astrolabe Cradle & Intersecting Star-Rings
  //    (y = 177..235, open hollow celestial instrument cage)
  // ---------------------------------------------------------------------------
  // Flared chalice neck supporting the armillary rings (y = 177..188)
  for (let y = 177; y <= 188; y++) {
    const t = (y - 177) / 11;
    const outerR = 3.2 + Math.sin(t * Math.PI * 0.7) * 2.1 + t * 0.9;
    const innerR = y >= 182 ? Math.max(0, (y - 181) * 0.55) : 0;
    const rCeil = Math.ceil(outerR + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > outerR || dist < innerR) continue;
        // Carve 4 petal-like flutes around the upper cup
        if (y >= 183 && Math.abs(dx) > 1 && Math.abs(dz) > 1 && dist > outerR - 1.3) continue;
        const n = hash3(CX + dx, y, CZ + dz);
        const col = dist > outerR - 1.0 ? SILVER_SPEC : pickPalette(SILVER_PAL, 0.25 + n * 0.65);
        g.set(CX + dx, y, CZ + dz, col, MAT_METAL);
      }
    }
  }

  // Armillary cage center
  const ORB_Y = 207;

  // Ring A: Primary vertical outer meridian ring in XY plane (radius 13.5 voxels = ~10.8cm)
  const R_OUTER = 13.5;
  for (let a = 0; a < 144; a++) {
    const ang = (a / 144) * Math.PI * 2;
    const px = CX + Math.cos(ang) * R_OUTER;
    const py = ORB_Y + Math.sin(ang) * R_OUTER;
    for (let dr = -1; dr <= 0; dr++) {
      const rx = Math.round(CX + Math.cos(ang) * (R_OUTER + dr));
      const ry = Math.round(ORB_Y + Math.sin(ang) * (R_OUTER + dr));
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dz) === 1 && dr === -1) continue;
        const isTick = a % 12 === 0 && dz === 0 && dr === 0;
        if (isTick) {
          g.set(rx, ry, CZ + dz, RUNE_BRIGHT, MAT_RUNE);
        } else {
          const n = hash3(rx, ry, CZ + dz);
          const col = dz === 0 ? SILVER_SPEC : pickPalette(SILVER_PAL, 0.35 + n * 0.55);
          g.set(rx, ry, CZ + dz, col, MAT_METAL);
        }
      }
    }
    // Keep ring clearly connected to lower chalice cradle at bottom
    if (Math.abs(px - CX) < 2.2 && py < ORB_Y - R_OUTER + 2) {
      for (let fillY = 188; fillY <= Math.round(py); fillY++) {
        g.set(Math.round(px), fillY, CZ, SILVER_BRIGHT, MAT_METAL);
      }
    }
  }

  // Ring B: Inner tilted ecliptic ring (angled 38 deg in XZ + 24 deg in XY, radius 10.2)
  const R_INNER = 10.2;
  const tiltYaw = 0.72; // radians around Y
  const tiltPitch = 0.42; // radians tilt
  for (let a = 0; a < 120; a++) {
    const ang = (a / 120) * Math.PI * 2;
    const lx = Math.cos(ang) * R_INNER;
    const ly = Math.sin(ang) * R_INNER;
    // Rotate around X by tiltPitch, then around Y by tiltYaw
    const ry0 = ly * Math.cos(tiltPitch);
    const rz0 = ly * Math.sin(tiltPitch);
    const wx = lx * Math.cos(tiltYaw) + rz0 * Math.sin(tiltYaw);
    const wz = -lx * Math.sin(tiltYaw) + rz0 * Math.cos(tiltYaw);

    const gx = Math.round(CX + wx);
    const gy = Math.round(ORB_Y + ry0);
    const gz = Math.round(CZ + wz);
    const col = a % 15 === 0 ? RUNE_DEEP : (a % 3 === 0 ? SILVER_SPEC : SILVER_BRIGHT);
    const mat = a % 15 === 0 ? MAT_RUNE : MAT_METAL;
    g.set(gx, gy, gz, col, mat);
    g.set(gx, gy + 1, gz, SILVER_MID, MAT_METAL);
  }

  // Ring C: Orthogonal equatorial ring in YZ plane (radius 11.4)
  const R_ORTHO = 11.4;
  for (let a = 0; a < 120; a++) {
    const ang = (a / 120) * Math.PI * 2;
    const pz = Math.round(CZ + Math.cos(ang) * R_ORTHO);
    const py = Math.round(ORB_Y + Math.sin(ang) * R_ORTHO);
    const isNode = a % 15 === 0;
    for (let dx = -1; dx <= 1; dx++) {
      if (Math.abs(dx) === 1 && a % 2 === 1) continue;
      if (isNode && dx === 0) {
        g.set(CX + dx, py, pz, RUNE_BRIGHT, MAT_RUNE);
      } else {
        const col = dx === 0 ? SILVER_BRIGHT : SILVER_MID;
        g.set(CX + dx, py, pz, col, MAT_METAL);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Starburst Finial Spikes (`星芒杖顶`) & Tall Celestial Spire Tip
  // ---------------------------------------------------------------------------
  // Top spire crowning the outer meridian ring (y = 221..235 => 1.888m)
  for (let y = 221; y <= 235; y++) {
    const t = (y - 221) / 14;
    const rad = Math.max(0.5, (1 - t) * 2.25);
    const rCeil = Math.ceil(rad);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        // Diamond cross-section for crisp star-ray silhouette
        if (Math.abs(dx) + Math.abs(dz) > rad + 0.35) continue;
        const isSpine = dx === 0 && dz === 0 && y >= 224 && y <= 231;
        if (isSpine) {
          g.set(CX, y, CZ, RUNE_CORE, MAT_RUNE);
        } else {
          const col = y >= 230 || (dx === 0 && dz === 0) ? SILVER_SPEC : SILVER_BRIGHT;
          g.set(CX + dx, y, CZ + dz, col, MAT_METAL);
        }
      }
    }
  }

  // Lateral starburst rays radiating at +-X (left/right) and 4 diagonal star points
  const starRays = [
    { dx: 1, dy: 0, dz: 0, start: 13.5, len: 3.5 },
    { dx: -1, dy: 0, dz: 0, start: 13.5, len: 3.5 },
    { dx: 0.707, dy: 0.707, dz: 0, start: 13.5, len: 4.0 },
    { dx: -0.707, dy: 0.707, dz: 0, start: 13.5, len: 4.0 },
    { dx: 0.707, dy: -0.707, dz: 0, start: 13.5, len: 3.0 },
    { dx: -0.707, dy: -0.707, dz: 0, start: 13.5, len: 3.0 },
    { dx: 0, dy: 0, dz: 1, start: 11.4, len: 2.6 },
    { dx: 0, dy: 0, dz: -1, start: 11.4, len: 2.6 },
  ];
  for (const ray of starRays) {
    const steps = Math.ceil(ray.len * 3);
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const dist = ray.start + f * ray.len;
      const rx = Math.round(CX + ray.dx * dist);
      const ry = Math.round(ORB_Y + ray.dy * dist);
      const rz = Math.round(CZ + ray.dz * dist);
      const col = f > 0.65 ? SILVER_SPEC : SILVER_BRIGHT;
      g.set(rx, ry, rz, col, MAT_METAL);
      if (f < 0.45) {
        g.set(rx, ry + (ray.dy >= 0 ? 1 : -1), rz, SILVER_MID, MAT_METAL);
      }
    }
  }

  // Subtle crescent cradle arms rising on +/-X from y = 185 to lower meridian ring
  for (const side of [-1, 1]) {
    for (let i = 0; i <= 24; i++) {
      const t = i / 24;
      const ax = Math.round(CX + side * (3 + 8.5 * t));
      const ay = Math.round(185 + 10.5 * (t * t));
      g.set(ax, ay, CZ, t > 0.5 ? SILVER_SPEC : SILVER_BRIGHT, MAT_METAL);
      g.set(ax, ay + 1, CZ, SILVER_MID, MAT_METAL);
    }
  }

  // ---------------------------------------------------------------------------
  // 7. Suspended Translucent Moonlight Crystal Core (`translucent_crystal`)
  //    with glowing astral heart (`emissive_rune`) floating inside the cage
  // ---------------------------------------------------------------------------
  for (let dy = -7; dy <= 7; dy++) {
    const y = ORB_Y + dy;
    const ny = Math.abs(dy) / 7;
    const maxManh = (1 - ny) * 4.4;
    for (let dx = -5; dx <= 5; dx++) {
      for (let dz = -5; dz <= 5; dz++) {
        // Elongated faceted octahedron / bipyramid crystal
        const manh = Math.abs(dx) + Math.abs(dz);
        if (manh > maxManh + 0.15) continue;
        const dist3 = Math.hypot(dx, dy * 0.72, dz);
        if (dist3 <= 1.65) {
          // Luminous astral rune core inside the crystal
          const coreCol = dist3 < 0.9 ? RUNE_CORE : RUNE_BRIGHT;
          g.set(CX + dx, y, CZ + dz, coreCol, MAT_RUNE);
        } else {
          // Faceted translucent moonlight crystal shell
          const facet = ((dx >= 0 ? 1 : 0) + (dz >= 0 ? 2 : 0) + (dy >= 0 ? 4 : 0)) % 4;
          const crystalCol =
            facet === 0
              ? MOON_PURE
              : facet === 1
                ? MOON_LIGHT
                : facet === 2
                  ? MOON_MID
                  : MOON_DEEP;
          g.set(CX + dx, y, CZ + dz, crystalCol, MAT_CRYSTAL);
        }
      }
    }
  }

  // Delicate diagonal moon-mote crystal shards orbiting the core
  const motes = [
    [CX + 5, ORB_Y + 4, CZ + 3],
    [CX - 5, ORB_Y - 4, CZ - 3],
    [CX - 4, ORB_Y + 5, CZ + 4],
    [CX + 4, ORB_Y - 5, CZ - 4],
  ];
  for (const [mx, my, mz] of motes) {
    g.set(mx, my, mz, MOON_PURE, MAT_CRYSTAL);
  }
}

function computeMinY(root, handle) {
  let minY = Infinity;
  const walk = (node, offsetY) => {
    if (!node) return;
    const py = offsetY + (typeof node.position?.y === 'number' ? node.position.y : (Array.isArray(node.position) ? node.position[1] : 0));
    if (Array.isArray(node.buffers)) {
      for (const b of node.buffers) {
        if (b?.bounds?.min && Number.isFinite(b.bounds.min.y)) {
          const v = py + b.bounds.min.y;
          if (v < minY) minY = v;
        } else if (b?.positions) {
          const p = b.positions;
          for (let i = 1; i < p.length; i += 3) {
            const v = py + p[i];
            if (v < minY) minY = v;
          }
        }
      }
    }
    const arr = node.geometry?.attributes?.position?.array;
    if (arr) {
      for (let i = 1; i < arr.length; i += 3) {
        const v = py + arr[i];
        if (v < minY) minY = v;
      }
    }
    if (Array.isArray(node.children)) {
      for (const child of node.children) walk(child, py);
    }
  };
  walk(root, 0);
  if (!Number.isFinite(minY) && Number.isFinite(handle?.bounds?.min?.y)) {
    minY = handle.bounds.min.y;
  }
  return minY;
}

function alignFloorToZero(handle) {
  const root = handle?.mesh ?? handle?.group ?? handle;
  if (!root || !root.isObject3D) return;
  const minY = computeMinY(root, handle);
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6 && root.position && typeof root.position.y === 'number') {
    root.position.y -= minY;
    root.updateMatrixWorld?.(true);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = [MAT_METAL];
  g._matIndexByKey = new Map([[MAT_METAL, 1]]);

  sculptQuarterstaff(g);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(assetId, g, { ...ctx, lodLevel: lod, lodStep: lod >= 1 ? 2 : 1 }, {
    spec,
    atomicSpec,
    groundOffsetY: 0,
  });

  alignFloorToZero(handle);
  handle.spec = spec;
  handle.atomicSpec = atomicSpec;
  return handle;
}

export const spec = Object.freeze({
  id,
  entryId,
  name: '陨银星仪长杖',
  englishName: 'Meteoric Silver Astral Quarterstaff',
  category: 'weapon',
  subcategory: 'quarterstaff',
  culture: 'neutral_astral_monastic_order',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
