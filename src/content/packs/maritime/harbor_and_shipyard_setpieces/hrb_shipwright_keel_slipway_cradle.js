/**
 * @file src/content/packs/maritime/harbor_and_shipyard_setpieces/hrb_shipwright_keel_slipway_cradle.js
 * Wave 9C-1 Maritime Setpiece 2/4: `hrb_shipwright_keel_slipway_cradle`
 * (Shipwright Keel Slipway Cradle / 造船厂斜坡龙骨船台架)
 *
 * Sculpted at 0.05m micro-voxel pitch (~6.8m x 3.6m x 3.4m):
 * - Sloped oak shipyard drydock slipway seated on stepped coastal granite crib piers
 *   with gravel shingle shoulders, longitudinal launch skids, notched sleeper ties,
 *   and heavy iron dog-spikes.
 * - Half-built vessel's curved dark-oak keel, soaring stempost prow, stern transom frame,
 *   12 graduated skeletal U-to-V hull rib pairs with pale cut endgrain tops, keelson spine,
 *   partially planked garboard/bilge strakes, and braced poppet prop shores.
 * - Flanking 2-tier braced timber shipyard scaffolds with diagonal X-braces, access ladder,
 *   tool crate, and neatly stacked seasoned oak planks resting on cross-dunnage stickers.
 * - Grounded timber-and-iron tripod frame suspending a DRY hollow cast-iron pitch cauldron
 *   over a stone-ringed glowing oak-ember pit (zero static oil/water/magma voxels).
 *
 * Pure JS, zero `three` imports, zero `matte_voxel`, zero static fluids.
 */

import { VoxelCraftGrid, lerpColorHex, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'hrb_shipwright_keel_slipway_cradle';
export const VOXEL_SIZE = 0.05;

const DIM_X = 148;
const DIM_Y = 76;
const DIM_Z = 84;
const CZ = 42;

// Exactly 12 canonical keys from semantic_material_table.json (zero matte_voxel, zero fluids)
const MATERIAL_KEYS = Object.freeze([
  'stone',
  'ashlar',
  'timber',
  'endgrain',
  'iron',
  'forged_metal',
  'brass',
  'thatch',
  'fabric',
  'sand',
  'foliage',
  'emissive_rune',
]);

export const spec = Object.freeze({
  id: entryId,
  name: '造船厂斜坡龙骨船台架',
  nameEn: 'Shipwright Keel Slipway Cradle',
  lore: '沿海造船厂的倾斜橡木干船坞滑道，托举着一艘正在建造的弧形龙骨与肋骨船架，两侧立起斜撑木脚手架与风干橡木板垛，船首旁架设吊挂干釜的沥青炉架。',
  category: 'complex',
  baseClass: 'ArchitecturalBuildingBase',
  buildingRole: 'shipyard_slipway',
  polityId: 'kingdom_greyharbor_south',
  voxelSize: VOXEL_SIZE,
  voxelSizeMeters: VOXEL_SIZE,
  gridDims: Object.freeze([DIM_X, DIM_Y, DIM_Z]),
  stories: 1,
  hasDormers: false,
  hasChimney: false,
  windowStyle: 'open_scaffold',
  biomeIds: Object.freeze(['coastal_saltmarsh_harbor', 'coastal_harbor']),
  tags: Object.freeze([
    'harbor_and_shipyard_setpieces',
    'shipwright',
    'slipway_cradle',
    'hull_ribs',
    'coastal_harbor',
    'coastal_saltmarsh_harbor',
    'kingdom_greyharbor_south',
    'maritime',
  ]),
});

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_slipway_workbench',
    role: 'craft',
    portId: 'hull_frame',
    approachLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.9, z: 1.75 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.9, z: 1.25 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: -0.4, y: 0.9, z: 1.85 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_slipway_pitch_pot',
    role: 'interact',
    portId: 'pitch_pot',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.35, y: 0.2, z: 1.45 }), yaw: -Math.PI * 0.75 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 2.1, y: 0.2, z: 1.15 }), yaw: -Math.PI * 0.75 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.5, y: 0.2, z: 1.6 }), yaw: -Math.PI * 0.75 }),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'hull_frame', kind: 'control', socket: 'sock_slipway_workbench', at: Object.freeze([-0.4, 0.9, 1.25]) }),
    Object.freeze({ id: 'pitch_pot', kind: 'clue', socket: 'sock_slipway_pitch_pot', at: Object.freeze([2.1, 0.2, 1.15]) }),
  ]),
});

export const fluidContainers = Object.freeze([]);
export const fluidSources = Object.freeze([]);

function evalCol(c, x, y, z) {
  return typeof c === 'function' ? c(x, y, z) : c;
}

function hash2(a, b, seed = 29) {
  let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** 6-connected tapered beam guaranteed solid at LOD1 when r >= 0.92. */
function drawBeam(g, p0, p1, r0, r1, colFn, matKey) {
  const dx = p1[0] - p0[0];
  const dy = p1[1] - p0[1];
  const dz = p1[2] - p0[2];
  const len = Math.hypot(dx, dy, dz);
  const steps = Math.max(2, Math.ceil(len * 2.1));
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const cx = p0[0] + dx * t;
    const cy = p0[1] + dy * t;
    const cz = p0[2] + dz * t;
    const r = r0 + (r1 - r0) * t;
    const ir = Math.ceil(r + 0.45);
    for (let oy = -ir; oy <= ir; oy += 1) {
      for (let oz = -ir; oz <= ir; oz += 1) {
        for (let ox = -ir; ox <= ir; ox += 1) {
          if (Math.hypot(ox, oy, oz) <= r + 0.18) {
            const px = Math.round(cx + ox);
            const py = Math.round(cy + oy);
            const pz = Math.round(cz + oz);
            if (g.inBounds(px, py, pz)) {
              g.set(px, py, pz, evalCol(colFn, px, py, pz), matKey);
            }
          }
        }
      }
    }
  }
}

/** Slipway ground elevation rises gently from +X waterfront (y=2) toward -X yard head (y=12). */
function rampTopY(x) {
  const t = Math.max(0, Math.min(1, (140 - x) / 132));
  return Math.round(2 + t * 9.5);
}

/** Half-width and sheer profile for the ship-under-construction (xStern=22, xBow=118). */
function hullStation(x) {
  const x0 = 22;
  const x1 = 118;
  const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0)));
  let beamFrac;
  if (t < 0.42) {
    beamFrac = 0.56 + 0.44 * Math.sin((t / 0.42) * Math.PI * 0.5);
  } else {
    beamFrac = Math.pow(Math.max(0, 1 - Math.pow((t - 0.42) / 0.58, 1.85)), 0.72);
  }
  const halfBeam = Math.max(2.0, beamFrac * 21.0);
  const baseKeelY = rampTopY(x) + 5;
  const rocker = Math.pow(Math.max(0, (t - 0.78) / 0.22), 1.8) * 10.0 + Math.pow(Math.max(0, (0.14 - t) / 0.14), 1.6) * 4.5;
  const keelY = Math.round(baseKeelY + rocker);
  const sheerRise = Math.pow(Math.max(0, (t - 0.52) / 0.48), 1.6) * 8.0 + Math.pow(Math.max(0, (0.36 - t) / 0.36), 1.7) * 5.0;
  const topY = Math.round(baseKeelY + 26 + sheerRise);
  return { t, halfBeam, keelY, topY };
}

function createPalettes() {
  return {
    stone: paint('ashlar', 0x5c6268, { courseH: 4, blockW: 9, blockD: 9, variance: 0.14 }),
    stoneWet: paint('ashlar', 0x363d40, { courseH: 4, blockW: 9, blockD: 9, variance: 0.12 }),
    ashlar: paint('ashlar', 0x7e8385, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.11 }),
    sand: paint('plaster', 0xa69980, { plane: 'xz', variance: 0.12 }),
    moss: paint('fur', 0x345c34, { variance: 0.14 }),
    oakTar: paint('timber', 0x3a2a1e, { plane: 'xz', grainAxis: 'x', plankW: 3, plankLen: 20, variance: 0.11 }),
    oakDark: paint('timber', 0x4f3825, { plane: 'xy', plankW: 3, plankLen: 20, variance: 0.12 }),
    oakMid: paint('timber', 0x765538, { plane: 'xy', plankW: 3, plankLen: 22, variance: 0.12 }),
    oakFresh: paint('timber', 0xb48c58, { plane: 'xy', plankW: 3, plankLen: 18, variance: 0.10 }),
    oakDeck: paint('timber', 0x876745, { plane: 'xz', grainAxis: 'x', plankW: 3, plankLen: 18, variance: 0.11 }),
    endgrain: paint('endgrain', 0xc8a36c, { variance: 0.09 }),
    iron: paint('metal', 0x31363c, { variance: 0.10 }),
    forged: paint('metal', 0x22262b, { variance: 0.09 }),
    brass: paint('metal', 0xc99c3c, { variance: 0.09 }),
    rope: paint('thatch', 0xb69964, { variance: 0.11 }),
    tarp: paint('silk', 0x6f7c6c, { variance: 0.10 }),
    ember: (x, y, z) => (hash2(x, z, 193) > 0.45 ? 0xff7b24 : 0xffc64b),
  };
}

export function buildGrid() {
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, {
    voxelSizeMeters: VOXEL_SIZE,
    materialKeys: [...MATERIAL_KEYS],
  });
  const pal = createPalettes();

  const X0 = 6;
  const X1 = 141; // 136 vox = 6.80m
  const Z0 = 6;
  const Z1 = 77;  // 72 vox = 3.60m

  // 1. Coastal granite slipway foundation bed & shingle shoulders (y = 0..rampTopY(x))
  for (let x = X0; x <= X1; x += 1) {
    const topY = rampTopY(x);
    for (let z = Z0; z <= Z1; z += 1) {
      const distCenterZ = Math.abs(z - CZ);
      const isShoulder = distCenterZ >= 28;
      for (let y = 0; y <= topY; y += 1) {
        if (y === topY) {
          if (isShoulder && hash2(x >> 1, z >> 1, 7) > 0.35) {
            g.set(x, y, z, pal.sand(x, y, z), 'sand');
          } else {
            g.set(x, y, z, x > 110 ? pal.stoneWet(x, y, z) : pal.stone(x, y, z), 'stone');
          }
        } else {
          const wet = x > 105 && y <= 4;
          g.set(x, y, z, wet ? pal.stoneWet(x, y, z) : pal.stone(x, y, z), 'stone');
        }
      }
      // Subtle moss pockets along damp lower waterfront edge (+X)
      if (x >= 122 && distCenterZ >= 22 && hash2(x, z, 53) > 0.80) {
        g.set(x, topY, z, pal.moss(x, topY, z), 'foliage');
      }
    }
  }
  // Low dressed stone side curb edging along slipway flanks (-Z/+Z)
  for (let x = X0; x <= X1; x += 1) {
    const ty = rampTopY(x);
    g.box(x, ty, Z0, x, ty + 1, Z0 + 2, pal.ashlar, 'ashlar');
    g.box(x, ty, Z1 - 2, x, ty + 1, Z1, pal.ashlar, 'ashlar');
  }

  // Heavy transverse oak sleeper ties + longitudinal twin launch skidways
  for (let x = 14; x <= 134; x += 9) {
    const ty = rampTopY(x);
    g.box(x - 1, ty, CZ - 24, x + 2, ty + 2, CZ + 24, pal.oakTar, 'timber');
    g.box(x - 1, ty + 1, CZ - 25, x + 2, ty + 2, CZ - 25, pal.endgrain, 'endgrain');
    g.box(x - 1, ty + 1, CZ + 25, x + 2, ty + 2, CZ + 25, pal.endgrain, 'endgrain');
    // Iron dog-spikes anchoring ties
    for (const sz of [CZ - 18, CZ + 18]) {
      g.box(x, ty + 2, sz, x + 1, ty + 3, sz + 1, pal.iron, 'iron');
    }
  }
  for (let x = 10; x <= 138; x += 1) {
    const ty = rampTopY(x);
    for (const sz of [CZ - 12, CZ + 12]) {
      g.box(x, ty + 1, sz - 1, x, ty + 3, sz + 1, pal.oakMid, 'timber');
    }
    // Central keel-track crib runner
    g.box(x, ty + 1, CZ - 3, x, ty + 3, CZ + 3, pal.oakDark, 'timber');
  }

  // 2. Half-built ship's curved keel, stempost, sternpost & transom
  // Notched oak keel blocks seated solidly from sleeper track up to curved keel underside
  for (let x = 24; x <= 106; x += 10) {
    const ty = rampTopY(x) + 3;
    const { keelY } = hullStation(x);
    if (keelY >= ty) {
      g.box(x - 2, ty - 1, CZ - 5, x + 2, keelY + 1, CZ + 5, pal.oakDark, 'timber');
      g.box(x - 2, ty - 1, CZ - 4, x + 2, ty + 1, CZ + 4, pal.oakTar, 'timber');
      g.box(x - 2, keelY - 1, CZ - 5, x + 2, keelY, CZ - 5, pal.iron, 'iron');
      g.box(x - 2, keelY - 1, CZ + 5, x + 2, keelY, CZ + 5, pal.iron, 'iron');
    }
  }
  // Heavy curved keel spine & keelson
  for (let x = 22; x <= 116; x += 1) {
    const { keelY } = hullStation(x);
    g.box(x, keelY - 1, CZ - 2, x, keelY + 3, CZ + 2, pal.oakTar, 'timber');
    g.box(x, keelY + 3, CZ - 1, x, keelY + 5, CZ + 1, pal.oakDark, 'timber');
    if (x % 8 === 0) {
      // Iron keel bolts
      g.box(x, keelY + 4, CZ - 2, x + 1, keelY + 5, CZ + 2, pal.iron, 'iron');
    }
  }
  // Soaring curved bow stempost rising dramatically at +X (x = 114..128)
  const bowBase = hullStation(116);
  drawBeam(g, [113, bowBase.keelY + 1, CZ], [122, bowBase.keelY + 14, CZ], 2.0, 1.8, pal.oakTar, 'timber');
  drawBeam(g, [122, bowBase.keelY + 14, CZ], [128, bowBase.topY + 10, CZ], 1.8, 1.6, pal.oakDark, 'timber');
  // Brass forefoot/stem draught strip accent
  drawBeam(g, [119, bowBase.keelY + 8, CZ], [129, bowBase.topY + 8, CZ], 0.9, 0.85, pal.brass, 'brass');
  // Sternpost & open transom wing frame at -X (x = 22)
  const sternSt = hullStation(22);
  drawBeam(g, [22, sternSt.keelY, CZ], [19, sternSt.topY + 3, CZ], 2.0, 1.8, pal.oakTar, 'timber');
  drawBeam(g, [19, sternSt.topY + 2, CZ - 12], [19, sternSt.topY + 2, CZ + 12], 1.5, 1.5, pal.oakMid, 'timber');
  drawBeam(g, [20, sternSt.keelY + 4, CZ], [19, sternSt.topY + 2, CZ - 12], 1.4, 1.3, pal.oakFresh, 'timber');
  drawBeam(g, [20, sternSt.keelY + 4, CZ], [19, sternSt.topY + 2, CZ + 12], 1.4, 1.3, pal.oakFresh, 'timber');
  // Stern knee brace anchored solidly to slipway keel track
  drawBeam(g, [18, rampTopY(18) + 2, CZ], [20, sternSt.keelY + 6, CZ], 1.6, 1.4, pal.oakDark, 'timber');

  // 3. Twelve pairs of graduated sweeping skeletal oak hull ribs (all >= 2 vox thick!)
  const ribStations = [];
  for (let x = 26; x <= 108; x += 7.45) {
    ribStations.push(Math.round(x));
  }
  const ribCurvePoint = (st, s, u) => {
    const bilgeFlare = Math.pow(Math.sin(Math.min(1, u * 1.15) * Math.PI * 0.5), 0.62);
    const tumble = u > 0.78 ? (u - 0.78) * 0.25 : 0;
    const zOff = s * st.halfBeam * (bilgeFlare - tumble);
    const yOff = st.keelY + 1 + (st.topY - st.keelY) * u;
    return [zOff, yOff];
  };

  for (let i = 0; i < ribStations.length; i += 1) {
    const rx = ribStations[i];
    const st = hullStation(rx);
    const ribColor = i % 2 === 0 ? pal.oakFresh : pal.oakMid;
    const segs = 12;
    for (const s of [-1, 1]) {
      for (let k = 0; k < segs; k += 1) {
        const u0 = k / segs;
        const u1 = (k + 1) / segs;
        const [z0, y0] = ribCurvePoint(st, s, u0);
        const [z1, y1] = ribCurvePoint(st, s, u1);
        drawBeam(g, [rx, y0, CZ + z0], [rx, y1, CZ + z1], 1.25, 1.15, ribColor, 'timber');
      }
      // Pale freshly-sawn endgrain cap on top of every rib horn
      const [zt, yt] = ribCurvePoint(st, s, 1.0);
      g.box(rx - 1, Math.round(yt), Math.round(CZ + zt) - 1, rx + 1, Math.round(yt) + 1, Math.round(CZ + zt) + 1, pal.endgrain, 'endgrain');
    }
    // Cross-spall tie beam across alternate upper hull ribs (true shipyard bracing!)
    if (i % 2 === 1 && st.halfBeam > 10) {
      const [zl, yl] = ribCurvePoint(st, -1, 0.86);
      const [zr, yr] = ribCurvePoint(st, 1, 0.86);
      drawBeam(g, [rx, yl, CZ + zl], [rx, yr, CZ + zr], 1.1, 1.1, pal.oakMid, 'timber');
    }
    // Diagonal poppet prop shores anchoring hull bilges down to slipway sleepers
    if (i === 1 || i === 4 || i === 7 || i === 10) {
      const [zm, ym] = ribCurvePoint(st, -1, 0.42);
      const [zp, yp] = ribCurvePoint(st, 1, 0.42);
      const footY = rampTopY(rx) + 2;
      drawBeam(g, [rx, footY, CZ - 23], [rx, ym, CZ + zm], 1.25, 1.15, pal.oakDark, 'timber');
      drawBeam(g, [rx, footY, CZ + 23], [rx, yp, CZ + zp], 1.25, 1.15, pal.oakDark, 'timber');
    }
  }

  // Partially planked lower garboard & bilge strakes (staggered lengths for authentic in-progress look!)
  for (let strake = 0; strake < 5; strake += 1) {
    const uStr = 0.08 + strake * 0.085;
    const xStart = 22 + strake * 3;
    const xEndPort = 98 - strake * 9;
    const xEndStbd = 88 - strake * 11;
    for (const s of [-1, 1]) {
      const xEnd = s < 0 ? xEndPort : xEndStbd;
      const pCol = strake === 0 ? pal.oakTar : strake % 2 === 0 ? pal.oakMid : pal.oakFresh;
      for (let x = xStart; x <= xEnd; x += 1) {
        const st = hullStation(x);
        const [zA, yA] = ribCurvePoint(st, s, uStr);
        const [zB, yB] = ribCurvePoint(st, s, uStr + 0.082);
        drawBeam(g, [x, yA, CZ + zA + s * 1.1], [x, yB, CZ + zB + s * 1.1], 1.0, 1.0, pCol, 'timber');
        // Iron trunnel heads along strake crossing ribs
        if (Math.abs(x % 7) === 0 && strake >= 1) {
          g.set(x, Math.round((yA + yB) * 0.5), Math.round(CZ + (zA + zB) * 0.5 + s * 1.8), pal.iron(x, Math.round(yA), CZ), 'iron');
        }
      }
      // Show exposed sawn plank ends stepping at the unfinished edge
      const stEnd = hullStation(xEnd);
      const [zE, yE] = ribCurvePoint(stEnd, s, uStr + 0.04);
      g.box(xEnd, Math.round(yE) - 1, Math.round(CZ + zE + s) - 1, xEnd + 1, Math.round(yE) + 1, Math.round(CZ + zE + s) + 1, pal.endgrain, 'endgrain');
    }
  }

  // Longitudinal sheer ribband batten holding upper ribs true during build
  for (const s of [-1, 1]) {
    for (let x = 23; x <= 112; x += 2) {
      const st0 = hullStation(x);
      const st1 = hullStation(Math.min(114, x + 2));
      const [z0, y0] = ribCurvePoint(st0, s, 0.94);
      const [z1, y1] = ribCurvePoint(st1, s, 0.94);
      drawBeam(g, [x, y0, CZ + z0 + s * 1.1], [Math.min(114, x + 2), y1, CZ + z1 + s * 1.1], 0.98, 0.98, pal.oakFresh, 'timber');
    }
  }

  // 4. Braced timber shipyard scaffolds flanking midships (-Z rear tall tier & +Z lower front tier)
  const buildScaffoldBay = (xs, zInner, zOuter, deckHeights, addLadder = false) => {
    for (let i = 0; i < xs.length; i += 1) {
      const sx = xs[i];
      const baseY = rampTopY(sx);
      const topPostY = deckHeights[deckHeights.length - 1] + 15;
      for (const sz of [zInner, zOuter]) {
        g.box(sx - 1, 0, sz - 1, sx + 1, topPostY, sz + 1, pal.oakDark, 'timber');
        g.box(sx - 2, baseY, sz - 2, sx + 2, baseY + 2, sz + 2, pal.iron, 'iron');
      }
      // Cross ledger beams connecting inner & outer standards
      for (const dy of deckHeights) {
        drawBeam(g, [sx, dy, zInner], [sx, dy, zOuter], 1.2, 1.2, pal.oakDark, 'timber');
      }
      // Diagonal side sway brace
      drawBeam(g, [sx, baseY + 3, zOuter], [sx, deckHeights[0] + 6, zInner], 1.0, 1.0, pal.oakMid, 'timber');
    }
    // Longitudinal ledger rails, planked decking & X-bracing between bays
    for (let i = 0; i < xs.length - 1; i += 1) {
      const ax = xs[i];
      const bx = xs[i + 1];
      for (const dy of deckHeights) {
        g.box(ax, dy, Math.min(zInner, zOuter) - 1, bx, dy + 1, Math.max(zInner, zOuter) + 1, pal.oakDeck, 'timber');
        g.box(ax, dy, zOuter - 1, bx, dy + 1, zOuter + 1, pal.oakMid, 'timber');
        // Safety handrail at outer scaffold edge
        drawBeam(g, [ax, dy + 13, zOuter], [bx, dy + 13, zOuter], 1.05, 1.05, pal.oakFresh, 'timber');
      }
      // Bold X-brace on outer face
      const by0 = rampTopY(ax) + 3;
      const by1 = deckHeights[0] - 1;
      drawBeam(g, [ax, by0, zOuter], [bx, by1, zOuter], 0.98, 0.98, pal.oakMid, 'timber');
      drawBeam(g, [bx, by0, zOuter], [ax, by1, zOuter], 0.98, 0.98, pal.oakMid, 'timber');
    }
    if (addLadder) {
      const lx = xs[xs.length - 1] - 6;
      const lz = zOuter + (zOuter > CZ ? 3 : -3);
      const ly0 = rampTopY(lx);
      const ly1 = deckHeights[deckHeights.length - 1] + 5;
      drawBeam(g, [lx - 3, ly0, lz], [lx - 3, ly1, zOuter], 1.05, 1.05, pal.oakMid, 'timber');
      drawBeam(g, [lx + 3, ly0, lz], [lx + 3, ly1, zOuter], 1.05, 1.05, pal.oakMid, 'timber');
      for (let k = 0; k < 6; k += 1) {
        const t = (k + 0.6) / 6.2;
        const ry = ly0 + (ly1 - ly0) * t;
        const rz = lz + (zOuter - lz) * t;
        drawBeam(g, [lx - 3, ry, rz], [lx + 3, ry, rz], 0.95, 0.95, pal.oakFresh, 'timber');
      }
    }
  };

  // Port (-Z) tall 2-tier master scaffold peaking at y = 67 (~3.35m -> 3.4m target!)
  buildScaffoldBay([36, 62, 88], CZ - 24, CZ - 34, [28, 50], true);
  // Starboard (+Z) compact 1-tier carpenter scaffold keeping hull ribs open from the front 3/4 view!
  buildScaffoldBay([42, 72], CZ + 25, CZ + 34, [26], false);

  // Small brass shipwright's work-lantern hanging from rear scaffold corner post
  g.box(88, 63, CZ - 34, 88, 66, CZ - 31, pal.forged, 'forged_metal');
  g.box(87, 57, CZ - 32, 89, 61, CZ - 30, (x, y, z) => ((y & 1) === 0 ? 0xffcf5a : 0xffe492), 'emissive_rune');
  g.box(86, 56, CZ - 33, 90, 57, CZ - 29, pal.brass, 'brass');
  g.box(86, 61, CZ - 33, 90, 62, CZ - 29, pal.brass, 'brass');

  // Folded green canvas weather-tarp draped over right rail of rear scaffold (2 vox thick)
  g.box(63, 63, CZ - 35, 76, 64, CZ - 33, pal.tarp, 'fabric');
  g.box(63, 55, CZ - 35, 76, 63, CZ - 34, pal.tarp, 'fabric');
  // Seasoned shipwright knee-plank bundle & spare rope resting on rear upper scaffold deck (y=52)
  g.box(40, 52, CZ - 31, 58, 55, CZ - 26, pal.oakFresh, 'timber');
  g.box(40, 52, CZ - 31, 41, 55, CZ - 26, pal.endgrain, 'endgrain');
  g.box(57, 52, CZ - 31, 58, 55, CZ - 26, pal.endgrain, 'endgrain');
  g.box(48, 52, CZ - 31, 49, 55, CZ - 26, pal.iron, 'iron');
  for (let dy = 0; dy <= 1; dy += 1) {
    for (let dz = -3; dz <= 3; dz += 1) {
      for (let dx = -3; dx <= 3; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= 3.0 && d >= 1.1) {
          g.set(78 + dx, 52 + dy, CZ - 29 + dz, pal.rope(78 + dx, 52 + dy, CZ - 29 + dz), 'thatch');
        }
      }
    }
  }

  // 5. Stacked seasoned oak planks on cross-dunnage stickers (-X/+Z apron)
  const stX0 = 8;
  const stZ0 = CZ + 20;
  const stY0 = rampTopY(20);
  // Solid stone/timber crib base grounded under slope
  for (let x = stX0; x <= stX0 + 26; x += 1) {
    const fy = rampTopY(x);
    g.box(x, fy, stZ0 - 2, x, stY0 + 1, stZ0 + 12, pal.oakDark, 'timber');
  }
  for (let layer = 0; layer < 4; layer += 1) {
    const ly = stY0 + 2 + layer * 3;
    const len = 26 - layer * 2;
    // Cross dunnage sticker battens
    g.box(stX0 + 3, ly - 1, stZ0, stX0 + 4, ly - 1, stZ0 + 10, pal.oakDark, 'timber');
    g.box(stX0 + 18, ly - 1, stZ0, stX0 + 19, ly - 1, stZ0 + 10, pal.oakDark, 'timber');
    // Seasoned plank boards + bright cut endgrain ends
    g.box(stX0, ly, stZ0, stX0 + len, ly + 1, stZ0 + 10, layer % 2 === 0 ? pal.oakFresh : pal.oakMid, 'timber');
    g.box(stX0, ly, stZ0, stX0, ly + 1, stZ0 + 10, pal.endgrain, 'endgrain');
    g.box(stX0 + len, ly, stZ0, stX0 + len, ly + 1, stZ0 + 10, pal.endgrain, 'endgrain');
  }
  // Coiled hemp rigging rope resting solidly atop plank stack (top plank y = stY0 + 12)
  for (let dy = 0; dy <= 2; dy += 1) {
    const r = 3.5 - dy * 0.4;
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dx = -4; dx <= 4; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r && d >= 1.2) {
          g.set(16 + dx, stY0 + 13 + dy, stZ0 + 5 + dz, pal.rope(16 + dx, stY0 + 13 + dy, stZ0 + 5 + dz), 'thatch');
        }
      }
    }
  }

  // Tool crate on starboard scaffold deck (+Z)
  g.box(48, 27, CZ + 26, 58, 33, CZ + 32, pal.oakFresh, 'timber');
  g.box(48, 27, CZ + 26, 58, 28, CZ + 32, pal.iron, 'iron');
  g.box(48, 32, CZ + 26, 58, 33, CZ + 32, pal.iron, 'iron');

  // 6. Hanging pitch-cauldron tripod frame (+X/+Z bow corner, DRY hollow kettle, zero fluids!)
  const potX = 118;
  const potZ = CZ + 23;
  const potGround = rampTopY(potX);
  const apexY = potGround + 40;

  // Stone-ringed glowing oak-ember firepit directly beneath empty cauldron
  for (let s = 0; s < 18; s += 1) {
    const a = (s / 18) * Math.PI * 2;
    const rx = Math.round(potX + Math.cos(a) * 6.5);
    const rz = Math.round(potZ + Math.sin(a) * 6.5);
    g.box(rx - 1, potGround, rz - 1, rx + 1, potGround + 3, rz + 1, pal.ashlar, 'ashlar');
  }
  g.box(potX - 4, potGround, potZ - 4, potX + 4, potGround + 2, potZ + 4, pal.oakTar, 'timber');
  g.box(potX - 3, potGround + 2, potZ - 3, potX + 3, potGround + 2, potZ + 3, pal.ember, 'emissive_rune');

  // 3 stout forged-iron/oak tripod legs meeting cleanly at apex collar
  const legs = [
    [potX - 11, potGround, potZ - 8],
    [potX + 11, potGround, potZ - 8],
    [potX, potGround, potZ + 11],
  ];
  for (const [lx, ly, lz] of legs) {
    drawBeam(g, [lx, 0, lz], [lx, ly + 1, lz], 1.6, 1.4, pal.stone, 'stone');
    drawBeam(g, [lx, ly, lz], [potX, apexY, potZ], 1.35, 1.15, pal.oakDark, 'timber');
    g.box(lx - 1, ly, lz - 1, lx + 1, ly + 2, lz + 1, pal.iron, 'iron');
  }
  // Iron apex ring + thick suspension chain (2 vox thick for LOD1!)
  g.box(potX - 2, apexY - 2, potZ - 2, potX + 2, apexY + 2, potZ + 2, pal.forged, 'forged_metal');
  drawBeam(g, [potX, apexY - 1, potZ], [potX, potGround + 16, potZ], 1.05, 1.05, pal.forged, 'forged_metal');
  // Cross handle bail bridging chain to cauldron ears
  drawBeam(g, [potX - 6, potGround + 15, potZ], [potX, potGround + 21, potZ], 1.0, 1.0, pal.forged, 'forged_metal');
  drawBeam(g, [potX + 6, potGround + 15, potZ], [potX, potGround + 21, potZ], 1.0, 1.0, pal.forged, 'forged_metal');

  // DRY hollow cast-iron pitch cauldron shell (zero oil/water/magma!)
  for (let dy = 0; dy <= 9; dy += 1) {
    const t = dy / 9;
    const outerR = 4.2 + Math.sin(t * Math.PI) * 2.2 + (dy === 9 ? 0.8 : 0);
    const innerR = dy <= 2 ? 0 : outerR - 1.8;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= outerR && d >= innerR) {
          g.set(potX + dx, potGround + 8 + dy, potZ + dz, dy === 9 ? pal.iron(potX + dx, potGround + 8 + dy, potZ + dz) : pal.forged(potX + dx, potGround + 8 + dy, potZ + dz), dy === 9 ? 'iron' : 'forged_metal');
        }
      }
    }
  }
  // Long-handled wooden caulking paddle leaning stably from firepit rim up to tripod leg
  drawBeam(g, [potX + 7, potGround + 1, potZ + 5], [potX + 4, potGround + 22, potZ + 2], 0.95, 0.95, pal.oakMid, 'timber');
  g.box(potX + 6, potGround + 1, potZ + 4, potX + 8, potGround + 6, potZ + 6, pal.oakTar, 'timber');

  const pruned = g.pruneFloatingVoxels({ policy: 'ground' });
  const lod1Pruned = g.downsample(2).pruneFloatingVoxels({ policy: 'ground' }).pruned;
  g._lastPrunedCount = pruned.pruned;
  g._lastLod1PrunedCount = lod1Pruned;
  return g;
}

export function buildAtomicBuffers(ctx = {}) {
  const g = buildGrid();
  const lodLevel = Number.isInteger(ctx?.lodLevel) ? Math.max(0, Math.min(2, ctx.lodLevel)) : 0;
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;
  const meshed = g.meshWithBakedAO({
    lodStep,
    aoStrength: 1.0,
    heightGroundShade: 0.11,
    pivotOrigin: 'feet_bottom_center',
  });
  return {
    buffers: meshed.buffers,
    bounds: meshed.bounds,
    stats: {
      ...meshed.stats,
      prunedFloatingVoxels: g._lastPrunedCount ?? 0,
      lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
    },
    voxelGrid: g,
  };
}

export function build(idOrCtx = entryId, ctxArg = {}) {
  const ctx = (idOrCtx && typeof idOrCtx === 'object' && !Array.isArray(idOrCtx)) ? idOrCtx : (ctxArg || {});
  const g = buildGrid();
  const handle = finish(entryId, g, ctx, {
    interactionSockets,
    atomicSpec,
    groundOffsetY: 0,
  });
  handle.stats = Object.freeze({
    ...handle.stats,
    prunedFloatingVoxels: g._lastPrunedCount ?? 0,
    lod1PrunedFloatingVoxels: g._lastLod1PrunedCount ?? 0,
  });
  handle.buildAtomicBuffers = () => buildAtomicBuffers(ctx);
  return handle;
}

export const buildVisual = build;

export default Object.freeze({
  entryId,
  spec,
  interactionSockets,
  atomicSpec,
  fluidContainers,
  fluidSources,
  build,
  buildVisual,
  buildAtomicBuffers,
});
