import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_as_furn_celestial_scroll_pigeonhole_rack';

const VS = 0.017;
const DIM_X = 88;
const DIM_Y = 122;
const DIM_Z = 44;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '星象羊皮卷宗九宫博古柜',
  nameEn: 'Nine-Palace Celestial Vellum Scroll Pigeonhole Cabinet',
  functionalSlotType: 'display_shelf',
  footprintW: 2,
  footprintD: 1,
  heightM: 2.04,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 4,
    displaySlotCapacity: 9,
    storageSlotCapacity: 9,
    customerSeatCapacity: 0,
    lightRadiusM: 1.2,
  },
  actionId: 'inspect_display_goods',
  palette: {
    oakIndigoDark: 0x1e2230,
    oakIndigoMain: 0x2c3247,
    oakWarmTrim: 0x4f4037,
    walnutMid: 0x6b5344,
    alabaster: 0xd8d3c8,
    stonePlinth: 0x5c6070,
    orreryBrass: 0xc9a34e,
    bronzeDark: 0x8a6a2a,
    ironDark: 0x1b1e28,
    velvetNavy: 0x223354,
    starSilver: 0xbae6fd,
  },
  tags: [
    'cultures',
    'neutral_astral_monastic_order',
    'furnishing',
    'display_shelf',
    'scroll_rack',
  ],
};

const KINETIC_METADATA = [
  {
    node: 'pullout_reading_tray',
    kind: 'linear_slide',
    pivotLocal: { x: 0, y: toLocalY(45), z: toLocalZ(36) },
    axis: [0, 0, 1],
    rangeM: [0, 0.34],
    restM: 0.14,
  },
  {
    node: 'secret_scroll_door_left',
    kind: 'hinge_door',
    pivotLocal: { x: toLocalX(10), y: toLocalY(22), z: toLocalZ(36) },
    axis: [0, 1, 0],
    rangeRad: [0, 1.57],
    restRad: 0,
  },
  {
    node: 'secret_scroll_door_right',
    kind: 'hinge_door',
    pivotLocal: { x: toLocalX(78), y: toLocalY(22), z: toLocalZ(36) },
    axis: [0, 1, 0],
    rangeRad: [-1.57, 0],
    restRad: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'astral_scroll_archive_rack',
  surfaceTopY: toLocalY(46),
  storageProfile: {
    slots: 9,
    capacityKg: 54,
  },
  articulations: [
    {
      node: 'pullout_reading_tray',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: 0, y: toLocalY(45), z: toLocalZ(36) },
      range: [0, 0.34],
    },
    {
      node: 'secret_scroll_door_left',
      kind: 'hinge_door',
      axis: 'y',
      pivotLocal: { x: toLocalX(10), y: toLocalY(22), z: toLocalZ(36) },
      range: [0, 1.57],
    },
    {
      node: 'secret_scroll_door_right',
      kind: 'hinge_door',
      axis: 'y',
      pivotLocal: { x: toLocalX(78), y: toLocalY(22), z: toLocalZ(36) },
      range: [-1.57, 0],
    },
  ],
  interactionSockets: [
    {
      id: 'consult_scrolls_front',
      label: 'Consult Celestial Scroll Pigeonholes',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(58) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(46), z: toLocalZ(42) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(64) },
        facingYaw: 0,
      },
    },
    {
      id: 'lower_vault_access',
      label: 'Lower Secret Scroll Vault Cabinet',
      approachLocal: {
        position: { x: toLocalX(26), y: 0, z: toLocalZ(56) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(26), y: toLocalY(22), z: toLocalZ(37) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(26), y: 0, z: toLocalZ(62) },
        facingYaw: 0,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'pigeonhole_scroll_storage',
      kind: 'storage',
      socket: 'consult_scrolls_front',
      accepts: ['star_chart_scroll', 'ephemeris_roll', 'astral_almanac', 'parchment_tube'],
      slots: 6,
      at: [0, toLocalY(74), toLocalZ(22)],
    },
    {
      id: 'lower_vault_storage',
      kind: 'storage',
      socket: 'lower_vault_access',
      node: 'secret_scroll_door_left',
      accepts: ['sealed_codex', 'star_chart_scroll', 'brass_astrolabe', 'astral_almanac'],
      slots: 3,
      at: [toLocalX(26), toLocalY(20), toLocalZ(24)],
    },
    {
      id: 'pigeonhole_scroll_display',
      kind: 'display',
      socket: 'consult_scrolls_front',
      accepts: ['star_chart_scroll', 'ephemeris_roll', 'brass_orrery_orb', 'celestial_globe'],
      clearanceM: [1.08, 0.88, 0.38],
      at: [0, toLocalY(74), toLocalZ(26)],
    },
    {
      id: 'pullout_reading_surface',
      kind: 'surface',
      socket: 'consult_scrolls_front',
      node: 'pullout_reading_tray',
      accepts: ['star_chart_scroll', 'brass_divider', 'quill_ink_set', 'crystal_lens'],
      clearanceM: [1.04, 0.36, 0.28],
      at: [0, toLocalY(46), toLocalZ(39)],
    },
    {
      id: 'zodiac_index_text',
      kind: 'text',
      socket: 'consult_scrolls_front',
      at: [0, toLocalY(66), toLocalZ(35)],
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

function buildCelestialScrollRackVoxels(g, isHi) {
  const p = spec.palette;
  const oakDark = p.oakIndigoDark;
  const oakMain = p.oakIndigoMain;
  const oakWarm = p.oakWarmTrim;
  const walnut = p.walnutMid;
  const alabaster = p.alabaster;
  const stone = p.stonePlinth;
  const brass = p.orreryBrass;
  const bronze = p.bronzeDark;
  const iron = p.ironDark;
  const velvet = p.velvetNavy;
  const silver = p.starSilver;

  // 1. Stepped Alabaster & Stone Plinth Base (flush on Y=0..5)
  fillBox(g, 5, 0, 5, 83, 2, 37, stone);
  fillBox(g, 6, 3, 6, 82, 4, 36, alabaster);
  fillBox(g, 6, 5, 6, 82, 5, 36, brass);

  // 2. Lower Lockable Secret-Scroll Vault Cabinet (Y=6..41, hollow interior)
  fillGrainBox(g, 6, 6, 6, 82, 41, 8, oakDark, iron, oakMain, 'x'); // rear wall
  fillGrainBox(g, 6, 6, 9, 9, 41, 35, oakMain, oakDark, oakWarm, 'y'); // left wall
  fillGrainBox(g, 79, 6, 9, 82, 41, 35, oakMain, oakDark, oakWarm, 'y'); // right wall
  fillGrainBox(g, 6, 6, 34, 82, 8, 36, oakDark, iron, oakMain, 'x'); // bottom sill
  fillGrainBox(g, 6, 39, 34, 82, 41, 36, oakDark, iron, oakMain, 'x'); // top rail
  // Central vertical mullion stile between cabinet doors
  fillBox(g, 42, 8, 34, 46, 39, 36, oakDark);

  // Twin Lockable Secret-Scroll Cabinet Doors (secret_scroll_door_left & right)
  for (const [dx0, dx1] of [[10, 41], [47, 78]]) {
    fillBox(g, dx0, 9, 35, dx1, 38, 36, oakMain);
    // Recessed pointed-arch panel frame on each door
    fillBox(g, dx0 + 3, 12, 36, dx1 - 3, 35, 36, oakDark);
    fillGrainBox(g, dx0 + 5, 14, 36, dx1 - 5, 33, 36, oakWarm, oakDark, walnut, 'y');
    // Brass strap hinges on outer edges
    const hx = dx0 < 44 ? dx0 : dx1 - 2;
    fillBox(g, hx, 12, 36, hx + 2, 14, 37, bronze);
    fillBox(g, hx, 33, 36, hx + 2, 35, 37, bronze);
  }
  // Central Sculpted Brass Astrolabe Lock Clasp Medallion (X=39..49, Y=20..28, Z=37)
  fillBox(g, 39, 20, 37, 49, 28, 37, bronze);
  fillBox(g, 41, 21, 37, 47, 27, 37, brass);
  fillBox(g, 43, 23, 37, 45, 25, 37, oakDark);
  setVox(g, 44, 24, 38, silver);

  // 3. Moulded Counter Ledge & Pull-Out Velvet Scroll-Reading Tray (Y=42..46, ZERO baked items!)
  fillGrainBox(g, 4, 42, 5, 84, 44, 37, oakDark, iron, oakMain, 'x');
  fillBox(g, 4, 44, 5, 84, 44, 37, oakWarm);
  // Partially extended pull-out reading tray (Z=36..42, Y=44..46)
  fillGrainBox(g, 12, 44, 36, 76, 45, 42, oakMain, oakDark, oakWarm, 'x');
  // Deep midnight-navy velvet reading surface inlay (Y=46)
  fillBox(g, 14, 46, 36, 74, 46, 41, velvet);
  // Raised brass scroll-retaining edge lip along front & sides of tray
  fillBox(g, 12, 46, 42, 76, 46, 42, brass);
  fillBox(g, 12, 46, 36, 13, 46, 42, brass);
  fillBox(g, 75, 46, 36, 76, 46, 42, brass);
  // Twin brass pull rings on front edge of pullout tray
  fillBox(g, 24, 44, 43, 28, 45, 43, brass);
  fillBox(g, 60, 44, 43, 64, 45, 43, brass);

  // 4. Upper Nine-Palace Empty Celestial Scroll Pigeonhole Grid (Y=47..101, ZERO baked scrolls!)
  // Rear backboard & thick outer stiles
  fillGrainBox(g, 6, 45, 6, 82, 102, 8, oakDark, iron, oakMain, 'x');
  fillGrainBox(g, 6, 45, 9, 10, 102, 34, oakMain, oakDark, oakWarm, 'y');
  fillGrainBox(g, 78, 45, 9, 82, 102, 34, oakMain, oakDark, oakWarm, 'y');

  // Four horizontal shelves dividing 3 empty rows (Y=47..48, 65..66, 83..84, 100..101)
  for (const sy of [47, 65, 83, 100]) {
    fillGrainBox(g, 10, sy, 9, 78, sy + 1, 34, oakWarm, oakDark, walnut, 'x');
  }
  // Two interior vertical dividers creating 3 columns x 3 rows = 9 strictly EMPTY cubbies!
  for (const dx of [32, 55]) {
    fillGrainBox(g, dx, 49, 9, dx + 1, 99, 34, oakWarm, oakDark, walnut, 'y');
  }
  // Subtle curved V-cradle rest notches along rear backboard of each empty cubby
  const bayCenters = [21, 44, 67];
  const rowBases = [49, 67, 85];
  for (const ry of rowBases) {
    for (const bx of bayCenters) {
      fillBox(g, bx - 9, ry, 9, bx - 7, ry + 1, 11, oakDark);
      fillBox(g, bx + 7, ry, 9, bx + 9, ry + 1, 11, oakDark);
    }
  }

  // Nine Brass Zodiac / Star-House Index Plaques mounted on shelf lips
  for (const sy of [47, 65, 83]) {
    for (const bx of bayCenters) {
      fillBox(g, bx - 4, sy, 35, bx + 4, sy + 1, 35, bronze);
      fillBox(g, bx - 3, sy, 35, bx + 3, sy + 1, 35, brass);
    }
  }

  // 5. Carved Domed Arch Pediment Cornice & Brass Sun-Crescent Celestial Crest (Y=102..121)
  fillGrainBox(g, 3, 102, 4, 85, 104, 37, oakDark, iron, oakMain, 'x');
  fillBox(g, 4, 104, 5, 84, 104, 36, alabaster); // contrasting alabaster frieze band
  fillGrainBox(g, 2, 105, 3, 86, 107, 38, oakMain, oakDark, oakWarm, 'x');

  // Curved arched dome pediment hood (X=14..74, Y=108..116)
  for (let x = 14; x <= 74; x++) {
    const nx = (x - 44) / 30;
    const archH = Math.round(Math.sqrt(Math.max(0, 1 - nx * nx)) * 8);
    if (archH <= 0) continue;
    fillBox(g, x, 108, 8, x, 108 + archH, 32, oakDark);
    setVox(g, x, 108 + archH, 33, brass);
    if (archH >= 2) {
      fillBox(g, x, 108, 33, x, 108 + archH - 1, 33, alabaster);
    }
  }
  // Central Burnished-Brass Armillary Ring & Crescent-Moon Celestial Crest (X=37..51, Y=109..121)
  for (let a = 0; a < 24; a++) {
    const rad = (a / 24) * Math.PI * 2;
    const rx = Math.round(44 + Math.cos(rad) * 5.8);
    const ry = Math.round(115 + Math.sin(rad) * 5.8);
    setVox(g, rx, ry, 34, brass);
    setVox(g, rx, ry, 33, bronze);
  }
  // Inner crescent moon & star prism core inside armillary ring
  fillBox(g, 42, 113, 34, 46, 117, 34, silver);
  fillBox(g, 43, 114, 34, 47, 116, 34, oakDark);
  setVox(g, 45, 115, 35, brass);
  // Twin corner brass spirelet finials atop cornice
  for (const fx of [7, 80]) {
    fillBox(g, fx, 108, 32, fx + 2, 112, 34, bronze);
    fillBox(g, fx + 1, 113, 33, fx + 1, 116, 33, brass);
  }

  // 6. LOD0-only Astral Monastic craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Carved dentil molding beneath cornice & counter ledge
    for (let dx = 6; dx <= 82; dx += 4) {
      fillBox(g, dx, 101, 35, dx + 1, 101, 36, alabaster);
      fillBox(g, dx, 41, 36, dx + 1, 41, 37, brass);
    }
    // Vertical brass inlay flutes on outer cabinet stiles
    for (const sx of [8, 80]) {
      for (let fy = 50; fy <= 98; fy += 4) {
        setVox(g, sx, fy, 35, brass);
      }
    }
    // Fine brass corner studs on lower vault door panels
    for (const [dx0, dx1] of [[10, 41], [47, 78]]) {
      setVox(g, dx0 + 4, 13, 37, brass);
      setVox(g, dx1 - 4, 13, 37, brass);
      setVox(g, dx0 + 4, 34, 37, brass);
      setVox(g, dx1 - 4, 34, 37, brass);
    }
    // Tiny star-silver index rivets beside each zodiac plaque
    for (const sy of [47, 65, 83]) {
      for (const bx of bayCenters) {
        setVox(g, bx - 5, sy + 1, 35, silver);
        setVox(g, bx + 5, sy + 1, 35, silver);
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildCelestialScrollRackVoxels(g, isHi);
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
