import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c8_shop_furn_movable_type_press';

const VS = 0.016;
const DIM_X = 112;
const DIM_Y = 110;
const DIM_Z = 88;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '活字印书台',
  nameEn: 'Lead-Type Screw Book Press',
  functionalSlotType: 'workbench_anvil',
  footprintW: 2,
  footprintD: 2,
  heightM: 1.74,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 3,
    displaySlotCapacity: 3,
    storageSlotCapacity: 6,
    customerSeatCapacity: 0,
    lightRadiusM: 0,
  },
  actionId: 'print_guild_broadsheet',
  palette: {
    woodDark: 0x422c1c,
    woodMain: 0x69472e,
    woodLight: 0x946846,
    stoneBase: 0x474952,
    stoneTrim: 0x6e717d,
    metalDark: 0x282b33,
    brass: 0xcf9f44,
    glass: 0xf2ebd8,
    clothA: 0x364d6e,
    clothB: 0xe6dcc4,
    accentA: 0x7a828f,
    accentB: 0x9c3838,
  },
  tags: ['premises', 'furnishing', 'bookshop', 'workbench_anvil', 'book_press'],
};

const KINETIC_METADATA = [
  {
    node: 'press_screw_bar',
    kind: 'rotary_lever',
    pivotLocal: { x: toLocalX(37), y: toLocalY(85), z: toLocalZ(44) },
    axis: [0, 1, 0],
    rangeRad: [0, 1.35],
    restRad: 0,
  },
  {
    node: 'press_bed_carriage',
    kind: 'linear_slide',
    pivotLocal: { x: toLocalX(37), y: toLocalY(56), z: toLocalZ(40) },
    axis: [0, 0, -1],
    rangeM: [0, 0.36],
    restM: 0,
  },
  {
    node: 'tympan_clamp_frame',
    kind: 'hinge_flap',
    pivotLocal: { x: toLocalX(37), y: toLocalY(59), z: toLocalZ(24) },
    axis: [1, 0, 0],
    rangeRad: [0, 1.48],
    restRad: 0.85,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'bookshop_workbench',
  surfaceTopY: toLocalY(53),
  storageProfile: {
    slots: 6,
    capacityKg: 48,
  },
  articulations: [
    {
      node: 'press_screw_bar',
      kind: 'rotary_lever',
      axis: 'y',
      pivotLocal: { x: toLocalX(37), y: toLocalY(85), z: toLocalZ(44) },
      range: [0, 1.35],
    },
    {
      node: 'press_bed_carriage',
      kind: 'linear_slide',
      axis: 'z',
      pivotLocal: { x: toLocalX(37), y: toLocalY(56), z: toLocalZ(40) },
      range: [0, 0.36],
    },
    {
      node: 'tympan_clamp_frame',
      kind: 'hinge_flap',
      axis: 'x',
      pivotLocal: { x: toLocalX(37), y: toLocalY(59), z: toLocalZ(24) },
      range: [0, 1.48],
    },
  ],
  interactionSockets: [
    {
      id: 'operator_front',
      label: 'Press Lever Stance',
      approachLocal: {
        position: { x: toLocalX(56), y: 0, z: toLocalZ(4) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(52), y: toLocalY(85), z: toLocalZ(26) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(56), y: 0, z: toLocalZ(0) },
        facingYaw: 0,
      },
    },
    {
      id: 'carriage_access',
      label: 'Carriage and Tympan Stance',
      approachLocal: {
        position: { x: toLocalX(34), y: 0, z: toLocalZ(2) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(37), y: toLocalY(59), z: toLocalZ(24) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(34), y: 0, z: toLocalZ(-2) },
        facingYaw: 0,
      },
    },
    {
      id: 'typesetter_side',
      label: 'Typesetting Rack Stance',
      approachLocal: {
        position: { x: toLocalX(88), y: 0, z: toLocalZ(4) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: toLocalX(88), y: toLocalY(53), z: toLocalZ(30) },
        facingYaw: Math.PI,
      },
      exitLocal: {
        position: { x: toLocalX(88), y: 0, z: toLocalZ(0) },
        facingYaw: 0,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'press_station',
      kind: 'station',
      socket: 'operator_front',
      domain: 'printing',
      at: [toLocalX(37), toLocalY(59), toLocalZ(40)],
    },
    {
      id: 'screw_pull_bar',
      kind: 'control',
      socket: 'operator_front',
      node: 'press_screw_bar',
      at: [toLocalX(62), toLocalY(85), toLocalZ(22)],
    },
    {
      id: 'press_bed_input',
      kind: 'input',
      socket: 'carriage_access',
      node: 'press_bed_carriage',
      accepts: ['paper_sheet', 'printing_ink', 'lead_type_forme'],
      slots: 3,
      at: [toLocalX(37), toLocalY(58), toLocalZ(40)],
    },
    {
      id: 'printed_sheet_output',
      kind: 'output',
      socket: 'carriage_access',
      node: 'tympan_clamp_frame',
      accepts: ['printed_broadsheet', 'book_folio', 'guild_pamphlet'],
      slots: 3,
      at: [toLocalX(37), toLocalY(60), toLocalZ(24)],
    },
    {
      id: 'typeset_rack_surface',
      kind: 'surface',
      socket: 'typesetter_side',
      accepts: ['type_case', 'ink_pot', 'composing_stick', 'paper_ream'],
      clearanceM: [0.56, 0.42, 0.82],
      at: [toLocalX(87), toLocalY(53), toLocalZ(36)],
    },
    {
      id: 'under_rack_storage',
      kind: 'storage',
      socket: 'typesetter_side',
      accepts: ['paper_ream', 'printing_ink', 'lead_type_box', 'bound_book'],
      slots: 6,
      at: [toLocalX(87), toLocalY(19), toLocalZ(44)],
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

function fillCylinderY(g, cx, cz, y0, y1, radius, col, threadPitch = 0, threadCol = col) {
  const r2 = radius * radius;
  const rInner2 = Math.max(0, (radius - 0.75) * (radius - 0.75));
  const ay = clampInt(y0, 0, DIM_Y - 1);
  const by = clampInt(y1, 0, DIM_Y - 1);
  const minX = clampInt(Math.floor(cx - radius - 1), 0, DIM_X - 1);
  const maxX = clampInt(Math.ceil(cx + radius + 1), 0, DIM_X - 1);
  const minZ = clampInt(Math.floor(cz - radius - 1), 0, DIM_Z - 1);
  const maxZ = clampInt(Math.ceil(cz + radius + 1), 0, DIM_Z - 1);
  for (let y = ay; y <= by; y++) {
    for (let z = minZ; z <= maxZ; z++) {
      for (let x = minX; x <= maxX; x++) {
        const dx = x - cx;
        const dz = z - cz;
        const d2 = dx * dx + dz * dz;
        if (d2 > r2) continue;
        if (threadPitch > 0 && d2 > rInner2) {
          const angle = Math.atan2(dz, dx);
          const helix = ((y + (angle / (Math.PI * 2)) * threadPitch) % threadPitch + threadPitch) % threadPitch;
          if (helix < threadPitch * 0.42) continue;
          g.set(x, y, z, threadCol);
        } else {
          g.set(x, y, z, col);
        }
      }
    }
  }
}

function fillStrut(g, x0, y0, z0, x1, y1, z1, halfW, col) {
  const steps = Math.max(
    Math.abs(x1 - x0),
    Math.abs(y1 - y0),
    Math.abs(z1 - z0),
    1,
  ) * 2;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = Math.round(x0 + (x1 - x0) * t);
    const cy = Math.round(y0 + (y1 - y0) * t);
    const cz = Math.round(z0 + (z1 - z0) * t);
    fillBox(g, cx - halfW, cy - halfW, cz - halfW, cx + halfW, cy + halfW, cz + halfW, col);
  }
}

function buildMovableTypePressVoxels(g, isHi) {
  const p = spec.palette;
  const woodMain = p.woodMain;
  const woodDark = p.woodDark;
  const woodLight = p.woodLight;
  const iron = p.metalDark;
  const steel = p.accentA;
  const stoneBed = p.stoneBase;
  const stoneTrim = p.stoneTrim;
  const brass = p.brass;
  const brassDark = 0x9e742b;
  const ironLight = 0x3f4450;

  // 1. Heavy Oak Twin-Runner Sled Base (flush on Y=0)
  for (const rx of [10, 54]) {
    fillGrainBox(g, rx, 0, 12, rx + 9, 5, 75, woodMain, woodDark, woodLight, 'z');
    // Stepped sled toes fore & aft
    fillBox(g, rx, 0, 10, rx + 9, 3, 11, woodDark);
    fillBox(g, rx, 0, 76, rx + 9, 3, 77, woodDark);
    // Iron floor shoe plates at sled ends
    fillBox(g, rx, 0, 10, rx + 9, 1, 14, iron);
    fillBox(g, rx, 0, 73, rx + 9, 1, 77, iron);
  }

  // Transverse tie-beams locking the sled runners
  fillGrainBox(g, 20, 1, 16, 53, 5, 22, woodDark, woodDark, woodMain, 'x');
  fillGrainBox(g, 20, 1, 65, 53, 5, 71, woodDark, woodDark, woodMain, 'x');
  fillGrainBox(g, 20, 2, 40, 53, 6, 47, woodMain, woodDark, woodLight, 'x');

  // 2. Twin Massive Vertical Oak Portal Cheeks (Gantry Pillars)
  for (const px of [11, 55]) {
    fillGrainBox(g, px, 6, 37, px + 7, 98, 50, woodMain, woodDark, woodLight, 'y');
    // Outer chamfer trim strips on pillars
    fillBox(g, px, 6, 36, px + 7, 96, 36, woodDark);
    fillBox(g, px, 6, 51, px + 7, 96, 51, woodDark);
    // Diagonal fore & aft stabilizing buttress struts
    fillStrut(g, px + 3, 6, 16, px + 3, 38, 37, 2, woodDark);
    fillStrut(g, px + 3, 6, 71, px + 3, 38, 50, 2, woodDark);
    // Iron base & shoulder strap collars
    fillBox(g, px - 1, 6, 36, px + 8, 9, 51, iron);
    fillBox(g, px - 1, 44, 36, px + 8, 46, 51, iron);
    fillBox(g, px - 1, 88, 36, px + 8, 90, 51, iron);
  }

  // 3. Heavy Crown Head Beam & Cap Architrave
  fillGrainBox(g, 8, 92, 35, 66, 100, 52, woodDark, woodDark, woodMain, 'x');
  fillGrainBox(g, 6, 101, 33, 68, 105, 54, woodMain, woodDark, woodLight, 'x');
  fillBox(g, 8, 106, 35, 66, 107, 52, woodLight);
  // Central brass guild maker medallion & wrought-iron crown tie-straps
  fillBox(g, 33, 94, 34, 41, 99, 34, brass);
  fillBox(g, 35, 95, 33, 39, 98, 33, brassDark);
  for (const sx of [14, 58]) {
    fillBox(g, sx, 92, 34, sx + 2, 106, 53, iron);
  }

  // 4. Mid Winter Beam & Hose Guide Crossbeam (Till)
  fillGrainBox(g, 19, 44, 37, 54, 51, 50, woodDark, woodDark, woodMain, 'x');
  fillGrainBox(g, 19, 77, 38, 54, 82, 49, woodMain, woodDark, woodLight, 'x');
  // Cast-iron hose collar guiding the spindle through the till
  fillBox(g, 31, 74, 38, 43, 83, 49, iron);
  fillBox(g, 32, 75, 37, 42, 82, 50, ironLight);

  // 5. Front Trestle Frame & Longitudinal Cast-Iron Carriage Rails
  fillGrainBox(g, 20, 0, 14, 24, 51, 19, woodMain, woodDark, woodLight, 'y');
  fillGrainBox(g, 50, 0, 14, 54, 51, 19, woodMain, woodDark, woodLight, 'y');
  fillGrainBox(g, 25, 16, 15, 49, 20, 18, woodDark, woodDark, woodMain, 'x');
  fillGrainBox(g, 25, 46, 15, 49, 50, 19, woodMain, woodDark, woodLight, 'x');
  // Iron foot shoes on front trestle
  fillBox(g, 20, 0, 14, 24, 2, 19, iron);
  fillBox(g, 50, 0, 14, 54, 2, 19, iron);

  // Twin longitudinal rail beams (wooden ribs capped with smooth iron rails)
  for (const rx of [21, 49]) {
    fillGrainBox(g, rx, 48, 14, rx + 4, 52, 68, woodDark, woodDark, woodMain, 'z');
    fillBox(g, rx + 1, 53, 14, rx + 3, 54, 68, steel);
  }
  // Rear rail bumper stop
  fillBox(g, 21, 49, 66, 53, 55, 69, iron);

  // 6. Sliding Press Bed Carriage (EMPTY chase frame — zero baked type or paper)
  fillGrainBox(g, 22, 55, 24, 52, 57, 56, woodDark, woodDark, woodMain, 'x');
  // Flat dark stone/cast-iron coffin press bed plate inside
  fillBox(g, 24, 57, 26, 50, 58, 54, stoneBed);
  // Raised perimeter iron chase rim (empty interior cavity)
  fillBox(g, 22, 58, 24, 52, 59, 25, iron);
  fillBox(g, 22, 58, 55, 52, 59, 56, iron);
  fillBox(g, 22, 58, 26, 23, 59, 54, iron);
  fillBox(g, 51, 58, 26, 52, 59, 54, iron);

  // 7. Hinged Open Tympan & Frisket Paper-Clamp Frame (EMPTY open frame angled at front)
  for (let i = 0; i <= 18; i++) {
    const ty = 59 + Math.round(i * 1.05);
    const tz = 24 - Math.round(i * 0.65);
    // Left and right frame rails only — completely open interior
    fillBox(g, 24, ty, tz, 25, ty + 1, tz + 1, woodLight);
    fillBox(g, 49, ty, tz, 50, ty + 1, tz + 1, woodLight);
  }
  // Bottom hinge bar & top clamp bar of the open tympan frame
  fillBox(g, 24, 59, 24, 50, 60, 25, brass);
  fillBox(g, 24, 78, 12, 50, 79, 13, woodLight);
  fillBox(g, 24, 78, 12, 26, 79, 14, brass);
  fillBox(g, 48, 78, 12, 50, 79, 14, brass);

  // 8. Central Heavy Threaded Brass Screw Spindle, Suspended Platen & Pull-Bar Lever
  // Platen (suspended iron-shod oak press plate hovering cleanly above empty bed)
  fillGrainBox(g, 25, 65, 36, 49, 67, 51, woodMain, woodDark, woodLight, 'x');
  fillBox(g, 25, 64, 36, 49, 64, 51, iron);
  fillBox(g, 33, 68, 40, 41, 70, 47, ironLight);

  // Brass screw spindle shaft (with helical thread relief on LOD0)
  fillCylinderY(g, 37, 43.5, 70, 96, 3.2, brass, isHi ? 3.2 : 0, brassDark);
  // Top nut collar beneath crown beam
  fillCylinderY(g, 37, 43.5, 90, 93, 4.4, iron);

  // Horizontal pull-bar lever hub & sweeping iron arm with turned oak handle
  fillBox(g, 34, 83, 40, 40, 87, 47, iron);
  fillStrut(g, 39, 85, 42, 53, 85, 34, 1, iron);
  fillStrut(g, 53, 85, 34, 62, 85, 24, 1, ironLight);
  // Turned oak pull grip & brass end pommel
  fillStrut(g, 60, 85, 26, 65, 85, 20, 1, woodLight);
  fillBox(g, 64, 84, 19, 66, 86, 21, brass);

  // Side carriage rounce crank handle on front-left rail
  fillBox(g, 17, 49, 25, 21, 52, 28, iron);
  fillStrut(g, 16, 51, 26, 12, 56, 22, 1, ironLight);
  fillBox(g, 9, 55, 21, 13, 57, 23, woodLight);

  // 9. Attached Right-Side Empty Typesetting Rack & Galley Table (ZERO baked props)
  // Four sturdy oak legs with iron foot shoes
  const rackLegs = [
    [70, 18],
    [101, 18],
    [70, 66],
    [101, 66],
  ];
  for (const [lx, lz] of rackLegs) {
    fillGrainBox(g, lx, 0, lz, lx + 4, 49, lz + 4, woodMain, woodDark, woodLight, 'y');
    fillBox(g, lx, 0, lz, lx + 4, 2, lz + 4, iron);
  }
  // Connecting tie-beam from press right cheek to typesetting rack
  fillGrainBox(g, 63, 14, 41, 70, 18, 46, woodDark, woodDark, woodMain, 'x');
  fillGrainBox(g, 63, 45, 41, 70, 49, 46, woodDark, woodDark, woodMain, 'x');

  // Lower empty storage shelf (for under_rack_storage, 6 slots)
  fillGrainBox(g, 70, 15, 18, 105, 18, 70, woodMain, woodDark, woodLight, 'x');
  // Subtle perimeter retaining lip on lower shelf
  fillBox(g, 70, 19, 69, 105, 20, 70, woodDark);
  fillBox(g, 104, 19, 18, 105, 20, 70, woodDark);
  fillBox(g, 70, 19, 18, 71, 20, 70, woodDark);

  // Upper empty oak tabletop work deck (surfaceTopY = 53 * VS)
  fillGrainBox(g, 68, 50, 16, 106, 52, 72, woodMain, woodDark, woodLight, 'x');
  // Front edge molding lip
  fillBox(g, 68, 50, 16, 106, 52, 17, woodLight);

  // Empty inclined back composing-case ledge (strictly empty timber dividers)
  for (let dz = 0; dz <= 18; dz++) {
    const z = 52 + dz;
    const h = 53 + Math.floor(dz * 0.36);
    fillBox(g, 70, 53, z, 104, h, z, woodDark);
  }
  // Raised backstop & side cheeks of the empty composing rack
  fillBox(g, 70, 53, 70, 104, 62, 71, woodMain);
  fillBox(g, 70, 53, 52, 71, 61, 71, woodLight);
  fillBox(g, 103, 53, 52, 104, 61, 71, woodLight);
  // Bottom retaining ledge lip on the inclined rack
  fillBox(g, 70, 53, 51, 104, 54, 52, woodLight);

  // 10. LOD0-only fine craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Brass bolts & rivets along iron collars and crown straps
    for (const px of [11, 55]) {
      for (const ry of [7, 45, 89]) {
        setVox(g, px + 1, ry, 35, brass);
        setVox(g, px + 6, ry, 35, brass);
        setVox(g, px + 1, ry, 52, brass);
        setVox(g, px + 6, ry, 52, brass);
      }
      // Carved mortise tenon peg heads on outer pillar faces
      for (const ty of [22, 34, 62, 78]) {
        setVox(g, px - 1, ty, 43, woodDark);
        setVox(g, px + 8, ty, 43, woodDark);
      }
    }
    // Crown chamfer dentils along front cornice
    for (let dx = 10; dx <= 64; dx += 4) {
      fillBox(g, dx, 100, 33, dx + 1, 100, 34, woodLight);
      fillBox(g, dx, 100, 53, dx + 1, 100, 54, woodLight);
    }
    // Fine empty wooden lattice ribs inside the inclined composing rack
    for (const rx of [78, 86, 94]) {
      for (let dz = 1; dz <= 17; dz++) {
        const z = 52 + dz;
        const h = 54 + Math.floor(dz * 0.36);
        setVox(g, rx, h, z, woodLight);
      }
    }
    // Fine corner iron brackets & brass studs on typesetting rack legs
    for (const [lx, lz] of rackLegs) {
      fillBox(g, lx, 46, lz, lx + 4, 48, lz + 4, iron);
      setVox(g, lx + 2, 47, lz === 18 ? lz - 1 : lz + 5, brass);
    }
    // Decorative stone-bed corner registration cleats (flush brass pins)
    setVox(g, 25, 59, 27, brass);
    setVox(g, 49, 59, 27, brass);
    setVox(g, 25, 59, 53, brass);
    setVox(g, 49, 59, 53, brass);
    // Iron platen suspension turnbuckle rods
    for (const rx of [28, 46]) {
      fillBox(g, rx, 68, 43, rx, 76, 44, steel);
      setVox(g, rx, 72, 43, brass);
    }
    // Brass rail stop buffers
    fillBox(g, 22, 54, 14, 24, 55, 15, stoneTrim);
    fillBox(g, 50, 54, 14, 52, 55, 15, stoneTrim);
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildMovableTypePressVoxels(g, isHi);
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
