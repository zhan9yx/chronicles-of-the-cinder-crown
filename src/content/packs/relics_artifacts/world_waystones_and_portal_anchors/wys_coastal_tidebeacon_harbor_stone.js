/**
 * @file wys_coastal_tidebeacon_harbor_stone.js
 * Waystone 2: Coastal Saltmarsh Harbor barnacle-crusted granite mooring plinth
 * crowned by a bronze ship-wheel compass ring cradling a glowing seafoam-cyan
 * maritime waystone crystal.
 *
 * Grid: 96 x 112 x 96 @ 0.0625 m = 6.00 m x 7.00 m x 6.00 m
 * Materials (4 = biome_wonder maxDrawCalls): stone, ashlar, brass, emissive_rune
 * Biome: coastal_saltmarsh_harbor | Polity: kingdom_greyharbor_south
 */

import {
  VOXEL_SIZE_METERS,
  carveOuterFaceRuneBand,
  fillPolygonSlab,
  hash2,
  hash3,
  inspectAndFinalizeWaystone,
  lerp,
  makeEmissiveCrystalPainter,
  makeStoneTriPainter,
  makeStrataRockPainter,
  makeWaystoneGrid,
  putEven2x2,
  putVox,
  reinforceGroundFoot,
  sampleTiltedRingPoint,
  stampCompassRoseInlay,
  stampCrystalBipyramid,
  sweepTube6,
  triBox,
} from './helpers.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'wys_coastal_tidebeacon_harbor_stone';
export const MATERIAL_KEYS = Object.freeze(['stone', 'ashlar', 'brass', 'emissive_rune']);
export { VOXEL_SIZE_METERS };

const TIDE_SIGIL = [
  '.#.',
  '###',
  '.#.',
  '###',
  '#.#',
  '###',
  '.#.',
  '#.#',
  '###',
  '.#.',
];

export function buildVisual(ctx = {}) {
  const g = makeWaystoneGrid(96, 112, 96, MATERIAL_KEYS, VOXEL_SIZE_METERS);
  const cx = 47.5;
  const cz = 47.5;

  // Palettes (cool weathered sea-granite, pale salt-bleached ashlar & barnacles, aged verdigris-bronze/brass, seafoam-cyan)
  const coastalGranite = makeStrataRockPainter(
    [0x424d54, 0x525e66, 0x627078, 0x73828a, 0x849298],
    { bandH: 4, cellW: 5, seed: 53, dampTopY: 14, dampFactor: 0.72, peakY: 68, peakLift: 1.07, crackChance: 0.1 }
  );
  const harborAshlar = makeStoneTriPainter('ashlar', 0x8b969c, {
    courseH: 5,
    blockW: 8,
    blockD: 8,
    variance: 0.08,
    dampTopY: 18,
    dampFactor: 0.78,
  });
  const barnacleStone = (x, y, z) => {
    const h = hash3(x, y, z, 191);
    if (h > 0.65) return 0xd2cfc2;
    if (h > 0.3) return 0xb8b4a4;
    return 0x989c94;
  };
  const brass = paint('metal', 0xc29848, { variance: 0.07 });
  const verdigrisBronze = paint('metal', 0x5d7e72, { variance: 0.08 });
  const darkBronze = paint('metal', 0x7e6234, { variance: 0.08 });
  const brassBright = paint('metal', 0xdcbc64, { variance: 0.05 });
  const seafoamCore = makeEmissiveCrystalPainter(0xd8f0ec, 0x40e8d4, 0x189894, 421);
  const seafoamGlyph = makeEmissiveCrystalPainter(0xc4f0ea, 0x36d4c4, 0x148284, 439);

  // 1. Barnacle-Crusted Coastal Granite Mooring Plinth (y = 0..20)
  // Radius 40.8 (rotRad=PI/8) -> exact even-min (10) / odd-max (85) footprint (0.000% LOD drift).
  fillPolygonSlab(g, cx, 0, 5, cz, 40.8, 0, coastalGranite, 'stone', { sides: 8, rotRad: Math.PI / 8 });
  fillPolygonSlab(g, cx, 5, 11, cz, 33.5, 0, harborAshlar, 'ashlar', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 11, 18, cz, 25.5, 0, coastalGranite, 'stone', { sides: 8, rotRad: Math.PI / 8, bevelTop: true });
  fillPolygonSlab(g, cx, 18, 20, cz, 22.5, 0, verdigrisBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });

  // Barnacle crusts & lime tide-line nodules organically clustered around plinth base (zero static water!)
  for (let i = 0; i < 40; i += 1) {
    const ang = (i / 40) * Math.PI * 2;
    const dist = 32.0 + (i % 2) * 2.2;
    const bx = cx + Math.cos(ang) * dist;
    const bz = cz + Math.sin(ang) * dist;
    if (hash2(i, 5, 71) > 0.35) {
      const by = 4.2 + (i % 2) * 2.4;
      const br = 1.5 + hash2(i, 9, 43) * 0.85;
      g.ellipsoid(bx, by, bz, br, 1.5, br, barnacleStone, 'stone');
    }
  }
  for (let i = 0; i < 16; i += 1) {
    const ang = (i / 16) * Math.PI * 2 + 0.19;
    const bx = cx + Math.cos(ang) * 24.5;
    const bz = cz + Math.sin(ang) * 24.5;
    g.ellipsoid(bx, 11.8, bz, 1.7, 1.3, 1.7, barnacleStone, 'stone');
  }

  // 4 Heavy Harbor Mooring Bollards on cardinals + Verdigris-Bronze Tide Compass Ring
  const cardDirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (const [dx, dz] of cardDirs) {
    const bx = cx + dx * 32.5;
    const bz = cz + dz * 32.5;
    fillPolygonSlab(g, bx, 0, 14, bz, 3.8, 0, coastalGranite, 'stone', { sides: 0 });
    fillPolygonSlab(g, bx, 13, 15, bz, 4.4, 0, darkBronze, 'brass', { sides: 0 });
    fillPolygonSlab(g, bx, 15, 18, bz, 3.2, 0, brass, 'brass', { sides: 0 });
    putEven2x2(g, bx, 17, bz, seafoamCore, 'emissive_rune', 'y', 2);
  }
  // Diagonal bronze rope cleats seated on tier 2
  const diagDirs = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ];
  for (const [dx, dz] of diagDirs) {
    const rx = cx + dx * 19.5;
    const rz = cz + dz * 19.5;
    triBox(g, rx - 1.5, 11, rz - 1.5, rx + 1.5, 16, rz + 1.5, darkBronze, 'brass');
    triBox(g, rx - 2.5, 15, rz - 1.5, rx + 2.5, 16.5, rz + 1.5, brass, 'brass');
  }

  // Seafoam-cyan maritime compass ring inlaid into deck y = 11
  stampCompassRoseInlay(g, cx, 11, cz, {
    outerR: 29.0,
    innerR: 20.5,
    rayStart: 16.0,
    rayEnd: 30.0,
    metalCol: verdigrisBronze,
    metalBrightCol: brass,
    metalMat: 'brass',
    runeCol: seafoamGlyph,
    includeDiagonals: true,
    ringGlow: true,
    tickDepth: 2,
  });

  // 2. Battered Lighthouse-Style Granite & Harbor Ashlar Pier Shaft (y = 20..54)
  for (let y = 20; y <= 54; y += 1) {
    const t = (y - 20) / 34;
    const half = lerp(12.2, 8.8, t);
    const bevel = lerp(3.4, 2.2, t);
    for (let z = 34; z <= 61; z += 1) {
      for (let x = 34; x <= 61; x += 1) {
        const dx = Math.abs(x - cx);
        const dz = Math.abs(z - cz);
        if (dx > half || dz > half) continue;
        if (dx + dz > half * 2 - bevel) continue;
        // Quoined coastal-granite corner blocks alternating every 4 rows
        const isCorner = dx > half - 2.8 && dz > half - 2.8;
        const quoinRow = Math.floor(y / 4) % 2 === 0;
        const useQuoin = isCorner && (quoinRow || dx > half - 1.8);
        const mat = useQuoin ? 'stone' : 'ashlar';
        const col = useQuoin
          ? coastalGranite(x, y, z)
          : (dz >= dx ? harborAshlar.xy(x, y, z) : harborAshlar.zy(x, y, z));
        putVox(g, x, y, z, col, mat);
      }
    }
  }
  // Barnacle patches clinging to lower leeward shaft base
  g.ellipsoid(cx - 10.5, 24, cz + 7.5, 2.4, 3.0, 2.4, barnacleStone, 'stone');
  g.ellipsoid(cx + 10.5, 23, cz - 7.5, 2.2, 2.4, 2.2, barnacleStone, 'stone');

  // Heavy riveted verdigris-bronze shaft straps
  for (const by of [30, 44, 52]) {
    const t = (by - 20) / 34;
    const r = lerp(13.2, 9.8, t) + 1.1;
    fillPolygonSlab(g, cx, by, by + 2, cz, r, 0, verdigrisBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
    fillPolygonSlab(g, cx, by + 1, by + 1, cz, r + 0.8, 0, brass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  }

  // Dynamic per-row outer face seafoam-cyan tide glyphs carved flush on ALL 4 faces
  carveOuterFaceRuneBand(g, TIDE_SIGIL, {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 22,
    faces: ['+z', '-z', '+x', '-x'],
    color: seafoamGlyph,
    depth: 2,
    scanHalf: 15,
    onlyReplaceMats: ['ashlar', 'stone'],
  });
  carveOuterFaceRuneBand(g, [
    '###',
    '.#.',
    '###',
  ], {
    cx: Math.round(cx),
    cz: Math.round(cz),
    y0: 46,
    faces: ['+z', '-z', '+x', '-x'],
    color: seafoamCore,
    depth: 2,
    scanHalf: 14,
    onlyReplaceMats: ['ashlar', 'stone'],
  });

  // 3. Crowned Bronze Ship-Wheel Compass Ring & Maritime Waystone Crystal (y = 54..99)
  const wheelCY = 73.5;
  const wheelR = 16.5;

  // Heavy bronze cradle yoke bolting the ship wheel solidly atop the pier shaft
  fillPolygonSlab(g, cx, 54, 57, cz, 11.2, 0, darkBronze, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  for (const s of [-1, 1]) {
    sweepTube6(g, [
      [cx + s * 8.0, 56, cz],
      [cx + s * 15.0, 62, cz],
      [cx + s * 18.0, wheelCY, cz],
    ], 1.8, 1.5, darkBronze, 'brass');
    // Subtle secondary aft/fore cradle ribs keeping the glowing crystal open from all angles
    sweepTube6(g, [
      [cx, 56, cz + s * 8.0],
      [cx, 62, cz + s * 11.5],
      [cx, wheelCY - 12.0, cz + s * 7.5],
    ], 1.45, 1.25, verdigrisBronze, 'brass');
  }

  // Primary vertical iconic Bronze Ship-Wheel Ring facing Front (+Z) & Rear (-Z)!
  for (let i = 0; i < 112; i += 1) {
    const ang = (i / 112) * Math.PI * 2;
    const [wx, wy, wz] = sampleTiltedRingPoint(cx, wheelCY, cz, wheelR, ang, Math.PI * 0.5, 0, 0);
    const col = i % 14 < 3 ? brassBright : (i % 7 === 0 ? verdigrisBronze : brass);
    g.ellipsoid(wx, wy, wz, 2.0, 2.0, 2.4, col, 'brass');
  }
  // Inner concentric brass bezel ring inside the ship wheel
  for (let i = 0; i < 84; i += 1) {
    const ang = (i / 84) * Math.PI * 2;
    const [wx, wy, wz] = sampleTiltedRingPoint(cx, wheelCY, cz, wheelR - 3.6, ang, Math.PI * 0.5, 0, 0);
    g.ellipsoid(wx, wy, wz, 1.25, 1.25, 1.6, darkBronze, 'brass');
  }

  // Horizontal bronze compass horizon ring intersecting the wheel at equator for strong 3D depth!
  for (let i = 0; i < 96; i += 1) {
    const ang = (i / 96) * Math.PI * 2;
    const [wx, wy, wz] = sampleTiltedRingPoint(cx, wheelCY, cz, wheelR - 0.5, ang, 0, 0, 0);
    g.ellipsoid(wx, wy, wz, 1.6, 1.4, 1.6, i % 12 < 2 ? brassBright : verdigrisBronze, 'brass');
  }

  // 8 Ship-Wheel Spokes & Protruding Turned-Bronze Helm Handles (stout 6-connected at LOD0 & LOD1!)
  for (let k = 0; k < 8; k += 1) {
    const ang = (k / 8) * Math.PI * 2;
    const cosA = Math.cos(ang);
    const sinA = Math.sin(ang);
    // Solid spoke spanning from inner bezel / crystal hub straight through outer rim into turned handle
    const handleTipR = wheelR + (k % 2 === 0 ? 6.2 : 5.0);
    sweepTube6(g, [
      [cx + cosA * 4.5, wheelCY + sinA * 4.5, cz],
      [cx + cosA * handleTipR, wheelCY + sinA * handleTipR, cz],
    ], 1.65, 1.65, k % 2 === 0 ? brassBright : brass, 'brass', { stepsMul: 2.4, minR: 1.5 });
    // Rounded helm knob grip at tip (anchored solidly onto handle shaft)
    g.ellipsoid(
      cx + cosA * handleTipR,
      wheelCY + sinA * handleTipR,
      cz,
      2.0, 2.0, 2.0,
      k % 2 === 0 ? brassBright : darkBronze,
      'brass'
    );
    // Small glowing seafoam compass pip at each cardinal wheel rim intersection
    if (k % 2 === 0 && k !== 6) {
      putEven2x2(g, cx + cosA * wheelR, wheelCY + sinA * wheelR, cz - 0.5, seafoamCore, 'emissive_rune', 'z', 2);
    }
  }

  // Glowing maritime crystal core sockets top & bottom
  triBox(g, cx - 3, 56, cz - 3, cx + 3, 62, cz + 3, darkBronze, 'brass');
  triBox(g, cx - 3, 85, cz - 3, cx + 3, 91, cz + 3, verdigrisBronze, 'brass');

  // Seafoam-cyan maritime lighthouse waystone crystal (faceted octagonal bipyramid!)
  stampCrystalBipyramid(g, cx, wheelCY, cz, 6.4, 12.6, 12.6, 6.4, seafoamCore, 'emissive_rune', { octagonal: true });

  // Equatorial glowing tide beads on N/S horizon ring (+Z/-Z)
  for (const s of [-1, 1]) {
    putEven2x2(g, cx, wheelCY - 0.5, cz + s * (wheelR - 0.5), seafoamCore, 'emissive_rune', 'z', 2);
  }

  // Crowned Harbor Compass Finial Cap (exact odd maxY = 99 with solid 2-vox top!)
  fillPolygonSlab(g, cx, 90, 93, cz, 4.2, 0, brass, 'brass', { sides: 8, rotRad: Math.PI / 8 });
  triBox(g, cx - 1, 93, cz - 1, cx + 1, 96, cz + 1, brassBright, 'brass');
  triBox(g, cx - 0.5, 96, cz - 0.5, cx + 0.5, 99, cz + 0.5, brassBright, 'brass');
  // Small glowing beacon diamond at cap collar
  putEven2x2(g, cx, 91, cz, seafoamCore, 'emissive_rune', 'y', 2);

  reinforceGroundFoot(g, 'stone');

  return inspectAndFinalizeWaystone(entryId, g, ctx, {
    biomeKey: 'coastal_saltmarsh_harbor',
    polityId: 'kingdom_greyharbor_south',
    emissiveHex: '#40e8d4',
  });
}

export function build(idOrCtx = entryId, ctx = {}) {
  if (idOrCtx !== null && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) {
    return buildVisual(idOrCtx);
  }
  return buildVisual(ctx);
}

export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
