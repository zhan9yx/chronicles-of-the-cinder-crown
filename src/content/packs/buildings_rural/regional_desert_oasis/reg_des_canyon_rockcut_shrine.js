/**
 * @file src/content/packs/buildings_rural/regional_desert_oasis/reg_des_canyon_rockcut_shrine.js
 * Desert & Canyon Regional Landmark 3/3: `reg_des_canyon_rockcut_shrine`
 * (Canyon Rock-Cut Sanctuary Shrine / 峡谷凿岩太阳神龛)
 *
 * Monumental red-sandstone mesa alcove shrine (~6.8m x 5.2m x 6.2m tall) inspired by
 * rock-cut canyon sanctuaries, sculpted at 0.0625m micro-voxel resolution:
 * - Stratified horizontal red-sandstone cliff-back masonry mass (terracotta, burnt sienna,
 *   rose sandstone, ochre & dark iron-oxide strata bands) sculpted organically on ALL sides,
 *   including rear canyon ledges and an inscribed rock niche (zero blank back slab).
 * - Broad stepped canyon terrace with sweeping triple processional stairs rising to the podium.
 * - Twin hero fluted columns crowned with flaring upturned lotus-bud capitals inlaid with
 *   burnished brass necking rings and turquoise ceramic jewels, framed by engaged outer piers.
 * - Multi-stepped architrave, crisp dentil frieze with brass rosette medallions, deep cornice,
 *   carved triangular pediment with radiating sun-chevron relief, and brass solar-disc apex finial.
 * - Deeply recessed coffered sanctuary alcove featuring a monumental carved concentric sun-disc
 *   relief (12 alternating rays, turquoise lapis surround, warm glowing ember sunstone heart)
 *   above a stepped high altar plinth.
 * - Suspended hammered-brass incense censer on a 6-connected wrought-iron chain glowing through
 *   pierced ventilation slits with warm amber ember coals.
 * - Twin front stepped offering stone plinths with brass ember bowls flanked by tall timber
 *   standards suspending woven saffron, crimson, indigo & gold embroidered prayer banners.
 *
 * Zero `three` imports, zero `matte_voxel`, zero static baked fluid voxels.
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand, lathe } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'reg_des_canyon_rockcut_shrine';

const VS = 0.0625;
const DIM_X = 124;
const DIM_Y = 116;
const DIM_Z = 100;
const CX = 62;

const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'plaster',
  'timber',
  'tile',
  'glaze',
  'brass',
  'iron',
  'fabric',
  'silk',
  'emissive_rune',
  'sand',
]);

export const facadePlan = Object.freeze({
  a: 10,
  b: 114,
  c: 9,
  d: 88,
  grade: 14,
  plate: 68,
  apexY: 98,
});

export const spec = Object.freeze({
  id: entryId,
  name: '峡谷凿岩太阳神龛',
  nameEn: 'Canyon Rock-Cut Sanctuary Shrine',
  lore: '直接开凿于赤砂岩台地断崖中的纪念性太阳神龛，双立凹槽莲花柱头壁柱承托齿饰额枋与三角山花，幽深藻井神龛内雕凿嵌金太阳圆盘与祭坛，门前悬挂镂空黄铜香炉，两侧献祭石台迎风垂落织纹祈祷幡。',
  category: 'building',
  baseClass: 'ArchitecturalBuildingBase',
  polityId: 'neutral_astral_monastic_order',
  stories: 1,
  footprintW: 6.8,
  footprintD: 5.2,
  wallHeightM: 4.25,
  totalHeightM: 6.1875,
  roofStyle: 'rockcut_mesa_pediment_sanctuary',
  massingTopology: 'cliff_backed_alcove_temple_stepped_terrace',
  signatureFeature: 'fluted_lotus_pilasters_sundisc_niche_and_brass_censer',
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['amber_canyon_badlands', 'red_mesa', 'arid_desert']),
  tags: Object.freeze([
    'regional',
    'desert',
    'canyon',
    'red_mesa',
    'rockcut',
    'shrine',
    'sanctuary',
    'landmark',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_shrine_altar_offer',
    kind: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: 0.45 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: -0.35 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: 0.65 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_shrine_processional_steps',
    kind: 'door',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.95 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.875, z: 1.45 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.05 }), yaw: Math.PI }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'shrine_altar_offer', kind: 'station', socket: 'sock_shrine_altar_offer', at: Object.freeze([0, 0.875, -0.35]), domain: 'ritual_offering' }),
    Object.freeze({ id: 'shrine_processional_steps', kind: 'door', socket: 'sock_shrine_processional_steps', at: Object.freeze([0, 0.875, 1.45]) }),
  ]),
});

export const interiorMeta = Object.freeze({
  plan: facadePlan,
  storyHeightsMeters: Object.freeze([3.25]),
  floors: Object.freeze([0.875]),
  rooms: Object.freeze([
    Object.freeze({
      id: 'sun_disc_sanctuary_alcove',
      name: '日轮浮雕神龛内室',
      floor: 1,
      floorYMeters: 0.875,
      walkable: true,
    }),
  ]),
  doors: Object.freeze([
    Object.freeze({
      id: 'open_sanctuary_colonnade',
      face: 'front',
      floor: 1,
      clearWidthMeters: 2.375,
      clearHeightMeters: 3.0,
    }),
  ]),
});

export const frontageSpec = Object.freeze({
  frontageWidthM: 6.8,
  depthM: 5.2,
  storeyHeightsM: Object.freeze([3.25]),
  streetNormal: Object.freeze([0, 0, 1]),
  joinEdges: Object.freeze(['freestanding']),
  entranceSockets: Object.freeze(['sock_shrine_processional_steps']),
  awningClearanceM: 3.0,
});

function hash2(a, b, seed = 67) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mesaStrataColor(x, y, z) {
  // Authentic horizontal red-mesa canyon sandstone geological banding (Petra / Zion vibe)
  const wave = Math.sin(x * 0.065 + z * 0.04) * 2.1 + Math.cos(z * 0.09) * 1.1;
  const sy = Math.floor(y + wave);
  const band = ((sy % 24) + 24) % 24;
  const fine = ((sy % 6) + 6) % 6;
  const shade = fine === 0 ? -12 : (fine === 3 ? 8 : 0);
  let base;
  if (band < 4) base = 0x7c3422;       // deep iron-oxide rust seam
  else if (band < 9) base = 0xb85535;  // rich terracotta red sandstone
  else if (band < 13) base = 0xd27a4d; // warm salmon rose sandstone
  else if (band < 17) base = 0xd8965a; // golden desert ochre vein
  else if (band < 21) base = 0xa2462b; // burnt sienna mesa band
  else base = 0xbc6743;                // dusty copper sandstone
  const r = Math.max(0, Math.min(255, ((base >> 16) & 255) + shade));
  const g = Math.max(0, Math.min(255, ((base >> 8) & 255) + shade));
  const b = Math.max(0, Math.min(255, (base & 255) + shade));
  return (r << 16) | (g << 8) | b;
}

function sculptFlutedLotusColumn(g, colX, colZ, yFloor, yCapTop, carvedPaint) {
  // Attic stepped plinth base (yFloor..yFloor+6)
  g.box(colX - 6, yFloor, colZ - 5, colX + 6, yFloor + 2, colZ + 5, 0xa85134, 'stone');
  g.box(colX - 5, yFloor + 3, colZ - 4, colX + 5, yFloor + 4, colZ + 4, 0xd48e66, 'ashlar');
  g.ellipsoid(colX, yFloor + 5.5, colZ, 4.9, 1.4, 4.5, 0xdfb088, 'ashlar');
  // Brass base torus ring
  g.ellipsoid(colX, yFloor + 7, colZ, 4.3, 0.7, 4.0, 0xc99632, 'brass');

  // Fluted pilaster/column shaft (y = yFloor+8 .. yCapTop-10)
  const yShaftTop = yCapTop - 10;
  for (let y = yFloor + 8; y <= yShaftTop; y += 1) {
    const t = (y - (yFloor + 8)) / Math.max(1, yShaftTop - (yFloor + 8));
    const r = 4.1 - t * 0.45; // subtle classical entasis taper
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        const d = Math.hypot(dx / r, dz / (r * 0.92));
        if (d > 1.0) continue;
        // Alternating carved vertical flute channels around outer perimeter
        const ang = Math.atan2(dz, dx);
        const flute = d > 0.72 && Math.cos(ang * 8) < -0.25;
        if (flute && dz >= -1) continue; // crisp vertical flutes catching sunlight & AO
        g.set(colX + dx, y, colZ + dz, carvedPaint(colX + dx, y, colZ + dz), 'ashlar');
      }
    }
  }

  // Flaring carved lotus-bud capital with brass collar & turquoise jewel inlays (yShaftTop+1..yCapTop)
  g.ellipsoid(colX, yShaftTop + 1, colZ, 4.4, 0.8, 4.1, 0xd4a136, 'brass');
  for (let dy = 2; dy <= 8; dy += 1) {
    const t = (dy - 2) / 6;
    const rx = 3.8 + t * 2.5;
    const rz = 3.5 + t * 2.1;
    for (let dz = -6; dz <= 6; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const petalWave = 0.88 + 0.16 * Math.abs(Math.cos(ang * 4));
        const d = Math.hypot(dx / (rx * petalWave), dz / (rz * petalWave));
        if (d > 1.0) continue;
        const isTip = dy === 7 && d > 0.78 && Math.abs(Math.cos(ang * 4)) > 0.75;
        const isJewel = dy === 5 && d > 0.80 && Math.abs(Math.sin(ang * 4)) > 0.85;
        const col = isJewel ? 0x1ea1a6 : (isTip ? 0xe0b248 : 0xe3b68e);
        const mat = isJewel ? 'glaze' : (isTip ? 'brass' : 'ashlar');
        g.set(colX + dx, yShaftTop + dy, colZ + dz, col, mat);
      }
    }
  }
  // Square abacus pad seating the entablature cleanly
  g.box(colX - 6, yCapTop - 1, colZ - 5, colX + 6, yCapTop, colZ + 5, 0xc87f57, 'ashlar');
}

function sculptWovenPrayerBanner(g, poleX, poleZ, yBase, yTop, facingOutX = 1) {
  // Grounded stepped stone socket
  g.box(poleX - 3, yBase, poleZ - 3, poleX + 3, yBase + 4, poleZ + 3, 0x9c492f, 'stone');
  g.box(poleX - 2, yBase + 5, poleZ - 2, poleX + 2, yBase + 7, poleZ + 2, 0xcfa06e, 'ashlar');
  // Tall carved acacia timber standard anchored into socket
  g.box(poleX, yBase + 5, poleZ, poleX, yTop, poleZ, 0x5d3b21, 'timber');
  // Brass bands & solar-ring apex finial
  g.set(poleX, yTop + 1, poleZ, 0xdca434, 'brass');
  g.ellipsoid(poleX, yTop + 3, poleZ, 2.0, 2.0, 0.7, 0xe8b540, 'brass');
  g.clear(poleX, yTop + 3, poleZ);

  // Horizontal banner crossbar hanging outward toward the stair sides (away from cliff!)
  const barY = yTop - 6;
  const x0 = Math.min(poleX, poleX + facingOutX * 8);
  const x1 = Math.max(poleX, poleX + facingOutX * 8);
  // Wait — orient banner parallel to front facade (facing +Z) by spanning X away from entrance!
  g.box(x0 - (facingOutX < 0 ? 1 : 0), barY, poleZ, x1 + (facingOutX > 0 ? 1 : 0), barY + 1, poleZ, 0x5d3b21, 'timber');
  g.set(poleX + facingOutX * 9, barY, poleZ, 0xdca434, 'brass');

  // Crisp woven canyon prayer banner with geometric bands & swallowtail fringe!
  const bX0 = poleX + facingOutX * 1;
  const bX1 = poleX + facingOutX * 8;
  const minBX = Math.min(bX0, bX1);
  const maxBX = Math.max(bX0, bX1);
  const bannerBot = barY - 40;
  let prevBillow = 0;
  for (let y = barY - 1; y >= bannerBot; y -= 1) {
    const dy = barY - y;
    const billow = Math.round(Math.sin(dy * 0.16) * 1.1);
    for (let x = minBX; x <= maxBX; x += 1) {
      const lx = x - minBX; // 0..7
      // Swallowtail notch at bottom
      if (dy > 34 && lx >= 2 && lx <= 5 && (dy - 34) > Math.abs(lx - 3.5) * 1.7) continue;
      const isEdge = lx === 0 || lx === 7 || dy === 1;
      const isChevron = dy >= 13 && dy <= 21 && Math.abs(Math.abs(lx - 3.5) - ((dy - 13) % 5)) < 1.1;
      const isGoldBand = dy === 6 || dy === 28 || dy === 33;
      const isTurquoise = dy >= 7 && dy <= 10;
      let col = 0x9b2f2c; // crimson canyon wool
      let mat = 'fabric';
      if (isEdge) { col = 0xdba334; mat = 'silk'; }
      else if (isGoldBand) { col = 0xe8b542; mat = 'silk'; }
      else if (isTurquoise) { col = 0x1ea1a6; mat = 'silk'; }
      else if (isChevron) { col = 0xede0c2; mat = 'fabric'; }
      else if (dy >= 22 && dy <= 27) { col = 0x1f3a70; mat = 'fabric'; } // indigo band
      else if (dy >= 2 && dy <= 5) { col = 0xd48519; mat = 'fabric'; }   // saffron header
      // Keep strict 6-connectivity along Y when breeze billow shifts Z
      g.set(x, y, poleZ + billow, col, mat);
      if (billow !== prevBillow) {
        g.set(x, y, poleZ + prevBillow, col, mat);
      }
    }
    prevBillow = billow;
  }
}

function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: MATERIAL_KEYS,
  });

  const carvedRose = paint('ashlar', 0xd68e66, { plane: 'xy', courseH: 6, blockW: 10, mortar: true, variance: 0.035 });
  const carvedSide = paint('ashlar', 0xc97f56, { plane: 'zy', courseH: 6, blockW: 10, mortar: true, variance: 0.035 });
  const terracePave = paint('ashlar', 0xb66242, { plane: 'xz', blockW: 10, blockD: 10, mortar: true, variance: 0.04 });
  const darkPlinth = paint('ashlar', 0x863b27, { plane: 'xy', courseH: 5, blockW: 12, mortar: true, variance: 0.04 });

  // 1. Broad Stepped Canyon Terrace & Sweeping Triple Processional Stair (y = 0..14)
  g.box(9, 0, 9, 115, 5, 81, darkPlinth, 'stone');
  g.box(10, 6, 10, 114, 9, 79, mesaStrataColor, 'stone');
  g.box(12, 10, 10, 112, 14, 72, (x, y, z) => (y === 14 ? terracePave(x, y, z) : mesaStrataColor(x, y, z)), 'ashlar');
  // Front sweeping monumental staircase rising from y = 0 (z = 88) to podium y = 14 (z = 72)
  for (let step = 0; step < 7; step += 1) {
    const yTop = 2 + step * 2;
    const zFront = 88 - step * 2;
    const halfW = 24 - Math.floor(step * 0.4);
    g.box(CX - halfW, 0, zFront - 2, CX + halfW, yTop, zFront, (x, y, z) => (y === yTop ? 0xde9e73 : 0xa34d33), 'ashlar');
  }
  // Stair cheek walls flanking processional stair
  for (const s of [-1, 1]) {
    g.box(CX + s * 25, 0, 72, CX + s * 30, 15, 87, darkPlinth, 'stone');
    g.box(CX + s * 24, 15, 71, CX + s * 31, 16, 86, 0xde9b71, 'ashlar');
  }

  // 2. Stratified Red-Sandstone Mesa Cliff-Back Masonry Mass (sculpted naturally on ALL sides!)
  for (let y = 10; y <= 96; y += 1) {
    const topFrac = y / 96;
    for (let z = 8; z <= 58; z += 1) {
      for (let x = 8; x <= 116; x += 1) {
        const dxNorm = (x - CX) / 53;
        // Organic stepped canyon mesa envelope (wider near base, stepped ledges rising behind facade)
        const ledgeStep = Math.floor(y / 14) * 0.04;
        const cliffProfile = 1.0 - ledgeStep + Math.sin(z * 0.14 + Math.floor(y / 10)) * 0.05;
        if (Math.abs(dxNorm) > cliffProfile) continue;
        // Back wall (-Z) sculpted with terraced canyon rock ledges & vertical erosion fissures (zero flat slab!)
        const rearCurveZ = 10 + Math.floor(topFrac * 7) + Math.round(Math.sin(x * 0.11 + Math.floor(y / 12) * 0.9) * 2.2);
        if (z < rearCurveZ) continue;
        // Vertical canyon rock fissures carved lightly along rear & flanks
        const fissure = Math.abs(Math.sin(x * 0.24 + y * 0.03)) < 0.08 && z < rearCurveZ + 2;
        if (fissure) continue;
        // Front cliff face steps back smoothly above pediment and flanks outer temple piers
        let maxZ = 53;
        if (Math.abs(x - CX) < 42 && y > 90) {
          maxZ = 42 - Math.floor((y - 90) * 1.4);
        } else if (Math.abs(x - CX) >= 44) {
          maxZ = 60 - Math.floor(topFrac * 14) + Math.round(Math.cos(y * 0.18) * 1.5);
        }
        if (z > maxZ) continue;
        // Organic uneven mesa crown skyline
        const crownH = 92 + Math.round(Math.sin(x * 0.13) * 3.5 + Math.cos(x * 0.29) * 2);
        if (y > crownH && z < 44) continue;
        if (y > crownH - 4 && Math.abs(x - CX) > 42) continue;

        g.set(x, y, z, mesaStrataColor(x, y, z), 'stone');
      }
    }
  }
  // Carved rear inscription niche framed symmetrically on back cliff face
  g.clearBox(CX - 11, 28, 10, CX + 11, 52, 16);
  g.box(CX - 13, 25, 11, CX + 13, 27, 17, 0xd48e65, 'ashlar');
  g.box(CX - 13, 53, 11, CX + 13, 55, 17, 0xd48e65, 'ashlar');
  g.box(CX - 13, 25, 11, CX - 11, 55, 17, 0xd48e65, 'ashlar');
  g.box(CX + 11, 25, 11, CX + 13, 55, 17, 0xd48e65, 'ashlar');
  g.box(CX - 10, 28, 16, CX + 10, 52, 17, 0x1e4a7d, 'glaze');
  for (let y = 32; y <= 48; y += 4) {
    g.box(CX - 7, y, 16, CX + 7, y, 16, 0xdca438, 'brass');
  }

  // 3. Carved Front Sanctuary Temple Envelope & Outer Engaged Piers
  // Recess rock facade behind colonnade plane
  g.clearBox(20, 15, 42, 104, 67, 62);
  // Side sanctuary walls enclosing alcove cleanly
  g.box(20, 15, 28, 39, 67, 56, carvedSide, 'ashlar');
  g.box(85, 15, 28, 104, 67, 56, carvedSide, 'ashlar');
  // Recessed decorative arched blind niches on flanking walls
  for (const nx of [27, 97]) {
    g.clearBox(nx - 4, 24, 53, nx + 4, 48, 57);
    g.box(nx - 5, 22, 53, nx + 5, 23, 58, 0xe0b088, 'ashlar');
    g.box(nx - 3, 24, 52, nx + 3, 45, 53, 0x1ea1a6, 'glaze');
    g.set(nx, 35, 53, 0xe6b540, 'brass');
  }

  // Outer engaged pilaster piers at x = 21 & x = 103
  for (const px of [21, 103]) {
    g.box(px - 4, 15, 54, px + 4, 67, 60, carvedRose, 'ashlar');
    g.box(px - 5, 15, 54, px + 5, 19, 61, 0xa85134, 'stone');
    g.box(px - 5, 63, 54, px + 5, 67, 62, 0xe3b58c, 'ashlar');
    g.box(px - 5, 62, 62, px + 5, 62, 62, 0xd4a036, 'brass');
  }

  // 4. Twin Hero Fluted Lotus-Capital Columns framing the alcove entrance!
  sculptFlutedLotusColumn(g, 38, 57, 15, 67, carvedRose);
  sculptFlutedLotusColumn(g, 86, 57, 15, 67, carvedRose);

  // 5. Deeply Recessed Coffered Sanctuary Alcove & Monumental Sun-Disc Relief
  g.clearBox(40, 15, 27, 84, 66, 54);
  // Coffered carved ceiling grid inside sanctuary soffit
  g.box(38, 64, 26, 86, 67, 56, carvedRose, 'ashlar');
  for (let cx = 44; cx <= 72; cx += 14) {
    for (let cz = 32; cz <= 46; cz += 12) {
      g.clearBox(cx, 64, cz, cx + 10, 65, cz + 8);
      g.set(cx + 5, 66, cz + 4, 0xdca438, 'brass');
    }
  }
  // Alcove paved floor with turquoise sun-axis runner
  for (let z = 27; z <= 60; z += 1) {
    for (let x = 40; x <= 84; x += 1) {
      const isRunner = Math.abs(x - CX) <= 5;
      g.set(x, 14, z, isRunner ? (Math.abs(x - CX) === 5 ? 0xdca438 : 0x1e8f9c) : terracePave(x, 14, z), isRunner ? 'glaze' : 'ashlar');
    }
  }
  // Grand Sun-Disc Relief on Back Wall (z = 26..30, center = CX, cy = 44)
  g.box(41, 15, 24, 83, 64, 27, carvedRose, 'ashlar');
  const sy = 45;
  for (let dy = -16; dy <= 16; dy += 1) {
    for (let dx = -16; dx <= 16; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 15.6 && r >= 12.2) {
        g.set(CX + dx, sy + dy, 28, ((dx + dy) & 1) ? 0x1e9ea6 : 0x1d4d82, 'glaze');
      } else if (r < 12.2 && r >= 9.0) {
        g.set(CX + dx, sy + dy, 28, 0xe3b48c, 'ashlar');
      } else if (r < 9.0 && r >= 5.2) {
        g.set(CX + dx, sy + dy, 29, 0xdca434, 'brass');
      } else if (r < 5.2) {
        g.set(CX + dx, sy + dy, 29, r < 3.4 ? 0xffc656 : 0xf08c28, 'emissive_rune');
      }
    }
  }
  // 12 crisp radiating carved sun rays projecting from the solar disc
  for (let i = 0; i < 12; i += 1) {
    const ang = (i / 12) * Math.PI * 2;
    const isMajor = (i & 1) === 0;
    const rEnd = isMajor ? 16 : 13;
    const x1 = Math.round(CX + Math.cos(ang) * 9.5);
    const y1 = Math.round(sy + Math.sin(ang) * 9.5);
    const x2 = Math.round(CX + Math.cos(ang) * rEnd);
    const y2 = Math.round(sy + Math.sin(ang) * rEnd);
    strand(g, [[x1, y1, 29], [x2, y2, 28]], isMajor ? 0xe8b642 : 0xd48e5c, 0, isMajor ? 'brass' : 'ashlar');
  }

  // Stepped High Altar Plinth directly underneath sun-disc relief
  g.box(48, 15, 30, 76, 17, 42, 0xb85f3e, 'stone');
  g.box(51, 18, 31, 73, 25, 40, carvedRose, 'ashlar');
  g.box(49, 25, 30, 75, 26, 41, 0xe3b48c, 'ashlar');
  g.box(58, 20, 41, 66, 23, 41, 0x1ea1a6, 'glaze'); // carved front altar emblem
  g.set(CX, 21, 41, 0xe8b642, 'brass');
  g.set(CX, 22, 41, 0xe8b642, 'brass');
  // Brass altar bowl & glowing votive lamps
  lathe(g, CX, 35, [[27, 2.2], [29, 3.6], [30, 3.2]], 0xd8a136, 'brass');
  g.ellipsoid(CX, 30, 35, 1.9, 1.0, 1.9, 0xffb845, 'emissive_rune');
  for (const lx of [53, 71]) {
    g.box(lx, 27, 36, lx, 30, 36, 0xc89532, 'brass');
    g.set(lx, 31, 36, 0xffd068, 'emissive_rune');
  }

  // 6. Multi-Stepped Entablature, Dentil Frieze, Carved Triangular Pediment & Brass Finial
  // Architrave
  g.box(17, 68, 46, 107, 70, 62, carvedRose, 'ashlar');
  g.box(16, 70, 46, 108, 71, 63, 0xdca438, 'brass');
  // Recessed dentil frieze (rhythmic crisp tooth blocks!)
  g.box(18, 72, 46, 106, 75, 61, 0x9c452b, 'stone');
  for (let x = 19; x <= 105; x += 4) {
    g.box(x, 72, 62, x + 1, 74, 63, 0xe5b890, 'ashlar');
  }
  // Brass rosette medallions along frieze center
  for (const rx of [28, 48, 62, 76, 96]) {
    g.box(rx - 1, 73, 62, rx + 1, 74, 63, 0xe8b540, 'brass');
  }
  // Deep projecting geison cornice
  g.box(15, 75, 45, 109, 77, 65, 0xe2b188, 'ashlar');
  g.box(16, 76, 45, 108, 76, 64, 0xc85f3e, 'tile');

  // Monumental triangular pediment (x = 18..106, y = 78..91)
  const pedBaseY = 78;
  const pedRise = 13;
  for (let dy = 0; dy <= pedRise; dy += 1) {
    const halfSpan = Math.round(44 * (1 - dy / pedRise));
    const y = pedBaseY + dy;
    // Recessed rose-sandstone tympanum
    if (halfSpan > 3) {
      g.box(CX - halfSpan + 3, y, 47, CX + halfSpan - 3, y, 61, dy % 3 === 0 ? 0xa94a2f : 0xc66d4a, 'ashlar');
    }
    // Deeply projecting raking cornice edges framing the pediment triangle!
    const edgeW = dy === pedRise ? 2 : 4;
    g.box(CX - halfSpan - 1, y, 46, CX - halfSpan + edgeW - 1, y, 65, dy % 2 === 0 ? 0xbd5d3b : 0xa54f30, 'tile');
    g.box(CX + halfSpan - edgeW + 1, y, 46, CX + halfSpan + 1, y, 65, dy % 2 === 0 ? 0xbd5d3b : 0xa54f30, 'tile');
    g.box(CX - halfSpan - 1, y, 64, CX - halfSpan + edgeW - 1, y, 65, 0xe5b890, 'ashlar');
    g.box(CX + halfSpan - edgeW + 1, y, 64, CX + halfSpan + 1, y, 65, 0xe5b890, 'ashlar');
  }
  // Carved radiating sun-chevron emblem inside pediment tympanum
  for (let dy = 0; dy <= 7; dy += 1) {
    for (let dx = -9; dx <= 9; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r <= 6.2 && r >= 4.2) g.set(CX + dx, pedBaseY + dy + 1, 62, 0xe8b540, 'brass');
      else if (r < 4.2) g.set(CX + dx, pedBaseY + dy + 1, 62, 0x1ea1a6, 'glaze');
    }
  }
  for (let a = 0; a <= 4; a += 1) {
    const ang = (a / 4) * Math.PI;
    strand(g, [[CX, pedBaseY + 2, 62], [Math.round(CX + Math.cos(ang) * 12), Math.round(pedBaseY + 2 + Math.sin(ang) * 7), 62]], 0xdca434, 0, 'brass');
  }

  // Apex burnished brass solar-disc & crescent acroterion finial (y = 91..98 -> 6.19m!)
  g.box(CX - 3, 91, 60, CX + 3, 92, 63, 0xe2b188, 'ashlar');
  g.box(CX - 1, 92, 61, CX + 1, 94, 62, 0xd4a036, 'brass');
  g.ellipsoid(CX, 96, 61.5, 3.0, 2.8, 0.8, 0xebb946, 'brass');
  g.set(CX, 96, 61.5, 0x1ea1a6, 'glaze');
  // Corner carved terracotta palmette acroteria
  for (const s of [-1, 1]) {
    g.box(CX + s * 42, 78, 61, CX + s * 45, 82, 63, 0xe3b48c, 'ashlar');
    g.set(CX + s * 43, 83, 62, 0xdca434, 'brass');
  }

  // 7. Hanging Hammered-Brass Incense Censer with Warm Ember Glow (6-connected chain!)
  const censerZ = 51;
  // Iron mounting ring & continuous vertical chain anchored into coffered ceiling soffit y=65
  g.box(CX - 1, 63, censerZ - 1, CX + 1, 65, censerZ + 1, 0x2a2f36, 'iron');
  for (let y = 46; y <= 63; y += 1) {
    g.set(CX, y, censerZ, (y & 1) ? 0x2f343c : 0x454c56, 'iron');
  }
  // 4 radiating short suspension chains flaring onto censer bowl rim
  for (const [ox, oz] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) {
    strand(g, [[CX, 46, censerZ], [CX + ox, 42, censerZ + oz]], 0x3b4048, 0, 'iron');
  }
  // Ornate hammered-brass censer bowl & pierced dome lid
  lathe(g, CX, censerZ, [[36, 1.0], [38, 2.2], [40, 4.2], [42, 4.4], [44, 3.0], [45, 1.2]], 0xd4a036, 'brass');
  // Carve wider pierced ventilation slits & insert glowing ember coals inside censer
  for (const [ox, oz] of [[-4, 0], [4, 0], [0, -4], [0, 4]]) {
    g.clearBox(CX + ox - (oz ? 1 : 0), 41, censerZ + oz - (ox ? 1 : 0), CX + ox + (oz ? 1 : 0), 42, censerZ + oz + (ox ? 1 : 0));
  }
  g.ellipsoid(CX, 41.5, censerZ, 2.9, 1.8, 2.9, 0xffaa36, 'emissive_rune');
  g.box(CX, 41, censerZ, CX, 42, censerZ, 0xffe078, 'emissive_rune');
  // Bottom pendant brass drop finial
  strand(g, [[CX, 36, censerZ], [CX, 34, censerZ]], 0xe5b240, 0, 'brass');

  // 8. Twin Front Offering Stone Plinths & Woven Prayer Banners
  for (const s of [-1, 1]) {
    const px = CX + s * 36;
    const pz = 75;
    // Stepped offering stone plinth (grounded on terrace y = 9)
    g.box(px - 5, 9, pz - 5, px + 5, 12, pz + 5, 0x994830, 'stone');
    g.box(px - 4, 13, pz - 4, px + 4, 21, pz + 4, carvedRose, 'ashlar');
    g.box(px - 5, 22, pz - 5, px + 5, 23, pz + 5, 0xe3b48c, 'ashlar');
    // Carved turquoise offering glyph band on front face
    g.box(px - 2, 16, pz + 4, px + 2, 19, pz + 5, 0x1ea1a6, 'glaze');
    g.set(px, 17, pz + 5, 0xe8b540, 'brass');
    // Shallow hammered brass ember brazier bowl atop plinth
    lathe(g, px, pz, [[24, 2.2], [26, 3.6], [27, 3.4]], 0xd4a036, 'brass');
    g.ellipsoid(px, 27, pz, 2.0, 1.1, 2.0, 0xffa634, 'emissive_rune');
    // Small terracotta oil jar next to plinth base
    lathe(g, px + s * 7, pz + 2, [[9, 1.3], [12, 2.2], [15, 1.8], [17, 1.0]], 0xb85938, 'tile');
  }

  // Tall woven canyon prayer banners flanking outer stair terrace
  sculptWovenPrayerBanner(g, 13, 73, 6, 70, 1);
  sculptWovenPrayerBanner(g, 111, 73, 6, 70, -1);

  // 9. Smooth wind-blown desert ochre sand drifts hugging cheek walls & cliff base (zero confetti dots)
  const driftAnchors = [
    { cx: 14, cz: 78, rx: 9, rz: 8, h: 3 },
    { cx: 110, cz: 78, rx: 9, rz: 8, h: 3 },
    { cx: 34, cz: 86, rx: 7, rz: 6, h: 2 },
    { cx: 90, cz: 86, rx: 7, rz: 6, h: 2 },
  ];
  for (const dr of driftAnchors) {
    for (let dz = -dr.rz; dz <= dr.rz; dz += 1) {
      for (let dx = -dr.rx; dx <= dr.rx; dx += 1) {
        const d = Math.hypot(dx / dr.rx, dz / dr.rz);
        if (d > 1.0) continue;
        const h = Math.floor((1.0 - d) * dr.h);
        for (let y = 0; y <= h; y += 1) {
          if (!g.get(dr.cx + dx, y, dr.cz + dz)) {
            g.set(dr.cx + dx, y, dr.cz + dz, y === h ? 0xdfb880 : 0xc99c62, 'sand');
          }
        }
      }
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    atomicSpec,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    facadePlan,
    frontageSpec,
    interiorMeta,
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  handle.object3D.userData.frontageSpec = frontageSpec;
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  facadePlan,
  frontageSpec,
  interiorMeta,
  interactionSockets,
  atomicSpec,
  build,
  buildVisual,
  buildAtomicBuffers,
});
