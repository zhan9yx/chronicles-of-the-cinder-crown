/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/p5p_sunfish_bamboo_trestle.js
 * Phase 5 S2 Pure-Hard-Voxel upgrade module for `pack_c10_coastal_saltmarsh_and_reefs`:
 * `c10_cst_sunfish_bamboo_trestle` (晒鱼竹匾架 / Coastal Village Bamboo Sun-Drying Fish Trestle).
 *
 * Pure deterministic hard-voxel fishing-village prop (hemp-lashed bamboo A-frame, twin broad
 * woven drying trays, butterflied silver-blue & amber dried sea-fish, hanging salted fish row,
 * coarse-salt wooden tub, curious little ginger tabby cat, and harbor storm lantern are all
 * sculpted in pure solid hard micro-voxels):
 * - Grounded hemp-lashed coarse-bamboo A-frame trestle (`groundOffsetY = 0`) with tilted front
 *   and rear cross-bearers supporting two broad circular woven bamboo drying trays arranged with
 *   neat rows of butterflied silver-and-amber cured sea-fish dusted in white salt crystals.
 * - Upper horizontal bamboo hanging pole suspending whole salted fish on hemp cords, with the
 *   central twin-fish string separated as a pivot-centered kinetic sub-mesh
 *   (`hanging_salted_fish_string`, `mode: 'wind'`, `axis: [1, 0, 0]`, `position: {x, y, z}`,
 *   zero double-offset).
 * - Under-trestle iron-hooped wooden tub brimming with mounded coarse sea salt and a wooden
 *   scoop, beside a grounded little ginger tabby cat sitting attentively and gazing up at the
 *   swaying fish.
 * - Braced side timber lantern pole suspending a four-pane warm harbor storm lantern
 *   (`glassPanes: 4`, `emissive_glow` 4x5x4 warm flame core visible 360 degrees at night).
 */

import { VoxelCraftGrid, buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';
import { finish, grid, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'c10_cst_sunfish_bamboo_trestle';

const VS = 0.02; // 50 voxels/m (~1.66m wide x 1.70m tall x 0.72m deep)
const W = 92; // 1.84m
const H = 92; // 1.84m
const D = 56; // 1.12m

// Nominal occupied center: x in [10, 88] -> 49.0; z in [12, 44] -> 28.0
const CX = 49;
const CZ = 28;
const TRAY_Y = 34;

const FISH_NODE = 'hanging_salted_fish_string';
const FISH_PIVOT = Object.freeze([45, 74, 28]);

const r4 = (n) => Number(n.toFixed(4));

const staticPos = (vx, vy, vz) =>
  Object.freeze({
    x: r4((vx - CX) * VS),
    y: r4(vy * VS),
    z: r4((vz - CZ) * VS),
  });

const staticVec3 = (vx, vy, vz) =>
  Object.freeze([
    r4((vx - CX) * VS),
    r4(vy * VS),
    r4((vz - CZ) * VS),
  ]);

const INTERACTION_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'sock_sunfish_tray_work',
    role: 'station',
    label: '翻面摊晒圆竹匾内的剖开海鱼干并从粗盐木盆撒盐腌制',
    approachLocal: Object.freeze({ position: staticPos(44, 0, 52) }),
    contactLocal: Object.freeze({ position: staticPos(44, 34, 40) }),
    exitLocal: Object.freeze({ position: staticPos(44, 0, 56) }),
  }),
  Object.freeze({
    id: 'sock_hanging_fish_control',
    role: 'control',
    label: '检查横竹竿上迎风摇晃的整条咸鱼干串成色',
    approachLocal: Object.freeze({ position: staticPos(45, 0, 50) }),
    contactLocal: Object.freeze({ position: staticPos(45, 62, 34) }),
    exitLocal: Object.freeze({ position: staticPos(45, 0, 54) }),
  }),
  Object.freeze({
    id: 'sock_salt_tub_storage',
    role: 'storage',
    label: '从架底粗盐木盆取用海盐或收取已晒透的鱼干',
    approachLocal: Object.freeze({ position: staticPos(31, 0, 50) }),
    contactLocal: Object.freeze({ position: staticPos(31, 12, 36) }),
    exitLocal: Object.freeze({ position: staticPos(31, 0, 54) }),
  }),
  Object.freeze({
    id: 'sock_trestle_lantern_light',
    role: 'light',
    label: '点亮侧竿渔村暖光防风马灯照亮晒鱼架与脚边小橘猫',
    approachLocal: Object.freeze({ position: staticPos(82, 0, 48) }),
    contactLocal: Object.freeze({ position: staticPos(82, 70, 32) }),
    exitLocal: Object.freeze({ position: staticPos(82, 0, 52) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  familyId: 'coastal_saltmarsh_and_reefs',
  variantId: 'p5p_sunfish_bamboo_trestle',
  functionalSlotType: 'workbench_anvil',
  surfaceTopY: r4(TRAY_Y * VS),
  storageProfile: Object.freeze({
    slots: 6,
    kind: 'coastal_dried_fish_trestle',
  }),
  interactionSockets: INTERACTION_SOCKETS,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    id: FISH_NODE,
    node: FISH_NODE,
    label: '横竹竿正中迎风摇晃的整条咸鱼干串',
    mode: 'wind',
    axis: Object.freeze([1, 0, 0]),
    amplitude: 0.16,
    speed: 1.5,
    phase: 0.15,
    pivot: staticVec3(FISH_PIVOT[0], FISH_PIVOT[1], FISH_PIVOT[2]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'port_fish_drying_station',
      kind: 'station',
      domain: 'drying',
      socket: 'sock_sunfish_tray_work',
      at: staticVec3(44, TRAY_Y, 28),
    }),
    Object.freeze({
      id: 'port_bamboo_tray_surface',
      kind: 'surface',
      socket: 'sock_sunfish_tray_work',
      at: staticVec3(44, TRAY_Y, 28),
      clearanceM: Object.freeze([1.12, 0.42, 0.56]),
      accepts: Object.freeze(['fish', 'dried_fish', 'sea_salt', 'kelp', 'basket']),
    }),
    Object.freeze({
      id: 'port_salt_tub_storage',
      kind: 'storage',
      socket: 'sock_salt_tub_storage',
      slots: 6,
      accepts: Object.freeze(['dried_fish', 'sea_salt', 'bait', 'spice', 'rope']),
      at: staticVec3(31, 10, 30),
    }),
    Object.freeze({
      id: 'port_hanging_fish_control',
      kind: 'control',
      socket: 'sock_hanging_fish_control',
      node: FISH_NODE,
      at: staticVec3(FISH_PIVOT[0], FISH_PIVOT[1], FISH_PIVOT[2]),
    }),
    Object.freeze({
      id: 'port_trestle_lantern_light',
      kind: 'light',
      socket: 'sock_trestle_lantern_light',
      at: staticVec3(84, 72, 28),
    }),
  ]),
});

export const spec = Object.freeze({
  id: entryId,
  name: '晒鱼竹匾架',
  nameEn: 'Coastal Village Bamboo Sun-Drying Fish Trestle',
  category: 'prop',
  familyId: 'coastal_saltmarsh_and_reefs',
  variantId: 'p5p_sunfish_bamboo_trestle',
  functionalSlotType: 'workbench_anvil',
  voxelSize: VS,
  dimensions: Object.freeze([W, H, D]),
  furnishingMeta,
  kineticParts,
  atomicSpec,
});

// Deterministic surface paint palette (evaluated at exact voxel coordinates)
const evalColor = (painter, x, y, z) => (typeof painter === 'function' ? painter(x, y, z) : painter);

const P = Object.freeze({
  bambooGreen: paint('timber', 0x6f7a3a),
  bambooAged: paint('timber', 0x998045),
  bambooLight: paint('timber', 0xb89c58),
  bambooNode: paint('timber', 0x5c4d26),
  trayDark: paint('thatch', 0x876230),
  trayMid: paint('thatch', 0xb58845),
  trayBright: paint('thatch', 0xd6aa60),
  ropeHemp: paint('thatch', 0xa68b58),
  ropeDark: paint('thatch', 0x7a623c),
  fishSkinBlue: paint('glaze', 0x5e7c94),
  fishSkinSilver: paint('glaze', 0xb8c8d4),
  fishFleshAmber: paint('glaze', 0xd48544),
  fishFleshGold: paint('glaze', 0xe6a65c),
  fishSpine: paint('plaster', 0xede5d4),
  saltWhite: paint('plaster', 0xf2f0ea),
  tubWoodDark: paint('timber', 0x543824),
  tubWoodMid: paint('timber', 0x785235),
  ironDark: paint('metal', 0x2c3038),
  brassWeathered: paint('metal', 0x9e7c36),
  brassBright: paint('metal', 0xdeb959),
  catGinger: paint('fur', 0xd97b2e),
  catStripe: paint('fur', 0xa85019),
  catCream: paint('silk', 0xf2e4cc),
  catNose: paint('plaster', 0xd67c78),
  catEye: paint('glaze', 0x1a1e24),
  lampWarm: paint('glaze', 0xffc65c),
  lampCore: paint('glaze', 0xfff3c9),
});

function setV(g, x, y, z, painter, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  const c = evalColor(painter, ix, iy, iz);
  if (mat) {
    g.set(ix, iy, iz, c, mat);
  } else {
    g.set(ix, iy, iz, c);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, painter, mat) {
  const ax = Math.max(0, Math.min(x0, x1));
  const bx = Math.min(g.dimX - 1, Math.max(x0, x1));
  const ay = Math.max(0, Math.min(y0, y1));
  const by = Math.min(g.dimY - 1, Math.max(y0, y1));
  const az = Math.max(0, Math.min(z0, z1));
  const bz = Math.min(g.dimZ - 1, Math.max(z0, z1));
  for (let y = ay; y <= by; y++) {
    for (let z = az; z <= bz; z++) {
      for (let x = ax; x <= bx; x++) {
        setV(g, x, y, z, painter, mat);
      }
    }
  }
}

function fillCylY(g, cx, cz, y0, y1, r, painter, mat) {
  const r2 = r * r;
  for (let y = y0; y <= y1; y++) {
    for (let z = Math.floor(cz - r); z <= Math.ceil(cz + r); z++) {
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const dx = x - cx;
        const dz = z - cz;
        if (dx * dx + dz * dz <= r2) {
          setV(g, x, y, z, painter, mat);
        }
      }
    }
  }
}

function measureOccupied(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y++) {
    for (let z = 0; z < g.dimZ; z++) {
      for (let x = 0; x < g.dimX; x++) {
        if (g.get(x, y, z) !== 0) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
          if (z < minZ) minZ = z;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  const cx = (minX + maxX + 1) * 0.5;
  const cz = (minZ + maxZ + 1) * 0.5;
  return { minX, maxX, minY, maxY, minZ, maxZ, cx, cz };
}

function buildBambooAFrameTrestle(g) {
  // Twin A-frame coarse-bamboo legs at Left (x = 15..17) and Right (x = 71..73)
  for (const ax of [16, 72]) {
    // Grounded base runner skid connecting front & rear feet flush on y = 0..2
    fillBox(g, ax - 1, 0, 13, ax + 1, 2, 43, P.bambooNode, 'timber');
    // Front bamboo leg angling from (ax, 0, 42) to apex (ax, 76, 28)
    // Rear bamboo leg angling from (ax, 0, 14) to apex (ax, 76, 28)
    for (let y = 0; y <= 76; y++) {
      const t = y / 76;
      const zFront = Math.round(42 - t * 14);
      const zRear = Math.round(14 + t * 14);
      const isNode = y % 9 === 0;
      const col = isNode ? P.bambooNode : y % 2 === 0 ? P.bambooAged : P.bambooGreen;
      fillBox(g, ax - 1, y, zFront - 1, ax + 1, y, zFront + 1, col, 'timber');
      fillBox(g, ax - 1, y, zRear - 1, ax + 1, y, zRear + 1, col, 'timber');
    }
    // Horizontal A-frame side tie-bar at y = 26..28 and y = 37..39
    fillBox(g, ax - 1, 26, 18, ax + 1, 28, 38, P.bambooLight, 'timber');
    fillBox(g, ax - 1, 36, 20, ax + 1, 38, 35, P.bambooAged, 'timber');
    // Hemp rope lashings at apex & cross-joints
    fillBox(g, ax - 2, 72, 26, ax + 2, 77, 30, P.ropeHemp, 'fabric');
    fillBox(g, ax - 2, 25, 35, ax + 2, 29, 39, P.ropeHemp, 'fabric');
    fillBox(g, ax - 2, 35, 19, ax + 2, 39, 23, P.ropeHemp, 'fabric');
  }

  // Long horizontal tray-support bamboo rails (sun-facing forward tilt: front y = 28, rear y = 37)
  for (let x = 12; x <= 76; x++) {
    const isNode = x % 10 === 0;
    const col = isNode ? P.bambooNode : P.bambooLight;
    fillBox(g, x, 27, 36, x, 29, 38, col, 'timber'); // front lower rail
    fillBox(g, x, 31, 28, x, 33, 30, col, 'timber'); // mid support rail
    fillBox(g, x, 35, 20, x, 37, 22, col, 'timber'); // rear upper rail
  }

  // Top horizontal bamboo hanging pole (x = 10..78, y = 74..76, z = 27..29)
  for (let x = 10; x <= 78; x++) {
    const col = x % 9 === 0 ? P.bambooNode : P.bambooLight;
    fillBox(g, x, 74, 27, x, 76, 29, col, 'timber');
  }
}

function buildSunDryingBambooTrays(g) {
  // Two broad circular woven bamboo trays resting on the tilted rails (left cx = 30, right cx = 58)
  const trays = [30, 58];
  const r = 13.4;
  for (const tcx of trays) {
    for (let z = 14; z <= 42; z++) {
      // Linear tilt height matching rails (z=20 -> y=38, z=38 -> y=30)
      const baseY = Math.round(37.5 - ((z - 20) / 18) * 7.5);
      for (let x = tcx - 14; x <= tcx + 14; x++) {
        const dx = x - tcx;
        const dz = z - 28;
        const d2 = dx * dx + dz * dz;
        if (d2 <= r * r) {
          const isRim = d2 >= (r - 1.6) * (r - 1.6);
          const weave = (x + z) % 2 === 0 ? P.trayMid : P.trayDark;
          setV(g, x, baseY, z, isRim ? P.trayBright : weave, 'thatch');
          if (isRim) {
            setV(g, x, baseY + 1, z, P.trayDark, 'thatch');
            setV(g, x, baseY + 2, z, P.trayBright, 'thatch');
          }
        }
      }
    }

    // Neat rows of butterflied split dried sea-fish arranged across each circular bamboo tray
    for (const fRowZ of [21, 28, 35]) {
      const fBaseY = Math.round(37.5 - ((fRowZ - 20) / 18) * 7.5) + 1;
      for (const fdx of [-7, 0, 7]) {
        const fx = tcx + fdx;
        if (fx - tcx !== 0 && Math.abs(fRowZ - 28) > 5) continue; // keep well inside circular rim
        // Butterflied open fish body (5w x 5d): silver-blue outer skin, amber cured flesh, pale spine
        fillBox(g, fx - 2, fBaseY, fRowZ - 2, fx + 2, fBaseY, fRowZ + 2, P.fishSkinBlue, 'glaze');
        fillBox(g, fx - 1, fBaseY + 1, fRowZ - 2, fx + 1, fBaseY + 1, fRowZ + 1, P.fishFleshAmber, 'glaze');
        fillBox(g, fx, fBaseY + 1, fRowZ - 2, fx, fBaseY + 1, fRowZ + 1, P.fishSpine, 'plaster'); // white backbone
        setV(g, fx - 1, fBaseY + 1, fRowZ, P.fishFleshGold, 'glaze');
        setV(g, fx + 1, fBaseY + 1, fRowZ, P.fishFleshGold, 'glaze');
        // Fanned fish tail & fine white sea-salt crystals
        setV(g, fx - 1, fBaseY, fRowZ + 3, P.fishSkinSilver, 'glaze');
        setV(g, fx + 1, fBaseY, fRowZ + 3, P.fishSkinSilver, 'glaze');
        setV(g, fx, fBaseY + 1, fRowZ - 1, P.saltWhite, 'plaster');
      }
    }
  }
}

function buildStaticHangingSaltedFish(g) {
  // Four static whole salted sea-fish suspended by hemp cords from the top pole at x = 23, 33, 57, 66
  for (const fx of [23, 33, 57, 66]) {
    // Hemp suspension cord tied around top pole down to fish tail (y = 69..76)
    fillBox(g, fx, 70, 28, fx, 75, 28, P.ropeHemp, 'fabric');
    setV(g, fx, 76, 28, P.ropeDark, 'fabric');
    // Forked fish tail (y = 68..70)
    fillBox(g, fx - 1, 69, 28, fx + 1, 70, 28, P.fishSkinSilver, 'glaze');
    // Hanging whole cured fish body (y = 57..68)
    fillBox(g, fx - 1, 59, 27, fx + 1, 68, 29, P.fishSkinSilver, 'glaze');
    fillBox(g, fx - 1, 60, 27, fx - 1, 67, 27, P.fishSkinBlue, 'glaze'); // dorsal blue-grey back
    fillBox(g, fx + 1, 60, 29, fx + 1, 67, 29, P.fishFleshGold, 'glaze'); // cured amber belly
    // Fish head at bottom (y = 56..58)
    fillBox(g, fx - 1, 57, 28, fx + 1, 58, 28, P.fishSkinBlue, 'glaze');
    setV(g, fx, 56, 28, P.fishSkinSilver, 'glaze');
  }
}

function buildSaltTubAndGingerCat(g) {
  // 1) Iron-hooped wooden coarse-salt tub grounded at y = 0..10 under left-center (cx = 31, cz = 29)
  fillCylY(g, 31, 29, 0, 9, 6.4, P.tubWoodMid, 'timber');
  // Iron barrel hoops at y = 2 & y = 7
  for (const hy of [2, 7]) {
    for (let z = 22; z <= 36; z++) {
      for (let x = 24; x <= 38; x++) {
        const dx = x - 31;
        const dz = z - 29;
        const d2 = dx * dx + dz * dz;
        if (d2 >= 30 && d2 <= 44) {
          setV(g, x, hy, z, P.ironDark, 'metal');
        }
      }
    }
  }
  // Mounded snowy-white coarse sea salt brimming inside tub (y = 8..11)
  fillCylY(g, 31, 29, 8, 9, 5.2, P.saltWhite, 'plaster');
  fillCylY(g, 31, 29, 10, 10, 3.8, P.saltWhite, 'plaster');
  fillCylY(g, 31, 29, 11, 11, 2.0, P.saltWhite, 'plaster');
  // Wooden salt scoop handle protruding from salt mound
  for (let i = 0; i <= 4; i++) {
    fillBox(g, 31 + i, 10 + i, 29, 32 + i, 10 + i, 30, P.tubWoodDark, 'timber');
  }

  // 2) Curious Little Ginger Tabby Cat (垂涎仰望的小橘猫) grounded solidly at y = 0..15, x = 49..58, z = 34..42
  // Grounded front paws & tucked haunches (y = 0..2)
  fillBox(g, 51, 0, 39, 52, 2, 41, P.catCream, 'fur'); // left front white paw
  fillBox(g, 54, 0, 39, 55, 2, 41, P.catCream, 'fur'); // right front white paw
  fillBox(g, 50, 0, 34, 56, 4, 39, P.catGinger, 'fur'); // sitting haunches
  // Plump seated ginger tabby torso with darker stripes & cream chest bib (y = 3..9)
  fillBox(g, 51, 3, 35, 55, 9, 40, P.catGinger, 'fur');
  fillBox(g, 52, 3, 40, 54, 8, 40, P.catCream, 'fur'); // white bib
  fillBox(g, 51, 5, 35, 55, 5, 36, P.catStripe, 'fur'); // tabby stripe
  fillBox(g, 51, 7, 35, 55, 7, 36, P.catStripe, 'fur');
  // Curled ginger tail sweeping along right side on the ground (y = 0..3)
  fillBox(g, 56, 0, 35, 58, 2, 39, P.catGinger, 'fur');
  fillBox(g, 57, 1, 39, 58, 2, 40, P.catCream, 'fur'); // white tail tip
  // Upturned ginger head gazing eagerly upward at the hanging salted fish (y = 10..14)
  fillBox(g, 51, 10, 36, 55, 13, 40, P.catGinger, 'fur');
  fillBox(g, 52, 10, 40, 54, 11, 41, P.catCream, 'fur'); // muzzle
  setV(g, 53, 12, 41, P.catNose, 'plaster');
  setV(g, 52, 13, 40, P.catEye, 'glaze');
  setV(g, 54, 13, 40, P.catEye, 'glaze');
  // Pointed ginger cat ears (y = 14..15)
  fillBox(g, 51, 14, 37, 52, 15, 38, P.catStripe, 'fur');
  fillBox(g, 54, 14, 37, 55, 15, 38, P.catStripe, 'fur');
}

function buildSideLanternPoleAndLamp(g) {
  // Grounded side bamboo/timber lantern pole at x = 80..82, y = 0..84, z = 27..29
  fillBox(g, 79, 0, 26, 83, 3, 30, P.bambooNode, 'timber'); // base foot block
  for (let y = 0; y <= 84; y++) {
    const col = y % 9 === 0 ? P.bambooNode : P.bambooAged;
    fillBox(g, 80, y, 27, 82, y, 29, col, 'timber');
  }
  // Bracing bamboo tie connecting lantern pole to right A-frame at y = 26..28 & y = 74..76
  fillBox(g, 73, 27, 27, 80, 29, 29, P.bambooLight, 'timber');
  fillBox(g, 73, 74, 27, 80, 76, 29, P.bambooLight, 'timber');
  fillBox(g, 79, 73, 26, 83, 77, 30, P.ropeHemp, 'fabric');
  // Top horizontal lantern hanger arm extending to x = 86 (y = 81..83)
  fillBox(g, 79, 81, 27, 86, 83, 29, P.bambooNode, 'timber');

  // Warm Windproof Harbor Storm Lantern hanging at x = 84, y = 65..81, z = 28
  const lx = 84;
  const lz = 28;
  fillBox(g, lx, 78, lz, lx, 81, lz, P.brassBright, 'metal');
  fillBox(g, lx - 3, 75, lz - 3, lx + 3, 76, lz + 3, P.ironDark, 'metal');
  fillBox(g, lx - 2, 77, lz - 2, lx + 2, 77, lz + 2, P.brassBright, 'metal');
  for (const dx of [-3, 3]) {
    for (const dz of [-3, 3]) {
      fillBox(g, lx + dx, 68, lz + dz, lx + dx, 74, lz + dz, P.brassWeathered, 'metal');
    }
  }
  // Warm golden-amber storm lantern flame core (4x5x4 >= 2x2x2, visible front/back/sides)
  fillBox(g, lx - 2, 69, lz - 2, lx + 2, 73, lz + 2, P.lampWarm, 'emissive_glow');
  fillBox(g, lx - 1, 70, lz - 1, lx + 1, 72, lz + 1, P.lampCore, 'emissive_glow');
  fillBox(g, lx - 3, 67, lz - 3, lx + 3, 68, lz + 3, P.brassWeathered, 'metal');
  fillBox(g, lx - 2, 65, lz - 2, lx + 2, 66, lz + 2, P.ironDark, 'metal');
}

function buildKineticSubNode(name, subGrid, pivotObj, lodLevel, opts = {}) {
  const { alignY = 'center', alignX = 'center', alignZ = 'center' } = opts;
  const subHandle = buildCraftAssetHandle(`${entryId}__${name}`, subGrid, {
    voxelSizeMeters: VS,
    lodLevel,
    autoCenter: false,
    groundOffsetY: 0,
    roughness: 0.56,
    metalness: 0.16,
  });
  const buffers = subHandle.object3D?.buffers ?? [];
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      if (pos[i] < minX) minX = pos[i];
      if (pos[i] > maxX) maxX = pos[i];
      if (pos[i + 1] < minY) minY = pos[i + 1];
      if (pos[i + 1] > maxY) maxY = pos[i + 1];
      if (pos[i + 2] < minZ) minZ = pos[i + 2];
      if (pos[i + 2] > maxZ) maxZ = pos[i + 2];
    }
  }
  const ox = Number.isFinite(minX) ? (alignX === 'right' ? maxX : alignX === 'left' ? minX : (minX + maxX) * 0.5) : 0;
  const oy = Number.isFinite(minY) ? (alignY === 'top' ? maxY : alignY === 'center' ? (minY + maxY) * 0.5 : minY) : 0;
  const oz = Number.isFinite(minZ) ? (alignZ === 'front' ? maxZ : alignZ === 'back' ? minZ : (minZ + maxZ) * 0.5) : 0;
  for (const buf of buffers) {
    const pos = buf.positions;
    if (!pos) continue;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i] = r4(pos[i] - ox);
      pos[i + 1] = r4(pos[i + 1] - oy);
      pos[i + 2] = r4(pos[i + 2] - oz);
    }
    if (!buf.materialKey) buf.materialKey = 'standard';
    buf.name = buf.materialKey;
  }
  return {
    name,
    isBone: true,
    position: { x: pivotObj.x, y: pivotObj.y, z: pivotObj.z },
    pivot: [pivotObj.x, pivotObj.y, pivotObj.z],
    rotation: [0, 0, 0],
    scale: [1, 1, 1],
    buffers,
    children: [],
  };
}

function buildHangingFishStringGrid() {
  // Twin hanging whole salted sea-fish on a braided hemp yoke swaying from the top bamboo pole
  const sg = new VoxelCraftGrid(12, 22, 6, { voxelSizeMeters: VS });
  // Top hemp loop & wooden spreader bar
  fillBox(sg, 5, 18, 2, 6, 21, 3, P.ropeHemp, 'fabric');
  fillBox(sg, 2, 17, 2, 9, 17, 3, P.bambooAged, 'timber');
  // Two hanging salted sea-fish (left x=3, right x=8)
  for (const fx of [3, 8]) {
    fillBox(sg, fx, 14, 2, fx, 16, 3, P.ropeHemp, 'fabric');
    // Forked tail
    fillBox(sg, fx - 1, 13, 2, fx + 1, 14, 3, P.fishSkinSilver, 'glaze');
    // Plump salted fish body
    fillBox(sg, fx - 1, 3, 2, fx + 1, 12, 4, P.fishSkinSilver, 'glaze');
    fillBox(sg, fx - 1, 4, 2, fx - 1, 11, 2, P.fishSkinBlue, 'glaze');
    fillBox(sg, fx + 1, 4, 4, fx + 1, 11, 4, P.fishFleshAmber, 'glaze');
    // Fish head at bottom
    fillBox(sg, fx - 1, 1, 2, fx + 1, 2, 3, P.fishSkinBlue, 'glaze');
    setV(sg, fx, 0, 2, P.fishSkinSilver, 'glaze');
  }
  return sg;
}

export function build(id = entryId, ctx = {}) {
  const realCtx = typeof id === 'object' && id !== null ? id : ctx;
  const realId = typeof id === 'string' ? id : entryId;
  const lodLevel = realCtx?.lodLevel ?? realCtx?.lod ?? 0;

  const g = grid(W, H, D, VS);
  buildBambooAFrameTrestle(g);
  buildSunDryingBambooTrays(g);
  buildStaticHangingSaltedFish(g);
  buildSaltTubAndGingerCat(g);
  buildSideLanternPoleAndLamp(g);

  const occ = measureOccupied(g);
  const toX = (vx) => r4((vx - occ.cx) * VS);
  const toY = (vy) => r4((vy - occ.minY) * VS);
  const toZ = (vz) => r4((vz - occ.cz) * VS);

  // 4 translucent storm-glass panes enclosing all 4 faces of the side harbor storm lantern
  const lanternY = toY(71);
  const paneW = r4(5.4 * VS);
  const paneH = r4(6.4 * VS);
  const glassPanes = Object.freeze([
    Object.freeze({
      id: 'trestle_lantern_glass_front',
      position: Object.freeze([toX(84), lanternY, toZ(31.1)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, 0, 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'trestle_lantern_glass_back',
      position: Object.freeze([toX(84), lanternY, toZ(24.9)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(Math.PI), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'trestle_lantern_glass_left',
      position: Object.freeze([toX(80.9), lanternY, toZ(28)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(-Math.PI * 0.5), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
    Object.freeze({
      id: 'trestle_lantern_glass_right',
      position: Object.freeze([toX(87.1), lanternY, toZ(28)]),
      size: Object.freeze([paneW, paneH]),
      rotation: Object.freeze([0, r4(Math.PI * 0.5), 0]),
      tint: 0xfff0cc,
      opacity: 0.34,
    }),
  ]);

  const fishPivotObj = {
    x: toX(FISH_PIVOT[0]),
    y: toY(FISH_PIVOT[1]),
    z: toZ(FISH_PIVOT[2]),
  };

  const resolvedKineticParts = Object.freeze([
    Object.freeze({
      ...kineticParts[0],
      pivot: Object.freeze([fishPivotObj.x, fishPivotObj.y, fishPivotObj.z]),
    }),
  ]);

  realCtx?.inspectGrid?.(g, 'root');
  const handle = finish(realId, g, { ...realCtx, lodLevel }, {
    roughness: 0.76,
    metalness: 0.14,
    groundOffsetY: 0,
    spec,
    furnishingMeta,
    atomicSpec,
    glassPanes,
    kineticParts: resolvedKineticParts,
  });

  const fishNode = buildKineticSubNode(FISH_NODE, buildHangingFishStringGrid(), fishPivotObj, lodLevel, {
    alignX: 'center',
    alignY: 'top',
    alignZ: 'center',
  });

  handle.object3D.children = [
    ...(handle.object3D.children ?? []),
    fishNode,
  ];
  const prevGetByName = handle.object3D.getObjectByName?.bind(handle.object3D);
  handle.object3D.getObjectByName = (targetName) => {
    if (targetName === FISH_NODE) return fishNode;
    return prevGetByName ? prevGetByName(targetName) : null;
  };

  return handle;
}

export default Object.freeze({
  entryId,
  spec,
  furnishingMeta,
  kineticParts,
  atomicSpec,
  build,
});
