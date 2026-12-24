import { grid, paint, finish, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const id = 'sw_conn_alley_timber_skybridge';
export const entryId = id;
export const name = 'Timber-Truss Alley Skybridge';
export const nameZh = '木桁架二层跨巷空中连廊';
export const subGroup = 'alley_connector';
export const category = 'building';
export const voxelSizeMeters = 0.0625;

const W = 112;
const H = 108;
const D = 48;

const PLINTH_DARK = [0x4b4944, 0x54514b, 0x42403b, 0x5d5a53];
const STONE_MID = [0x7c7569, 0x857e71, 0x716a5e, 0x8e8679];
const STONE_LIGHT = [0x999182, 0xa29a8b, 0x8f8778];
const MORTAR_DARK = 0x262421;
const OAK_DARK = [0x46301e, 0x523924, 0x3a2718];
const OAK_MID = [0x63452b, 0x6f4e31, 0x573c25];
const PLASTER_PAL = [0xd8ccb4, 0xe0d5be, 0xcec1a7, 0xd4c7ae];
const TILE_TERRA = [0x9e4c32, 0xad5639, 0x8f432b, 0xb85f40];
const TILE_RIDGE = [0x7a3824, 0x874029];
const IRON_PAL = [0x24282e, 0x2e333b, 0x393f48];
const BRASS_PAL = [0xb38e3e, 0xc9a34c];
const GLASS_COOL = 0x6e8fa3;
const GLOW_LANTERN = 0xffcf70;
const MOSS_PAL = [0x38522d, 0x466337, 0x2d4223];

function hash3(x, y, z, seed = 43) {
  let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(z | 0, 2147483647) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function blockPick(pal, x, y, z, bw, ch, seed) {
  const bx = Math.floor(x / bw);
  const by = Math.floor(y / ch);
  const bz = Math.floor(z / bw);
  return pal[Math.floor(hash3(bx, by, bz, seed) * pal.length)];
}

export function build(optsOrId = {}, maybeCtx) {
  const ctx = (typeof optsOrId === 'object' && optsOrId !== null) ? optsOrId : (maybeCtx || {});
  const g = grid(W, H, D, voxelSizeMeters);
  const ashlarXY = paint('ashlar', 0x7e7669, { plane: 'xy', blockW: 10, courseH: 5, mortar: true, variance: 0.08 });
  const ashlarZY = paint('ashlar', 0x756d60, { plane: 'zy', blockD: 10, courseH: 5, mortar: true, variance: 0.08 });
  const plasterXY = paint('plaster', 0xd8cbb2, { plane: 'xy', variance: 0.05 });

  const pierL = 27;
  const pierR = 84;
  const wallZ0 = 9;
  const wallZ1 = 38;
  const deckY = 46; // 46 * 0.0625 = 2.875m clear headroom!

  // 1. Twin stone-plinth pier towers solidly grounded at y = 0..46
  for (const [px0, px1] of [[0, pierL], [pierR, W - 1]]) {
    for (let y = 0; y <= deckY; y++) {
      const isPlinth = y <= 8;
      const isCap = y === 9 || y === deckY;
      const flare = isPlinth ? 2 : (isCap ? 1 : 0);
      const z0 = wallZ0 - flare;
      const z1 = wallZ1 + flare;
      const xStart = Math.max(0, px0 - (px0 > 0 ? flare : 0));
      const xEnd = Math.min(W - 1, px1 + (px1 < W - 1 ? flare : 0));

      for (let x = xStart; x <= xEnd; x++) {
        for (let z = z0; z <= z1; z++) {
          const onSurface = x === xStart || x === xEnd || z === z0 || z === z1;
          if (!onSurface && y > 0 && y < deckY) {
            // Hollow interior core check? Keep solid masonry pier so zero light leaks
            g.set(x, y, z, STONE_MID[0], 'stone');
            continue;
          }
          if (isCap) {
            g.set(x, y, z, blockPick(STONE_LIGHT, x, y, z, 6, 2, 19), 'ashlar');
          } else if (isPlinth) {
            const isJoint = y % 4 === 0 || ((x + z) % 8 === 0);
            g.set(x, y, z, isJoint ? MORTAR_DARK : blockPick(PLINTH_DARK, x, y, z, 8, 4, 29), isJoint ? 'stone' : 'ashlar');
          } else {
            const isQuoin = (x <= px0 + 3 || x >= px1 - 3) && (y % 10 < 5);
            if (isQuoin && (z <= wallZ0 + 1 || z >= wallZ1 - 1 || x <= px0 + 1 || x >= px1 - 1)) {
              g.set(x, y, z, blockPick(STONE_LIGHT, x, y, z, 6, 5, 37), 'ashlar');
            } else if (z === z0 || z === z1) {
              g.set(x, y, z, ashlarXY(x, y, z), 'ashlar');
            } else {
              g.set(x, y, z, ashlarZY(x, y, z), 'ashlar');
            }
          }
        }
      }
    }
  }

  // 2. Mossy damp stonework at pier bases (y = 0..5)
  for (const [px0, px1] of [[0, pierL + 2], [pierR - 2, W - 1]]) {
    for (let x = px0; x <= px1; x++) {
      for (let z = wallZ0 - 2; z <= wallZ1 + 2; z++) {
        for (let y = 0; y <= 5; y++) {
          const onSurf = x === px0 || x === px1 || z === wallZ0 - 2 || z === wallZ1 + 2;
          if (!onSurf) continue;
          const n = hash3(x, y, z, 113);
          if (n < (y <= 2 ? 0.36 : 0.16)) {
            g.set(x, y, z, MOSS_PAL[Math.floor(n * 17) % MOSS_PAL.length], 'foliage');
          }
        }
      }
    }
  }

  // 3. Heavy oak knee braces & carved corbel brackets supporting the skybridge
  // Knee braces tucked neatly in upper corners (y = 37..45, x <= 34 & x >= 77)
  // Leaves clear passage width >= 42 voxels (2.625m) all the way up to y = 45!
  for (const zPos of [wallZ0 + 1, wallZ0 + 2, wallZ1 - 2, wallZ1 - 1]) {
    strand(g, [[pierL, 37, zPos], [pierL + 6, 45, zPos]], OAK_DARK[0], 1, 'timber');
    strand(g, [[pierR, 37, zPos], [pierR - 6, 45, zPos]], OAK_DARK[0], 1, 'timber');
    // Secondary diagonal strut fill for solid bracket silhouette
    strand(g, [[pierL, 40, zPos], [pierL + 4, 45, zPos]], OAK_MID[0], 0, 'timber');
    strand(g, [[pierR, 40, zPos], [pierR - 4, 45, zPos]], OAK_MID[0], 0, 'timber');
  }

  // Carved projecting joist tails / corbels under floor overhang (front & rear)
  for (let x = 4; x < W - 4; x += 8) {
    for (const side of [-1, 1]) {
      const zFace = side < 0 ? wallZ0 - 1 : wallZ1 + 1;
      g.box(x, 45, zFace, x + 2, 46, zFace + side * 2, OAK_DARK[1], 'timber');
      g.box(x, 44, zFace, x + 2, 44, zFace + side * 1, OAK_MID[0], 'timber');
    }
  }

  // 4. Skybridge heavy oak sole beams & plank floor (y = 46..49, overhanging z = 7..40)
  for (let x = 0; x < W; x++) {
    for (let z = 7; z <= 40; z++) {
      for (let y = 46; y <= 49; y++) {
        const isEdge = z <= 9 || z >= 38;
        if (y === 49 && !isEdge) {
          g.set(x, y, z, blockPick(OAK_MID, x, y, z, 8, 2, 59), 'timber');
        } else {
          g.set(x, y, z, blockPick(OAK_DARK, x, y, z, 12, 2, 61), 'timber');
        }
      }
    }
  }

  // 5. Timber-framed upper pier tower ends + hollow gallery walls (y = 50..81)
  const bayPosts = [0, 13, 27, 41, 55, 69, 84, 98, 109];
  for (let y = 50; y <= 81; y++) {
    // End walls flush at x = 0..2 and x = W-3..W-1
    for (const xWall of [0, 1, 2, W - 3, W - 2, W - 1]) {
      for (let z = wallZ0; z <= wallZ1; z++) {
        const isBeam = (y >= 50 && y <= 51) || (y >= 60 && y <= 62) || (y >= 79 && y <= 81) || z <= wallZ0 + 2 || z >= wallZ1 - 2;
        if (isBeam) {
          g.set(xWall, y, z, OAK_DARK[(xWall + y) % OAK_DARK.length], 'timber');
        } else {
          g.set(xWall, y, z, plasterXY(z, y, xWall), 'plaster');
        }
      }
    }

    // Front and rear skybridge gallery walls (z = wallZ0..wallZ0+2 and wallZ1-2..wallZ1)
    for (const [zOut, zMid, zIn] of [[wallZ0, wallZ0 + 1, wallZ0 + 2], [wallZ1, wallZ1 - 1, wallZ1 - 2]]) {
      for (let x = 0; x < W; x++) {
        const isPost = bayPosts.some((bp) => x >= bp && x <= bp + 2);
        const isHorizontalBeam = (y >= 50 && y <= 51) || (y >= 60 && y <= 62) || (y >= 79 && y <= 81);
        if (isPost || isHorizontalBeam) {
          g.set(x, y, zOut, OAK_DARK[(x + y) % OAK_DARK.length], 'timber');
          g.set(x, y, zMid, OAK_DARK[1], 'timber');
          g.set(x, y, zIn, OAK_MID[0], 'timber');
        } else if (y >= 52 && y <= 59) {
          // Recessed plaster lower apron panels behind oak truss frame
          g.set(x, y, zMid, plasterXY(x, y, zMid), 'plaster');
          g.set(x, y, zIn, OAK_MID[1], 'timber');
        } else if (y >= 63 && y <= 78) {
          // Recessed translucent glass gallery windows with oak mullions
          const inWindowSpan = (x >= 30 && x <= 83);
          if (inWindowSpan) {
            const isMullionV = (x % 7 === 0);
            const isMullionH = (y === 68 || y === 73);
            if (isMullionV || isMullionH) {
              g.set(x, y, zMid, OAK_DARK[0], 'timber');
            } else {
              g.set(x, y, zMid, GLASS_COOL, 'glass');
            }
          } else {
            // Solid plaster infill on outer pier tower bays
            g.set(x, y, zMid, plasterXY(x, y, zMid), 'plaster');
            g.set(x, y, zIn, OAK_MID[0], 'timber');
          }
        }
      }
    }
  }

  // Heavy diagonal oak truss X-braces across the front & rear lower apron bays (100% connected!)
  for (const zBrace of [wallZ0, wallZ1]) {
    for (let i = 0; i < bayPosts.length - 1; i++) {
      const x0 = bayPosts[i] + 1;
      const x1 = bayPosts[i + 1] + 1;
      strand(g, [[x0, 51, zBrace], [x1, 61, zBrace]], OAK_DARK[0], 0, 'timber');
      strand(g, [[x0, 61, zBrace], [x1, 51, zBrace]], OAK_DARK[1], 0, 'timber');
      // Corner iron gusset bolt accents
      g.set(x0 + 1, 52, zBrace, BRASS_PAL[0], 'brass');
      g.set(x1 - 1, 52, zBrace, BRASS_PAL[0], 'brass');
    }
  }

  // Projecting oak window sills beneath gallery windows
  for (const zSill of [wallZ0 - 1, wallZ1 + 1]) {
    g.box(29, 61, zSill, 84, 62, zSill, OAK_MID[1], 'timber');
  }

  // 6. Sloped Terracotta Tile Gable Roof (running along X, eaves z = 2..45)
  const cz = 23.5;
  const roofPlate = 81;
  const roofRise = 23;
  for (let x = 0; x < W; x++) {
    for (let z = 2; z <= D - 3; z++) {
      const dz = Math.abs(z - cz);
      const t = dz / (cz - 2);
      const hTop = roofPlate + Math.round(roofRise * (1 - t));
      const tileCourse = Math.floor(dz / 3);
      const tileCol = Math.floor((x + (tileCourse & 1) * 3) / 6);
      const isGroove = (x + (tileCourse & 1) * 3) % 6 === 0;
      const tColor = isGroove
        ? TILE_RIDGE[0]
        : TILE_TERRA[Math.floor(hash3(tileCol, tileCourse, 0, 71) * TILE_TERRA.length)];

      // Fill solid sloped tile skin (3 voxels thick for zero leaks)
      for (let y = hTop - 2; y <= hTop; y++) {
        g.set(x, y, z, y === hTop ? tColor : OAK_DARK[0], y === hTop ? 'tile' : 'timber');
      }
      // Subtle scalloped course ridge bump every 3 voxels along slope
      if (Math.floor(dz) % 3 === 0 && dz > 1) {
        g.set(x, hTop + 1, z, TILE_TERRA[tileCol % TILE_TERRA.length], 'tile');
      }
      // Fill gable end walls cleanly up to roof line
      if (x <= 2 || x >= W - 3) {
        for (let y = 80; y < hTop - 2; y++) {
          const isBarge = z <= 5 || z >= D - 6 || y >= hTop - 4;
          g.set(x, y, z, isBarge ? OAK_DARK[0] : plasterXY(z, y, x), isBarge ? 'timber' : 'plaster');
        }
      }
    }
    // Terracotta ridge cap tiles along apex (z = 22..25)
    for (let z = 22; z <= 25; z++) {
      const ry = roofPlate + roofRise + 1;
      g.set(x, ry, z, TILE_RIDGE[Math.floor(x / 5) % TILE_RIDGE.length], 'tile');
      if (z === 23 || z === 24) {
        g.set(x, ry + 1, z, TILE_RIDGE[1], 'tile');
      }
    }
  }

  // Timber gable bargeboards at ends
  for (const bx of [0, W - 1]) {
    for (let z = 2; z <= D - 3; z++) {
      const hTop = roofPlate + Math.round(roofRise * (1 - Math.abs(z - cz) / (cz - 2)));
      g.set(bx, hTop - 1, z, OAK_DARK[1], 'timber');
      g.set(bx, hTop, z, OAK_DARK[0], 'timber');
    }
  }

  // 7. Pair of wrought-iron wall-bracket lanterns mounted on inner pier faces
  // Keeps clear alley width >= 46 voxels (2.875m) at lantern height!
  const mountLantern = (pierX, dir) => {
    const lz = 23;
    // Iron wall plate bolted to stone pier
    g.box(pierX, 34, lz - 1, pierX, 39, lz + 1, IRON_PAL[0], 'iron');
    // Bracket arm extending into alley
    for (let i = 1; i <= 4; i++) {
      g.set(pierX + dir * i, 37, lz, IRON_PAL[1], 'iron');
    }
    strand(g, [[pierX, 34, lz], [pierX + dir * 3, 37, lz]], IRON_PAL[0], 0, 'iron');
    const lx = pierX + dir * 4;
    // Hood + cage + glass + warm emissive_rune core
    g.box(lx - 1, 35, lz - 1, lx + 1, 36, lz + 1, IRON_PAL[0], 'iron');
    for (let y = 31; y <= 34; y++) {
      for (let dx = -1; dx <= 1; dx++) {
        for (let dz = -1; dz <= 1; dz++) {
          if (dx === 0 && dz === 0 && y >= 32 && y <= 33) {
            g.set(lx, y, lz, GLOW_LANTERN, 'emissive_rune');
          } else if (Math.abs(dx) === 1 && Math.abs(dz) === 1) {
            g.set(lx + dx, y, lz + dz, IRON_PAL[0], 'iron');
          } else {
            g.set(lx + dx, y, lz + dz, GLASS_COOL, 'glass');
          }
        }
      }
    }
    g.box(lx - 1, 30, lz - 1, lx + 1, 30, lz + 1, IRON_PAL[0], 'iron');
    g.set(lx, 29, lz, BRASS_PAL[0], 'brass');
  };
  mountLantern(pierL + 1, 1);
  mountLantern(pierR - 1, -1);

  return finish(id, g, ctx, {
    id,
    entryId: id,
    name,
    nameZh,
    category,
    subGroup,
    voxelSizeMeters,
    dryShell: true,
    fluidContainers: Object.freeze([]),
    fluidSources: Object.freeze([]),
    clearanceMeters: Object.freeze({ width: 2.625, height: 2.875, depth: 2.0 }),
  });
}

export function buildVisual(opts = {}) {
  return build(opts);
}

export const entry = Object.freeze({
  id,
  name,
  nameZh,
  category,
  subGroup,
  voxelSizeMeters,
  dryShell: true,
  fluidContainers: Object.freeze([]),
  fluidSources: Object.freeze([]),
  build,
  buildVisual,
});

export default entry;
