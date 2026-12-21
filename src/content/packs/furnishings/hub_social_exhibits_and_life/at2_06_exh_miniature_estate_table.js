import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_miniature_estate_table';

const VS = 0.018;
const DIM_X = 126;
const DIM_Y = 78;
const DIM_Z = 84;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '庄园沙盘桌',
  nameEn: 'Miniature Estate Blueprint Table',
  functionalSlotType: 'display_shelf',
  footprintW: 3,
  footprintD: 2,
  heightM: 1.38,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 5,
    displaySlotCapacity: 6,
    storageSlotCapacity: 2,
    customerSeatCapacity: 0,
    lightRadiusM: 2.0,
  },
  actionId: 'inspect_estate_blueprint_model',
  palette: {
    stoneDark: 0x484c54,
    stoneMain: 0x808691,
    woodDark: 0x422c1d,
    woodMain: 0x6e4a31,
    woodLight: 0xa17350,
    ironDark: 0x2b2f38,
    brass: 0xe3b44b,
    bronze: 0x996d33,
    glass: 0x66c4d9,
    velvetA: 0x9c3d35,
    velvetB: 0xe6dec8,
    foliage: 0x529448,
    glowAccent: 0xffe078,
  },
  tags: ['furnishings', 'hub_exhibit', 'blueprint', 'estate_model', 'display_shelf'],
};

const KINETIC_METADATA = [
  {
    node: 'blueprint_drawer_west',
    kind: 'linear_slide',
    pivotLocal: { x: toLocalX(40), y: toLocalY(41), z: toLocalZ(10) },
    axis: [0, 0, -1],
    rangeM: [0, 0.3],
    restM: 0,
  },
  {
    node: 'blueprint_drawer_east',
    kind: 'linear_slide',
    pivotLocal: { x: toLocalX(86), y: toLocalY(41), z: toLocalZ(10) },
    axis: [0, 0, -1],
    rangeM: [0, 0.3],
    restM: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'hub_exhibit_vitrine_table',
  surfaceTopY: toLocalY(50),
  storageProfile: {
    slots: 2,
    capacityKg: 30,
  },
  articulations: [
    {
      node: 'blueprint_drawer_west',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: toLocalX(40), y: toLocalY(41), z: toLocalZ(10) },
      range: [0, 0.3],
    },
    {
      node: 'blueprint_drawer_east',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: toLocalX(86), y: toLocalY(41), z: toLocalZ(10) },
      range: [0, 0.3],
    },
  ],
  interactionSockets: [
    {
      id: 'viewer_south',
      label: 'South Exhibit Viewing Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-6) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(53), z: toLocalZ(8) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-10) },
        facingYaw: 0,
      },
    },
    {
      id: 'viewer_north',
      label: 'North Exhibit Viewing Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(90) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(53), z: toLocalZ(76) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(94) },
        facingYaw: Math.PI,
      },
    },
    {
      id: 'viewer_west',
      label: 'West Blueprint Rim Stance',
      approachLocal: {
        position: { x: toLocalX(-8), y: 0, z: 0 },
        facingYaw: Math.PI * 0.5,
      },
      contactLocal: {
        position: { x: toLocalX(8), y: toLocalY(53), z: 0 },
        facingYaw: Math.PI * 0.5,
      },
      exitLocal: {
        position: { x: toLocalX(-12), y: 0, z: 0 },
        facingYaw: -Math.PI * 0.5,
      },
    },
    {
      id: 'viewer_east',
      label: 'East Plaque Inspection Stance',
      approachLocal: {
        position: { x: toLocalX(134), y: 0, z: 0 },
        facingYaw: -Math.PI * 0.5,
      },
      contactLocal: {
        position: { x: toLocalX(118), y: toLocalY(53), z: 0 },
        facingYaw: -Math.PI * 0.5,
      },
      exitLocal: {
        position: { x: toLocalX(138), y: 0, z: 0 },
        facingYaw: Math.PI * 0.5,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'estate_model_display',
      kind: 'display',
      socket: 'viewer_south',
      accepts: ['miniature_manor', 'miniature_tree', 'miniature_bridge', 'boundary_marker'],
      clearanceM: [1.76, 0.42, 1.02],
      at: [0, toLocalY(50), 0],
    },
    {
      id: 'rim_inspection_surface',
      kind: 'surface',
      socket: 'viewer_west',
      accepts: ['blueprint_scroll', 'magnifying_glass', 'brass_caliper', 'estate_deed'],
      clearanceM: [0.22, 0.28, 1.04],
      at: [toLocalX(8), toLocalY(53), 0],
    },
    {
      id: 'lower_folio_surface',
      kind: 'surface',
      socket: 'viewer_north',
      accepts: ['blueprint_tube', 'survey_folio', 'model_crate'],
      clearanceM: [1.48, 0.34, 0.72],
      at: [0, toLocalY(16), 0],
    },
    {
      id: 'blueprint_drawer_west_storage',
      kind: 'storage',
      socket: 'viewer_south',
      node: 'blueprint_drawer_west',
      accepts: ['blueprint_scroll', 'estate_deed', 'survey_folio', 'miniature_manor'],
      slots: 1,
      at: [toLocalX(40), toLocalY(41), toLocalZ(11)],
    },
    {
      id: 'blueprint_drawer_east_storage',
      kind: 'storage',
      socket: 'viewer_south',
      node: 'blueprint_drawer_east',
      accepts: ['blueprint_scroll', 'magnifying_glass', 'boundary_marker', 'miniature_tree'],
      slots: 1,
      at: [toLocalX(86), toLocalY(41), toLocalZ(11)],
    },
    {
      id: 'estate_plaque_text',
      kind: 'text',
      socket: 'viewer_east',
      at: [0, toLocalY(54), toLocalZ(5)],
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

function buildMiniatureEstateTableVoxels(g, isHi) {
  const p = spec.palette;
  const walnutDark = p.woodDark;
  const walnutMain = p.woodMain;
  const walnutLight = p.woodLight;
  const iron = p.ironDark;
  const brass = p.brass;
  const bronze = p.bronze;
  const feltMain = p.foliage;
  const feltGrid = 0x3b7034;
  const feltSoft = 0x62a656;

  // 1. Four Heavy Dark Walnut Exhibition Pedestal Legs (flush on Y=0..46)
  const legCorners = [
    [9, 9],
    [109, 9],
    [9, 67],
    [109, 67],
  ];
  for (const [lx, lz] of legCorners) {
    // Cast-bronze & iron floor shoes (Y=0..2)
    fillBox(g, lx, 0, lz, lx + 7, 1, lz + 7, iron);
    fillBox(g, lx, 2, lz, lx + 7, 2, lz + 7, bronze);
    // Stepped walnut plinth (Y=3..6)
    fillGrainBox(g, lx, 3, lz, lx + 7, 6, lz + 7, walnutDark, walnutDark, walnutMain, 'y');
    // Tapered column leg shaft (Y=7..33)
    fillGrainBox(g, lx + 1, 7, lz + 1, lx + 6, 33, lz + 6, walnutMain, walnutDark, walnutLight, 'y');
    // Brass base & capital collar bands
    fillBox(g, lx, 11, lz, lx + 7, 12, lz + 7, brass);
    fillBox(g, lx, 33, lz, lx + 7, 34, lz + 7, brass);
    // Upper capital block joining apron (Y=35..46)
    fillGrainBox(g, lx, 35, lz, lx + 7, 46, lz + 7, walnutDark, walnutDark, walnutMain, 'y');
  }

  // 2. Lower Perimeter Stretchers & Empty Blueprint Folio Shelf (Y=11..15, ZERO baked tubes)
  fillGrainBox(g, 17, 11, 11, 108, 14, 14, walnutDark, walnutDark, walnutMain, 'x');
  fillGrainBox(g, 17, 11, 69, 108, 14, 72, walnutDark, walnutDark, walnutMain, 'x');
  fillGrainBox(g, 11, 11, 15, 14, 14, 68, walnutDark, walnutDark, walnutMain, 'z');
  fillGrainBox(g, 111, 11, 15, 114, 14, 68, walnutDark, walnutDark, walnutMain, 'z');
  // Slatted empty lower shelf deck (Y=13..15)
  fillGrainBox(g, 18, 13, 18, 107, 15, 65, walnutMain, walnutDark, walnutLight, 'x');
  fillBox(g, 18, 16, 18, 107, 16, 19, walnutDark);
  fillBox(g, 18, 16, 64, 107, 16, 65, walnutDark);

  // 3. Apron Cabinet & Two Wide Blueprint-Scroll Drawers (Y=35..46)
  fillGrainBox(g, 17, 35, 10, 108, 45, 13, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 17, 35, 70, 108, 45, 73, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 10, 35, 17, 13, 45, 66, walnutMain, walnutDark, walnutLight, 'z');
  fillGrainBox(g, 112, 35, 17, 115, 45, 66, walnutMain, walnutDark, walnutLight, 'z');
  // Solid bottom floor beneath recessed display tray (Y=45..47)
  fillGrainBox(g, 12, 45, 12, 113, 47, 71, walnutDark, walnutDark, walnutMain, 'x');

  // Two wide front-facing blueprint-roll drawers (blueprint_drawer_west & blueprint_drawer_east)
  for (const [dx0, dx1] of [[22, 59], [67, 104]]) {
    fillBox(g, dx0, 37, 9, dx1, 44, 9, walnutDark);
    fillGrainBox(g, dx0 + 2, 38, 9, dx1 - 2, 43, 9, walnutLight, walnutMain, walnutLight, 'x');
    const mid = (dx0 + dx1) >> 1;
    // Brass card-label frame & bail pull
    fillBox(g, mid - 4, 40, 8, mid + 4, 42, 8, brass);
    fillBox(g, mid - 2, 41, 8, mid + 2, 41, 8, bronze);
    // Brass lock escutcheon on side of pull
    fillBox(g, dx0 + 6, 40, 8, dx0 + 8, 42, 8, brass);
    setVox(g, dx0 + 7, 41, 8, iron);
  }

  // Rear apron brass Estate Survey Nameplate
  fillBox(g, 46, 37, 74, 80, 44, 74, bronze);
  fillBox(g, 48, 38, 74, 78, 43, 74, walnutDark);
  fillBox(g, 50, 40, 75, 76, 41, 75, brass);

  // 4. Moulded Tabletop Rim, Brass Scale Frame & Recessed Pale-Green Survey-Grid Bed (Y=47..53)
  fillGrainBox(g, 5, 47, 5, 120, 49, 78, walnutDark, walnutDark, walnutMain, 'x');
  // Four raised walnut display rim walls (outer X=4..121, Z=4..79; inner cavity X=13..112, Z=13..70)
  fillGrainBox(g, 4, 50, 4, 121, 52, 12, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 4, 50, 71, 121, 52, 79, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 4, 50, 13, 12, 52, 70, walnutMain, walnutDark, walnutLight, 'z');
  fillGrainBox(g, 113, 50, 13, 121, 52, 70, walnutMain, walnutDark, walnutLight, 'z');
  // Top polished walnut rim bevel (Y=53)
  fillBox(g, 5, 53, 5, 120, 53, 11, walnutLight);
  fillBox(g, 5, 53, 72, 120, 53, 78, walnutLight);
  fillBox(g, 5, 53, 12, 11, 53, 71, walnutLight);
  fillBox(g, 114, 53, 12, 120, 53, 71, walnutLight);

  // Continuous brass scale-ruler border framing the inner display well (Y=53)
  fillBox(g, 12, 50, 12, 113, 53, 12, bronze);
  fillBox(g, 12, 50, 71, 113, 53, 71, bronze);
  fillBox(g, 12, 50, 13, 12, 53, 70, bronze);
  fillBox(g, 113, 50, 13, 113, 53, 70, bronze);
  fillBox(g, 12, 53, 10, 113, 53, 11, brass);
  fillBox(g, 12, 53, 72, 113, 53, 73, brass);
  fillBox(g, 10, 53, 12, 11, 53, 71, brass);
  fillBox(g, 114, 53, 12, 115, 53, 71, brass);

  // Front angled brass exhibit title plaque on rim (Z=4..6, X=52..74)
  fillBox(g, 52, 53, 4, 74, 54, 6, bronze);
  fillBox(g, 54, 54, 4, 72, 55, 5, brass);

  // Recessed Pale-Green Velvet / Architectural Survey-Grid Bed (Y=48..50, ZERO baked houses/trees!)
  for (let z = 13; z <= 70; z++) {
    for (let x = 13; x <= 112; x++) {
      g.set(x, 48, z, walnutDark);
      g.set(x, 49, z, feltGrid);
      const isGridX = (x - 13) % 10 === 0;
      const isGridZ = (z - 13) % 10 === 0;
      let col = feltMain;
      if (isGridX || isGridZ) {
        col = feltGrid;
      } else if (((x + z) & 3) === 0) {
        col = feltSoft;
      }
      g.set(x, 50, z, col);
    }
  }

  // 5. Four Brass Vitrine Corner Stanchion Posts & Open Crown Frame (Y=53..76)
  const postCorners = [
    [6, 6],
    [116, 6],
    [6, 74],
    [116, 74],
  ];
  for (const [px, pz] of postCorners) {
    // Stepped bronze pedestal socket at corner
    fillBox(g, px, 53, pz, px + 3, 55, pz + 3, bronze);
    // Slender vertical brass vitrine corner pillar (Y=56..74)
    fillBox(g, px + 1, 56, pz + 1, px + 2, 74, pz + 2, brass);
    // Corner finial cap atop crown
    fillBox(g, px + 1, 76, pz + 1, px + 2, 77, pz + 2, brass);
  }
  // Open rectangular brass vitrine crown frame rails (Y=74..75)
  fillBox(g, 7, 74, 7, 118, 75, 8, brass);
  fillBox(g, 7, 74, 75, 118, 75, 76, brass);
  fillBox(g, 7, 74, 9, 8, 75, 74, brass);
  fillBox(g, 117, 74, 9, 118, 75, 74, brass);
  // Subtle lower glass-channel bronze trim beads along vitrine base
  fillBox(g, 10, 54, 7, 115, 54, 8, bronze);
  fillBox(g, 10, 54, 75, 115, 54, 76, bronze);
  fillBox(g, 7, 54, 10, 8, 54, 73, bronze);
  fillBox(g, 117, 54, 10, 118, 54, 73, bronze);

  // 6. LOD0-only fine craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Fine brass scale tick-marks along all four tabletop ruler strips
    for (let tx = 16; tx <= 110; tx += 5) {
      setVox(g, tx, 53, 11, iron);
      setVox(g, tx, 53, 72, iron);
      if ((tx - 16) % 10 === 0) {
        setVox(g, tx, 53, 10, iron);
        setVox(g, tx, 53, 73, iron);
      }
    }
    for (let tz = 16; tz <= 68; tz += 5) {
      setVox(g, 11, 53, tz, iron);
      setVox(g, 114, 53, tz, iron);
      if ((tz - 16) % 10 === 0) {
        setVox(g, 10, 53, tz, iron);
        setVox(g, 115, 53, tz, iron);
      }
    }
    // Flush brass survey cross-pins at major grid intersections on the empty felt bed
    for (let gz = 23; gz <= 63; gz += 20) {
      for (let gx = 23; gx <= 103; gx += 20) {
        setVox(g, gx, 50, gz, brass);
      }
    }
    // Carved walnut dentil molding beneath tabletop overhang
    for (let dx = 9; dx <= 116; dx += 4) {
      fillBox(g, dx, 46, 5, dx + 1, 47, 5, walnutLight);
      fillBox(g, dx, 46, 78, dx + 1, 47, 78, walnutLight);
    }
    for (let dz = 9; dz <= 74; dz += 4) {
      fillBox(g, 5, 46, dz, 5, 47, dz + 1, walnutLight);
      fillBox(g, 120, 46, dz, 120, 47, dz + 1, walnutLight);
    }
    // Mid-height brass collar rings on the four vitrine stanchions
    for (const [px, pz] of postCorners) {
      fillBox(g, px, 64, pz, px + 3, 65, pz + 3, bronze);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  buildMiniatureEstateTableVoxels(g, isHi);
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

function _w7CraftPaint(g, defaultPreset = 'timber') {
  if (!g || g._w7CraftPainted) return g;
  g._w7CraftPainted = true;
  const cache = new Map();
  const pickPreset = (matKey) => {
    const k = typeof matKey === 'string' ? matKey.toLowerCase() : '';
    if (!k || k === 'matte' || k === 'matte_voxel' || k === '1') return defaultPreset;
    if (/emissive|glow|flame|lava|fire|crystal_glow/.test(k)) return null;
    if (/metal|iron|steel|brass|bronze|copper|gold|silver/.test(k)) return 'metal';
    if (/endgrain/.test(k)) return 'endgrain';
    if (/timber|wood|oak|birch|bark|bamboo|walnut/.test(k)) return 'timber';
    if (/ashlar|stone|granite|slate|marble|obsidian|basalt|rock/.test(k)) return 'ashlar';
    if (/plaster|clay|terracotta|bone|ivory|horn|chalk|parchment/.test(k)) return 'plaster';
    if (/tile|brick/.test(k)) return 'tile';
    if (/thatch|straw|rope|hemp|wicker|rattan|burlap/.test(k)) return 'thatch';
    if (/silk|cloth|fabric|velvet|linen|banner|tapestry/.test(k)) return 'silk';
    if (/fur|hide|leather|pelt/.test(k)) return 'fur';
    if (/feather|plume/.test(k)) return 'feather';
    if (/scale|chitin|shell|carapace/.test(k)) return 'scale';
    if (/glaze|ceramic|porcelain|glass|crystal|gem|amber|jade/.test(k)) return 'glaze';
    return defaultPreset;
  };
  const sampler = (preset, hex) => {
    const key = preset + ':' + (hex >>> 0);
    let fn = cache.get(key);
    if (!fn) {
      fn = paint(preset, hex);
      cache.set(key, fn);
    }
    return fn;
  };
  const origSet = g.set.bind(g);
  const origBox = g.box.bind(g);
  const origEllipsoid = g.ellipsoid.bind(g);
  g.set = (x, y, z, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origSet(x, y, z, sampler(preset, colorHex), matKey);
    }
    return origSet(x, y, z, colorHex, matKey);
  };
  g.box = (x0, y0, z0, x1, y1, z1, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origBox(x0, y0, z0, x1, y1, z1, sampler(preset, colorHex), matKey);
    }
    return origBox(x0, y0, z0, x1, y1, z1, colorHex, matKey);
  };
  g.ellipsoid = (cx, cy, cz, rx, ry, rz, colorHex, matKey = 1) => {
    if (typeof colorHex === 'number') {
      const preset = pickPreset(matKey);
      if (preset) return origEllipsoid(cx, cy, cz, rx, ry, rz, sampler(preset, colorHex), matKey);
    }
    return origEllipsoid(cx, cy, cz, rx, ry, rz, colorHex, matKey);
  };
  return g;
}
