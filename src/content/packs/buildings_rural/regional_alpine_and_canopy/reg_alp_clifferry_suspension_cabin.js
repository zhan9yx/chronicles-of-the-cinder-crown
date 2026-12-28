/**
 * @file src/content/packs/buildings_rural/regional_alpine_and_canopy/reg_alp_clifferry_suspension_cabin.js
 * Dramatic Clifferry cantilevered mountain cable-station (~7.2m x 5.4m x 6.6m tall) at VS = 0.04m.
 * Anchored heavy-stone cliff plinth, bolted timber truss struts cantilevered over the drop,
 * steep slate-shingled winch cabin with snowdrifts and warm amber recessed windows,
 * spoked iron bull-wheel pulley, taut braided steel ferry cable stub, and hanging alpine
 * wind-sock lantern.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
  lerpColorHex,
  shadeColorHex,
} from '../../../../core/VoxelCraftKernel.js';
import { paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_alp_clifferry_suspension_cabin';
const VS = 0.04;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'tile',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'emissive_rune',
  'snow',
  'ice',
]);

function hash3(x, y, z, seed = 131) {
  let h = (
    Math.imul(x | 0, 374761393) +
    Math.imul(y | 0, 668265263) +
    Math.imul(z | 0, 2147483647) +
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function buildGrid() {
  const dimX = 186;
  const dimY = 172;
  const dimZ = 142;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  // Orthogonal face-tangent architectural painters (zero diagonal confetti)
  const cliffStone = paint('ashlar', 0x626872, { plane: 'xy', courseH: 6, blockW: 12, mortar: true, variance: 0.05 });
  const cliffSide = paint('ashlar', 0x575d66, { plane: 'zy', courseH: 6, blockW: 12, mortar: true, variance: 0.05 });
  const dressedAshlarXY = paint('ashlar', 0x828891, { plane: 'xy', courseH: 5, blockW: 10, mortar: true, variance: 0.035 });
  const dressedAshlarZY = paint('ashlar', 0x767c85, { plane: 'zy', courseH: 5, blockW: 10, mortar: true, variance: 0.035 });
  const deckPlankXZ = paint('timber', 0x7b5638, { plane: 'xz', plankW: 3, plankLen: 20, grainAxis: 'x', variance: 0.04 });
  const wallTimberXY = paint('timber', 0x6a472c, { plane: 'xy', plankW: 4, plankLen: 24, variance: 0.042 });
  const wallTimberZY = paint('timber', 0x5d3d25, { plane: 'zy', plankW: 4, plankLen: 24, variance: 0.042 });
  const beamDark = paint('timber', 0x452d1c, { plane: 'xy', plankW: 3, plankLen: 28, mortar: false, variance: 0.03 });
  const slateTile = paint('tile', 0x434d59, { plane: 'zy', courseH: 4, blockW: 6, variance: 0.045 });
  const slateTop = paint('tile', 0x495462, { plane: 'xz', courseH: 4, blockW: 6, variance: 0.04 });
  const ironMetal = paint('metal', 0x424a54, { variance: 0.04 });
  const forgedIron = paint('metal', 0x2c3038, { variance: 0.035 });
  const brassMetal = paint('metal', 0xc29349, { variance: 0.04 });

  const snowPalette = [0xc9d7e6, 0xd7e3ef, 0xe4edf5, 0xf0f5fa];
  const snowPaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin(Math.floor(x / 3) * 0.42 + Math.cos(Math.floor(z / 3) * 0.36) * 1.4);
    const idx = Math.min(snowPalette.length - 1, Math.floor(w * snowPalette.length));
    return snowPalette[idx];
  };
  const icePalette = [0x82b2ce, 0xa3cce3, 0xc7e3f3];
  const icePaint = (x, y, z) => {
    const w = 0.5 + 0.5 * Math.sin(Math.floor(x / 2) * 0.44 + Math.floor(y / 2) * 0.34 - Math.floor(z / 2) * 0.38);
    const idx = Math.min(icePalette.length - 1, Math.floor(w * icePalette.length));
    return icePalette[idx];
  };

  // Cabin anchor bounds (total occupied target: X 3..182 -> 7.20m, Z 4..138 -> 5.40m, Y 0..164 -> 6.60m)
  const cz = 68;
  const plinthYTop = 46;
  const deckY = 46;
  const cabX0 = 26;
  const cabX1 = 114;
  const cabZ0 = 38;
  const cabZ1 = 98;
  const cabEaveY = 98;

  // 1. Anchored heavy-stone cliff plinth & bedrock outcrop (west/anchor side)
  for (let y = 0; y <= plinthYTop; y += 1) {
    const t = y / plinthYTop;
    const isFoot = y <= 14;
    const xMin = isFoot ? Math.max(3, 5 + Math.round(y * 0.45)) : Math.min(20, 11 + Math.round((y - 14) * 0.22));
    // Cliff face drops sheer on east (+X), tapering inward toward top edge
    const xMax = Math.round(108 - t * 10);
    const zMin = isFoot ? Math.max(4, 6 + Math.round(y * 0.55)) : Math.min(28, 16 + Math.round((y - 14) * 0.32));
    const zMax = isFoot ? Math.min(138, 134 - Math.round(y * 0.65)) : Math.max(106, 122 - Math.round((y - 14) * 0.45));

    for (let z = zMin; z <= zMax; z += 1) {
      for (let x = xMin; x <= xMax; x += 1) {
        // Organic stepped rock buttressing along outer skirt
        const outDistX = x < 24 ? (24 - x) : x > 92 ? (x - 92) : 0;
        const outDistZ = z < 34 ? (34 - z) : z > 104 ? (z - 104) : 0;
        const strata = Math.sin(z * 0.16 + y * 0.22) * 3.0 + Math.cos(x * 0.14 - y * 0.18) * 2.5;
        if (y > 2 && outDistX + outDistZ > 22 - t * 8 + strata) continue;
        // Cut clean recessed front cliff face for truss pocket seats
        if (x > 96 && y >= 18 && y <= 44 && (z < 36 || z > 100)) continue;

        const isOuter = x <= xMin + 2 || x >= xMax - 2 || z <= zMin + 2 || z >= zMax - 2;
        const isDressedZone = y >= 22 && x >= 18 && x <= 96 && z >= 28 && z <= 108;
        if (isDressedZone) {
          const isQuoin =
            (x <= 24 || x >= 90) &&
            (z <= 34 || z >= 102) &&
            ((Math.floor(y / 5) & 1) === 0 || Math.abs(x - 24) <= 2 || Math.abs(x - 90) <= 2);
          if (isQuoin) {
            g.set(x, y, z, 0x939aa3, 'ashlar');
          } else {
            const col = Math.abs(x - 96) <= 4 || Math.abs(x - 18) <= 4
              ? dressedAshlarZY(x, y, z)
              : dressedAshlarXY(x, y, z);
            g.set(x, y, z, col, 'ashlar');
          }
        } else {
          const col = (x === xMin || x === xMax) ? cliffSide(x, y, z) : cliffStone(x, y, z);
          g.set(x, y, z, isOuter ? shadeColorHex(col, 0.92, -0.2) : col, 'stone');
        }
      }
    }
  }

  // Moulded ashlar cornice ledge capping the cliff plinth (y = 44..46)
  for (let y = 44; y <= 46; y += 1) {
    const pad = y === 46 ? 3 : 1;
    for (let z = 30 - pad; z <= 106 + pad; z += 1) {
      for (let x = 16 - pad; x <= 100 + pad; x += 1) {
        g.set(x, y, z, y === 46 ? 0x9ca4ae : dressedAshlarXY(x, y, z), 'ashlar');
      }
    }
  }

  // Heavy side snowdrifts piled against base of plinth (north/west windward faces)
  for (let z = 6; z <= 136; z += 1) {
    for (let x = 3; x <= 104; x += 1) {
      if (g.isSolid(x, 0, z) && !g.isSolid(x, 1, z)) continue;
      if (x > 96 && z > 32 && z < 104) continue;
      const distW = Math.max(0, 26 - x);
      const distN = Math.max(0, 32 - z);
      const distS = Math.max(0, z - 108);
      if (distW === 0 && distN === 0 && distS === 0) continue;
      const driftH = Math.round(
        clamp01((distW * 0.04 + distN * 0.035 + distS * 0.025)) *
        (9 + 4 * Math.sin(z * 0.13 + x * 0.09))
      );
      if (driftH <= 0) continue;
      // Only bank snowdrifts where adjacent to plinth or grounded at y=0
      for (let y = 0; y <= driftH; y += 1) {
        if (y === 0 || !g.isSolid(x, y, z)) {
          g.set(x, y, z, snowPaint(x, y, z), 'snow');
        }
      }
    }
  }

  // Ensure solid continuous stone footing at y = 0 under stairs and plinth
  g.box(4, 0, 12, 98, 2, 122, cliffStone, 'stone');
  // Subtle frost-rime ledge on outer east cliff edge below struts
  for (let z = 36; z <= 100; z += 1) {
    if (hash3(98, 43, z, 21) > 0.32) {
      const len = 2 + Math.floor(hash3(99, 42, z, 27) * 6);
      for (let dy = 0; dy < len; dy += 1) {
        g.set(100, 43 - dy, z, icePaint(100, 43 - dy, z), 'ice');
      }
    }
  }

  // Iron rock-anchor tie bolts & deadman cable anchor rings on west plinth shoulder
  for (const az of [44, 68, 92]) {
    g.box(10, 26, az - 4, 18, 36, az + 4, 0x7b818c, 'ashlar');
    g.box(8, 28, az - 2, 12, 34, az + 2, ironMetal, 'iron');
    g.box(6, 30, az - 1, 9, 32, az + 1, brassMetal, 'brass');
  }

  // Stepped masonry-and-timber access staircase climbing +Z plinth face to front landing
  for (let step = 0; step < 11; step += 1) {
    const sy = step * 4;
    const sx0 = 16 + step * 3;
    const sx1 = sx0 + 6;
    g.box(sx0, 0, 108, sx1, sy + 3, 124, cliffStone, 'stone');
    g.box(sx0, sy + 4, 107, sx1 + 1, sy + 4, 125, deckPlankXZ, 'timber');
    // Stair rail post every 2 steps
    if (step % 2 === 0) {
      g.box(sx0, sy + 5, 124, sx0 + 1, sy + 18, 125, beamDark, 'timber');
    }
  }
  strand(g, [[16, 18, 124], [48, 58, 124]], beamDark, 0.9, 'timber');
  // Front timber entry deck extending along +Z cabin face
  g.box(24, deckY, 99, 106, deckY + 2, 126, deckPlankXZ, 'timber');
  // Deck railing posts & rails on +Z edge
  for (let rx = 28; rx <= 104; rx += 15) {
    g.box(rx, deckY + 3, 124, rx + 2, deckY + 18, 125, beamDark, 'timber');
  }
  g.box(50, deckY + 17, 124, 105, deckY + 18, 125, beamDark, 'timber');
  g.box(50, deckY + 10, 124, 105, deckY + 11, 125, beamDark, 'timber');
  // Under-deck timber brackets into plinth
  for (const bx of [32, 62, 92]) {
    strand(g, [[bx, deckY - 16, 104], [bx, deckY, 123]], beamDark, 1.4, 'timber');
  }

  // 2. Cantilevered bolted timber truss struts extending out over the east cliff drop!
  const trussZs = [42, 68, 94];
  for (const tz of trussZs) {
    // Forged-iron wall anchor shoe bolted to east cliff face
    g.box(94, 12, tz - 3, 101, 24, tz + 3, forgedIron, 'forged_metal');
    g.box(93, 21, tz - 4, 96, 23, tz + 4, brassMetal, 'brass');
    g.box(93, 13, tz - 4, 96, 15, tz + 4, brassMetal, 'brass');

    // Primary diagonal cantilever strut soaring from (98, 17) to (156, 46)
    strand(g, [[98, 17, tz], [156, 46, tz]], beamDark, 2.2, 'timber');
    // Secondary shorter knee strut from (98, 30) to (128, 46)
    strand(g, [[98, 30, tz], [128, 46, tz]], beamDark, 1.6, 'timber');
    // Vertical king post connecting diagonal to cantilevered horizontal girder
    g.box(126, 30, tz - 2, 130, 46, tz + 2, beamDark, 'timber');
    // Forged-iron gusset plates & brass bolts at truss nodes
    g.box(125, 29, tz - 3, 131, 35, tz + 3, forgedIron, 'forged_metal');
    g.box(127, 31, tz - 4, 129, 33, tz + 4, brassMetal, 'brass');
    g.box(151, 42, tz - 3, 159, 49, tz + 3, forgedIron, 'forged_metal');
    g.box(154, 44, tz - 4, 156, 46, tz + 4, brassMetal, 'brass');
  }

  // Cross-X horizontal wind bracing between truss bays
  for (const [zA, zB] of [[42, 68], [68, 94]]) {
    strand(g, [[104, 21, zA], [148, 44, zB]], beamDark, 1.0, 'timber');
    strand(g, [[104, 21, zB], [148, 44, zA]], beamDark, 1.0, 'timber');
    g.box(127, 30, zA, 129, 33, zB, forgedIron, 'forged_metal');
  }

  // Heavy cantilevered deck platform out over the drop (x = 96..162, z = 36..100, y = 45..48)
  g.box(96, deckY - 1, 37, 160, deckY + 1, 99, beamDark, 'timber');
  g.box(96, deckY + 2, 36, 162, deckY + 3, 100, deckPlankXZ, 'timber');
  // Outer safety iron rim & steel guard railing around cantilevered walkway
  g.box(160, deckY + 1, 36, 162, deckY + 4, 100, forgedIron, 'forged_metal');
  for (const gz of [38, 53, 83, 98]) {
    g.box(159, deckY + 4, gz, 161, deckY + 19, gz + 1, forgedIron, 'forged_metal');
  }
  g.box(159, deckY + 18, 38, 161, deckY + 19, 98, ironMetal, 'iron');
  g.box(159, deckY + 11, 38, 161, deckY + 12, 98, ironMetal, 'iron');

  // 3. Steep slate-shingled winch cabin (x = 26..114, plus upper cantilevered winch hood to x = 136)
  // Heavy corner & mid-bay vertical timber posts
  for (const px of [cabX0, 56, 84, cabX1]) {
    for (const pz of [cabZ0, cabZ1]) {
      g.box(px - 2, deckY + 3, pz - 2, px + 2, cabEaveY, pz + 2, beamDark, 'timber');
    }
  }

  // Cabin walls with plank texture
  for (let y = deckY + 3; y <= cabEaveY; y += 1) {
    // Front & rear walls (+Z / -Z)
    for (let x = cabX0; x <= cabX1; x += 1) {
      g.set(x, y, cabZ0, wallTimberXY(x, y, cabZ0), 'timber');
      g.set(x, y, cabZ0 + 1, wallTimberXY(x, y, cabZ0 + 1), 'timber');
      g.set(x, y, cabZ1, wallTimberXY(x, y, cabZ1), 'timber');
      g.set(x, y, cabZ1 - 1, wallTimberXY(x, y, cabZ1 - 1), 'timber');
    }
    // West & east side walls
    for (let z = cabZ0; z <= cabZ1; z += 1) {
      g.set(cabX0, y, z, wallTimberZY(cabX0, y, z), 'timber');
      g.set(cabX0 + 1, y, z, wallTimberZY(cabX0 + 1, y, z), 'timber');
      g.set(cabX1, y, z, wallTimberZY(cabX1, y, z), 'timber');
      g.set(cabX1 - 1, y, z, wallTimberZY(cabX1 - 1, y, z), 'timber');
    }
  }

  // Recessed horizontal wall belt beam & stone splash course
  g.box(cabX0 - 1, deckY + 3, cabZ0 - 1, cabX1 + 1, deckY + 12, cabZ1 + 1, dressedAshlarXY, 'ashlar');
  g.clearBox(cabX0 + 2, deckY + 4, cabZ0 + 2, cabX1 - 2, cabEaveY - 1, cabZ1 - 2);
  // Belt course beams mid-height
  g.box(cabX0 - 2, 74, cabZ0 - 2, cabX1 + 2, 76, cabZ0 + 1, beamDark, 'timber');
  g.box(cabX0 - 2, 74, cabZ1 - 1, cabX1 + 2, 76, cabZ1 + 2, beamDark, 'timber');
  g.box(cabX0 - 2, 74, cabZ0 - 2, cabX0 + 1, 76, cabZ1 + 2, beamDark, 'timber');
  g.box(cabX1 - 1, 74, cabZ0 - 2, cabX1 + 2, 76, cabZ1 + 2, beamDark, 'timber');

  // Helper: recessed glowing amber window with 6-connected sill backing, cross mullions & snow lintel
  const addWindowZ = (wx, wy, wz, sign, wHalf = 6, h = 14) => {
    const x0 = wx - wHalf;
    const x1 = wx + wHalf;
    const backZ = wz - sign * 2;
    g.box(x0 - 2, wy - 2, backZ, x1 + 2, wy + h + 2, wz + sign * 2, beamDark, 'timber');
    g.clearBox(x0, wy, wz - sign * 1, x1, wy + h, wz + sign * 2);
    // Warm amber emissive recessed backing seated solidly inside timber casing (never pruned)
    for (let yy = wy; yy <= wy + h; yy += 1) {
      const band = yy < wy + 4 ? 0xf29f38 : yy < wy + 10 ? 0xffcb5c : 0xffdf85;
      for (let xx = x0; xx <= x1; xx += 1) {
        const edgeDim = (xx === x0 || xx === x1) ? 0xe58c2a : band;
        g.set(xx, yy, backZ, edgeDim, 'emissive_rune');
        g.set(xx, yy, backZ - sign, 0x452d1c, 'timber');
      }
    }
    // Cross timber mullions flush at wz
    g.box(wx, wy, wz, wx, wy + h, wz + sign, beamDark, 'timber');
    g.box(x0, wy + Math.floor(h * 0.52), wz, x1, wy + Math.floor(h * 0.52), wz + sign, beamDark, 'timber');
    // Sill & hood
    g.box(x0 - 3, wy - 2, backZ, x1 + 3, wy - 1, wz + sign * 3, beamDark, 'timber');
    g.box(x0 - 3, wy + h + 1, backZ, x1 + 3, wy + h + 2, wz + sign * 3, beamDark, 'timber');
    g.box(x0 - 2, wy + h + 3, wz + sign, x1 + 2, wy + h + 3, wz + sign * 3, snowPaint, 'snow');
  };

  addWindowZ(98, 66, cabZ1, 1, 6, 15);
  addWindowZ(40, 66, cabZ0, -1, 6, 14);
  addWindowZ(96, 66, cabZ0, -1, 6, 14);

  // Recessed arched timber doorway on +Z front cabin wall
  const doorX = 48;
  g.box(doorX - 10, deckY + 3, cabZ1 - 1, doorX + 10, deckY + 33, cabZ1 + 2, beamDark, 'timber');
  g.clearBox(doorX - 7, deckY + 3, cabZ1 - 2, doorX + 7, deckY + 29, cabZ1 + 2);
  g.box(doorX - 7, deckY + 3, cabZ1 - 2, doorX + 7, deckY + 29, cabZ1 - 2, wallTimberXY, 'timber');
  // Iron strap hinges & brass ring handle
  g.box(doorX - 7, deckY + 10, cabZ1 - 1, doorX + 2, deckY + 11, cabZ1 - 1, forgedIron, 'forged_metal');
  g.box(doorX - 7, deckY + 23, cabZ1 - 1, doorX + 2, deckY + 24, cabZ1 - 1, forgedIron, 'forged_metal');
  g.box(doorX + 4, deckY + 15, cabZ1 - 1, doorX + 5, deckY + 17, cabZ1 - 1, brassMetal, 'brass');
  // Small glowing transom window above doorway
  g.box(doorX - 5, deckY + 27, cabZ1 - 2, doorX + 5, deckY + 30, cabZ1 - 2, 0xf2ad4c, 'emissive_rune');
  g.box(doorX, deckY + 27, cabZ1 - 1, doorX, deckY + 30, cabZ1 - 1, beamDark, 'timber');
  // Doorway awning
  g.box(doorX - 11, deckY + 33, cabZ1, doorX + 11, deckY + 35, cabZ1 + 9, slateTop, 'tile');
  g.box(doorX - 11, deckY + 36, cabZ1 + 1, doorX + 11, deckY + 37, cabZ1 + 8, snowPaint, 'snow');

  // Heavy stone stove chimney rising on west wall (x = 18..30, z = 54..70)
  g.box(16, plinthYTop - 2, 54, 28, 152, 70, dressedAshlarZY, 'ashlar');
  g.box(15, 152, 53, 29, 155, 71, 0x8f97a1, 'ashlar');
  g.box(18, 156, 56, 26, 160, 68, forgedIron, 'forged_metal');
  g.box(16, 160, 54, 28, 162, 70, 0x7a828c, 'ashlar');
  g.box(17, 163, 55, 27, 164, 69, snowPaint, 'snow');

  // East cabin cantilevered winch gantry extension (x = 114..156) supporting the bull-wheel
  g.box(cabX1, deckY + 3, 50, 148, 86, 54, beamDark, 'timber'); // side guide frame north? No, open gantry posts!
  g.clearBox(cabX1 + 2, deckY + 3, 50, 148, 86, 54);
  // Two heavy braced cantilever gantry arms protruding at z = 54 and z = 82
  for (const gz of [52, 84]) {
    g.box(cabX1 - 2, 84, gz - 2, 156, 90, gz + 2, beamDark, 'timber');
    g.box(cabX1 - 2, 49, gz - 2, 156, 55, gz + 2, beamDark, 'timber');
    g.box(148, 49, gz - 2, 154, 92, gz + 2, beamDark, 'timber');
    strand(g, [[cabX1, 56, gz], [148, 86, gz]], beamDark, 1.5, 'timber');
    g.box(147, 71, gz - 3, 155, 79, gz + 3, forgedIron, 'forged_metal');
  }
  // Crossbar above gantry holding hoist ridge
  g.box(112, 92, 48, 156, 97, 88, beamDark, 'timber');
  g.clearBox(114, 92, 54, 152, 96, 82);
  // Winch opening doorway on east cabin wall
  g.clearBox(cabX1 - 3, deckY + 12, 56, cabX1 + 2, 84, 80);

  // 4. Steep slate-shingled pitched roof reaching ridge height y = 158 (6.36m) with overhang over winch gantry!
  const roofX0 = 18;
  const roofX1 = 152;
  const roofZ0 = 29;
  const roofZ1 = 107;
  const halfZ = (roofZ1 - roofZ0) * 0.5;
  const roofRise = 58;

  for (let step = 0; step <= roofRise; step += 1) {
    const t = step / roofRise;
    const inset = Math.round(t * halfZ);
    const y = cabEaveY + step;
    const zL = roofZ0 + inset;
    const zR = roofZ1 - inset;
    if (zL > zR) break;

    // Fill east & west gable end walls cleanly inside main cabin span
    if (zL + 2 <= zR - 2 && inset >= 8) {
      for (let z = Math.max(cabZ0, zL + 1); z <= Math.min(cabZ1, zR - 1); z += 1) {
        g.set(cabX0, y, z, wallTimberZY(cabX0, y, z), 'timber');
        g.set(cabX0 + 1, y, z, wallTimberZY(cabX0 + 1, y, z), 'timber');
        g.set(cabX1, y, z, wallTimberZY(cabX1, y, z), 'timber');
        g.set(cabX1 - 1, y, z, wallTimberZY(cabX1 - 1, y, z), 'timber');
      }
    }

    // Thick overlapping slate shingle shell (3 vox deep for bold eaves + exposed underside)
    for (let x = roofX0; x <= roofX1; x += 1) {
      const isBarge = x <= roofX0 + 2 || x >= roofX1 - 2;
      const isRafter = (x % 14 === 0) && step < 4;
      const col = isBarge ? beamDark(x, y, zL) : slateTile(x, y, zL);
      const mat = isBarge ? 'timber' : 'tile';

      for (let dz = 0; dz < 3; dz += 1) {
        if (zL + dz <= zR) g.set(x, y, zL + dz, col, mat);
        if (zR - dz >= zL) g.set(x, y, zR - dz, isBarge ? beamDark(x, y, zR) : slateTile(x, y, zR), mat);
      }
      if (isRafter) {
        g.set(x, y - 1, zL + 1, beamDark(x, y, zL), 'timber');
        g.set(x, y - 1, zR - 1, beamDark(x, y, zR), 'timber');
      }

      // Wind-swept alpine snow blanket: deep continuous cap on windward north (-Z) slope;
      // on sunlit south (+Z) slope, thick ridge cap & upper drift melting cleanly down to expose
      // crisp dark blue-slate shingle courses along the lower eaves (zero polka-dot holes!).
      if (!isBarge && x >= roofX0 + 3 && x <= roofX1 - 3) {
        const ridgeT = step / roofRise;
        const driftWave = 0.08 * Math.sin(x * 0.075 + 0.4) + 0.05 * Math.cos(x * 0.19 - 0.9);
        const northSnowThick = ridgeT < 0.12
          ? 1
          : 2 + (ridgeT > 0.5 ? 1 : 0);
        for (let sy = 1; sy <= northSnowThick; sy += 1) {
          g.set(x, y + sy, zL, snowPaint(x, y + sy, zL), 'snow');
          if (sy === 1 && zL + 1 <= zR) g.set(x, y + 1, zL + 1, snowPaint(x, y + 1, zL + 1), 'snow');
        }
        // Sun-side south slope keeps upper drifts above ridgeT > 0.34 plus scattered eave frost edge
        const southLine = 0.34 + driftWave;
        if (ridgeT > southLine) {
          const sThick = ridgeT > 0.68 ? 2 : 1;
          for (let sy = 1; sy <= sThick; sy += 1) {
            g.set(x, y + sy, zR, snowPaint(x, y + sy, zR), 'snow');
          }
          if (zR - 1 >= zL) g.set(x, y + 1, zR - 1, snowPaint(x, y + 1, zR - 1), 'snow');
        } else if (ridgeT < 0.08 + Math.max(0, driftWave * 0.5)) {
          g.set(x, y + 1, zR, snowPaint(x, y + 1, zR), 'snow');
        }
      }
    }
    // Ridge beam cap + iron crest finials
    if (zR - zL <= 3) {
      g.box(roofX0 - 1, y, zL, roofX1 + 2, y + 2, zR, beamDark, 'timber');
      g.box(roofX0 - 1, y + 3, zL, roofX1 + 2, y + 4, zR, forgedIron, 'forged_metal');
      g.box(roofX1 - 2, y + 4, cz - 1, roofX1 + 2, y + 8, cz + 1, brassMetal, 'brass');
      break;
    }
  }

  // Attic loft glowing gable window on east gable peeking above winch wheel
  g.box(cabX1 - 1, 118, cz - 7, cabX1 + 1, 134, cz + 7, beamDark, 'timber');
  g.box(cabX1, 120, cz - 5, cabX1, 132, cz + 5, 0xf2ae49, 'emissive_rune');
  g.box(cabX1 + 1, 120, cz, cabX1 + 1, 132, cz, beamDark, 'timber');
  g.box(cabX1 + 1, 126, cz - 5, cabX1 + 1, 126, cz + 5, beamDark, 'timber');

  // Delicate icicles hanging from north & south eaves
  for (let x = 24; x <= 148; x += 5) {
    if (hash3(x, 98, roofZ0, 41) > 0.35) {
      const len = 3 + Math.floor(hash3(x, 97, roofZ0, 43) * 7);
      for (let d = 1; d <= len; d += 1) {
        g.set(x, cabEaveY - d, roofZ0 + 1, icePaint(x, cabEaveY - d, roofZ0), 'ice');
      }
    }
    if (hash3(x, 98, roofZ1, 51) > 0.45) {
      const len = 2 + Math.floor(hash3(x, 97, roofZ1, 53) * 5);
      for (let d = 1; d <= len; d += 1) {
        g.set(x, cabEaveY - d, roofZ1 - 1, icePaint(x, cabEaveY - d, roofZ1), 'ice');
      }
    }
  }

  // 5. Iconic spoked iron bull-wheel pulley mounted vertically on east cantilevered gantry
  const wheelCx = 148;
  const wheelCy = 74;
  const wheelZ = cz;
  const wheelR = 20;

  // Heavy horizontal iron drive axle spanning both gantry arms (z = 50..86)
  g.box(wheelCx - 2, wheelCy - 2, 48, wheelCx + 2, wheelCy + 2, 88, ironMetal, 'iron');
  g.box(wheelCx - 4, wheelCy - 4, wheelZ - 4, wheelCx + 4, wheelCy + 4, wheelZ + 4, brassMetal, 'brass');

  // Double-flanged grooved iron pulley rim (XY circle around wheelCx, wheelCy)
  for (let a = 0; a < 96; a += 1) {
    const ang = (a / 96) * Math.PI * 2;
    const rx = Math.cos(ang);
    const ry = Math.sin(ang);
    for (let rr = wheelR - 3; rr <= wheelR + 1; rr += 0.7) {
      const px = Math.round(wheelCx + rx * rr);
      const py = Math.round(wheelCy + ry * rr);
      const isFlange = rr >= wheelR - 0.5 || rr <= wheelR - 2.3;
      if (isFlange) {
        g.box(px, py, wheelZ - 3, px, py, wheelZ + 3, ironMetal, 'iron');
      } else {
        g.box(px, py, wheelZ - 1, px, py, wheelZ + 1, forgedIron, 'forged_metal');
      }
    }
  }

  // 8 bold radial spokes connecting hub to rim
  for (let s = 0; s < 8; s += 1) {
    const ang = (s / 8) * Math.PI * 2;
    const ex = Math.round(wheelCx + Math.cos(ang) * (wheelR - 2));
    const ey = Math.round(wheelCy + Math.sin(ang) * (wheelR - 2));
    strand(g, [[wheelCx, wheelCy, wheelZ], [ex, ey, wheelZ]], forgedIron, 1.1, 'forged_metal');
  }

  // Secondary smaller return guide sheave wheel below deck nose
  const shCx = 160;
  const shCy = 52;
  g.box(154, shCy - 3, cz - 4, shCx + 2, shCy + 3, cz + 4, forgedIron, 'forged_metal');
  g.box(shCx - 2, shCy - 2, cz - 2, shCx + 2, shCy + 2, cz + 2, brassMetal, 'brass');

  // 6. Taut braided steel ferry cable stub extending cleanly to x = 182 (total ~7.20m width!)
  // Upper primary haul cable emerging tangentially from top of bull-wheel groove out to x = 182
  strand(g, [[wheelCx, wheelCy + wheelR - 1, wheelZ], [182, wheelCy + wheelR + 4, wheelZ]], (x, y, z) =>
    ((x + y) % 4 < 2 ? 0x67727e : 0x3b424b), 0.9, 'iron');
  // Lower return cable emerging from bottom/guide sheave out to x = 182
  strand(g, [[wheelCx, wheelCy - wheelR + 1, wheelZ], [shCx, shCy, wheelZ], [182, shCy + 2, wheelZ]], (x, y, z) =>
    ((x + y) % 4 < 2 ? 0x5c6670 : 0x373e47), 0.85, 'iron');
  // Sleek iron clamp ferrules & brass keeper rings at cable stub ends
  g.box(179, wheelCy + wheelR + 2, wheelZ - 1, 182, wheelCy + wheelR + 5, wheelZ + 1, forgedIron, 'forged_metal');
  g.box(178, wheelCy + wheelR + 2, wheelZ - 1, 179, wheelCy + wheelR + 5, wheelZ + 1, brassMetal, 'brass');
  g.box(179, shCy + 1, wheelZ - 1, 182, shCy + 3, wheelZ + 1, forgedIron, 'forged_metal');
  g.box(178, shCy + 1, wheelZ - 1, 179, shCy + 3, wheelZ + 1, brassMetal, 'brass');

  // Heavy back-stay anchor cables tensioning the gantry ridge back to west deadman rock rings
  for (const az of [44, 92]) {
    strand(g, [[10, 32, az], [cabX0, 96, az], [148, 92, az]], ironMetal, 0.75, 'iron');
  }

  // 7. Hanging alpine wind-sock lantern on front-east cantilevered crane bracket
  const armZ = 98;
  g.box(144, 92, 86, 149, 98, 108, beamDark, 'timber');
  strand(g, [[146, 86, 88], [146, 94, 106]], forgedIron, 0.9, 'forged_metal');
  // Hanging chain dropping straight down at (146, y, 108)
  for (let cy = 78; cy <= 95; cy += 1) {
    g.set(146, cy, 108, forgedIron, 'forged_metal');
    if (cy % 3 === 0) {
      g.set(145, cy, 108, ironMetal, 'iron');
      g.set(147, cy, 108, ironMetal, 'iron');
    }
  }
  // Caged alpine beacon lantern
  g.box(142, 74, 104, 150, 77, 112, forgedIron, 'forged_metal'); // lantern cap
  g.box(144, 62, 106, 148, 73, 110, 0xffc65c, 'emissive_rune'); // bright glowing core
  // Corner cage bars
  for (const cx of [143, 149]) {
    for (const czb of [105, 111]) {
      g.box(cx, 60, czb, cx, 74, czb, forgedIron, 'forged_metal');
    }
  }
  g.box(142, 59, 104, 150, 61, 112, forgedIron, 'forged_metal'); // base tray
  g.box(145, 57, 107, 147, 58, 109, brassMetal, 'brass'); // bottom finial

  // Sculpted crimson/ivory striped alpine wind-sock billowing horizontally from mast on front-east ridge
  g.box(150, 94, 96, 152, 126, 98, ironMetal, 'iron'); // mast anchored cleanly to gantry
  g.box(150, 126, 96, 152, 128, 98, brassMetal, 'brass');
  const sockLen = 28;
  for (let i = 0; i <= sockLen; i += 1) {
    const t = i / sockLen;
    const sx = 152 + i;
    const sy = 122 - Math.round(t * 4.5 + Math.sin(t * 4.2) * 1.4);
    const sz = 97 + Math.round(Math.sin(t * 3.8 + 0.5) * 2.2);
    const rad = Math.max(1.2, 3.6 - t * 2.1);
    const isStripe = Math.floor(i / 6) % 2 === 0;
    const col = isStripe ? 0xb9382c : 0xe4ddd0;
    g.ellipsoid(sx, sy, sz, 1.0, rad, rad, col, 'fabric');
  }

  // Grounding & connectivity enforcement (every floating stray cell removed cleanly)
  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export const entry = {
  id: entryId,
  name: 'Clifferry Cantilevered Suspension Cabin',
  category: 'building',
  voxelSizeMeters: VS,
  atomicSpec: Object.freeze({
    voxelSizeMeters: VS,
    style: 'alpine_clifferry_cable_station',
  }),
  buildVisual: build,
  build,
};

export function build(ctx = {}) {
  const g = buildGrid();
  return buildCraftAssetHandle(entryId, g, {
    lodLevel: ctx.lodLevel ?? 0,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const buildVisual = build;
export const entries = [entry];
export default build;
