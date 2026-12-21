import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';
import { wallFrame, steppedPier } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_dws_str_bronze_hydro_hatch';

const VS = 0.025;
const DIM_X = 96;
const DIM_Y = 64;
const DIM_Z = 96;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '青铜水压秘井舱门',
  nameEn: 'Precursor Bronze Hydraulic Wellhead Hatch',
  category: 'labyrinth_structure',
  functionalSlotType: 'vault_hatch',
  footprintW: 3,
  footprintD: 3,
  heightM: 1.45,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 2,
    displaySlotCapacity: 0,
    storageSlotCapacity: 4,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  },
  actionId: 'turn_hydro_hatch_wheel',
  palette: {
    slateDark: 0x212f38,
    slateMid: 0x3b5363,
    ashlar: 0x4e6a7d,
    bronze: 0x9e7b47,
    brass: 0xd9ad5b,
    copper: 0xbd6e40,
    copperDark: 0x7d4525,
    verdigris: 0x387d6c,
    iron: 0x4b5461,
    ironDark: 0x2b323b,
    gaugeCream: 0xe8dec3,
  },
  tags: ['c9', 'deepwell', 'labyrinth_structure', 'hydro_hatch', 'bronze_mechanism'],
};

const KINETIC_METADATA = [
  {
    node: 'hydro_hatch_lid',
    kind: 'hinge_lid',
    pivotLocal: { x: 0, y: toLocalY(23), z: toLocalZ(18) },
    axis: [1, 0, 0],
    rangeRad: [0, 1.48],
    restRad: 0,
  },
  {
    node: 'hatch_handwheel',
    kind: 'rotary_wheel',
    pivotLocal: { x: 0, y: toLocalY(38), z: 0 },
    axis: [0, 1, 0],
    rangeRad: [0, 6.283],
    restRad: 0,
  },
  {
    node: 'pressure_relief_valve',
    kind: 'rotary_wheel',
    pivotLocal: { x: toLocalX(12), y: toLocalY(29), z: 0 },
    axis: [0, 1, 0],
    rangeRad: [0, 6.283],
    restRad: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'deepwell_hydraulic_hatch',
  surfaceTopY: toLocalY(29),
  storageProfile: {
    slots: 4,
    capacityKg: 160,
  },
  articulations: [
    {
      node: 'hydro_hatch_lid',
      kind: 'hinge_lid',
      axis: 'x',
      pivotLocal: { x: 0, y: toLocalY(23), z: toLocalZ(18) },
      range: [0, 1.48],
    },
    {
      node: 'hatch_handwheel',
      kind: 'rotary_wheel',
      axis: 'y',
      pivotLocal: { x: 0, y: toLocalY(38), z: 0 },
      range: [0, 6.283],
    },
    {
      node: 'pressure_relief_valve',
      kind: 'rotary_wheel',
      axis: 'y',
      pivotLocal: { x: toLocalX(12), y: toLocalY(29), z: 0 },
      range: [0, 6.283],
    },
  ],
  interactionSockets: [
    {
      id: 'hatch_front_wheel',
      label: 'Central Hatch Handwheel Stance',
      approachLocal: {
        position: { x: 0, y: 0, z: toLocalZ(102) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(38), z: toLocalZ(64) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: 0, y: 0, z: toLocalZ(108) },
        facingYaw: 0,
      },
    },
    {
      id: 'relief_valve_west',
      label: 'West Pressure Relief Valve Stance',
      approachLocal: {
        position: { x: toLocalX(-6), y: 0, z: 0 },
        facingYaw: Math.PI * 0.5,
      },
      contactLocal: {
        position: { x: toLocalX(12), y: toLocalY(29), z: 0 },
        facingYaw: Math.PI * 0.5,
      },
      exitLocal: {
        position: { x: toLocalX(-12), y: 0, z: 0 },
        facingYaw: -Math.PI * 0.5,
      },
    },
    {
      id: 'gauge_manifold_east',
      label: 'East Pressure Gauge Inspection Stance',
      approachLocal: {
        position: { x: toLocalX(80), y: 0, z: toLocalZ(74) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(80), y: toLocalY(49), z: toLocalZ(58) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(80), y: 0, z: toLocalZ(80) },
        facingYaw: 0,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'handwheel_control',
      kind: 'control',
      socket: 'hatch_front_wheel',
      node: 'hatch_handwheel',
      at: [0, toLocalY(38), 0],
    },
    {
      id: 'relief_valve_control',
      kind: 'control',
      socket: 'relief_valve_west',
      node: 'pressure_relief_valve',
      at: [toLocalX(12), toLocalY(29), 0],
    },
    {
      id: 'wellhead_vault_storage',
      kind: 'storage',
      socket: 'hatch_front_wheel',
      node: 'hydro_hatch_lid',
      accepts: ['deepwell_relic', 'waterproof_cylinder', 'supply_crate', 'brass_key_ring'],
      slots: 4,
      at: [0, toLocalY(24), 0],
    },
    {
      id: 'pressure_warning_text',
      kind: 'text',
      socket: 'hatch_front_wheel',
      at: [0, toLocalY(14), toLocalZ(84)],
    },
    {
      id: 'pressure_gauge_text',
      kind: 'text',
      socket: 'gauge_manifold_east',
      at: [toLocalX(80), toLocalY(49), toLocalZ(56)],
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

function fillOctagonRing(g, cx, cz, y0, y1, outerR, innerR, colorFn) {
  const r = Math.floor(outerR);
  const outerDiag = Math.round(outerR * 1.42);
  const innerDiag = innerR > 0 ? Math.round(innerR * 1.42) : -1;
  for (let y = y0; y <= y1; y++) {
    for (let dz = -r; dz <= r; dz++) {
      for (let dx = -r; dx <= r; dx++) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        if (adx + adz > outerDiag) continue;
        if (innerR > 0 && adx < innerR && adz < innerR && adx + adz < innerDiag) continue;
        setVox(g, cx + dx, y, cz + dz, colorFn(cx + dx, y, cz + dz));
      }
    }
  }
}

function fillCylinderY(g, cx, cz, y0, y1, radius, colorFn) {
  const r2 = radius * radius;
  const rInt = Math.ceil(radius);
  for (let y = y0; y <= y1; y++) {
    for (let dz = -rInt; dz <= rInt; dz++) {
      for (let dx = -rInt; dx <= rInt; dx++) {
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        setVox(g, cx + dx, y, cz + dz, colorFn(cx + dx, y, cz + dz, Math.sqrt(d2)));
      }
    }
  }
}

function fillLine(g, x0, y0, z0, x1, y1, z1, r, col) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0), 1) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    fillBox(g, cx - r, cy - r, cz - r, cx + r, cy + r, cz + r, col);
  }
}

function buildBronzeHydroHatchVoxels(g, isHi) {
  const p = spec.palette;
  const slateDark = p.slateDark;
  const slateMid = p.slateMid;
  const ashlar = p.ashlar;
  const bronze = p.bronze;
  const brass = p.brass;
  const copper = p.copper;
  const copperDark = p.copperDark;
  const verdigris = p.verdigris;
  const iron = p.iron;
  const ironDark = p.ironDark;
  const gaugeCream = p.gaugeCream;

  const cx = 48;
  const cz = 48;

  const stoneAshlar = paint('ashlar', slateMid);
  const stoneCol = (x, y, z) => {
    if (isHi && (y % 5 === 0 || ((x + z) % 9 === 0 && (y % 5) <= 1))) return slateDark;
    const h = ((x * 5 + y * 3 + z * 7) % 11 + 11) % 11;
    return h === 0 ? slateDark : h === 4 ? ashlar : stoneAshlar(x, y, z);
  };

  // 1. Heavy Octagonal Stone-Masonry Wellhead Collar Base (flush on Y=0..16, ZERO water!)
  // Tier 1: Massive chamfered slate curb foundation (Y=0..6, outerR=39, hollow core innerR=24)
  fillOctagonRing(g, cx, cz, 0, 6, 39, 24, (x, y, z) => (y === 0 ? ironDark : stoneCol(x, y, z)));
  // Tier 2: Stepped ashlar octagonal wellhead collar (Y=7..14, outerR=35, hollow core innerR=24)
  fillOctagonRing(g, cx, cz, 7, 14, 35, 24, stoneCol);
  // Verdigris-patinated bronze collar band capping the stone wellhead (Y=15..16)
  fillOctagonRing(g, cx, cz, 15, 16, 34, 24, (x, y, z) => (((x + z) & 3) === 0 ? verdigris : bronze));

  // 2. Heavy Riveted Cast-Bronze Circular Hatch Coaming & Rear Hinge Block (Y=17..23)
  fillCylinderY(g, cx, cz, 17, 22, 31.5, (x, y, z, d) => {
    if (d < 24.5) return ironDark;
    if (d > 29.8) return bronze;
    return ((x + z) & 5) === 0 ? verdigris : copperDark;
  });
  // Heavy forged-iron twin-knuckle rear hinge assembly (North edge Z=13..20, Y=16..27)
  fillBox(g, cx - 12, 16, 13, cx + 12, 26, 20, ironDark);
  fillBox(g, cx - 10, 22, 14, cx - 5, 27, 19, bronze);
  fillBox(g, cx + 5, 22, 14, cx + 10, 27, 19, bronze);
  fillBox(g, cx - 13, 24, 15, cx + 13, 25, 17, iron); // hinge axle pin

  // 3. Riveted Domed Circular Bronze Hatch Lid (hydro_hatch_lid, Y=23..29, r=29)
  for (let dz = -29; dz <= 29; dz++) {
    for (let dx = -29; dx <= 29; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 29.2) continue;
      const domeY = clampInt(Math.round(25 + Math.max(0, 1 - (d / 29) ** 2) * 3.8), 25, 29);
      for (let y = 23; y <= domeY; y++) {
        let col = copper;
        if (d > 25.5) col = bronze;
        else if (d > 23.2 && d <= 25.5) col = verdigris;
        else if (d < 10.5) col = bronze;
        else col = ((dx * dx + dz * dz) & 15) === 0 ? copperDark : copper;
        setVox(g, cx + dx, y, cz + dz, col);
      }
    }
  }
  // 8 Radial Wrought-Iron Hydraulic Locking Dog-Bars across hatch lid
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const ex = Math.round(cx + Math.cos(ang) * 27);
    const ez = Math.round(cz + Math.sin(ang) * 27);
    fillLine(g, cx, 29, cz, ex, 26, ez, 1, iron);
    // Outer locking dog clamp shoe at perimeter
    fillBox(g, ex - 1, 25, ez - 1, ex + 1, 28, ez + 1, ironDark);
    setVox(g, ex, 28, ez, brass);
  }

  // 4. Central Multi-Spoke Bronze Valve Handwheel (hatch_handwheel, Y=29..40)
  // Central geared spindle turret
  fillCylinderY(g, cx, cz, 29, 36, 5.2, (x, y, z, d) => (y >= 34 ? brass : d > 4 ? ironDark : bronze));
  // Raised 8-spoke gilded-bronze valve handwheel (Y=37..39, r=12)
  for (let dz = -12; dz <= 12; dz++) {
    for (let dx = -12; dx <= 12; dx++) {
      const d = Math.hypot(dx, dz);
      if (d > 12.2) continue;
      if (d >= 9.6) {
        fillBox(g, cx + dx, 37, cz + dz, cx + dx, 39, cz + dz, brass);
      } else if (d <= 3.2) {
        fillBox(g, cx + dx, 37, cz + dz, cx + dx, 40, cz + dz, bronze);
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const sx = Math.round(cx + Math.cos(ang) * 10);
    const sz = Math.round(cz + Math.sin(ang) * 10);
    fillLine(g, cx, 38, cz, sx, 38, sz, 0, bronze);
  }
  fillBox(g, cx - 1, 40, cz - 1, cx + 1, 41, cz + 1, brass); // central cap nut

  // 5. East Side Hydraulic Copper Accumulator Column, Piping & Pressure Gauge Dial (X=74..90)
  // Stone & iron plinth base flush on Y=0..4
  fillBox(g, 74, 0, 41, 88, 4, 55, slateDark);
  fillBox(g, 74, 0, 41, 88, 1, 55, ironDark);
  // Riveted copper pressure cylinder (X=81, Z=48, Y=5..46, r=5.6)
  fillCylinderY(g, 81, 48, 5, 45, 5.6, (x, y) => {
    if (y === 12 || y === 28 || y === 42) return bronze;
    return copper;
  });
  // Domed top cap of pressure tank (Y=46..50)
  fillCylinderY(g, 81, 48, 46, 48, 4.2, () => bronze);
  fillCylinderY(g, 81, 48, 49, 51, 2.2, () => brass);

  // Twin curved copper hydraulic feed pipes linking tank to octagonal hatch collar
  fillBox(g, 70, 17, 46, 77, 19, 50, copper);
  fillBox(g, 72, 16, 45, 74, 20, 51, brass); // pipe coupling flange
  fillBox(g, 70, 29, 46, 77, 31, 50, copper);
  fillBox(g, 72, 28, 45, 74, 32, 51, brass);

  // Front-facing circular brass pressure gauge dial mounted on accumulator (X=76..86, Z=54..57, Y=43..53)
  fillBox(g, 80, 38, 53, 82, 43, 55, bronze); // gauge riser stem
  for (let dy = -5; dy <= 5; dy++) {
    for (let dx = -5; dx <= 5; dx++) {
      const d = Math.hypot(dx, dy);
      if (d > 5.2) continue;
      setVox(g, 81 + dx, 48 + dy, 54, bronze);
      setVox(g, 81 + dx, 48 + dy, 55, d > 3.8 ? brass : gaugeCream);
    }
  }
  // Pressure gauge dial indicator needle
  fillLine(g, 81, 48, 56, 84, 50, 56, 0, ironDark);
  setVox(g, 81, 48, 56, copperDark);

  // 6. West Side Pressure-Relief Bleed Valve Assembly (X=8..20, Z=44..52, Y=14..32)
  fillBox(g, 11, 16, 46, 22, 19, 50, copper);
  fillBox(g, 14, 15, 45, 16, 20, 51, brass); // union collar
  fillBox(g, 11, 20, 47, 13, 27, 49, bronze); // vertical valve stem
  // 4-spoke copper bleed valve wheel (pressure_relief_valve, Y=28..30, r=4)
  for (let dz = -4; dz <= 4; dz++) {
    for (let dx = -4; dx <= 4; dx++) {
      const d = Math.hypot(dx, dz);
      if (d <= 4.2 && d >= 2.7) setVox(g, 12 + dx, 29, 48 + dz, copper);
    }
  }
  fillBox(g, 8, 29, 48, 16, 29, 48, brass);
  fillBox(g, 12, 29, 44, 12, 29, 52, brass);
  setVox(g, 12, 30, 48, ironDark);

  // 7. Front Slanted Bronze Warning Inscription Plaque on South Curb (X=36..60, Z=80..87, Y=7..16)
  fillBox(g, 36, 7, 81, 60, 15, 84, bronze);
  fillBox(g, 38, 9, 85, 58, 14, 85, ironDark);
  fillBox(g, 37, 8, 85, 59, 8, 85, brass);
  fillBox(g, 37, 15, 85, 59, 15, 85, brass);

  // 8. LOD0-only Precursor hydraulic craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // 16 hex bronze flange bolts around hatch perimeter collar
    for (let i = 0; i < 16; i++) {
      const ang = (i / 16) * Math.PI * 2;
      const bx = Math.round(cx + Math.cos(ang) * 30.2);
      const bz = Math.round(cz + Math.sin(ang) * 30.2);
      fillBox(g, bx, 22, bz, bx, 23, bz, brass);
    }
    // Engraved brass warning glyph bars on front plaque
    fillBox(g, 41, 12, 86, 55, 12, 86, brass);
    fillBox(g, 43, 10, 86, 53, 10, 86, brass);
    // Copper rivets around accumulator tank bands
    for (let i = 0; i < 8; i++) {
      const ang = (i / 8) * Math.PI * 2;
      const rx = Math.round(81 + Math.cos(ang) * 6.0);
      const rz = Math.round(48 + Math.sin(ang) * 6.0);
      setVox(g, rx, 12, rz, brass);
      setVox(g, rx, 28, rz, brass);
      setVox(g, rx, 42, rz, brass);
    }
    // Verdigris mineral seam accents on octagonal stone base corners
    for (const [vx, vz] of [[20, 20], [76, 20], [20, 76], [76, 76]]) {
      fillBox(g, vx, 6, vz, vx + 1, 8, vz + 1, verdigris);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildBronzeHydroHatchVoxels(g, isHi);
  const rawFront = wallFrame(g, 'front', 82);
  const stampFront = (u0, v0, d0, u1, v1, d1, color) => rawFront(u0, v0, d0, u1, v1, d1, color, 1);
  steppedPier(stampFront, { center: 26, base: 1, spring: 15, half: 2, stone: spec.palette.slateMid, trim: spec.palette.bronze });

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
  handle.roomKit = roomKit;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}

export const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([3, 2, 3]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([1, 1, 0.25]), options: Object.freeze(['trim_standard', 'trim_weathered']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'chamber', x: 0, z: 0, hx: 1.2, hz: 1.2, floorY: 0, ceiling: 1.6 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'cast_bronze' }),
    Object.freeze({ id: 'trim_weathered', kind: 'wall', material: 'slate_ashlar' }),
  ]),
});
