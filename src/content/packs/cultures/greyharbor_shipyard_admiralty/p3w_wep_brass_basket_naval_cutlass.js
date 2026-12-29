/**
 * @file src/content/packs/cultures/greyharbor_shipyard_admiralty/p3w_wep_brass_basket_naval_cutlass.js
 * Wave P3A34 - Portable Weapon (AtomicSpec v1 `item`):
 * `c4_gh_wep_brass_basket_naval_cutlass` - 黄铜笼手海军弯刀
 * (Brass-Basket Naval Cutlass).
 *
 * Sculpted at 6mm voxel resolution (<= 0.007m, ~0.87m Greyharbor Admiralty naval cutlass
 * resting directly on its stepped brass pommel cap at Y = 0 - NO welded display base):
 *  - Heavy gently-curved broad forged-steel cutlass blade (`metallic_forged`) with twin
 *    parallel recessed fullers (`双血槽`), reinforced dorsal spine, brass ricasso proof
 *    inlay, and honed clip-point cutting edge.
 *  - Truly hollow pierced Admiralty brass basket guard (`g.clear` open hand chamber)
 *    sculpted with openwork anchor motifs, flowing wave scroll bars, and knuckle bow.
 *  - Deep navy-blue pebbled sharkskin grip (`深蓝鲨鱼皮缠柄`) bound with twisted brass
 *    wire, brass backstrap, and stepped brass pommel cap.
 */

import {
  finish,
  grid,
} from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'c4_gh_wep_brass_basket_naval_cutlass';
export const entryId = id;

const VS = 0.006; // 6mm fine admiralty armory craft (<= 0.007m)
const DIM_X = 48; // 0.288m grid span
const DIM_Y = 152; // 0.912m grid span
const DIM_Z = 34; // 0.204m grid span
const HX = 20; // Grip center X
const CZ = 17;

const MAT_METAL = 'brass';
const MAT_STEEL = 'iron';
const MAT_LEATHER = 'fur';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.174, 0.876, 0.138]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'cutlass',
      'sword',
      'greyharbor',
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

// Admiralty burnished brass (`黄铜`)
const BRASS_SHADOW = 0x7d5d1e;
const BRASS_DARK = 0xa67e2b;
const BRASS_MID = 0xc99e3e;
const BRASS_BRIGHT = 0xe3bc5b;
const BRASS_SPEC = 0xf5d882;
const BRASS_PAL = [BRASS_SHADOW, BRASS_DARK, BRASS_MID, BRASS_BRIGHT, BRASS_SPEC];

// Deep navy-blue pebbled sharkskin grip (`深蓝鲨鱼皮`)
const SHARK_DEEP = 0x111f36;
const SHARK_DARK = 0x192d4d;
const SHARK_MID = 0x243f69;
const SHARK_PEBBLE = 0x335587;
const SHARK_PAL = [SHARK_DEEP, SHARK_DARK, SHARK_MID, SHARK_PEBBLE];

// Leather washer collar
const LEATHER_DARK = 0x361c14;

// Forged marine cutlass steel (`锻钢刃面`)
const STEEL_FULLER = 0x454e59;
const STEEL_DARK = 0x5c6775;
const STEEL_MID = 0x788594;
const STEEL_LIGHT = 0x99a6b5;
const STEEL_EDGE = 0xc9d5e3;
const STEEL_RAZOR = 0xeaf2fa;
const STEEL_PAL = [STEEL_DARK, STEEL_MID, STEEL_LIGHT];

function sculptCutlass(g) {
  // ---------------------------------------------------------------------------
  // 1. Stepped Admiralty Brass Pommel Cap (`黄铜帽`, y = 0..8) resting on Y = 0
  //    NO welded display base or pedestal
  // ---------------------------------------------------------------------------
  for (let y = 0; y <= 8; y++) {
    let rx = 3.2;
    let rz = 2.9;
    if (y === 0) {
      rx = 2.0;
      rz = 1.9;
    } else if (y <= 3) {
      rx = 2.3 + y * 0.45;
      rz = 2.1 + y * 0.35;
    } else if (y === 4 || y === 5) {
      // Rope-beaded equatorial pommel rim
      rx = 3.85;
      rz = 3.35;
    } else {
      rx = 3.4 - (y - 5) * 0.12;
      rz = 2.95 - (y - 5) * 0.1;
    }

    const xCeil = Math.ceil(rx + 0.5);
    const zCeil = Math.ceil(rz + 0.5);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        if ((dx * dx) / (rx * rx) + (dz * dz) / (rz * rz) > 1.0) continue;
        const x = HX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);
        const isBead = (y === 4 || y === 5) && ((dx + dz) & 1) === 0;
        g.set(x, y, z, isBead ? BRASS_SPEC : pickPalette(BRASS_PAL, 0.25 + n * 0.65), MAT_METAL);
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Deep-Blue Sharkskin Wrapped Grip (`深蓝鲨鱼皮缠柄`, y = 9..28)
  //    with twisted brass grip wire & protective brass backstrap on -X spine
  // ---------------------------------------------------------------------------
  for (let y = 9; y <= 28; y++) {
    const t = (y - 9) / 19;
    // Slight ergonomic forward swell in the middle of the palm
    const shiftX = -Math.sin(t * Math.PI) * 0.9;
    const rx = 3.15 + Math.sin(t * Math.PI) * 0.45;
    const rz = 2.45 + Math.sin(t * Math.PI) * 0.3;

    const xCeil = Math.ceil(rx + 1);
    const zCeil = Math.ceil(rz + 1);
    for (let dx = -xCeil; dx <= xCeil; dx++) {
      for (let dz = -zCeil; dz <= zCeil; dz++) {
        const lx = dx - shiftX;
        const el = (lx * lx) / (rx * rx) + (dz * dz) / (rz * rz);
        if (el > 1.0) continue;
        const x = HX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Protective Admiralty brass backstrap along -X spine of grip
        const onBackstrap = lx < -rx * 0.62 && Math.abs(dz) <= 1.3;
        // Twisted spiral brass wire bindings around the sharkskin
        const ang = Math.atan2(dz, lx);
        const wirePhase = ((y * 0.58 + (ang / Math.PI) * 1.4) % 3.2 + 3.2) % 3.2;
        const isWire = el > 0.68 && wirePhase < 0.42;

        if (onBackstrap) {
          g.set(x, y, z, y % 3 === 0 ? BRASS_SPEC : pickPalette(BRASS_PAL, 0.35 + n * 0.55), MAT_METAL);
        } else if (isWire) {
          g.set(x, y, z, BRASS_BRIGHT, MAT_METAL);
        } else {
          // Pebbled deep navy sharkskin (shagreen) texture
          const pebble = hash3(x * 3, y * 5, z * 7);
          const col = pebble > 0.72 ? SHARK_PEBBLE : pickPalette(SHARK_PAL, pebble * 0.85);
          g.set(x, y, z, col, MAT_LEATHER);
        }
      }
    }
  }

  // Dark leather sword-knot washer sitting just below the guard plate (y = 28..29)
  for (let dx = -3; dx <= 3; dx++) {
    for (let dz = -2; dz <= 2; dz++) {
      if (dx * dx / 10 + dz * dz / 6 > 1.0) continue;
      g.set(HX + dx, 28, CZ + dz, LEATHER_DARK, MAT_LEATHER);
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Truly Hollow Pierced Brass Basket Guard (`精雕镂空船锚与海浪纹黄铜笼式护手`)
  //    Upper counterguard plate (y = 29..32) + curved openwork half-basket shell
  //    enclosing +X and +/-Z around the grip (y = 6..31) with explicit `g.clear`
  //    interior clearance and pierced anchor + wave scroll vents
  // ---------------------------------------------------------------------------
  // 3a. Upper counterguard dish plate & curled rear quillon (-X side, y = 29..32)
  for (let y = 29; y <= 32; y++) {
    for (let dx = -10; dx <= 15; dx++) {
      for (let dz = -11; dz <= 11; dz++) {
        // Asymmetrical naval guard dish: extends forward (+X) to cover knuckles,
        // curls slightly back (-X) into a short scrolled quillon
        const nx = dx >= 0 ? dx / 14.5 : dx / 8.5;
        const nz = dz / 11.0;
        const el = nx * nx + nz * nz;
        if (el > 1.0) continue;

        // Slight cupped upward lip around outer rim
        const cupY = el > 0.65 ? 30 + (el > 0.85 ? 1 : 0) : 29;
        if (y !== cupY && y !== cupY + 1) continue;

        const x = HX + dx;
        const z = CZ + dz;
        const n = hash3(x, y, z);
        const isRim = el > 0.82;
        g.set(x, y, z, isRim ? BRASS_SPEC : pickPalette(BRASS_PAL, 0.28 + n * 0.65), MAT_METAL);
      }
    }
  }
  // Rolled rear quillon finial scroll at (HX - 9, 27..30, CZ)
  for (let a = 0; a < 16; a++) {
    const ang = (a / 16) * Math.PI * 1.4;
    const qx = Math.round(HX - 9.5 + Math.cos(ang) * 2.2);
    const qy = Math.round(28.5 - Math.sin(ang) * 2.2);
    g.set(qx, qy, CZ, BRASS_BRIGHT, MAT_METAL);
    g.set(qx, qy, CZ + 1, BRASS_MID, MAT_METAL);
    g.set(qx, qy, CZ - 1, BRASS_MID, MAT_METAL);
  }

  // 3b. Openwork Curved Brass Basket Shell (`y = 6..30`) wrapping the front (+X)
  //     and both lateral cheeks (+/-Z) with pierced wave & anchor cutouts
  // Basket shell ellipsoid centered at (HX + 2, 18.5, CZ), outer radii (14, 14.5, 11.5)
  const BCX = HX + 2;
  const BCY = 18.5;
  const RX_OUT = 13.8;
  const RY_OUT = 14.2;
  const RZ_OUT = 11.4;

  // Build thin curved brass shell wall on the forward hemisphere (theta in -105..+105 deg)
  for (let y = 5; y <= 31; y++) {
    const ly = y - BCY;
    const ny = ly / RY_OUT;
    if (Math.abs(ny) > 0.96) continue;

    // Horizontal ellipse radii at height y
    const sliceScale = Math.sqrt(Math.max(0.05, 1 - ny * ny * 0.65));
    const rx = RX_OUT * sliceScale;
    const rz = RZ_OUT * sliceScale;

    for (let deg = -102; deg <= 102; deg += 2) {
      const rad = (deg * Math.PI) / 180;
      const lx = Math.cos(rad) * rx;
      const lz = Math.sin(rad) * rz;

      // Structural elements of the pierced Admiralty basket:
      // 1) Central front knuckle-bow spine (|deg| <= 12)
      const isKnuckleBow = Math.abs(deg) <= 11;
      // 2) Upper & lower rim borders (y <= 8 or y >= 28)
      const isBorder = y <= 7 || y >= 28;
      // 3) Rear cheek border ribs (|deg| >= 88)
      const isSideBorder = Math.abs(deg) >= 88;
      // 4) Pierced Admiralty Anchor motif on both side cheeks (centered at |deg| = 52, y = 18)
      const adeg = Math.abs(deg);
      const anchorShank = Math.abs(adeg - 52) <= 5 && y >= 11 && y <= 26;
      const anchorStock = Math.abs(y - 23) <= 1 && adeg >= 36 && adeg <= 68;
      const anchorRing = Math.hypot((adeg - 52) * 0.25, y - 26) >= 1.2 && Math.hypot((adeg - 52) * 0.25, y - 26) <= 2.4;
      // Curved anchor flukes arcing up from bottom of shank (y = 12)
      const flukeY = 12 + Math.pow((adeg - 52) / 15, 2) * 6.5;
      const anchorFluke = adeg >= 34 && adeg <= 70 && Math.abs(y - flukeY) <= 1.25;

      // 5) Flowing wave scroll bars connecting knuckle-bow to side anchor cheeks
      const waveY1 = 18 + Math.sin((deg / 95) * Math.PI * 2) * 4.5;
      const waveY2 = 13 + Math.cos((deg / 95) * Math.PI * 2) * 3.0;
      const isWaveScroll =
        Math.abs(y - waveY1) <= 1.05 ||
        (Math.abs(y - waveY2) <= 0.95 && adeg <= 40);

      if (
        !isKnuckleBow &&
        !isBorder &&
        !isSideBorder &&
        !anchorShank &&
        !anchorStock &&
        !anchorRing &&
        !anchorFluke &&
        !isWaveScroll
      ) {
        continue; // Open pierced negative space!
      }

      const gx = Math.round(BCX + lx);
      const gz = Math.round(CZ + lz);
      const n = hash3(gx, y, gz);
      const isHighlight = isKnuckleBow || anchorShank || anchorFluke || isBorder;
      const col = isHighlight
        ? (n > 0.55 ? BRASS_SPEC : BRASS_BRIGHT)
        : pickPalette(BRASS_PAL, 0.25 + n * 0.65);

      g.set(gx, y, gz, col, MAT_METAL);
      // Slight 2-voxel wall depth on main knuckle bow & anchor bars for solid forge feel
      if (isKnuckleBow || isBorder) {
        const ix = Math.round(BCX + lx * 0.92);
        const iz = Math.round(CZ + lz * 0.92);
        g.set(ix, y, iz, BRASS_DARK, MAT_METAL);
      }
    }
  }

  // Lower knuckle-bow strap curving cleanly into the brass pommel cap at y = 4..6
  for (let i = 0; i <= 18; i++) {
    const f = i / 18;
    const kx = Math.round(HX + 3 + f * 10);
    const ky = Math.round(4.5 + Math.pow(f, 1.5) * 3.5);
    for (let dz = -1; dz <= 1; dz++) {
      g.set(kx, ky, CZ + dz, dz === 0 ? BRASS_SPEC : BRASS_MID, MAT_METAL);
    }
  }

  // Explicitly ensure the interior hand cavity around the sharkskin grip is hollow (`g.clear`)
  for (let y = 9; y <= 27; y++) {
    for (let dx = 4; dx <= 10; dx++) {
      for (let dz = -6; dz <= 6; dz++) {
        // Keep interior space strictly between grip and basket shell completely clear
        const distFromGrip = Math.hypot(dx, dz);
        const ellipShell =
          ((dx - 2) / (RX_OUT - 2.2)) ** 2 +
          ((y - BCY) / (RY_OUT - 2.2)) ** 2 +
          (dz / (RZ_OUT - 2.2)) ** 2;
        if (distFromGrip >= 4.2 && ellipShell < 0.88) {
          g.clear(HX + dx, y, CZ + dz);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 4. Heavy Gently-Curved Broad Forged-Steel Cutlass Blade (`y = 32..145`)
  //    Twin parallel recessed fullers (`双血槽`), reinforced dorsal spine,
  //    Admiralty brass proof mark, and honed clip-point cutting edge
  // ---------------------------------------------------------------------------
  for (let y = 32; y <= 145; y++) {
    const t = (y - 32) / 113; // 0 at ricasso -> 1 at sharp cutlass tip

    // Authentic gentle naval cutlass sweep curving back (-X) along spine & belly forward (+X)
    const curveOffsetX = -Math.pow(t, 1.75) * 8.5 + Math.sin(t * Math.PI * 0.7) * 1.6;

    // Spine (-X edge) and cutting edge (+X edge) relative to curveOffsetX
    let spineX = -3.8;
    let edgeX = 4.2;

    if (t < 0.78) {
      // Heavy broad cleaving blade, slightly broadening toward the sweet spot (percussion point)
      const swell = Math.sin((t / 0.78) * Math.PI * 0.85) * 1.45;
      spineX = -3.8 - swell * 0.25;
      edgeX = 4.2 + swell;
    } else {
      // Sweeping clipped naval tip (clip-point / hatchet-point taper to razor tip at y = 145)
      const u = (t - 0.78) / 0.22; // 0..1
      spineX = -4.0 + u * 4.2; // clipped false-edge spine sweeps forward to meet edge
      edgeX = 5.4 * (1 - Math.pow(u, 1.35)) + 0.5;
    }

    const xStart = Math.floor(HX + curveOffsetX + spineX);
    const xEnd = Math.ceil(HX + curveOffsetX + edgeX);
    const bladeW = Math.max(1.0, xEnd - xStart);

    for (let x = xStart; x <= xEnd; x++) {
      // uAcross: 0 at thick dorsal spine (-X) -> 1 at razor cutting edge (+X)
      const uAcross = (x - xStart) / bladeW;

      // Cross-sectional half-thickness tapers from heavy reinforced spine to razor edge
      let halfZ = 2.05 * (1 - uAcross * 0.82) * (1 - t * 0.28);
      // Clip-point false edge near top also tapers sharp
      if (t > 0.84 && uAcross < 0.35) {
        halfZ = Math.min(halfZ, 0.7 + uAcross * 1.5);
      }

      // Twin parallel recessed fullers (`双血槽`) carved along both faces (y = 40..118)
      const inUpperFuller = t >= 0.08 && t <= 0.74 && uAcross >= 0.16 && uAcross <= 0.31;
      const inLowerFuller = t >= 0.10 && t <= 0.68 && uAcross >= 0.42 && uAcross <= 0.55;
      const inFuller = inUpperFuller || inLowerFuller;
      if (inFuller) {
        halfZ = Math.max(0.6, halfZ - 0.75);
      }

      const zSpan = Math.max(0, Math.round(halfZ));
      for (let dz = -zSpan; dz <= zSpan; dz++) {
        const z = CZ + dz;
        const n = hash3(x, y, z);

        // Admiralty brass ricasso collar & proof mark right above guard (y = 32..37)
        if (y <= 34) {
          g.set(x, y, z, y === 32 ? BRASS_SPEC : BRASS_BRIGHT, MAT_METAL);
          continue;
        }
        if (y >= 36 && y <= 38 && uAcross >= 0.32 && uAcross <= 0.52 && Math.abs(dz) === zSpan) {
          // Small inlaid brass Admiralty anchor proof stamp
          g.set(x, y, z, BRASS_BRIGHT, MAT_METAL);
          continue;
        }

        // Razor-bright honed cutting edge (+X) and sharpened clip-point tip
        if (uAcross >= 0.84 || t >= 0.94 || (t >= 0.84 && uAcross <= 0.18)) {
          g.set(x, y, z, uAcross >= 0.92 || t >= 0.96 ? STEEL_RAZOR : STEEL_EDGE, MAT_STEEL);
        } else if (inFuller && Math.abs(dz) === zSpan) {
          // Recessed darker satin-forged fuller trough for crisp visual contrast
          g.set(x, y, z, STEEL_FULLER, MAT_STEEL);
        } else {
          // Forged directional grain along the naval cutlass steel
          const forgedBand = Math.sin(y * 0.25 + uAcross * 4.0) * 0.2 + n * 0.8;
          g.set(x, y, z, pickPalette(STEEL_PAL, 0.2 + forgedBand * 0.72), MAT_STEEL);
        }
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
  g.materialKeys = ['brass'];
  g._matIndexByKey = new Map([['brass', 1]]);

  sculptCutlass(g);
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
  name: '黄铜笼手海军弯刀',
  englishName: 'Brass-Basket Naval Cutlass',
  category: 'weapon',
  subcategory: 'cutlass',
  culture: 'greyharbor_shipyard_admiralty',
  voxelSizeM: VS,
  sizeM: SIZE_M,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;
