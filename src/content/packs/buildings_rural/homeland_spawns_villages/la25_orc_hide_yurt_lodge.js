import { archRing, steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';
// Semantic materials (docs/architecture_research/semantic_material_table.json): 1-voxel per-voxel paint() sampling
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c6_homeland_orc_hide_yurt_lodge';

const VS = 1 / 16; // 0.0625 m
const GRADE = 14;
const MIN_Y = -(GRADE * VS); // -0.875 m

const W = 196;
const H = 152;
const D = 196;

const A = 34;
const B = 162;
const C = 34;
const D_WALL = 162;
const MID_X = 98;
const MID_Z = 98;

const FLOOR_Y = 16;
const MID_Y = 48;
const PLATE = 82;

const PALETTE = Object.freeze({
  earthDark: paint('ashlar', 0x57483b), // packed_steppe_earth
  rubbleDark: paint('ashlar', 0x5c5a55), // dark_rubble_plinth
  rubbleMid: paint('ashlar', 0x7a766d), // dressed_rubble_ring
  rubbleLight: 0x999386, // light_stone_coping
  timberDark: paint('timber', 0x4a311e), // heavy_lodge_timber
  timberMid: paint('timber', 0x6e4a2d), // structural_pine_pole
  timberWarm: 0x8f623c, // warm_timber_frame
  hideLight: 0xc9a373, // stretched_steppe_hide
  hideMid: 0xa87d4f, // tanned_yurt_hide
  hideDark: 0x7d5735, // oiled_hide_seam
  hideRed: 0x8f4330, // dyed_crimson_hide
  furPale: 0xd9cbb6, // pale_pelt_trim
  furBrown: 0x6b4b32, // brown_pelt_trim
  boneIvory: 0xe6decb, // bleached_beast_bone
  boneShade: 0xc7bba3, // weathered_bone_brace
  warPaintRed: 0xa8362a, // tribal_red_pigment
  warPaintOchre: 0xd1983b, // ochre_totem_pigment
  ironDark: 0x33363b, // forged_iron_strap
  ironSteel: 0x6a7078, // hammered_steel_ring
  lamp: 0xffc663, // emissive_lamp
});

export const facadePlan = Object.freeze({
  a: A,
  b: B,
  c: C,
  d: D_WALL,
  mid: MID_Y,
  grade: GRADE,
  plate: PLATE,
});

export const spec = Object.freeze({
  id: entryId,
  shortName: 'orc_hide_yurt_lodge',
  category: 'building',
  stories: 1,
  voxelSizeMeters: VS,
  grade: GRADE,
  plate: PLATE,
  plan: Object.freeze([A, B, C, D_WALL]),
  minY: MIN_Y,
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([+((PLATE - FLOOR_Y) * VS).toFixed(4)]),
  door: Object.freeze({
    x: 0,
    y: +((FLOOR_Y - GRADE) * VS).toFixed(4),
    z: +((D_WALL - MID_Z) * VS).toFixed(4),
    widthMeters: +(20 * VS).toFixed(4),
    heightMeters: +(36 * VS).toFixed(4),
  }),
  rooms: Object.freeze([
    Object.freeze({
      id: 'central_hearth_yurt_living_hall',
      name: '兽皮毡庐中央火塘起居大厅',
      story: 1,
      floorY: +((FLOOR_Y - GRADE) * VS).toFixed(3),
      bounds: Object.freeze({
        minX: +((A + 8 - MID_X) * VS).toFixed(3),
        maxX: +((B - 8 - MID_X) * VS).toFixed(3),
        minZ: +((C + 8 - MID_Z) * VS).toFixed(3),
        maxZ: +((D_WALL - 8 - MID_Z) * VS).toFixed(3),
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

function buildHornFramedWindow(g, { face, plane, centerU, y0, halfW, height, paneRecords }) {
  const y1 = y0 + height;
  const midY = Math.floor((y0 + y1) * 0.5);
  const isFrontRear = face === 'front' || face === 'rear';
  const outDir = face === 'front' || face === 'right' ? 1 : -1;

  if (isFrontRear) {
    const zMin = Math.min(plane - 4, plane + outDir * 2);
    const zMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(centerU - halfW, y0, zMin, centerU + halfW, y1, zMax);
    // Heavy rough-hewn timber frame + bone-horn sill and lintel
    g.box(centerU - halfW - 2, y0 - 2, plane - 1, centerU + halfW + 2, y0 - 1, plane + outDir * 3, PALETTE.timberDark);
    g.box(centerU - halfW - 3, y1 + 1, plane - 1, centerU + halfW + 3, y1 + 3, plane + outDir * 3, PALETTE.timberMid);
    g.box(centerU - halfW - 3, y1 + 2, plane + outDir * 3, centerU - halfW - 1, y1 + 4, plane + outDir * 4, PALETTE.boneIvory);
    g.box(centerU + halfW + 1, y1 + 2, plane + outDir * 3, centerU + halfW + 3, y1 + 4, plane + outDir * 4, PALETTE.boneIvory);
    g.box(centerU - halfW - 2, y0, plane - 1, centerU - halfW, y1, plane + outDir * 2, PALETTE.timberDark);
    g.box(centerU + halfW, y0, plane - 1, centerU + halfW + 2, y1, plane + outDir * 2, PALETTE.timberDark);
    // Bone/timber cross mullions
    g.box(centerU, y0, plane, centerU, y1, plane + outDir, PALETTE.boneShade);
    g.box(centerU - halfW, midY, plane, centerU + halfW, midY, plane + outDir, PALETTE.boneShade);
    paneRecords.push({
      x: centerU,
      y: (y0 + y1) * 0.5,
      z: plane + outDir * 0.2,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: 0,
      tint: 0xd6c7a8,
    });
  } else {
    const xMin = Math.min(plane - 4, plane + outDir * 2);
    const xMax = Math.max(plane - 4, plane + outDir * 2);
    g.clearBox(xMin, y0, centerU - halfW, xMax, y1, centerU + halfW);
    g.box(plane - 1, y0 - 2, centerU - halfW - 2, plane + outDir * 3, y0 - 1, centerU + halfW + 2, PALETTE.timberDark);
    g.box(plane - 1, y1 + 1, centerU - halfW - 3, plane + outDir * 3, y1 + 3, centerU + halfW + 3, PALETTE.timberMid);
    g.box(plane + outDir * 3, y1 + 2, centerU - halfW - 3, plane + outDir * 4, y1 + 4, centerU - halfW - 1, PALETTE.boneIvory);
    g.box(plane + outDir * 3, y1 + 2, centerU + halfW + 1, plane + outDir * 4, y1 + 4, centerU + halfW + 3, PALETTE.boneIvory);
    g.box(plane - 1, y0, centerU - halfW - 2, plane + outDir * 2, y1, centerU - halfW, PALETTE.timberDark);
    g.box(plane - 1, y0, centerU + halfW, plane + outDir * 2, y1, centerU + halfW + 2, PALETTE.timberDark);
    g.box(plane, y0, centerU, plane + outDir, y1, centerU, PALETTE.boneShade);
    g.box(plane, midY, centerU - halfW, plane + outDir, midY, centerU + halfW, PALETTE.boneShade);
    paneRecords.push({
      x: plane + outDir * 0.2,
      y: (y0 + y1) * 0.5,
      z: centerU,
      w: +((halfW * 2 - 1) * VS).toFixed(4),
      h: +((height - 1) * VS).toFixed(4),
      rotY: Math.PI / 2,
      tint: 0xd6c7a8,
    });
  }
}

function buildBoneBrazierLamp(g, cx, cy, cz) {
  g.box(cx, cy + 4, cz, cx, cy + 8, cz, PALETTE.ironDark, 'metal');
  g.box(cx - 2, cy + 3, cz - 2, cx + 2, cy + 3, cz + 2, PALETTE.boneIvory);
  g.box(cx - 1, cy - 1, cz - 1, cx + 1, cy + 2, cz + 1, PALETTE.lamp, 'emissive_lamp');
  g.box(cx - 2, cy - 2, cz - 2, cx + 2, cy - 2, cz + 2, PALETTE.ironDark, 'metal');
}

function buildTotemGuardPost(g, cx, cz, topY) {
  // Grounded stone rubble collar & carved tribal timber totem pole down to gy = 0
  g.box(cx - 4, 0, cz - 4, cx + 4, FLOOR_Y + 3, cz + 4, PALETTE.rubbleDark);
  g.box(cx - 2, 0, cz - 2, cx + 2, topY, cz + 2, PALETTE.timberDark);
  for (let ty = FLOOR_Y + 10; ty < topY - 8; ty += 12) {
    g.box(cx - 3, ty, cz - 3, cx + 3, ty + 3, cz + 3, ty % 24 === 10 ? PALETTE.warPaintRed : PALETTE.warPaintOchre);
  }
  // Twin upward-curving ivory tusks crowning the totem
  for (let i = 0; i < 6; i++) {
    g.box(cx - 3 - i, topY - 2 + i, cz - 1, cx - 2 - i, topY + i, cz + 1, PALETTE.boneIvory);
    g.box(cx + 2 + i, topY - 2 + i, cz - 1, cx + 3 + i, topY + i, cz + 1, PALETTE.boneIvory);
  }
}

function _s2w6BaseBuild(id, ctx = {}) {
  const isLod1 = (ctx.lodLevel ?? 0) >= 1;
  const g = grid(W, H, D, VS);
  const paneRecords = [];
  const clothRecords = [];

  const frontStamp = wallFrame(g, 'front', D_WALL);
  const rearStamp = wallFrame(g, 'rear', C);
  const leftStamp = wallFrame(g, 'left', A);
  const rightStamp = wallFrame(g, 'right', B);

  // 1. Grounded Rammed-Earth & Rubble-Stone Polygonal Yurt Terrace Base (100% solid to gy = 0)
  // Chamfered octagon inscribed in [A-4, B+4] x [C-4, D_WALL+4]
  const octLimitBase = 112;
  const octLimitWall = 104;
  for (let gz = C - 5; gz <= D_WALL + 5; gz++) {
    for (let gx = A - 5; gx <= B + 5; gx++) {
      const manhattan = Math.abs(gx - MID_X) + Math.abs(gz - MID_Z);
      if (manhattan <= octLimitBase) {
        const isEdge = manhattan >= octLimitBase - 4 || gx <= A - 2 || gx >= B + 2 || gz <= C - 2 || gz >= D_WALL + 2;
        const baseCol = isEdge ? PALETTE.rubbleMid : PALETTE.earthDark;
        g.box(gx, 0, gz, gx, FLOOR_Y, gz, baseCol);
        if (isEdge) {
          g.box(gx, FLOOR_Y + 1, gz, gx, FLOOR_Y + 4, gz, (gx + gz) % 4 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleDark);
        }
      }
    }
  }
  // Front stone threshold steps grounded solidly to gy = 0
  for (let s = 0; s < 5; s++) {
    const sy = FLOOR_Y - 4 + s;
    const sz = D_WALL + 4 + (4 - s) * 2;
    g.box(MID_X - 15, 0, sz, MID_X + 15, sy, sz + 1, s % 2 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleMid);
  }

  // 2. Polygonal / Rounded Heavy Timber-Ribbed Stretched-Hide Yurt Walls (gy = FLOOR_Y + 5..PLATE)
  for (let gz = C; gz <= D_WALL; gz++) {
    for (let gx = A; gx <= B; gx++) {
      const dx = Math.abs(gx - MID_X);
      const dz = Math.abs(gz - MID_Z);
      const manhattan = dx + dz;
      const inOuter = manhattan <= octLimitWall;
      const inInner = dx <= 59 && dz <= 59 && manhattan <= octLimitWall - 6;
      if (inOuter && !inInner) {
        const col = ((gx + gz) % 9 < 3) ? PALETTE.hideMid : PALETTE.hideLight;
        g.box(gx, FLOOR_Y + 5, gz, gx, PLATE, gz, col);
      }
    }
  }
  // Stitched dark rawhide waistbands, crimson tribal paint stripes & heavy timber eave ring
  for (const [by, bh, col] of [
    [FLOOR_Y + 5, 4, PALETTE.hideDark],
    [FLOOR_Y + 20, 3, PALETTE.hideRed],
    [MID_Y - 2, 4, PALETTE.timberDark],
    [MID_Y + 2, 2, PALETTE.warPaintOchre],
    [PLATE - 5, 5, PALETTE.timberDark],
  ]) {
    for (let gz = C - 2; gz <= D_WALL + 2; gz++) {
      for (let gx = A - 2; gx <= B + 2; gx++) {
        const dx = Math.abs(gx - MID_X);
        const dz = Math.abs(gz - MID_Z);
        const manhattan = dx + dz;
        const inOuter = manhattan <= octLimitWall + 3;
        const inInner = dx <= 61 && dz <= 61 && manhattan <= octLimitWall - 2;
        if (inOuter && !inInner) {
          g.box(gx, by, gz, gx, by + bh - 1, gz, col);
        }
      }
    }
  }

  // 3. Heavy Timber-Bone Exterior Ribs, Horned Stake Piers & Tribal Totem Guard-Posts on All 4 Facades
  for (const px of [58, 76, MID_X - 13, MID_X + 13, 120, 138]) {
    steppedPier(frontStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.boneIvory,
    });
    steppedPier(rearStamp, {
      center: px,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.boneIvory,
    });
    // Projecting bone-tipped timber eave rafters
    g.box(px - 1, PLATE - 7, D_WALL + 1, px + 1, PLATE - 2, D_WALL + 4, PALETTE.timberWarm);
    g.box(px - 1, PLATE - 7, C - 4, px + 1, PLATE - 2, C - 1, PALETTE.timberWarm);
  }
  for (const pz of [58, 76, MID_Z, 120, 138]) {
    steppedPier(leftStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.boneIvory,
    });
    steppedPier(rightStamp, {
      center: pz,
      base: GRADE,
      spring: PLATE - 4,
      half: 2,
      stone: PALETTE.timberDark,
      trim: PALETTE.boneIvory,
    });
    g.box(A - 4, PLATE - 7, pz - 1, A - 1, PLATE - 2, pz + 1, PALETTE.timberWarm);
    g.box(B + 1, PLATE - 7, pz - 1, B + 4, PLATE - 2, pz + 1, PALETTE.timberWarm);
  }

  // 4 Corner Grounded Horned Totem Guard-Posts + 2 Front Portal Flanking Totem Poles (gy = 0)
  buildTotemGuardPost(g, A + 6, C + 6, PLATE + 8);
  buildTotemGuardPost(g, B - 6, C + 6, PLATE + 8);
  buildTotemGuardPost(g, A + 6, D_WALL - 6, PLATE + 8);
  buildTotemGuardPost(g, B - 6, D_WALL - 6, PLATE + 8);
  buildTotemGuardPost(g, MID_X - 18, D_WALL + 10, PLATE - 4);
  buildTotemGuardPost(g, MID_X + 18, D_WALL + 10, PLATE - 4);

  // Exterior diagonal hide-lacing timber cross-braces on all 4 cardinal walls
  for (let u = 62; u <= 134; u += 18) {
    for (let d = 0; d < 10; d++) {
      g.box(u + d, FLOOR_Y + 8 + d, D_WALL + 1, u + d + 1, FLOOR_Y + 9 + d, D_WALL + 2, PALETTE.timberMid);
      g.box(u + d, FLOOR_Y + 8 + d, C - 2, u + d + 1, FLOOR_Y + 9 + d, C - 1, PALETTE.timberMid);
      g.box(A - 2, FLOOR_Y + 8 + d, u + d, A - 1, FLOOR_Y + 9 + d, u + d + 1, PALETTE.timberMid);
      g.box(B + 1, FLOOR_Y + 8 + d, u + d, B + 2, FLOOR_Y + 9 + d, u + d + 1, PALETTE.timberMid);
    }
  }

  // 4. Horned-Arch Front Entrance Portal (open walkable entrance)
  for (let dx = -10; dx <= 10; dx++) {
    const archH = 26 + Math.floor(Math.sqrt(Math.max(0, 100 - dx * dx)));
    g.clearBox(MID_X + dx, FLOOR_Y + 1, D_WALL - 6, MID_X + dx, FLOOR_Y + archH, D_WALL + 5);
  }
  archRing(frontStamp, {
    center: MID_X,
    spring: FLOOR_Y + 26,
    radius: 10,
    thickness: 3,
    depth: 3,
    stone: PALETTE.timberMid,
    joint: PALETTE.timberDark,
    key: PALETTE.boneIvory,
  });
  // Twin sweeping mammoth-horn portal lintel tusks curving out above front doorway
  for (let i = 0; i < 12; i++) {
    const hy = FLOOR_Y + 38 + Math.floor((i * i) / 14);
    g.box(MID_X - 4 - i, hy, D_WALL + 2, MID_X - 2 - i, hy + 2, D_WALL + 5, PALETTE.boneIvory);
    g.box(MID_X + 2 + i, hy, D_WALL + 2, MID_X + 4 + i, hy + 2, D_WALL + 5, PALETTE.boneIvory);
  }
  // Carved clan skull-and-axe medallion at horn center
  g.box(MID_X - 4, FLOOR_Y + 39, D_WALL + 2, MID_X + 4, FLOOR_Y + 46, D_WALL + 5, PALETTE.warPaintRed);
  g.box(MID_X - 2, FLOOR_Y + 41, D_WALL + 5, MID_X + 2, FLOOR_Y + 44, D_WALL + 6, PALETTE.boneIvory);

  // 5. Thick Timber-Framed Horn/Smoked Real Glass Windows (16 glassPanes >= 14)
  // Front: 2 lower (flanking horned portal) + 2 upper clerestory (4 glassPanes)
  for (const wx of [68, 128]) {
    buildHornFramedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: FLOOR_Y + 12,
      halfW: 5,
      height: 16,
      paneRecords,
    });
    buildHornFramedWindow(g, {
      face: 'front',
      plane: D_WALL,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 5,
      height: 15,
      paneRecords,
    });
  }
  // Rear: 2 lower + 2 upper (4 glassPanes)
  for (const wx of [70, 126]) {
    buildHornFramedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: FLOOR_Y + 12,
      halfW: 6,
      height: 16,
      paneRecords,
    });
    buildHornFramedWindow(g, {
      face: 'rear',
      plane: C,
      centerU: wx,
      y0: MID_Y + 8,
      halfW: 6,
      height: 15,
      paneRecords,
    });
  }
  // Left: 2 lower + 2 upper (4 glassPanes)
  for (const wz of [70, 126]) {
    buildHornFramedWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: FLOOR_Y + 12,
      halfW: 6,
      height: 16,
      paneRecords,
    });
    buildHornFramedWindow(g, {
      face: 'left',
      plane: A,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 15,
      paneRecords,
    });
  }
  // Right: 2 lower + 2 upper (4 glassPanes)
  for (const wz of [70, 126]) {
    buildHornFramedWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: FLOOR_Y + 12,
      halfW: 6,
      height: 16,
      paneRecords,
    });
    buildHornFramedWindow(g, {
      face: 'right',
      plane: B,
      centerU: wz,
      y0: MID_Y + 8,
      halfW: 6,
      height: 15,
      paneRecords,
    });
  }

  // 6. Domed Multi-Tiered Timber-Ribbed Hide Yurt Roof + TRUE OPEN SMOKE-VENT OCULUS (NO flames/smoke!)
  const roofBaseY = PLATE + 1;
  const domeH = 44;
  const oculusR = 11;
  for (let dy = 0; dy <= domeH; dy++) {
    const gy = roofBaseY + dy;
    const t = dy / domeH;
    // Smooth rounded yurt dome profile tapering from radius 69 down to oculus ring radius 16
    const outerR = Math.round(69 * Math.sqrt(Math.max(0.06, 1 - t * t * 0.92)));
    const innerR = Math.max(oculusR, outerR - 5);
    const isRibBand = dy % 6 === 0 || dy >= domeH - 3;
    const layerCol = dy >= domeH - 3
      ? PALETTE.timberDark
      : (dy % 12 === 0 ? PALETTE.warPaintRed : (dy % 6 === 0 ? PALETTE.hideDark : PALETTE.hideMid));
    for (let dz = -outerR; dz <= outerR; dz++) {
      for (let dx = -outerR; dx <= outerR; dx++) {
        const dist = Math.sqrt(dx * dx + dz * dz);
        if (dist <= outerR && dist >= innerR) {
          const isRadialRib = Math.abs(dx) <= 1 || Math.abs(dz) <= 1 || Math.abs(Math.abs(dx) - Math.abs(dz)) <= 1;
          const col = isRadialRib ? PALETTE.timberDark : (isRibBand ? layerCol : PALETTE.hideLight);
          g.box(MID_X + dx, gy, MID_Z + dz, MID_X + dx, gy, MID_Z + dz, col);
        }
      }
    }
  }
  // Raised carved timber smoke-vent crown collar around the OPEN sky oculus
  const crownY = roofBaseY + domeH + 1;
  for (let dz = -15; dz <= 15; dz++) {
    for (let dx = -15; dx <= 15; dx++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 15 && dist >= oculusR) {
        g.box(MID_X + dx, crownY, MID_Z + dz, MID_X + dx, crownY + 5, MID_Z + dz, dist > 13.5 ? PALETTE.boneIvory : PALETTE.timberDark);
      }
    }
  }
  // Guarantee the central smoke-vent oculus shaft is 100% open sky straight down to the empty fire-pit
  for (let dz = -oculusR + 1; dz <= oculusR - 1; dz++) {
    for (let dx = -oculusR + 1; dx <= oculusR - 1; dx++) {
      if (dx * dx + dz * dz < oculusR * oculusR) {
        g.clearBox(MID_X + dx, FLOOR_Y + 2, MID_Z + dz, MID_X + dx, H - 1, MID_Z + dz);
      }
    }
  }

  // 7. Ring-Eave Hanging Hide Drapes & Clan War-Banners (16 clothParts >= 12)
  for (const [cx, cy, cz, cw, ch, tint] of [
    // 4 Front eave hide drapes & flanking clan war-banners
    [68, PLATE - 10, D_WALL + 4, 16, 16, 0x9e3b2c],
    [128, PLATE - 10, D_WALL + 4, 16, 16, 0x9e3b2c],
    [MID_X - 18, PLATE - 18, D_WALL + 10, 10, 24, 0xd49c42],
    [MID_X + 18, PLATE - 18, D_WALL + 10, 10, 24, 0xd49c42],
    // 4 Rear hide valances & clan banners
    [70, PLATE - 10, C - 4, 16, 16, 0xb88c5a],
    [126, PLATE - 10, C - 4, 16, 16, 0xb88c5a],
    [MID_X - 12, PLATE - 16, C - 5, 10, 22, 0x9e3b2c],
    [MID_X + 12, PLATE - 16, C - 5, 10, 22, 0xd49c42],
    // 4 Left eave hide drapes & totem ribbons
    [A - 4, PLATE - 10, 70, 16, 16, 0x9e3b2c],
    [A - 4, PLATE - 10, 126, 16, 16, 0xb88c5a],
    [A - 5, PLATE - 16, MID_Z - 10, 10, 22, 0xd49c42],
    [A - 5, PLATE - 16, MID_Z + 10, 10, 22, 0x9e3b2c],
    // 4 Right eave hide drapes & totem ribbons
    [B + 4, PLATE - 10, 70, 16, 16, 0xb88c5a],
    [B + 4, PLATE - 10, 126, 16, 16, 0x9e3b2c],
    [B + 5, PLATE - 16, MID_Z - 10, 10, 22, 0x9e3b2c],
    [B + 5, PLATE - 16, MID_Z + 10, 10, 22, 0xd49c42],
  ]) {
    clothRecords.push({
      x: cx,
      y: cy,
      z: cz,
      w: +(cw * VS).toFixed(4),
      h: +(ch * VS).toFixed(4),
      tint,
    });
  }

  // 8. Walkable Yurt Interior: Empty Central Stone Fire-Pit Ring, Fur Rugs, Battleaxe Rack & Grain Barrels
  // Central dry-stone fire-pit ring (directly beneath open roof oculus; EMPTY center, ZERO flames/smoke!)
  for (let dz = -12; dz <= 12; dz++) {
    for (let dx = -12; dx <= 12; dx++) {
      const dist = Math.sqrt(dx * dx + dz * dz);
      if (dist <= 12 && dist >= 7.5) {
        const stoneCol = (dx + dz) % 3 === 0 ? PALETTE.rubbleLight : PALETTE.rubbleDark;
        g.box(MID_X + dx, FLOOR_Y + 1, MID_Z + dz, MID_X + dx, FLOOR_Y + 6, MID_Z + dz, stoneCol);
      }
    }
  }
  // Layered fur pelts around the hearth ring
  g.box(MID_X - 28, FLOOR_Y + 1, MID_Z - 10, MID_X - 16, FLOOR_Y + 2, MID_Z + 10, PALETTE.furPale);
  g.box(MID_X + 16, FLOOR_Y + 1, MID_Z - 10, MID_X + 28, FLOOR_Y + 2, MID_Z + 10, PALETTE.furBrown);
  g.box(MID_X - 12, FLOOR_Y + 1, MID_Z - 28, MID_X + 12, FLOOR_Y + 2, MID_Z - 16, PALETTE.furPale);

  // Battleaxe & Spear Timber Weapon Rack along West inner wall
  g.box(A + 10, FLOOR_Y + 1, 74, A + 16, FLOOR_Y + 24, 122, PALETTE.timberDark);
  g.clearBox(A + 11, FLOOR_Y + 4, 78, A + 17, FLOOR_Y + 21, 118);
  for (const wz of [84, 98, 112]) {
    g.box(A + 13, FLOOR_Y + 2, wz, A + 13, FLOOR_Y + 28, wz, PALETTE.timberWarm);
    g.box(A + 12, FLOOR_Y + 24, wz - 3, A + 14, FLOOR_Y + 29, wz + 3, PALETTE.ironSteel, 'metal');
  }

  // Banded Wooden Grain & Mead Barrels along East inner wall
  for (const bz of [78, 96, 114]) {
    g.box(B - 18, FLOOR_Y + 1, bz - 5, B - 10, FLOOR_Y + 15, bz + 5, PALETTE.timberMid);
    g.box(B - 19, FLOOR_Y + 5, bz - 5, B - 9, FLOOR_Y + 6, bz + 5, PALETTE.ironDark, 'metal');
    g.box(B - 19, FLOOR_Y + 11, bz - 5, B - 9, FLOOR_Y + 12, bz + 5, PALETTE.ironDark, 'metal');
  }

  // Hanging Bone-Cage Brazier Lamps (emissive_lamp) inside hall and flanking front horned portal
  for (const [lx, lz] of [
    [MID_X - 24, MID_Z - 24],
    [MID_X + 24, MID_Z - 24],
    [MID_X - 24, MID_Z + 24],
    [MID_X + 24, MID_Z + 24],
  ]) {
    buildBoneBrazierLamp(g, lx, PLATE - 14, lz);
  }
  buildBoneBrazierLamp(g, MID_X - 14, FLOOR_Y + 34, D_WALL + 6);
  buildBoneBrazierLamp(g, MID_X + 14, FLOOR_Y + 34, D_WALL + 6);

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
        amplitude: 0.06,
        phase: idx * 0.5,
      }));

  const shellSpec = Object.freeze({
    id,
    stories: 1,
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
    skirtStyle: 'rammed_earth_rubble_ring_and_totem_stakes',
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

  return shiftHandleY(handle, MIN_Y);
}

// [s2w6-upgrade] Pure-data Wave 6 interface upgrade (zero geometry rewrite)
export const interactionSockets = Object.freeze([{"id":"sock_main_threshold_door","kind":"door","approachLocal":{"position":{"x":0,"y":0.125,"z":5.375},"yaw":0},"contactLocal":{"position":{"x":0,"y":0.125,"z":4.475},"yaw":0},"exitLocal":{"position":{"x":0,"y":0.125,"z":5.375},"yaw":3.1416}},{"id":"sock_primary_work_station","kind":"station","approachLocal":{"position":{"x":-0.9122,"y":0.125,"z":0.0563},"yaw":3.1416},"contactLocal":{"position":{"x":-0.9122,"y":0.125,"z":-0.6937},"yaw":3.1416},"exitLocal":{"position":{"x":-0.9122,"y":0.125,"z":0.0563},"yaw":6.2832}},{"id":"sock_supply_storage_chest","kind":"storage","approachLocal":{"position":{"x":0.9122,"y":0.125,"z":-0.1325},"yaw":3.1416},"contactLocal":{"position":{"x":0.9122,"y":0.125,"z":-0.8325},"yaw":3.1416},"exitLocal":{"position":{"x":0.9122,"y":0.125,"z":-0.1325},"yaw":6.2832}},{"id":"sock_hearth_lantern_light","kind":"light","approachLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":0},"contactLocal":{"position":{"x":0,"y":1.525,"z":0},"yaw":0},"exitLocal":{"position":{"x":0,"y":1.525,"z":0.65},"yaw":3.1416}}]);
export const furnishingMeta = Object.freeze({ interactionSockets });
export const atomicSpec = Object.freeze({"version":1,"ports":[{"id":"main_threshold_door","kind":"door","socket":"sock_main_threshold_door","at":[0,0.125,4.475]},{"id":"primary_work_station","kind":"station","socket":"sock_primary_work_station","at":[-0.9122,0.125,-0.6937],"domain":"cooking"},{"id":"supply_storage_chest","kind":"storage","socket":"sock_supply_storage_chest","at":[0.9122,0.125,-0.8325],"accepts":["goods","supplies"],"slots":12},{"id":"hearth_lantern_light","kind":"light","socket":"sock_hearth_lantern_light","at":[0,1.525,0]}]});
export const kineticParts = Object.freeze([]);
const _S2W6_FLOORS = Object.freeze([0]);
export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[9.4876,9.175,10.05],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[-1.8487,0,0],"yaw":0,"sizeM":[0.8,1.4,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.5846,"z":0,"hx":1.7167,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.7567,"z":0,"hx":1.5446,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_primary_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-0.7263,0,0],[0.9844,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.5846,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.7567,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"f0_hearth_hall","floorId":0,"kind":"hall","x":-1.8487,"z":0,"hx":1.4526,"hz":3.515,"floorY":0,"ceiling":3.25},{"roomId":"f0_pantry_store","floorId":0,"kind":"storage","x":1.4925,"z":0,"hx":1.8088,"hz":3.515,"floorY":0,"ceiling":3.25}],"connectors":[{"id":"door_plan_alt_f0","kind":"doorway","from":"f0_hearth_hall","to":"f0_pantry_store","points":[[-1.1224,0,0],[0.5881,0,0]]}],"targets":[{"id":"target_f0_hearth_hall","kind":"room","at":[-1.8487,0,0]},{"id":"target_f0_pantry_store","kind":"room","at":[1.4925,0,0]}],"parts":[{"id":"finish_trim","roomId":"f0_hearth_hall"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = _s2w6BaseBuild(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'finish_trim' && s?.variantId === 'trim_weathered');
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
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _S2W6_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors, roomKitStatus: 'enterable' });
    handle.roomKit = roomKit;
    handle.atomicSpec = atomicSpec;
    if (Array.isArray(handle.glassPanes) && handle.glassPanes.length) {
      handle.glassPanes = handle.glassPanes.map((gp) => {
        const pos = Array.isArray(gp.position) ? gp.position : (Array.isArray(gp.pos) ? gp.pos : [0, 1.5, 0]);
        const yaw = typeof gp.rotationY === 'number' ? gp.rotationY : (typeof gp.rotY === 'number' ? gp.rotY : 0);
        const rot = Array.isArray(gp.rotation) ? gp.rotation : (Array.isArray(gp.rot) ? gp.rot : [0, yaw, 0]);
        const sz = Array.isArray(gp.size) && gp.size.length === 2 ? gp.size : [gp.w ?? gp.width ?? 0.5, gp.h ?? gp.height ?? 0.7];
        const tint = typeof gp.tint === 'number' && Number.isFinite(gp.tint) ? gp.tint : (typeof gp.color === 'number' && Number.isFinite(gp.color) ? gp.color : 0x8ea4a8);
        return gp.opacity !== undefined ? { position: pos, rotation: rot, size: sz, tint, opacity: gp.opacity } : { position: pos, rotation: rot, size: sz, tint };
      });
    }
    if (Array.isArray(handle.clothParts) && handle.clothParts.length) {
      handle.clothParts = handle.clothParts.map((cp) => {
        const pos = Array.isArray(cp.position) ? cp.position : (Array.isArray(cp.pos) ? cp.pos : [0, 2.0, 0]);
        const yaw = typeof cp.rotationY === 'number' ? cp.rotationY : (typeof cp.rotY === 'number' ? cp.rotY : 0);
        const rot = Array.isArray(cp.rotation) ? cp.rotation : (Array.isArray(cp.rot) ? cp.rot : [0, yaw, 0]);
        const sz = Array.isArray(cp.size) && cp.size.length === 2 ? cp.size : [cp.w ?? cp.width ?? 0.45, cp.h ?? cp.height ?? 1.1];
        const tint = typeof cp.tint === 'number' && Number.isFinite(cp.tint) ? cp.tint : (typeof cp.color === 'number' && Number.isFinite(cp.color) ? cp.color : 0x8b3a2e);
        const out = { position: pos, rotation: rot, size: sz, tint };
        if (cp.pin === 'top' || cp.pin === 'left') out.pin = cp.pin;
        if (typeof cp.amplitude === 'number' && Number.isFinite(cp.amplitude)) out.amplitude = cp.amplitude;
        if (typeof cp.phase === 'number' && Number.isFinite(cp.phase)) out.phase = cp.phase;
        return out;
      });
    }
    handle.interactionSockets = interactionSockets;
    handle.furnishingMeta = Object.freeze({ ...(handle.furnishingMeta && typeof handle.furnishingMeta === 'object' ? handle.furnishingMeta : {}), interactionSockets });
    if (Array.isArray(handle.kineticParts) && handle.kineticParts.length) {
      const childNames = new Set((handle.object3D?.children ?? []).map((c) => c?.name).filter(Boolean));
      const validModes = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator', 'wind']);
      const validK = handle.kineticParts.filter((p) => p && typeof p.node === 'string' && validModes.has(p.mode) && childNames.has(p.node));
      if (validK.length !== handle.kineticParts.length) {
        handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
        handle.kineticParts = validK;
      }
    } else if (!Array.isArray(handle.kineticParts)) {
      handle.kineticParts = kineticParts;
    }
  }
  return handle;
}
export const buildVisual = build;
