/**
 * @file meg_sunspire_solar_gnomon_obelisk.js
 * Monument 2: Amber Canyon stepped sandstone sundial terrace crowned by a tall
 * tapered gold-inlaid astronomical obelisk with intersecting bronze meridian
 * armillary rings and a sunlit amber crystal apex.
 *
 * Grid: 112 x 160 x 112 @ 0.0625 m = 7.00 m x 10.00 m x 7.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Biome: amber_canyon_badlands (canonical exact match)
 */

import {
  VOXEL_SIZE_METERS,
  clamp,
  drawTiltedRing,
  fillPolygonSlab,
  hash2,
  hash3,
  inspectAndFinalizeMegalith,
  lerp,
  makeEmissiveCrystalPainter,
  makeMegalithGrid,
  makeStoneTriPainter,
  makeStrataRockPainter,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCrystalBipyramid,
  stampRuneGlyph2x2,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'meg_sunspire_solar_gnomon_obelisk';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const SOLAR_RUNE_COL = [
  '.#.',
  '###',
  '.#.',
  '.#.',
  '###',
  '#.#',
  '###',
  '.#.',
  '.#.',
  '###',
  '.#.',
  '#.#',
  '.#.',
  '###',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeMegalithGrid(112, 160, 112, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 56;
  const cz = 56;

  // Palettes (warm amber sandstone, deep terracotta bedrock, hammered gold/bronze, solar amber crystal)
  const bedrock = makeStrataRockPainter(
    [0x6e432b, 0x825134, 0x945f3b, 0xa86f44, 0xb87f50],
    { bandH: 4, cellW: 6, seed: 47, dampTopY: 10, dampFactor: 0.78, crackChance: 0.08 }
  );
  const sandstone = makeStoneTriPainter('ashlar', 0xd6a468, {
    courseH: 6,
    blockW: 10,
    blockD: 10,
    variance: 0.07,
    dampTopY: 22,
    dampFactor: 0.84,
    peakY: 132,
    peakLift: 1.07,
  });
  const sandstoneDark = makeStoneTriPainter('ashlar', 0xa87042, {
    courseH: 4,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
  });
  const brass = paint('metal', 0xd4a43e, { variance: 0.07 });
  const bronze = paint('metal', 0x9c6e2d, { variance: 0.08 });
  const brassBright = paint('metal', 0xe8c458, { variance: 0.05 });
  const amberCore = makeEmissiveCrystalPainter(0xf0ecc2, 0xf0aa32, 0xc86418, 503);
  const amberGlyph = makeEmissiveCrystalPainter(0xf0dca0, 0xec9e2a, 0xc25e14, 521);

  // 1. Canyon bedrock plinth & scree boulders (y = 0..5)
  fillPolygonSlab(g, cx, 0, 3, cz, 52, 0, bedrock, 'stone', { sides: 8 });
  // Corner weathered canyon boulders grounding the octagonal terrace into the desert
  for (let i = 0; i < 8; i += 1) {
    const ang = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const bx = cx + Math.cos(ang) * 48;
    const bz = cz + Math.sin(ang) * 48;
    const br = 4.2 + hash2(i, 7, 19) * 2.2;
    g.ellipsoid(bx, 3.0, bz, br, 2.8, br, bedrock, 'stone');
  }

  // 2. Three-tier stepped octagonal amber sandstone Sundial Terrace (y = 3..20)
  fillPolygonSlab(g, cx, 3, 8, cz, 48, 0, sandstone, 'ashlar', { sides: 8, bevelTop: true });
  fillPolygonSlab(g, cx, 8, 9, cz, 44, 0, sandstoneDark, 'ashlar', { sides: 8 });
  fillPolygonSlab(g, cx, 9, 14, cz, 40, 0, sandstone, 'ashlar', { sides: 8, bevelTop: true });
  fillPolygonSlab(g, cx, 14, 15, cz, 36, 0, sandstoneDark, 'ashlar', { sides: 8 });
  fillPolygonSlab(g, cx, 15, 20, cz, 32, 0, sandstone, 'ashlar', { sides: 8 });

  // Engraved Sundial Plaza Deck: 12 radial brass hour rays + outer compass azimuth ring
  fillPolygonSlab(g, cx, 20, 20, cz, 30, 27, bronze, 'brass', { sides: 0 });
  fillPolygonSlab(g, cx, 20, 20, cz, 26, 25, brass, 'brass', { sides: 0 });
  for (let h = 0; h < 12; h += 1) {
    const ang = (h / 12) * Math.PI * 2;
    const isCardinal = h % 3 === 0;
    for (let r = 15; r <= 29; r += 1) {
      const px = Math.round(cx + Math.cos(ang) * r);
      const pz = Math.round(cz + Math.sin(ang) * r);
      putVox(g, px, 20, pz, isCardinal ? brassBright : brass, 'brass');
      if (isCardinal) {
        putVox(g, px + (Math.abs(Math.sin(ang)) > 0.5 ? 1 : 0), 20, pz + (Math.abs(Math.cos(ang)) > 0.5 ? 1 : 0), brass, 'brass');
      }
    }
    // Equinox glowing amber markers on deck (even 2x2)
    if (isCardinal) {
      const ex = Math.round(cx + Math.cos(ang) * 26);
      const ez = Math.round(cz + Math.sin(ang) * 26);
      putEven2x2(g, ex, 20, ez, amberGlyph, 'emissive_rune', 'y', 2);
    }
  }

  // 4 Cardinal Ceremonial Stair Ramps & Bronze Sun-Disk Bollards
  const cardDirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (const [dx, dz] of cardDirs) {
    const perpX = dz;
    const perpZ = dx;
    for (let step = 0; step < 10; step += 1) {
      const dist = 48 - step * 2;
      const topY = 4 + Math.floor(step * 1.6);
      for (let w = -5; w <= 5; w += 1) {
        const sx = cx + dx * dist + perpX * w;
        const sz = cz + dz * dist + perpZ * w;
        const isRail = Math.abs(w) === 5;
        const col = isRail ? sandstoneDark.xy : sandstone.xz;
        for (let y = 3; y <= topY + (isRail ? 3 : 0); y += 1) {
          putVox(g, sx, y, sz, col, 'ashlar');
          putVox(g, sx - dx, y, sz - dz, col, 'ashlar');
        }
      }
    }
    // Flank pair of stepped bronze sun bollards at stair entry
    for (const s of [-1, 1]) {
      const bx = cx + dx * 48 + perpX * (s * 7);
      const bz = cz + dz * 48 + perpZ * (s * 7);
      triBox(g, bx - 2, 3, bz - 2, bx + 2, 11, bz + 2, sandstoneDark, 'ashlar');
      triBox(g, bx - 2, 12, bz - 2, bx + 2, 14, bz + 2, bronze, 'brass');
      g.ellipsoid(bx, 16, bz, 2.0, 2.0, 2.0, amberCore, 'emissive_rune');
    }
  }

  // 3. Tall Tapered Chamfered Solar Obelisk (y = 20..128)
  triBox(g, cx - 18, 20, cz - 18, cx + 18, 26, cz + 18, sandstoneDark, 'ashlar');
  triBox(g, cx - 17, 26, cz - 17, cx + 17, 28, cz + 17, bronze, 'brass');

  for (let y = 28; y <= 128; y += 1) {
    const t = (y - 28) / 100;
    // Graceful monumental taper from half-width 15 down to 7
    const h = lerp(15.0, 7.2, Math.pow(t, 0.92));
    const bevel = lerp(4.2, 2.2, t);
    const ix0 = Math.floor(cx - h);
    const ix1 = Math.ceil(cx + h);
    const iz0 = Math.floor(cz - h);
    const iz1 = Math.ceil(cz + h);
    for (let z = iz0; z <= iz1; z += 1) {
      for (let x = ix0; x <= ix1; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        // Chamfered square obelisk section
        if (dx + dz > h * 2 - bevel) continue;
        // Subtle recessed vertical flute channel along cardinal centers (width 4)
        const onOuterX = dx > h - 1.2 && dz < 3.0;
        const onOuterZ = dz > h - 1.2 && dx < 3.0;
        if ((onOuterX || onOuterZ) && y > 36 && y < 120) continue;
        const isEdge = dx > h - 1.4 && dz > h - 1.4;
        const mat = isEdge && (y % 12 < 2) ? 'brass' : 'ashlar';
        const col = mat === 'brass'
          ? brass(x, y, z)
          : (dz >= dx ? sandstone.xy(x, y, z) : sandstone.zy(x, y, z));
        putVox(g, x, y, z, col, mat);
      }
    }
  }

  // Projecting architectural bronze clamping collars & stepped sandstone stringcourses
  const collars = [
    { y: 48, extra: 2.4 },
    { y: 74, extra: 2.2 },
    { y: 96, extra: 2.6 },
    { y: 118, extra: 2.2 },
  ];
  for (const c of collars) {
    const t = (c.y - 28) / 100;
    const h = lerp(15.0, 7.2, Math.pow(t, 0.92)) + c.extra;
    fillPolygonSlab(g, cx, c.y, c.y + 3, cz, h, 0, brass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, cx, c.y + 1, c.y + 2, cz, h + 1.0, 0, brassBright, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  }

  // Vivid 2x2-aligned Solar Glyphs recessed cleanly flush onto ALL 4 tapered faces (+Z, -Z, +X, -X)
  for (let band = 0; band < 2; band += 1) {
    const yStart = band === 0 ? 34 : 78;
    const rows = SOLAR_RUNE_COL.length;
    const cols = SOLAR_RUNE_COL[0].length;
    for (let r = 0; r < rows; r += 1) {
      const row = SOLAR_RUNE_COL[rows - 1 - r];
      const ey = yStart + r * 2;
      const t = (ey - 28) / 100;
      const h = lerp(15.0, 7.2, Math.pow(t, 0.92));
      const zF = Math.floor((cz + h - 2.0) / 2) * 2;
      const zB = Math.floor((cz - h) / 2) * 2;
      const xR = Math.floor((cx + h - 2.0) / 2) * 2;
      const xL = Math.floor((cx - h) / 2) * 2;
      for (let c = 0; c < cols; c += 1) {
        if (row[c] !== '#') continue;
        const eu = Math.floor((cx - cols + c * 2) / 2) * 2;
        const euZ = Math.floor((cz - cols + c * 2) / 2) * 2;
        putEven2x2(g, eu, ey, zF, amberGlyph, 'emissive_rune', 'z', 3);
        putEven2x2(g, eu, ey, zB, amberGlyph, 'emissive_rune', 'z', 3);
        putEven2x2(g, xR, ey, euZ, amberGlyph, 'emissive_rune', 'x', 3);
        putEven2x2(g, xL, ey, euZ, amberGlyph, 'emissive_rune', 'x', 3);
      }
    }
  }

  // Continuous golden-amber centerline rune spine climbing inside all 4 flutes (even 2x2)
  for (let y = 32; y <= 122; y += 2) {
    const t = (y - 28) / 100;
    const h = lerp(15.0, 7.2, Math.pow(t, 0.92));
    putEven2x2(g, cx - 1, y, Math.floor((cz + h - 2.0) / 2) * 2, amberCore, 'emissive_rune', 'z', 3);
    putEven2x2(g, cx - 1, y, Math.floor((cz - h) / 2) * 2, amberCore, 'emissive_rune', 'z', 3);
    putEven2x2(g, Math.floor((cx + h - 2.0) / 2) * 2, y, cz - 1, amberCore, 'emissive_rune', 'x', 3);
    putEven2x2(g, Math.floor((cx - h) / 2) * 2, y, cz - 1, amberCore, 'emissive_rune', 'x', 3);
  }

  // 4. Intersecting Bronze Meridian / Armillary Rings anchored by sleek trunnion rods!
  const ringCY = 96;
  const outerR = 30;
  const innerR = 23;
  // Helper matching drawTiltedRing's exact X -> Z -> Y rotation order
  const ringPoint = (radius, ang, rotX, rotY, rotZ) => {
    let px = Math.cos(ang) * radius;
    let py = 0;
    let pz = Math.sin(ang) * radius;
    const cxR = Math.cos(rotX), sxR = Math.sin(rotX);
    const cyR = Math.cos(rotY), syR = Math.sin(rotY);
    const czR = Math.cos(rotZ), szR = Math.sin(rotZ);
    const y1 = py * cxR - pz * sxR;
    const z1 = py * sxR + pz * cxR;
    py = y1; pz = z1;
    const x2 = px * czR - py * szR;
    const y2 = px * szR + py * czR;
    px = x2; py = y2;
    const x3 = px * cyR + pz * syR;
    const z3 = -px * syR + pz * cyR;
    return [cx + x3, ringCY + py, cz + z3];
  };
  const bridgeStrut = (p0, p1, r = 1.2) => {
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      g.ellipsoid(lerp(p0[0], p1[0], t), lerp(p0[1], p1[1], t), lerp(p0[2], p1[2], t), r, r, r, bronze, 'brass');
    }
  };
  // 4 sleek horizontal bronze trunnion rods from collar (y=96) straight to outer ring equinox jewels
  for (const s of [-1, 1]) {
    triBox(g, cx + s * 8, ringCY - 1, cz - 1, cx + s * outerR, ringCY + 1, cz + 1, bronze, 'brass');
    triBox(g, cx - 1, ringCY - 1, cz + s * 8, cx + 1, ringCY + 1, cz + s * outerR, bronze, 'brass');
  }
  // Outer tilted ecliptic ring (bold brass with glowing amber equinox beads)
  drawTiltedRing(g, cx, ringCY, cz, outerR, 1.85, 0.42, 0.0, 0.25, brass, 'brass', {
    segs: 120,
    bandCol: brassBright,
  });
  // Exact trunnion arms locking the tilted ecliptic ring to the central obelisk collar
  for (const ang of [0, Math.PI * 0.5, Math.PI, Math.PI * 1.5]) {
    bridgeStrut([cx, ringCY, cz], ringPoint(outerR, ang, 0.42, 0.0, 0.25), 1.65);
  }
  // Steep vertical meridian ring passing through cardinal top & side trunnions
  drawTiltedRing(g, cx, ringCY, cz, innerR, 1.75, Math.PI * 0.5, 0.45, 0.0, bronze, 'brass', {
    segs: 112,
    bandCol: brassBright,
  });
  // Second perpendicular vertical arc crossing smoothly around the spire
  drawTiltedRing(g, cx, ringCY, cz, innerR, 1.65, Math.PI * 0.5, 0.45 + Math.PI * 0.5, 0.0, brass, 'brass', {
    segs: 112,
    bandCol: brassBright,
  });
  // Exact equatorial trunnions locking both vertical meridian rings directly into the obelisk
  for (const rotY of [0.45, 0.45 + Math.PI * 0.5]) {
    for (const ang of [0, Math.PI]) {
      bridgeStrut([cx, ringCY, cz], ringPoint(innerR, ang, Math.PI * 0.5, rotY, 0.0), 1.55);
    }
  }
  // Radiant amber equinox jewel beads mounted onto the horizontal trunnion ends
  for (const s of [-1, 1]) {
    g.ellipsoid(cx + s * outerR, ringCY, cz, 2.4, 2.4, 2.4, amberCore, 'emissive_rune');
    g.ellipsoid(cx, ringCY, cz + s * outerR, 2.4, 2.4, 2.4, amberCore, 'emissive_rune');
  }

  // 5. Stepped Bronze Pyramidion Cradle & Tall Sunlit Amber Crystal Apex (y = 124..158)
  fillPolygonSlab(g, cx, 124, 128, cz, 10.5, 0, bronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 128, 132, cz, 8.2, 0, brassBright, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  // 4 upward-curling bronze crown claws cradling the crystal apex
  for (const [dx, dz] of cardDirs) {
    for (let i = 0; i <= 10; i += 1) {
      const y = 129 + i;
      const r = lerp(7.8, 5.2, i / 10);
      const px = cx + dx * r;
      const pz = cz + dz * r;
      g.ellipsoid(px, y, pz, 1.5, 1.2, 1.5, brass, 'brass');
    }
  }
  // Towering sunlit amber crystal apex piercing the canyon sky (10.0m total height!)
  stampCrystalBipyramid(g, cx, 138, cz, 6.2, 20.5, 7.5, 6.2, amberCore, 'emissive_rune', { octagonal: true });

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeMegalith(entryId, g, ctx, {
    biomeKey: 'amber_canyon_badlands',
    primarySubBiome: 'amber_canyon_badlands',
    polityId: 'neutral_steppe_nomad_khanate',
    emissiveHex: '#f0aa32',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
