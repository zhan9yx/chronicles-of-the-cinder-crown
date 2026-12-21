import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_deed_registry_desk';

const VS = 0.018;
const DIM_X = 128;
const DIM_Y = 88;
const DIM_Z = 56;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '地契签押柜',
  nameEn: 'Chancery Land-Deed Registry Desk',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 1,
  heightM: 1.56,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 4,
    displaySlotCapacity: 4,
    storageSlotCapacity: 12,
    customerSeatCapacity: 0,
    lightRadiusM: 2.2,
  },
  actionId: 'register_estate_deed',
  palette: {
    stoneDark: 0x424652,
    stoneMain: 0x6c7282,
    woodDark: 0x3b271a,
    woodMain: 0x63432d,
    woodLight: 0x916546,
    ironDark: 0x252830,
    brass: 0xe0b248,
    bronze: 0x996d32,
    glass: 0xf2e8cf,
    velvetA: 0x265446,
    velvetB: 0x992e36,
    foliage: 0x4a7d52,
    glowAccent: 0xffcf63,
  },
  tags: ['furnishings', 'hub_social', 'land_registry', 'counter', 'deed_desk'],
};

const KINETIC_METADATA = [
  {
    node: 'left_archive_drawer',
    kind: 'linear_slide',
    pivotLocal: { x: toLocalX(22), y: toLocalY(28), z: toLocalZ(9) },
    axis: [0, 0, -1],
    rangeM: [0, 0.3],
    restM: 0,
  },
  {
    node: 'right_archive_drawer',
    kind: 'linear_slide',
    pivotLocal: { x: toLocalX(106), y: toLocalY(28), z: toLocalZ(9) },
    axis: [0, 0, -1],
    rangeM: [0, 0.3],
    restM: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'chancery_registry_counter',
  surfaceTopY: toLocalY(51),
  storageProfile: {
    slots: 12,
    capacityKg: 60,
  },
  articulations: [
    {
      node: 'left_archive_drawer',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: toLocalX(22), y: toLocalY(28), z: toLocalZ(9) },
      range: [0, 0.3],
    },
    {
      node: 'right_archive_drawer',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: toLocalX(106), y: toLocalY(28), z: toLocalZ(9) },
      range: [0, 0.3],
    },
  ],
  interactionSockets: [
    {
      id: 'clerk_station',
      label: 'Clerk Registry Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-8) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(51), z: toLocalZ(8) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-12) },
        facingYaw: 0,
      },
    },
    {
      id: 'visitor_counter',
      label: 'Visitor Counter Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(64) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(51), z: toLocalZ(48) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(68) },
        facingYaw: Math.PI,
      },
    },
    {
      id: 'archive_left',
      label: 'Left Archive Pedestal Stance',
      approachLocal: {
        position: { x: toLocalX(22), y: 0, z: toLocalZ(-6) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(22), y: toLocalY(32), z: toLocalZ(8) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(22), y: 0, z: toLocalZ(-10) },
        facingYaw: 0,
      },
    },
    {
      id: 'archive_right',
      label: 'Right Seal Tray and Drawer Stance',
      approachLocal: {
        position: { x: toLocalX(106), y: 0, z: toLocalZ(-6) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(106), y: toLocalY(50), z: toLocalZ(8) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(106), y: 0, z: toLocalZ(-10) },
        facingYaw: 0,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'registry_station',
      kind: 'station',
      socket: 'clerk_station',
      domain: 'registry',
      at: [0, toLocalY(51), toLocalZ(20)],
    },
    {
      id: 'writing_blotter_surface',
      kind: 'surface',
      socket: 'clerk_station',
      accepts: ['land_deed', 'charter_scroll', 'ledger_book', 'quill_ink_set', 'wax_seal_stamp'],
      clearanceM: [1.44, 0.38, 0.44],
      at: [0, toLocalY(51), toLocalZ(22)],
    },
    {
      id: 'seal_tray_display',
      kind: 'display',
      socket: 'archive_right',
      accepts: ['wax_seal_stamp', 'signet_ring', 'brass_seal_press', 'quill_ink_set'],
      clearanceM: [0.34, 0.26, 0.28],
      at: [toLocalX(105), toLocalY(50), toLocalZ(21)],
    },
    {
      id: 'pigeonhole_archive_storage',
      kind: 'storage',
      socket: 'clerk_station',
      accepts: ['land_deed', 'charter_scroll', 'property_dossier', 'visit_permit'],
      slots: 6,
      at: [0, toLocalY(64), toLocalZ(38)],
    },
    {
      id: 'left_drawer_storage',
      kind: 'storage',
      socket: 'archive_left',
      node: 'left_archive_drawer',
      accepts: ['land_deed', 'ledger_book', 'tax_roll', 'property_dossier'],
      slots: 3,
      at: [toLocalX(22), toLocalY(28), toLocalZ(12)],
    },
    {
      id: 'right_drawer_storage',
      kind: 'storage',
      socket: 'archive_right',
      node: 'right_archive_drawer',
      accepts: ['land_deed', 'ledger_book', 'wax_seal_stamp', 'visit_permit'],
      slots: 3,
      at: [toLocalX(106), toLocalY(28), toLocalZ(12)],
    },
    {
      id: 'registry_plaque_text',
      kind: 'text',
      socket: 'visitor_counter',
      at: [0, toLocalY(32), toLocalZ(49)],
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

function buildDeedRegistryDeskVoxels(g, isHi) {
  const p = spec.palette;
  const walnutDark = p.woodDark;
  const walnutMain = p.woodMain;
  const walnutLight = p.woodLight;
  const iron = p.ironDark;
  const brass = p.brass;
  const bronze = p.bronze;
  const leather = p.velvetA;
  const leatherDark = 0x1b3d33;

  // 1. Twin Walnut Archive Pedestals (flush on Y=0..47)
  for (const [px0, px1] of [[6, 38], [90, 122]]) {
    // Stepped iron & dark walnut floor plinth (Y=0..3)
    fillBox(g, px0, 0, 8, px1, 1, 47, iron);
    fillGrainBox(g, px0, 2, 8, px1, 4, 47, walnutDark, walnutDark, walnutMain, 'x');
    // Hollow-core cabinet walls (Y=5..47)
    fillGrainBox(g, px0 + 1, 5, 9, px1 - 1, 47, 11, walnutMain, walnutDark, walnutLight, 'x');
    fillGrainBox(g, px0 + 1, 5, 44, px1 - 1, 47, 46, walnutMain, walnutDark, walnutLight, 'x');
    fillGrainBox(g, px0 + 1, 5, 12, px0 + 3, 47, 43, walnutMain, walnutDark, walnutLight, 'z');
    fillGrainBox(g, px1 - 3, 5, 12, px1 - 1, 47, 43, walnutMain, walnutDark, walnutLight, 'z');

    // Three stacked brass-locked deed archive drawers facing clerk (-Z side)
    for (const [dy0, dy1] of [[7, 17], [20, 30], [33, 43]]) {
      fillBox(g, px0 + 4, dy0, 8, px1 - 4, dy1, 8, walnutDark);
      fillGrainBox(g, px0 + 6, dy0 + 1, 8, px1 - 6, dy1 - 1, 8, walnutLight, walnutMain, walnutLight, 'x');
      const midX = (px0 + px1) >> 1;
      const midY = (dy0 + dy1) >> 1;
      // Brass bail pull & keyhole lock plate
      fillBox(g, midX - 4, midY, 7, midX + 4, midY + 1, 7, brass);
      fillBox(g, midX - 1, dy1 - 2, 7, midX + 1, dy1 - 1, 7, bronze);
      setVox(g, midX, dy1 - 2, 7, iron);
    }

    // Outer side recessed decorative coffer panel
    const sideX = px0 < 64 ? px0 : px1;
    fillBox(g, sideX, 9, 14, sideX, 42, 41, walnutDark);
    fillGrainBox(g, sideX, 11, 16, sideX, 40, 39, walnutMain, walnutDark, walnutLight, 'z');
  }

  // 2. Central Knee-Well Apron & Public-Facing Modesty Counter Front (Z=42..47)
  // Floor plinth connecting pedestals along public front
  fillBox(g, 39, 0, 42, 89, 1, 47, iron);
  fillGrainBox(g, 39, 2, 42, 89, 4, 47, walnutDark, walnutDark, walnutMain, 'x');
  // Solid walnut public modesty front wall (Y=5..47)
  fillGrainBox(g, 39, 5, 43, 89, 47, 46, walnutMain, walnutDark, walnutLight, 'x');

  // Three stately coffered panels across the full public front (Z=47)
  for (const [bx0, bx1] of [[12, 36], [42, 86], [92, 116]]) {
    fillBox(g, bx0, 8, 47, bx1, 42, 47, walnutDark);
    fillGrainBox(g, bx0 + 2, 10, 47, bx1 - 2, 40, 47, walnutMain, walnutDark, walnutLight, 'x');
  }
  // Centered Brass Chancery Registry Nameplate on public front (Z=48)
  fillBox(g, 48, 25, 48, 80, 36, 48, bronze);
  fillBox(g, 50, 27, 48, 78, 34, 48, walnutDark);
  fillBox(g, 52, 29, 49, 76, 32, 49, brass);
  fillBox(g, 54, 30, 49, 74, 31, 49, bronze);

  // Under-desk slim central drawer above knee-well (Y=41..46, facing clerk -Z)
  fillGrainBox(g, 39, 41, 9, 89, 46, 42, walnutDark, walnutDark, walnutMain, 'x');
  fillGrainBox(g, 43, 42, 8, 85, 45, 8, walnutLight, walnutMain, walnutLight, 'x');
  fillBox(g, 61, 43, 7, 67, 44, 7, brass);

  // 3. Moulded Walnut Desktop with Green Leather Writing Inlay & Empty Seal-Tray Well (Y=48..50)
  fillGrainBox(g, 4, 48, 6, 124, 50, 50, walnutMain, walnutDark, walnutLight, 'x');
  // Outer bevel trim rim
  fillBox(g, 4, 48, 6, 124, 48, 50, walnutDark);

  // Deep-emerald leather writing inlay framed in gold-tooled brass (Y=50)
  fillBox(g, 16, 50, 10, 92, 50, 33, brass);
  fillBox(g, 17, 50, 11, 91, 50, 32, leather);
  for (let lz = 13; lz <= 30; lz += 4) {
    for (let lx = 19; lx <= 89; lx += 6) {
      setVox(g, lx, 50, lz, leatherDark);
    }
  }

  // Empty recessed seal-tray & pen-groove well on right desktop (X=96..116, Z=12..29, ZERO baked tools!)
  fillBox(g, 96, 50, 12, 116, 50, 29, bronze);
  fillBox(g, 98, 50, 14, 114, 50, 27, 0); // clear top layer to create recessed 1-voxel well
  fillBox(g, 98, 49, 14, 114, 49, 27, leatherDark);
  // Subtle brass divider rib inside empty tray
  fillBox(g, 98, 49, 21, 114, 49, 21, brass);

  // 4. Front Brass Counter Gallery Railing along Public Edge (Z=48..49, Y=51..58)
  for (const [rx0, rx1] of [[7, 46], [82, 121]]) {
    // Bottom brass rail shoe & top handrail
    fillBox(g, rx0, 51, 48, rx1, 51, 49, bronze);
    fillBox(g, rx0, 57, 48, rx1, 58, 49, brass);
    // Slender vertical brass balustrade posts
    for (let bx = rx0; bx <= rx1; bx += 13) {
      fillBox(g, bx, 51, 48, bx + 1, 57, 49, brass);
    }
    fillBox(g, rx1 - 1, 51, 48, rx1, 57, 49, brass);
  }

  // 5. Upright 12-Slot Empty Pigeonhole Archive Hutch (Y=51..83, X=8..120, Z=35..46)
  // Solid walnut outer hutch frame & public-side finished back panel (Z=45..46)
  fillGrainBox(g, 8, 51, 45, 120, 77, 46, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 8, 51, 35, 10, 77, 44, walnutMain, walnutDark, walnutLight, 'y');
  fillGrainBox(g, 118, 51, 35, 120, 77, 44, walnutMain, walnutDark, walnutLight, 'y');

  // Horizontal pigeonhole deck shelves (bottom Y=51..52, middle Y=63..64, top Y=76..77)
  fillGrainBox(g, 10, 51, 35, 118, 52, 44, walnutDark, walnutDark, walnutMain, 'x');
  fillGrainBox(g, 10, 63, 35, 118, 64, 44, walnutMain, walnutDark, walnutLight, 'x');
  fillGrainBox(g, 10, 76, 35, 118, 77, 44, walnutDark, walnutDark, walnutMain, 'x');

  // Five vertical partition dividers creating 6 columns x 2 rows = 12 strictly EMPTY cubbies!
  const divXs = [28, 46, 64, 82, 100];
  for (const dx of divXs) {
    fillGrainBox(g, dx, 53, 35, dx + 1, 75, 44, walnutLight, walnutMain, walnutLight, 'y');
  }

  // Stepped Chancery Crown Cornice & Central Brass Crest Finial (Y=78..85)
  fillGrainBox(g, 6, 78, 33, 122, 80, 48, walnutDark, walnutDark, walnutMain, 'x');
  fillGrainBox(g, 5, 81, 32, 123, 82, 49, walnutMain, walnutDark, walnutLight, 'x');
  fillBox(g, 7, 83, 34, 121, 83, 47, walnutLight);
  // Central brass chancery arch pediment & scales medallion
  fillBox(g, 56, 83, 39, 72, 85, 44, bronze);
  fillBox(g, 60, 84, 38, 68, 86, 45, brass);

  // 6. LOD0-only fine craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // 12 individual brass index-tag label frames on each empty pigeonhole shelf lip
    const cubbyCenters = [19, 37, 55, 73, 91, 109];
    for (const cx of cubbyCenters) {
      fillBox(g, cx - 2, 51, 34, cx + 2, 52, 34, brass);
      fillBox(g, cx - 2, 63, 34, cx + 2, 64, 34, brass);
    }
    // Carved walnut dentil blocks under desktop overhang & hutch crown
    for (let dx = 8; dx <= 120; dx += 4) {
      fillBox(g, dx, 47, 5, dx + 1, 47, 6, walnutLight);
      fillBox(g, dx, 47, 50, dx + 1, 47, 51, walnutLight);
      fillBox(g, dx, 77, 33, dx + 1, 77, 34, walnutLight);
      fillBox(g, dx, 77, 47, dx + 1, 77, 48, walnutLight);
    }
    // Brass corner brackets on public modesty panels
    for (const [bx0, bx1] of [[12, 36], [42, 86], [92, 116]]) {
      setVox(g, bx0 + 1, 9, 48, brass);
      setVox(g, bx1 - 1, 9, 48, brass);
      setVox(g, bx0 + 1, 41, 48, brass);
      setVox(g, bx1 - 1, 41, 48, brass);
    }
    // Fine brass finials atop gallery rail posts
    for (const [rx0, rx1] of [[7, 46], [82, 121]]) {
      setVox(g, rx0, 59, 48, brass);
      setVox(g, rx1, 59, 48, brass);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  buildDeedRegistryDeskVoxels(g, isHi);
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
