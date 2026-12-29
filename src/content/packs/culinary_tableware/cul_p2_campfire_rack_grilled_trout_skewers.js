import { grid, paint, lathe, strand, finish } from '../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../core/authoring/PortDeclarations.js';

export const entryId = 'c5_cul_campfire_rack_grilled_trout_skewers';

export const spec = Object.freeze({
  id: entryId,
  name: '篝火烤鳟鱼串木架',
  category: 'furnishing',
  subCategory: 'camp_cooking_rack',
  voxelSizeMeters: 0.008,
  thermal: Object.freeze({ state: 'hot', foodSurfaceY: 0.36 }),
  serving: Object.freeze({ portions: 4, style: 'skewer_rack' }),
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'camp_grill_rack',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_campfire_trout_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.58 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.36, z: 0.14 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.64 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  displayPort('skewer_left', 'sock_campfire_trout_rack_front', [-0.14, 0.416, 0], [0.22, 0.18, 0.28], ['roast_platter', 'small_prop'], 'surface'),
  displayPort('skewer_right', 'sock_campfire_trout_rack_front', [0.14, 0.416, 0], [0.22, 0.18, 0.28], ['roast_platter', 'small_prop'], 'surface'),
);

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(76, 60, 48, spec.voxelSizeMeters);
  g.materialKeys = ['timber'];
  g._matIndexByKey = new Map([['timber', 1]]);
  const cx = 38;
  const cz = 24;

  // Cohesive material palettes (all hex > 0, no emissive or water channels)
  const stoneWarm = paint('ashlar', 0x7d766c);
  const stoneCool = paint('ashlar', 0x5f646b);
  const stoneMoss = paint('plaster', 0x6f7367);
  const ashBase = paint('plaster', 0x454549);
  const charWood = paint('timber', 0x262222);
  const birchWood = paint('timber', 0xd6cab3);
  const seasonWood = paint('timber', 0x8f6743);
  const handleWood = paint('timber', 0x73492b);
  const hempCord = paint('thatch', 0xb8945e);
  const forgedIron = paint('metal', 0x33363f);
  const troutSkin = paint('scale', 0xc77d36);
  const troutBack = paint('scale', 0x8a481c);

  // 1. Grounded dark grey ash bed inside the river-stone hearth (gy = 0..2)
  for (let z = cz - 14; z <= cz + 14; z++) {
    for (let x = cx - 20; x <= cx + 20; x++) {
      const nx = (x - cx) / 19.5;
      const nz = (z - cz) / 13.5;
      const d2 = nx * nx + nz * nz;
      if (d2 > 1.0) continue;
      const topY = d2 < 0.28 ? 2 : d2 < 0.72 ? 1 : 0;
      for (let y = 0; y <= topY; y++) {
        let col = ashBase(x, y, z);
        if (y === topY && ((x * 7 + z * 13) & 15) === 0) col = 0x66666b;
        else if (y === topY && ((x * 5 + z * 11) & 11) === 0) col = 0x2d2c30;
        g.set(x, y, z, col, 'soil');
      }
    }
  }

  // Tiny ash pebbles & soot flecks (LOD0 micro-detail, skipped in LOD1)
  if (!isLod1) {
    const ashPebbles = [
      [cx - 11, 2, cz - 4, 0x75747a],
      [cx - 7, 3, cz + 3, 0x5c5b61],
      [cx - 3, 3, cz - 6, 0x84838a],
      [cx + 4, 3, cz + 5, 0x6e6d73],
      [cx + 9, 2, cz - 3, 0x525157],
      [cx + 13, 2, cz + 2, 0x7a7980],
      [cx - 14, 1, cz + 5, 0x626168],
      [cx + 1, 3, cz + 1, 0x8a888f],
      [cx - 5, 2, cz + 8, 0x4b4a50],
      [cx + 8, 2, cz - 7, 0x727178],
      [cx - 9, 2, cz - 8, 0x646369],
      [cx + 12, 1, cz + 6, 0x59585e],
    ];
    for (const [px, py, pz, pcol] of ashPebbles) {
      g.set(px, py, pz, pcol, 'soil');
    }
  }

  // 2. Grounded oval ring of river stones around the hearth (flat bottom at gy = 0)
  const stoneCount = 14;
  for (let i = 0; i < stoneCount; i++) {
    const th = (i / stoneCount) * Math.PI * 2 + 0.14;
    const sx = cx + Math.cos(th) * 20.5;
    const sz = cz + Math.sin(th) * 14.5;
    const rx = 3.2 + (i % 3) * 0.55;
    const ry = 2.8 + ((i + 1) % 3) * 0.6;
    const rz = 2.9 + ((i + 2) % 3) * 0.45;
    const stoneFn = i % 3 === 0 ? stoneWarm : i % 3 === 1 ? stoneCool : stoneMoss;

    const x0 = Math.max(1, Math.floor(sx - rx));
    const x1 = Math.min(74, Math.ceil(sx + rx));
    const z0 = Math.max(1, Math.floor(sz - rz));
    const z1 = Math.min(46, Math.ceil(sz + rz));
    const y1 = Math.ceil(ry * 2);
    for (let z = z0; z <= z1; z++) {
      for (let x = x0; x <= x1; x++) {
        const dx = (x - sx) / rx;
        const dz = (z - sz) / rz;
        for (let y = 0; y <= y1; y++) {
          const dy = (y - ry * 0.72) / (ry * 1.12);
          if (dx * dx + dy * dy + dz * dz <= 1.0) {
            const c = y === 0 ? 0x45423d : stoneFn(x + i * 3, y, z);
            g.set(x, y, z, c, 'stone');
          }
        }
      }
    }
  }

  // 3. Cold charred logs arranged inside the hearth (NO flames, embers, or smoke)
  const charredLogs = [
    [[cx - 13, 3, cz - 5], [cx - 3, 5, cz - 1], [cx + 7, 8, cz + 4]],
    [[cx + 14, 3, cz - 4], [cx + 4, 6, cz + 1], [cx - 6, 9, cz + 5]],
    [[cx - 9, 3, cz + 7], [cx - 1, 5, cz + 2], [cx + 9, 7, cz - 5]],
    [[cx + 8, 2, cz + 7], [cx, 4, cz + 3], [cx - 10, 6, cz - 2]],
  ];
  for (let li = 0; li < charredLogs.length; li++) {
    const pts = charredLogs[li];
    strand(g, pts, charWood, 1.75);
    // Unburned dark brown outer bark ends and pale ash-dusted charred tips
    const start = pts[0];
    const end = pts[pts.length - 1];
    g.ellipsoid(start[0], start[1], start[2], 1.85, 1.65, 1.85, 0x4a3525);
    g.ellipsoid(end[0], end[1], end[2], 1.45, 1.35, 1.45, 0x5c5b60);
    if (!isLod1) {
      g.set(Math.round(end[0]), Math.round(end[1] + 1), Math.round(end[2]), 0x828188);
    }
  }

  // 4. Forked birch & forged-iron A-frame tripod legs grounded firmly at gy = 0
  const leftForkX = 12;
  const rightForkX = 64;
  const forkY = 49;

  for (const side of [-1, 1]) {
    const fx = side < 0 ? leftForkX : rightForkX;
    const outerFootX = side < 0 ? 5 : 71;

    // Front and back A-frame birch legs rising to the forked crotch
    strand(
      g,
      [
        [fx + side * 1, 0, 8],
        [fx + side * 0.5, 24, 16],
        [fx, forkY, cz],
        [fx - side * 1, 55, cz + 3],
      ],
      birchWood,
      1.65,
    );
    strand(
      g,
      [
        [fx + side * 1, 0, 40],
        [fx + side * 0.5, 24, 32],
        [fx, forkY, cz],
        [fx - side * 1, 55, cz - 3],
      ],
      birchWood,
      1.65,
    );
    // Third outer stabilizing tripod leg planted at gy = 0
    strand(
      g,
      [
        [outerFootX, 0, cz],
        [outerFootX - side * 3.5, 24, cz],
        [fx, forkY - 1, cz],
      ],
      birchWood,
      1.45,
    );

    // Forged-iron grounded foot ferrules at gy = 0..3 on all 3 tripod feet
    for (const [bx, bz] of [
      [fx + side * 1, 8],
      [fx + side * 1, 40],
      [outerFootX, cz],
    ]) {
      lathe(
        g,
        bx,
        bz,
        [
          [0, 2.3],
          [1, 2.1],
          [3, 1.9],
        ],
        forgedIron,
        'iron',
      );
    }

    // Horizontal birch bark lenticel streaks (LOD0 micro-detail)
    if (!isLod1) {
      for (let y = 7; y <= 43; y += 6) {
        const t = y / forkY;
        const zFront = Math.round(8 + (cz - 8) * t);
        const zBack = Math.round(40 + (cz - 40) * t);
        g.box(fx - 1, y, zFront - 1, fx + 1, y, zFront + 1, 0x544b42);
        g.box(fx - 1, y, zBack - 1, fx + 1, y, zBack + 1, 0x544b42);
      }
    }

    // Forged-iron reinforcement collar just below the lashing
    g.ellipsoid(fx, forkY - 4, cz, 2.3, 1.3, 2.6, forgedIron, 'iron');

    // Lashed hemp cord joint binding the forked A-frame and crossbar
    for (let wy = forkY - 2; wy <= forkY + 2; wy++) {
      g.ellipsoid(fx, wy, cz, 2.55, 0.75, 2.85, hempCord, 'fabric');
    }
    if (!isLod1) {
      // Diagonal criss-cross hemp cord wraps and tied tail ends
      strand(
        g,
        [
          [fx - 2, forkY - 3, cz - 3],
          [fx + 2, forkY + 3, cz + 3],
        ],
        0x9c7847,
        0.7,
        'fabric',
      );
      strand(
        g,
        [
          [fx - 2, forkY + 3, cz - 3],
          [fx + 2, forkY - 3, cz + 3],
        ],
        0xcfa972,
        0.7,
        'fabric',
      );
      strand(
        g,
        [
          [fx, forkY - 2, cz + 3],
          [fx + side * 1, forkY - 6, cz + 4],
        ],
        0xa88450,
        0,
        'fabric',
      );
    }
  }

  // 5. Horizontal notched crossbar resting in the forked crotches
  strand(
    g,
    [
      [6, forkY + 1, cz],
      [cx, forkY + 1, cz],
      [70, forkY + 1, cz],
    ],
    seasonWood,
    1.65,
  );
  // End-grain caps on crossbar ends
  g.ellipsoid(6, forkY + 1, cz, 0.9, 1.5, 1.5, 0xb88f60);
  g.ellipsoid(70, forkY + 1, cz, 0.9, 1.5, 1.5, 0xb88f60);

  // Forged-iron hanger brackets dropping from the crossbar to support front & back skewer rails
  const railY = 43;
  const frontRailZ = 15;
  const backRailZ = 33;
  for (const hx of [18, 58]) {
    // Collar around main crossbar
    g.ellipsoid(hx, forkY + 1, cz, 1.4, 2.1, 2.1, forgedIron, 'iron');
    // Curved forged-iron arms extending down to front & back skewer-rest rails
    strand(
      g,
      [
        [hx, forkY, cz],
        [hx, forkY - 3, cz - 4],
        [hx, railY, frontRailZ],
      ],
      forgedIron,
      0.95,
      'iron',
    );
    strand(
      g,
      [
        [hx, forkY, cz],
        [hx, forkY - 3, cz + 4],
        [hx, railY, backRailZ],
      ],
      forgedIron,
      0.95,
      'iron',
    );
  }

  // Front and back forged-iron notched skewer-rest rails
  g.box(16, railY - 1, frontRailZ - 1, 60, railY, frontRailZ + 1, forgedIron, 'iron');
  g.box(16, railY - 1, backRailZ - 1, 60, railY, backRailZ + 1, forgedIron, 'iron');

  // 4 notched skewer rests along both rails (2 holding grilled trout, 2 open ready notches)
  const restXs = [24, 34, 42, 52];
  for (const rx of restXs) {
    for (const rz of [frontRailZ, backRailZ]) {
      // Raised forged-iron U-cradle cheeks framing each skewer notch
      g.box(rx - 2, railY + 1, rz - 1, rx - 2, railY + 2, rz + 1, forgedIron, 'iron');
      g.box(rx + 2, railY + 1, rz - 1, rx + 2, railY + 2, rz + 1, forgedIron, 'iron');
      // Subtle iron stud highlight on the notch lip
      g.set(rx - 2, railY + 2, rz, 0x5c6270, 'iron');
      g.set(rx + 2, railY + 2, rz, 0x5c6270, 'iron');
    }
  }

  // 6. Two sculpted golden-brown grilled river trout on iron/wood skewers
  // Placed at x = 24 and x = 52, centered vertically around gy = 44..45 (foodSurfaceY = 0.36m)
  const troutXs = [24, 52];
  for (let ti = 0; ti < troutXs.length; ti++) {
    const tx = troutXs[ti];
    const skewY = 44;

    // Iron skewer rod spanning front-to-back across both notched rails
    strand(
      g,
      [
        [tx, skewY, 6],
        [tx, skewY, 42],
      ],
      forgedIron,
      0.65,
      'iron',
    );
    // Pointed iron skewer tip at the rear (-Z)
    g.set(tx, skewY, 5, 0x727887, 'iron');

    // Turned wooden grip handle at the front (+Z) with forged-iron end ring
    for (let hz = 38; hz <= 43; hz++) {
      const hr = hz === 38 || hz === 43 ? 1.15 : 1.5;
      g.ellipsoid(tx, skewY, hz, hr, hr, 0.6, handleWood);
    }
    // Iron ferrule ring between wood handle and iron shaft
    g.ellipsoid(tx, skewY, 37, 1.25, 1.25, 0.55, forgedIron, 'iron');
    // Forged-iron hanging eyelet loop at the front of the handle
    strand(
      g,
      [
        [tx - 1, skewY, 44],
        [tx, skewY + 1, 45],
        [tx + 1, skewY, 44],
        [tx, skewY - 1, 45],
        [tx - 1, skewY, 44],
      ],
      forgedIron,
      0,
      'iron',
    );

    // Sculpted fusiform grilled river trout body (z = 14..35, tail at z = 10..14)
    for (let z = 14; z <= 35; z++) {
      // Normalized position along body: 0 at tail peduncle (z=14), 1 at snout (z=35)
      const u = (z - 14) / 21;
      // Plumpest around u = 0.52 (mid-body), tapering cleanly to tail and snout
      const profile = Math.sin(Math.pow(u, 0.85) * Math.PI);
      const rx = Math.max(0.8, 0.65 + 3.15 * profile);
      const ry = Math.max(0.8, 0.75 + 2.65 * profile);

      const x0 = Math.round(tx - rx);
      const x1 = Math.round(tx + rx);
      const y0 = Math.round(skewY - ry);
      const y1 = Math.round(skewY + ry);

      for (let y = y0; y <= y1; y++) {
        for (let x = x0; x <= x1; x++) {
          const dx = (x - tx) / rx;
          const dy = (y - skewY) / ry;
          if (dx * dx + dy * dy > 1.0) continue;

          // Color grading: darker caramelized dorsal ridge, golden-brown flanks, pale toasted belly
          let col;
          if (dy > 0.42) col = troutBack(x + ti * 7, y, z);
          else if (dy < -0.48) col = 0xe3b978;
          else col = troutSkin(x + ti * 5, y, z);

          // Diagonal charred grill marks across the upper & side flanks
          const diag = (z + (x - tx) + ti * 2) % 5;
          if (diag === 0 && dy > -0.25 && u > 0.16 && u < 0.84) {
            col = dy > 0.35 ? 0x29160e : 0x452414;
          }
          // Subtle roasted gill slit seam near the head
          if (z === 30 && Math.abs(dx) > 0.55 && dy < 0.35 && dy > -0.35) {
            col = 0x5c2e16;
          }

          g.set(x, y, z, col, 'scale');
        }
      }
    }

    // Flared forked roasted tail fin (z = 10..14)
    for (let z = 10; z <= 14; z++) {
      const spread = (14 - z) * 0.85 + 0.6;
      const finCol = z <= 11 ? 0x522611 : 0x8f4c1e;
      g.box(
        tx,
        Math.round(skewY + spread * 0.5),
        z,
        tx,
        Math.round(skewY + spread + 0.8),
        z,
        finCol,
        'scale',
      );
      g.box(
        tx,
        Math.round(skewY - spread - 0.8),
        z,
        tx,
        Math.round(skewY - spread * 0.5),
        z,
        finCol,
        'scale',
      );
    }

    // Crisp roasted dorsal fin ridge and side pectoral fins
    strand(
      g,
      [
        [tx, skewY + 3, 21],
        [tx, skewY + 4, 24],
        [tx, skewY + 4, 27],
        [tx, skewY + 3, 29],
      ],
      0x6b3516,
      0,
      'scale',
    );
    for (const ps of [-1, 1]) {
      strand(
        g,
        [
          [tx + ps * 3, skewY - 1, 29],
          [tx + ps * 4, skewY - 1, 26],
        ],
        0x7a3d1a,
        0,
        'scale',
      );
    }

    // Roasted fish eyes on both sides of the head
    g.set(tx - 2, skewY + 1, 33, 0x241a16, 'glaze');
    g.set(tx + 2, skewY + 1, 33, 0x241a16, 'glaze');
    g.set(tx - 2, skewY + 1, 32, 0xd8c8a8, 'plaster');
    g.set(tx + 2, skewY + 1, 32, 0xd8c8a8, 'plaster');

    // Lemon slices tucked into scored cuts along the top/flank of each trout
    for (const lz of [22, 28]) {
      const sideBias = lz === 22 ? -1 : 1;
      for (let lx = -2; lx <= 2; lx++) {
        for (let ly = 0; ly <= 2; ly++) {
          if (lx * lx * 0.4 + ly * ly > 2.4) continue;
          let lCol = 0xf7d83b;
          let lMat = 'glaze';
          if (ly === 2 || Math.abs(lx) === 2) {
            lCol = 0xdea310;
            lMat = 'plaster';
          } else if (ly === 1 && Math.abs(lx) === 1) {
            lCol = 0xfff6cf;
            lMat = 'plaster';
          }
          g.set(tx + lx + sideBias, skewY + 2 + ly, lz, lCol, lMat);
        }
      }
    }

    // Aromatic green herb stuffing peeking from the split belly & nestled on top
    strand(
      g,
      [
        [tx - 1, skewY - 3, 20],
        [tx, skewY - 3, 24],
        [tx + 1, skewY - 3, 28],
      ],
      0x3a6e2c,
      0.65,
      'foliage',
    );
    g.set(tx, skewY + 3, 25, 0x4f8c3a, 'foliage');
    g.set(tx + 1, skewY + 3, 24, 0x366628, 'foliage');
    if (!isLod1) {
      // Fine rosemary/thyme leaf tips peeking from belly & lemon garnish
      g.set(tx - 2, skewY - 2, 23, 0x5c9c43, 'foliage');
      g.set(tx + 2, skewY - 2, 26, 0x488234, 'foliage');
      g.set(tx - 1, skewY + 4, 25, 0x62a647, 'foliage');
      g.set(tx + 2, skewY + 3, 27, 0x3b702c, 'foliage');
    }
  }

  const handle = finish(id, g, ctx);
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
