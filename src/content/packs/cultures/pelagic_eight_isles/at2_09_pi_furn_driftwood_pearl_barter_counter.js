import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c3_pi_furn_driftwood_pearl_barter_counter';

const VS = 0.018;
const DIM_X = 122;
const DIM_Y = 124;
const DIM_Z = 52;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '漂流柚木镶珍珠母贝易物台',
  nameEn: 'Driftwood Mother-of-Pearl Island Barter Counter',
  functionalSlotType: 'counter',
  footprintW: 3,
  footprintD: 1,
  heightM: 2.18,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 5,
    displaySlotCapacity: 4,
    storageSlotCapacity: 8,
    customerSeatCapacity: 0,
    lightRadiusM: 1.5,
  },
  actionId: 'barter_island_pearls',
  palette: {
    driftSilver: 0x8f8a82,
    driftMid: 0x736b60,
    driftDark: 0x4d453b,
    teakDark: 0x423022,
    obsidian: 0x262c36,
    ropeHemp: 0xc9ab76,
    ropeDark: 0x9c7e4b,
    bambooGold: 0xc9a966,
    bambooNode: 0x8f723b,
    pandanus: 0xd6b16a,
    coralCream: 0xe3dacb,
    deepSeaVelvet: 0x16425b,
    velvetShadow: 0x0e2c3d,
    nacreTeal: 0xa7f3eb,
    nacreRose: 0xe8b8d6,
    lagoonCloth: 0x1d8a80,
    brassTrim: 0xd4a246,
  },
  tags: [
    'cultures',
    'pelagic_eight_isles',
    'furnishing',
    'counter',
    'barter_counter',
  ],
};

const KINETIC_METADATA = [
  {
    node: 'barter_locker_door_west',
    kind: 'hinge_door',
    pivotLocal: { x: toLocalX(16), y: toLocalY(18), z: toLocalZ(11) },
    axis: [0, 1, 0],
    rangeRad: [0, 1.57],
    restRad: 0,
  },
  {
    node: 'barter_locker_door_east',
    kind: 'hinge_door',
    pivotLocal: { x: toLocalX(105), y: toLocalY(18), z: toLocalZ(11) },
    axis: [0, 1, 0],
    rangeRad: [-1.57, 0],
    restRad: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'pelagic_barter_counter',
  surfaceTopY: toLocalY(51),
  storageProfile: {
    slots: 8,
    capacityKg: 64,
  },
  articulations: [
    {
      node: 'barter_locker_door_west',
      kind: 'hinge_door',
      axis: 'y',
      pivotLocal: { x: toLocalX(16), y: toLocalY(18), z: toLocalZ(11) },
      range: [0, 1.57],
    },
    {
      node: 'barter_locker_door_east',
      kind: 'hinge_door',
      axis: 'y',
      pivotLocal: { x: toLocalX(105), y: toLocalY(18), z: toLocalZ(11) },
      range: [-1.57, 0],
    },
  ],
  interactionSockets: [
    {
      id: 'merchant_rear',
      label: 'Merchant Barter Counter Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-6) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(51), z: toLocalZ(10) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(-10) },
        facingYaw: Math.PI,
      },
    },
    {
      id: 'customer_front',
      label: 'Customer Pearl Appraisal Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(60) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(51), z: toLocalZ(42) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(64) },
        facingYaw: 0,
      },
    },
    {
      id: 'locker_west',
      label: 'Rear West Storage Locker Stance',
      approachLocal: {
        position: { x: toLocalX(37), y: 0, z: toLocalZ(-4) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: toLocalX(37), y: toLocalY(20), z: toLocalZ(11) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: toLocalX(37), y: 0, z: toLocalZ(-8) },
        facingYaw: Math.PI,
      },
    },
    {
      id: 'locker_east',
      label: 'Rear East Storage Locker Stance',
      approachLocal: {
        position: { x: toLocalX(84), y: 0, z: toLocalZ(-4) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: toLocalX(84), y: toLocalY(20), z: toLocalZ(11) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: toLocalX(84), y: 0, z: toLocalZ(-8) },
        facingYaw: Math.PI,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'barter_station',
      kind: 'station',
      socket: 'merchant_rear',
      domain: 'barter',
      at: [0, toLocalY(51), toLocalZ(26)],
    },
    {
      id: 'pearl_velvet_display',
      kind: 'display',
      socket: 'customer_front',
      accepts: ['sea_pearl', 'coral_branch', 'shell_necklace', 'nacre_charm'],
      clearanceM: [0.82, 0.34, 0.36],
      at: [toLocalX(41), toLocalY(50), toLocalZ(26)],
    },
    {
      id: 'weighing_pad_surface',
      kind: 'surface',
      socket: 'merchant_rear',
      accepts: ['pearl_scale', 'coin_pouch', 'barter_ledger', 'sea_pearl'],
      clearanceM: [0.58, 0.42, 0.36],
      at: [toLocalX(88), toLocalY(51), toLocalZ(26)],
    },
    {
      id: 'rear_locker_west_storage',
      kind: 'storage',
      socket: 'locker_west',
      node: 'barter_locker_door_west',
      accepts: ['sea_pearl', 'shell_necklace', 'coin_pouch', 'dried_kelp'],
      slots: 4,
      at: [toLocalX(37), toLocalY(20), toLocalZ(18)],
    },
    {
      id: 'rear_locker_east_storage',
      kind: 'storage',
      socket: 'locker_east',
      node: 'barter_locker_door_east',
      accepts: ['coral_branch', 'nacre_charm', 'pearl_scale', 'spice_jar'],
      slots: 4,
      at: [toLocalX(84), toLocalY(20), toLocalZ(18)],
    },
    {
      id: 'barter_sign_text',
      kind: 'text',
      socket: 'customer_front',
      at: [0, toLocalY(98), toLocalZ(42)],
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

function fillDriftwood(g, x0, y0, z0, x1, y1, z1, silverCol, midCol, darkCol, axis = 'x') {
  const ax = clampInt(x0, 0, DIM_X - 1);
  const bx = clampInt(x1, 0, DIM_X - 1);
  const ay = clampInt(y0, 0, DIM_Y - 1);
  const by = clampInt(y1, 0, DIM_Y - 1);
  const az = clampInt(z0, 0, DIM_Z - 1);
  const bz = clampInt(z1, 0, DIM_Z - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        const key = axis === 'y'
          ? (x * 7 + z * 11 + (y >> 2))
          : axis === 'z'
            ? (x * 7 + y * 5 + (z >> 2))
            : (y * 5 + z * 11 + (x >> 2));
        const mod = ((key % 11) + 11) % 11;
        const col = mod === 0 || mod === 5 ? darkCol : mod === 2 || mod === 7 ? silverCol : midCol;
        g.set(x, y, z, col);
      }
    }
  }
}

function buildDriftwoodPearlCounterVoxels(g, isHi) {
  const p = spec.palette;
  const driftSilver = p.driftSilver;
  const driftMid = p.driftMid;
  const driftDark = p.driftDark;
  const teakDark = p.teakDark;
  const obsidian = p.obsidian;
  const rope = p.ropeHemp;
  const ropeDark = p.ropeDark;
  const bamboo = p.bambooGold;
  const bambooNode = p.bambooNode;
  const pandanus = p.pandanus;
  const coralCream = p.coralCream;
  const velvet = p.deepSeaVelvet;
  const velvetShadow = p.velvetShadow;
  const nacreTeal = p.nacreTeal;
  const nacreRose = p.nacreRose;
  const brass = p.brassTrim;

  // 1. Four Weathered Silver-Grey Driftwood Post Feet with Basalt Collars & Hemp Lashings (Y=0..48)
  const postCoords = [
    [8, 10],
    [106, 10],
    [8, 35],
    [106, 35],
  ];
  for (const [px, pz] of postCoords) {
    // Volcanic basalt stone floor collar flush on Y=0..3
    fillBox(g, px, 0, pz, px + 7, 3, pz + 7, obsidian);
    // Weathered driftwood corner post (Y=4..47)
    fillDriftwood(g, px + 1, 4, pz + 1, px + 6, 47, pz + 6, driftSilver, driftMid, driftDark, 'y');
    // Thick hemp-rope lashing bands around posts
    for (const ry of [9, 27, 44]) {
      fillBox(g, px, ry, pz, px + 7, ry + 2, pz + 7, rope);
      if (isHi) {
        fillBox(g, px, ry + 1, pz, px + 7, ry + 1, pz + 7, ropeDark);
      }
    }
  }

  // 2. Counter Carcass, Front Driftwood Plank Wall & Mother-of-Pearl Wave Inlay Panel (Y=5..47)
  // Front & side driftwood walls
  fillDriftwood(g, 16, 5, 37, 105, 47, 40, driftSilver, driftMid, driftDark, 'x');
  fillDriftwood(g, 10, 5, 17, 13, 47, 35, driftSilver, driftMid, driftDark, 'z');
  fillDriftwood(g, 108, 5, 17, 111, 47, 35, driftSilver, driftMid, driftDark, 'z');
  // Bottom shelf deck & mid-height interior shelf deck (rear bays completely EMPTY!)
  fillDriftwood(g, 14, 5, 12, 107, 7, 37, driftMid, driftDark, driftSilver, 'x');
  fillDriftwood(g, 14, 25, 12, 107, 27, 37, driftMid, driftDark, driftSilver, 'x');
  // Central vertical divider between west & east rear storage bays
  fillDriftwood(g, 59, 8, 12, 62, 47, 37, driftDark, teakDark, driftMid, 'y');

  // Front Recessed Mother-of-Pearl Ocean Wave Decorative Panel (X=22..99, Y=11..41, Z=40..41)
  fillBox(g, 22, 11, 40, 99, 41, 41, teakDark);
  // Coral-cream perimeter frame inlay
  fillBox(g, 23, 12, 41, 98, 13, 41, coralCream);
  fillBox(g, 23, 39, 41, 98, 40, 41, coralCream);
  fillBox(g, 23, 14, 41, 24, 38, 41, coralCream);
  fillBox(g, 97, 14, 41, 98, 38, 41, coralCream);
  // Flowing iridescent mother-of-pearl twin ocean waves across panel
  for (let x = 26; x <= 95; x++) {
    const wave1 = Math.round(22 + Math.sin((x - 26) * 0.16) * 5.2);
    const wave2 = Math.round(31 + Math.sin((x - 26) * 0.16 + 1.4) * 4.5);
    fillBox(g, x, wave1 - 1, 41, x, wave1 + 1, 41, nacreTeal);
    fillBox(g, x, wave2 - 1, 41, x, wave2 + 1, 41, coralCream);
    if (isHi && (x % 7 === 0)) {
      setVox(g, x, wave1 + 1, 41, nacreRose);
      setVox(g, x, wave2 - 1, 41, nacreTeal);
    }
  }

  // 3. Rear Latched Slatted Driftwood Storage Doors on Lower Bays (Z=11..12, Y=8..24)
  for (const [dx0, dx1] of [[16, 58], [63, 105]]) {
    fillDriftwood(g, dx0, 8, 11, dx1, 24, 12, driftMid, driftDark, driftSilver, 'x');
    // Recessed slatted timber panel with wooden toggle latch & rope pull
    fillBox(g, dx0 + 3, 10, 11, dx1 - 3, 22, 11, teakDark);
    for (let sy = 12; sy <= 20; sy += 3) {
      fillBox(g, dx0 + 4, sy, 11, dx1 - 4, sy + 1, 11, driftSilver);
    }
    const lx = dx0 < 60 ? dx1 - 5 : dx0 + 5;
    fillBox(g, lx - 1, 15, 10, lx + 1, 18, 10, rope);
    setVox(g, lx, 16, 10, brass);
  }

  // 4. Driftwood Countertop, Empty Deep-Sea-Blue Velvet Pearl Dish & Empty Weighing Pad (Y=48..50)
  fillDriftwood(g, 5, 48, 8, 116, 50, 44, driftSilver, driftMid, driftDark, 'x');
  // Natural chamfer trim along front counter overhang
  fillBox(g, 5, 48, 44, 116, 48, 44, driftDark);

  // Left-center recessed empty deep-sea-blue velvet pearl appraisal tray (X=18..64, Z=16..36, ZERO pearls!)
  fillBox(g, 17, 50, 15, 65, 50, 37, nacreTeal); // inlaid nacre tray border
  fillBox(g, 19, 50, 17, 63, 50, 35, 0); // recessed 1-voxel hollow dish
  fillBox(g, 19, 49, 17, 63, 49, 35, velvet);
  for (let vz = 19; vz <= 33; vz += 4) {
    for (let vx = 21; vx <= 61; vx += 6) {
      setVox(g, vx, 49, vz, velvetShadow);
    }
  }

  // Right-side flat empty coral-limestone weighing-scale pad (X=72..104, Z=16..36, ZERO baked scale!)
  fillBox(g, 71, 50, 15, 105, 50, 37, brass);
  fillBox(g, 73, 50, 17, 103, 50, 35, coralCream);

  // 5. Light Bamboo & Driftwood Sun-Canopy Frame & Island Barter Signboard (Y=51..122)
  for (const [px, pz] of postCoords) {
    // Slender bamboo upright canopy posts (Y=51..106)
    for (let y = 51; y <= 106; y++) {
      const col = (isHi && y % 9 === 0) ? bambooNode : bamboo;
      fillBox(g, px + 2, y, pz + 2, px + 5, y, pz + 5, col);
    }
    // Hemp rope lashing collars at counter base & canopy eaves
    fillBox(g, px + 1, 51, pz + 1, px + 6, 54, pz + 6, rope);
    fillBox(g, px + 1, 103, pz + 1, px + 6, 106, pz + 6, rope);
  }

  // Longitudinal & transverse bamboo eaves beams (Y=104..107)
  fillBox(g, 6, 104, 11, 115, 107, 14, bamboo);
  fillBox(g, 6, 104, 37, 115, 107, 40, bamboo);
  fillBox(g, 9, 104, 10, 12, 107, 41, bambooNode);
  fillBox(g, 109, 104, 10, 112, 107, 41, bambooNode);

  // Light pitched bamboo & woven pandanus canopy roof (Y=106..120, peak at Z=26)
  for (let z = 6; z <= 45; z++) {
    const distFromRidge = Math.abs(z - 25.5);
    const ry = clampInt(Math.round(119 - distFromRidge * 0.62), 106, 119);
    for (let x = 4; x <= 117; x++) {
      const isRafter = (x - 4) % 16 <= 1;
      const isWeave = ((x + z) & 3) === 0;
      const col = isRafter ? bambooNode : isWeave ? ropeDark : pandanus;
      setVox(g, x, ry, z, col);
      setVox(g, x, ry - 1, z, bamboo);
    }
  }
  // Woven ridge cap beam (Z=24..27, Y=120..121)
  fillBox(g, 4, 120, 24, 117, 121, 27, driftDark);
  fillBox(g, 6, 121, 25, 115, 122, 26, rope);

  // Hanging Driftwood Island Barter Signboard under front canopy beam (X=41..80, Y=93..102, Z=39..41)
  fillBox(g, 46, 102, 39, 47, 104, 40, rope);
  fillBox(g, 74, 102, 39, 75, 104, 40, rope);
  fillDriftwood(g, 41, 93, 39, 80, 101, 41, driftSilver, driftMid, driftDark, 'x');
  fillBox(g, 43, 95, 41, 78, 99, 41, teakDark);
  fillBox(g, 46, 97, 42, 75, 97, 42, nacreTeal); // inlaid mother-of-pearl trade script bar

  // 6. LOD0-only coastal craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Carved horizontal plank shadow grooves on front driftwood apron
    for (const gy of [16, 26, 36]) {
      fillBox(g, 16, gy, 40, 21, gy, 40, teakDark);
      fillBox(g, 100, gy, 40, 105, gy, 40, teakDark);
    }
    // Decorative mother-of-pearl shell-bead studs flanking the island barter signboard
    for (const bx of [43, 78]) {
      setVox(g, bx, 95, 42, coralCream);
      setVox(g, bx, 99, 42, coralCream);
    }
    // Hanging hemp rope tassels under bamboo canopy corners
    for (const [px, pz] of postCoords) {
      fillBox(g, px + 3, 98, pz + 3, px + 4, 102, pz + 4, ropeDark);
    }
    // Brass corner cleats on weighing pad
    setVox(g, 72, 50, 16, brass);
    setVox(g, 104, 50, 16, brass);
    setVox(g, 72, 50, 36, brass);
    setVox(g, 104, 50, 36, brass);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildDriftwoodPearlCounterVoxels(g, isHi);
  ctx.inspectGrid?.(g, 'root');

  const clothParts = [
    {
      id: 'front_canopy_lagoon_valance',
      pin: 'top',
      position: [0, toLocalY(105), toLocalZ(44)],
      rotation: [0, 0, 0],
      size: [1.88, 0.24],
      color: spec.palette.lagoonCloth,
      trimColor: spec.palette.coralCream,
    },
    {
      id: 'west_canopy_net_drape',
      pin: 'top',
      position: [toLocalX(10), toLocalY(104), toLocalZ(41)],
      rotation: [0, 0, 0],
      size: [0.28, 0.72],
      color: spec.palette.ropeHemp,
      trimColor: spec.palette.nacreTeal,
    },
    {
      id: 'east_canopy_net_drape',
      pin: 'top',
      position: [toLocalX(111), toLocalY(104), toLocalZ(41)],
      rotation: [0, 0, 0],
      size: [0.28, 0.72],
      color: spec.palette.ropeHemp,
      trimColor: spec.palette.nacreTeal,
    },
  ];

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes: [],
    clothParts,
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
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
