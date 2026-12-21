import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_bard_tip_coffer_stand';

const VS = 0.015;
const DIM_X = 78;
const DIM_Y = 94;
const DIM_Z = 60;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '诗人打赏箱',
  nameEn: 'Bards Velvet Tip Coffer Stand',
  functionalSlotType: 'storage_chest',
  footprintW: 1,
  footprintD: 1,
  heightM: 1.38,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 4,
    displaySlotCapacity: 2,
    storageSlotCapacity: 8,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  },
  actionId: 'toss_coin_for_bard',
  palette: {
    stoneDark: 0x4a4643,
    stoneMain: 0x756f6a,
    woodDark: 0x472d1c,
    woodMain: 0x784e32,
    woodLight: 0xb57d50,
    ironDark: 0x2d2b29,
    brass: 0xebc04e,
    bronze: 0xa17033,
    glass: 0xf5ebd2,
    velvetA: 0x286e52,
    velvetB: 0x9c3248,
    foliage: 0x4f8f4a,
    glowAccent: 0xffe075,
  },
  tags: ['furnishings', 'hub_social', 'bard', 'storage_chest', 'tip_coffer'],
};

const KINETIC_METADATA = [
  {
    node: 'bard_tip_coffer_lid',
    kind: 'hinge_lid',
    pivotLocal: { x: toLocalX(44), y: toLocalY(68), z: toLocalZ(46) },
    axis: [1, 0, 0],
    rangeRad: [0, 1.35],
    restRad: 1.18,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'hub_social_coffer',
  surfaceTopY: toLocalY(60),
  storageProfile: {
    slots: 8,
    capacityKg: 24,
  },
  articulations: [
    {
      node: 'bard_tip_coffer_lid',
      kind: 'hinge_lid',
      axis: 'x',
      pivotLocal: { x: toLocalX(44), y: toLocalY(68), z: toLocalZ(46) },
      range: [0, 1.35],
    },
  ],
  interactionSockets: [
    {
      id: 'coffer_front',
      label: 'Tip Coffer Front Stance',
      approachLocal: {
        position: { x: toLocalX(44), y: 0, z: toLocalZ(-6) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(44), y: toLocalY(62), z: toLocalZ(16) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(44), y: 0, z: toLocalZ(-10) },
        facingYaw: 0,
      },
    },
    {
      id: 'lectern_side',
      label: 'Song Lectern Stance',
      approachLocal: {
        position: { x: toLocalX(15), y: 0, z: toLocalZ(-4) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(15), y: toLocalY(72), z: toLocalZ(22) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(15), y: 0, z: toLocalZ(-8) },
        facingYaw: 0,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'coffer_tip_storage',
      kind: 'storage',
      socket: 'coffer_front',
      node: 'bard_tip_coffer_lid',
      accepts: ['gold_coin', 'silver_coin', 'copper_coin', 'tip_pouch', 'patron_token'],
      slots: 8,
      at: [toLocalX(44), toLocalY(61), toLocalZ(32)],
    },
    {
      id: 'coffer_velvet_display',
      kind: 'display',
      socket: 'coffer_front',
      accepts: ['gold_coin', 'tip_pouch', 'rose_blossom', 'patron_token'],
      clearanceM: [0.54, 0.24, 0.36],
      at: [toLocalX(44), toLocalY(60), toLocalZ(32)],
    },
    {
      id: 'lectern_score_surface',
      kind: 'surface',
      socket: 'lectern_side',
      accepts: ['sheet_music', 'song_request_card', 'lyric_scroll', 'ballad_folio'],
      clearanceM: [0.32, 0.34, 0.26],
      at: [toLocalX(15), toLocalY(72), toLocalZ(31)],
    },
    {
      id: 'harp_plaque_text',
      kind: 'text',
      socket: 'coffer_front',
      at: [toLocalX(44), toLocalY(62), toLocalZ(17)],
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

function fillLatheColumn(g, cx, cz, y0, y1, radiusFn, colorFn, fluteCount = 0) {
  for (let y = y0; y <= y1; y++) {
    const r = radiusFn(y);
    const rMax = Math.ceil(r + 1);
    for (let dz = -rMax; dz <= rMax; dz++) {
      for (let dx = -rMax; dx <= rMax; dx++) {
        const d = Math.hypot(dx, dz);
        let effR = r;
        if (fluteCount > 0 && d > r - 1.2) {
          const ang = Math.atan2(dz, dx);
          if (Math.cos(ang * fluteCount) < -0.55) effR = r - 0.85;
        }
        if (d <= effR) {
          setVox(g, cx + dx, y, cz + dz, colorFn(cx + dx, y, cz + dz, d, r));
        }
      }
    }
  }
}

function fillCurveStrut(g, x0, y0, z0, x1, y1, z1, archY, halfW, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 3;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t + Math.sin(t * Math.PI) * archY);
    const cz = Math.round(z0 + (z1 - z0) * t);
    fillBox(g, cx - halfW, cy - halfW, cz - halfW, cx + halfW, cy + halfW, cz + halfW, col);
  }
}

function buildBardTipCofferStandVoxels(g, isHi) {
  const p = spec.palette;
  const woodDark = p.woodDark;
  const woodMain = p.woodMain;
  const woodLight = p.woodLight;
  const iron = p.ironDark;
  const brass = p.brass;
  const bronze = p.bronze;
  const velvet = p.velvetA;
  const velvetDeep = 0x1a4f3a;
  const velvetTrim = p.velvetB;

  const colX = 44;
  const colZ = 32;

  // 1. Tripod Carved Cabriole Pedestal Base (flush on Y=0)
  const legAngles = [Math.PI * 0.5, Math.PI * 1.1667, Math.PI * 1.8333];
  for (const ang of legAngles) {
    const dirX = Math.cos(ang);
    const dirZ = Math.sin(ang);
    const footX = Math.round(colX + dirX * 19);
    const footZ = Math.round(colZ + dirZ * 19);
    const midX = Math.round(colX + dirX * 10);
    const midZ = Math.round(colZ + dirZ * 10);

    // Bronze claw/pad foot resting flush on Y=0..2
    fillBox(g, footX - 2, 0, footZ - 2, footX + 2, 2, footZ + 2, bronze);
    fillBox(g, footX - 1, 2, footZ - 1, footX + 1, 3, footZ + 1, brass);
    // Sweeping carved S-curve cabriole leg from foot to central pedestal hub
    fillCurveStrut(g, footX, 2, footZ, midX, 11, midZ, 3, 2, woodMain);
    fillCurveStrut(g, midX, 11, midZ, colX, 18, colZ, -2, 2, woodDark);
    // Upper scrolled knee accent
    setVox(g, midX, 14, midZ, woodLight);
  }

  // 2. Turned & Fluted Central Pearwood Pedestal Column (Y=6..51)
  fillLatheColumn(
    g,
    colX,
    colZ,
    6,
    51,
    (y) => {
      if (y <= 11) return 5.4 - (y - 6) * 0.22;
      if (y <= 15) return 5.8;
      if (y <= 24) return 4.2 + Math.sin(((y - 15) / 9) * Math.PI) * 1.6;
      if (y <= 35) return 3.8;
      if (y <= 39) return 5.2;
      if (y <= 47) return 3.9 + ((y - 39) / 8) * 1.5;
      return 5.8;
    },
    (x, y, z) => {
      if (y === 13 || y === 14 || y === 36 || y === 37 || y === 49 || y === 50) return brass;
      if (y === 12 || y === 38 || y === 48) return bronze;
      return ((x + y + z) & 3) === 0 ? woodDark : ((x * 3 + z) & 5) === 0 ? woodLight : woodMain;
    },
    isHi ? 8 : 0,
  );
  // Central finial drop beneath tripod hub (above Y=0)
  fillBox(g, colX - 2, 4, colZ - 2, colX + 2, 6, colZ + 2, bronze);
  fillBox(g, colX - 1, 2, colZ - 1, colX + 1, 3, colZ + 1, brass);

  // Four curved support corbel brackets under the coffer cradle
  for (const [bx, bz] of [[28, 32], [60, 32], [44, 20], [44, 44]]) {
    fillCurveStrut(g, colX, 42, colZ, bx, 53, bz, -3, 1, woodDark);
  }

  // 3. Coffer Cradle Plinth & Empty Emerald-Velvet-Lined Tip Coffer (Y=52..68)
  // Moulded wooden under-plinth
  fillGrainBox(g, 24, 52, 18, 64, 54, 46, woodDark, woodDark, woodMain, 'x');
  // Coffer solid bottom base
  fillGrainBox(g, 25, 55, 19, 63, 58, 45, woodMain, woodDark, woodLight, 'x');
  // Coffer four perimeter timber walls (Y=59..68, hollow interior X=28..60, Z=22..42)
  fillGrainBox(g, 25, 59, 19, 63, 68, 21, woodMain, woodDark, woodLight, 'x');
  fillGrainBox(g, 25, 59, 43, 63, 68, 45, woodMain, woodDark, woodLight, 'x');
  fillGrainBox(g, 25, 59, 22, 27, 68, 42, woodMain, woodDark, woodLight, 'z');
  fillGrainBox(g, 61, 59, 22, 63, 68, 42, woodMain, woodDark, woodLight, 'z');

  // Empty emerald velvet interior bed & wall lining (ZERO baked coins!)
  fillBox(g, 28, 59, 22, 60, 60, 42, velvet);
  for (let z = 23; z <= 41; z += 3) {
    for (let x = 29; x <= 59; x += 3) {
      setVox(g, x, 60, z, velvetDeep);
    }
  }
  // Thin velvet inner wall lining
  fillBox(g, 28, 61, 22, 60, 66, 22, velvetDeep);
  fillBox(g, 28, 61, 42, 60, 66, 42, velvetDeep);
  fillBox(g, 28, 61, 23, 28, 66, 41, velvetDeep);
  fillBox(g, 60, 61, 23, 60, 66, 41, velvetDeep);

  // Brass corner banding straps wrapping the coffer walls
  for (const [cx0, cz0] of [[25, 19], [61, 19], [25, 43], [61, 43]]) {
    fillBox(g, cx0, 55, cz0, cx0 + 2, 68, cz0 + 2, bronze);
    fillBox(g, cx0, 55, cz0, cx0 + 2, 56, cz0 + 2, brass);
    fillBox(g, cx0, 67, cz0, cx0 + 2, 68, cz0 + 2, brass);
  }
  // Front brass lock plate & keyhole escutcheon
  fillBox(g, 41, 64, 18, 47, 68, 18, brass);
  fillBox(g, 43, 65, 18, 45, 67, 18, iron);

  // 4. Front Brass Harp Relief Medallion Plaque (Z=18, X=37..51, Y=55..63)
  fillBox(g, 37, 55, 18, 51, 63, 18, bronze);
  fillBox(g, 38, 56, 17, 50, 62, 17, woodDark);
  // Sculpted golden harp silhouette in relief
  fillBox(g, 40, 56, 17, 41, 62, 17, brass);
  fillBox(g, 40, 61, 17, 48, 62, 17, brass);
  fillBox(g, 40, 56, 17, 48, 57, 17, brass);
  fillCurveStrut(g, 48, 61, 17, 47, 56, 17, 0, 0, brass);
  if (isHi) {
    for (const sx of [43, 45, 47]) {
      fillBox(g, sx, 57, 17, sx, 61, 17, p.glowAccent);
    }
  }

  // 5. Hinged Open Coffer Lid with Brass-Rimmed Coin Slot (angled open at rear Z=45..52)
  // Rear brass barrel hinges
  fillBox(g, 30, 67, 45, 34, 69, 46, brass);
  fillBox(g, 54, 67, 45, 58, 69, 46, brass);
  // Slanted hinged lid panel (X=25..63, rising from Y=68..88 while leaning back Z=45..52)
  for (let i = 0; i <= 20; i++) {
    const ly = 68 + i;
    const lz = 45 + Math.round(i * 0.34);
    // Outer pearwood lid shell
    fillBox(g, 25, ly, lz + 1, 63, ly, lz + 2, woodMain);
    // Inner crimson-velvet upholstered lid liner (with border wood trim)
    if (i >= 2 && i <= 18) {
      fillBox(g, 28, ly, lz, 60, ly, lz, velvetTrim);
    } else {
      fillBox(g, 25, ly, lz, 63, ly, lz, woodDark);
    }
    // Side brass edge trim on lid
    fillBox(g, 25, ly, lz, 26, ly, lz + 2, bronze);
    fillBox(g, 62, ly, lz, 63, ly, lz + 2, bronze);
  }
  // Brass-rimmed coin drop slot milled cleanly through upper lid panel (Y=78..81)
  fillBox(g, 38, 77, 48, 50, 82, 51, brass);
  fillBox(g, 40, 79, 48, 48, 80, 51, iron);

  // 6. Side Empty Angled Sheet-Music / Song-Request Lectern Rack (LEFT side, ZERO baked sheets)
  // Curved bronze & oak bracket arm from pedestal column to side lectern post
  fillCurveStrut(g, colX - 4, 47, colZ, 16, 56, colZ, -3, 1, bronze);
  fillGrainBox(g, 14, 56, 30, 17, 72, 33, woodDark, woodDark, woodMain, 'y');
  fillBox(g, 13, 56, 29, 18, 58, 34, brass);

  // Empty slanted pearwood lectern frame (X=6..24, rising Y=69..87, leaning back Z=24..36)
  for (let i = 0; i <= 18; i++) {
    const sy = 69 + i;
    const sz = 25 + Math.round(i * 0.55);
    // Open-slatted wooden backing frame (clearly empty — zero paper!)
    fillBox(g, 6, sy, sz, 8, sy, sz + 1, woodMain);
    fillBox(g, 22, sy, sz, 24, sy, sz + 1, woodMain);
    if (i === 0 || i === 9 || i === 18) {
      fillBox(g, 6, sy, sz, 24, sy, sz + 1, woodDark);
    } else if (i % 4 === 0) {
      fillBox(g, 9, sy, sz + 1, 21, sy, sz + 1, woodLight);
    }
  }
  // Bottom retaining ledge lip for placing song request cards or scores
  fillBox(g, 5, 68, 22, 25, 70, 25, woodLight);
  fillBox(g, 5, 70, 22, 25, 71, 22, brass);

  // 7. Permanent Side Brass Tip-Chime Bell Hook (RIGHT side of coffer)
  fillCurveStrut(g, 63, 66, 32, 70, 74, 32, 3, 0, bronze);
  // Tiny hanging bronze bell dome
  fillBox(g, 69, 71, 31, 71, 72, 33, brass);
  fillBox(g, 68, 69, 30, 72, 70, 34, bronze);
  setVox(g, 70, 68, 32, brass);

  // 8. LOD0-only fine craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Individual brass rivets along coffer upper & lower bands
    for (let rx = 28; rx <= 60; rx += 4) {
      setVox(g, rx, 56, 18, brass);
      setVox(g, rx, 67, 18, brass);
      setVox(g, rx, 56, 46, brass);
      setVox(g, rx, 67, 46, brass);
    }
    for (let rz = 22; rz <= 42; rz += 4) {
      setVox(g, 24, 56, rz, brass);
      setVox(g, 24, 67, rz, brass);
      setVox(g, 64, 56, rz, brass);
      setVox(g, 64, 67, rz, brass);
    }
    // Decorative brass finials atop the empty lectern corners & lid crown
    fillBox(g, 6, 88, 35, 7, 90, 36, brass);
    fillBox(g, 23, 88, 35, 24, 90, 36, brass);
    fillBox(g, 26, 89, 52, 28, 90, 53, brass);
    fillBox(g, 60, 89, 52, 62, 90, 53, brass);
    // Brass velvet-edge tack studs inside coffer rim
    for (let tx = 30; tx <= 58; tx += 4) {
      setVox(g, tx, 68, 21, brass);
      setVox(g, tx, 68, 43, brass);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  buildBardTipCofferStandVoxels(g, isHi);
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
