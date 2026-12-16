import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_tactical_sand_table';

const VS = 0.018;
const DIM_X = 136;
const DIM_Y = 64;
const DIM_Z = 88;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '地图沙盘桌',
  nameEn: 'Frontier Relief Sand-Map Table',
  functionalSlotType: 'dining_table',
  footprintW: 3,
  footprintD: 2,
  heightM: 1.14,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 5,
    displaySlotCapacity: 4,
    storageSlotCapacity: 2,
    customerSeatCapacity: 6,
    lightRadiusM: 3.5,
  },
  actionId: 'plan_expedition_route',
  palette: {
    woodDark: 0x422d1e,
    woodMain: 0x694830,
    woodLight: 0x946948,
    stoneBase: 0x4c4f57,
    stoneTrim: 0x787d87,
    metalDark: 0x2b2e36,
    brass: 0xdeb04a,
    glass: 0x5ab5cf,
    clothA: 0x548c49,
    clothB: 0xc9b07d,
    accentA: 0xc93838,
    accentB: 0xffe070,
  },
  tags: ['premises', 'furnishing', 'guild_room', 'dining_table', 'sand_table'],
};

const KINETIC_METADATA = [
  {
    node: 'left_piece_drawer',
    kind: 'linear_slide',
    pivotLocal: { x: toLocalX(42), y: toLocalY(42), z: toLocalZ(11) },
    axis: [0, 0, -1],
    rangeM: [0, 0.28],
    restM: 0,
  },
  {
    node: 'right_piece_drawer',
    kind: 'linear_slide',
    pivotLocal: { x: toLocalX(93), y: toLocalY(42), z: toLocalZ(11) },
    axis: [0, 0, -1],
    rangeM: [0, 0.28],
    restM: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'guild_strategy_table',
  surfaceTopY: toLocalY(51),
  storageProfile: {
    slots: 2,
    capacityKg: 36,
  },
  articulations: [
    {
      node: 'left_piece_drawer',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: toLocalX(42), y: toLocalY(42), z: toLocalZ(11) },
      range: [0, 0.28],
    },
    {
      node: 'right_piece_drawer',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: toLocalX(93), y: toLocalY(42), z: toLocalZ(11) },
      range: [0, 0.28],
    },
  ],
  interactionSockets: [
    {
      id: 'commander_south',
      label: 'South Command Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-6) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(54), z: toLocalZ(8) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-10) },
        facingYaw: 0,
      },
    },
    {
      id: 'commander_north',
      label: 'North Command Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(94) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(54), z: toLocalZ(80) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(98) },
        facingYaw: Math.PI,
      },
    },
    {
      id: 'flank_west',
      label: 'West Map-Rack Stance',
      approachLocal: {
        position: { x: toLocalX(-8), y: 0, z: 0 },
        facingYaw: Math.PI * 0.5,
      },
      contactLocal: {
        position: { x: toLocalX(8), y: toLocalY(54), z: 0 },
        facingYaw: Math.PI * 0.5,
      },
      exitLocal: {
        position: { x: toLocalX(-12), y: 0, z: 0 },
        facingYaw: -Math.PI * 0.5,
      },
    },
    {
      id: 'flank_east',
      label: 'East Scale Legend Stance',
      approachLocal: {
        position: { x: toLocalX(144), y: 0, z: 0 },
        facingYaw: -Math.PI * 0.5,
      },
      contactLocal: {
        position: { x: toLocalX(128), y: toLocalY(54), z: 0 },
        facingYaw: -Math.PI * 0.5,
      },
      exitLocal: {
        position: { x: toLocalX(148), y: 0, z: 0 },
        facingYaw: Math.PI * 0.5,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'tactical_station',
      kind: 'station',
      socket: 'commander_south',
      domain: 'strategy',
      at: [0, toLocalY(51), 0],
    },
    {
      id: 'sand_bed_display',
      kind: 'display',
      socket: 'commander_south',
      accepts: ['wargame_flag', 'fleet_miniature', 'unit_token', 'siege_marker'],
      clearanceM: [1.82, 0.38, 0.98],
      at: [0, toLocalY(51), 0],
    },
    {
      id: 'rim_tool_surface',
      kind: 'surface',
      socket: 'commander_north',
      accepts: ['brass_divider', 'command_scroll', 'tactical_ruler', 'wax_seal'],
      clearanceM: [1.2, 0.28, 0.18],
      at: [0, toLocalY(56), toLocalZ(78)],
    },
    {
      id: 'map_rack_surface',
      kind: 'surface',
      socket: 'flank_west',
      accepts: ['map_scroll_tube', 'campaign_folio', 'chart_case'],
      clearanceM: [1.6, 0.24, 0.76],
      at: [0, toLocalY(18), 0],
    },
    {
      id: 'left_drawer_storage',
      kind: 'storage',
      socket: 'commander_south',
      node: 'left_piece_drawer',
      accepts: ['wargame_flag', 'unit_token', 'brass_divider', 'command_scroll'],
      slots: 1,
      at: [toLocalX(42), toLocalY(42), toLocalZ(12)],
    },
    {
      id: 'right_drawer_storage',
      kind: 'storage',
      socket: 'commander_south',
      node: 'right_piece_drawer',
      accepts: ['wargame_flag', 'unit_token', 'fleet_miniature', 'wax_seal'],
      slots: 1,
      at: [toLocalX(93), toLocalY(42), toLocalZ(12)],
    },
    {
      id: 'compass_scale_legend',
      kind: 'text',
      socket: 'flank_east',
      at: [toLocalX(126), toLocalY(56), toLocalZ(44)],
    },
  ],
};

function clampInt(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v | 0));
}

function setVox(g, x, y, z, col) {
  const ix = x | 0;
  const iy = y | 0;
  const iz = z | 0;
  if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
  g.set(ix, iy, iz, col);
}

function fillBox(g, x0, y0, z0, x1, y1, z1, col) {
  const ax = clampInt(x0, 0, DIM_X - 1);
  const bx = clampInt(x1, 0, DIM_X - 1);
  const ay = clampInt(y0, 0, DIM_Y - 1);
  const by = clampInt(y1, 0, DIM_Y - 1);
  const az = clampInt(z0, 0, DIM_Z - 1);
  const bz = clampInt(z1, 0, DIM_Z - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        g.set(x, y, z, col);
      }
    }
  }
}

function fillGrainBox(g, x0, y0, z0, x1, y1, z1, mainCol, darkCol, lightCol, axis = 'y') {
  const ax = clampInt(x0, 0, DIM_X - 1);
  const bx = clampInt(x1, 0, DIM_X - 1);
  const ay = clampInt(y0, 0, DIM_Y - 1);
  const by = clampInt(y1, 0, DIM_Y - 1);
  const az = clampInt(z0, 0, DIM_Z - 1);
  const bz = clampInt(z1, 0, DIM_Z - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        const key = axis === 'x'
          ? (y * 5 + z * 11 + (x >> 2))
          : axis === 'z'
            ? (x * 7 + y * 5 + (z >> 2))
            : (x * 7 + z * 11 + (y >> 2));
        const mod = ((key % 13) + 13) % 13;
        const col = mod === 0 || mod === 6 ? darkCol : mod === 3 ? lightCol : mainCol;
        g.set(x, y, z, col);
      }
    }
  }
}

function buildTacticalSandTableVoxels(g, isHi) {
  const p = spec.palette;
  const walnutDark = p.woodDark;
  const walnutMain = p.woodMain;
  const walnutLight = p.woodLight;
  const iron = p.metalDark;
  const brass = p.brass;
  const brassDark = 0xa67c2e;
  const sandMain = p.clothB;
  const sandDeep = 0xb59866;
  const sandCrest = 0xdcc79c;
  const ridgeStone = p.stoneTrim;

  // 1. Four Heavy Walnut Corner Legs (flush on Y=0) with Iron Shoes & Brass Collars
  const legCorners = [
    [9, 9],
    [118, 9],
    [9, 70],
    [118, 70],
  ];
  for (const [lx, lz] of legCorners) {
    // Stepped iron floor foot shoe (Y=0..2)
    fillBox(g, lx, 0, lz, lx + 8, 2, lz + 8, iron);
    // Stepped walnut plinth base (Y=3..6)
    fillGrainBox(g, lx, 3, lz, lx + 8, 6, lz + 8, walnutDark, walnutDark, walnutMain, 'y');
    // Tapered central leg shaft (Y=7..35)
    fillGrainBox(g, lx + 1, 7, lz + 1, lx + 7, 35, lz + 7, walnutMain, walnutDark, walnutLight, 'y');
    // Upper leg capital block (Y=36..47)
    fillGrainBox(g, lx, 36, lz, lx + 8, 47, lz + 8, walnutDark, walnutDark, walnutMain, 'y');
    // Brass decorative collar rings
    fillBox(g, lx, 11, lz, lx + 8, 12, lz + 8, brass);
    fillBox(g, lx, 34, lz, lx + 8, 35, lz + 8, brass);
  }

  // 2. Lower Perimeter Stretchers & Empty Strategic Map-Scroll Cradle Rack (ZERO baked scrolls)
  // Front & rear longitudinal stretchers
  fillGrainBox(g, 18, 11, 11, 117, 15, 15, walnutDark, walnutDark, walnutMain, 'x');
  fillGrainBox(g, 18, 11, 72, 117, 15, 76, walnutDark, walnutDark, walnutMain, 'x');
  // Left & right transverse stretchers
  fillGrainBox(g, 11, 11, 16, 15, 15, 71, walnutDark, walnutDark, walnutMain, 'z');
  fillGrainBox(g, 120, 11, 16, 124, 15, 71, walnutDark, walnutDark, walnutMain, 'z');

  // Empty bottom strategic map-scroll shelf slats (Y=14..16, ventilated timber slats)
  for (let sz = 20; sz <= 66; sz += 6) {
    fillGrainBox(g, 16, 14, sz, 119, 16, sz + 3, walnutMain, walnutDark, walnutLight, 'x');
  }
  // Empty notched cradle dividers for rolled map tubes (3 transverse ribs, completely empty)
  for (const cx of [28, 67, 106]) {
    fillBox(g, cx, 17, 20, cx + 2, 18, 67, walnutLight);
    for (let nz = 24; nz <= 62; nz += 10) {
      fillBox(g, cx, 19, nz, cx + 2, 19, nz + 2, walnutDark);
    }
  }

  // 3. Deep Apron Cabinet with Two Locked Wargame-Piece Drawers (Y=36..47)
  // Apron box walls (hollow underneath to save vertices)
  fillGrainBox(g, 18, 36, 10, 117, 46, 13, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 18, 36, 74, 117, 46, 77, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 10, 36, 18, 13, 46, 69, walnutMain, walnutDark, walnutLight, 'z');
  fillGrainBox(g, 122, 36, 18, 125, 46, 69, walnutMain, walnutDark, walnutLight, 'z');
  // Bottom floor of the sandbox basin (Y=46..48)
  fillGrainBox(g, 12, 46, 12, 123, 48, 75, walnutDark, walnutDark, walnutMain, 'x');

  // Two Front Locked Wargame-Piece Drawers (left_piece_drawer & right_piece_drawer)
  for (const [dx0, dx1] of [[24, 60], [75, 111]]) {
    // Outer walnut drawer frame bezel
    fillBox(g, dx0, 38, 9, dx1, 45, 9, walnutDark);
    // Recessed drawer face panel
    fillGrainBox(g, dx0 + 2, 39, 9, dx1 - 2, 44, 9, walnutLight, walnutMain, walnutLight, 'x');
    // Central brass keyhole lock escutcheon
    const mid = (dx0 + dx1) >> 1;
    fillBox(g, mid - 1, 41, 8, mid + 1, 43, 8, brass);
    setVox(g, mid, 42, 8, iron);
    // Twin brass drawer bail pulls
    for (const px of [dx0 + 8, dx1 - 8]) {
      fillBox(g, px - 2, 41, 8, px + 2, 42, 8, brass);
      setVox(g, px - 2, 41, 7, brassDark);
      setVox(g, px + 2, 41, 7, brassDark);
      fillBox(g, px - 2, 40, 7, px + 2, 40, 7, brass);
    }
  }

  // Rear & side recessed decorative walnut apron panels
  for (const [px0, px1] of [[24, 60], [75, 111]]) {
    fillBox(g, px0, 38, 78, px1, 45, 78, walnutDark);
    fillGrainBox(g, px0 + 2, 39, 78, px1 - 2, 44, 78, walnutMain, walnutDark, walnutLight, 'x');
  }

  // 4. Stepped Tabletop Overhang & Low Walnut Sandbox Parapet Rim (Y=47..56)
  // Overhanging moulded cornice skirt
  fillGrainBox(g, 6, 47, 6, 129, 49, 81, walnutDark, walnutDark, walnutMain, 'x');
  // Four low perimeter parapet rim walls (outer X=4..131, Z=4..83; inner cavity X=14..121, Z=14..73)
  fillGrainBox(g, 4, 50, 4, 131, 55, 13, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 4, 50, 74, 131, 55, 83, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 4, 50, 14, 13, 55, 73, walnutMain, walnutDark, walnutLight, 'z');
  fillGrainBox(g, 122, 50, 14, 131, 55, 73, walnutMain, walnutDark, walnutLight, 'z');
  // Smooth polished walnut top rim bevel (Y=56)
  fillBox(g, 5, 56, 5, 130, 56, 12, walnutLight);
  fillBox(g, 5, 56, 75, 130, 56, 82, walnutLight);
  fillBox(g, 5, 56, 13, 12, 56, 74, walnutLight);
  fillBox(g, 123, 56, 13, 130, 56, 74, walnutLight);

  // Brass inner sandbox retaining liner & continuous coordinate ruler groove (Y=56)
  fillBox(g, 13, 50, 13, 122, 56, 13, brassDark);
  fillBox(g, 13, 50, 74, 122, 56, 74, brassDark);
  fillBox(g, 13, 50, 14, 13, 56, 73, brassDark);
  fillBox(g, 122, 50, 14, 122, 56, 73, brassDark);
  // Inset bright brass coordinate scale strip along top rim inner edge
  fillBox(g, 14, 56, 11, 121, 56, 12, brass);
  fillBox(g, 14, 56, 75, 121, 56, 76, brass);
  fillBox(g, 11, 56, 14, 12, 56, 73, brass);
  fillBox(g, 123, 56, 14, 124, 56, 73, brass);

  // 5. Four-Corner Brass Compass Rose Inlays & Corner Guards (Y=56..58)
  const cornerPlates = [
    [5, 5],
    [123, 5],
    [5, 75],
    [123, 75],
  ];
  for (const [cx0, cz0] of cornerPlates) {
    // Ornate brass corner compass inlay plate
    fillBox(g, cx0, 56, cz0, cx0 + 7, 56, cz0 + 7, brass);
    fillBox(g, cx0 + 1, 56, cz0 + 1, cx0 + 6, 56, cz0 + 6, brassDark);
    // Cardinal compass cross needle in bright brass
    fillBox(g, cx0 + 3, 57, cz0 + 1, cx0 + 4, 57, cz0 + 6, brass);
    fillBox(g, cx0 + 1, 57, cz0 + 3, cx0 + 6, 57, cz0 + 4, brass);
    setVox(g, cx0 + 3, 58, cz0 + 3, iron);
    setVox(g, cx0 + 4, 58, cz0 + 4, iron);
    // Outer brass corner-guard angle straps wrapping down the rim corner
    const ox = cx0 < 64 ? 4 : 131;
    const oz = cz0 < 44 ? 4 : 83;
    fillBox(g, ox, 50, oz, ox, 56, oz, brass);
  }

  // 6. Recessed Shallow Dry Sand Bed & Subtle Micro-Topography Base (ZERO water, ZERO baked minis)
  for (let z = 14; z <= 73; z++) {
    for (let x = 14; x <= 121; x++) {
      // Smooth normalized coordinates in [-1, 1]
      const nx = (x - 67.5) / 54;
      const nz = (z - 43.5) / 30;
      // Gentle dry frontier relief: northwest ridge, northeast knoll, dry central pass
      const ridgeNW = 2.6 * Math.exp(-((nx + 0.52) ** 2 / 0.16 + (nz - 0.35) ** 2 / 0.22));
      const knollNE = 2.1 * Math.exp(-((nx - 0.56) ** 2 / 0.14 + (nz - 0.28) ** 2 / 0.18));
      const ridgeSW = 1.6 * Math.exp(-((nx + 0.38) ** 2 / 0.18 + (nz + 0.45) ** 2 / 0.20));
      const microRipple = isHi ? 0.35 * Math.sin(nx * 9.5 + nz * 4.0) : 0;
      const topY = clampInt(Math.round(50 + ridgeNW + knollNE + ridgeSW + microRipple), 49, 53);

      for (let y = 49; y <= topY; y++) {
        let col = sandMain;
        if (y === topY) {
          if (topY >= 53) col = ridgeStone;
          else if (topY === 52) col = sandCrest;
          else if (topY === 49) col = sandDeep;
          else col = ((x + z) & 3) === 0 ? sandDeep : sandMain;
        } else {
          col = sandDeep;
        }
        g.set(x, y, z, col);
      }
    }
  }

  // 7. LOD0-only fine craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Coordinate scale ruler tick-marks along all four brass strips
    for (let tx = 18; tx <= 118; tx += 6) {
      setVox(g, tx, 56, 12, iron);
      setVox(g, tx, 56, 75, iron);
      if ((tx - 18) % 12 === 0) {
        setVox(g, tx, 56, 11, iron);
        setVox(g, tx, 56, 76, iron);
      }
    }
    for (let tz = 18; tz <= 70; tz += 6) {
      setVox(g, 12, 56, tz, iron);
      setVox(g, 123, 56, tz, iron);
      if ((tz - 18) % 12 === 0) {
        setVox(g, 11, 56, tz, iron);
        setVox(g, 124, 56, tz, iron);
      }
    }
    // Carved walnut dentil blocks beneath the tabletop overhang
    for (let dx = 10; dx <= 124; dx += 4) {
      fillBox(g, dx, 47, 5, dx + 1, 48, 5, walnutLight);
      fillBox(g, dx, 47, 82, dx + 1, 48, 82, walnutLight);
    }
    for (let dz = 10; dz <= 76; dz += 4) {
      fillBox(g, 5, 47, dz, 5, 48, dz + 1, walnutLight);
      fillBox(g, 130, 47, dz, 130, 48, dz + 1, walnutLight);
    }
    // Brass corner rivets on lower stretcher joints & leg capitals
    for (const [lx, lz] of legCorners) {
      const fx = lx < 64 ? lx - 1 : lx + 9;
      const fz = lz < 44 ? lz - 1 : lz + 9;
      setVox(g, lx + 4, 13, fz, brass);
      setVox(g, fx, 13, lz + 4, brass);
      setVox(g, lx + 4, 41, fz, brass);
      setVox(g, fx, 41, lz + 4, brass);
    }
    // Brass reinforcement plates at mid-apron & center divider
    fillBox(g, 66, 38, 9, 69, 45, 9, brassDark);
    setVox(g, 67, 41, 8, brass);
    setVox(g, 68, 41, 8, brass);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildTacticalSandTableVoxels(g, isHi);
  ctx.inspectGrid?.(g, 'root');

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts: [],
    kineticParts: [],
  });

  // Normalize vertex buffer Y so minY === bounds.min.y === 0
  let bufMinY = Infinity;
  let bufMaxY = -Infinity;
  const meshes = [];
  if (handle?.root?.traverse) {
    handle.root.traverse((obj) => {
      if (obj?.isMesh && obj.geometry?.attributes?.position) {
        meshes.push(obj);
        const pos = obj.geometry.attributes.position.array;
        for (let i = 1; i < pos.length; i += 3) {
          const y = pos[i];
          if (y < bufMinY) bufMinY = y;
          if (y > bufMaxY) bufMaxY = y;
        }
      }
    });
  }
  if (Number.isFinite(bufMinY) && Math.abs(bufMinY) > 1e-6) {
    for (const m of meshes) {
      const attr = m.geometry.attributes.position;
      const arr = attr.array;
      for (let i = 1; i < arr.length; i += 3) {
        arr[i] -= bufMinY;
      }
      attr.needsUpdate = true;
      m.geometry.computeBoundingBox?.();
      m.geometry.computeBoundingSphere?.();
    }
    if (handle.bounds?.min && handle.bounds?.max) {
      handle.bounds.min.y = 0;
      handle.bounds.max.y = bufMaxY - bufMinY;
    }
  } else if (handle.bounds?.min && Number.isFinite(bufMinY)) {
    handle.bounds.min.y = bufMinY;
    handle.bounds.max.y = bufMaxY;
  }

  handle.groundOffsetY = 0;
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
