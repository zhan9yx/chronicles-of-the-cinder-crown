import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c9_exh_velvet_relic_pedestal';

const VS = 0.015;
const DIM_X = 64;
const DIM_Y = 112;
const DIM_Z = 64;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '天鹅绒展柱',
  nameEn: 'Velvet Cushion Relic Pedestal',
  functionalSlotType: 'display_shelf',
  footprintW: 1,
  footprintD: 1,
  heightM: 1.65,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 5,
    displaySlotCapacity: 2,
    storageSlotCapacity: 1,
    customerSeatCapacity: 0,
    lightRadiusM: 2.0,
  },
  actionId: 'inspect_enshrined_relic',
  palette: {
    stoneDark: 0x4a4d57,
    stoneMain: 0x858a99,
    woodDark: 0x3d281c,
    woodMain: 0x694530,
    woodLight: 0x9c6e4e,
    ironDark: 0x262933,
    brass: 0xe8bc52,
    bronze: 0x9e7136,
    glass: 0xaee6f0,
    velvetA: 0x6b224b,
    velvetB: 0x94356b,
    foliage: 0x4b7d58,
    glowAccent: 0xffe896,
  },
  tags: ['furnishings', 'hub_exhibit', 'provenance', 'relic_pedestal', 'display_shelf'],
};

const KINETIC_METADATA = [
  {
    node: 'vitrine_glass_hood',
    kind: 'hinge_lid',
    pivotLocal: { x: 0, y: toLocalY(69), z: toLocalZ(50) },
    axis: [1, 0, 0],
    rangeRad: [0, 1.45],
    restRad: 0,
  },
  {
    node: 'pedestal_vault_door',
    kind: 'hinge_door',
    pivotLocal: { x: toLocalX(24), y: toLocalY(35), z: toLocalZ(46) },
    axis: [0, 1, 0],
    rangeRad: [0, 1.65],
    restRad: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'hub_exhibit_relic_pedestal',
  surfaceTopY: toLocalY(74),
  storageProfile: {
    slots: 1,
    capacityKg: 12,
  },
  articulations: [
    {
      node: 'vitrine_glass_hood',
      kind: 'hinge_lid',
      axis: 'x',
      pivotLocal: { x: 0, y: toLocalY(69), z: toLocalZ(50) },
      range: [0, 1.45],
    },
    {
      node: 'pedestal_vault_door',
      kind: 'hinge_door',
      axis: 'y',
      pivotLocal: { x: toLocalX(24), y: toLocalY(35), z: toLocalZ(46) },
      range: [0, 1.65],
    },
  ],
  interactionSockets: [
    {
      id: 'front_viewing',
      label: 'Relic Viewing Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-8) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(74), z: toLocalZ(14) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-12) },
        facingYaw: 0,
      },
    },
    {
      id: 'rear_vault_access',
      label: 'Pedestal Vault Door Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(72) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(35), z: toLocalZ(46) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(76) },
        facingYaw: Math.PI,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'relic_cushion_display',
      kind: 'display',
      socket: 'front_viewing',
      node: 'vitrine_glass_hood',
      accepts: ['royal_crown', 'sacred_chalice', 'relic_gem', 'ceremonial_scepter', 'ancient_codex', 'relic', 'chalice', 'trophy'],
      clearanceM: [0.46, 0.48, 0.46],
      at: [0, toLocalY(74), 0],
    },
    {
      id: 'plinth_ledge_surface',
      kind: 'surface',
      socket: 'front_viewing',
      accepts: ['appraisal_scroll', 'curator_ledger', 'magnifying_glass', 'velvet_glove'],
      clearanceM: [0.56, 0.24, 0.14],
      at: [0, toLocalY(68), toLocalZ(14)],
    },
    {
      id: 'pedestal_vault_storage',
      kind: 'storage',
      socket: 'rear_vault_access',
      node: 'pedestal_vault_door',
      accepts: ['appraisal_scroll', 'provenance_certificate', 'relic_key', 'velvet_cloth'],
      slots: 1,
      at: [0, toLocalY(35), toLocalZ(42)],
    },
    {
      id: 'relic_plaque_text',
      kind: 'text',
      socket: 'front_viewing',
      at: [0, toLocalY(49), toLocalZ(15)],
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

function fillOctagon(g, cx, cz, y0, y1, radius, colorFn) {
  const ay = clampInt(y0, 0, DIM_Y - 1);
  const by = clampInt(y1, 0, DIM_Y - 1);
  const r = Math.floor(radius);
  const diagLimit = Math.round(radius * 1.42);
  for (let y = ay; y <= by; y++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.abs(dx) + Math.abs(dz) > diagLimit) continue;
        setVox(g, cx + dx, y, cz + dz, colorFn(cx + dx, y, cz + dz));
      }
    }
  }
}

function buildVelvetRelicPedestalVoxels(g, isHi) {
  const p = spec.palette;
  const stoneDark = p.stoneDark;
  const stoneMain = p.stoneMain;
  const stoneLight = 0xa9aebc;
  const iron = p.ironDark;
  const brass = p.brass;
  const bronze = p.bronze;
  const velvetDeep = p.velvetA;
  const velvetMid = p.velvetB;
  const velvetHi = 0xb34b85;
  const woodDark = p.woodDark;

  const marbleCol = (x, y, z, base, dark, light) => {
    const vein = ((x * 3 + y * 5 + z * 7) % 19 + 19) % 19;
    if (vein === 0 || vein === 1) return light;
    if (vein === 9) return dark;
    return base;
  };

  // 1. Octagonal Stepped Alabaster & Dark Marble Pedestal Plinth (flush on Y=0..14)
  fillOctagon(g, 32, 32, 0, 4, 24, (x, y, z) => (y === 0 ? iron : marbleCol(x, y, z, stoneDark, iron, stoneMain)));
  fillOctagon(g, 32, 32, 5, 5, 22, () => brass);
  fillOctagon(g, 32, 32, 6, 9, 21, (x, y, z) => marbleCol(x, y, z, stoneMain, stoneDark, stoneLight));
  fillOctagon(g, 32, 32, 10, 12, 18, (x, y, z) => marbleCol(x, y, z, stoneDark, iron, stoneMain));
  fillOctagon(g, 32, 32, 13, 14, 16, () => bronze);

  // 2. Classical Chamfered Stone Pedestal Column Shaft (Y=15..60)
  for (let y = 15; y <= 60; y++) {
    for (let z = 18; z <= 46; z++) {
      for (let x = 18; x <= 46; x++) {
        const dx = Math.abs(x - 32);
        const dz = Math.abs(z - 32);
        if (dx === 14 && dz === 14) continue; // chamfered corners
        // Hollow interior to save geometry, keep outer 3 voxels thick
        if (dx < 11 && dz < 11) continue;
        // Classical vertical fluting channels on LOD0 (Y=20..55, away from corners & rear vault door)
        if (isHi && y >= 20 && y <= 55) {
          const isRearDoor = z >= 45 && x >= 23 && x <= 41 && y >= 21 && y <= 49;
          if (!isRearDoor) {
            if ((z === 18 || z === 46) && dx <= 9 && (x - 23) % 3 === 0) continue;
            if ((x === 18 || x === 46) && dz <= 9 && (z - 23) % 3 === 0) continue;
          }
        }
        g.set(x, y, z, marbleCol(x, y, z, stoneMain, stoneDark, stoneLight));
      }
    }
  }

  // Four bronze & brass corner scroll-molding vertical guards wrapping shaft corners
  for (const [cx, cz] of [[18, 18], [46, 18], [18, 46], [46, 46]]) {
    const sx = cx < 32 ? 18 : 45;
    const sz = cz < 32 ? 18 : 45;
    fillBox(g, sx, 15, sz, sx + 1, 60, sz + 1, bronze);
    fillBox(g, sx, 16, sz, sx + 1, 18, sz + 1, brass);
    fillBox(g, sx, 57, sz, sx + 1, 59, sz + 1, brass);
  }

  // 3. Concealed Lockable Pedestal Vault Door on Rear Face (Z=46, X=24..40, Y=22..48)
  fillBox(g, 24, 22, 46, 40, 48, 46, stoneDark);
  fillBox(g, 25, 23, 46, 39, 47, 46, stoneMain);
  // Subtle brass lock seam & recessed keyhole escutcheon
  fillBox(g, 24, 22, 47, 25, 48, 47, bronze);
  fillBox(g, 37, 34, 47, 39, 37, 47, brass);
  setVox(g, 38, 35, 47, iron);

  // 4. Front Slanted Brass Relic Inscription Plaque (Z=14..18, X=23..41, Y=44..54)
  fillBox(g, 23, 44, 16, 41, 46, 18, woodDark);
  for (let i = 0; i <= 8; i++) {
    const py = 45 + i;
    const pz = 14 + Math.round(i * 0.36);
    fillBox(g, 23, py, pz, 41, py, pz + 1, bronze);
    if (i >= 1 && i <= 7) {
      fillBox(g, 25, py, pz, 39, py, pz, iron);
    }
  }
  // Raised brass top/bottom border & engraved inscription lines
  fillBox(g, 24, 45, 14, 40, 45, 14, brass);
  fillBox(g, 24, 53, 17, 40, 53, 17, brass);
  if (isHi) {
    fillBox(g, 27, 50, 16, 37, 50, 16, brass);
    fillBox(g, 28, 48, 15, 36, 48, 15, brass);
  }

  // 5. Stepped Capital Crown Cornice & Gilded-Trim Deep Crimson Velvet Cushion (Y=61..74)
  fillBox(g, 15, 61, 15, 49, 63, 49, stoneDark);
  fillBox(g, 13, 64, 13, 51, 66, 51, stoneMain);
  fillBox(g, 12, 67, 12, 52, 68, 52, bronze);
  fillBox(g, 13, 68, 13, 51, 68, 51, brass);

  // Plump Sculpted Empty Velvet Cushion Display Stage (Y=69..74, ZERO baked relic items!)
  for (let z = 16; z <= 48; z++) {
    for (let x = 16; x <= 48; x++) {
      const nx = (x - 32) / 16;
      const nz = (z - 32) / 16;
      const edgeDist = Math.max(Math.abs(nx), Math.abs(nz));
      const dome = Math.max(0, 1 - (nx * nx + nz * nz) * 0.52);
      const topY = clampInt(Math.round(70 + dome * 3.8), 70, 74);
      for (let y = 69; y <= topY; y++) {
        let col = velvetMid;
        if (y === 69 && edgeDist > 0.92) {
          col = brass; // golden braided piping trim around cushion base
        } else if (y === topY) {
          col = topY >= 74 ? velvetHi : topY <= 71 ? velvetDeep : velvetMid;
        } else {
          col = velvetDeep;
        }
        g.set(x, y, z, col);
      }
    }
  }
  // Four golden corner velvet tassels draping over cushion corners
  for (const [tx, tz] of [[16, 16], [48, 16], [16, 48], [48, 48]]) {
    fillBox(g, tx, 68, tz, tx, 70, tz, brass);
  }

  // 6. Four-Corner Brass Vitrine Hood Frame (Y=69..109, open sides fitted with glassPanes)
  const postCorners = [
    [13, 13],
    [49, 13],
    [13, 49],
    [49, 49],
  ];
  for (const [px, pz] of postCorners) {
    // Corner bronze clasp shoe at tabletop
    fillBox(g, px, 69, pz, px + 2, 71, pz + 2, bronze);
    // Slender gilded-brass corner stanchion (Y=72..104)
    fillBox(g, px, 72, pz, px + 1, 104, pz + 1, brass);
    // Corner finial orb atop crown
    fillBox(g, px, 107, pz, px + 1, 108, pz + 1, brass);
  }
  // Open rectangular brass crown frame rails (Y=104..106)
  fillBox(g, 13, 104, 13, 50, 106, 14, brass);
  fillBox(g, 13, 104, 49, 50, 106, 50, brass);
  fillBox(g, 13, 104, 15, 14, 106, 48, brass);
  fillBox(g, 49, 104, 15, 50, 106, 48, brass);
  // Subtle bronze crown bead trim
  fillBox(g, 15, 106, 14, 48, 106, 14, bronze);
  fillBox(g, 15, 106, 49, 48, 106, 49, bronze);

  // 7. LOD0-only fine craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Carved dentil blocks under capital overhang
    for (let d = 15; d <= 49; d += 3) {
      setVox(g, d, 63, 13, stoneLight);
      setVox(g, d, 63, 51, stoneLight);
      setVox(g, 13, 63, d, stoneLight);
      setVox(g, 51, 63, d, stoneLight);
    }
    // Brass rivets along the four bronze corner scroll guards
    for (const [cx, cz] of [[18, 18], [46, 18], [18, 46], [46, 46]]) {
      const fx = cx < 32 ? 17 : 47;
      const fz = cz < 32 ? 17 : 47;
      for (let ry = 22; ry <= 52; ry += 6) {
        setVox(g, fx, ry, cz < 32 ? 19 : 45, brass);
        setVox(g, cx < 32 ? 19 : 45, ry, fz, brass);
      }
    }
    // Subtle diamond tufting dimples on the empty velvet cushion surface
    for (const [qx, qz] of [[24, 24], [40, 24], [24, 40], [40, 40]]) {
      setVox(g, qx, 73, qz, velvetDeep);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = _w7CraftPaint(grid(DIM_X, DIM_Y, DIM_Z, VS));
  buildVelvetRelicPedestalVoxels(g, isHi);
  ctx.inspectGrid?.(g, 'root');

  const paneW = Number((34 * VS).toFixed(3));
  const paneH = Number((33 * VS).toFixed(3));
  const paneCy = toLocalY(87);
  const paneOffset = Number((18 * VS).toFixed(3));
  const glassPanes = [
    {
      position: [0, paneCy, -paneOffset],
      rotation: [0, 0, 0],
      size: [paneW, paneH],
      tint: spec.palette.glass,
    },
    {
      position: [0, paneCy, paneOffset],
      rotation: [0, Math.PI, 0],
      size: [paneW, paneH],
      tint: spec.palette.glass,
    },
    {
      position: [-paneOffset, paneCy, 0],
      rotation: [0, Math.PI * 0.5, 0],
      size: [paneW, paneH],
      tint: spec.palette.glass,
    },
    {
      position: [paneOffset, paneCy, 0],
      rotation: [0, -Math.PI * 0.5, 0],
      size: [paneW, paneH],
      tint: spec.palette.glass,
    },
    {
      position: [0, toLocalY(105), 0],
      rotation: [-Math.PI * 0.5, 0, 0],
      size: [paneW, paneW],
      tint: spec.palette.glass,
    },
  ];

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes,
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
  handle.glassPanes = glassPanes;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

function _w7CraftPaint(g, defaultPreset = 'silk') {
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
