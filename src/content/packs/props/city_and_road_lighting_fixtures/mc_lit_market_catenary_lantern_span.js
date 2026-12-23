import { VoxelCraftGrid, buildCraftAssetHandle, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';

export const id = 'mc_lit_market_catenary_lantern_span';
export const entryId = id;
export const category = 'prop';
export const voxelSizeMeters = 0.03125;
export const mountMode = 'ground_minY_0';
export const vfxAnchors = Object.freeze([]);

const MAT_LIST = [
  'stone',
  'ashlar',
  'timber',
  'forged_metal',
  'iron',
  'brass',
  'fabric',
  'glass',
  'emissive_rune',
];

const POST_LEFT_X = 14;
const POST_RIGHT_X = 177;
const CENTER_Z = 14;
const ANCHOR_Y = 156;
const SAG_VOXELS = 13;

function evalCatenaryY(x) {
  const halfSpan = (POST_RIGHT_X - POST_LEFT_X) * 0.5;
  const midX = (POST_LEFT_X + POST_RIGHT_X) * 0.5;
  const norm = (x - midX) / halfSpan;
  const coshMax = Math.cosh(1.15) - 1;
  const coshVal = Math.cosh(1.15 * norm) - 1;
  return ANCHOR_Y - SAG_VOXELS * (1 - coshVal / coshMax);
}

const LANTERN_XS = [40, 68, 95.5, 123, 151];

export const lightSockets = Object.freeze(
  LANTERN_XS.map((lx, idx) => {
    const ropeY = Math.round(evalCatenaryY(lx));
    const coreY = ropeY - 11;
    return Object.freeze({
      id: `lantern_${idx + 1}`,
      position: Object.freeze([
        +((lx - 96) * voxelSizeMeters).toFixed(4),
        +(coreY * voxelSizeMeters).toFixed(4),
        0,
      ]),
      color: 0xffb347,
      intensity: 1.4,
      radius: 4.5,
    });
  })
);

function drawThickRopeSegment(grid, x0, y0, z0, x1, y1, z1, baseHex) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const px = Math.round(x0 + (x1 - x0) * t);
    const py = Math.round(y0 + (y1 - y0) * t);
    const pz = Math.round(z0 + (z1 - z0) * t);
    const twist = ((px + py) % 4) < 2 ? 1.07 : 0.9;
    const col = shadeColorHex(baseHex, twist, 0.08);
    grid.set(px, py, pz, col, 'fabric');
    grid.set(px, py - 1, pz, shadeColorHex(baseHex, 0.86), 'fabric');
    grid.set(px, py, pz + 1, shadeColorHex(baseHex, 0.94), 'fabric');
    grid.set(px, py - 1, pz + 1, shadeColorHex(baseHex, 0.78), 'fabric');
  }
}

function buildSupportPillar(grid, cx, cz, signInward) {
  // Stepped stone footing starting flush at y = 0
  grid.box(cx - 10, 0, cz - 10, cx + 10, 4, cz + 10, (x, y, z) => {
    const edge = Math.abs(x - cx) === 10 || Math.abs(z - cz) === 10;
    return shadeColorHex(0x6e6a64, edge ? 0.88 : 0.98 + ((x + y + z) % 3) * 0.025);
  }, 'stone');

  // Beveled ashlar plinth block
  grid.box(cx - 8, 5, cz - 8, cx + 8, 13, cz + 8, (x, y, z) => {
    const mortar = y === 9 || ((x - cx + 8) % 6 === 0 && y < 9) || ((z - cz + 8) % 6 === 0 && y >= 9);
    return shadeColorHex(mortar ? 0x5c5852 : 0x8d887f, y > 10 ? 1.04 : 0.96);
  }, 'ashlar');

  // Stone cap collar
  grid.box(cx - 9, 14, cz - 9, cx + 9, 16, cz + 9, 0x9b958a, 'ashlar');
  grid.box(cx - 7, 17, cz - 7, cx + 7, 20, cz + 7, 0x7a756c, 'stone');

  // Iron base boot and corner gussets
  grid.box(cx - 5, 21, cz - 5, cx + 5, 27, cz + 5, (x, y, z) => {
    const rivet = y === 24 && (Math.abs(x - cx) === 5 || Math.abs(z - cz) === 5) && (Math.abs(x - cx) + Math.abs(z - cz)) % 2 === 0;
    return rivet ? 0x62666b : 0x2e3136;
  }, 'forged_metal');

  // Chamfered timber column
  for (let y = 22; y <= 162; y += 1) {
    const taper = y > 118 ? 3 : 4;
    for (let dx = -taper; dx <= taper; dx += 1) {
      for (let dz = -taper; dz <= taper; dz += 1) {
        if (Math.abs(dx) === taper && Math.abs(dz) === taper) continue;
        const grain = ((y + dx * 3 + dz * 5) % 9 === 0) ? 0.87 : 1.0 + ((dx + dz) % 2) * 0.03;
        grid.set(cx + dx, y, cz + dz, shadeColorHex(0x6c472c, grain, 0.05), 'timber');
      }
    }
  }

  // Iron binding straps up the timber post
  const strapYs = [46, 82, 118, 144, 159];
  for (const sy of strapYs) {
    const r = sy > 118 ? 4 : 5;
    grid.box(cx - r, sy, cz - r, cx + r, sy + 2, cz + r, (x, y, z) => {
      const hi = y === sy + 1;
      return hi ? 0x4b4f55 : 0x2c2f34;
    }, 'iron');
  }

  // Decorative brass collar ring near top
  grid.box(cx - 4, 162, cz - 4, cx + 4, 164, cz + 4, 0xb88f46, 'brass');
  grid.box(cx - 3, 165, cz - 3, cx + 3, 167, cz + 3, 0x32353b, 'forged_metal');
  grid.box(cx - 1, 168, cz - 1, cx + 1, 170, cz + 1, 0xcfa352, 'brass');

  // Inward-facing iron bracket & scroll brace for catenary anchor
  const armStart = cx + signInward * 3;
  const armEnd = cx + signInward * 11;
  grid.box(armStart, ANCHOR_Y, cz - 1, armEnd, ANCHOR_Y + 2, cz + 2, 0x2c3036, 'forged_metal');
  // Diagonal brace from post at y=144 to arm at x=armEnd - 2*signInward
  const bx0 = cx + signInward * 3;
  const bx1 = armEnd - signInward * 2;
  for (let i = 0; i <= 16; i += 1) {
    const t = i / 16;
    const x = Math.round(bx0 + (bx1 - bx0) * t);
    const y = Math.round(145 + (ANCHOR_Y - 145) * t);
    grid.box(x, y, cz, x + signInward, y + 1, cz + 1, 0x383c42, 'iron');
  }
  // Small decorative ring cleat holding the rope at anchor point
  grid.box(cx + signInward * 2, ANCHOR_Y - 3, cz - 1, cx + signInward * 4, ANCHOR_Y + 3, cz + 2, 0xb38a40, 'brass');
}

function buildHangingLantern(grid, rawX, cz) {
  const lx = Math.round(rawX);
  const ropeY = Math.round(evalCatenaryY(lx));
  const dropLen = 5;
  const capTopY = ropeY - dropLen;

  // Iron attachment collar wrapped around the rope (guarantees solid 26-conn)
  grid.box(lx - 1, ropeY - 2, cz - 1, lx + 1, ropeY + 1, cz + 2, 0x2f3237, 'iron');

  // Vertical iron suspension chain/rod down into lantern bail ring
  for (let y = ropeY - 2; y >= capTopY + 1; y -= 1) {
    const alt = (ropeY - y) % 2 === 0;
    grid.set(lx, y, cz, alt ? 0x3e4248 : 0x2a2d32, 'iron');
    grid.set(lx, y, cz + 1, alt ? 0x2a2d32 : 0x3e4248, 'iron');
  }

  // Brass bail ring and stepped hood cap
  grid.box(lx - 1, capTopY, cz - 1, lx + 1, capTopY + 1, cz + 2, 0xc3994a, 'brass');
  grid.box(lx - 3, capTopY - 1, cz - 3, lx + 3, capTopY - 1, cz + 4, 0x33373d, 'forged_metal');
  grid.box(lx - 4, capTopY - 2, cz - 4, lx + 4, capTopY - 2, cz + 5, 0x2c3035, 'forged_metal');
  grid.box(lx - 5, capTopY - 3, cz - 5, lx + 5, capTopY - 3, cz + 6, 0xba9044, 'brass');

  // Lantern cage body (glass panes + brass corner ribs + warm emissive core)
  const bodyTop = capTopY - 4;
  const bodyBot = capTopY - 12;

  // Warm glowing rune core inside
  grid.box(lx - 2, bodyBot + 1, cz - 1, lx + 2, bodyTop - 1, cz + 2, (x, y) => {
    const hot = y >= bodyBot + 3 && y <= bodyTop - 3 && Math.abs(x - lx) <= 1;
    return hot ? 0xffe49c : 0xffa838;
  }, 'emissive_rune');

  // Glazed outer shell
  for (let y = bodyBot; y <= bodyTop; y += 1) {
    for (let dx = -3; dx <= 3; dx += 1) {
      for (let dz = -3; dz <= 4; dz += 1) {
        const onX = Math.abs(dx) === 3;
        const onZ = dz === -3 || dz === 4;
        if (onX && onZ) {
          grid.set(lx + dx, y, cz + dz, 0xb88f46, 'brass');
        } else if (onX || onZ) {
          const midBar = y === bodyBot + 4;
          if (midBar) {
            grid.set(lx + dx, y, cz + dz, 0x32363c, 'iron');
          } else {
            grid.set(lx + dx, y, cz + dz, 0xf2cfa0, 'glass');
          }
        }
      }
    }
  }

  // Stepped brass base tray and finial tip
  grid.box(lx - 4, bodyBot - 1, cz - 4, lx + 4, bodyBot - 1, cz + 5, 0x2f3339, 'forged_metal');
  grid.box(lx - 3, bodyBot - 2, cz - 3, lx + 3, bodyBot - 2, cz + 4, 0xb88f46, 'brass');
  grid.box(lx - 1, bodyBot - 4, cz - 1, lx + 1, bodyBot - 3, cz + 2, 0x997332, 'brass');
  grid.set(lx, bodyBot - 5, cz, 0xc9a04f, 'brass');
}

export function buildVisual(ctx = {}) {
  const lodLevel = ctx.lodLevel ?? 0;
  const grid = new VoxelCraftGrid(192, 174, 30, {
    voxelSizeMeters,
    materialKeys: MAT_LIST,
  });

  // Build twin timber-and-stone cross-street posts
  buildSupportPillar(grid, POST_LEFT_X, CENTER_Z, 1);
  buildSupportPillar(grid, POST_RIGHT_X, CENTER_Z, -1);

  // String taut catenary fabric rope between posts
  const segCount = 36;
  const startX = POST_LEFT_X + 3;
  const endX = POST_RIGHT_X - 3;
  for (let s = 0; s < segCount; s += 1) {
    const x0 = startX + ((endX - startX) * s) / segCount;
    const x1 = startX + ((endX - startX) * (s + 1)) / segCount;
    const y0 = evalCatenaryY(x0);
    const y1 = evalCatenaryY(x1);
    drawThickRopeSegment(grid, x0, y0, CENTER_Z, x1, y1, CENTER_Z, 0x9e825a);
  }

  // Hang 5 warm glazed lanterns evenly along the catenary curve
  for (const lx of LANTERN_XS) {
    buildHangingLantern(grid, lx, CENTER_Z);
  }

  return buildCraftAssetHandle(id, grid, {
    lodLevel,
    pivotOrigin: 'feet_bottom_center',
  });
}

export const build = buildVisual;
export default buildVisual;

export const entry = Object.freeze({
  id,
  entryId,
  category,
  voxelSizeMeters,
  mountMode,
  lightSockets,
  vfxAnchors,
  buildVisual,
  build,
});
