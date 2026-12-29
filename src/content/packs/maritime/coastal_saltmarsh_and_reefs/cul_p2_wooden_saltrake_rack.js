/**
 * @file src/content/packs/maritime/coastal_saltmarsh_and_reefs/cul_p2_wooden_saltrake_rack.js
 * Session 4 Phase 2 Wave P2C10 (seat neon04):
 * Empty-ready coastal salt-pan workers' wooden tool rack featuring strictly
 * grounded salt-bleached driftwood/oak base skids, salt-crusted weathered cedar
 * A-frame uprights, lower slatted basket shelf with dried sea-salt brine stains,
 * upper notched crossbeam with three carved U-shaped wooden rake cradles, hemp
 * rope lashings, bronze drift-pins, rear knee bracing, and a pitched cedar
 * rain-cap eaves strip across the top.
 */

import { grid, paint, lathe, strand, finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { hostSpec, displayPort } from '../../../../core/authoring/PortDeclarations.js';

export const entryId = 'c10_cst_wooden_saltrake_rack';

export const spec = Object.freeze({
  id: entryId,
  name: '木质盐耙架',
  category: 'furnishing',
  subCategory: 'coastal_tool_rack',
  voxelSizeMeters: 0.012,
});

export const furnishingMeta = Object.freeze({
  functionalSlotType: 'tool_display_rack',
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_saltrake_rack_front',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.72 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.62, z: 0.18 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.80 }) }),
    }),
  ]),
});

export const atomicSpec = hostSpec(
  displayPort('rake_slot_left', 'sock_saltrake_rack_front', [-0.30, 0.66, 0.02], [0.24, 1.10, 0.24], ['small_prop', 'curio'], 'display'),
  displayPort('rake_slot_center', 'sock_saltrake_rack_front', [0, 0.66, 0.02], [0.24, 1.10, 0.24], ['small_prop', 'curio'], 'display'),
  displayPort('rake_slot_right', 'sock_saltrake_rack_front', [0.30, 0.66, 0.02], [0.24, 1.10, 0.24], ['small_prop', 'curio'], 'display'),
  displayPort('salt_basket_shelf', 'sock_saltrake_rack_front', [0, 0.16, 0], [0.84, 0.34, 0.36], ['grain_sack', 'supply_barrel', 'small_prop'], 'surface')
);

const VS = 0.012;

function hash3D(x, y, z, seed) {
  let h = ((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647) ^ (seed * 1442695041)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function stampBaseSkidsAndShelf(g, pal, isLod1) {
  // Strictly flat grounded salt-bleached driftwood/oak skid feet at gy = 0..6
  for (const [x0, x1] of [[4, 10], [81, 87]]) {
    g.box(x0, 0, 3, x1, 5, 40, pal.skidWood, 'timber');
    // Chamfered sled toe tips at front & rear while keeping gy = 0..2 fully grounded
    g.box(x0, 0, 2, x1, 3, 2, pal.skidWood, 'timber');
    g.box(x0, 0, 41, x1, 3, 41, pal.skidWood, 'timber');
    g.box(x0, 6, 6, x1, 6, 37, pal.cedarLight, 'timber');

    // Pale sea-salt crust tide-line along bottom edge (y = 0..2)
    for (let z = 2; z <= 41; z += 1) {
      for (let x = x0; x <= x1; x += 1) {
        if (x === x0 || x === x1 || z <= 3 || z >= 40) {
          g.set(x, 0, z, pal.saltCrust(x, 0, z), 'plaster');
          if (!isLod1 && hash3D(x, 1, z, 19) > 0.42) {
            g.set(x, 1, z, pal.saltPale(x, 1, z), 'plaster');
          }
          if (!isLod1 && hash3D(x, 2, z, 37) > 0.68) {
            g.set(x, 2, z, pal.saltCrust(x, 2, z), 'plaster');
          }
        }
      }
    }
  }

  // Heavy lower mortised stretcher rails supporting the slatted basket shelf (y = 5..9)
  g.box(8, 5, 9, 83, 9, 12, pal.cedarDark, 'timber');
  g.box(8, 5, 31, 83, 9, 34, pal.cedarDark, 'timber');

  // Lower slatted basket shelf (y = 10..12, open surface at 0.156m matching salt_basket_shelf)
  const slatZ = [8, 13, 18, 23, 28, 33];
  for (let i = 0; i < slatZ.length; i += 1) {
    const z0 = slatZ[i];
    const z1 = z0 + 2;
    const col = i % 2 === 0 ? pal.cedarMid : pal.cedarLight;
    g.box(10, 10, z0, 81, 12, z1, col, 'timber');
    // Sea-salt crust stains along lower edge of outer slats
    if (i === 0 || i === slatZ.length - 1) {
      for (let x = 11; x <= 80; x += 1) {
        const edgeZ = i === 0 ? z0 : z1;
        if (!isLod1 && hash3D(x, 10, edgeZ, 51) > 0.55) {
          g.set(x, 10, edgeZ, pal.saltCrust(x, 10, edgeZ), 'plaster');
        }
      }
    }
  }

  // Bronze drift-pins securing the lower stretcher tenons into the base skids
  for (const bx of [4, 10, 81, 87]) {
    for (const bz of [10, 32]) {
      g.box(bx, 7, bz, bx, 7, bz + 1, pal.bronzePin, 'brass');
    }
  }
}

function stampAFrameUprights(g, pal, isLod1) {
  // Left (x = 5..9) and right (x = 82..86) weathered cedar A-frame uprights (y = 5..84)
  for (const [x0, x1] of [[5, 9], [82, 86]]) {
    for (let y = 5; y <= 84; y += 1) {
      const t = (y - 5) / 79;
      // Front leg slopes gently from z = 34 to z = 23; rear leg from z = 9 to z = 20
      const zFront = Math.round(34 - t * 11.0);
      const zRear = Math.round(9 + t * 11.0);
      const col = y < 14 ? pal.skidWood : y > 72 ? pal.cedarDark : pal.cedarMid;
      g.box(x0, y, zFront - 2, x1, y, zFront + 1, col, 'timber');
      g.box(x0, y, zRear - 1, x1, y, zRear + 2, col, 'timber');

      // Subtle sea-salt weathering flecks along lower upright edges in LOD0
      if (!isLod1 && y <= 20 && hash3D(x0, y, zFront, 63) > 0.72) {
        g.set(x0, y, zFront + 1, pal.saltPale(x0, y, zFront + 1), 'plaster');
        g.set(x1, y, zRear - 1, pal.saltPale(x1, y, zRear - 1), 'plaster');
      }
    }

    // Horizontal A-frame side collar ties at shelf, mid-cradle, and upper neck levels
    g.box(x0, 12, 11, x1, 16, 32, pal.cedarDark, 'timber');
    g.box(x0, 50, 15, x1, 55, 28, pal.cedarDark, 'timber');
    g.box(x0, 75, 18, x1, 79, 25, pal.cedarDark, 'timber');

    // Turned bronze drift-pin heads on outer upright faces
    for (const [py, pz] of [[14, 13], [14, 30], [52, 17], [52, 26], [77, 21]]) {
      const px = x0 === 5 ? 4 : 87;
      g.box(px, py, pz, px, py + 1, pz + 1, pal.bronzeBright, 'brass');
    }
  }

  // Rear diagonal knee braces connecting uprights to upper back rail (complete front & back)
  strand(g, [[10, 55, 16], [19, 64, 16], [26, 72, 16]], pal.cedarDark, 1.4, 'timber');
  strand(g, [[81, 55, 16], [72, 64, 16], [65, 72, 16]], pal.cedarDark, 1.4, 'timber');
}

function stampCrossbeamAndRakeCradles(g, pal, isLod1) {
  // Upper notched main crossbeam at y = 51..56, z = 16..22 (aligns with rake ports y=0.66m)
  g.box(6, 51, 16, 85, 56, 22, pal.cedarMid, 'timber');
  g.box(6, 56, 16, 85, 56, 22, pal.cedarLight, 'timber');

  // Rear upper stabilizing rail at y = 71..75, z = 16..19
  g.box(6, 71, 16, 85, 75, 19, pal.cedarDark, 'timber');

  // Three carved U-shaped wooden rake cradles projecting forward at x = 20.5, 45.5, 70.5
  const slotCenters = [20, 45, 70];
  for (const sx of slotCenters) {
    // Bottom U-cradle tongue projecting forward (z = 22..28, y = 51..53)
    g.box(sx - 4, 51, 22, sx + 5, 53, 28, pal.cedarMid, 'timber');
    // Left and right carved U-cradle cheek prongs (y = 53..57, z = 22..28)
    g.box(sx - 4, 53, 22, sx - 3, 57, 28, pal.cedarLight, 'timber');
    g.box(sx + 4, 53, 22, sx + 5, 57, 28, pal.cedarLight, 'timber');
    // Smooth concave notch floor inside the U-cradle (y = 53..57 open for rake shaft)
    g.clearBox(sx - 2, 53, 23, sx + 3, 57, 28);
    // Chamfered prong tips
    g.clear(sx - 4, 57, 28);
    g.clear(sx + 5, 57, 28);

    // Bronze drift-pins locking each cradle block into the main crossbeam
    g.set(sx - 3, 52, 28, pal.bronzePin(sx - 3, 52, 28), 'brass');
    g.set(sx + 4, 52, 28, pal.bronzePin(sx + 4, 52, 28), 'brass');
  }

  // Hemp rope lashings wrapping the crossbeam-to-upright joints & upper rail joints
  for (const lx of [10, 81]) {
    const xMin = lx === 10 ? 9 : 80;
    const xMax = lx === 10 ? 11 : 82;
    // Lower crossbeam lashing collar (y = 50..57, z = 15..23)
    g.box(xMin, 50, 15, xMax, 57, 16, pal.hempMid, 'fabric');
    g.box(xMin, 50, 22, xMax, 57, 23, pal.hempMid, 'fabric');
    g.box(xMin, 50, 15, xMax, 51, 23, pal.hempDark, 'fabric');
    g.box(xMin, 56, 15, xMax, 57, 23, pal.hempLight, 'fabric');

    // Upper rail lashing collar (y = 70..76, z = 15..20)
    g.box(xMin, 70, 15, xMax, 76, 20, pal.hempMid, 'fabric');
    g.clearBox(xMin, 71, 16, xMax, 75, 19);

    // LOD0 only: diagonal rope wrap ridges & hanging knotted twine tails
    if (!isLod1) {
      for (let ry = 51; ry <= 56; ry += 2) {
        g.box(xMin, ry, 23, xMax, ry, 23, pal.hempDark, 'fabric');
        g.box(xMin, ry, 15, xMax, ry, 15, pal.hempLight, 'fabric');
      }
      strand(g, [[lx, 50, 23], [lx, 46, 23], [lx + (lx === 10 ? 1 : -1), 43, 22]], pal.hempLight, 0, 'fabric');
    }
  }
}

function stampPitchedRainCapEaves(g, pal, isLod1) {
  // Top ridge beam connecting left & right A-frame apices (y = 82..86, z = 20..23)
  g.box(3, 82, 20, 88, 86, 23, pal.cedarDark, 'timber');

  // Pitched cedar rain-cap eaves strip sloping front (+Z) and back (-Z)
  for (let step = 0; step <= 13; step += 1) {
    const y = 92 - Math.floor(step * 0.72);
    const zFront = 22 + step;
    const zBack = 21 - step;
    const lapRidge = !isLod1 && (step % 4 === 0);
    const roofCol = step >= 11
      ? pal.skidWood
      : lapRidge
        ? pal.cedarDark
        : step % 2 === 0
          ? pal.roofCedar
          : pal.cedarMid;

    // Front pitched eave boards
    g.box(2, y, zFront, 89, y + 1, zFront, roofCol, 'timber');
    // Rear pitched eave boards
    g.box(2, y, zBack, 89, y + 1, zBack, roofCol, 'timber');
  }

  // Carved cedar ridge cap crowning the roof apex (y = 92..94, z = 20..23)
  g.box(2, 92, 20, 89, 93, 23, pal.cedarDark, 'timber');
  g.box(3, 94, 21, 88, 94, 22, pal.cedarLight, 'timber');

  // Decorative turned bronze finials/pins on ridge ends via lathe
  lathe(g, 5, 21.5, [[94, 1.3], [95, 0.8]], pal.bronzeBright, 'brass');
  lathe(g, 86, 21.5, [[94, 1.3], [95, 0.8]], pal.bronzeBright, 'brass');

  // Subtle sea-salt frost along rain-cap eave drip edge (LOD0 only)
  if (!isLod1) {
    for (let x = 4; x <= 87; x += 3) {
      if (hash3D(x, 83, 35, 83) > 0.65) {
        g.set(x, 83, 35, pal.saltPale(x, 83, 35), 'plaster');
      }
      if (hash3D(x, 83, 8, 91) > 0.65) {
        g.set(x, 83, 8, pal.saltPale(x, 83, 8), 'plaster');
      }
    }
  }
}

export function build(id = entryId, ctx = {}) {
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;
  const g = grid(92, 96, 44, VS);

  const pal = {
    skidWood: paint('timber', 0x8f8373),
    cedarLight: paint('timber', 0xa68d6f),
    cedarMid: paint('timber', 0x7d654c),
    cedarDark: paint('timber', 0x574432),
    roofCedar: paint('timber', 0x6b513a),
    saltCrust: paint('plaster', 0xdcdad2),
    saltPale: paint('plaster', 0xedece6),
    hempDark: paint('silk', 0x8a6d3e),
    hempMid: paint('silk', 0xb8965c),
    hempLight: paint('silk', 0xd6ba85),
    bronzePin: paint('metal', 0x8c6830),
    bronzeBright: paint('metal', 0xc79948),
  };

  // 1. Grounded salt-bleached driftwood/oak skids & lower slatted basket shelf
  stampBaseSkidsAndShelf(g, pal, isLod1);

  // 2. Weathered cedar A-frame uprights, collar ties, bronze pins & rear braces
  stampAFrameUprights(g, pal, isLod1);

  // 3. Upper notched crossbeam, 3 carved U-shaped wooden rake cradles & hemp lashings
  stampCrossbeamAndRakeCradles(g, pal, isLod1);

  // 4. Pitched cedar rain-cap eaves strip & ridge finials
  stampPitchedRainCapEaves(g, pal, isLod1);

  const handle = finish(id, g, ctx, {
    spec,
    furnishingMeta,
    atomicSpec,
    groundOffsetY: 0,
    kineticParts: [],
  });
  handle.spec = spec;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.groundOffsetY = 0;
  handle.kineticParts = [];
  return handle;
}
