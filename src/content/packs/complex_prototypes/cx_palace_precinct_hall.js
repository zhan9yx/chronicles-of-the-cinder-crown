/**
 * @file src/content/packs/complex_prototypes/cx_palace_precinct_hall.js
 * Pack: pack_cx_complex_prototypes
 * Imperial palace audience hall standard structural bay (8m x 4m x 8m, tileable
 * four-way open module): inlaid white-and-grey marble floor with gilt border channels,
 * four monumental corner columns with stepped stone plinths, vermilion-and-charcoal
 * shafts and gilded capitals, four open perimeter transverse arches, diagonal crossed
 * stone vault ribs, and a recessed stepped coffered caisson ceiling across three native
 * LOD resolutions.
 */

import { grid, paint } from '../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../core/VoxelCraftKernel.js';
import { wallFrame, steppedPier } from '../../../core/ArchitecturalRelief.js';

const ID = 'cx_palace_precinct_hall';

const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_hall_bay_north',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.4 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -3.2 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: -2.0 }), yaw: 0 }),
  }),
  Object.freeze({
    id: 'sock_hall_bay_south',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.4 }), yaw: 0 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 3.2 }), yaw: 0 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 2.0 }), yaw: Math.PI }),
  }),
  Object.freeze({
    id: 'sock_hall_bay_east',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 2.4, y: 0.2, z: 0.0 }), yaw: Math.PI * 0.5 }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 3.2, y: 0.2, z: 0.0 }), yaw: Math.PI * 0.5 }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 2.0, y: 0.2, z: 0.0 }), yaw: -Math.PI * 0.5 }),
  }),
  Object.freeze({
    id: 'sock_hall_center_medallion',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.0 }), yaw: Math.PI }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 0.4 }), yaw: Math.PI }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0.0, y: 0.2, z: 1.2 }), yaw: 0 }),
  }),
]);

const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({ id: 'port_hall_bay_north', kind: 'door', socket: 'sock_hall_bay_north', at: Object.freeze([0.0, 0.2, -3.7]) }),
    Object.freeze({ id: 'port_hall_bay_south', kind: 'door', socket: 'sock_hall_bay_south', at: Object.freeze([0.0, 0.2, 3.7]) }),
    Object.freeze({ id: 'port_hall_bay_east', kind: 'door', socket: 'sock_hall_bay_east', at: Object.freeze([3.7, 0.2, 0.0]) }),
    Object.freeze({
      id: 'port_hall_center_medallion',
      kind: 'display',
      socket: 'sock_hall_center_medallion',
      at: Object.freeze([0.0, 0.2, 0.0]),
      accepts: Object.freeze(['artifact']),
      clearanceM: Object.freeze([0.6, 0.6, 0.6]),
    }),
  ]),
});

const roomKit = Object.freeze({
  slots: Object.freeze([
    Object.freeze({ id: 'plan', kind: 'plan', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([8, 4, 8]), options: Object.freeze(['primary_plan']) }),
    Object.freeze({ id: 'finish_trim', kind: 'wall', at: Object.freeze([0, 0, 0]), yaw: 0, sizeM: Object.freeze([2, 2, 0.25]), options: Object.freeze(['trim_standard']) }),
  ]),
  variants: Object.freeze([
    Object.freeze({
      id: 'primary_plan',
      kind: 'plan',
      use: 'landmark',
      rooms: Object.freeze([
        Object.freeze({ roomId: 'main_zone', floorId: 0, kind: 'hall', x: 0, z: 0, hx: 3.5, hz: 3.5, floorY: 0, ceiling: 3.5 }),
      ]),
      connectors: Object.freeze([]),
      targets: Object.freeze([
        Object.freeze({ id: 'primary_focus', kind: 'room', at: Object.freeze([0, 0, 0]) }),
      ]),
      parts: Object.freeze([
        Object.freeze({ id: 'finish_trim', roomId: 'main_zone' }),
      ]),
    }),
    Object.freeze({ id: 'trim_standard', kind: 'wall', material: 'ashlar' }),
  ]),
});

export const complexMeta = Object.freeze({
  planId: 'palace_precinct',
  revision: 1,
  moduleId: 'hall',
  interfaceId: 'hall',
  sizeM: Object.freeze([8, 4, 8]),
  portals: Object.freeze([
    Object.freeze({
      face: '+X',
      centerM: Object.freeze([4, 1.8, 0]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'hall_bay',
    }),
    Object.freeze({
      face: '-X',
      centerM: Object.freeze([-4, 1.8, 0]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'hall_bay',
    }),
    Object.freeze({
      face: '+Z',
      centerM: Object.freeze([0, 1.8, 4]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'hall_bay',
    }),
    Object.freeze({
      face: '-Z',
      centerM: Object.freeze([0, 1.8, -4]),
      widthM: 5.0,
      heightM: 3.4,
      role: 'hall_bay',
    }),
  ]),
  walkSurfaces: Object.freeze(['audience_hall_marble_floor']),
});

function clampInt(v, lo, hi) {
  const n = Math.floor(v);
  return n < lo ? lo : n > hi ? hi : n;
}

/**
 * Builds the 8m x 4m x 8m four-way open palace audience hall bay at the requested LOD.
 * LOD0: 80x40x80 @ 0.10m, LOD1: 40x20x40 @ 0.20m, LOD2: 32x16x32 @ 0.25m.
 */
function build(options = {}) {
  const rawLod = options?.lod ?? options?.lodLevel ?? 0;
  const lod = rawLod >= 2 ? 2 : rawLod >= 1 ? 1 : 0;
  const vs = lod === 0 ? 0.1 : lod === 1 ? 0.2 : 0.25;
  const W = Math.round(8 / vs);
  const H = Math.round(4 / vs);
  const D = Math.round(8 / vs);

  const g = grid(W, H, D, vs);

  const pal = {
    // Polished palace marble floor, carved plinths & limestone vault ribs
    marbleWhite: paint('ashlar', 0xe6e1d8),
    marbleIvory: paint('ashlar', 0xd6cfc2),
    marbleGrey: paint('ashlar', 0x9fa3a8),
    marbleDark: paint('ashlar', 0x52575e),
    stonePlinth: paint('ashlar', 0x7b7e82),
    stoneRib: paint('ashlar', 0xc9c2b4),

    // Vermilion imperial lacquer columns & coffered caisson beams
    lacquerRed: paint('timber', 0x8f221d),
    lacquerDeep: paint('timber', 0x631512),
    charcoalColumn: paint('ashlar', 0x3b3f47),

    // Coffered ceiling plaster & deep royal indigo caisson panels
    cofferPlaster: paint('plaster', 0xded3be),
    cofferIndigo: paint('plaster', 0x263954),
    cofferTeal: paint('plaster', 0x2b5457),

    // Gilded bronze capitals, collar rings, floor inlay & caisson bosses
    goldMain: paint('metal', 0xd4a437),
    goldBright: paint('metal', 0xf2cf66),
    bronzeDark: paint('metal', 0x6b5222),
  };

  const toX = (xm) => clampInt(Math.round((xm + 4) / vs), 0, W);
  const toY = (ym) => clampInt(Math.round(ym / vs), 0, H);
  const toZ = (zm) => clampInt(Math.round((zm + 4) / vs), 0, D);

  function boxM(x0, y0, z0, x1, y1, z1, color, mat = 1) {
    const ix0 = clampInt(toX(x0), 0, W - 1);
    const ix1 = clampInt(toX(x1) - 1, 0, W - 1);
    const iy0 = clampInt(toY(y0), 0, H - 1);
    const iy1 = clampInt(toY(y1) - 1, 0, H - 1);
    const iz0 = clampInt(toZ(z0), 0, D - 1);
    const iz1 = clampInt(toZ(z1) - 1, 0, D - 1);
    if (ix1 < ix0 || iy1 < iy0 || iz1 < iz0) return;
    g.box(ix0, iy0, iz0, ix1, iy1, iz1, color, mat);
  }

  if (lod === 2) {
    // Lean LOD2 open audience hall bay on 32x16x32 @ 0.25m (exact 8x4x8m, bufMinY === 0, single material).
    // Floor sits at y = 0.25m (within 0.05m of LOD0/1 0.20m), corner piers are 1.25m square leaving
    // 5.50m x 3.25m unobstructed portals across all four 5.0m x 3.4m hall_bay openings.
    boxM(-4.0, 0.0, -4.0, 4.0, 0.25, 4.0, 0xe6e1d8, 1);
    boxM(-2.75, 0.0, -2.75, 2.75, 0.25, 2.75, 0xd6cfc2, 1);
    for (const [x0, x1] of [[-4.0, -2.75], [2.75, 4.0]]) {
      for (const [z0, z1] of [[-4.0, -2.75], [2.75, 4.0]]) {
        boxM(x0, 0.25, z0, x1, 0.75, z1, 0x7b7e82, 1);
        boxM(x0, 0.75, z0, x1, 3.0, z1, 0x8f221d, 1);
        boxM(x0, 3.0, z0, x1, 3.5, z1, 0xd4a437, 1);
      }
    }
    boxM(-4.0, 3.5, -4.0, 4.0, 4.0, 4.0, 0x7b7e82, 1);
  } else {

  // 1. Grounded 8m x 8m Inlaid White-and-Grey Marble Floor with Gold Border Strips (y = 0..0.2m)
  const floorTopY = Math.max(0, toY(0.2) - 1);
  for (let iz = 0; iz < D; iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    const az = Math.abs(zm);
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const ax = Math.abs(xm);
      const maxA = Math.max(ax, az);
      const manhattan = ax + az;

      let floorFn;
      let mat = 1;

      const isOuterGold =
        (maxA >= 2.65 && maxA <= 2.82) ||
        (Math.abs(manhattan - 2.4) <= 0.12 && maxA <= 2.45);
      const isDarkBand =
        (maxA >= 2.82 && maxA <= 3.05) ||
        (maxA >= 3.85);
      const isCenterMedallion = manhattan <= 1.25;

      if (isOuterGold) {
        floorFn = pal.goldMain;
      } else if (isDarkBand) {
        floorFn = pal.marbleDark;
      } else if (isCenterMedallion) {
        const ring = Math.floor(manhattan / 0.42);
        floorFn = (ring & 1) === 0 ? pal.marbleWhite : pal.marbleGrey;
      } else {
        const tu = Math.floor((xm + 4) / 0.8);
        const tv = Math.floor((zm + 4) / 0.8);
        floorFn = ((tu + tv) & 1) === 0 ? pal.marbleWhite : pal.marbleIvory;
        if (((tu + tv) & 3) === 3) floorFn = pal.marbleGrey;
      }

      for (let iy = 0; iy <= floorTopY; iy += 1) {
        if (iy === 0 && floorTopY > 0) {
          g.set(ix, iy, iz, pal.marbleDark(ix, iy, iz), 1);
        } else {
          g.set(ix, iy, iz, floorFn(ix, iy, iz), mat);
        }
      }
    }
  }

  // 2. Four Monumental Corner Columns with Stone Plinths, Vermilion/Charcoal Shafts & Gilded Capitals
  const colCenters = [
    [-3.4, -3.4],
    [3.4, -3.4],
    [-3.4, 3.4],
    [3.4, 3.4],
  ];

  for (const [cx, cz] of colCenters) {
    // Broad stepped carved stone plinth base (y = 0.2..0.72m)
    boxM(cx - 0.6, 0.2, cz - 0.6, cx + 0.6, 0.46, cz + 0.6, pal.stonePlinth, 1);
    boxM(cx - 0.52, 0.46, cz - 0.52, cx + 0.52, 0.62, cz + 0.52, pal.marbleGrey, 1);
    // Gilded bronze base torus ring (y = 0.62..0.74m)
    boxM(cx - 0.48, 0.62, cz - 0.48, cx + 0.48, 0.74, cz + 0.48, pal.goldMain, 1);

    // Octagonal/cylindrical vermilion lacquer & charcoal ribbed column shaft (y = 0.74..2.98m)
    const iyShaft0 = toY(0.74);
    const iyShaft1 = clampInt(toY(2.98) - 1, iyShaft0, H - 1);
    const ixC0 = clampInt(toX(cx - 0.46), 0, W - 1);
    const ixC1 = clampInt(toX(cx + 0.46) - 1, 0, W - 1);
    const izC0 = clampInt(toZ(cz - 0.46), 0, D - 1);
    const izC1 = clampInt(toZ(cz + 0.46) - 1, 0, D - 1);

    for (let iy = iyShaft0; iy <= iyShaft1; iy += 1) {
      const ym = (iy + 0.5) * vs;
      const isMidBand = ym >= 1.78 && ym <= 1.92;
      const isNeckBand = ym >= 2.84;
      for (let iz = izC0; iz <= izC1; iz += 1) {
        const dz = (iz + 0.5) * vs - 4 - cz;
        for (let ix = ixC0; ix <= ixC1; ix += 1) {
          const dx = (ix + 0.5) * vs - 4 - cx;
          const r = Math.hypot(dx, dz);
          if (r > 0.44) continue;
          if (isMidBand || isNeckBand) {
            g.set(ix, iy, iz, (isNeckBand ? pal.goldBright : pal.goldMain)(ix, iy, iz), 1);
          } else {
            const onCardinalRib =
              r > 0.34 && (Math.abs(dx) < 0.11 || Math.abs(dz) < 0.11);
            const fn = onCardinalRib
              ? pal.charcoalColumn
              : r > 0.36
                ? pal.lacquerRed
                : pal.lacquerDeep;
            g.set(ix, iy, iz, fn(ix, iy, iz), 1);
          }
        }
      }
    }

    // Flared carved stone & gilded imperial capital crown (y = 2.98..3.46m)
    boxM(cx - 0.5, 2.98, cz - 0.5, cx + 0.5, 3.14, cz + 0.5, pal.goldMain, 1);
    boxM(cx - 0.58, 3.14, cz - 0.58, cx + 0.58, 3.3, cz + 0.58, pal.lacquerRed, 1);
    boxM(cx - 0.6, 3.3, cz - 0.6, cx + 0.6, 3.46, cz + 0.6, pal.goldBright, 1);
  }

  // 3. Four Open Perimeter Transverse Stone Arches (+X, -X, +Z, -Z faces, y = 3.2..3.85m)
  // Keeps central 5.0m x 3.4m hall_bay portals completely open on all four sides
  const archSpanHalf = 2.85;
  const archSpringY = 3.12;
  const archRise = 0.52;

  // Along -Z and +Z faces (varying x)
  for (const [z0, z1] of [
    [-4.0, -3.45],
    [3.45, 4.0],
  ]) {
    const iz0 = clampInt(toZ(z0), 0, D - 1);
    const iz1 = clampInt(toZ(z1) - 1, 0, D - 1);
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const t = Math.min(1, Math.abs(xm) / archSpanHalf);
      const soffitY = archSpringY + archRise * (1 - t * t);
      const iyBot = clampInt(toY(soffitY), 0, H - 1);
      const iyTop = clampInt(toY(3.85) - 1, iyBot, H - 1);
      const isKeystone = Math.abs(xm) <= 0.24;

      for (let iy = iyBot; iy <= iyTop; iy += 1) {
        const isArchRib = iy <= iyBot + (lod === 0 ? 1 : 0);
        const fn = isKeystone && isArchRib
          ? pal.goldBright
          : isArchRib
            ? pal.stoneRib
            : pal.marbleIvory;
        const mat = 1;
        for (let iz = iz0; iz <= iz1; iz += 1) {
          g.set(ix, iy, iz, fn(ix, iy, iz), mat);
        }
      }
    }
  }

  // Along -X and +X faces (varying z)
  for (const [x0, x1] of [
    [-4.0, -3.45],
    [3.45, 4.0],
  ]) {
    const ix0 = clampInt(toX(x0), 0, W - 1);
    const ix1 = clampInt(toX(x1) - 1, 0, W - 1);
    for (let iz = 0; iz < D; iz += 1) {
      const zm = (iz + 0.5) * vs - 4;
      const t = Math.min(1, Math.abs(zm) / archSpanHalf);
      const soffitY = archSpringY + archRise * (1 - t * t);
      const iyBot = clampInt(toY(soffitY), 0, H - 1);
      const iyTop = clampInt(toY(3.85) - 1, iyBot, H - 1);
      const isKeystone = Math.abs(zm) <= 0.24;

      for (let iy = iyBot; iy <= iyTop; iy += 1) {
        const isArchRib = iy <= iyBot + (lod === 0 ? 1 : 0);
        const fn = isKeystone && isArchRib
          ? pal.goldBright
          : isArchRib
            ? pal.stoneRib
            : pal.marbleIvory;
        const mat = 1;
        for (let ix = ix0; ix <= ix1; ix += 1) {
          g.set(ix, iy, iz, fn(ix, iy, iz), mat);
        }
      }
    }
  }

  // 4. Crossed Diagonal Stone Vault Ribs & Recessed Stepped Coffered Caisson Ceiling (y = 3.2..4.0m)
  const diagMax = Math.hypot(3.4, 3.4);
  for (let iz = 0; iz < D; iz += 1) {
    const zm = (iz + 0.5) * vs - 4;
    const az = Math.abs(zm);
    for (let ix = 0; ix < W; ix += 1) {
      const xm = (ix + 0.5) * vs - 4;
      const ax = Math.abs(xm);
      const maxA = Math.max(ax, az);

      // Diagonal stone vault rib profile spanning corner-to-corner through (0, 0)
      const diagDist = Math.abs(ax - az) * 0.7071;
      const radial = Math.hypot(xm, zm);
      const onDiagRib = diagDist <= 0.26 && maxA <= 3.55;
      const onGoldFillet = diagDist <= 0.09 && maxA <= 3.3;

      if (onDiagRib) {
        const u = Math.min(1, radial / diagMax);
        const ribY = 3.2 + 0.5 * (1 - u * u);
        const iyRib0 = clampInt(toY(ribY), 0, H - 1);
        const iyRib1 = clampInt(toY(3.86) - 1, iyRib0, H - 1);
        for (let iy = iyRib0; iy <= iyRib1; iy += 1) {
          const isBottomFillet = iy === iyRib0 && onGoldFillet;
          const fn = isBottomFillet ? pal.goldMain : pal.stoneRib;
          g.set(ix, iy, iz, fn(ix, iy, iz), 1);
        }
      }

      // Stepped coffered caisson ceiling rings (recessed higher at center)
      let soffitLevelY = 3.74;
      let ceilingFn = pal.cofferPlaster;
      let ceilingMat = 1;

      if (maxA <= 1.05 && ax + az <= 1.48) {
        // Inner octagonal royal indigo caisson dome panel
        soffitLevelY = 3.82;
        ceilingFn = pal.cofferIndigo;
      } else if (maxA <= 1.25) {
        // Gilded octagonal caisson molding frame
        soffitLevelY = 3.68;
        ceilingFn = pal.goldMain;
      } else if (maxA <= 2.2) {
        // Mid coffered ceiling bays in deep teal-lacquer & crimson beams
        const isCrossBeam = ax <= 0.14 || az <= 0.14;
        soffitLevelY = isCrossBeam ? 3.66 : 3.76;
        ceilingFn = isCrossBeam ? pal.lacquerRed : pal.cofferTeal;
      } else if (maxA <= 2.42) {
        // Outer coffered crimson-and-gold perimeter beam ring
        soffitLevelY = 3.62;
        ceilingFn = pal.lacquerRed;
      } else {
        soffitLevelY = 3.72;
        ceilingFn = pal.cofferPlaster;
      }

      const iyCeil0 = clampInt(toY(soffitLevelY), 0, H - 1);
      const iyDeck0 = clampInt(toY(3.86), 0, H - 1);
      for (let iy = iyCeil0; iy < H; iy += 1) {
        if (iy >= iyDeck0) {
          // Solid structural upper stone deck spanning full 8m x 8m up to y = 4.0m
          g.set(ix, iy, iz, pal.stonePlinth(ix, iy, iz), 1);
        } else {
          g.set(ix, iy, iz, ceilingFn(ix, iy, iz), ceilingMat);
        }
      }
    }
  }

  // Central carved gilded ceiling boss rosette at the crossing of the diagonal vault ribs
  boxM(-0.42, 3.6, -0.42, 0.42, 3.82, 0.42, pal.goldBright, 1);
  boxM(-0.24, 3.5, -0.24, 0.24, 3.64, 0.24, pal.bronzeDark, 1);
  }

  if (lod === 0) {
    const proxy = {
      dimX: g.dimX,
      dimY: g.dimY,
      dimZ: g.dimZ,
      box(ax, ay, az, bx, by, bz, col) {
        const x0 = Math.max(0, Math.min(ax, bx));
        const x1 = Math.min(g.dimX - 1, Math.max(ax, bx));
        const y0 = Math.max(0, Math.min(ay, by));
        const y1 = Math.min(g.dimY - 1, Math.max(ay, by));
        const z0 = Math.max(0, Math.min(az, bz));
        const z1 = Math.min(g.dimZ - 1, Math.max(az, bz));
        for (let y = y0; y <= y1; y += 1) {
          for (let z = z0; z <= z1; z += 1) {
            for (let x = x0; x <= x1; x += 1) {
              if (g.get(x, y, z) !== 0) g.set(x, y, z, col, 1);
            }
          }
        }
      },
    };
    const stamp = wallFrame(proxy, 'rear', 5);
    steppedPier(stamp, {
      center: 6,
      base: 7,
      spring: 29,
      half: 2,
      stone: pal.stonePlinth,
      trim: pal.goldMain,
    });
  }

  options?.inspectGrid?.(g, 'root');

  const handle = buildCraftAssetHandle(ID, g, { lodLevel: 0 });
  handle.id = ID;
  handle.groundOffsetY = 0;
  handle.complexMeta = complexMeta;
  handle.kineticParts = [];
  handle.interactionSockets = interactionSockets;
  handle.atomicSpec = atomicSpec;
  handle.roomKit = roomKit;
  return handle;
}

export default Object.freeze({
  id: ID,
  name: '宫城正殿朝堂标准跨',
  pack: 'pack_cx_complex_prototypes',
  category: 'complex_prototype',
  groundOffsetY: 0,
  complexMeta,
  interactionSockets,
  atomicSpec,
  roomKit,
  build,
});
