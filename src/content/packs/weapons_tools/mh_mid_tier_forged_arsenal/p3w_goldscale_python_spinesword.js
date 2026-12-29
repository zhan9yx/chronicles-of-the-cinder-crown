/**
 * @file src/content/packs/weapons_tools/mh_mid_tier_forged_arsenal/p3w_goldscale_python_spinesword.js
 * Wave P3A20 - Monster-Forged Longsword (AtomicSpec v1 `item`):
 * `c11_mhg_goldscale_python_spinesword` - 金鳞巨蟒脊骨长剑
 * (Goldscale Python Spine Longsword).
 *
 * Sculpted at 7mm voxel resolution (<= 0.009m, ~1.18m longsword resting directly on its
 * segmented serpent-tail pommel at Y = 0 without any welded base):
 *  - Gently sinuous flamberge/wave-edged forged-steel blade (`forged_metal`) inlaid along its
 *    central spine with alternating golden python scales (`scale`) and
 *    carved ivory-bone dorsal vertebrae.
 *  - Openwork coiled twin-serpent crossguard sculpted in shimmering gold scales with ivory fangs
 *    and glowing emerald serpent eyes (`emissive_rune`).
 *  - Diamond-patterned python-hide wrapped grip and segmented keratin/gold serpent-tail pommel.
 */

import {
  finish,
  grid,
  strand, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c11_mhg_goldscale_python_spinesword';
export const id = entryId;

const VS = 0.007; // 7mm refined monster-forged blade craft (<= 0.009m)
const DIM_X = 52; // 0.364m grid span
const DIM_Y = 172; // 1.204m grid span
const DIM_Z = 20; // 0.140m grid span
const CX = 26;
const CZ = 10;

const MAT_METAL = 'forged_metal';
const MAT_SCALE = 'scale';
const MAT_GLOW = 'emissive_rune';

// Outer bounding dimensions in meters (aligned to exact measured build bounds)
const SIZE_M = Object.freeze([0.301, 1.183, 0.077]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'longsword',
      'forged_blade',
      'one_handed_sword',
      'monster_forged',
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

function alignFloorToZero(handle) {
  if (!handle || !handle.object3D) return;
  const buffers = handle.object3D.buffers;
  let minY = Infinity;
  if (Array.isArray(buffers)) {
    for (let i = 0; i < buffers.length; i += 1) {
      const pos = buffers[i]?.positions;
      if (!pos) continue;
      for (let k = 0; k < pos.length; k += 3) {
        if (pos[k + 1] < minY) minY = pos[k + 1];
      }
    }
  }
  if (Number.isFinite(minY) && Math.abs(minY) > 1e-6) {
    const shift = -minY;
    for (let i = 0; i < buffers.length; i += 1) {
      const buf = buffers[i];
      if (!buf || !buf.positions) continue;
      const pos = buf.positions;
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += shift;
      }
      if (buf.bounds && buf.bounds.min && buf.bounds.max) {
        buf.bounds.min.y = +(buf.bounds.min.y + shift).toFixed(4);
        buf.bounds.max.y = +(buf.bounds.max.y + shift).toFixed(4);
      }
    }
    if (handle.bounds && handle.bounds.min && handle.bounds.max) {
      handle.bounds.min.y = +(handle.bounds.min.y + shift).toFixed(4);
      handle.bounds.max.y = +(handle.bounds.max.y + shift).toFixed(4);
    }
    if (handle.object3D.bounds && handle.object3D.bounds !== handle.bounds && handle.object3D.bounds.min && handle.object3D.bounds.max) {
      handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + shift).toFixed(4);
      handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + shift).toFixed(4);
    }
  }
  handle.groundOffsetY = 0;
}

function buildGoldscalePythonSpinesword(g, lodLevel) {
  // Golden-scale python, bone vertebrae & Damascus steel palette (>= 12 distinct colors)
  const boneIvory = 0xebe0c7;
  const boneAged = 0xc9b894;
  const boneGroove = 0x8f7d5e;

  const hideDark = 0x2c291f;
  const hideOlive = 0x4d462e;
  const hideGoldMark = 0xbfa054;

  const scaleGoldBright = 0xf2cd61;
  const scaleGoldMid = 0xd49f35;
  const scaleBronze = 0x8c6322;

  const steelEdge = 0xe8f0f7;
  const steelBright = 0xbac6d4;
  const steelSatin = 0x7d8a99;
  const steelDark = 0x3b444f;
  const brassCollar = 0xd9aa45;
  const bronzeDark = 0x6e4b1c;

  const emeraldGlow = 0x42ff88;
  const emeraldCore = 0x8affb8;

  // ---------------------------------------------------------------------------
  // 1. Segmented serpent-tail rattle pommel resting on Y = 0 (y = 0..11)
  // ---------------------------------------------------------------------------
  const pommelRadii = [1.4, 2.5, 3.2, 2.7, 3.6, 3.1, 3.9, 3.2, 3.5, 2.8, 2.6, 2.8];
  for (let y = 0; y < pommelRadii.length; y++) {
    const r = pommelRadii[y];
    const ri = Math.ceil(r);
    const isRing = y === 3 || y === 7 || y === 10;
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (y === 11) {
          g.set(CX + dx, y, CZ + dz, brassCollar, 'brass');
        } else if (isRing) {
          g.set(CX + dx, y, CZ + dz, scaleBronze, MAT_SCALE);
        } else {
          g.set(CX + dx, y, CZ + dz, (y % 2 === 0) ? boneIvory : boneAged, 'plaster');
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Diamond-patterned python-hide wrapped grip (y = 12..36)
  // ---------------------------------------------------------------------------
  for (let y = 12; y <= 36; y++) {
    const isFerrule = y === 12 || y === 13 || y === 35 || y === 36;
    const r = isFerrule ? 3.1 : 2.6;
    const ri = Math.ceil(r);
    for (let dx = -ri; dx <= ri; dx++) {
      for (let dz = -ri; dz <= ri; dz++) {
        if (Math.hypot(dx, dz) > r) continue;
        if (isFerrule) {
          g.set(CX + dx, y, CZ + dz, (y === 13 || y === 35) ? brassCollar : bronzeDark, 'brass');
        } else {
          // Crisscross python-hide diamond scale pattern
          const diamond = Math.abs(((y + dx * 2) % 6) - 3) + Math.abs(((y - dz * 2) % 6) - 3);
          const col = diamond <= 2 ? hideGoldMark : diamond <= 4 ? hideOlive : hideDark;
          g.set(CX + dx, y, CZ + dz, col, MAT_SCALE);
        }
      }
    }
  }

  // ---------------------------------------------------------------------------
  // 3. Coiled openwork twin-serpent crossguard with glowing emerald eyes (y=36..51)
  // ---------------------------------------------------------------------------
  // Central golden python-hood boss clasping the blade ricasso
  for (let y = 36; y <= 48; y++) {
    const yn = (y - 42) / 6;
    const rx = Math.round(5.2 * Math.sqrt(Math.max(0.25, 1 - yn * yn * 0.6)));
    const rz = Math.round(4.6 * Math.sqrt(Math.max(0.25, 1 - yn * yn * 0.6)));
    for (let dx = -rx; dx <= rx; dx++) {
      for (let dz = -rz; dz <= rz; dz++) {
        if ((dx * dx) / (rx * rx + 0.5) + (dz * dz) / (rz * rz + 0.5) > 1.0) continue;
        const isScaleRidge = (y + Math.abs(dx)) % 3 === 0;
        const col = isScaleRidge ? scaleGoldBright : scaleGoldMid;
        g.set(CX + dx, y, CZ + dz, col, MAT_SCALE);
      }
    }
  }
  // Glowing emerald centerpiece jewel on both faces of central hood boss (y = 41..43)
  g.box(CX - 1, 41, CZ + 4, CX + 1, 43, CZ + 5, emeraldGlow, MAT_GLOW);
  g.set(CX, 42, CZ + 5, emeraldCore, MAT_GLOW);
  g.box(CX - 1, 41, CZ - 5, CX + 1, 43, CZ - 4, emeraldGlow, MAT_GLOW);
  g.set(CX, 42, CZ - 5, emeraldCore, MAT_GLOW);

  // Twin symmetrical coiled openwork serpent necks & snarling viper heads (-X & +X)
  for (const sgn of [-1, 1]) {
    // Upper arched serpent coil rising out from central boss
    strand(
      g,
      [
        [CX + sgn * 4, 41, CZ],
        [CX + sgn * 10, 44, CZ + sgn * 1],
        [CX + sgn * 16, 43, CZ],
        [CX + sgn * 19, 46, CZ],
      ],
      scaleGoldBright,
      2.0,
      MAT_SCALE
    );
    // Lower counter-curved openwork belly coil looping beneath upper neck (leaving hollow eye!)
    strand(
      g,
      [
        [CX + sgn * 4, 37, CZ],
        [CX + sgn * 10, 35, CZ],
        [CX + sgn * 16, 38, CZ],
        [CX + sgn * 19, 43, CZ],
      ],
      scaleBronze,
      1.35,
      MAT_SCALE
    );
    // Carve clean openwork hole through the coiled serpent guard loop
    g.clearBox(
      Math.min(CX + sgn * 9, CX + sgn * 14),
      38,
      CZ - 3,
      Math.max(CX + sgn * 9, CX + sgn * 14),
      41,
      CZ + 3
    );

    // Sculpted viper head & fangs at quillon tip (x = CX + sgn * 19, y = 45..49)
    const hx = CX + sgn * 19;
    g.box(hx - 2, 44, CZ - 2, hx + 2, 48, CZ + 2, scaleGoldMid, MAT_SCALE);
    g.box(hx + sgn * 1, 45, CZ - 1, hx + sgn * 2, 47, CZ + 1, scaleGoldBright, MAT_SCALE);
    // Glowing emerald serpent eyes on both sides of each viper head
    g.set(hx + sgn, 47, CZ + 2, emeraldGlow, MAT_GLOW);
    g.set(hx + sgn, 47, CZ - 2, emeraldGlow, MAT_GLOW);
    // Ivory fangs curving slightly upward toward blade
    g.set(hx + sgn * 2, 48, CZ - 1, boneIvory, 'plaster');
    g.set(hx + sgn * 2, 48, CZ + 1, boneIvory, 'plaster');
  }

  // ---------------------------------------------------------------------------
  // 4. Gently sinuous wave-edged forged-steel blade & golden python spine (y=46..168)
  // ---------------------------------------------------------------------------
  for (let y = 46; y <= 168; y++) {
    const t = (y - 46) / 122; // 0 at ricasso -> 1 at spear point
    // Graceful sinuous serpent-wave centerline (smoothly straightening near tip)
    const waveCenter = Math.sin((y - 46) * 0.16) * 2.1 * (1 - 0.65 * t);
    // Subtle flamberge wave-width pulsation along cutting edges
    const edgeWave = Math.sin((y - 46) * 0.32) * 0.75 * (1 - 0.7 * t);
    const baseHalfW = t < 0.80
      ? 6.6 * (1 - 0.32 * t)
      : Math.max(0.7, 4.9 * (1 - (t - 0.80) / 0.20));
    const halfW = Math.max(0.7, baseHalfW + edgeWave);

    const x0 = Math.round(CX + waveCenter - halfW);
    const x1 = Math.round(CX + waveCenter + halfW);
    const xMid = Math.round(CX + waveCenter);

    for (let x = x0; x <= x1; x++) {
      const distEdge = Math.min(x - x0, x1 - x);
      const distCenter = Math.abs(x - xMid);

      // Diamond blade cross-section: thicker along spine, razor-sharp at wave edges
      // Kept at least 2 voxels thick in Z (CZ..CZ+1) near edges so LOD1 never drops voxels
      const isSpineZone = y <= 144 && distCenter <= 1;
      let z0;
      let z1;
      if (isSpineZone) {
        z0 = CZ - 2;
        z1 = CZ + 2;
      } else if (distEdge <= 1) {
        z0 = CZ;
        z1 = CZ + 1;
      } else {
        z0 = CZ - 1;
        z1 = CZ + 1;
      }

      if (isSpineZone) {
        // Inlaid golden python scales & carved bone dorsal vertebrae along central blade spine
        const vertebraPeriod = (y - 46) % 7;
        const isVertebra = vertebraPeriod === 0 || vertebraPeriod === 1;
        const isBoneGroove = vertebraPeriod === 2;
        if (isVertebra) {
          g.box(x, y, z0, x, y, z1, distCenter === 0 ? boneIvory : boneAged, 'plaster');
        } else if (isBoneGroove && lodLevel === 0) {
          g.box(x, y, CZ - 1, x, y, CZ + 1, boneGroove, 'plaster');
        } else {
          const scCol = (vertebraPeriod === 4) ? scaleGoldBright : scaleGoldMid;
          g.box(x, y, CZ - 1, x, y, CZ + 1, scCol, MAT_SCALE);
          if (distCenter === 0 && vertebraPeriod === 4) {
            g.set(x, y, CZ - 2, scaleGoldBright, MAT_SCALE);
            g.set(x, y, CZ + 2, scaleGoldBright, MAT_SCALE);
          }
        }
      } else {
        // Forged wave-edged Damascus steel blade (`forged_metal`)
        let col;
        if (distEdge === 0) col = steelEdge;
        else if (distEdge === 1) col = steelBright;
        else if (distCenter === 2 && y <= 140) col = steelDark; // crisp fuller flanking spine
        else col = steelSatin;
        g.box(x, y, z0, x, y, z1, col, MAT_METAL);
      }
    }
  }
}

export function build(idOrCtx = {}, maybeCtx) {
  const id = typeof idOrCtx === 'string' ? idOrCtx : entryId;
  const ctx = (typeof idOrCtx === 'string' ? maybeCtx : idOrCtx) || {};
  const lodLevel = ctx.lodLevel ?? ctx.lod ?? 0;

  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  g.materialKeys = ['forged_metal'];
  g._matIndexByKey = new Map([['forged_metal', 1]]);
  buildGoldscalePythonSpinesword(g, lodLevel);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, { ...ctx, lodLevel, lodStep: lodLevel >= 1 ? 2 : 1 }, {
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
  id: entryId,
  groundOffsetY: 0,
  atomicSpec,
  build,
});

export default spec;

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
  g.set = (x, y, z, colorHex, matKey = 'forged_metal') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 'forged_metal') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 'forged_metal') => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
