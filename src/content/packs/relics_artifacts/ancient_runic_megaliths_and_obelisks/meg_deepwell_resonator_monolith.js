/**
 * @file meg_deepwell_resonator_monolith.js
 * Monument 4: Underdark / Deepwell hexagonal basalt tuning-fork monolith laced
 * with luminous violet-indigo crystal veins, translucent amethyst glass prism
 * shrouds, brass harmonic clamping bands, and stepped acoustic base plinth.
 *
 * Grid: 104 x 152 x 104 @ 0.0625 m = 6.50 m x 9.50 m x 6.50 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, brass, glass, emissive_rune
 * Biome: deepwell_underdark_cavern (canonical subBiome: underdark_mycelium_cavern)
 */

import {
  VOXEL_SIZE_METERS,
  fillPolygonSlab,
  hash2,
  inspectAndFinalizeMegalith,
  lerp,
  makeEmissiveCrystalPainter,
  makeMegalithGrid,
  makeStrataRockPainter,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'meg_deepwell_resonator_monolith';
export const MATERIAL_KEYS = Object.freeze(['stone', 'brass', 'glass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

export function buildVisual(ctx = {}) {
  const g = makeMegalithGrid(104, 152, 104, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 52;
  const cz = 52;

  // Palettes (cool slate-violet dark basalt, hammered antique brass, amethyst crystal glass, violet-indigo glow)
  const basalt = makeStrataRockPainter(
    [0x272a38, 0x313548, 0x3c4158, 0x484e68, 0x555c78],
    { bandH: 5, cellW: 6, seed: 137, dampTopY: 18, dampFactor: 0.78, peakY: 148, peakLift: 1.09, crackChance: 0.09 }
  );
  const basaltDark = makeStrataRockPainter(
    [0x1d202b, 0x262936, 0x2f3444, 0x393f52],
    { bandH: 4, cellW: 5, seed: 149, crackChance: 0.1 }
  );
  const brass = paint('metal', 0xc6963c, { variance: 0.07 });
  const brassDark = paint('metal', 0x8e6624, { variance: 0.08 });
  const brassBright = paint('metal', 0xe2bc56, { variance: 0.05 });
  const amethystGlass = (x, y, z) => {
    const f = (Math.floor(x / 2) + Math.floor(y / 3) + Math.floor(z / 2)) % 3;
    if (f === 0) return 0x6a449e;
    if (f === 1) return 0x8454c4;
    return 0x9c6ce0;
  };
  const violetRune = makeEmissiveCrystalPainter(0xead8f0, 0xa864f0, 0x5234c8, 709);
  const indigoCore = makeEmissiveCrystalPainter(0xf0e4f0, 0xb876f0, 0x6a3ee0, 727);

  // 1. Stepped Hexagonal Acoustic Resonance Plinth (y = 0..24)
  // Radius 45.2 keeps corner voxel indices cleanly paired for <= 1.0% LOD0/LOD1 bounds drift.
  fillPolygonSlab(g, cx - 0.5, 0, 7, cz - 0.5, 45.2, 0, basaltDark, 'stone', { sides: 6, bevelTop: true });
  fillPolygonSlab(g, cx - 0.5, 7, 8, cz - 0.5, 41.2, 0, brassDark, 'brass', { sides: 6 });
  fillPolygonSlab(g, cx - 0.5, 8, 15, cz - 0.5, 36.2, 0, basalt, 'stone', { sides: 6, bevelTop: true });
  fillPolygonSlab(g, cx - 0.5, 15, 16, cz - 0.5, 32.2, 0, brass, 'brass', { sides: 6 });
  fillPolygonSlab(g, cx - 0.5, 16, 23, cz - 0.5, 27.2, 0, basaltDark, 'stone', { sides: 6, bevelTop: true });

  // 6 Radiating brass acoustic ribs + amethyst crystal erupting clusters around plinth corners
  for (let i = 0; i < 6; i += 1) {
    const ang = (i / 6) * Math.PI * 2;
    const midAng = ang + Math.PI / 6;
    // Brass acoustic floor ribs radiating out along the hex vertices
    for (let r = 14; r <= 40; r += 1) {
      const rx = Math.round(cx + Math.cos(ang) * r);
      const rz = Math.round(cz + Math.sin(ang) * r);
      const py = r <= 27 ? 23 : r <= 36 ? 15 : 7;
      putVox(g, rx, py, rz, brassBright, 'brass');
      putVox(g, rx, py + 1 <= 23 ? py + 1 : py, rz, brass, 'brass');
    }
    // Flanking hexagonal basalt shoulder buttresses + amethyst crystal cluster spires!
    const bx = Math.round(cx + Math.cos(midAng) * 34);
    const bz = Math.round(cz + Math.sin(midAng) * 34);
    g.ellipsoid(bx, 11, bz, 5.2, 7.5, 5.2, basaltDark, 'stone');
    // Outer translucent amethyst prism crystal + luminous violet core emerging at angle
    const tipX = bx + Math.cos(midAng) * 5.0;
    const tipZ = bz + Math.sin(midAng) * 5.0;
    const leanY = 16 + (i % 2) * 5;
    sweepTube6(g, [
      [bx, 8, bz],
      [lerp(bx, tipX, 0.55), lerp(10, leanY, 0.55), lerp(bz, tipZ, 0.55)],
      [tipX, leanY, tipZ],
    ], 2.5, 1.3, amethystGlass, 'glass');
    // Glowing inner crystal vein anchored solidly into the plinth basalt mound
    sweepTube6(g, [
      [bx, 8, bz],
      [lerp(bx, tipX, 0.5), lerp(10, leanY, 0.5), lerp(bz, tipZ, 0.5)],
    ], 1.6, 1.25, violetRune, 'emissive_rune');
  }

  // 2. Lower Hexagonal Basalt Tuning-Fork Stem (y = 20..58)
  fillPolygonSlab(g, cx, 20, 56, cz, 15, 0, basalt, 'stone', { sides: 6 });
  // Brass harmonic clamping bands gripping the lower stem
  for (const by of [30, 46]) {
    fillPolygonSlab(g, cx, by, by + 3, cz, 17.5, 0, brass, 'brass', { sides: 6 });
    fillPolygonSlab(g, cx, by + 1, by + 2, cz, 18.2, 0, brassBright, 'brass', { sides: 6 });
    // Tuning bolt studs protruding solidly via radial brass shafts from all 6 hex faces
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const sx0 = cx + Math.cos(ang) * 14.0;
      const sz0 = cz + Math.sin(ang) * 14.0;
      const sx1 = cx + Math.cos(ang) * 19.0;
      const sz1 = cz + Math.sin(ang) * 19.0;
      sweepTube6(g, [[sx0, by + 1.5, sz0], [sx1, by + 1.5, sz1]], 1.35, 1.55, brassBright, 'brass');
    }
  }

  // 3. Curved Acoustic Shoulder Haunches flaring smoothly into Twin Hexagonal Prongs!
  for (let s of [-1, 1]) {
    for (let y = 48; y <= 76; y += 1) {
      const t = (y - 48) / 28;
      // Graceful tuning-fork curve swinging outward from stem to x = cx ± 20
      const ease = Math.sin(t * Math.PI * 0.5);
      const px = cx + s * lerp(6, 20, ease);
      const r = lerp(11.5, 8.2, t * 0.35);
      fillPolygonSlab(g, px, y, y, cz, r, 0, basalt, 'stone', { sides: 6 });
    }
  }
  // Open sculpted acoustic saddle recess directly beneath the suspended resonance crystal
  fillPolygonSlab(g, cx, 55, 62, cz, 11.5, 0, brassDark, 'brass', { sides: 6 });
  fillPolygonSlab(g, cx, 62, 65, cz, 9.0, 0, brassBright, 'brass', { sides: 6 });

  // 4. Twin Tall Parallel Hexagonal Basalt Resonance Prongs (y = 74..148)
  for (const s of [-1, 1]) {
    const px = cx + s * 20;
    for (let y = 74; y <= 148; y += 1) {
      const t = (y - 74) / 74;
      const r = y <= 136 ? lerp(8.4, 7.6, t) : lerp(7.6, 2.2, (y - 136) / 12);
      fillPolygonSlab(g, px, y, y, cz, r, 0, y > 134 ? basaltDark : basalt, 'stone', { sides: 6 });
      // Sleek inner acoustic reflector plate lined in antique brass facing the central crystal!
      if (y >= 78 && y <= 134) {
        const innerX = px - s * Math.round(r - 1.2);
        for (let dz = -3; dz <= 3; dz += 1) {
          putVox(g, innerX, y, cz + dz, brass, 'brass');
        }
      }
    }

    // 3 Riveted Brass Harmonic Clamping Bands per prong with protruding radial tuning screws!
    for (const cy of [82, 108, 130]) {
      fillPolygonSlab(g, px, cy, cy + 3, cz, 9.8, 0, brass, 'brass', { sides: 6 });
      fillPolygonSlab(g, px, cy + 1, cy + 2, cz, 10.4, 0, brassBright, 'brass', { sides: 6 });
      // Projecting outer acoustic tuning screws
      triBox(g, px + s * 9, cy + 1, cz - 1, px + s * 13, cy + 2, cz + 1, brassBright, 'brass');
      g.ellipsoid(px + s * 13, cy + 1.5, cz, 1.5, 2.2, 1.5, brassDark, 'brass');
    }

    // Luminous 2x2-aligned Violet-Indigo Crystal Veins climbing FRONT (+Z), REAR (-Z) & OUTER side!
    const prongRuneX = Math.floor(px / 2) * 2;
    for (let y = 76; y <= 128; y += 2) {
      // Rhythmic lightning-harmonic step pattern
      const wiggle = ((Math.floor(y / 12) % 2) === 0 ? 0 : s * 2);
      const rx = prongRuneX + wiggle;
      putEven2x2(g, rx, y, cz + 6, violetRune, 'emissive_rune', 'z', 2);
      putEven2x2(g, rx, y, cz - 8, violetRune, 'emissive_rune', 'z', 2);
      // Outer side harmonic vein seated flush into the basalt prong flank
      if (y % 6 < 4) {
        const outerX = s < 0 ? px - 8 : px + 6;
        putEven2x2(g, outerX, y, cz - 1, violetRune, 'emissive_rune', 'x', 3);
      }
    }
    // Lower glowing shoulder fork veins tying back to the stem base
    for (let step = 0; step < 6; step += 1) {
      const vx = Math.floor((cx + s * (4 + step * 2.6)) / 2) * 2;
      const vy = 52 + step * 4;
      putEven2x2(g, vx, vy, cz + 8, violetRune, 'emissive_rune', 'z', 3);
      putEven2x2(g, vx, vy, cz - 10, violetRune, 'emissive_rune', 'z', 3);
    }
    // Prong tip amethyst crystal finial crown
    stampCrystalBipyramid(g, px, 146, cz, 2.6, 5.2, 2.8, 2.6, violetRune, 'emissive_rune', { octagonal: true });
  }

  // Stem center harmonic rune spire (Front +Z & Rear -Z, even 2x2)
  for (let y = 26; y <= 50; y += 2) {
    putEven2x2(g, cx - 1, y, cz + 12, violetRune, 'emissive_rune', 'z', 3);
    putEven2x2(g, cx - 1, y, cz - 14, violetRune, 'emissive_rune', 'z', 3);
  }

  // 5. Suspended Luminous Violet-Indigo Resonance Core (100% anchored via brass harmonic bridges!)
  // Central base brass cradle spire anchoring crystal bottom straight to saddle
  triBox(g, cx - 3, 64, cz - 3, cx + 3, 76, cz + 3, brass, 'brass');
  // 3 Horizontal brass harmonic tuning bridge rods connecting BOTH prongs directly to the core!
  for (const ry of [83, 109, 131]) {
    triBox(g, cx - 19, ry, cz - 2, cx + 19, ry + 2, cz + 2, brassBright, 'brass');
    // Outer ring framing the glowing prism at each harmonic node
    fillPolygonSlab(g, cx, ry, ry + 2, cz, 9.0, 5.2, brass, 'brass', { sides: 6 });
  }
  // Towering inner glowing violet-indigo core prism spanning y = 72..140
  stampCrystalBipyramid(g, cx, 106, cz, 5.5, 34, 34, 5.5, indigoCore, 'emissive_rune', { octagonal: true });
  // Translucent faceted amethyst glass shrouds cradling the upper & lower core flares
  for (const cyGlass of [92, 120]) {
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const gx = cx + Math.cos(ang) * 7.2;
      const gz = cz + Math.sin(ang) * 7.2;
      sweepTube6(g, [
        [gx, cyGlass - 8, gz],
        [gx + Math.cos(ang) * 1.2, cyGlass, gz + Math.sin(ang) * 1.2],
        [gx, cyGlass + 8, gz],
      ], 1.4, 1.1, amethystGlass, 'glass');
    }
  }
  // Guarantee 6-connected tie from glass shrouds back into the brass harmonic rings
  for (const ry of [83, 109, 131]) {
    for (let i = 0; i < 6; i += 1) {
      const ang = (i / 6) * Math.PI * 2 + Math.PI / 6;
      const gx = cx + Math.cos(ang) * 7.5;
      const gz = cz + Math.sin(ang) * 7.5;
      g.ellipsoid(gx, ry + 1, gz, 1.6, 1.6, 1.6, brassBright, 'brass');
    }
  }

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeMegalith(entryId, g, ctx, {
    biomeKey: 'deepwell_underdark_cavern',
    primarySubBiome: 'underdark_mycelium_cavern',
    polityId: 'underdark_drow_enclave',
    emissiveHex: '#a864f0',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
