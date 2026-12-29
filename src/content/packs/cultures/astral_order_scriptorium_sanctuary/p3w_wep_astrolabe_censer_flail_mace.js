/**
 * @file src/content/packs/cultures/astral_order_scriptorium_sanctuary/p3w_wep_astrolabe_censer_flail_mace.js
 * Wave P3A32 - Portable Weapon (AtomicSpec v1 `item`):
 * `c4_as_wep_astrolabe_censer_flail_mace` - 星盘香炉链锤
 * (Astrolabe Censer Flail-Mace).
 *
 * Sculpted at 6mm voxel resolution (<= 0.008m, ~0.72m Astral Order flail-mace
 * resting directly on its meteoric-silver pommel orb at Y = 0 - NO welded base):
 *  - Turned monastic ebony handle inlaid with silver filigree, deep indigo grip wrap,
 *    faceted pommel orb (`尾球`), and crescent-moon & star crossguard (`星月护手`).
 *  - Interlocking forged meteoric-silver chain (`银链`, `metallic_forged`) arcing from
 *    the top swivel ring to suspend the heavy flanged astrolabe censer mace-head.
 *  - Hollowed pierced meteoric-silver armillary censer cage (`g.clear` open interior)
 *    with flanged star-impact fins cradling a glowing warm-blue star-ember core
 *    (`emissive_rune`).
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_as_wep_astrolabe_censer_flail_mace';
export const entryId = id;

const VS = 0.006; // 6mm fine scriptorium reliquary weapon craft (<= 0.008m)
const DIM_X = 76; // 0.456m grid span
const DIM_Y = 126; // 0.756m grid span
const DIM_Z = 44; // 0.264m grid span
const HX = 20; // Handle axis X
const MX = 49; // Suspended censer mace-head axis X
const CZ = 22;

const MAT_METAL = 'forged_metal';
const MAT_RUNE = 'emissive_rune';
const MAT_TIMBER = 'timber';
const MAT_LEATHER = 'fur';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.372, 0.702, 0.234]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'flail',
      'mace',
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

// Monastic ebony handle (`黑檀木`)
const EBONY_DARK = 0x1a151d;
const EBONY_MID = 0x28202d;
const EBONY_LIGHT = 0x382e40;
const EBONY_PAL = [EBONY_DARK, EBONY_MID, EBONY_LIGHT];

// Deep indigo grip wrap
const GRIP_SEAM = 0x14213b;
const GRIP_DARK = 0x1e3259;
const GRIP_MID = 0x2b467a;
const GRIP_PAL = [GRIP_DARK, GRIP_MID];

// Meteoric bright silver (`陨银`)
const SILVER_SHADOW = 0x6f7b8e;
const SILVER_MID = 0x9faec2;
const SILVER_BRIGHT = 0xcbd7e6;
const SILVER_SPEC = 0xebf2fa;
const SILVER_PAL = [SILVER_SHADOW, SILVER_MID, SILVER_BRIGHT, SILVER_SPEC];

// Celestial pale-gold trim rings
const GOLD_MID = 0xc4a862;
const GOLD_BRIGHT = 0xe3cb86;

// Warm-blue glowing star-ember core (`暖蓝荧光星烬核心`)
const EMBER_DEEP = 0x3daeff;
const EMBER_WARM_BLUE = 0x70d2ff;
const EMBER_BRIGHT = 0xb5ecff;
const EMBER_CORE = 0xe8fbff;

function drawChainLink(g, cx, cy, cz, rx, ry, inXY, tiltRad) {
  // Oval forged silver chain link (alternating XY and YZ planes for authentic interlocking)
  const steps = 44;
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const lx = Math.cos(a) * rx;
    const ly = Math.sin(a) * ry;
    // Rotate in XY plane by tiltRad
    const tx = lx * Math.cos(tiltRad) - ly * Math.sin(tiltRad);
    const ty = lx * Math.sin(tiltRad) + ly * Math.cos(tiltRad);

    let gx;
    let gy;
    let gz;
    if (inXY) {
      gx = Math.round(cx + tx);
      gy = Math.round(cy + ty);
      gz = Math.round(cz);
    } else {
      // Link oriented perpendicular (in plane rotated around tangent)
      gx = Math.round(cx - ly * Math.sin(tiltRad));
      gy = Math.round(cy + ly * Math.cos(tiltRad));
      gz = Math.round(cz + lx);
    }

    const col = i % 5 === 0 ? SILVER_SPEC : i % 2 === 0 ? SILVER_BRIGHT : SILVER_MID;
    g.set(gx, gy, gz, col, MAT_METAL);
    // Give each chain link sturdy 1.5-voxel forged thickness
    if (i % 2 === 0) {
      if (inXY) g.set(gx, gy, gz + 1, SILVER_SHADOW, MAT_METAL);
      else g.set(gx + 1, gy, gz, SILVER_SHADOW, MAT_METAL);
    }
  }
}

function sculptFlailMace(g) {
  // ---------------------------------------------------------------------------
  // 1. Meteoric-Silver Pommel Orb (`尾球`, y = 0..11) resting directly on Y = 0
  //    NO welded display base or pedestal
  // ---------------------------------------------------------------------------
  const pomCy = 5.5;
  const pomR = 5.2;
  for (let y = 0; y <= 11; y++) {
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        const dist = Math.hypot(dx, y - pomCy, dz);
        if (dist > pomR) continue;
        const x = HX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        const isEquator = y === 5 || y === 6;
        const isRunePip = isEquator && dist >= pomR - 1.1 && (Math.abs(dx) === 0 || Math.abs(dz) === 0);
        if (isRunePip) {
          g.set(x, y, z, EMBER_WARM_BLUE, MAT_RUNE);
        } else if (isEquator) {
          g.set(x, y, z, GOLD_BRIGHT, MAT_METAL);
        } else {
          g.set(x, y, z, pickPalette(SILVER_PAL, 0.25 + n * 0.7), MAT_METAL);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Silver-Inlaid Ebony Handle & Indigo Grip Wrap (`黑檀木镶银握柄`, y = 12..86)
  // ---------------------------------------------------------------------------
  for (let y = 12; y <= 86; y++) {
    const inGrip = y >= 22 && y <= 58;
    const isRing = y === 12 || y === 21 || y === 59 || y === 74 || y === 85 || y === 86;
    let r = 2.85;
    if (inGrip) r = 3.1;
    if (isRing) r = 3.45;

    const rCeil = Math.ceil(r + 0.5);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        const dist = Math.hypot(dx, dz);
        if (dist > r) continue;
        const x = HX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        if (isRing) {
          const col = (y === 21 || y === 59) ? GOLD_BRIGHT : pickPalette(SILVER_PAL, 0.35 + n * 0.6);
          g.set(x, y, z, col, MAT_METAL);
        } else if (inGrip) {
          // Crossed indigo leather grip with helical silver wire inlay
          const ang = Math.atan2(dz, dx);
          const helix = ((y * 0.45 + (ang / Math.PI) * 2.0) % 3.0 + 3.0) % 3.0;
          if (helix < 0.42 && dist >= r - 0.85) {
            g.set(x, y, z, SILVER_BRIGHT, MAT_METAL);
          } else if (helix < 0.8) {
            g.set(x, y, z, GRIP_SEAM, MAT_LEATHER);
          } else {
            g.set(x, y, z, pickPalette(GRIP_PAL, n), MAT_LEATHER);
          }
        } else {
          // Polished monastic ebony with vertical inlaid silver filigree lines & star runes
          const onSurf = dist >= r - 0.9;
          const isSilverFiligree = onSurf && (dx === 0 || dz === 0) && (y % 4 !== 0);
          const isRuneDot = onSurf && dx === 0 && y >= 63 && y <= 81 && y % 6 === 0;
          if (isRuneDot) {
            g.set(x, y, z, EMBER_WARM_BLUE, MAT_RUNE);
          } else if (isSilverFiligree) {
            g.set(x, y, z, SILVER_BRIGHT, MAT_METAL);
          } else {
            const grain = Math.sin(y * 0.16 + dx * 1.1) * 0.5 + 0.5;
            g.set(x, y, z, pickPalette(EBONY_PAL, grain * 0.6 + n * 0.4), MAT_TIMBER);
          }
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Crescent-Moon & Star Crossguard (`星月护手`, y = 85..98)
  // ---------------------------------------------------------------------------
  // Sweeping upward crescent moon arc cradling the top of the handle
  for (let i = -36; i <= 36; i++) {
    const f = i / 36; // -1..+1
    const gx = Math.round(HX + f * 13.5);
    // Upward crescent curve
    const gyCenter = 87 + Math.pow(Math.abs(f), 1.65) * 9.5;
    const thickY = Math.max(0.7, (1 - Math.abs(f) * 0.72) * 2.4);
    const thickZ = Math.max(0.7, (1 - Math.abs(f) * 0.68) * 2.2);

    for (let dy = -Math.ceil(thickY); dy <= Math.ceil(thickY); dy++) {
      if (Math.abs(dy) > thickY) continue;
      for (let dz = -Math.ceil(thickZ); dz <= Math.ceil(thickZ); dz++) {
        if (Math.abs(dz) > thickZ) continue;
        const y = Math.round(gyCenter + dy);
        const z = CZ + dz;
        const n = hash3(gx, y, z);
        const isGoldTrim = Math.abs(dz) === Math.ceil(thickZ) && Math.abs(dy) <= 0.6 && Math.abs(f) < 0.7;
        const isTip = Math.abs(f) > 0.85;
        if (isGoldTrim) {
          g.set(gx, y, z, GOLD_BRIGHT, MAT_METAL);
        } else {
          g.set(gx, y, z, isTip ? SILVER_SPEC : pickPalette(SILVER_PAL, 0.35 + n * 0.6), MAT_METAL);
        }
      }
    }
  }
  // Glowing 4-point star emblem centered on both faces of the crescent guard
  for (const sgn of [-1, 1]) {
    const sz = CZ + sgn * 3;
    g.set(HX, 88, sz, EMBER_CORE, MAT_RUNE);
    g.set(HX - 1, 88, sz, EMBER_WARM_BLUE, MAT_RUNE);
    g.set(HX + 1, 88, sz, EMBER_WARM_BLUE, MAT_RUNE);
    g.set(HX, 87, sz, EMBER_WARM_BLUE, MAT_RUNE);
    g.set(HX, 89, sz, EMBER_WARM_BLUE, MAT_RUNE);
  }

  // Upper finial cap & swivel mount ring at top of handle (y = 89..106)
  for (let y = 89; y <= 97; y++) {
    const r = y <= 93 ? 3.2 - (y - 89) * 0.25 : 2.1;
    for (let dx = -3; dx <= 3; dx++) {
      for (let dz = -3; dz <= 3; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(HX + dx, y, CZ + dz, y === 94 ? GOLD_MID : SILVER_BRIGHT, MAT_METAL);
      }
    }
  }
  // Top swivel loop (y = 97..107)
  drawChainLink(g, HX, 102, CZ, 3.6, 4.6, true, 0);

  // ---------------------------------------------------------------------------
  // 4. Forged Meteoric-Silver Chain (`银链`) arcing from handle swivel to censer
  // ---------------------------------------------------------------------------
  const chainLinks = [
    { x: HX + 4.5, y: 108.5, rx: 3.2, ry: 4.4, inXY: false, tilt: -0.65 },
    { x: HX + 10.5, y: 113.5, rx: 3.2, ry: 4.6, inXY: true, tilt: -1.15 },
    { x: HX + 18.0, y: 115.0, rx: 3.2, ry: 4.6, inXY: false, tilt: -1.55 },
    { x: HX + 24.5, y: 111.5, rx: 3.2, ry: 4.6, inXY: true, tilt: 1.05 },
    { x: MX - 1.5, y: 105.0, rx: 3.1, ry: 4.5, inXY: false, tilt: 0.45 },
    { x: MX, y: 97.5, rx: 3.1, ry: 4.6, inXY: true, tilt: 0.08 },
    { x: MX, y: 89.5, rx: 3.1, ry: 4.6, inXY: false, tilt: 0.0 },
    { x: MX, y: 81.5, rx: 3.1, ry: 4.6, inXY: true, tilt: 0.0 },
    { x: MX, y: 73.5, rx: 3.1, ry: 4.6, inXY: false, tilt: 0.0 },
  ];
  for (const lk of chainLinks) {
    drawChainLink(g, lk.x, lk.y, CZ, lk.rx, lk.ry, lk.inXY, lk.tilt);
  }

  // ---------------------------------------------------------------------------
  // 5. Hollowed Meteoric-Silver Astrolabe Censer Mace-Head (`陨银星环镂空香炉锤头`)
  //    Centered at (MX = 49, CY = 48, CZ = 22), hollowed open with `g.clear`,
  //    cradling a glowing warm-blue star-ember core (`暖蓝荧光星烬核心`)
  // ---------------------------------------------------------------------------
  const CY = 48;
  const R_SHELL = 14.5;

  // 5a. Build solid outer faceted censer crown, base calyx, and equatorial ring
  for (let dy = -16; dy <= 16; dy++) {
    for (let dx = -16; dx <= 16; dx++) {
      for (let dz = -16; dz <= 16; dz++) {
        const dist = Math.hypot(dx, dy, dz);
        if (dist > R_SHELL) continue;
        // Keep only the outer shell (radius 11.8..14.5) before carving vents
        if (dist < R_SHELL - 2.6) continue;
        const x = MX + dx;
        const y = CY + dy;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Equatorial gold-and-silver astrolabe band + polar caps
        const isEquatorialBand = Math.abs(dy) <= 1;
        const isMeridianXY = Math.abs(dz) <= 1;
        const isMeridianYZ = Math.abs(dx) <= 1;
        const isPolarCap = Math.abs(dy) >= 11.5;

        if (isEquatorialBand || isMeridianXY || isMeridianYZ || isPolarCap) {
          const col =
            isEquatorialBand && Math.abs(dy) === 0
              ? GOLD_BRIGHT
              : pickPalette(SILVER_PAL, 0.3 + n * 0.65);
          g.set(x, y, z, col, MAT_METAL);
        }
      }
    }
  }

  // 5b. Explicitly hollow the interior chamber and open the 8 spherical octant windows
  //     with `g.clear` so the astrolabe censer is genuinely transparent from every angle!
  for (let dy = -13; dy <= 13; dy++) {
    for (let dx = -13; dx <= 13; dx++) {
      for (let dz = -13; dz <= 13; dz++) {
        const dist = Math.hypot(dx, dy, dz);
        // Clear entire inner spherical cavity (radius < 11.8)
        if (dist < 11.8) {
          g.clear(MX + dx, CY + dy, CZ + dz);
          continue;
        }
        // Carve clean arched censer vents in each octant face
        if (Math.abs(dx) >= 3 && Math.abs(dy) >= 3 && Math.abs(dz) >= 3 && dist <= R_SHELL + 0.5) {
          g.clear(MX + dx, CY + dy, CZ + dz);
        }
      }
    }
  }

  // 5c. Inner tilted celestial armillary ring orbiting inside the hollow cage (radius 10.6)
  const R_TILT = 10.6;
  for (let a = 0; a < 96; a++) {
    const ang = (a / 96) * Math.PI * 2;
    const lx = Math.cos(ang) * R_TILT;
    const ly = Math.sin(ang) * R_TILT;
    // Tilted 45 deg around X and 35 deg around Y
    const ry0 = ly * 0.707;
    const rz0 = ly * 0.707;
    const wx = lx * 0.819 + rz0 * 0.574;
    const wz = -lx * 0.574 + rz0 * 0.819;
    const gx = Math.round(MX + wx);
    const gy = Math.round(CY + ry0);
    const gz = Math.round(CZ + wz);
    g.set(gx, gy, gz, a % 8 === 0 ? GOLD_BRIGHT : SILVER_SPEC, MAT_METAL);
  }

  // 5d. Flanged Meteoric-Silver Mace Impact Fins & Cardinal Star Spikes around the censer
  const finDirs = [
    [1, 0, 0],
    [-1, 0, 0],
    [0, 0, 1],
    [0, 0, -1],
    [0.707, 0.707, 0],
    [-0.707, 0.707, 0],
    [0.707, -0.707, 0],
    [-0.707, -0.707, 0],
    [0, 0.707, 0.707],
    [0, 0.707, -0.707],
    [0, -0.707, 0.707],
    [0, -0.707, -0.707],
  ];
  for (const [vx, vy, vz] of finDirs) {
    const isCardinal = vy === 0;
    const spikeLen = isCardinal ? 5.0 : 3.6;
    for (let s = 0; s <= 12; s++) {
      const f = s / 12;
      const dist = R_SHELL - 0.5 + f * spikeLen;
      const gx = Math.round(MX + vx * dist);
      const gy = Math.round(CY + vy * dist);
      const gz = Math.round(CZ + vz * dist);
      g.set(gx, gy, gz, f > 0.6 ? SILVER_SPEC : SILVER_BRIGHT, MAT_METAL);
      if (f < 0.45) {
        g.set(gx, gy + (vy >= 0 ? 1 : -1), gz, SILVER_MID, MAT_METAL);
      }
    }
  }

  // Upper censer bail collar connecting to bottom chain link (y = 62..70)
  for (let y = 62; y <= 69; y++) {
    const r = Math.max(1.5, 4.2 - (y - 62) * 0.35);
    for (let dx = -4; dx <= 4; dx++) {
      for (let dz = -4; dz <= 4; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        g.set(MX + dx, y, CZ + dz, y === 64 ? GOLD_BRIGHT : SILVER_BRIGHT, MAT_METAL);
      }
    }
  }

  // Bottom pointed astrolabe plumb-bob finial spike (y = 22..34, safely suspended above Y = 0)
  for (let y = 23; y <= 34; y++) {
    const t = (y - 23) / 11; // 0 at bottom point -> 1 at lower censer pole
    const rad = Math.max(0.5, t * 3.2);
    const rCeil = Math.ceil(rad);
    for (let dx = -rCeil; dx <= rCeil; dx++) {
      for (let dz = -rCeil; dz <= rCeil; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > rad + 0.3) continue;
        g.set(MX + dx, y, CZ + dz, y <= 26 ? SILVER_SPEC : SILVER_BRIGHT, MAT_METAL);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 6. Warm-Blue Glowing Star-Ember Core (`暖蓝荧光星烬核心`, `emissive_rune`)
  //    Suspended inside the hollowed open-cage astrolabe censer at (MX, CY, CZ)
  // ---------------------------------------------------------------------------
  for (let dy = -6; dy <= 6; dy++) {
    for (let dx = -6; dx <= 6; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        // Faceted star-polyhedron core with glowing axial spikes
        const dist = Math.hypot(dx, dy, dz);
        const manh = Math.abs(dx) + Math.abs(dy) + Math.abs(dz);
        const isStarRay =
          (Math.abs(dx) <= 1 && Math.abs(dy) <= 1 && Math.abs(dz) <= 6) ||
          (Math.abs(dx) <= 1 && Math.abs(dz) <= 1 && Math.abs(dy) <= 6) ||
          (Math.abs(dy) <= 1 && Math.abs(dz) <= 1 && Math.abs(dx) <= 6);
        if (manh > 6.5 && !isStarRay) continue;
        if (dist > 6.2) continue;

        let col;
        if (dist <= 2.1) col = EMBER_CORE;
        else if (dist <= 3.6) col = EMBER_BRIGHT;
        else if (dist <= 4.9) col = EMBER_WARM_BLUE;
        else col = EMBER_DEEP;
        g.set(MX + dx, CY + dy, CZ + dz, col, MAT_RUNE);
      }
    }
  }
}

function alignFloorToZero(handle) {
  const root = handle?.mesh ?? handle?.group ?? handle;
  if (!root || !root.isObject3D) return;
  if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  let minY = Infinity;
  const visit = (node) => {
    if (!node) return;
    const pos = node.geometry?.attributes?.position?.array;
    if (pos && pos.length >= 3) {
      const e = node.matrixWorld?.elements;
      if (e && e.length === 16) {
        const e1 = e[1], e5 = e[5], e9 = e[9], e13 = e[13];
        for (let i = 0; i < pos.length; i += 3) {
          const wy = e1 * pos[i] + e5 * pos[i + 1] + e9 * pos[i + 2] + e13;
          if (wy < minY) minY = wy;
        }
      } else {
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < minY) minY = pos[i];
        }
      }
    }
    if (Array.isArray(node.children)) {
      for (let i = 0; i < node.children.length; i += 1) visit(node.children[i]);
    }
  };
  visit(root);
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6 && root.position) {
    root.position.y -= minY;
    if (typeof root.updateMatrixWorld === 'function') root.updateMatrixWorld(true);
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const assetId = typeof idOrCtx === 'string' ? idOrCtx : id;
  const lod = ctx.lodLevel ?? ctx.lod ?? 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);

  sculptFlailMace(g);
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
  name: '星盘香炉链锤',
  englishName: 'Astrolabe Censer Flail-Mace',
  category: 'weapon',
  subcategory: 'flail',
  culture: 'astral_order_scriptorium_sanctuary',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
