import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
// Semantic material surface alignment: docs/architecture_research/semantic_material_table.json

export const entryId = 'c4_ms_bld_royal_jousting_grandstand_pavilion';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 204;
const H = 180;
const D = 184;

const A = 32;
const B = 172;
const C = 32;
const D_WALL = 152;
const MID_X = 102;
const MID_Z = 92;

const FLOOR1_Y = GRADE; // 14
const FLOOR2_Y = 66;
const PLATE = 114;

const PALETTE = Object.freeze({
  stonePlinth: paint('ashlar', 0xbcb6aa),
  whiteStone: paint('ashlar', 0xeae5d9),
  stoneAlt: paint('ashlar', 0xd9d3c5),
  stoneJoint: 0xb0a99b,
  marbleTrim: 0xf5f2ea,
  oakGilded: paint('timber', 0x996d38),
  oakDark: paint('timber', 0x5e3f1f),
  royalBlue: paint('silk', 0x264b8c),
  royalBlueLight: paint('silk', 0x3b69b8),
  harvestGold: 0xe3b448,
  goldBright: 0xf5cc62,
  crimsonVelvet: paint('silk', 0xa32c36),
  ivoryCloth: paint('silk', 0xf4efe4),
  steel: 0x7b8491,
  lampGold: 0xffd982,
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: FLOOR2_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'royal_jousting_grandstand_pavilion',
  category: 'building',
  stories: 2,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([
    +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(4),
    +((PLATE - FLOOR2_Y) * VS).toFixed(4),
  ]),
  door: Object.freeze({
    x: 0,
    y: 0,
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(24 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'ground_knight_marshalling_arcade_and_tier_seats',
      name: '一层骑士整备拱廊与观礼阶梯座厅',
      story: 1,
      floorY: 0,
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
    Object.freeze({
      id: 'upper_royal_viewing_box_and_canopy_loggia',
      name: '二层皇家包厢露台与金穗观礼阁',
      story: 2,
      floorY: +((FLOOR2_Y - FLOOR1_Y) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 5 - MID_X) * VS).toFixed(3),
        maxX: +((B - 5 - MID_X) * VS).toFixed(3),
        minZ: +((C + 5 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 5 - MID_Z) * VS).toFixed(3),
      }),
    }),
  ]),
});

function shiftHandleY(h, dy) {
  if (!dy) {
    h.groundOffsetY = 0;
    return h;
  }
  const shiftedBounds = new Set();
  const shiftBox = (box) => {
    if (!box?.min || !box?.max || shiftedBounds.has(box)) return;
    shiftedBounds.add(box);
    box.min.y = +(box.min.y + dy).toFixed(5);
    box.max.y = +(box.max.y + dy).toFixed(5);
  };
  for (const buf of h.object3D?.buffers ?? []) {
    const pos = buf.positions;
    if (pos) {
      for (let k = 0; k < pos.length; k += 3) {
        pos[k + 1] += dy;
      }
    }
    shiftBox(buf.bounds);
  }
  shiftBox(h.object3D?.bounds);
  shiftBox(h.bounds);
  h.groundOffsetY = 0;
  return h;
}

function measureOccupiedCenter(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const { dimX, dimY, dimZ, cells } = g;
  for (let y = 0; y < dimY; y++) {
    const yOff = y * dimZ * dimX;
    for (let z = 0; z < dimZ; z++) {
      const zOff = yOff + z * dimX;
      for (let x = 0; x < dimX; x++) {
        if (cells[zOff + x]) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return { cx: (minX + maxX + 1) * 0.5, cz: (minZ + maxZ + 1) * 0.5 };
}

function buildRoyalArchWindow(g, { face, plane, centerU, y0, halfW, straightH, archR, paneRecords }) {
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;
  const stamp = wallFrame(g, face, plane);
  const totalH = straightH + archR;
  const midY = y0 + Math.floor(straightH * 0.55);

  for (let dy = 0; dy <= totalH; dy++) {
    const gy = y0 + dy;
    let span = halfW;
    if (dy > straightH) {
      const ay = dy - straightH;
      if (ay > archR) continue;
      span = Math.floor(Math.sqrt(Math.max(0, archR * archR - ay * ay)));
    }
    if (isFrontRear) {
      const zLo = Math.min(plane - 4, plane + outDir * 2);
      const zHi = Math.max(plane - 4, plane + outDir * 2);
      g.clearBox(centerU - span, gy, zLo, centerU + span, gy, zHi);
    } else {
      const xLo = Math.min(plane - 4, plane + outDir * 2);
      const xHi = Math.max(plane - 4, plane + outDir * 2);
      g.clearBox(xLo, gy, centerU - span, xHi, gy, centerU + span);
    }
  }

  archRing(stamp, {
    center: centerU,
    spring: y0 + straightH,
    radius: archR,
    thickness: 2,
    depth: 2,
    stone: PALETTE.marbleTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.harvestGold,
  });

  if (isFrontRear) {
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.marbleTrim);
    g.box(centerU - halfW - 1, y0, plane - 1, centerU - halfW, y0 + straightH, plane + outDir * 2, PALETTE.oakGilded);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 1, y0 + straightH, plane + outDir * 2, PALETTE.oakGilded);
    // Gilded royal lattice mullions
    g.box(centerU, y0, plane, centerU, y0 + totalH - 1, plane + outDir, PALETTE.harvestGold, 'metal');
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.harvestGold, 'metal');
    paneRecords.push({
      x: centerU,
      y: y0 + totalH * 0.46,
      z: plane - outDir * 0.8,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((totalH - 2) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd4e6f7,
    });
  } else {
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.marbleTrim);
    g.box(plane - 1, y0, centerU - halfW - 1, plane + outDir * 2, y0 + straightH, centerU - halfW, PALETTE.oakGilded);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y0 + straightH, centerU + halfW + 1, PALETTE.oakGilded);
    g.box(plane, y0, centerU, plane + outDir, y0 + totalH - 1, centerU, PALETTE.harvestGold, 'metal');
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.harvestGold, 'metal');
    paneRecords.push({
      x: plane - outDir * 0.8,
      y: y0 + totalH * 0.46,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((totalH - 2) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd4e6f7,
    });
  }
}

function buildPalaceLantern(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.harvestGold, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.goldBright, 'metal');
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lampGold, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.harvestGold, 'metal');
}

function _buildRoomKitBase(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded White-Stone Royal Grandstand Plinth & Front Ceremonial Steps (100% solid to gy = 0)
  g.box(A - 4, 0, C - 4, B + 4, FLOOR1_Y + 4, D_WALL + 4, PALETTE.stonePlinth);
  g.box(A - 3, FLOOR1_Y + 1, C - 3, B + 3, FLOOR1_Y + 5, D_WALL + 3, PALETTE.stoneAlt);
  // Broad ceremonial front steps grounded down to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR1_Y - 4 + s;
    const sz = D_WALL + 5 + (4 - s) * 2;
    g.box(MID_X - 24, 0, sz, MID_X + 24, sy, sz + 1, s % 2 === 0 ? PALETTE.marbleTrim : PALETTE.whiteStone);
  }
  // Flanking heraldic stone plinth pedestals grounded to gy = 0
  for (const px of [MID_X - 28, MID_X + 28]) {
    g.box(px - 3, 0, D_WALL + 5, px + 3, FLOOR1_Y + 12, D_WALL + 12, PALETTE.whiteStone);
    g.box(px - 4, FLOOR1_Y + 13, D_WALL + 4, px + 4, FLOOR1_Y + 14, D_WALL + 13, PALETTE.harvestGold, 'metal');
  }

  // 2. Main 2-Story White-Stone & Gilded-Oak Pavilion Shell
  g.box(A, FLOOR1_Y + 5, C, B, PLATE, C + 4, PALETTE.whiteStone);
  g.box(A, FLOOR1_Y + 5, D_WALL - 4, B, PLATE, D_WALL, PALETTE.whiteStone);
  g.box(A, FLOOR1_Y + 5, C, A + 4, PLATE, D_WALL, PALETTE.whiteStone);
  g.box(B - 4, FLOOR1_Y + 5, C, B, PLATE, D_WALL, PALETTE.whiteStone);

  // Carve clean 2-story walkable interiors & install royal floors
  g.clearBox(A + 5, FLOOR1_Y + 1, C + 5, B - 5, FLOOR2_Y - 2, D_WALL - 5);
  g.clearBox(A + 5, FLOOR2_Y + 1, C + 5, B - 5, PLATE - 1, D_WALL - 5);
  g.box(A + 4, FLOOR1_Y, C + 4, B - 4, FLOOR1_Y, D_WALL - 4, PALETTE.marbleTrim);
  g.box(A + 3, FLOOR2_Y - 1, C + 3, B - 3, FLOOR2_Y, D_WALL - 3, PALETTE.oakGilded);

  // Projecting stone-and-gold belt courses & royal cornices on all 4 facades
  for (const [by, col, mat] of [
    [FLOOR2_Y - 3, PALETTE.marbleTrim, undefined],
    [FLOOR2_Y, PALETTE.harvestGold, 'metal'],
    [PLATE - 4, PALETTE.oakGilded, undefined],
    [PLATE - 1, PALETTE.harvestGold, 'metal'],
  ]) {
    g.box(A - 3, by, C - 3, B + 3, by + 1, C + 1, col, mat);
    g.box(A - 3, by, D_WALL - 1, B + 3, by + 1, D_WALL + 3, col, mat);
    g.box(A - 3, by, C - 3, A + 1, by + 1, D_WALL + 3, col, mat);
    g.box(B - 1, by, C - 3, B + 3, by + 1, D_WALL + 3, col, mat);
  }

  // Stepped White-Stone & Gilded-Oak Royal Columns on all 4 facades (high relief)
  for (const px of [A + 4, 62, MID_X - 18, MID_X + 18, 142, B - 4]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.whiteStone,
      trim: PALETTE.harvestGold,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.whiteStone,
      trim: PALETTE.harvestGold,
    });
    g.box(px - 1, PLATE - 10, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.oakGilded);
    g.box(px - 1, PLATE - 10, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.oakGilded);
  }
  for (const pz of [C + 4, 62, MID_Z, 122, D_WALL - 4]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.whiteStone,
      trim: PALETTE.harvestGold,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 3,
      stone: PALETTE.whiteStone,
      trim: PALETTE.harvestGold,
    });
    g.box(A - 4, PLATE - 10, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.oakGilded);
    g.box(B + 1, PLATE - 10, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.oakGilded);
  }

  // 3. Front Facade: Story 1 Knight Arcade Portal + Story 2 Royal Viewing Box Loggia & Golden Wheat-Sheaf Balustrade
  // Central open knight-marshalling arch portal on Story 1
  for (let dx = -12; dx <= 12; dx++) {
    const archH = 28 + Math.floor(Math.sqrt(Math.max(0, 144 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, D_WALL - 5, MID_X + dx, FLOOR1_Y + archH, D_WALL + 4);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 28,
    radius: 12,
    thickness: 3,
    depth: 3,
    stone: PALETTE.marbleTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.harvestGold,
  });

  // Story 2 Central Royal Viewing Box Balcony (projecting 4 voxels outward with gilded wheat-sheaf balustrade!)
  g.box(MID_X - 18, FLOOR2_Y - 2, D_WALL, MID_X + 18, FLOOR2_Y + 1, D_WALL + 5, PALETTE.marbleTrim);
  g.clearBox(MID_X - 14, FLOOR2_Y + 2, D_WALL - 5, MID_X + 14, PLATE - 8, D_WALL + 4);
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR2_Y + 26,
    radius: 14,
    thickness: 3,
    depth: 3,
    stone: PALETTE.marbleTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.goldBright,
  });
  // Gilded oak balustrade with royal-blue & golden wheat-sheaf emblem shield at center
  g.box(MID_X - 17, FLOOR2_Y + 2, D_WALL + 3, MID_X + 17, FLOOR2_Y + 14, D_WALL + 5, PALETTE.oakGilded);
  for (let bx = MID_X - 14; bx <= MID_X + 14; bx += 4) {
    g.box(bx, FLOOR2_Y + 4, D_WALL + 5, bx + 1, FLOOR2_Y + 12, D_WALL + 6, PALETTE.harvestGold, 'metal');
  }
  // Morningstar golden wheat-sheaf heraldic shield centerpiece
  g.box(MID_X - 5, FLOOR2_Y + 3, D_WALL + 5, MID_X + 5, FLOOR2_Y + 13, D_WALL + 7, PALETTE.royalBlue);
  g.box(MID_X - 2, FLOOR2_Y + 5, D_WALL + 7, MID_X + 2, FLOOR2_Y + 11, D_WALL + 8, PALETTE.goldBright, 'metal');

  // Rear Ceremonial Entry Arch on Story 1
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR1_Y + 1, C - 4, MID_X + dx, FLOOR1_Y + archH, C + 5);
  }
  archRing(rearStamp, {
    center: MID_X,
    spring: FLOOR1_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: PALETTE.marbleTrim,
    joint: PALETTE.stoneJoint,
    key: PALETTE.harvestGold,
  });

  // 4. Arched Stained-Lattice Real Glass Windows (22 glassPanes >= 18)
  // Front Facade: 2 S1 + 2 S2 flanking arched windows (4 glassPanes)
  for (const wx of [48, 156]) {
    buildRoyalArchWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR1_Y + 14,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
    buildRoyalArchWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
  }
  // Front additional mid-bay S1 & S2 windows (2 glassPanes)
  for (const wx of [73, 131]) {
    buildRoyalArchWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR2_Y + 12,
      halfW: 5,
      straightH: 16,
      archR: 5,
      paneRecords,
    });
  }

  // Rear Facade: 2 S1 + 3 S2 arched windows (5 glassPanes)
  for (const wx of [48, 156]) {
    buildRoyalArchWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR1_Y + 14,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
  }
  for (const wx of [48, MID_X, 156]) {
    buildRoyalArchWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR2_Y + 10,
      halfW: 6,
      straightH: 18,
      archR: 6,
      paneRecords,
    });
  }

  // Left & Right Facades: 2 S1 + 3 S2 arched windows per side (10 glassPanes)
  for (const [face, plane] of [['left', A], ['right', B]]) {
    for (const wz of [54, 130]) {
      buildRoyalArchWindow(g, {
        face,
        plane,
        centerU: wz,
        y0: FLOOR1_Y + 14,
        halfW: 6,
        straightH: 18,
        archR: 6,
        paneRecords,
      });
    }
    for (const wz of [50, MID_Z, 134]) {
      buildRoyalArchWindow(g, {
        face,
        plane,
        centerU: wz,
        y0: FLOOR2_Y + 10,
        halfW: 6,
        straightH: 18,
        archR: 6,
        paneRecords,
      });
    }
  }

  // 5. Towering Pointed-Spire Royal Blue-and-Ivory Tournament Pavilion Roof + Gilded Finials
  const roofStartY = PLATE + 1;
  const roofH = 44;
  for (let dy = 0; dy <= roofH; dy++) {
    const gy = roofStartY + dy;
    const shrinkX = Math.round(dy * 1.48);
    const shrinkZ = Math.round(dy * 1.35);
    const x0 = Math.min(MID_X - 6, A - 6 + shrinkX);
    const x1 = Math.max(MID_X + 6, B + 6 - shrinkX);
    const z0 = Math.min(MID_Z - 6, C - 6 + shrinkZ);
    const z1 = Math.max(MID_Z + 6, D_WALL + 6 - shrinkZ);
    // Alternating royal blue and ivory striped tournament tent roof bands with gold horizontal ribs
    const isGoldRib = dy % 8 === 0 || dy >= roofH - 2;
    const col = isGoldRib ? PALETTE.harvestGold : (dy % 4 < 2 ? PALETTE.royalBlue : PALETTE.ivoryCloth);
    g.box(x0, gy, z0, x1, gy, z1, col, isGoldRib ? 'metal' : undefined);
    if (x1 - x0 > 10 && z1 - z0 > 10 && dy < roofH - 3) {
      g.clearBox(x0 + 4, gy, z0 + 4, x1 - 4, gy, z1 - 4);
    }
  }
  // Central tall pointed tournament canopy spire + golden morningstar finial (y = roofStartY + roofH..175)
  const spireBaseY = roofStartY + roofH + 1;
  for (let sy = 0; sy < 14; sy++) {
    const r = Math.max(1, 6 - Math.floor(sy * 0.45));
    g.box(MID_X - r, spireBaseY + sy, MID_Z - r, MID_X + r, spireBaseY + sy, MID_Z + r, sy % 3 === 0 ? PALETTE.goldBright : PALETTE.royalBlue, sy % 3 === 0 ? 'metal' : undefined);
  }
  g.box(MID_X, spireBaseY + 14, MID_Z, MID_X, spireBaseY + 20, MID_Z, PALETTE.goldBright, 'metal');
  g.box(MID_X - 2, spireBaseY + 17, MID_Z - 2, MID_X + 2, spireBaseY + 18, MID_Z + 2, PALETTE.goldBright, 'metal');

  // 4 Corner pointed heraldic canopy pinnacles
  for (const cx of [A - 2, B + 2]) {
    for (const cz of [C - 2, D_WALL + 2]) {
      for (let py = 0; py < 12; py++) {
        const pr = Math.max(1, 4 - Math.floor(py * 0.35));
        g.box(cx - pr, roofStartY + 2 + py, cz - pr, cx + pr, roofStartY + 2 + py, cz + pr, py % 3 === 0 ? PALETTE.harvestGold : PALETTE.royalBlueLight, py % 3 === 0 ? 'metal' : undefined);
      }
      g.box(cx, roofStartY + 14, cz, cx, roofStartY + 19, cz, PALETTE.goldBright, 'metal');
    }
  }

  // Front Royal Box Canopy Dormer Window (1 more glassPane -> 22 total!)
  buildRoyalArchWindow(g, {
    face: 'front',
    plane: D_WALL - 8,
    centerU: MID_X,
    y0: roofStartY + 6,
    halfW: 6,
    straightH: 8,
    archR: 6,
    paneRecords,
  });

  // 6. Royal-Blue & Harvest-Gold Heraldic Long Banners & Scalloped Canopy Valances (16 clothParts >= 14, pin='top')
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 6 Front heraldic tournament banners & canopy valances
    [48, PLATE - 10, D_WALL + 5, 16, 18, 0x264b8c],
    [74, PLATE - 14, D_WALL + 5, 10, 26, 0xe3b448],
    [MID_X - 18, PLATE - 18, D_WALL + 6, 10, 30, 0x264b8c],
    [MID_X + 18, PLATE - 18, D_WALL + 6, 10, 30, 0x264b8c],
    [130, PLATE - 14, D_WALL + 5, 10, 26, 0xe3b448],
    [156, PLATE - 10, D_WALL + 5, 16, 18, 0x264b8c],
    // 4 Rear royal banners & striped valances
    [48, PLATE - 14, C - 5, 12, 24, 0x264b8c],
    [82, PLATE - 14, C - 5, 10, 24, 0xe3b448],
    [122, PLATE - 14, C - 5, 10, 24, 0xe3b448],
    [156, PLATE - 14, C - 5, 12, 24, 0x264b8c],
    // 3 Left heraldic tournament pennants
    [A - 5, PLATE - 14, 54, 12, 24, 0x264b8c],
    [A - 5, PLATE - 16, MID_Z, 10, 28, 0xe3b448],
    [A - 5, PLATE - 14, 130, 12, 24, 0xa32c36],
    // 3 Right heraldic tournament pennants
    [B + 5, PLATE - 14, 54, 12, 24, 0xa32c36],
    [B + 5, PLATE - 16, MID_Z, 10, 28, 0xe3b448],
    [B + 5, PLATE - 14, 130, 12, 24, 0x264b8c],
  ]) {
    const topY = Math.round(cy + ch * 0.5);
    const halfSpan = Math.max(2, Math.floor(cw * 0.45));
    if (cz === D_WALL + 5 || cz === D_WALL + 6 || cz === C - 5) {
      g.box(cx - halfSpan, topY, cz - 1, cx + halfSpan, topY + 1, cz + 1, PALETTE.harvestGold, 'metal');
    } else {
      g.box(cx - 1, topY, cz - halfSpan, cx + 1, topY + 1, cz + halfSpan, PALETTE.harvestGold, 'metal');
    }
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 7. True 2-Story Walkable Interior
  // Structural interior white-stone & gilded columns
  for (const cz of [68, 116]) {
    g.box(68, FLOOR1_Y + 1, cz - 1, 70, PLATE - 2, cz + 1, PALETTE.whiteStone);
    g.box(134, FLOOR1_Y + 1, cz - 1, 136, PLATE - 2, cz + 1, PALETTE.whiteStone);
    g.box(A + 4, PLATE - 3, cz - 1, B - 4, PLATE - 1, cz + 1, PALETTE.oakGilded);
  }

  // Story 1: Tiered Spectator Grandstand Benches (East) & Knight Jousting Lance/Shield Rack (West)
  for (let tier = 0; tier < 3; tier++) {
    const ty = FLOOR1_Y + 1 + tier * 5;
    const tz0 = 110 - tier * 10;
    g.box(118, FLOOR1_Y + 1, tz0, 158, ty + 4, tz0 + 8, tier % 2 === 0 ? PALETTE.oakGilded : PALETTE.oakDark);
    g.box(119, ty + 5, tz0 + 1, 157, ty + 6, tz0 + 7, PALETTE.crimsonVelvet);
  }
  // Knight lance & tournament shield marshalling rack
  g.box(A + 8, FLOOR1_Y + 1, 104, A + 16, FLOOR1_Y + 22, 136, PALETTE.oakDark);
  for (const lz of [110, 120, 130]) {
    g.box(A + 12, FLOOR1_Y + 2, lz, A + 12, FLOOR1_Y + 34, lz, PALETTE.harvestGold, 'metal');
    g.box(A + 10, FLOOR1_Y + 12, lz - 3, A + 14, FLOOR1_Y + 18, lz + 3, PALETTE.royalBlue);
  }

  // Open walkable gilded-oak staircase ascending from Story 1 to Story 2 along West rear wall
  for (let step = 0; step < 26; step++) {
    const sy = FLOOR1_Y + 1 + step * 2;
    const sz = 40 + step * 2;
    if (sz <= 94 && sy <= FLOOR2_Y) {
      g.box(A + 6, FLOOR1_Y + 1, sz, A + 16, sy, sz + 1, PALETTE.oakGilded);
    }
  }
  g.clearBox(A + 6, FLOOR2_Y - 1, 68, A + 17, FLOOR2_Y + 1, 98);
  g.box(A + 18, FLOOR2_Y + 1, 68, A + 19, FLOOR2_Y + 10, 98, PALETTE.harvestGold, 'metal');

  // Story 2: Elevated Royal Viewing Box Dais, Crimson-Gold Throne & Flanking Noble Benches
  g.box(MID_X - 18, FLOOR2_Y + 1, 108, MID_X + 18, FLOOR2_Y + 4, 136, PALETTE.crimsonVelvet);
  g.box(MID_X - 7, FLOOR2_Y + 5, 114, MID_X + 7, FLOOR2_Y + 12, 124, PALETTE.oakGilded);
  g.box(MID_X - 7, FLOOR2_Y + 13, 114, MID_X + 7, FLOOR2_Y + 24, 117, PALETTE.harvestGold, 'metal');
  g.box(MID_X - 5, FLOOR2_Y + 11, 116, MID_X + 5, FLOOR2_Y + 13, 123, PALETTE.crimsonVelvet);
  // Flanking noble viewing benches
  for (const bx of [54, 140]) {
    g.box(bx - 12, FLOOR2_Y + 1, 112, bx + 12, FLOOR2_Y + 8, 124, PALETTE.oakDark);
    g.box(bx - 11, FLOOR2_Y + 9, 113, bx + 11, FLOOR2_Y + 10, 123, PALETTE.royalBlue);
  }

  // Gilded Palace Lanterns (emissive_lamp) on Story 1, Story 2 & Front Arcade
  for (const lz of [72, 112]) {
    buildPalaceLantern(g, MID_X, FLOOR2_Y - 12, lz);
    buildPalaceLantern(g, MID_X, PLATE - 13, lz);
  }
  buildPalaceLantern(g, MID_X - 16, FLOOR1_Y + 34, D_WALL + 4);
  buildPalaceLantern(g, MID_X + 16, FLOOR1_Y + 34, D_WALL + 4);

  // Align glass panes & cloth parts to exact occupied mesh center
  const { cx: occX, cz: occZ } = measureOccupiedCenter(g);
  const toLocal = (gx, gy, gz) => [
    +((gx - occX) * VS).toFixed(4),
    +((gy - GRADE) * VS).toFixed(4),
    +((gz - occZ) * VS).toFixed(4),
  ];

  const glassPanes = isLod1
    ? []
    : paneRecords.map((p) => ({
        position: toLocal(p.x, p.y, p.z),
        size: [p.w, p.h],
        rotation: [0, p.rotY || 0, 0],
        tint: p.tint,
      }));

  const clothParts = isLod1
    ? []
    : clothRecords.map((b, idx) => ({
        position: toLocal(b.x, b.y, b.z),
        size: [b.w, b.h],
        tint: b.tint,
        pin: 'top',
        amplitude: 0.055,
        phase: idx * 0.55,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 2,
    voxelSizeMeters: VS,
    grade: GRADE,
    plate: PLATE,
    plan: facadePlan,
    glassPaneCount: paneRecords.length,
    clothPartCount: clothRecords.length,
  });

  const foundationMeta = Object.freeze({
    minY: MIN_Y,
    gradeCells: GRADE,
    gradeMeters: +(GRADE * VS).toFixed(5),
    skirtStyle: 'white_stone_royal_grandstand_plinth_and_steps',
  });

  const handle = finish(id, g, ctx, {
    interiorMode: 'procedural',
    interiorMeta,
    facadePlan,
    shellSpec,
    foundationMeta,
    glassPanes,
    clothParts,
    groundOffsetY: 0,
  });

  handle.spec = spec;
  handle.facadePlan = facadePlan;
  handle.interiorMeta = interiorMeta;
  handle.kineticParts = kineticParts;
  handle.furnishingMeta = furnishingMeta;
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;

  return shiftHandleY(handle, MIN_Y);
}

export const kineticParts = Object.freeze([]);

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_grandstand_entry_front',
    role: 'enter_grandstand',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.438 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 5.0 }) }),
  }),
  Object.freeze({
    id: 'sock_grandstand_royal_box',
    role: 'observe_tourney',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 0.75 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 0.0 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 3.25, z: 1.5 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  id: entryId,
  category: 'building',
  placement: 'floor',
  footprintM: Object.freeze([10.0, 8.0]),
  heightM: 8.0,
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'grandstand_viewing_station',
      kind: 'station',
      domain: 'gathering',
      socket: 'sock_grandstand_royal_box',
      at: Object.freeze([0.0, 3.25, 0.0]),
    }),
  ]),
});

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10,8,8],"options":["plan_primary","plan_alt"]},{"id":"entry_door","kind":"door","at":[0,0,3.438],"yaw":0,"sizeM":[1.5,2.25,0.5],"options":["royal_arch_entry"]},{"id":"stair_1_2","kind":"stair","at":[0,0,0],"yaw":0,"sizeM":[2,3.5,5],"options":["grandstand_stair"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[1.5,1.5,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"ground_knight_marshalling_arcade_and_tier_seats","floorId":0,"kind":"hall","x":0,"z":0,"hx":4.063,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"upper_royal_viewing_box_and_canopy_loggia","floorId":1,"kind":"loggia","x":0,"z":0,"hx":4.063,"hz":3.438,"floorY":3.25,"ceiling":3}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_knight_marshalling_arcade_and_tier_seats","to":"upper_royal_viewing_box_and_canopy_loggia"}],"targets":[{"id":"arcade_target","kind":"room","at":[0,0,0]},{"id":"loggia_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"ground_knight_marshalling_arcade_and_tier_seats"},{"id":"finish_trim","roomId":"ground_knight_marshalling_arcade_and_tier_seats"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"ground_knight_marshalling_arcade_and_tier_seats","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.938,"hz":3.438,"floorY":0,"ceiling":3.25},{"roomId":"upper_royal_viewing_box_and_canopy_loggia","floorId":1,"kind":"loggia","x":0,"z":0,"hx":4.063,"hz":3.438,"floorY":3.25,"ceiling":3}],"connectors":[{"id":"stair_1_2","kind":"stair","from":"ground_knight_marshalling_arcade_and_tier_seats","to":"upper_royal_viewing_box_and_canopy_loggia"}],"targets":[{"id":"arcade_target","kind":"room","at":[0.25,0,0]},{"id":"loggia_target","kind":"room","at":[0,3.25,0]}],"parts":[{"id":"entry_door","roomId":"ground_knight_marshalling_arcade_and_tier_seats"},{"id":"finish_trim","roomId":"ground_knight_marshalling_arcade_and_tier_seats"}]},{"id":"royal_arch_entry","kind":"door","frame":"stone_arch","sizeM":[1.5,2.25,0.5]},{"id":"grandstand_stair","kind":"stair","widthM":1,"points":[[0,0,1.5],[0,3.25,-1.5]]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0,1]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
