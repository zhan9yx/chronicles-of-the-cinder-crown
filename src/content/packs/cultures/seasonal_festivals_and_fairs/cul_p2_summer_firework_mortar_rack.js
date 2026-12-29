/**
 * @file src/content/packs/cultures/seasonal_festivals_and_fairs/cul_p2_summer_firework_mortar_rack.js
 * Session 4 Phase 2 Wave P2C15 (seat neon04):
 * Heavy charred-oak and iron-bound summer festival firework mortar rack with a wide
 * braced ground base, six fan-arrayed iron-hooped thick-walled bamboo and cast-iron
 * mortar tubes, unlit colored-paper aerial shells, bundled unlit fuse cords draped
 * neatly on the front hook bar, and burlap ballast sandbags anchoring the base skids.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c8_fest_summer_firework_mortar_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '夏日烟花迫击炮架',
  category: 'furnishing',
  subCategory: 'festival_mortar_rack',
  voxelSizeMeters: 0.012,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'firework_mortar_rack',
  storageProfile: Object.freeze({ kind: 'mortar_rack', slots: 6 }),
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_mortar_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.78 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.56, z: 0.24 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.86 }) }),
    }),
  ]),
});

const _rawHostSpec = hostSpec(
  Object.freeze({
    id: 'mortar_tube_bank',
    kind: 'storage',
    socket: 'sock_mortar_rack_front',
    at: Object.freeze([0, 0.56, 0]),
    slots: 6,
    accepts: Object.freeze(['firework_shell', 'small_prop']),
  }),
  displayPort('mortar_rack_display', 'sock_mortar_rack_front', [0, 0.78, 0], [0.84, 0.32, 0.24], ['firework_shell', 'small_prop'], 'display')
);

export const atomicSpec = Object.freeze({
  version: _rawHostSpec.version,
  ports: Object.freeze(_rawHostSpec.ports.map((p) => Object.freeze({ ...p }))),
});

const VS = 0.012;

function stampGroundedOakFrame(g, pal, isLod1) {
  // Strictly flat grounded heavy charred-oak base skids at gy = 0..5
  g.box(4, 0, 4, 83, 5, 9, pal.charOakDark, 'timber');   // rear skid
  g.box(4, 0, 36, 83, 5, 41, pal.charOakDark, 'timber'); // front skid
  // Cross tie-beams connecting front & rear skids at gy = 0..4
  g.box(6, 0, 8, 12, 4, 37, pal.charOakMid, 'timber');
  g.box(75, 0, 8, 81, 4, 37, pal.charOakMid, 'timber');
  g.box(41, 0, 8, 46, 4, 37, pal.charOakMid, 'timber');

  // Heavy central mortar floor bed (y = 4..9, x = 14..73, z = 14..31)
  g.box(14, 4, 14, 73, 9, 31, pal.charOakMid, 'timber');
  g.box(14, 9, 14, 73, 9, 31, pal.charOakLight, 'timber');

  // Four sturdy upright corner posts of the mortar crib (y = 4..44)
  for (const [px0, px1] of [[13, 17], [70, 74]]) {
    for (const [pz0, pz1] of [[13, 17], [28, 32]]) {
      g.box(px0, 4, pz0, px1, 44, pz1, pal.charOakDark, 'timber');
    }
  }

  // Front & rear heavy horizontal clamping rails (lower y=18..23, upper y=36..42)
  g.box(13, 18, 13, 74, 23, 16, pal.charOakMid, 'timber');
  g.box(13, 18, 29, 74, 23, 32, pal.charOakMid, 'timber');
  g.box(13, 36, 13, 74, 42, 16, pal.charOakMid, 'timber');
  g.box(13, 36, 29, 74, 42, 32, pal.charOakMid, 'timber');

  // Side end-rails joining front & rear posts
  for (const [sx0, sx1] of [[13, 16], [71, 74]]) {
    g.box(sx0, 18, 16, sx1, 23, 29, pal.charOakDark, 'timber');
    g.box(sx0, 36, 16, sx1, 42, 29, pal.charOakDark, 'timber');
  }

  // Four wide diagonal anti-recoil outrigger braces anchored to the grounded skids
  const braces = [
    [[15, 36, 14], [15, 20, 9], [15, 5, 6]],
    [[72, 36, 14], [72, 20, 9], [72, 5, 6]],
    [[15, 36, 31], [15, 20, 36], [15, 5, 39]],
    [[72, 36, 31], [72, 20, 36], [72, 5, 39]],
  ];
  for (const pts of braces) {
    strand(g, pts, pal.charOakMid, 1.8, 'timber');
  }

  // Forged iron corner brackets & reinforcing iron straps across front/rear rails
  for (const [ix0, ix1] of [[12, 18], [69, 75]]) {
    for (const [iy0, iy1] of [[18, 23], [36, 42]]) {
      g.box(ix0, iy0, 12, ix1, iy1, 13, pal.ironMid, 'iron');
      g.box(ix0, iy0, 32, ix1, iy1, 33, pal.ironMid, 'iron');
      g.box(ix0 === 12 ? 12 : 75, iy0, 12, ix0 === 12 ? 12 : 75, iy1, 33, pal.ironDark, 'iron');
    }
  }

  // Skid end iron shoes
  for (const [sx0, sx1] of [[4, 7], [80, 83]]) {
    g.box(sx0, 1, 4, sx1, 5, 9, pal.ironDark, 'iron');
    g.box(sx0, 1, 36, sx1, 5, 41, pal.ironDark, 'iron');
  }

  // LOD0 only: forged iron rivet heads along brackets and front rail
  if (!isLod1) {
    for (const rx of [14, 16, 30, 44, 58, 71, 73]) {
      for (const ry of [20, 39]) {
        g.set(rx, ry, 33, pal.ironBright(rx, ry, 33), 'iron');
        g.set(rx, ry, 12, pal.ironBright(rx, ry, 12), 'iron');
      }
    }
  }
}

function stampMortarTubeAndShell(g, baseX, cz, tiltDeg, length, shellColor, useIronTube, pal, isLod1) {
  const rad = (tiltDeg * Math.PI) / 180;
  const sinA = Math.sin(rad);
  const cosA = Math.cos(rad);
  const outerR = 3.5;
  const innerR = 2.2;
  const baseY = 10;

  // Sweep tilted thick-walled bamboo or cast-iron mortar tube from baseY to baseY + length
  const steps = Math.ceil(length * 1.35);
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const dist = t * length;
    const cx = baseX + sinA * dist;
    const cy = baseY + cosA * dist;

    // Twin forged-iron reinforcing hoops around the barrel at 32% and 78% height
    const isHoop = (t > 0.28 && t < 0.36) || (t > 0.74 && t < 0.82) || t > 0.94;
    const curR = isHoop ? outerR + 0.35 : outerR;

    const x0 = Math.floor(cx - curR - 1);
    const x1 = Math.ceil(cx + curR + 1);
    const y0 = Math.floor(cy - 1);
    const y1 = Math.ceil(cy + 1);
    const z0 = Math.floor(cz - curR - 1);
    const z1 = Math.ceil(cz + curR + 1);

    for (let y = y0; y <= y1; y += 1) {
      if (y < 9 || y >= 72) continue;
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          if (x < 2 || x > 85 || z < 11 || z > 34) continue;
          // Project point onto tube perpendicular plane
          const dx = x - cx;
          const dy = y - cy;
          const dz = z - cz;
          const along = dx * sinA + dy * cosA;
          if (Math.abs(along) > 0.85) continue;
          const perpX = dx - along * sinA;
          const perpY = dy - along * cosA;
          const radial = Math.hypot(perpX, perpY, dz);
          if (radial > curR) continue;

          // Keep mouth cavity hollow only at top 12% of tube, solid-filled lower barrel
          if (t > 0.88 && radial < innerR) {
            g.clear(x, y, z);
            continue;
          }

          let col;
          let mat;
          if (isHoop) {
            col = t > 0.94 ? pal.ironBright : pal.ironDark;
            mat = 'iron';
          } else if (useIronTube) {
            col = pal.castIron;
            mat = 'iron';
          } else {
            // Aged thick-walled festival bamboo barrel with subtle node rings
            const isNode = !isLod1 && (Math.abs(t - 0.52) < 0.03);
            col = isNode ? pal.bambooNode : pal.bambooAged;
            mat = 'timber';
          }
          g.set(x, y, z, col(x & ~1, y & ~1, z & ~1), mat);
        }
      }
    }
  }

  // Unlit colored-paper spherical firework shell seated inside the tube muzzle
  const shellDist = length - 2.5;
  const sx = baseX + sinA * shellDist;
  const sy = baseY + cosA * shellDist;
  g.ellipsoid(sx, sy, cz, 2.35, 2.35, 2.35, shellColor, 'plaster');
  // Decorative paper band wrapped around the unlit shell
  if (!isLod1) {
    g.ellipsoid(sx, sy + 0.5, cz, 2.45, 0.55, 2.45, pal.paperCream, 'plaster');
  }

  // Unlit paper-twisted fuse cord draping cleanly down from shell to the front fuse bar
  const mouthX = baseX + sinA * (length + 0.6);
  const mouthY = baseY + cosA * (length + 0.6);
  strand(
    g,
    [
      [sx, sy + 2.0, cz],
      [mouthX, mouthY + 1.2, cz + 2.2],
      [mouthX * 0.6 + baseX * 0.4, 41, 33],
      [baseX, 34, 33],
    ],
    pal.fuseCord,
    1,
    'fabric'
  );
}

function stampBallastSandbags(g, pal, isLod1) {
  // Four plump burlap ballast sandbags anchoring the front & rear grounded oak skids
  const bags = [
    { x: 24, z: 6.5, y: 6.5 },
    { x: 63, z: 6.5, y: 6.5 },
    { x: 24, z: 38.5, y: 6.5 },
    { x: 63, z: 38.5, y: 6.5 },
  ];

  for (const b of bags) {
    // Plump settled sandbag pillow resting cleanly on the skid (y = 5..10)
    g.ellipsoid(b.x, b.y, b.z, 6.2, 2.8, 3.2, pal.burlapMid, 'fabric');
    g.ellipsoid(b.x, b.y + 1.2, b.z, 4.8, 1.4, 2.2, pal.burlapLight, 'fabric');
    // Settled crease & tied hemp neck at one end
    g.ellipsoid(b.x + 5.8, b.y + 0.4, b.z, 1.5, 1.4, 1.6, pal.burlapDark, 'fabric');
    g.box(b.x + 4, b.y - 1, Math.round(b.z - 2), b.x + 5, b.y + 2, Math.round(b.z + 2), pal.hempRope, 'fabric');
    if (!isLod1) {
      // Subtle stitched burlap seam along top crest
      strand(
        g,
        [
          [b.x - 4, b.y + 2.6, b.z],
          [b.x + 3, b.y + 2.6, b.z],
        ],
        pal.burlapDark,
        1,
        'fabric'
      );
    }
  }
}

function stampFrontFuseBundleAndRackDetails(g, pal, isLod1) {
  // Front wooden fuse-gathering cleat & hanging unlit spare fuse coil (x = 38..49, y = 26..35, z = 33..35)
  g.box(38, 32, 32, 49, 34, 34, pal.charOakLight, 'timber');
  // Turned wooden fuse pegs via lathe
  lathe(g, 40, 34, [[31, 0.9], [34, 0.9]], pal.bambooAged, 'timber');
  lathe(g, 47, 34, [[31, 0.9], [34, 0.9]], pal.bambooAged, 'timber');

  // Coiled unlit main fuse bundle hanging neatly on the front pegs
  strand(
    g,
    [
      [40, 33, 34],
      [39, 28, 34],
      [41, 25, 34],
      [46, 25, 34],
      [48, 28, 34],
      [47, 33, 34],
    ],
    pal.fuseWax,
    0.75,
    'glaze'
  );

  // Festive crimson cloth banner placard tied to front lower rail (x = 31..56, y = 18..23, z = 33)
  g.box(31, 18, 33, 56, 23, 33, pal.bannerRed, 'fabric');
  g.box(33, 19, 33, 54, 22, 33, pal.paperCream, 'plaster');
  if (!isLod1) {
    // Festive painted indigo festival emblem strokes on the wooden/paper caution tag
    g.box(36, 20, 33, 40, 21, 33, pal.shellBlue, 'plaster');
    g.box(43, 20, 33, 45, 21, 33, pal.bannerRed, 'fabric');
    g.box(48, 20, 33, 52, 21, 33, pal.shellBlue, 'plaster');
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(88, 74, 46, VS);

  const pal = {
    charOakDark: paint('timber', 0x26211e),
    charOakMid: paint('timber', 0x3b312a),
    charOakLight: paint('timber', 0x524438),
    ironDark: paint('metal', 0x24282e),
    ironMid: paint('metal', 0x3f4650),
    ironBright: paint('metal', 0x6f7987),
    castIron: paint('metal', 0x31363e),
    bambooAged: paint('timber', 0x9c824c),
    bambooNode: paint('timber', 0x6e5932),
    burlapDark: paint('silk', 0x7d6544),
    burlapMid: paint('silk', 0xa68a5e),
    burlapLight: paint('silk', 0xc4aa7e),
    hempRope: paint('silk', 0xd6bd8d),
    fuseCord: paint('silk', 0xd9c79e),
    fuseWax: paint('glaze', 0x9e7d45),
    paperCream: paint('plaster', 0xf2e9d3),
    bannerRed: paint('silk', 0xc22723),
    shellRed: paint('plaster', 0xd6362c),
    shellBlue: paint('plaster', 0x2e64ad),
    shellGold: paint('plaster', 0xe8b22c),
    shellGreen: paint('plaster', 0x348f4c),
    shellPurple: paint('plaster', 0x8a429e),
  };

  // 1. Wide braced grounded charred-oak & iron-bound mortar crib frame (gy = 0)
  stampGroundedOakFrame(g, pal, isLod1);

  // 2. Six fan-arrayed iron-hooped thick-walled bamboo/cast-iron mortar tubes & unlit shells
  const tubes = [
    { x: 24, tilt: -21, len: 47, shell: pal.shellRed, iron: true },
    { x: 32, tilt: -13, len: 49, shell: pal.shellGold, iron: false },
    { x: 40, tilt: -4, len: 51, shell: pal.shellBlue, iron: false },
    { x: 47, tilt: 4, len: 51, shell: pal.shellGreen, iron: false },
    { x: 55, tilt: 13, len: 49, shell: pal.shellPurple, iron: false },
    { x: 63, tilt: 21, len: 47, shell: pal.shellRed, iron: true },
  ];
  for (const t of tubes) {
    stampMortarTubeAndShell(g, t.x, 22.5, t.tilt, t.len, t.shell, t.iron, pal, isLod1);
  }

  // 3. Four plump burlap ballast sandbags weighting down the grounded skids
  stampBallastSandbags(g, pal, isLod1);

  // 4. Front wooden fuse-gathering cleat, coiled unlit fuse bundle & festival placard
  stampFrontFuseBundleAndRackDetails(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
