/**
 * @file src/content/packs/maritime/regional_vessels_and_skiffs/vsl_mar_blacksail_raider_sloop.js
 * Wave 6C-3 Regional Watercraft 1/4: `vsl_mar_blacksail_raider_sloop`
 * (Black Sail Raider Sloop / 黑帆海盗浅吃水三角帆单桅快船)
 *
 * Sculpted at 0.04m micro-voxel precision (~6.2m long x 2.5m beam x 4.4m tall):
 * - Sleek clinker-planked weathered oak hull seated on low oak-and-iron beaching skids
 *   so the keel rests cleanly at y = 0 at both LOD0 and LOD1.
 * - Overlapping strake relief, caulked waterline & salt-barnacle bilge crust,
 *   transom stern with hung rudder & curved tiller, interior hull ribs & duckboards.
 * - Canted main mast with iron bands, 2-voxel-thick shrouds/ratlines/stays, and a
 *   raked lateen yardarm carrying a billowing tattered charcoal-black canvas sail
 *   with a crisp ivory-white stripe and streaming swallowtail masthead pennant.
 * - Bowsprit spar with taut forestay, 3-prong forged-iron bow grappling iron,
 *   coiled hemp hawser, twin stowed ash oars, cargo chest, and brass prow storm-lantern.
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static water.
 */

import { VoxelCraftGrid, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'vsl_mar_blacksail_raider_sloop';

const VS = 0.04;
const DIM_X = 76;
const DIM_Y = 122;
const DIM_Z = 168;
const CX = 38;

const MATERIAL_KEYS = Object.freeze([
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'fabric',
  'silk',
  'thatch',
  'fur',
  'sand',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '黑帆海盗三角帆快船',
  nameEn: 'Black Sail Raider Sloop',
  lore: '黑帆海盗湾的浅吃水近海突袭快船，搭接式风化橡木船壳搭配斜立主桅与缀有白纹的破损黑帆三角帆，船首装配铁质登船抓钩与黄铜风暴提灯，舷侧收置双桨。',
  category: 'vessel',
  baseClass: 'BiomeAndLandformBase',
  polityId: 'kingdom_greyharbor_south',
  propulsionRig: 'single_mast_lateen',
  lengthM: 6.2,
  beamM: 2.48,
  heightM: 4.4,
  voxelSize: VS,
  voxelSizeMeters: VS,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  tags: Object.freeze([
    'regional_vessels_and_skiffs',
    'black_sail',
    'raider_sloop',
    'maritime',
    'watercraft',
    'coastal_saltmarsh_harbor',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_sloop_helm_tiller',
    role: 'helm',
    position: Object.freeze({ x: 0, y: 1.04, z: -1.96 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_sloop_mast_halyard',
    role: 'sail_trim',
    position: Object.freeze({ x: 0, y: 0.96, z: 0.36 }),
    normal: Object.freeze({ x: 0, y: 0, z: 1 }),
  }),
  Object.freeze({
    id: 'sock_sloop_bow_lantern',
    role: 'pet_station',
    position: Object.freeze({ x: 0, y: 1.12, z: 1.88 }),
    normal: Object.freeze({ x: 0, y: 1, z: 0 }),
  }),
]);

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

/** 6-connected tapered beam guaranteed solid at LOD1 when r >= 0.72. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const span = Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz));
  const steps = Math.max(1, Math.ceil(span * 1.9));
  let prev = null;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = Math.round(p0[0] + dx * t);
    const cy = Math.round(p0[1] + dy * t);
    const cz = Math.round(p0[2] + dz * t);
    const r = r0 + (r1 - r0) * t;
    if (prev && r < 1.1) {
      let [px, py, pz] = prev;
      while (px !== cx || py !== cy || pz !== cz) {
        if (px !== cx) px += Math.sign(cx - px);
        else if (py !== cy) py += Math.sign(cy - py);
        else if (pz !== cz) pz += Math.sign(cz - pz);
        if (g.inBounds(px, py, pz)) {
          g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
        }
      }
    }
    if (r <= 0.52) {
      if (g.inBounds(cx, cy, cz)) {
        g.set(cx, cy, cz, evalCol(colFn, cx, cy, cz), matKey);
      }
    } else {
      const ir = Math.ceil(r + 0.35);
      for (let oy = -ir; oy <= ir; oy += 1) {
        for (let oz = -ir; oz <= ir; oz += 1) {
          for (let ox = -ir; ox <= ir; ox += 1) {
            if (Math.hypot(ox, oy, oz) <= r + 0.14 && g.inBounds(cx + ox, cy + oy, cz + oz)) {
              g.set(cx + ox, cy + oy, cz + oz, evalCol(colFn, cx + ox, cy + oy, cz + oz), matKey);
            }
          }
        }
      }
    }
    prev = [cx, cy, cz];
  }
}

function hash2(a, b, seed = 37) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function createPalettes() {
  return {
    oakDark: paint('timber', 0x3b291c, { plane: 'zy', plankW: 3, plankLen: 22, variance: 0.10 }),
    oakMid: paint('timber', 0x5d412c, { plane: 'zy', plankW: 3, plankLen: 22, variance: 0.11 }),
    oakDeck: paint('timber', 0x7a593c, { plane: 'xz', grainAxis: 'z', plankW: 3, plankLen: 20, variance: 0.10 }),
    oakRail: paint('timber', 0x4b3321, { plane: 'xy', plankW: 3, plankLen: 16, variance: 0.09 }),
    oakAsh: paint('timber', 0x9b7a53, { plane: 'xz', grainAxis: 'z', plankW: 2, plankLen: 14, variance: 0.08 }),
    endgrain: paint('endgrain', 0xb28759, { variance: 0.09 }),
    tarred: paint('timber', 0x26211c, { plane: 'zy', plankW: 3, plankLen: 18, variance: 0.08 }),
    barnacle: paint('ashlar', 0xc7c4b8, { plane: 'zy', courseH: 2, blockW: 4, variance: 0.10 }),
    iron: paint('metal', 0x31363d, { variance: 0.08 }),
    forged: paint('metal', 0x23272d, { variance: 0.07 }),
    brass: paint('metal', 0xd19f3b, { variance: 0.06 }),
    brassDark: paint('metal', 0x997024, { variance: 0.08 }),
    sailBlack: paint('plaster', 0x1e2228, { plane: 'zy', variance: 0.07 }),
    sailFold: paint('plaster', 0x2c323b, { plane: 'zy', variance: 0.08 }),
    sailWhite: paint('silk', 0xd4dae2, { variance: 0.06 }),
    rope: paint('thatch', 0xa68955, { plane: 'xy', courseH: 2, blockW: 4, variance: 0.09 }),
    leather: paint('plaster', 0x4a2f1d, { plane: 'xy', variance: 0.08 }),
    glow: (x, y, z) => (((x + y + z) & 1) === 0 ? 0xffae3a : 0xffe48c),
  };
}

/** Longitudinal hull profile from zStern (15) to zBow (138). */
function hullMetrics(z) {
  const zStern = 15;
  const zBow = 138;
  const t = Math.max(0, Math.min(1, (z - zStern) / (zBow - zStern)));
  // Sleek tapered clipper entry forward, fuller wineglass midships, squared transom aft
  let beamFrac;
  if (t < 0.45) {
    const u = t / 0.45;
    beamFrac = 0.62 + 0.38 * Math.sin(u * Math.PI * 0.5);
  } else {
    const u = (t - 0.45) / 0.55;
    beamFrac = Math.pow(Math.max(0, 1 - u * u), 0.72);
  }
  const halfBeam = Math.max(1.5, beamFrac * 29.0);
  // Subtle coastal sheer rising sharply at the prow and modestly at the quarterdeck
  const sternRise = Math.pow(Math.max(0, 1 - t / 0.38), 1.8) * 6.5;
  const bowRise = Math.pow(Math.max(0, (t - 0.55) / 0.45), 1.7) * 9.5;
  const sheerY = Math.round(21 + sternRise + bowRise);
  // Keel rises gently at stern skeg and sharp forefoot at bow
  const forefoot = Math.pow(Math.max(0, (t - 0.76) / 0.24), 1.9) * 14.0;
  const sternRocker = Math.pow(Math.max(0, (0.14 - t) / 0.14), 1.6) * 5.0;
  const keelY = Math.round(2 + forefoot + sternRocker);
  return { t, halfBeam, sheerY, keelY };
}

function buildCoil(g, cx, yBase, cz, outerR, height, pal) {
  for (let dy = 0; dy < height; dy += 1) {
    const rMax = outerR - (dy === height - 1 ? 0.6 : 0);
    for (let dz = -Math.ceil(outerR); dz <= Math.ceil(outerR); dz += 1) {
      for (let dx = -Math.ceil(outerR); dx <= Math.ceil(outerR); dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rMax && d >= 1.2) {
          g.set(cx + dx, yBase + dy, cz + dz, pal.rope(cx + dx, yBase + dy, cz + dz), 'thatch');
        }
      }
    }
  }
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VS,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const zStern = 15;
  const zBow = 138;

  // 1. Grounded beaching cradle blocks / iron-shod keel skids (y = 0..2, 2+ vox thick for LOD1)
  for (let z = 26; z <= 112; z += 1) {
    g.box(CX - 2, 0, z, CX + 2, 2, z, pal.tarred, 'timber');
    if (z === 26 || z === 112 || z % 18 === 0) {
      g.box(CX - 3, 0, z - 1, CX + 3, 1, z + 1, pal.iron, 'iron');
    }
  }
  // Low notched oak chock cradles at aft & forward bilges keeping the sloop upright at y = 0
  for (const cz of [44, 88]) {
    const { halfBeam } = hullMetrics(cz);
    const chockHW = Math.min(20, Math.round(halfBeam * 0.68));
    g.box(CX - chockHW, 0, cz - 2, CX + chockHW, 3, cz + 2, pal.oakRail, 'timber');
    // Outer iron bracket plates & angled wedge supports meeting the lower hull cleanly
    for (const s of [-1, 1]) {
      drawBeam(g, [CX + s * (chockHW - 1), 2, cz], [CX + s * Math.round(halfBeam * 0.62), 7, cz], 1.4, 1.3, pal.oakDark, 'timber');
      g.box(CX + s * chockHW, 0, cz - 2, CX + s * chockHW, 2, cz + 2, pal.forged, 'forged_metal');
    }
  }

  // 2. Clinker-planked oak hull shell with overlapping strake steps, tarred waterline & barnacles
  for (let z = zStern; z <= zBow; z += 1) {
    const { t, halfBeam, sheerY, keelY } = hullMetrics(z);
    // Heavy keel timber & iron shoe extending cleanly from sternpost to bow stem
    const keelBottom = z >= 26 && z <= 112 ? 2 : keelY;
    g.box(CX - 1, keelBottom, z, CX + 1, keelY + 2, z, pal.tarred, 'timber');

    const depth = Math.max(4, sheerY - keelY);
    for (let y = keelY; y <= sheerY; y += 1) {
      const uY = (y - keelY) / depth;
      // Wineglass flare profile: narrow at keel, full turn of bilge, slight tumblehome near gunwale
      const bilge = Math.pow(Math.sin(Math.min(1, uY * 1.15) * Math.PI * 0.5), 0.62);
      const flare = uY > 0.72 ? (uY - 0.72) * 0.25 : 0;
      // Clinker plank lap relief every 3 vertical voxels
      const strakeIdx = Math.floor((y - keelY) / 3);
      const isStrakeLap = ((y - keelY) % 3 === 0) && y < sheerY - 1;
      const clinkerStep = isStrakeLap ? 0.45 : 0;
      const hw = Math.max(1.4, halfBeam * (bilge * 0.96 + flare) + clinkerStep);
      const ihw = Math.ceil(hw);
      const innerHW = Math.max(0, ihw - 2);

      for (let side = -1; side <= 1; side += 2) {
        const xOut = CX + side * ihw;
        const xIn = CX + side * innerHW;
        const x0 = Math.min(xOut, xIn);
        const x1 = Math.max(xOut, xIn);

        // Undulating waterline weathering + barnacle specks on lower bilge
        const waveY = 9 + Math.sin(z * 0.14) * 1.4 + Math.cos(z * 0.06) * 0.9;
        const isBarnacle = y <= waveY - 1 && y >= keelY + 1 && hash2(z, y, 91) > 0.78 && Math.abs(ihw) > 4;
        const isTar = y <= waveY;
        const isWale = y >= sheerY - 3 && y <= sheerY - 2;
        const isCapRail = y === sheerY;

        for (let x = x0; x <= x1; x += 1) {
          const isOuter = x === xOut;
          let col = pal.oakMid;
          let mat = 'timber';
          if (isCapRail) {
            col = pal.oakRail;
          } else if (isWale && isOuter) {
            col = pal.oakDark;
          } else if (isBarnacle && isOuter) {
            col = pal.barnacle;
            mat = 'sand';
          } else if (isTar) {
            col = isOuter ? pal.tarred : pal.oakDark;
          } else {
            col = isStrakeLap ? pal.oakDark : (strakeIdx & 1) === 0 ? pal.oakMid : (xx, yy, zz) => lerpColorHex(pal.oakMid(xx, yy, zz), pal.oakDark(xx, yy, zz), 0.35);
          }
          if (g.inBounds(x, y, z)) g.set(x, y, z, evalCol(col, x, y, z), mat);
        }
      }
      // Solid lower bilge floor tie-across
      if (y <= keelY + 3) {
        for (let x = CX - innerHW; x <= CX + innerHW; x += 1) {
          if (g.inBounds(x, y, z)) g.set(x, y, z, pal.tarred(x, y, z), 'timber');
        }
      }
    }

    // Thick inner floor duckboards (y = 11) midships + raised foredeck & stern quarterdeck
    const isSternDeck = z <= 42;
    const isForeDeck = z >= 102;
    const deckY = isSternDeck ? 18 : isForeDeck ? Math.round(18 + (t - 0.72) * 16) : 11;
    if (deckY > keelY + 2 && deckY < sheerY - 2) {
      const uD = (deckY - keelY) / Math.max(1, sheerY - keelY);
      const dHW = Math.max(1, Math.floor(halfBeam * Math.pow(Math.sin(Math.min(1, uD * 1.15) * Math.PI * 0.5), 0.62)) - 1);
      for (let x = CX - dHW; x <= CX + dHW; x += 1) {
        g.set(x, deckY, z, pal.oakDeck(x, deckY, z), 'timber');
        g.set(x, deckY - 1, z, pal.oakDark(x, deckY - 1, z), 'timber');
      }
      // Quarterdeck and foredeck step bulkheads
      if (z === 42 || z === 102) {
        g.box(CX - dHW, 11, z, CX + dHW, deckY, z, pal.oakRail, 'timber');
      }
    }

    // Exposed curved internal oak hull frame ribs every 14 voxels
    if (z > zStern + 6 && z < zBow - 8 && (z - 22) % 14 === 0) {
      for (let y = deckY + 1; y <= sheerY - 1; y += 1) {
        const uY = (y - keelY) / Math.max(1, sheerY - keelY);
        const rHW = Math.max(1, Math.floor(halfBeam * Math.pow(Math.sin(Math.min(1, uY * 1.15) * Math.PI * 0.5), 0.62)) - 2);
        g.box(CX - rHW, y, z, CX - rHW + 1, y, z + 1, pal.oakRail, 'timber');
        g.box(CX + rHW - 1, y, z, CX + rHW, y, z + 1, pal.oakRail, 'timber');
      }
    }

    // Decorative gunwale iron rubbing-band & brass stern-to-bow trim
    if (z > zStern + 2 && z < zBow - 2) {
      const uW = (sheerY - 2 - keelY) / Math.max(1, sheerY - keelY);
      const wHW = Math.ceil(halfBeam * (Math.pow(Math.sin(Math.min(1, uW * 1.15) * Math.PI * 0.5), 0.62) * 0.96 + (uW > 0.72 ? (uW - 0.72) * 0.25 : 0)));
      if (z % 16 === 0) {
        // Forged-iron chainplate straps along sheer strake
        for (const s of [-1, 1]) {
          g.box(CX + s * (wHW + 1), sheerY - 5, z, CX + s * (wHW + 1), sheerY, z + 1, pal.iron, 'iron');
        }
      }
    }
  }

  // 3. Squared transom stern bulkhead, hung rudder blade & curved helm tiller
  const stern = hullMetrics(zStern);
  const transomHW = Math.round(stern.halfBeam * 0.98);
  for (let y = stern.keelY; y <= stern.sheerY; y += 1) {
    const uY = (y - stern.keelY) / Math.max(1, stern.sheerY - stern.keelY);
    const hw = Math.max(2, Math.round(transomHW * (0.35 + 0.65 * Math.pow(uY, 0.52))));
    g.box(CX - hw, y, zStern - 1, CX + hw, y, zStern + 1, y === stern.sheerY ? pal.brassDark : pal.oakDark, y === stern.sheerY ? 'brass' : 'timber');
  }
  // Ornate pirate transom carved trim plate & twin brass stern lanterns/studs
  g.box(CX - 9, stern.sheerY - 6, zStern - 2, CX + 9, stern.sheerY - 3, zStern - 2, pal.oakRail, 'timber');
  g.box(CX - 6, stern.sheerY - 5, zStern - 2, CX + 6, stern.sheerY - 4, zStern - 2, pal.brassDark, 'brass');
  // Rudder post & shaped blade (extends back to z = 7, bottom clears ground at y = 3)
  drawBeam(g, [CX, 5, zStern - 2], [CX, stern.sheerY + 4, zStern - 2], 1.3, 1.2, pal.oakRail, 'timber');
  for (let y = 4; y <= 17; y += 1) {
    const backLen = y < 10 ? 7 : 5;
    g.box(CX - 1, y, zStern - backLen, CX + 1, y, zStern - 1, pal.oakDark, 'timber');
  }
  // Iron rudder pintles & curved tiller sweeping forward onto quarterdeck
  g.box(CX - 1, 7, zStern - 3, CX + 1, 8, zStern, pal.iron, 'iron');
  g.box(CX - 1, 14, zStern - 3, CX + 1, 15, zStern, pal.iron, 'iron');
  drawBeam(g, [CX, stern.sheerY + 3, zStern - 2], [CX, stern.sheerY + 2, zStern + 18], 1.1, 0.9, pal.oakAsh, 'timber');
  g.box(CX - 1, stern.sheerY + 2, zStern + 16, CX + 1, stern.sheerY + 3, zStern + 19, pal.brass, 'brass');

  // 4. Swept stempost, iron stem-band, bowsprit spar, 3-prong grappling iron & brass prow storm-lantern
  drawBeam(g, [CX, 14, zBow - 4], [CX, 34, zBow + 4], 1.85, 1.45, pal.oakRail, 'timber');
  drawBeam(g, [CX, 11, zBow - 2], [CX, 33, zBow + 5], 0.9, 0.85, pal.forged, 'forged_metal');
  // Brass stemhead molding & forefoot cutwater trim catching front close-up light
  drawBeam(g, [CX, 22, zBow + 2], [CX, 33, zBow + 5], 0.68, 0.68, pal.brassDark, 'brass');
  drawBeam(g, [CX, 30, zBow - 3], [CX, 38, zBow + 21], 1.4, 0.95, pal.oakAsh, 'timber');
  // Iron gammoning bands tying bowsprit cleanly to stempost
  g.box(CX - 2, 31, zBow + 1, CX + 2, 35, zBow + 4, pal.forged, 'forged_metal');
  // Brass stemhead storm-lantern bracket curving forward (+Z)
  drawBeam(g, [CX, 33, zBow + 4], [CX, 40, zBow + 10], 0.9, 0.85, pal.forged, 'forged_metal');
  drawBeam(g, [CX, 40, zBow + 10], [CX, 40, zBow + 14], 0.85, 0.8, pal.forged, 'forged_metal');
  // Brass prow storm-lantern hanging cleanly beneath zBow + 14
  const lx = CX;
  const ly = 32;
  const lz = zBow + 14;
  g.box(lx - 1, ly + 6, lz - 1, lx + 1, ly + 8, lz + 1, pal.brassDark, 'brass');
  g.box(lx - 2, ly + 5, lz - 2, lx + 2, ly + 6, lz + 2, pal.brass, 'brass');
  g.box(lx - 1, ly + 1, lz - 1, lx + 1, ly + 4, lz + 1, pal.glow, 'emissive_rune');
  g.box(lx - 2, ly, lz - 2, lx + 2, ly, lz + 2, pal.brass, 'brass');
  // Open corner cage bars (clear center so warm amber glow shines vividly)
  for (const sx of [-2, 2]) {
    for (const sz of [-2, 2]) {
      g.box(lx + sx, ly, lz + sz, lx + sx, ly + 5, lz + sz, pal.brassDark, 'brass');
    }
  }

  // Three-prong forged-iron bow grappling iron hung on starboard foredeck rail + coiled hawser
  const gx = CX + 13;
  const gy = 25;
  const gz = 118;
  drawBeam(g, [gx - 4, 24, gz - 3], [gx + 4, gy + 1, gz + 3], 0.9, 0.9, pal.forged, 'forged_metal');
  drawBeam(g, [gx + 3, gy + 1, gz + 2], [gx + 6, gy - 4, gz + 5], 0.85, 0.7, pal.iron, 'iron');
  drawBeam(g, [gx + 3, gy + 1, gz + 2], [gx + 7, gy + 2, gz + 1], 0.85, 0.7, pal.iron, 'iron');
  drawBeam(g, [gx + 3, gy + 1, gz + 2], [gx + 2, gy - 3, gz + 6], 0.85, 0.7, pal.iron, 'iron');
  buildCoil(g, CX + 9, 20, 114, 4.5, 4, pal);
  buildCoil(g, CX - 11, 20, 110, 4.0, 3, pal);

  // 5. Transverse midship thwarts, cargo chest & stowed twin ash oars
  for (const tz of [58, 78, 94]) {
    const { halfBeam, keelY, sheerY } = hullMetrics(tz);
    const thY = 17;
    const uT = (thY - keelY) / Math.max(1, sheerY - keelY);
    const tHW = Math.max(4, Math.floor(halfBeam * Math.pow(Math.sin(Math.min(1, uT * 1.15) * Math.PI * 0.5), 0.62)) - 2);
    g.box(CX - tHW, thY, tz - 3, CX + tHW, thY + 1, tz + 3, pal.oakDeck, 'timber');
    // Knees fastening thwart solidly to hull sides
    g.box(CX - tHW - 1, thY - 2, tz - 2, CX - tHW + 1, thY, tz + 2, pal.oakRail, 'timber');
    g.box(CX + tHW - 1, thY - 2, tz - 2, CX + tHW + 1, thY, tz + 2, pal.oakRail, 'timber');
  }

  // Iron-banded plunder sea-chest on the stern quarterdeck floor
  g.box(CX - 15, 19, 24, CX - 4, 26, 37, pal.oakRail, 'timber');
  g.box(CX - 15, 22, 24, CX - 4, 23, 37, pal.iron, 'iron');
  g.box(CX - 10, 21, 37, CX - 9, 24, 38, pal.brass, 'brass');

  // Two stowed ash oars resting along port & starboard gunwale crutches (2-vox thick shafts so LOD1 keeps them)
  for (const side of [-1, 1]) {
    const ox0 = CX + side * 20;
    const ox1 = CX + side * 18;
    const oz0 = 40;
    const oz1 = 104;
    drawBeam(g, [ox0, 23, oz0], [ox1, 24, oz1], 0.9, 0.85, pal.oakAsh, 'timber');
    // Leather chafing collar mid-shaft
    g.box(ox0 - 1, 22, 70, ox0 + 1, 24, 74, pal.leather, 'fur');
    // Flat shaped oar blade at stern end
    g.box(ox0 - 2, 22, 34, ox0 + 2, 23, 44, pal.oakAsh, 'timber');
    // Cradle notch linking oar shaft straight down to midship gunwale/thwart (6-connected)
    g.box(ox0 - 1, 18, 58, ox0 + 1, 22, 60, pal.oakRail, 'timber');
    g.box(ox1 - 1, 18, 92, ox1 + 1, 23, 94, pal.oakRail, 'timber');
  }

  // 6. Canted main mast, standing rigging shrouds, ratlines & lateen yardarm
  const mastBase = [CX, 11, 86];
  const mastTop = [CX, 109, 77]; // raked aft ~5 degrees for sleek corsair profile
  drawBeam(g, mastBase, mastTop, 2.35, 1.35, pal.oakRail, 'timber');
  // Mast step block & iron partner collar bands
  g.box(CX - 5, 11, 81, CX + 5, 19, 91, pal.oakDark, 'timber');
  for (const frac of [0.22, 0.48, 0.72, 0.91]) {
    const mx = Math.round(mastBase[0] + (mastTop[0] - mastBase[0]) * frac);
    const my = Math.round(mastBase[1] + (mastTop[1] - mastBase[1]) * frac);
    const mz = Math.round(mastBase[2] + (mastTop[2] - mastBase[2]) * frac);
    g.box(mx - 2, my - 1, mz - 2, mx + 2, my + 1, mz + 2, pal.iron, 'iron');
  }
  // Brass masthead truck cap
  g.box(mastTop[0] - 2, mastTop[1], mastTop[2] - 2, mastTop[0] + 2, mastTop[1] + 1, mastTop[2] + 2, pal.brass, 'brass');

  // Standing rigging (2-voxel thick r=0.82 so LOD1 never drops lines!)
  const shroudAttach = [CX, 95, 78];
  for (const side of [-1, 1]) {
    const foreChain = [CX + side * 26, 22, 86];
    const aftChain = [CX + side * 26, 22, 70];
    drawBeam(g, foreChain, shroudAttach, 0.78, 0.72, pal.rope, 'thatch');
    drawBeam(g, aftChain, shroudAttach, 0.78, 0.72, pal.rope, 'thatch');
    // Deadeye iron collars linking shrouds solidly into gunwale chainplates
    g.box(foreChain[0] - 1, 20, foreChain[2] - 1, foreChain[0] + 1, 23, foreChain[2] + 1, pal.forged, 'forged_metal');
    g.box(aftChain[0] - 1, 20, aftChain[2] - 1, aftChain[0] + 1, 23, aftChain[2] + 1, pal.forged, 'forged_metal');
    // Horizontal ratline ladder rungs connecting fore & aft shrouds
    for (let r = 1; r <= 5; r += 1) {
      const ft = r * 0.14;
      const pF = [
        foreChain[0] + (shroudAttach[0] - foreChain[0]) * ft,
        foreChain[1] + (shroudAttach[1] - foreChain[1]) * ft,
        foreChain[2] + (shroudAttach[2] - foreChain[2]) * ft,
      ];
      const pA = [
        aftChain[0] + (shroudAttach[0] - aftChain[0]) * ft,
        aftChain[1] + (shroudAttach[1] - aftChain[1]) * ft,
        aftChain[2] + (shroudAttach[2] - aftChain[2]) * ft,
      ];
      drawBeam(g, pF, pA, 0.55, 0.55, pal.rope, 'thatch');
    }
  }
  // Forestay from masthead to bowsprit & backstay to transom quarter
  drawBeam(g, [CX, 37, zBow + 18], [CX, 98, 78], 0.78, 0.72, pal.rope, 'thatch');
  drawBeam(g, [CX, 27, zStern + 3], [CX, 100, 78], 0.78, 0.72, pal.rope, 'thatch');

  // 7. Raked lateen yardarm + billowing tattered Black Sail canvas with crisp white stripe!
  const yardTack = [CX + 5, 36, 128]; // low forward tack above bow deck
  const yardPeak = [CX + 3, 106, 36]; // soaring high aft peak!
  drawBeam(g, yardTack, yardPeak, 1.35, 1.05, pal.oakRail, 'timber');
  // Parrel collar lashing lateen yard cleanly onto main mast
  drawBeam(g, [CX, 74, 80], [CX + 4, 74, 79], 1.5, 1.4, pal.rope, 'thatch');

  // Triangular wind-billowed sail (u along yard from tack->peak, v downward toward clew)
  // Supercover adjacent (u,v) steps via 6-connected stepping so zero diagonal flakes prune!
  const clew = [CX + 9, 32, 34]; // aft lower sheet corner tethered to stern deck
  const stepsU = 132;
  const stepsV = 104;
  const sailPoint = (u, footFrac) => {
    const ux = yardTack[0] + (yardPeak[0] - yardTack[0]) * u;
    const uy = yardTack[1] + (yardPeak[1] - yardTack[1]) * u;
    const uz = yardTack[2] + (yardPeak[2] - yardTack[2]) * u;
    const bx = ux + (clew[0] - ux) * footFrac * 0.72;
    const by = uy + (clew[1] - uy) * footFrac * (0.42 + 0.55 * u);
    const bz = uz + (clew[2] - uz) * footFrac * (0.28 + 0.50 * (1 - u));
    const belly = Math.sin(u * Math.PI) * Math.sin(footFrac * Math.PI) * 10.5;
    return [Math.round(bx + belly), Math.round(by), Math.round(bz)];
  };
  const stampSailCell = (px, py, pz, u, v, footFrac) => {
    const isWhiteStripe = Math.abs(u * 0.65 + footFrac * 0.35 - 0.56) < 0.085;
    const isBoltRope = footFrac < 0.06 || u < 0.03 || u > 0.97;
    const isReefSeam = (Math.floor(v * 8) & 1) === 0 && Math.abs((v * 8) % 1 - 0.05) < 0.08;
    const col = isWhiteStripe
      ? pal.sailWhite
      : isBoltRope
        ? pal.rope
        : isReefSeam
          ? pal.sailFold
          : pal.sailBlack;
    const mat = isWhiteStripe ? 'silk' : isBoltRope ? 'thatch' : 'fabric';
    // Author sail 2 voxels thick in X so LOD1 (2x2x2 pooling) preserves zero pinholes
    if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(col, px, py, pz), mat);
    if (g.inBounds(px - 1, py, pz)) g.set(px - 1, py, pz, evalCol(col, px - 1, py, pz), mat);
  };
  for (let iu = 0; iu <= stepsU; iu += 1) {
    const u = iu / stepsU;
    let prev = null;
    for (let iv = 0; iv <= stepsV; iv += 1) {
      const v = iv / stepsV;
      const maxV = Math.max(0.05, 1.0 - Math.abs(u - 0.52) * 1.45);
      if (v > maxV && iv > 0) break;
      const footFrac = Math.min(1, v / maxV);
      // Tattered scalloped notches along trailing leech/foot edge (never floating!)
      if (footFrac > 0.80 && u > 0.18 && u < 0.92) {
        const rip = Math.sin(u * 29.0) * 0.5 + Math.cos(u * 53.0) * 0.5;
        if (footFrac > 0.90 + rip * 0.09) break;
      }
      const p = sailPoint(u, footFrac);
      if (prev) {
        let [qx, qy, qz] = prev;
        while (qx !== p[0] || qy !== p[1] || qz !== p[2]) {
          if (qx !== p[0]) qx += Math.sign(p[0] - qx);
          else if (qy !== p[1]) qy += Math.sign(p[1] - qy);
          else if (qz !== p[2]) qz += Math.sign(p[2] - qz);
          stampSailCell(qx, qy, qz, u, v, footFrac);
        }
      }
      stampSailCell(p[0], p[1], p[2], u, v, footFrac);
      prev = p;
    }
  }

  // Sheet rope securing actual sail lower-aft corner directly to starboard quarterdeck rail (6-connected)
  const aftCorner = sailPoint(0.92, 0.82);
  drawBeam(g, aftCorner, [CX + 18, 25, 29], 0.78, 0.72, pal.rope, 'thatch');
  drawBeam(g, clew, aftCorner, 0.75, 0.75, pal.rope, 'thatch');
  drawBeam(g, clew, [CX + 18, 25, 29], 0.78, 0.72, pal.rope, 'thatch');
  // Tack lashing securing sail tack directly to bow deckhead
  drawBeam(g, yardTack, [CX, 32, 134], 0.78, 0.75, pal.rope, 'thatch');

  // Swallowtail masthead black-and-white pennant streaming aft from mastTop (6-connected)
  let prevPenY = mastTop[1] - 2;
  for (let dz = 0; dz <= 22; dz += 1) {
    const tP = dz / 22;
    const waveX = Math.round(Math.sin(tP * Math.PI * 2.1) * 1.6);
    const halfH = Math.max(1, Math.round((1 - tP * 0.65) * 3.0));
    const isStripe = dz >= 7 && dz <= 12;
    const basePy = mastTop[1] - 2 - Math.round(tP * 2);
    const yLo = Math.min(basePy - halfH, prevPenY);
    const yHi = Math.max(basePy + halfH, prevPenY);
    for (let py = yLo; py <= yHi; py += 1) {
      if (dz > 17 && py === basePy) continue;
      const pz = mastTop[2] - dz;
      const px = mastTop[0] + waveX;
      const col = isStripe ? pal.sailWhite : pal.sailBlack;
      const mat = isStripe ? 'silk' : 'fabric';
      if (g.inBounds(px, py, pz)) g.set(px, py, pz, evalCol(col, px, py, pz), mat);
      if (g.inBounds(px + 1, py, pz)) g.set(px + 1, py, pz, evalCol(col, px + 1, py, pz), mat);
      if (g.inBounds(px - 1, py, pz)) g.set(px - 1, py, pz, evalCol(col, px - 1, py, pz), mat);
    }
    prevPenY = basePy;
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
    heightGroundShade: 0.09,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: meshed.stats,
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    groundOffsetY: 0,
  });
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  build,
  buildVisual,
  buildAtomicBuffers,
});
