/**
 * @file src/content/packs/buildings_civic/megacity_epic_new/w24_grand_harbor_seagate_lighthouse.js
 * Grand Harbor Sea-Gate Lighthouse (Wave-25D MegaFacadeCraftV2 section 10).
 *
 * Authentic harbor sea-gate lighthouse architecture:
 * - Battered rusticated ashlar breakwater plinth anchored at y = 0
 * - Deep vaulted twin sea-gate arches (16m deep barrel vaults, cutwater central pier, voussoirs & keystones)
 * - Flanking buttressed harbor bastion piers with crenellated parapets & verdigris-copper watch cupolas
 * - Tapered octagonal/cylindrical masonry lighthouse shaft with travertine stringcourses & vertical ribs
 * - Corbeled observation gallery with wrought-iron perimeter railing
 * - Arched glass lantern room with wrought-iron/brass mullions housing a glowing emissive_rune Fresnel beacon
 * - Sculpted verdigris-copper ribbed dome cupola with brass finial & spire
 *
 * Strictly zero `three` imports, zero top-level sync builds, strictly DRY, VS = 0.0625m.
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'mc_grand_harbor_seagate_lighthouse';
export const entryId = id;
export const category = 'buildings_civic';
export const name = 'Grand Harbor Sea-Gate Lighthouse';

const VS = 0.0625; // 16 voxels/m
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'slate',
  'timber',
  'copper',
  'iron',
  'brass',
  'glass',
  'emissive_rune',
]);

// Cohesive maritime stone + travertine + slate + verdigris copper + bronze palette (7+ hue buckets)
const PAL = Object.freeze({
  graniteDark: 0x3e4852,
  graniteMid: 0x54606c,
  graniteLight: 0x6b7783,
  travertineBase: 0xc5b89b,
  travertineWarm: 0xd6cab0,
  travertineShade: 0xa89b7e,
  mortarDark: 0x333b42,
  slateDark: 0x344350,
  slateMid: 0x455868,
  copperDark: 0x2f5e54,
  copperBase: 0x3f7a6e,
  copperLight: 0x549688,
  brassGold: 0xc49a40,
  bronzeDark: 0x8f6e2d,
  ironDark: 0x272d33,
  timberDark: 0x4d3624,
  glassTint: 0x8eb0c2,
  beaconGlow: 0xffb84d,
  lanternWarm: 0xff9e38,
});

export const bounds = Object.freeze({
  min: Object.freeze({ x: -15.875, y: 0.0, z: -8.0 }),
  max: Object.freeze({ x: 15.875, y: 30.75, z: 8.0 }),
});

export const plinth = Object.freeze({
  enabled: true,
  kind: 'battered_ashlar_breakwater',
  heightM: 1.5,
  marginM: 0.5,
  material: 'stone',
});

export const slopeBearing = Object.freeze({
  mode: 'breakwater_caisson',
  maxGradeDeg: 22,
  embedDepthM: 1.25,
  allowStepTerrace: false,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'seagate_arch_west',
      kind: 'archway',
      at: Object.freeze([-2.75, 0.0, 0.0]),
      clearanceM: Object.freeze([3.5, 8.5, 16.0]),
    }),
    Object.freeze({
      id: 'seagate_arch_east',
      kind: 'archway',
      at: Object.freeze([2.75, 0.0, 0.0]),
      clearanceM: Object.freeze([3.5, 8.5, 16.0]),
    }),
    Object.freeze({
      id: 'lighthouse_beacon_core',
      kind: 'light',
      at: Object.freeze([0.0, 24.75, 0.0]),
    }),
  ]),
});

export const megacitySpec = Object.freeze({
  role: 'harbor_seagate_lighthouse',
  tier: 'epic',
  voxelSizeMeters: VS,
  dryOnly: true,
  hasStaticWaterVoxels: false,
  hueBuckets: 8,
  envelopeM: Object.freeze({ w: 32.0, d: 16.0, h: 30.75 }),
});

const courseHex = (base, alt, step = 12) => (_x, y, _z) => ((Math.floor(y / step) & 1) === 0 ? base : alt);

function makePainters() {
  return {
    graniteDarkXY: courseHex(PAL.graniteDark, 0x353f48, 12),
    graniteMidXY: courseHex(PAL.graniteMid, 0x4b5762, 12),
    graniteMidZY: courseHex(PAL.graniteMid, 0x4b5762, 12),
    graniteLightXY: courseHex(PAL.graniteLight, 0x606c78, 12),
    graniteDarkXZ: PAL.graniteDark,
    travXY: courseHex(PAL.travertineBase, 0xbaad90, 10),
    travZY: courseHex(PAL.travertineBase, 0xbaad90, 10),
    travWarmXY: courseHex(PAL.travertineWarm, 0xcabfa4, 10),
    travShade: PAL.travertineShade,
    slateXZ: PAL.slateMid,
    slateDark: PAL.slateDark,
    copperXZ: PAL.copperBase,
    copperDark: PAL.copperDark,
    copperLight: PAL.copperLight,
    brass: PAL.brassGold,
    bronze: PAL.bronzeDark,
    iron: PAL.ironDark,
    timber: PAL.timberDark,
  };
}

/** Octagonal-circular distance metric blending Euclidean radius with smooth chamfering. */
function isInMasonryRing(dx, dz, rOuter, rInner = 0) {
  const r = Math.hypot(dx, dz);
  return r <= rOuter && r >= rInner;
}

/**
 * Center twin vaulted sea-gate bridge (12m x 14m x 16m = 192 x 224 x 256).
 * Spans x: -6..6, y: 0..14, z: -8..8.
 */
function buildSeaGateCenter(P, options) {
  const dimX = 192; // 12m
  const dimY = 224; // 14m
  const dimZ = 256; // 16m
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Solid masonry bridge body (battered base y=0..24, main pier y=25..192)
  g.box(0, 0, 0, 191, 192, 255, P.graniteMidXY, 'stone');
  // Battered breakwater lower skirt on front/back faces
  for (let y = 0; y < 24; y += 1) {
    const ext = Math.max(0, Math.floor((24 - y) / 4));
    if (ext > 0) {
      g.box(0, y, 0, 191, y, 6 + ext, P.graniteDarkXY, 'stone');
      g.box(0, y, 249 - ext, 191, y, 255, P.graniteDarkXY, 'stone');
    }
  }
  // Cutwater triangular nosings on central pier (x = 80..111) front and back
  for (let step = 0; step < 12; step += 1) {
    const hw = Math.max(2, 16 - step);
    g.box(96 - hw, 0, Math.max(0, 12 - step), 95 + hw, 120 - step * 3, 12, P.graniteDarkXY, 'stone');
    g.box(96 - hw, 0, 243, 95 + hw, 120 - step * 3, Math.min(255, 243 + step), P.graniteDarkXY, 'stone');
  }

  // Deep vaulted twin sea-gate arches piercing completely through Z (16m deep!)
  // Centers at x = 52 (west arch) and x = 140 (east arch), radius = 26, springY = 96
  for (const cx of [52, 140]) {
    const r = 26;
    const springY = 96;
    // Lower rectangular passage
    g.clearBox(cx - r, 0, 0, cx + r, springY, 255);
    // Semicircular barrel vault opening all the way through Z
    for (let dx = -r; dx <= r; dx += 1) {
      const ay = springY + Math.floor(Math.sqrt(Math.max(0, r * r - dx * dx)));
      g.clearBox(cx + dx, springY, 0, cx + dx, ay, 255);
    }
    // Raised radial voussoir arch rings on both front (z=251..255) & back (z=0..4) portals
    const rOut = r + 7;
    for (let dx = -rOut; dx <= rOut; dx += 1) {
      const yIn = springY + Math.ceil(Math.sqrt(Math.max(0, r * r - dx * dx)));
      const yOut = springY + Math.round(Math.sqrt(Math.max(0, rOut * rOut - dx * dx)));
      const isKey = Math.abs(dx) <= 4;
      const col = isKey ? P.travWarmXY : P.travXY;
      const topExtra = isKey ? 3 : 0;
      g.box(cx + dx, yIn, 0, cx + dx, Math.min(191, yOut + topExtra), 4, col, 'ashlar');
      g.box(cx + dx, yIn, 251, cx + dx, Math.min(191, yOut + topExtra), 255, col, 'ashlar');
    }
    // Recessed stone impost ledges inside arch springing line
    g.box(cx - r - 4, springY - 4, 0, cx - r - 1, springY, 255, P.travXY, 'ashlar');
    g.box(cx + r + 1, springY - 4, 0, cx + r + 4, springY, 255, P.travXY, 'ashlar');
  }

  // Travertine horizontal stringcourse & frieze band above arches
  g.box(0, 146, 0, 191, 152, 255, P.travXY, 'ashlar');
  g.box(0, 184, 0, 191, 192, 255, P.travWarmXY, 'ashlar');
  // Corbeled cornice overhang supporting the parapet deck
  g.box(0, 193, 0, 191, 198, 255, P.graniteLightXY, 'stone');
  // Slate bridge deck paving
  g.box(0, 199, 10, 191, 202, 245, P.slateXZ, 'slate');

  // Crenellated stone parapets along front (z=0..10) & back (z=245..255)
  g.box(0, 199, 0, 191, 212, 9, P.travXY, 'ashlar');
  g.box(0, 199, 246, 191, 212, 255, P.travXY, 'ashlar');
  for (let mx = 4; mx < 188; mx += 20) {
    g.box(mx, 213, 0, mx + 11, 221, 9, P.travWarmXY, 'ashlar');
    g.box(mx, 222, 0, mx + 11, 223, 9, P.slateDark, 'slate');
    g.box(mx, 213, 246, mx + 11, 221, 255, P.travWarmXY, 'ashlar');
    g.box(mx, 222, 246, mx + 11, 223, 255, P.slateDark, 'slate');
  }

  // Central solid stone foundation pad for lighthouse shaft (ensures zero gap at y=13.5m)
  g.box(38, 199, 70, 154, 223, 186, P.graniteMidXY, 'stone');

  // Hanging amber harbor portal lanterns on central pier front & back
  for (const lz of [1, 254]) {
    const dir = lz === 1 ? -1 : 1;
    const zBracket = lz === 1 ? 0 : 252;
    g.box(94, 156, zBracket, 97, 160, zBracket + 3, P.iron, 'iron');
    g.box(92, 144, lz + (dir < 0 ? 0 : -4), 99, 155, lz + (dir < 0 ? 4 : 0), PAL.lanternWarm, 'emissive_rune');
    g.box(91, 142, lz + (dir < 0 ? 0 : -5), 100, 144, lz + (dir < 0 ? 5 : 0), P.iron, 'iron');
    g.box(91, 155, lz + (dir < 0 ? 0 : -5), 100, 157, lz + (dir < 0 ? 5 : 0), P.iron, 'iron');
  }

  options.inspectGrid?.(g, 'seagate_center_lower');
  return buildCraftAssetHandle(`${entryId}_seagate_center`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Flanking buttressed harbor bastion pier (10m x 16m x 14m = 160 x 256 x 224).
 * Placed at x = -11m (west) and mirrored at x = +11m (east), overlapping 1m into center bridge.
 */
function buildBastionPier(P, options, tag) {
  const dimX = 160; // 10m
  const dimY = 256; // 16m
  const dimZ = 224; // 14m
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Main bastion masonry core
  g.box(16, 0, 16, 159, 198, 207, P.graniteMidXY, 'stone');
  // Battered granite breakwater plinth around outer faces (x=0..16, z=0..16, z=207..223)
  for (let y = 0; y < 32; y += 1) {
    const ext = Math.floor((32 - y) / 4);
    g.box(16 - ext, y, 16 - ext, 159, y, 207 + ext, P.graniteDarkXY, 'stone');
  }

  // Heavy stepped corner buttresses on outer west & front/back corners
  for (const [bx, bz] of [[8, 8], [8, 204]]) {
    g.box(bx, 0, bz, bx + 20, 164, bz + 12, P.graniteLightXY, 'stone');
    g.box(bx - 4, 0, bz - 4, bx + 24, 96, bz + 16, P.graniteDarkXY, 'stone');
    // Sloped stone caps on buttress offsets
    g.box(bx - 4, 97, bz - 4, bx + 24, 102, bz + 16, P.travWarmXY, 'ashlar');
    g.box(bx, 165, bz, bx + 20, 170, bz + 12, P.travWarmXY, 'ashlar');
  }

  // Horizontal travertine stringcourses & corner quoins
  for (const sy of [64, 128, 186]) {
    g.box(14, sy, 14, 159, sy + 6, 209, P.travXY, 'ashlar');
  }
  for (let y = 32; y < 186; y += 12) {
    g.box(13, y, 13, 24, y + 6, 24, P.travWarmXY, 'ashlar');
    g.box(13, y, 199, 24, y + 6, 210, P.travWarmXY, 'ashlar');
  }

  // Recessed arched windows with glass mullions & selective warm interior glow
  for (const [wy0, wy1] of [[78, 114], [142, 174]]) {
    // Front (+Z) & Back (-Z) windows
    for (const wz of [16, 200]) {
      g.clearBox(68, wy0, wz, 96, wy1, wz + 8);
      g.box(65, wy0 - 3, wz - 2, 99, wy0, wz + 10, P.travWarmXY, 'ashlar');
      g.box(65, wy1, wz - 2, 99, wy1 + 4, wz + 10, P.travWarmXY, 'ashlar');
      g.box(69, wy0, wz + 3, 95, wy1, wz + 5, PAL.glassTint, 'glass');
      if (wy0 === 142) {
        g.box(72, wy0 + 3, wz + 2, 92, wy1 - 3, wz + 3, PAL.lanternWarm, 'emissive_rune');
      }
      g.box(81, wy0, wz + 2, 83, wy1, wz + 6, P.iron, 'iron');
    }
    // Outer West (-X) face window
    g.clearBox(14, wy0, 96, 24, wy1, 128);
    g.box(12, wy0 - 3, 93, 22, wy0, 131, P.travWarmXY, 'ashlar');
    g.box(12, wy1, 93, 22, wy1 + 4, 131, P.travWarmXY, 'ashlar');
    g.box(17, wy0, 97, 19, wy1, 127, PAL.glassTint, 'glass');
    g.box(16, wy0, 111, 20, wy1, 113, P.iron, 'iron');
  }

  // Heavy outer timber sea-gate mooring door (low front face)
  g.clearBox(60, 0, 192, 96, 48, 210);
  g.box(58, 0, 203, 98, 50, 208, P.travXY, 'ashlar');
  g.box(62, 0, 198, 94, 46, 202, P.timber, 'timber');
  g.box(62, 16, 202, 94, 19, 204, P.iron, 'iron');
  g.box(62, 32, 202, 94, 35, 204, P.iron, 'iron');

  // Machicolated upper cornice & crenellated parapet (y=192..218)
  g.box(12, 192, 12, 159, 199, 211, P.travWarmXY, 'ashlar');
  g.box(16, 199, 16, 159, 202, 207, P.slateXZ, 'slate');
  for (let mx = 16; mx < 156; mx += 20) {
    g.box(mx, 200, 12, mx + 12, 214, 20, P.travXY, 'ashlar');
    g.box(mx, 215, 12, mx + 12, 217, 20, P.slateDark, 'slate');
    g.box(mx, 200, 203, mx + 12, 214, 211, P.travXY, 'ashlar');
    g.box(mx, 215, 203, mx + 12, 217, 211, P.slateDark, 'slate');
  }
  for (let mz = 24; mz < 200; mz += 20) {
    g.box(12, 200, mz, 20, 214, mz + 12, P.travZY, 'ashlar');
    g.box(12, 215, mz, 20, 217, mz + 12, P.slateDark, 'slate');
  }

  // Sculpted corner octagonal watch turret topped with verdigris copper dome (y=199..255)
  const tcx = 44;
  const tcz = 112;
  for (let y = 199; y <= 230; y += 1) {
    const r = (y < 206) ? 24 : 21;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (isInMasonryRing(dx, dz, r, y >= 210 && y <= 224 ? 15 : 0)) {
          const isTrim = (y === 199 || y === 205 || y === 229 || y === 230);
          g.set(tcx + dx, y, tcz + dz, isTrim ? P.travWarmXY : P.travXY, 'ashlar');
        }
      }
    }
  }
  // Watch turret warm lantern slit windows
  for (const [wx, wz] of [[tcx - 20, tcz], [tcx, tcz - 20], [tcx, tcz + 20]]) {
    g.box(wx - 2, 212, wz - 2, wx + 2, 222, wz + 2, PAL.lanternWarm, 'emissive_rune');
  }
  // Verdigris copper dome + brass finial
  for (let dy = 0; dy <= 20; dy += 1) {
    const t = dy / 20;
    const r = Math.max(1, Math.round(23 * Math.cos(t * Math.PI * 0.48)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const col = (Math.abs(dx) <= 1 || Math.abs(dz) <= 1) ? P.copperLight : P.copperXZ;
          g.set(tcx + dx, 231 + dy, tcz + dz, col, 'copper');
        }
      }
    }
  }
  g.box(tcx - 1, 251, tcz - 1, tcx + 1, 255, tcz + 1, P.brass, 'brass');

  options.inspectGrid?.(g, `bastion_${tag}`);
  return buildCraftAssetHandle(`${entryId}_bastion_${tag}`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Grand tapered cylindrical/octagonal lighthouse shaft + corbeled observation gallery
 * + arched glass lantern room + Fresnel beacon core (10m x 13m x 10m = 160 x 208 x 160).
 */
function buildLighthouseShaft(P, options) {
  const dimX = 160; // 10m
  const dimY = 208; // 13m
  const dimZ = 160; // 10m
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 80;
  const cz = 80;

  // Tapered solid octagonal-cylindrical masonry shaft (y = 0..148)
  // Solid interior & quantized 6-voxel taper steps eliminate invisible interior staircase verts!
  for (let y = 0; y <= 148; y += 1) {
    const ty = Math.floor(y / 8) * 8;
    const t = ty / 148;
    const flare = y < 22 ? Math.round((Math.floor((22 - y) / 6) * 6 / 22) * 10) : 0;
    const rOut = Math.round(50 - t * 14) + flare;

    const isStringcourse = (y === 22 || y === 23 || y === 62 || y === 63 || y === 104 || y === 105 || y >= 145);
    const isGraniteBand = (y < 22) || (Math.floor(y / 30) % 2 === 1);
    const mat = isStringcourse ? 'ashlar' : (isGraniteBand ? 'stone' : 'ashlar');
    const col = isStringcourse ? PAL.travertineWarm : (isGraniteBand ? PAL.graniteMid : PAL.travertineBase);

    for (let dz = -rOut; dz <= rOut; dz += 1) {
      for (let dx = -rOut; dx <= rOut; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        // Clean chamfered octagonal profile (reduces greedy-mesh staircase dramatically)
        if (ax <= rOut && az <= rOut && (ax + az) <= Math.round(rOut * 1.42)) {
          g.set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }

  // Spiral-staircase recessed arched windows with warm glow on shaft faces
  const winSpecs = [
    { y: 40, ang: 0 },
    { y: 58, ang: Math.PI * 0.5 },
    { y: 78, ang: Math.PI },
    { y: 98, ang: Math.PI * 1.5 },
    { y: 120, ang: Math.PI * 0.25 },
  ];
  for (const w of winSpecs) {
    const t = w.y / 148;
    const r = Math.round(50 - t * 14);
    const wx = Math.round(cx + Math.cos(w.ang) * (r - 2));
    const wz = Math.round(cz + Math.sin(w.ang) * (r - 2));
    g.clearBox(wx - 4, w.y, wz - 4, wx + 4, w.y + 14, wz + 4);
    g.box(wx - 3, w.y + 1, wz - 3, wx + 3, w.y + 13, wz + 3, PAL.glassTint, 'glass');
    g.box(wx - 2, w.y + 3, wz - 2, wx + 2, w.y + 11, wz + 2, PAL.lanternWarm, 'emissive_rune');
  }

  // Corbeled stone observation gallery (y = 149..162)
  for (let y = 149; y <= 159; y += 1) {
    const stepOut = Math.round(((y - 149) / 10) * 18);
    const r = 36 + stepOut;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= 22) {
          // Carved corbel brackets underneath
          const ang = Math.atan2(dz, dx);
          const isBracket = y < 156 && dist > 38 && Math.abs(Math.cos(ang * 8)) > 0.45;
          if (y >= 156 || dist <= 38 || isBracket) {
            g.set(cx + dx, y, cz + dz, y >= 157 ? P.slateXZ : P.travWarmXY, y >= 157 ? 'slate' : 'ashlar');
          }
        }
      }
    }
  }
  // Gallery floor cap
  for (let dz = -54; dz <= 54; dz += 1) {
    for (let dx = -54; dx <= 54; dx += 1) {
      if (Math.hypot(dx, dz) <= 54) {
        g.set(cx + dx, 159, cz + dz, P.slateXZ, 'slate');
      }
    }
  }

  // Wrought-iron perimeter railing around gallery deck (y = 160..172)
  for (let a = 0; a < 96; a += 1) {
    const ang = (a / 96) * Math.PI * 2;
    const rx = Math.round(cx + Math.cos(ang) * 51);
    const rz = Math.round(cz + Math.sin(ang) * 51);
    // Top and mid rails
    g.set(rx, 172, rz, P.iron, 'iron');
    g.set(rx, 166, rz, P.iron, 'iron');
    // Vertical balusters every 6 steps
    if (a % 6 === 0) {
      g.box(rx, 160, rz, rx, 173, rz, P.iron, 'iron');
    }
  }

  // Brass/iron lantern room base drum (y = 160..174)
  for (let y = 160; y <= 174; y += 1) {
    const r = (y === 160 || y === 174) ? 34 : 32;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(cx + dx, y, cz + dz, y % 7 === 0 ? P.brass : P.copperDark, y % 7 === 0 ? 'brass' : 'copper');
        }
      }
    }
  }

  // Glass lantern glazing + 8 brass/iron vertical mullions (y = 175..205)
  for (let y = 175; y <= 205; y += 1) {
    for (let a = 0; a < 96; a += 1) {
      const ang = (a / 96) * Math.PI * 2;
      const gx = Math.round(cx + Math.cos(ang) * 30);
      const gz = Math.round(cz + Math.sin(ang) * 30);
      const isMullion = (a % 12 === 0);
      if (isMullion) {
        g.box(gx - 1, y, gz - 1, gx + 1, y, gz + 1, P.iron, 'iron');
      } else {
        g.set(gx, y, gz, PAL.glassTint, 'glass');
      }
    }
  }

  // Glowing multi-tier Fresnel beacon core inside lantern room (y = 178..201)
  for (let y = 178; y <= 201; y += 1) {
    const dy = (y - 189.5) / 11.5;
    const r = Math.max(4, Math.round(16 * Math.sqrt(Math.max(0.05, 1 - dy * dy * 0.65))));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const dist = Math.hypot(dx, dz);
        if (dist <= r && dist >= r - 4) {
          g.set(cx + dx, y, cz + dz, (y % 4 === 0) ? P.brass : PAL.beaconGlow, (y % 4 === 0) ? 'brass' : 'emissive_rune');
        }
      }
    }
  }
  // Upper lantern brass cornice ring (y = 204..207)
  for (let y = 204; y <= 207; y += 1) {
    for (let dz = -34; dz <= 34; dz += 1) {
      for (let dx = -34; dx <= 34; dx += 1) {
        if (Math.hypot(dx, dz) <= 34) {
          g.set(cx + dx, y, cz + dz, y === 207 ? P.copperLight : P.brass, y === 207 ? 'copper' : 'brass');
        }
      }
    }
  }

  options.inspectGrid?.(g, 'lighthouse_shaft');
  return buildCraftAssetHandle(`${entryId}_shaft`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

/**
 * Sculpted verdigris-copper ogee/ribbed dome cupola + brass finial ball + spire
 * (5.5m x 4.5m x 5.5m = 88 x 72 x 88).
 */
function buildLighthouseCupola(P, options) {
  const dimX = 88;
  const dimY = 72;
  const dimZ = 88;
  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });
  const cx = 44;
  const cz = 44;

  // Base collar overlapping lantern top
  for (let y = 0; y <= 6; y += 1) {
    const r = 34;
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          g.set(cx + dx, y, cz + dz, y < 3 ? P.brass : P.copperDark, y < 3 ? 'brass' : 'copper');
        }
      }
    }
  }

  // Sculpted ribbed verdigris-copper dome (y = 7..46, solid interior, 2-voxel steps)
  for (let y = 7; y <= 46; y += 2) {
    const t = (y - 7) / 39;
    const r = Math.max(2, Math.round(33 * Math.cos(t * Math.PI * 0.49)));
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        if (Math.hypot(dx, dz) <= r) {
          const ang = Math.atan2(dz, dx);
          const rib = Math.abs(Math.sin(ang * 4)) < 0.08;
          g.box(cx + dx, y, cz + dz, cx + dx, Math.min(46, y + 1), cz + dz, rib ? P.copperLight : P.copperXZ, 'copper');
        }
      }
    }
  }

  // Brass finial orb & tall lightning spire (y = 47..71)
  g.ellipsoid(cx, 51, cz, 5, 5, 5, P.brass, 'brass');
  g.box(cx - 2, 46, cz - 2, cx + 2, 48, cz + 2, P.bronze, 'bronze');
  g.box(cx - 1, 55, cz - 1, cx + 1, 65, cz + 1, P.brass, 'brass');
  g.box(cx, 66, cz, cx, 71, cz, P.brass, 'brass');

  options.inspectGrid?.(g, 'lighthouse_cupola');
  return buildCraftAssetHandle(`${entryId}_cupola`, g, {
    lodLevel: options.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

function mirrorHandleX(srcHandle, newAssetId) {
  const srcBuffers = srcHandle.object3D.buffers || [];
  const buffers = [];
  const children = [];

  for (const buf of srcBuffers) {
    if (!buf || !buf.positions || !buf.positions.length) {
      buffers.push({ ...buf });
      continue;
    }
    const positions = new Float32Array(buf.positions);
    const normals = new Float32Array(buf.normals);
    const IndexCtor = buf.indices instanceof Uint32Array ? Uint32Array : Uint16Array;
    const indices = new IndexCtor(buf.indices);

    for (let i = 0; i < positions.length; i += 3) {
      positions[i] = -positions[i];
      normals[i] = -normals[i];
    }
    for (let i = 0; i < indices.length; i += 3) {
      const tmp = indices[i + 1];
      indices[i + 1] = indices[i + 2];
      indices[i + 2] = tmp;
    }

    buffers.push({
      materialKey: buf.materialKey,
      positions,
      normals,
      colors: buf.colors,
      indices,
      vertexCount: buf.vertexCount,
      quadCount: buf.quadCount,
      triangleCount: buf.triangleCount,
    });
    children.push({
      isObject3D: true,
      isMesh: true,
      type: 'Mesh',
      name: `voxel_craft_${buf.materialKey}`,
      materialKey: buf.materialKey,
      sharedMaterialKey: buf.materialKey,
      geometry: {
        attributes: {
          position: { array: positions, itemSize: 3, count: buf.vertexCount },
          normal: { array: normals, itemSize: 3, count: buf.vertexCount },
          color: { array: buf.colors, itemSize: 3, count: buf.vertexCount },
        },
        index: { array: indices, count: indices.length },
        vertexCount: buf.vertexCount,
        quadCount: buf.quadCount,
        dispose() {},
      },
      castShadow: true,
      receiveShadow: true,
    });
  }

  const sb = srcHandle.bounds;
  const boundsOut = {
    min: { x: -sb.max.x, y: sb.min.y, z: sb.min.z },
    max: { x: -sb.min.x, y: sb.max.y, z: sb.max.z },
  };
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: `${newAssetId}_craft_v2`,
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: boundsOut,
    buffers,
    children,
    stats: srcHandle.stats,
    userData: { assetId: newAssetId, craftTier: srcHandle.craftTier, hasBakedAO: true, stats: srcHandle.stats },
    disposed: false,
    dispose() {
      this.disposed = true;
      this.buffers.length = 0;
      this.children.length = 0;
    },
  };
  return {
    assetId: newAssetId,
    craftTier: srcHandle.craftTier,
    object3D,
    bounds: boundsOut,
    stats: srcHandle.stats,
    get disposed() { return disposed; },
    isDisposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

function computeAssembledBounds(parts) {
  let minX = Infinity;
  let minY = Infinity;
  let minZ = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  let maxZ = -Infinity;
  for (const part of parts) {
    const b = part.bounds;
    if (!b) continue;
    const [ox, oy, oz] = part.localOffset;
    if (b.min.x + ox < minX) minX = b.min.x + ox;
    if (b.min.y + oy < minY) minY = b.min.y + oy;
    if (b.min.z + oz < minZ) minZ = b.min.z + oz;
    if (b.max.x + ox > maxX) maxX = b.max.x + ox;
    if (b.max.y + oy > maxY) maxY = b.max.y + oy;
    if (b.max.z + oz > maxZ) maxZ = b.max.z + oz;
  }
  return {
    min: { x: +minX.toFixed(4), y: +minY.toFixed(4), z: +minZ.toFixed(4) },
    max: { x: +maxX.toFixed(4), y: +maxY.toFixed(4), z: +maxZ.toFixed(4) },
  };
}

export function build(ctx = {}) {
  const options = (typeof ctx === 'object' && ctx !== null) ? ctx : {};
  const P = makePainters();

  const center = buildSeaGateCenter(P, options);
  const bastionW = buildBastionPier(P, options, 'west');
  const bastionE = mirrorHandleX(bastionW, `${entryId}_bastion_east`);
  const shaft = buildLighthouseShaft(P, options);
  const cupola = buildLighthouseCupola(P, options);

  const specs = [
    { name: 'seagate_center_lower', localOffset: [0, 0, 0], handle: center },
    { name: 'bastion_west', localOffset: [-11, 0, 0], handle: bastionW },
    { name: 'bastion_east', localOffset: [11, 0, 0], handle: bastionE },
    { name: 'lighthouse_shaft', localOffset: [0, 13.5, 0], handle: shaft },
    { name: 'lighthouse_cupola', localOffset: [0, 26.25, 0], handle: cupola },
  ];

  const parts = specs.map((s) => ({
    name: s.name,
    localOffset: s.localOffset,
    isKinetic: false,
    bounds: s.handle.bounds,
    stats: s.handle.stats,
    handle: s.handle,
  }));

  const children = specs.map((s) => ({
    name: s.name,
    position: s.localOffset,
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers: s.handle.object3D.buffers || [],
    children: s.handle.object3D.children || [],
  }));

  const assembledBounds = computeAssembledBounds(parts);
  let totalVertices = 0;
  let totalTriangles = 0;
  let totalSolidVoxels = 0;
  for (const p of parts) {
    totalVertices += p.stats?.vertexCount || 0;
    totalTriangles += p.stats?.triangleCount || 0;
    totalSolidVoxels += p.stats?.solidVoxels || 0;
  }

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: entryId,
    assetId: entryId,
    bounds: assembledBounds,
    buffers: [],
    children,
    userData: {
      assetId: entryId,
      voxelSizeMeters: VS,
      megacitySpec,
      plinth,
      slopeBearing,
    },
    dispose() {
      for (const s of specs) s.handle.dispose?.();
      this.children.length = 0;
    },
  };

  return {
    id,
    entryId,
    assetId: entryId,
    name,
    category,
    voxelSizeMeters: VS,
    object3D,
    parts,
    bounds: assembledBounds,
    stats: Object.freeze({
      vertexCount: totalVertices,
      triangleCount: totalTriangles,
      solidVoxels: totalSolidVoxels,
      partCount: parts.length,
      voxelSizeMeters: VS,
    }),
    plinth,
    slopeBearing,
    fluidContainers: Object.freeze([]),
    atomicSpec,
    megacitySpec,
    get disposed() { return disposed; },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
    },
  };
}

export const buildVisual = build;

export const entry = Object.freeze({
  id,
  entryId,
  name,
  category,
  voxelSizeMeters: VS,
  bounds,
  plinth,
  slopeBearing,
  fluidContainers: Object.freeze([]),
  atomicSpec,
  megacitySpec,
  buildVisual,
  build,
});

export const entries = Object.freeze([entry]);

export default build;
