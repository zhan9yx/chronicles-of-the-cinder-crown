import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c4_gh_vessel_gilded_merchant_brigantine';

const VS = 0.045;
const DIM_X = 68;
const DIM_Y = 128;
const DIM_Z = 152;
const CX = DIM_X * 0.5;
const CZ = DIM_Z * 0.5;
const toLocalX = (vx) => Number(((vx - CX) * VS).toFixed(3));
const toLocalY = (vy) => Number((vy * VS).toFixed(3));
const toLocalZ = (vz) => Number(((vz - CZ) * VS).toFixed(3));

export const spec = {
  id: entryId,
  name: '灰港鎏金狮首双桅武装商船',
  nameEn: 'Greyharbor Gilded Sea-Lion Twin-Mast Armed Merchant Brigantine',
  category: 'vessel',
  functionalSlotType: 'maritime_vessel',
  footprintW: 4,
  footprintD: 7,
  heightM: 5.67,
  voxelSizeMeters: VS,
  contributionSpec: {
    comfortScoreDelta: 8,
    displaySlotCapacity: 4,
    storageSlotCapacity: 16,
    customerSeatCapacity: 2,
    lightRadiusM: 4.0,
  },
  actionId: 'board_merchant_brigantine',
  palette: {
    teakDark: 0x3b2314,
    teakMain: 0x633c22,
    teakLight: 0x9c6841,
    deckPlank: 0xb88b5a,
    copperHull: 0x9c5a3c,
    copperDark: 0x6e3b24,
    navyBulwark: 0x1e3a5f,
    goldGilt: 0xe6b84c,
    bronzeDark: 0x99702c,
    ironDark: 0x262c36,
    sailCream: 0xf2e9d2,
    glassTint: 0x9ad4e6,
  },
  tags: ['c4', 'greyharbor', 'vessel', 'brigantine', 'merchant_ship'],
};

const KINETIC_METADATA = [
  {
    node: 'helm_ship_wheel',
    kind: 'rotary_wheel',
    pivotLocal: { x: 0, y: toLocalY(44), z: toLocalZ(28) },
    axis: [0, 0, 1],
    rangeRad: [-3.14, 3.14],
    restRad: 0,
  },
  {
    node: 'main_cargo_hatch',
    kind: 'hinge_lid',
    pivotLocal: { x: toLocalX(44), y: toLocalY(28), z: toLocalZ(75) },
    axis: [0, 0, 1],
    rangeRad: [0, 1.57],
    restRad: 1.25,
  },
  {
    node: 'stern_cabin_door',
    kind: 'hinge_door',
    pivotLocal: { x: toLocalX(30), y: toLocalY(32), z: toLocalZ(44) },
    axis: [0, 1, 0],
    rangeRad: [0, 1.57],
    restRad: 0,
  },
];

export const furnishingMeta = {
  id: entryId,
  category: 'admiralty_merchant_brigantine',
  surfaceTopY: toLocalY(28),
  storageProfile: {
    slots: 16,
    capacityKg: 1200,
  },
  articulations: [
    {
      node: 'helm_ship_wheel',
      kind: 'rotary_wheel',
      axis: 'z',
      pivotLocal: { x: 0, y: toLocalY(44), z: toLocalZ(28) },
      range: [-3.14, 3.14],
    },
    {
      node: 'main_cargo_hatch',
      kind: 'hinge_lid',
      axis: 'z',
      pivotLocal: { x: toLocalX(44), y: toLocalY(28), z: toLocalZ(75) },
      range: [0, 1.57],
    },
    {
      node: 'stern_cabin_door',
      kind: 'hinge_door',
      axis: 'y',
      pivotLocal: { x: toLocalX(30), y: toLocalY(32), z: toLocalZ(44) },
      range: [0, 1.57],
    },
  ],
  interactionSockets: [
    {
      id: 'helm_poop_wheel',
      label: 'Quarterdeck Helm Wheel Stance',
      approachLocal: {
        position: { x: 0, y: toLocalY(39), z: toLocalZ(24) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(44), z: toLocalZ(28) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: toLocalY(39), z: toLocalZ(22) },
        facingYaw: Math.PI,
      },
    },
    {
      id: 'main_cargo_hold',
      label: 'Main Cargo Hold Coaming Stance',
      approachLocal: {
        position: { x: toLocalX(20), y: toLocalY(28), z: toLocalZ(75) },
        facingYaw: Math.PI * 0.5,
      },
      contactLocal: {
        position: { x: toLocalX(26), y: toLocalY(28), z: toLocalZ(75) },
        facingYaw: Math.PI * 0.5,
      },
      exitLocal: {
        position: { x: toLocalX(18), y: toLocalY(28), z: toLocalZ(75) },
        facingYaw: -Math.PI * 0.5,
      },
    },
    {
      id: 'quarterdeck_bench',
      label: 'Quarterdeck Captain Bench',
      approachLocal: {
        position: { x: 0, y: toLocalY(39), z: toLocalZ(25) },
        facingYaw: Math.PI,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(42), z: toLocalZ(21) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: toLocalY(39), z: toLocalZ(26) },
        facingYaw: 0,
      },
    },
    {
      id: 'foredeck_mooring',
      label: 'Foredeck Mooring Stance',
      approachLocal: {
        position: { x: 0, y: toLocalY(33), z: toLocalZ(114) },
        facingYaw: 0,
      },
      contactLocal: {
        position: { x: 0, y: toLocalY(33), z: toLocalZ(120) },
        facingYaw: 0,
      },
      exitLocal: {
        position: { x: 0, y: toLocalY(33), z: toLocalZ(110) },
        facingYaw: Math.PI,
      },
    },
  ],
};

export const atomicSpec = {
  version: 1,
  ports: [
    {
      id: 'helm_wheel_control',
      kind: 'control',
      socket: 'helm_poop_wheel',
      node: 'helm_ship_wheel',
      at: [0, toLocalY(44), toLocalZ(28)],
    },
    {
      id: 'quarterdeck_captain_seat',
      kind: 'seat',
      socket: 'quarterdeck_bench',
      at: [0, toLocalY(42), toLocalZ(21)],
    },
    {
      id: 'midship_cargo_bay',
      kind: 'cargo',
      socket: 'main_cargo_hold',
      accepts: ['trade_crate', 'spice_barrel', 'silk_bale', 'supply_chest'],
      clearanceM: [0.92, 0.78, 1.18],
      at: [0, toLocalY(22), toLocalZ(75)],
    },
    {
      id: 'main_hold_storage',
      kind: 'storage',
      socket: 'main_cargo_hold',
      node: 'main_cargo_hatch',
      accepts: ['trade_crate', 'spice_barrel', 'silk_bale', 'supply_chest', 'ship_rations'],
      slots: 12,
      at: [0, toLocalY(20), toLocalZ(75)],
    },
    {
      id: 'cabin_locker_storage',
      kind: 'storage',
      socket: 'quarterdeck_bench',
      node: 'stern_cabin_door',
      accepts: ['sea_chart', 'ship_logbook', 'gold_bullion_chest', 'brass_sextant'],
      slots: 4,
      at: [0, toLocalY(32), toLocalZ(32)],
    },
    {
      id: 'chart_lectern_surface',
      kind: 'surface',
      socket: 'helm_poop_wheel',
      accepts: ['sea_chart', 'brass_sextant', 'ship_logbook', 'deck_lantern'],
      clearanceM: [0.54, 0.36, 0.42],
      at: [toLocalX(44), toLocalY(44), toLocalZ(32)],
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

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  fillBox(g, x0, y0, z0, x1, y1, z1, 0);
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

function hullHalfBeam(z, y) {
  if (z < 14 || z > 128) return 0;
  let zFactor = 1;
  if (z < 36) {
    // Stern taper
    const t = (z - 14) / 22;
    zFactor = 0.64 + 0.36 * Math.sin(t * Math.PI * 0.5);
  } else if (z > 92) {
    // Graceful bow taper toward prow
    const t = (128 - z) / 36;
    zFactor = Math.pow(Math.max(0, t), 0.72);
  }
  // Vertical flare from keel (y=6) to deck beam (y=28)
  const yt = Math.max(0, Math.min(1, (y - 6) / 22));
  const yFactor = 0.22 + 0.78 * Math.pow(yt, 0.55);
  const tumblehome = y > 28 ? Math.max(0.86, 1 - (y - 28) * 0.012) : 1;
  return 21 * zFactor * yFactor * tumblehome;
}

function buildGildedMerchantBrigantineVoxels(g, isHi) {
  const p = spec.palette;
  const teakDark = p.teakDark;
  const teakMain = p.teakMain;
  const teakLight = p.teakLight;
  const deckPlank = p.deckPlank;
  const copper = p.copperHull;
  const copperDark = p.copperDark;
  const navy = p.navyBulwark;
  const gold = p.goldGilt;
  const bronze = p.bronzeDark;
  const iron = p.ironDark;

  const cx = 34;

  // 1. Drydock Timber Keel Cradle Bolsters & Copper-Sheathed Keel (flush on Y=0)
  for (const cz of [32, 68, 102]) {
    fillBox(g, 16, 0, cz - 2, 52, 3, cz + 2, teakDark);
    fillBox(g, 16, 0, cz - 2, 52, 1, cz + 2, iron);
    // Diagonal bilge cradle shores supporting the lower hull
    fillLine(g, 18, 3, cz, 24, 12, cz, 1, teakMain);
    fillLine(g, 50, 3, cz, 44, 12, cz, 1, teakMain);
  }
  // Longitudinal drydock skid rails under keel blocks
  fillBox(g, 20, 0, 26, 23, 2, 108, teakDark);
  fillBox(g, 45, 0, 26, 48, 2, 108, teakDark);
  // Heavy copper-sheathed main keel spine (Y=3..7, Z=16..122)
  fillBox(g, cx - 2, 3, 16, cx + 2, 7, 122, copperDark);
  // Stern rudder blade (Z=11..16, Y=4..26)
  fillBox(g, cx - 1, 4, 11, cx + 1, 26, 15, teakDark);
  fillBox(g, cx - 1, 10, 14, cx + 1, 11, 16, bronze);
  fillBox(g, cx - 1, 20, 14, cx + 1, 21, 16, bronze);

  // 2. Streamlined Teak & Gilded-Bulwark Brigantine Hull Shell (Y=7..35, Z=14..128)
  for (let z = 14; z <= 128; z++) {
    const isQuarter = z <= 45;
    const isForecastle = z >= 108;
    const maxY = isQuarter ? 42 : isForecastle ? 36 : 34;
    for (let y = 7; y <= maxY; y++) {
      const hb = hullHalfBeam(z, y);
      if (hb < 1.2) continue;
      const x0 = clampInt(Math.round(cx - hb), 2, DIM_X - 3);
      const x1 = clampInt(Math.round(cx + hb), 2, DIM_X - 3);
      const isHullBottom = y <= 17;
      const isMainDeck = y === 27 || y === 28;
      const isQuarterDeck = isQuarter && (y === 38 || y === 39);
      const isForeDeck = isForecastle && (y === 32 || y === 33);

      for (let x = x0; x <= x1; x++) {
        const isShell = x <= x0 + 2 || x >= x1 - 2 || z <= 16 || z >= 125;
        if (isMainDeck && !isQuarter && !isForecastle) {
          // Leave central sunken main cargo hold open (X=24..44, Z=62..88)
          if (x >= 24 && x <= 44 && z >= 62 && z <= 88) continue;
          const plankCol = ((x + (z >> 2)) & 3) === 0 ? teakLight : deckPlank;
          g.set(x, y, z, plankCol);
          continue;
        }
        if (isQuarterDeck) {
          g.set(x, y, z, ((x + (z >> 2)) & 3) === 0 ? teakLight : deckPlank);
          continue;
        }
        if (isForeDeck) {
          g.set(x, y, z, ((x + (z >> 2)) & 3) === 0 ? teakLight : deckPlank);
          continue;
        }
        // Solid lower floor under the empty sunken cargo hold (Y=18..19)
        if (y === 18 || y === 19) {
          if (x >= 22 && x <= 46 && z >= 60 && z <= 90) {
            g.set(x, y, z, teakDark);
            continue;
          }
        }
        if (!isShell) continue;

        let col = teakMain;
        if (isHullBottom) {
          col = ((y + (z >> 2)) & 1) === 0 ? copper : copperDark;
        } else if (y === 25 || y === 26 || y === 33 || (isQuarter && y === 41)) {
          col = gold;
        } else if (y >= 29 && y <= 32) {
          col = navy;
        } else if (isQuarter && y >= 34 && y <= 37) {
          col = navy;
        } else {
          col = (y & 1) === 0 ? teakMain : teakDark;
        }
        g.set(x, y, z, col);
      }
    }
  }

  // 3. Central Empty Sunken Main Cargo Hold Coaming & Open Hinged Slatted Hatch (Z=61..89)
  // Raised hardwood coaming lip around empty hold
  fillBox(g, 22, 27, 60, 46, 30, 62, teakDark);
  fillBox(g, 22, 27, 88, 46, 30, 90, teakDark);
  fillBox(g, 22, 27, 62, 24, 30, 88, teakDark);
  fillBox(g, 44, 27, 62, 46, 30, 88, teakDark);
  // Inner cargo hold vertical timber bulkhead lining (empty cavity — ZERO baked crates!)
  fillBox(g, 23, 20, 61, 45, 27, 61, teakMain);
  fillBox(g, 23, 20, 89, 45, 27, 89, teakMain);
  fillBox(g, 23, 20, 62, 23, 27, 88, teakMain);
  fillBox(g, 45, 20, 62, 45, 27, 88, teakMain);
  // Hinged open wooden slatted cargo hatch cover resting angled on starboard side (X=45..50)
  for (let i = 0; i <= 10; i++) {
    const hy = 29 + i;
    const hx = 45 + Math.round(i * 0.45);
    fillBox(g, hx, hy, 63, hx + 1, hy, 87, i % 3 === 0 ? teakLight : teakMain);
  }
  fillBox(g, 45, 29, 66, 46, 31, 68, bronze);
  fillBox(g, 45, 29, 82, 46, 31, 84, bronze);

  // 4. Stern Captain's Cabin Bulkhead, Transom Gallery Windows & Quarterdeck Helm Station
  // Forward bulkhead wall of captain's cabin (Z=44..45, Y=28..38) with recessed cabin door
  fillBox(g, 16, 28, 44, 52, 38, 45, teakDark);
  fillBox(g, 30, 29, 44, 38, 37, 45, teakLight); // cabin door panel
  setVox(g, 37, 33, 46, gold); // brass cabin door handle
  // Twin companionway stairs from main deck (Y=28) up to quarterdeck (Y=39)
  for (let s = 0; s <= 9; s++) {
    fillBox(g, 18, 28 + s, 53 - s, 23, 29 + s, 54 - s, teakLight);
    fillBox(g, 45, 28 + s, 53 - s, 50, 29 + s, 54 - s, teakLight);
  }
  // Stern transom gallery window cutouts (Z=14..16, Y=31..36) for 3 translucent glassPanes
  for (const [wx0, wx1] of [[21, 27], [31, 37], [41, 47]]) {
    clearBox(g, wx0, 31, 14, wx1, 36, 17);
    fillBox(g, wx0 - 1, 30, 14, wx1 + 1, 30, 15, gold);
    fillBox(g, wx0 - 1, 37, 14, wx1 + 1, 37, 15, gold);
    fillBox(g, wx0 - 1, 31, 14, wx0 - 1, 36, 15, gold);
    fillBox(g, wx1 + 1, 31, 14, wx1 + 1, 36, 15, gold);
  }
  // Quarterdeck carved helm wheel & brass binnacle pedestal (X=34, Z=28, Y=39..48)
  fillBox(g, 31, 39, 27, 37, 44, 31, teakDark);
  fillBox(g, 32, 44, 29, 36, 46, 32, bronze); // compass binnacle housing
  // Spoked gilded brass ship's helm wheel (facing stern at Z=26..27)
  for (let a = 0; a < 16; a++) {
    const rad = (a / 16) * Math.PI * 2;
    const wx = Math.round(cx + Math.cos(rad) * 4.2);
    const wy = Math.round(44 + Math.sin(rad) * 4.2);
    setVox(g, wx, wy, 27, gold);
    if (a % 2 === 0) {
      fillLine(g, cx, 44, 27, wx, wy, 27, 0, bronze);
    }
  }
  fillBox(g, cx - 1, 43, 27, cx + 1, 45, 28, gold);
  // Built-in quarterdeck captain bench along stern taffrail (Z=18..22, X=26..42)
  fillBox(g, 26, 39, 18, 42, 41, 21, teakDark);
  fillBox(g, 26, 42, 18, 42, 42, 21, navy);
  // Empty oak chart-table lectern beside helm (X=41..47, Z=29..35, Y=39..44, ZERO baked charts!)
  fillBox(g, 42, 39, 30, 46, 43, 34, teakDark);
  fillBox(g, 41, 44, 29, 47, 44, 35, teakLight);

  // 5. Raking Bowsprit, Gilded Sea-Lion Prow Figurehead & Mooring Bollards (Z=110..148)
  fillLine(g, cx, 33, 114, cx, 50, 148, 1, teakMain);
  // Iron bowsprit collars
  fillBox(g, cx - 2, 37, 122, cx + 2, 39, 124, iron);
  fillBox(g, cx - 2, 43, 134, cx + 2, 45, 136, gold);
  // Sculpted gilded sea-lion figurehead beneath bowsprit (Z=123..133, Y=26..36)
  fillBox(g, cx - 2, 27, 124, cx + 2, 33, 130, gold);
  fillBox(g, cx - 2, 32, 128, cx + 2, 36, 133, gold);
  fillBox(g, cx - 1, 33, 132, cx + 1, 35, 134, bronze);
  // Timber & brass mooring bollards fore and aft
  for (const [bx, by, bz] of [[22, 33, 114], [46, 33, 114], [19, 28, 96], [49, 28, 96]]) {
    fillBox(g, bx, by, bz, bx + 1, by + 3, bz + 1, iron);
    fillBox(g, bx, by + 3, bz, bx + 1, by + 3, bz + 1, gold);
  }

  // 6. Twin Masts (Foremast Z=98, Mainmast Z=54), Crow's Nests & Cross Yards
  // Foremast (Z=98, Y=28..112)
  fillBox(g, cx - 1, 28, 97, cx + 1, 80, 99, teakMain);
  fillBox(g, cx - 1, 81, 97, cx + 1, 111, 99, teakLight);
  fillBox(g, cx - 1, 112, 97, cx + 1, 113, 99, gold);
  // Foremast crow's nest fighting top (Y=74..77)
  fillBox(g, cx - 6, 74, 93, cx + 6, 75, 103, teakDark);
  fillBox(g, cx - 6, 76, 93, cx + 6, 77, 94, gold);
  fillBox(g, cx - 6, 76, 102, cx + 6, 77, 103, gold);
  // Foremast lower & topsail cross-yards
  fillBox(g, 12, 65, 99, 56, 67, 101, teakDark);
  fillBox(g, 16, 93, 99, 52, 95, 100, teakMain);

  // Mainmast (Z=54, Y=28..124)
  fillBox(g, cx - 1, 28, 53, cx + 1, 88, 55, teakMain);
  fillBox(g, cx - 1, 89, 53, cx + 1, 123, 55, teakLight);
  fillBox(g, cx - 1, 124, 53, cx + 1, 126, 55, gold);
  // Mainmast crow's nest (Y=82..85)
  fillBox(g, cx - 6, 82, 49, cx + 6, 83, 59, teakDark);
  fillBox(g, cx - 6, 84, 49, cx + 6, 85, 50, gold);
  fillBox(g, cx - 6, 84, 58, cx + 6, 85, 59, gold);
  // Mainmast lower & topsail cross-yards + aft spanker boom
  fillBox(g, 10, 71, 55, 58, 73, 57, teakDark);
  fillBox(g, 15, 101, 55, 53, 103, 56, teakMain);
  fillBox(g, cx, 47, 22, cx + 1, 48, 53, teakDark);

  // 7. LOD0-only fine maritime craftsmanship details (guarantees clean LOD1 < LOD0 delta)
  if (isHi) {
    // Gilded square gunport frames along both midship hull flanks
    for (let gz = 54; gz <= 96; gz += 14) {
      for (const side of [-1, 1]) {
        const hb = hullHalfBeam(gz, 23);
        const gx = Math.round(cx + side * hb);
        fillBox(g, gx, 21, gz - 2, gx, 24, gz + 2, gold);
        fillBox(g, gx, 22, gz - 1, gx, 23, gz + 1, iron);
      }
    }
    // Standing rigging shroud lines from bulwarks to crow's nests
    for (const side of [-1, 1]) {
      fillLine(g, cx + side * 18, 34, 96, cx + side * 5, 74, 98, 0, iron);
      fillLine(g, cx + side * 19, 34, 52, cx + side * 5, 82, 54, 0, iron);
    }
    // Forestay rope line from foremast top to bowsprit tip
    fillLine(g, cx, 106, 98, cx, 49, 146, 0, bronze);
    // Quarterdeck carved gilded taffrail balusters
    for (let bx = 18; bx <= 50; bx += 4) {
      fillBox(g, bx, 40, 16, bx, 42, 16, gold);
    }
    // Brass cleats along yardarms
    for (const yx of [14, 54]) {
      setVox(g, yx, 66, 102, gold);
      setVox(g, yx, 72, 58, gold);
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const lodLevel = Number(ctx.lod ?? ctx.lodLevel ?? 0) >= 1 ? 1 : 0;
  const isHi = lodLevel === 0;
  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  buildGildedMerchantBrigantineVoxels(g, isHi);
  ctx.inspectGrid?.(g, 'root');

  const glassPanes = [
    {
      position: [toLocalX(24), toLocalY(33.5), toLocalZ(15)],
      rotation: [0, Math.PI, 0],
      size: [Number((6 * VS).toFixed(3)), Number((5 * VS).toFixed(3))],
      tint: spec.palette.glassTint,
    },
    {
      position: [toLocalX(34), toLocalY(33.5), toLocalZ(15)],
      rotation: [0, Math.PI, 0],
      size: [Number((6 * VS).toFixed(3)), Number((5 * VS).toFixed(3))],
      tint: spec.palette.glassTint,
    },
    {
      position: [toLocalX(44), toLocalY(33.5), toLocalZ(15)],
      rotation: [0, Math.PI, 0],
      size: [Number((6 * VS).toFixed(3)), Number((5 * VS).toFixed(3))],
      tint: spec.palette.glassTint,
    },
  ];

  const clothParts = [
    {
      id: 'fore_course_square_sail',
      pin: 'top',
      position: [0, toLocalY(65), toLocalZ(100.5)],
      rotation: [0, 0, 0],
      size: [1.85, 1.32],
      color: spec.palette.sailCream,
      trimColor: spec.palette.goldGilt,
    },
    {
      id: 'main_course_square_sail',
      pin: 'top',
      position: [0, toLocalY(71), toLocalZ(56.5)],
      rotation: [0, 0, 0],
      size: [2.05, 1.48],
      color: spec.palette.sailCream,
      trimColor: spec.palette.navyBulwark,
    },
    {
      id: 'fore_topsail_canvas',
      pin: 'top',
      position: [0, toLocalY(93), toLocalZ(100)],
      rotation: [0, 0, 0],
      size: [1.48, 1.02],
      color: spec.palette.sailCream,
      trimColor: spec.palette.goldGilt,
    },
  ];

  const handle = finish(id, g, ctx, {
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    glassPanes,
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
  handle.glassPanes = glassPanes;
  handle.clothParts = clothParts;
  handle.kineticParts = [];
  handle.kineticMetadata = KINETIC_METADATA;
  return handle;
}
