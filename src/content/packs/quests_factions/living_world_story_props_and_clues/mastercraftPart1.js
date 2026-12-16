/**
 * @file src/content/packs/quests_factions/living_world_story_props_and_clues/mastercraftPart1.js
 * Session 2 Voxel V3 Wave 05 Carbon-03 (Part 1 of 2):
 *   18 V3 Mastercraft multi-branch living-world narrative physical clues and evidence props
 *   (`pack_c11_living_world_story_props_and_clues`, Group A 9 journey clues + Group B 9 urban clues).
 *
 * Strict hygiene:
 * - Zero Unicode emoji, zero middle-dot characters, zero external IP or forbidden metal terms.
 * - Zero smooth Three.js primitives, <= 3 draw calls, >= 16 surface tones, 6-connected zero floating.
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import {
  drape,
  finish,
  grid,
  lathe,
  paint,
  relief,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';

const MAT_MATTE = 1;
const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_glint';

function clampInt(v, lo, hi) {
  const n = Math.round(v);
  return n < lo ? lo : n > hi ? hi : n;
}

function finalizeClue(id, g, ctx) {
  g.pruneFloatingVoxels({ policy: 'largest_component' });
  return finish(id, g, ctx);
}

function stampChamferPlinth(g, x0, y0, z0, x1, y1, z1, bevel, colorFn, mat = MAT_MATTE) {
  for (let y = y0; y <= y1; y += 1) {
    const dyTop = y1 - y;
    const inset = dyTop < bevel ? bevel - dyTop : 0;
    for (let z = z0 + inset; z <= z1 - inset; z += 1) {
      for (let x = x0 + inset; x <= x1 - inset; x += 1) {
        const corner =
          Math.min(x - (x0 + inset), x1 - inset - x) +
          Math.min(z - (z0 + inset), z1 - inset - z);
        if (corner < bevel) continue;
        g.set(x, y, z, typeof colorFn === 'function' ? colorFn(x, y, z) : colorFn, mat);
      }
    }
  }
}

function stampTiltedDisc(
  g,
  cx,
  cy,
  cz,
  slope,
  zLo,
  zHi,
  rx,
  ry,
  rInnerRatio,
  colorFn,
  mat = MAT_MATTE
) {
  const x0 = Math.floor(cx - rx - 1);
  const x1 = Math.ceil(cx + rx + 1);
  const y0 = Math.floor(cy - ry - 1);
  const y1 = Math.ceil(cy + ry + 1);
  for (let y = y0; y <= y1; y += 1) {
    const dy = y - cy;
    const ny = dy / Math.max(0.5, ry);
    const zBase = Math.round(cz - dy * slope);
    for (let x = x0; x <= x1; x += 1) {
      const dx = x - cx;
      const nx = dx / Math.max(0.5, rx);
      const d2 = nx * nx + ny * ny;
      if (d2 > 1.0 || d2 < rInnerRatio * rInnerRatio) continue;
      for (let dz = zLo; dz <= zHi; dz += 1) {
        const z = zBase + dz;
        const c = typeof colorFn === 'function' ? colorFn(x, y, z, dx, dy, Math.sqrt(d2)) : colorFn;
        g.set(x, y, z, c, mat);
      }
    }
  }
}

/* ==========================================================================
 * GROUP A: 9 JOURNEY KEEP-SAKES, MISSING CARAVANS & WAYSTATION EVIDENCE
 * ========================================================================== */

/**
 * 1. 未拆火漆信 (c11_sty_unbroken_wax_home_letter)
 * Weathered oak desk letter-rack tray, yellowed thick homeward envelope tied with faded
 * slate-blue ribbon, unbroken crimson family-crest wax seal, dried lavender sprig & brass letter knife.
 */
function buildUnbrokenWaxHomeLetter(id, ctx) {
  const g = grid(72, 46, 58, 0.006);
  const oldOak = paint('timber', 0x6b482f);
  const darkOak = paint('timber', 0x452c1c);
  const vellum = paint('plaster', 0xeadbbd);
  const agedEdge = paint('plaster', 0xcbb48a);
  const fadedRibbon = paint('silk', 0x4f6d8a);
  const crimsonWax = paint('glaze', 0xb8242c);
  const stemGreen = paint('timber', 0x4d6b43);
  const lavenderBud = paint('silk', 0x7b5ba6);
  const brass = paint('metal', 0xd1a143);

  // Dovetailed oak desktop letter-rack tray with raised scrolled back & middle divider slat
  stampChamferPlinth(g, 8, 0, 10, 64, 4, 48, 2, darkOak);
  g.box(10, 4, 12, 62, 7, 14, oldOak);
  g.box(10, 4, 44, 62, 7, 46, oldOak);
  g.box(10, 4, 12, 12, 9, 46, oldOak);
  g.box(60, 4, 12, 62, 9, 46, oldOak);

  // Upright carved oak letter-rack back wall & central divider slot
  for (let y = 5; y <= 31; y += 1) {
    const arch = y > 23 ? Math.round((y - 23) * 1.4) : 0;
    g.box(13 + arch, y, 14, 59 - arch, y, 16, y % 7 === 0 ? darkOak : oldOak);
  }
  for (let y = 5; y <= 23; y += 1) {
    const arch = y > 17 ? Math.round((y - 17) * 1.5) : 0;
    g.box(15 + arch, y, 24, 57 - arch, y, 25, darkOak);
  }

  // Thick yellowed homeward envelope leaning in front slot (y = 5..35), bound in faded blue ribbon
  const slope = 0.26;
  for (let dy = 0; dy <= 28; dy += 1) {
    const y = 5 + dy;
    const zEnv = Math.round(33 - dy * slope);
    for (let x = 16; x <= 54; x += 1) {
      const isEdge = x <= 17 || x >= 53 || dy <= 1 || dy >= 27;
      const isFlapSeam =
        Math.abs(Math.abs(x - 35) - (27 - dy) * 1.15) <= 0.9 && dy >= 11;
      const isRibbon = Math.abs(x - 35) <= 1 || Math.abs(dy - 14) <= 1;
      // Reed-mud flecks near lower-right corner
      const isMud = x >= 47 && dy <= 5 && (x + dy) % 2 === 0;
      const col = isRibbon
        ? fadedRibbon
        : isMud
          ? 0x5c5040
          : isEdge || isFlapSeam
            ? agedEdge
            : vellum;
      g.box(x, y, zEnv, x, y, zEnv + 3, col, MAT_MATTE);
    }
  }

  // Unbroken 3D vermilion family-crest wax seal + ribbon tails over the ribbon crossing
  const scx = 35;
  const scy = 19;
  const scz = Math.round(33 - (scy - 5) * slope) + 4;
  stampTiltedDisc(g, scx, scy, scz, slope, -1, 1, 5.2, 5.2, 0.0, crimsonWax, MAT_MATTE);
  stampTiltedDisc(g, scx, scy, scz, slope, 1, 2, 4.8, 4.8, 0.72, crimsonWax, MAT_MATTE);
  g.box(scx - 1, scy - 1, scz + 1, scx + 1, scy + 1, scz + 2, brass, MAT_METAL);
  strand(g, [[scx, scy - 2, scz], [scx - 4, 9, 34]], fadedRibbon, 0.9, MAT_MATTE);
  strand(g, [[scx, scy - 2, scz], [scx + 5, 10, 34]], fadedRibbon, 0.9, MAT_MATTE);

  // Dried lavender sprig laid across front tray ledge (z = 38..42)
  strand(g, [[15, 5, 39], [26, 6, 38], [38, 6, 40]], stemGreen, 0.8, MAT_MATTE);
  for (const [bx, bz] of [
    [25, 37],
    [28, 39],
    [31, 38],
    [34, 40],
    [37, 39],
  ]) {
    g.ellipsoid(bx, 7, bz, 1.5, 1.3, 1.3, lavenderBud, MAT_MATTE);
  }

  // Untouched brass letter-opener knife with turned walnut grip resting on front-right tray
  g.box(41, 5, 40, 48, 7, 42, darkOak, MAT_MATTE);
  g.box(48, 5, 39, 49, 7, 43, brass, MAT_METAL);
  strand(g, [[49, 6, 41], [58, 5, 41]], brass, 1.0, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 2. 染泥残商旗 (c11_sty_mud_torn_greysail_banner)
 * Snapped half-shaft oak ship banner mast planted in a muddy coastal reef base,
 * diagonally draped torn & mud-stained grey-white Greysail triangular pennant, and snapped shackle.
 */
function buildMudTornGreysailBanner(id, ctx) {
  const g = grid(84, 98, 60, 0.0068);
  const reefRock = paint('ashlar', 0x454c54);
  const wetMud = paint('fur', 0x4e3e2e);
  const moss = paint('fur', 0x3f5e3a);
  const oakMast = paint('timber', 0x6e4b30);
  const splinterWood = paint('timber', 0xb88f62);
  const iron = paint('metal', 0x464e59);
  const brass = paint('metal', 0xc99a3e);
  const greySail = paint('silk', 0xc8cfd6);
  const slateStripe = paint('silk', 0x55687d);
  const hempRope = paint('thatch', 0x9c7c52);

  // Coastal reef-rock & dark wet mud mound base (y = 0..16)
  for (let y = 0; y <= 15; y += 1) {
    for (let z = 12; z <= 48; z += 1) {
      for (let x = 10; x <= 68; x += 1) {
        const dx = (x - 36) / 28;
        const dz = (z - 30) / 17;
        const lobe = 0.14 * Math.sin(x * 0.25) + 0.12 * Math.cos(z * 0.3);
        const r2 = dx * dx + dz * dz;
        if (r2 <= Math.max(0.15, 1.0 - y * 0.048 + lobe)) {
          const col =
            y >= 10 && x < 34
              ? wetMud
              : (x + z) % 9 === 0 && y >= 6
                ? moss
                : y < 5
                  ? reefRock
                  : wetMud;
          g.set(x, y, z, col(x, y, z));
        }
      }
    }
  }

  // Broken iron mooring shackle & snapped rope coil half-buried in mud at foot
  for (let deg = 20; deg <= 310; deg += 12) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(48 + Math.cos(rad) * 4.5),
      10,
      Math.round(35 + Math.sin(rad) * 3.5),
      1.3,
      1.2,
      1.3,
      iron,
      MAT_METAL
    );
  }

  // Snapped half-shaft oak ship-banner pole planted at ~18 deg lean (x: 20 -> 36, y: 8 -> 90)
  for (let s = 0; s <= 80; s += 1) {
    const py = 8 + s;
    const px = Math.round(20 + s * 0.2);
    const pz = Math.round(28 + s * 0.04);
    const isCollar = s === 18 || s === 48 || s === 72;
    if (s >= 75) {
      // Jagged splintered broken mast top
      for (let dx = -2; dx <= 2; dx += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (py <= 84 + ((dx * 3 + dz * 5 + 10) % 6)) {
            g.set(px + dx, py, pz + dz, splinterWood(px + dx, py, pz + dz));
          }
        }
      }
    } else {
      g.ellipsoid(
        px,
        py,
        pz,
        2.4,
        1.4,
        2.4,
        isCollar ? iron : oakMast,
        isCollar ? MAT_METAL : MAT_MATTE
      );
    }
  }

  // Draped torn & mud-stained grey-white seagull merchant triangular pennant (zero post-clearBox!)
  drape(
    g,
    40,
    46,
    (iu, iv) => {
      const u = iu / 40; // 0 along mast -> 1 toward torn fly tip
      const v = iv / 46; // 0 top luff -> 1 lower torn leech
      const mastYTop = 79;
      const mastYBot = 31;
      const yAtMast = mastYTop - (mastYTop - mastYBot) * v;
      const xAtMast = 20 + (yAtMast - 8) * 0.2;
      const zAtMast = 28 + (yAtMast - 8) * 0.04;

      // Triangular pennant taper + jagged battle-tear scallops shaped parametrically
      const tearNotch =
        0.10 * Math.sin(v * Math.PI * 5.0) + 0.06 * Math.cos(u * Math.PI * 6.0);
      const spanX = (42 - 26 * v) * Math.max(0.25, 1 + tearNotch);
      const sagY = u * (14 + 12 * v) + 2.2 * Math.sin(u * Math.PI * 2.5);
      const billowZ =
        4.2 * Math.sin(u * Math.PI * 1.8 + v * 1.6) + 2.0 * Math.cos(v * Math.PI * 3.0);

      const px = clampInt(xAtMast + 1 + u * spanX, 3, g.dimX - 4);
      const py = clampInt(yAtMast - sagY, 9, g.dimY - 4);
      const pz = clampInt(zAtMast + billowZ, 4, g.dimZ - 4);
      return [px, py, pz];
    },
    (x, y, z) => {
      // Lower mud splatter + golden seagull crest in upper canton + slate border stripe
      if (y <= 21 || (y <= 27 && (x + z) % 3 === 0)) return wetMud(x, y, z);
      const inCrest =
        x >= 34 &&
        x <= 48 &&
        y >= 52 &&
        y <= 64 &&
        Math.abs(y - (57 + Math.abs(x - 41) * 0.6)) <= 1.6;
      if (inCrest) return brass(x, y, z);
      if ((x + y) % 13 <= 1) return slateStripe(x, y, z);
      return greySail(x, y, z);
    },
    MAT_MATTE
  );

  // Brass halyard grommets & snapped trailing hemp rope down to mud mound
  g.ellipsoid(35, 80, 31, 1.8, 1.8, 1.8, brass, MAT_METAL);
  g.ellipsoid(26, 32, 29, 1.8, 1.8, 1.8, brass, MAT_METAL);
  strand(
    g,
    [
      [26, 32, 29],
      [29, 21, 34],
      [35, 13, 37],
      [44, 11, 36],
    ],
    hempRope,
    1.1,
    MAT_MATTE
  );

  return finalizeClue(id, g, ctx);
}

/**
 * 3. 刻名断怀表 (c11_sty_engraved_broken_watch)
 * Worn saddle-leather watch rest on walnut base, cracked-crystal chased silver pocket watch
 * frozen at midnight, hinged inner lid flipped open with dedication engraving, and spilled escapement gears.
 */
function buildEngravedBrokenWatch(id, ctx) {
  const g = grid(70, 62, 60, 0.0058);
  const walnut = paint('timber', 0x42291b);
  const wornLeather = paint('fur', 0x6b472e);
  const darkVelvet = paint('silk', 0x262e3d);
  const silver = paint('metal', 0xc8d2de);
  const tarnishedSilver = paint('metal', 0x7c8794);
  const brass = paint('metal', 0xd6a642);
  const enamel = paint('plaster', 0xf2ead9);
  const crackedGlass = paint('glaze', 0x99c9d6);

  // Beveled walnut base + stitched saddle-leather inspection pad
  stampChamferPlinth(g, 8, 0, 10, 62, 5, 50, 3, walnut);
  stampChamferPlinth(g, 11, 5, 13, 59, 8, 47, 2, wornLeather);

  // Angled velvet watch cradle block at left-center
  const slope = 0.30;
  for (let dy = 0; dy <= 18; dy += 1) {
    const zBack = Math.round(30 - dy * slope);
    g.box(16, 8 + dy, zBack - 4, 44, 8 + dy, zBack, darkVelvet);
  }

  // Chased octagonal-rimmed sterling-silver pocket watch body (cx=30, cy=22, cz=29)
  const wcx = 30;
  const wcy = 22;
  const wcz = 29;
  stampTiltedDisc(g, wcx, wcy, wcz, slope, -1, 2, 14, 14, 0.0, tarnishedSilver, MAT_METAL);
  stampTiltedDisc(g, wcx, wcy, wcz, slope, 2, 4, 14, 14, 0.82, silver, MAT_METAL);

  // Ivory enamel dial + frozen midnight hands + exposed lower-right gear recess + cracked crystal streak
  stampTiltedDisc(
    g,
    wcx,
    wcy,
    wcz,
    slope,
    2,
    3,
    11.5,
    11.5,
    0.0,
    (x, y, z, dx, dy) => {
      if (dx >= 2 && dy <= -1 && Math.hypot(dx - 4, dy + 3) <= 4.2) {
        return tarnishedSilver(x, y, z);
      }
      // Spiderweb crack lines across crystal
      if (Math.abs(dx + dy * 0.8 - 1) <= 0.65 || (dx > 0 && Math.abs(dx - dy * 1.1) <= 0.6)) {
        return crackedGlass(x, y, z);
      }
      return enamel(x, y, z);
    },
    MAT_MATTE
  );
  // Frozen midnight hands & jammed glowing red garnet grain
  const fZ = (dy) => Math.round(wcz - dy * slope) + 4;
  strand(g, [[wcx, wcy, fZ(0)], [wcx, wcy + 9, fZ(9)]], 0x20242c, 0, MAT_MATTE);
  strand(g, [[wcx, wcy, fZ(0)], [wcx + 1, wcy + 7, fZ(7)]], 0x20242c, 0, MAT_MATTE);
  g.ellipsoid(wcx + 4, wcy - 3, fZ(-3), 2.4, 2.4, 1.1, brass, MAT_METAL);
  g.set(wcx + 5, wcy - 2, fZ(-2) + 1, 0xff2e4c, MAT_GLOW);

  // Hinged engraved silver inner lid flipped open above watch (y = 35..54) showing golden dedication lines
  g.box(27, 34, Math.round(wcz - 13 * slope), 33, 37, Math.round(wcz - 13 * slope) + 3, brass, MAT_METAL);
  stampTiltedDisc(
    g,
    wcx,
    45,
    Math.round(wcz - 15 * slope) - 1,
    -0.12,
    0,
    2,
    11.5,
    10.5,
    0.0,
    (x, y, z, dx, dy) => {
      const r = Math.hypot(dx / 11.5, dy / 10.5);
      if (r > 0.84) return silver(x, y, z);
      // Engraved inner dedication lines
      if (Math.abs(dx) <= 6 && (dy === -3 || dy === 0 || dy === 3)) return brass(x, y, z);
      return tarnishedSilver(x, y, z);
    },
    MAT_METAL
  );

  // Scattered small brass balance wheel, coiled mainspring & snapped silver fob chain on right leather pad
  stampTiltedDisc(g, 50, 9, 31, 0, 0, 1, 4.5, 4.5, 0.55, brass, MAT_METAL);
  g.box(46, 9, 31, 54, 10, 31, brass, MAT_METAL);
  for (let deg = 0; deg < 500; deg += 16) {
    const rad = (deg * Math.PI) / 180;
    const r = 1.2 + deg * 0.008;
    g.set(
      Math.round(49 + Math.cos(rad) * r),
      9,
      Math.round(21 + Math.sin(rad) * r),
      tarnishedSilver(49, 9, 21),
      MAT_METAL
    );
  }
  strand(
    g,
    [
      [38, 12, 35],
      [44, 9, 39],
      [53, 9, 41],
    ],
    silver,
    1.0,
    MAT_METAL
  );

  return finalizeClue(id, g, ctx);
}

const STORY_CHEST_PI_YAW = Math.PI;
const STORY_CHEST_ROT_PI = Object.freeze({ x: 0, y: 1, z: 0, w: 0 });
const STORY_CHEST_UNIT_SCALE = Object.freeze({ x: 1, y: 1, z: 1 });

function makeStoryChestFrontTransform(socketId, x, y, z) {
  const px = Math.round(x * 10000) / 10000;
  const py = Math.round(y * 10000) / 10000;
  const pz = Math.round(z * 10000) / 10000;
  return Object.freeze({
    socketId,
    parentBoneId: 'root',
    position: Object.freeze({ x: px, y: py, z: pz }),
    yaw: STORY_CHEST_PI_YAW,
    rotation: STORY_CHEST_ROT_PI,
    scale: STORY_CHEST_UNIT_SCALE,
    inheritScale: false,
    localMatrix: Object.freeze([
      -1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, -1, 0,
      px, py, pz, 1,
    ]),
  });
}

function measureStoryChestOffsets(g) {
  let minX = g.dimX;
  let maxX = -1;
  let minY = g.dimY;
  let maxY = -1;
  let minZ = g.dimZ;
  let maxZ = -1;
  const vs = g.voxelSize;
  for (let i = 0; i < g.cells.length; i += 1) {
    if (!g.cells[i]) continue;
    const x = i % g.dimX;
    const z = Math.floor(i / g.dimX) % g.dimZ;
    const y = Math.floor(i / g._strideY);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    minZ,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshStoryChestSubGridInFullFrame(subGrid, fullOffsets) {
  const subOffsets = measureStoryChestOffsets(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return {
    positions,
    normals,
    colors,
    indices,
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
    },
    index: indices,
  };
}

function assembleArticulatedStoryChest(id, fullGrid, bodyGrid, lidGrid, lidNodeName, articulations, ctx, bodyMat, lidMat) {
  bodyGrid.pruneFloatingVoxels({ policy: 'ground' });
  const pr = fullGrid.pruneFloatingVoxels({ policy: 'ground' });
  const fullHandle = finish(id, fullGrid, ctx, {
    articulatedParts: articulations,
  });
  fullHandle.object3D.prunedFloatingVoxelCount = pr.pruned;

  if ('lodLevel' in ctx) {
    return fullHandle;
  }

  const fullOffsets = measureStoryChestOffsets(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshStoryChestSubGridInFullFrame(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: bodyMat,
    },
    {
      name: lidNodeName,
      geometry: meshStoryChestSubGridInFullFrame(lidGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
      material: lidMat,
    },
  ];

  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    buffers: fullHandle.object3D.buffers,
    children,
    stats: fullHandle.stats,
    userData: fullHandle.object3D.userData,
    prunedFloatingVoxelCount: pr.pruned,
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    articulatedParts: articulations,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

export const BANK_CASKET_ARTICULATIONS = Object.freeze([
  Object.freeze({
    node: 'bank_casket_lid',
    type: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-0.0403, 0.1643, -0.093]),
    angle: -1.55,
    maxAngle: 1.55,
    damping: 12,
  }),
]);

export const BANK_CASKET_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'c11_sty_locked_empty_bank_casket_sock_lid',
    entityId: 'c11_sty_locked_empty_bank_casket',
    floorId: 0,
    part: 'bank_casket_lid',
    actionId: 'act_open_bank_casket_lid',
    labelZh: '掀开钱庄匣盖',
    exitLabelZh: '合上钱庄匣盖',
    approachLocal: makeStoryChestFrontTransform('casket_lid_approach', 0, 0, 0.62),
    contactLocal: makeStoryChestFrontTransform('casket_lid_contact', 0, 0, 0.36),
    exitLocal: makeStoryChestFrontTransform('casket_lid_exit', 0, 0, 0.74),
    actorAnchor: 'feet',
    approachRadius: 1.25,
    facingTolerance: 0.75,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  }),
  Object.freeze({
    id: 'c11_sty_locked_empty_bank_casket_sock_seam',
    entityId: 'c11_sty_locked_empty_bank_casket',
    floorId: 0,
    actionId: 'act_inspect_casket_false_bottom',
    labelZh: '探查夹层暗扣',
    approachLocal: makeStoryChestFrontTransform('casket_seam_approach', 0.22, 0, 0.62),
    contactLocal: makeStoryChestFrontTransform('casket_seam_contact', 0.16, 0, 0.36),
    exitLocal: makeStoryChestFrontTransform('casket_seam_exit', 0.24, 0, 0.74),
    actorAnchor: 'feet',
    approachRadius: 1.25,
    facingTolerance: 0.75,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  }),
]);

export const BANK_CASKET_FURNISHING_META = Object.freeze({
  role: 'storage',
  functionalSlotType: 'storage_chest',
  interactionType: 'store',
  motionClearanceM: 0.12,
  articulations: BANK_CASKET_ARTICULATIONS,
  storageProfile: Object.freeze({
    kind: 'casket',
    slots: 4,
    lockable: true,
    locked: false,
    lootTags: Object.freeze(['escrow_clue', 'bank_receipt', 'lead_seal']),
  }),
  containerSpec: Object.freeze({
    kind: 'casket',
    slots: 4,
    lockable: true,
    defaultState: 'closed',
  }),
  interactionSockets: BANK_CASKET_SOCKETS,
});

/**
 * 4. 上锁空钱匣 (c11_sty_locked_empty_bank_casket)
 * Velvet forensic inspection tray, brass-cornered black-iron escrow strongbox with real hollow
 * velvet-lined interior compartment, independent rear-hinged lid, intact heavy padlock on front,
 * side false-bottom seam slid ajar revealing hidden brass catch & blank receipt slip.
 */
function buildLockedEmptyBankCasket(id, ctx = {}) {
  const vs = 0.0062;
  const bodyGrid = grid(76, 48, 60, vs);
  const lidGrid = grid(76, 48, 60, vs);
  const darkOak = paint('timber', 0x472d1d);
  const crimsonVelvet = paint('silk', 0x6e1a28);
  const blackIron = paint('metal', 0x343a44);
  const walnutCore = paint('timber', 0x573824);
  const brass = paint('metal', 0xd8a842);
  const brightBrass = paint('metal', 0xf2c85b);
  const leadSeal = paint('metal', 0x8f99a6);
  const vellum = paint('plaster', 0xf0e4c8);

  // Part A: Framed crimson-velvet forensic inspection tray + hollow lower escrow strongbox body
  stampChamferPlinth(bodyGrid, 6, 0, 8, 70, 4, 52, 2, darkOak);
  bodyGrid.box(9, 4, 11, 67, 6, 49, crimsonVelvet);
  bodyGrid.box(7, 4, 9, 69, 7, 11, darkOak);
  bodyGrid.box(7, 4, 49, 69, 7, 51, darkOak);
  bodyGrid.box(7, 4, 9, 9, 7, 51, darkOak);
  bodyGrid.box(67, 4, 9, 69, 7, 51, darkOak);

  // False-bottom walnut drawer plank slid halfway out to the right (+X = 48..63) exposing hollow underside
  bodyGrid.box(20, 6, 17, 62, 9, 39, walnutCore);
  bodyGrid.box(46, 8, 20, 58, 9, 36, crimsonVelvet);
  // Exposed secret brass spring-catch mechanism (uses MAT_METAL so total drawCalls stays <= 2)
  bodyGrid.box(50, 9, 26, 55, 11, 30, brass, MAT_METAL);
  bodyGrid.set(53, 11, 28, brightBrass(53, 11, 28), MAT_METAL);

  // Lower black-iron & walnut bank casket body (x = 14..50, y = 9..26, z = 16..40)
  bodyGrid.box(14, 9, 16, 50, 26, 40, (x, y, z) => {
    const edgeX = x <= 16 || x >= 48;
    const edgeZ = z <= 18 || z >= 38;
    const edgeY = y <= 11 || y >= 25;
    if ((edgeX && edgeZ) || (edgeY && (edgeX || edgeZ))) return blackIron(x, y, z);
    return walnutCore(x, y, z);
  });

  // Carve genuine hollow interior escrow compartment (x = 17..47, y = 12..26, z = 19..37)
  bodyGrid.clearBox(17, 12, 19, 47, 26, 37);
  // Crimson velvet lining across empty floor & interior walls + central walnut ledger divider
  bodyGrid.box(17, 12, 19, 47, 13, 37, crimsonVelvet);
  bodyGrid.box(17, 14, 19, 17, 24, 37, crimsonVelvet);
  bodyGrid.box(47, 14, 19, 47, 24, 37, crimsonVelvet);
  bodyGrid.box(18, 14, 19, 46, 24, 19, crimsonVelvet);
  bodyGrid.box(18, 14, 37, 46, 24, 37, crimsonVelvet);
  bodyGrid.box(31, 14, 20, 32, 21, 36, walnutCore);
  // Torn corner of empty voucher slip & brass slot clips left inside the hollowed chamber
  bodyGrid.box(21, 14, 23, 27, 14, 30, vellum);
  bodyGrid.box(36, 14, 24, 43, 15, 26, brass, MAT_METAL);
  bodyGrid.box(36, 14, 31, 43, 15, 33, brass, MAT_METAL);

  // Hollow side tampering crevice at right-bottom (y = 10..12, x = 47..50)
  bodyGrid.clearBox(46, 10, 20, 50, 12, 36);

  // Lower brass corner plates, vertical straps & rear lower hinge knuckles (z = 15..16, y = 24..26)
  for (const bx of [14, 47]) {
    for (const bz of [16, 37]) {
      bodyGrid.box(bx, 9, bz, bx + 3, 13, bz + 3, brass, MAT_METAL);
    }
  }
  for (const sx of [22, 42]) {
    bodyGrid.box(sx, 12, 16, sx + 2, 26, 17, brass, MAT_METAL);
    bodyGrid.box(sx, 12, 39, sx + 2, 26, 40, brass, MAT_METAL);
  }
  for (const hx of [19, 41]) {
    bodyGrid.box(hx, 24, 15, hx + 4, 26, 16, brass, MAT_METAL);
  }

  // Lower front padlock body & staple on front face (+Z = 40..44)
  bodyGrid.box(29, 20, 40, 35, 25, 42, brass, MAT_METAL);
  bodyGrid.box(28, 13, 41, 36, 21, 44, blackIron, MAT_METAL);
  bodyGrid.box(31, 15, 44, 33, 18, 44, brass, MAT_METAL);

  // Blank cream escrow receipt slip & severed lead seal tag spilling out of side seam onto tray
  for (let i = 0; i <= 14; i += 1) {
    const rx = 49 + i;
    const ry = Math.max(6, 10 - Math.floor(i * 0.3));
    bodyGrid.box(rx, ry, 23, rx, ry + 1, 33, vellum, MAT_MATTE);
  }
  bodyGrid.box(57, 8, 25, 59, 8, 27, 0xb8242c, MAT_MATTE);
  strand(bodyGrid, [[46, 11, 39], [52, 7, 43], [58, 7, 44]], brass, 0, MAT_METAL);
  bodyGrid.ellipsoid(59, 7, 44, 2.4, 1.2, 2.4, leadSeal, MAT_METAL);

  // Part B: Independent Rear-Hinged Strongbox Lid (bank_casket_lid, pivots around rear edge z = 15.5, y = 26.5)
  lidGrid.box(14, 27, 16, 50, 33, 40, (x, y, z) => {
    const edgeX = x <= 16 || x >= 48;
    const edgeZ = z <= 18 || z >= 38;
    const edgeY = y <= 27 || y >= 31;
    if ((edgeX && edgeZ) || (edgeY && (edgeX || edgeZ))) return blackIron(x, y, z);
    return walnutCore(x, y, z);
  });
  // Carve hollow underside inside the lid and line with crimson velvet
  lidGrid.clearBox(17, 27, 19, 47, 31, 37);
  lidGrid.box(17, 32, 19, 47, 32, 37, crimsonVelvet);

  // Upper brass corner reinforcement plates, domed iron top, brass straps, iron carry bail & rear upper hinge knuckles
  for (const bx of [14, 47]) {
    for (const bz of [16, 37]) {
      lidGrid.box(bx, 29, bz, bx + 3, 34, bz + 3, brass, MAT_METAL);
    }
  }
  lidGrid.box(16, 33, 18, 48, 36, 38, blackIron, MAT_METAL);
  for (const sx of [22, 42]) {
    lidGrid.box(sx, 27, 16, sx + 2, 36, 40, brass, MAT_METAL);
  }
  for (const hx of [19, 41]) {
    lidGrid.box(hx, 27, 15, hx + 4, 29, 16, brass, MAT_METAL);
  }
  // Upper front clasp tongue engaging padlock
  lidGrid.box(29, 26, 40, 35, 29, 42, brass, MAT_METAL);
  strand(lidGrid, [[27, 36, 28], [29, 40, 28], [35, 40, 28], [37, 36, 28]], blackIron, 1.2, MAT_METAL);

  const fullGrid = grid(76, 48, 60, vs);
  for (let i = 0; i < fullGrid.cells.length; i += 1) {
    if (bodyGrid.cells[i]) fullGrid.cells[i] = bodyGrid.cells[i];
    if (lidGrid.cells[i]) fullGrid.cells[i] = lidGrid.cells[i];
  }

  return assembleArticulatedStoryChest(
    id,
    fullGrid,
    bodyGrid,
    lidGrid,
    'bank_casket_lid',
    BANK_CASKET_ARTICULATIONS,
    ctx,
    { roughness: 0.78, metalness: 0.24 },
    { roughness: 0.62, metalness: 0.44 }
  );
}

/**
 * 5. 半本遇险志 (c11_sty_half_shipwreck_logbook)
 * Sea-salt encrusted driftwood cradle plank, peeling leather half-torn waterlogged logbook
 * with curled tide-stained pages, standing brass navigator dividers, and captain's brass whistle.
 */
function buildHalfShipwreckLogbook(id, ctx) {
  const g = grid(76, 52, 60, 0.0062);
  const driftwood = paint('timber', 0x6c5947);
  const darkDrift = paint('timber', 0x45372b);
  const saltCrust = paint('plaster', 0xe8edf0);
  const wetLeather = paint('fur', 0x3b261b);
  const dampPage = paint('plaster', 0xdccfae);
  const tideStain = paint('glaze', 0x7b989e);
  const brass = paint('metal', 0xd6a640);
  const verdigris = paint('glaze', 0x4b8f7a);

  // Curved sea-salt-crusted driftwood slab cradle (y = 0..20, higher at -Z back to prop logbook)
  for (let z = 10; z <= 50; z += 1) {
    const rise = z < 26 ? Math.round((26 - z) * 0.55) : 0;
    for (let x = 8; x <= 68; x += 1) {
      const taper = Math.round(Math.sin(z * 0.16) * 2.5);
      if (x < 10 + taper || x > 66 + taper) continue;
      const saltEdge =
        (x <= 13 + taper || x >= 63 + taper || z >= 47) && (x * 3 + z * 5) % 4 === 0;
      g.box(
        x,
        0,
        z,
        x,
        5 + rise,
        z,
        saltEdge ? saltCrust : (x + z) % 11 === 0 ? darkDrift : driftwood
      );
    }
  }

  // Waterlogged peeling leather maritime logbook tilted on driftwood (x = 14..52, z = 16..42)
  for (let z = 16; z <= 42; z += 1) {
    const baseY = 6 + (z < 26 ? Math.round((26 - z) * 0.55) : 0);
    for (let x = 14; x <= 52; x += 1) {
      // Peeling leather lower cover
      const peelLift = x <= 17 && z >= 35 ? 2 : 0;
      g.box(x, baseY, z, x, baseY + 1 + peelLift, z, (x + z) % 8 === 0 ? verdigris : wetLeather);

      // Left intact curled pages (x = 16..33) vs right half ripped/charred stubs (x = 35..49)
      if (x >= 16 && x <= 33 && z >= 18 && z <= 40) {
        const arch = Math.round(Math.sin(((x - 16) / 17) * Math.PI) * 3.0);
        const curl = x <= 19 ? Math.round((20 - x) * 1.1) : 0;
        const pageTop = baseY + 4 + arch + curl;
        const isInk = z % 3 === 0 && x >= 20 && x <= 30;
        const isTide = x + z > 62;
        g.box(
          x,
          baseY + 2,
          z,
          x,
          pageTop,
          z,
          isInk ? 0x2a2b30 : isTide ? tideStain : dampPage
        );
      } else if (x === 34 && z >= 17 && z <= 41) {
        // Stitched spine ridge
        g.box(x, baseY + 1, z, x, baseY + 5, z, wetLeather);
      } else if (x >= 35 && x <= 48 && z >= 18 && z <= 40) {
        // Jagged torn & storm-scorched half-page stubs!
        const tearLimit = 40 + ((z * 7) % 7);
        if (x <= tearLimit) {
          const charEdge = x >= tearLimit - 1;
          g.box(
            x,
            baseY + 2,
            z,
            x,
            baseY + 4,
            z,
            charEdge ? 0x262322 : tideStain
          );
        }
      }
    }
  }

  // Two-legged brass navigator dividers standing upright in an inverted V pinning the pages!
  const hingePos = [31, 36, 26];
  strand(g, [[25, 13, 30], hingePos], brass, 1.1, MAT_METAL);
  strand(g, [[38, 11, 32], hingePos], brass, 1.1, MAT_METAL);
  g.ellipsoid(31, 38, 26, 2.0, 2.8, 2.0, brass, MAT_METAL);
  strand(g, [[27, 23, 28], [35, 22, 29]], brass, 0.8, MAT_METAL);

  // Captain's chained brass bosun pipe whistle resting on front-right salted driftwood
  strand(g, [[46, 7, 43], [58, 7, 41]], brass, 1.3, MAT_METAL);
  g.ellipsoid(59, 8, 41, 2.4, 2.2, 2.2, brass, MAT_METAL);
  strand(g, [[46, 7, 43], [41, 6, 46], [35, 6, 45]], verdigris, 0.9, MAT_MATTE);

  return finalizeClue(id, g, ctx);
}

/**
 * 6. 迷途信鸽笼 (c11_sty_belled_stray_pigeon_cage)
 * Fine split-bamboo vaulted carrier-pigeon cage with oak base tray, wooden perch, celadon feed/water
 * jars, front lattice wicket door swung ajar, engraved brass leg-band message tube, bell & white feathers.
 */
function buildBelledStrayPigeonCage(id, ctx) {
  const g = grid(68, 78, 66, 0.0065);
  const oakTray = paint('timber', 0x69462d);
  const bamboo = paint('timber', 0xc9a563);
  const darkBamboo = paint('timber', 0x8f6d38);
  const celadonJar = paint('glaze', 0x6eb5a8);
  const brass = paint('metal', 0xdba942);
  const featherWhite = paint('feather', 0xf0eee8);
  const vellum = paint('plaster', 0xf2e4c4);

  // Pegged oak base tray with corner feet (x = 12..54, z = 10..48, y = 0..7)
  for (const fx of [13, 53]) {
    for (const fz of [11, 47]) {
      g.box(fx - 1, 0, fz - 1, fx + 1, 2, fz + 1, darkBamboo);
    }
  }
  g.box(12, 2, 10, 54, 5, 48, oakTray);
  g.box(12, 5, 10, 54, 8, 12, darkBamboo);
  g.box(12, 5, 46, 54, 8, 48, darkBamboo);
  g.box(12, 5, 10, 14, 8, 48, darkBamboo);
  g.box(52, 5, 10, 54, 8, 48, darkBamboo);
  // Open front doorway threshold gap (x = 27..39, z = 46..48) + spilled golden millet extending forward
  g.clearBox(28, 6, 46, 38, 8, 48);
  g.box(18, 2, 48, 52, 4, 58, oakTray);

  // Interior wooden perch bar + two miniature celadon-glazed feed & water jars + spilled grain
  strand(g, [[14, 24, 28], [52, 24, 28]], darkBamboo, 1.5, MAT_MATTE);
  lathe(g, 21, 20, [[5, 3.5], [8, 4.5], [12, 3.8], [13, 4.2]], celadonJar);
  lathe(g, 44, 20, [[5, 3.5], [8, 4.5], [11, 3.6]], celadonJar);
  g.ellipsoid(28, 6, 34, 4.5, 1.3, 3.5, 0xe6b845);

  // Split-bamboo vertical bars around perimeter & vaulted arched bamboo dome ribs (y = 8..62)
  const cageTopY = 44;
  for (let x = 13; x <= 53; x += 4) {
    // Back wall bars
    g.box(x, 8, 11, x, cageTopY, 11, x % 8 === 1 ? darkBamboo : bamboo);
    // Front wall bars (leaving open doorway x = 27..39, y = 8..32!)
    if (x < 27 || x > 39) {
      g.box(x, 8, 47, x, cageTopY, 47, x % 8 === 1 ? darkBamboo : bamboo);
    } else {
      g.box(x, 33, 47, x, cageTopY, 47, bamboo);
    }
  }
  for (let z = 11; z <= 47; z += 4) {
    g.box(13, 8, z, 13, cageTopY, z, z % 8 === 3 ? darkBamboo : bamboo);
    g.box(53, 8, z, 53, cageTopY, z, z % 8 === 3 ? darkBamboo : bamboo);
  }
  // Horizontal bamboo weaving bands
  for (const hy of [18, 32, 44]) {
    g.box(13, hy, 11, 53, hy, 11, darkBamboo);
    g.box(13, hy, 11, 13, hy, 47, darkBamboo);
    g.box(53, hy, 11, 53, hy, 47, darkBamboo);
    if (hy === 32 || hy === 44) {
      g.box(13, hy, 47, 53, hy, 47, darkBamboo);
    } else {
      g.box(13, hy, 47, 26, hy, 47, darkBamboo);
      g.box(40, hy, 47, 53, hy, 47, darkBamboo);
    }
  }

  // Vaulted bamboo dome ribs arching across X to central ridge spine + brass hanging ring
  for (let z = 11; z <= 47; z += 4) {
    const ribPts = [];
    for (let deg = 0; deg <= 180; deg += 12) {
      const rad = (deg * Math.PI) / 180;
      ribPts.push([
        Math.round(33 - Math.cos(rad) * 20),
        Math.round(cageTopY + Math.sin(rad) * 18),
        z,
      ]);
    }
    strand(g, ribPts, z % 8 === 3 ? darkBamboo : bamboo, 0, MAT_MATTE);
  }
  g.box(32, 61, 11, 34, 63, 47, darkBamboo);
  for (let deg = 0; deg < 360; deg += 10) {
    const rad = (deg * Math.PI) / 180;
    g.ellipsoid(
      Math.round(33 + Math.cos(rad) * 4.5),
      Math.round(68 + Math.sin(rad) * 4.5),
      29,
      1.2,
      1.2,
      1.2,
      brass,
      MAT_METAL
    );
  }
  g.box(32, 62, 28, 34, 65, 30, brass, MAT_METAL);

  // Front small bamboo wicket door swung open outward (+Z = 47..56)
  for (let s = 0; s <= 11; s += 1) {
    const dx = 26 - Math.round(s * 0.45);
    const dz = 47 + Math.round(s * 0.8);
    g.box(dx, 8, dz, dx, 31, dz, s === 0 || s === 11 ? darkBamboo : s % 3 === 0 ? bamboo : 0);
    g.set(dx, 8, dz, darkBamboo(dx, 8, dz));
    g.set(dx, 20, dz, darkBamboo(dx, 20, dz));
    g.set(dx, 31, dz, darkBamboo(dx, 31, dz));
  }

  // Engraved brass leg-band message cylinder, small brass pigeon bell & fallen white feathers on front threshold!
  g.box(34, 5, 51, 42, 7, 53, brass, MAT_METAL);
  g.box(42, 5, 51, 45, 7, 53, vellum, MAT_MATTE);
  g.set(37, 8, 52, 0xffd066, MAT_GLOW);
  g.ellipsoid(31, 6, 53, 2.2, 2.2, 2.2, brass, MAT_METAL);
  strand(g, [[21, 5, 50], [26, 6, 53], [29, 5, 55]], featherWhite, 1.3, MAT_MATTE);
  strand(g, [[44, 5, 49], [48, 6, 53]], featherWhite, 1.1, MAT_MATTE);

  return finalizeClue(id, g, ctx);
}

/**
 * 7. 夹花旧日记 (c11_sty_pressed_flower_old_diary)
 * Carved walnut slanted book-lectern, open clasped brown-leather travel diary covered in ink lines,
 * pressed golden calendula & violet flower bookmark between pages, and goose-quill pen in inkwell.
 */
function buildPressedFlowerOldDiary(id, ctx) {
  const g = grid(76, 54, 60, 0.006);
  const walnut = paint('timber', 0x4a2e1d);
  const darkWalnut = paint('timber', 0x301d12);
  const brownLeather = paint('fur', 0x6e4326);
  const vellum = paint('plaster', 0xf0e4c8);
  const agedPage = paint('plaster', 0xd8c7a3);
  const stemGreen = paint('silk', 0x3b784a);
  const marigold = paint('silk', 0xebb134);
  const violetPetal = paint('silk', 0x7a4ca6);
  const quillWhite = paint('feather', 0xf3f0e8);
  const brass = paint('metal', 0xd4a442);

  // Carved walnut desktop lectern tray + slanted reading rest + rear support prop
  stampChamferPlinth(g, 8, 0, 12, 68, 5, 50, 2, darkWalnut);
  const slope = 0.34;
  for (let dy = 0; dy <= 28; dy += 1) {
    const y = 5 + dy;
    const zLect = Math.round(40 - dy * slope);
    g.box(11, y, zLect - 2, 56, y, zLect, dy % 7 === 0 ? darkWalnut : walnut);
  }
  // Front page-stop ledge & rear support pillar
  g.box(11, 5, 39, 56, 9, 43, walnut);
  g.box(29, 5, 16, 37, 25, 22, darkWalnut);

  // Open brown-leather buckled diary laid across slanted walnut lectern (x = 13..54)
  for (let dy = 2; dy <= 26; dy += 1) {
    const y = 5 + dy;
    const zSurf = Math.round(40 - dy * slope) + 1;
    for (let x = 13; x <= 54; x += 1) {
      g.set(x, y, zSurf, brownLeather(x, y, zSurf));
      if (x >= 15 && x <= 52 && dy >= 3 && dy <= 25) {
        const distSpine = Math.abs(x - 33.5);
        const pageCurve = distSpine < 2 ? 1 : Math.round(2.6 * Math.sin(((distSpine - 1) / 18) * Math.PI));
        const isInk =
          x < 32 && x >= 18 && x <= 30 && dy % 3 === 0 && dy >= 6 && dy <= 22;
        const pCol = isInk ? 0x2a2726 : x < 33 ? vellum : agedPage;
        g.box(x, y, zSurf + 1, x, y, zSurf + 1 + pageCurve, pCol);
      }
    }
  }
  // Brown leather buckle clasp strap hanging off right cover + scarlet bookmark ribbon draping over front ledge
  g.box(53, 16, 32, 57, 20, 35, brownLeather);
  g.box(56, 17, 33, 58, 19, 36, brass, MAT_METAL);
  strand(g, [[33, 8, 41], [34, 6, 46], [36, 5, 48]], 0xc93038, 1.0, MAT_MATTE);

  // Pressed golden calendula & violet flower specimen flattened onto right diary page (x = 37..49)
  const pZ = (dy) => Math.round(40 - dy * slope) + 5;
  strand(g, [[41, 11, pZ(6)], [43, 18, pZ(13)], [45, 23, pZ(18)]], stemGreen, 0.7, MAT_MATTE);
  strand(g, [[43, 16, pZ(11)], [39, 21, pZ(16)]], stemGreen, 0.7, MAT_MATTE);
  g.ellipsoid(45, 24, pZ(19), 3.0, 2.8, 0.9, marigold, MAT_MATTE);
  g.set(45, 24, pZ(19) + 1, 0xc94228, MAT_MATTE);
  g.ellipsoid(39, 22, pZ(17), 2.5, 2.4, 0.9, violetPetal, MAT_MATTE);
  g.set(39, 22, pZ(17) + 1, 0xffe47a, MAT_GLOW);

  // Brass inkwell & white goose-quill pen resting upright on the right extension of the walnut plinth
  lathe(g, 62, 34, [[5, 4.2], [8, 4.6], [11, 3.0], [13, 3.4]], brass, MAT_METAL);
  strand(
    g,
    [
      [62, 12, 34],
      [64, 26, 30],
      [66, 42, 24],
    ],
    quillWhite,
    1.4,
    MAT_MATTE
  );

  return finalizeClue(id, g, ctx);
}

/**
 * 8. 褪色通缉令 (c11_sty_faded_bounty_poster_board)
 * Roadside mortised timber notice-board stand with pitched rain-hood roof, layered weather-faded
 * curled parchment posters pinned with rusted tacks, torn-corner portrait, and pinned dagger.
 */
function buildFadedBountyPosterBoard(id, ctx) {
  const g = grid(74, 96, 50, 0.0068);
  const cobble = paint('ashlar', 0x4b5159);
  const moss = paint('fur', 0x41613b);
  const weatheredPine = paint('timber', 0x735238);
  const darkTimber = paint('timber', 0x4a311f);
  const roofTile = paint('tile', 0x543a2b);
  const oldVellum = paint('plaster', 0xe5d6b5);
  const fadedSheet = paint('plaster', 0xc7b693);
  const rustedIron = paint('metal', 0x784a35);
  const steelBlade = paint('metal', 0xc2ccd6);

  // Roadside cobblestone & mossy kerb base (y = 0..8)
  stampChamferPlinth(g, 8, 0, 12, 66, 7, 38, 3, (x, y, z) =>
    y >= 5 && (x + z) % 7 === 0 ? moss(x, y, z) : cobble(x, y, z)
  );

  // Twin mortised timber upright posts + diagonal foot braces + wide planked notice board
  for (const px of [15, 59]) {
    g.box(px - 2, 7, 22, px + 2, 82, 27, darkTimber);
    // Front & rear foot knee-braces
    for (let s = 0; s <= 10; s += 1) {
      g.box(px - 1, 7 + s, 16 + Math.round(s * 0.6), px + 1, 8 + s, 33 - Math.round(s * 0.6), darkTimber);
    }
  }
  // Planked notice backing board (y = 24..78, x = 17..57, z = 23..26)
  for (let y = 24; y <= 78; y += 1) {
    const seam = y % 9 === 0;
    g.box(17, y, 23, 57, y, 26, seam ? darkTimber : weatheredPine);
  }

  // Pitched shingled wooden rain-hood roof overhanging front & back (y = 78..91)
  for (let dz = -10; dz <= 10; dz += 1) {
    const ry = 89 - Math.round(Math.abs(dz) * 0.85);
    g.box(10, ry - 2, 25 + dz, 64, ry, 25 + dz, Math.abs(dz) >= 9 ? darkTimber : roofTile);
  }
  g.box(13, 78, 22, 61, 88, 27, darkTimber);

  // Background older overlapped faded notices on left & upper-right (+Z = 27)
  g.box(19, 44, 27, 35, 72, 27, fadedSheet);
  g.box(40, 48, 27, 55, 74, 27, fadedSheet);
  for (const [tx, ty] of [
    [20, 71],
    [34, 71],
    [41, 73],
    [54, 73],
  ]) {
    g.box(tx, ty, 27, tx + 1, ty + 1, 28, rustedIron, MAT_METAL);
  }

  // Main foreground rain-faded parchment bounty poster (x = 24..51, y = 30..69, z = 28)
  // with torn-off lower-right corner and curled bottom-left corner!
  for (let y = 30; y <= 69; y += 1) {
    for (let x = 24; x <= 51; x += 1) {
      // Torn-away lower-right diagonal corner
      if (x - y >= 13 + ((y * 3) % 3)) continue;
      const curlZ = x <= 28 && y <= 35 ? 28 + Math.round((35 - y + 29 - x) * 0.35) : 28;
      // Portrait frame & charcoal silhouette (x = 31..43, y = 46..61)
      const inPortraitFrame =
        (x === 31 || x === 43 || y === 46 || y === 61) &&
        x >= 31 &&
        x <= 43 &&
        y >= 46 &&
        y <= 61;
      const inHead = Math.hypot((x - 37) / 3.4, (y - 55) / 3.8) <= 1.0;
      const inShoulders = y >= 47 && y <= 51 && Math.abs(x - 37) <= 4.5;
      const inText = y <= 43 && y >= 34 && y % 3 === 0 && x >= 27 && x <= 45;
      const inSeal = x >= 27 && x <= 31 && y >= 33 && y <= 37;

      const col = inSeal
        ? 0xb8302c
        : inPortraitFrame || inHead || inShoulders || inText
          ? 0x332e2a
          : (x + y) % 17 === 0
            ? fadedSheet
            : oldVellum;
      g.set(x, y, curlZ, col);
    }
  }
  // Rusted iron tacks + steel dagger pinning upper-left corner at a sharp outward angle!
  g.box(49, 67, 28, 50, 68, 29, rustedIron, MAT_METAL);
  strand(g, [[27, 65, 26], [25, 67, 33]], steelBlade, 1.1, MAT_METAL);
  g.box(23, 66, 33, 27, 69, 34, rustedIron, MAT_METAL);
  strand(g, [[25, 68, 34], [23, 70, 40]], darkTimber, 1.3, MAT_MATTE);

  return finalizeClue(id, g, ctx);
}

export const WAYSTATION_TRUNK_ARTICULATIONS = Object.freeze([
  Object.freeze({
    node: 'waystation_trunk_lid',
    type: 'hinge',
    axis: Object.freeze([1, 0, 0]),
    pivot: Object.freeze([-0.0136, 0.2278, -0.1088]),
    angle: -1.52,
    maxAngle: 1.52,
    damping: 11,
  }),
]);

export const WAYSTATION_TRUNK_SOCKETS = Object.freeze([
  Object.freeze({
    id: 'c11_sty_unclaimed_waystation_trunk_sock_lid',
    entityId: 'c11_sty_unclaimed_waystation_trunk',
    floorId: 0,
    part: 'waystation_trunk_lid',
    actionId: 'act_open_waystation_trunk_lid',
    labelZh: '掀开驿站箱盖',
    exitLabelZh: '合上驿站箱盖',
    approachLocal: makeStoryChestFrontTransform('trunk_lid_approach', 0, 0, 0.62),
    contactLocal: makeStoryChestFrontTransform('trunk_lid_contact', 0, 0, 0.36),
    exitLocal: makeStoryChestFrontTransform('trunk_lid_exit', 0, 0, 0.74),
    actorAnchor: 'feet',
    approachRadius: 1.3,
    facingTolerance: 0.75,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  }),
  Object.freeze({
    id: 'c11_sty_unclaimed_waystation_trunk_sock_tag',
    entityId: 'c11_sty_unclaimed_waystation_trunk',
    floorId: 0,
    actionId: 'act_read_waystation_claim_tag',
    labelZh: '查看驿站行李牌',
    approachLocal: makeStoryChestFrontTransform('trunk_tag_approach', 0.26, 0, 0.62),
    contactLocal: makeStoryChestFrontTransform('trunk_tag_contact', 0.2, 0, 0.36),
    exitLocal: makeStoryChestFrontTransform('trunk_tag_exit', 0.28, 0, 0.74),
    actorAnchor: 'feet',
    approachRadius: 1.3,
    facingTolerance: 0.75,
    alignDuration: 0.25,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  }),
]);

export const WAYSTATION_TRUNK_FURNISHING_META = Object.freeze({
  role: 'storage',
  functionalSlotType: 'storage_chest',
  interactionType: 'store',
  motionClearanceM: 0.14,
  articulations: WAYSTATION_TRUNK_ARTICULATIONS,
  storageProfile: Object.freeze({
    kind: 'trunk',
    slots: 8,
    lockable: true,
    locked: false,
    lootTags: Object.freeze(['waystation_luggage', 'transit_letters', 'travel_cloak']),
  }),
  containerSpec: Object.freeze({
    kind: 'trunk',
    slots: 8,
    lockable: true,
    defaultState: 'closed',
  }),
  interactionSockets: WAYSTATION_TRUNK_SOCKETS,
});

/**
 * 9. 驿站无主箱 (c11_sty_unclaimed_waystation_trunk)
 * Slatted camphor-wood moisture pallet, hollow domed-lid leather expedition steamer trunk with
 * independent rear-hinged vaulted lid, linen-lined divided storage chamber (folded teal cloak,
 * tied transit letters & brass compass), multi-city transit labels, twin straps & baggage claim tag.
 */
function buildUnclaimedWaystationTrunk(id, ctx = {}) {
  const vs = 0.0068;
  const bodyGrid = grid(82, 58, 60, vs);
  const lidGrid = grid(82, 58, 60, vs);
  const camphorPallet = paint('timber', 0x8f6b45);
  const trunkLeather = paint('fur', 0x5c3620);
  const strapLeather = paint('timber', 0x361f13);
  const woodSlat = paint('timber', 0x7a5332);
  const brass = paint('metal', 0xdca942);
  const iron = paint('metal', 0x454d57);
  const labelCream = paint('plaster', 0xede0c2);
  const labelTeal = paint('silk', 0x3c7882);
  const labelCoral = paint('silk', 0xb8463c);

  // Part A: Slatted camphor-wood moisture-proof waystation pallet skid (y = 0..6) + hollow lower trunk body
  for (const bz of [14, 29, 44]) {
    bodyGrid.box(10, 0, bz - 2, 72, 4, bz + 2, camphorPallet);
  }
  for (let x = 10; x <= 70; x += 7) {
    bodyGrid.box(x, 4, 11, x + 4, 6, 47, camphorPallet);
  }

  // Lower steamer trunk shell (x = 13..69, z = 14..45, y = 7..33)
  for (let z = 14; z <= 45; z += 1) {
    for (let x = 13; x <= 69; x += 1) {
      const isStrap = (x >= 23 && x <= 26) || (x >= 56 && x <= 59);
      const isEdgeBand = x <= 14 || x >= 68 || z === 14 || z === 45;
      for (let y = 7; y <= 33; y += 1) {
        const col = isStrap
          ? strapLeather
          : isEdgeBand
            ? strapLeather
            : trunkLeather;
        bodyGrid.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Carve genuine hollow interior storage bay (x = 17..65, y = 10..33, z = 18..41)
  bodyGrid.clearBox(17, 10, 18, 65, 33, 41);
  // Striped linen & camphor-wood lining + interior wooden divider creating 2 organized bays
  bodyGrid.box(17, 10, 18, 65, 10, 41, camphorPallet);
  for (let y = 11; y <= 31; y += 1) {
    const lineFn = y % 3 === 0 ? labelTeal : labelCream;
    bodyGrid.box(17, y, 18, 17, y, 41, lineFn);
    bodyGrid.box(65, y, 18, 65, y, 41, lineFn);
    bodyGrid.box(18, y, 18, 64, y, 18, lineFn);
    bodyGrid.box(18, y, 41, 64, y, 41, lineFn);
  }
  bodyGrid.box(44, 11, 19, 45, 27, 40, woodSlat);

  // Stowed traveler keepsakes inside hollow trunk: folded teal wool cloak, tied letters & brass pocket compass
  bodyGrid.box(20, 11, 21, 41, 17, 38, labelTeal);
  bodyGrid.box(22, 18, 23, 39, 20, 36, labelCoral);
  bodyGrid.box(48, 11, 21, 61, 15, 32, labelCream);
  bodyGrid.box(53, 11, 21, 55, 16, 32, labelCoral);
  bodyGrid.ellipsoid(55, 13, 36, 3.2, 1.5, 3.2, brass, MAT_METAL);

  // Lower brass corner bumpers, buckles, lower lock keeper, side iron drop-handles & rear lower hinge knuckles
  for (const bx of [13, 66]) {
    for (const bz of [14, 42]) {
      bodyGrid.box(bx, 7, bz, bx + 3, 12, bz + 3, brass, MAT_METAL);
      bodyGrid.box(bx, 31, bz, bx + 3, 33, bz + 3, brass, MAT_METAL);
    }
  }
  for (const sx of [23, 56]) {
    bodyGrid.box(sx, 22, 45, sx + 3, 27, 46, brass, MAT_METAL);
  }
  bodyGrid.box(38, 29, 45, 44, 33, 47, brass, MAT_METAL);
  bodyGrid.box(40, 26, 46, 42, 30, 48, iron, MAT_METAL);
  for (const hx of [20, 58]) {
    bodyGrid.box(hx, 30, 13, hx + 4, 33, 14, brass, MAT_METAL);
  }
  strand(bodyGrid, [[13, 25, 25], [10, 22, 29], [13, 25, 33]], iron, 1.1, MAT_METAL);
  strand(bodyGrid, [[69, 25, 25], [72, 22, 29], [69, 25, 33]], iron, 1.1, MAT_METAL);

  // Front multi-city customs transit paper labels & dangling wooden baggage claim tag
  bodyGrid.box(29, 15, 45, 36, 23, 46, labelCream);
  bodyGrid.box(31, 18, 46, 34, 21, 46, labelCoral);
  bodyGrid.box(47, 17, 45, 54, 25, 46, labelTeal);
  strand(bodyGrid, [[72, 22, 29], [74, 16, 33]], strapLeather, 0.8, MAT_MATTE);
  bodyGrid.box(72, 8, 31, 75, 16, 36, camphorPallet);
  bodyGrid.set(74, 12, 34, 0xc92a2a, MAT_MATTE);

  // Part B: Independent Rear-Hinged Domed Leather Lid (waystation_trunk_lid, pivots around z = 14, y = 33.5)
  for (let z = 14; z <= 45; z += 1) {
    const nz = (z - 29.5) / 16.0;
    const domeH = Math.round(9 * Math.max(0, 1 - nz * nz));
    const topY = 38 + domeH;
    for (let x = 13; x <= 69; x += 1) {
      const isStrap = (x >= 23 && x <= 26) || (x >= 56 && x <= 59);
      const isEdgeBand = x <= 14 || x >= 68 || z === 14 || z === 45;
      for (let y = 34; y <= topY; y += 1) {
        const isMidSeam = y === 34;
        const isWoodRib = y >= 37 && (z === 21 || z === 29 || z === 37);
        const col = isStrap
          ? strapLeather
          : isMidSeam || isEdgeBand
            ? strapLeather
            : isWoodRib
              ? woodSlat
              : trunkLeather;
        lidGrid.set(x, y, z, col(x, y, z));
      }
    }
    // Hollow out vaulted lid underside lined with cream canvas
    if (z >= 18 && z <= 41 && domeH >= 3) {
      lidGrid.clearBox(17, 34, z, 65, 35 + domeH, z);
      lidGrid.box(17, 36 + domeH, z, 65, 36 + domeH, z, labelCream);
    }
  }
  // Upper lid brass rim corners, rivets, upper clasp plate, rear upper hinge knuckles & top transit label
  for (const bx of [13, 66]) {
    for (const bz of [14, 42]) {
      lidGrid.box(bx, 34, bz, bx + 3, 37, bz + 3, brass, MAT_METAL);
    }
  }
  for (let x = 17; x <= 65; x += 6) {
    lidGrid.set(x, 34, 45, brass(x, 34, 45), MAT_METAL);
    lidGrid.set(x, 34, 14, brass(x, 34, 14), MAT_METAL);
  }
  lidGrid.box(38, 34, 45, 44, 37, 47, brass, MAT_METAL);
  for (const hx of [20, 58]) {
    lidGrid.box(hx, 34, 13, hx + 4, 37, 14, brass, MAT_METAL);
  }
  for (let z = 23; z <= 33; z += 1) {
    const nz = (z - 29.5) / 16.0;
    const ty = 39 + Math.round(9 * Math.max(0, 1 - nz * nz));
    for (let x = 31; x <= 41; x += 1) {
      lidGrid.set(x, ty, z, x <= 33 || z === 23 ? labelCoral(x, ty, z) : labelCream(x, ty, z));
    }
  }

  const fullGrid = grid(82, 58, 60, vs);
  for (let i = 0; i < fullGrid.cells.length; i += 1) {
    if (bodyGrid.cells[i]) fullGrid.cells[i] = bodyGrid.cells[i];
    if (lidGrid.cells[i]) fullGrid.cells[i] = lidGrid.cells[i];
  }

  return assembleArticulatedStoryChest(
    id,
    fullGrid,
    bodyGrid,
    lidGrid,
    'waystation_trunk_lid',
    WAYSTATION_TRUNK_ARTICULATIONS,
    ctx,
    { roughness: 0.80, metalness: 0.22 },
    { roughness: 0.72, metalness: 0.30 }
  );
}

/* ==========================================================================
 * GROUP B: 9 URBAN UNDERCURRENTS, COLD-CASE DOSSIERS & NIGHTWATCH EVIDENCE
 * ========================================================================== */

/**
 * 10. 带泥暗门钥 (c11_sty_muddy_trapdoor_key_loop)
 * Bluestone forensic evidence tray, heavy forged iron ring-loop threading three wildly distinct
 * moss-and-river-mud-stained brass & black-iron antique trapdoor keys + numbered wood tag.
 */
function buildMuddyTrapdoorKeyLoop(id, ctx) {
  const g = grid(76, 40, 60, 0.0058);
  const bluestone = paint('ashlar', 0x3f4a54);
  const darkSlate = paint('ashlar', 0x2b323a);
  const riverMud = paint('fur', 0x4a3d2e);
  const greenMoss = paint('fur', 0x3e663b);
  const iron = paint('metal', 0x454d59);
  const rustedIron = paint('metal', 0x754935);
  const brass = paint('metal', 0xd6a43e);
  const woodTag = paint('timber', 0x8f663e);

  // Recessed bluestone evidence dish with raised tilted resting ridge at left (-X)
  stampChamferPlinth(g, 6, 0, 8, 70, 5, 52, 3, darkSlate);
  g.box(9, 5, 11, 67, 8, 13, bluestone);
  g.box(9, 5, 47, 67, 8, 49, bluestone);
  g.box(9, 5, 11, 11, 8, 49, bluestone);
  g.box(65, 5, 11, 67, 8, 49, bluestone);
  // Slanted stone pillow ridge supporting the heavy key loop at left (rising to y = 18)
  for (let x = 13; x <= 31; x += 1) {
    const h = 5 + Math.round((31 - x) * 0.72);
    g.box(x, 5, 16, x, h, 44, bluestone);
  }

  // Large forged iron keeper loop propped at a steep inspection angle (y up to 25)
  for (let deg = 0; deg < 360; deg += 5) {
    const rad = (deg * Math.PI) / 180;
    const kx = Math.round(22 + Math.cos(rad) * 8.5);
    const kz = Math.round(30 + Math.sin(rad) * 8.5);
    const ky = 11 + Math.round((31 - kx) * 0.72);
    const muddy = deg > 170 && deg < 280;
    g.ellipsoid(
      kx,
      ky,
      kz,
      1.7,
      1.6,
      1.7,
      muddy ? riverMud : iron,
      muddy ? MAT_MATTE : MAT_METAL
    );
  }

  // Three bizarrely warded trapdoor keys fanned across the bluestone tray + river mud & moss clumps!
  const keys = [
    { z0: 23, z1: 17, len: 30, metal: brass, teeth: [22, 26, 29], bowR: 4.0 },
    { z0: 30, z1: 30, len: 34, metal: iron, teeth: [25, 29, 32, 34], bowR: 4.4 },
    { z0: 37, z1: 43, len: 27, metal: rustedIron, teeth: [19, 23, 26], bowR: 3.6 },
  ];
  for (const k of keys) {
    // Key bow overlapping the iron loop
    for (let deg = 0; deg < 360; deg += 12) {
      const rad = (deg * Math.PI) / 180;
      g.ellipsoid(
        Math.round(29 + Math.cos(rad) * k.bowR),
        10,
        Math.round(k.z0 + Math.sin(rad) * (k.bowR * 0.8)),
        1.2,
        1.2,
        1.2,
        k.metal,
        MAT_METAL
      );
    }
    // Shaft sloping down onto bluestone tray floor
    strand(
      g,
      [
        [32, 9, k.z0],
        [32 + k.len, 6, k.z1],
      ],
      k.metal,
      1.3,
      MAT_METAL
    );
    // Asymmetric labyrinthine bit teeth along key end
    for (const tOff of k.teeth) {
      const u = tOff / k.len;
      const tx = Math.round(32 + tOff);
      const tz = Math.round(k.z0 + (k.z1 - k.z0) * u);
      g.box(tx - 1, 6, tz + 1, tx, 8, tz + 5, k.metal, MAT_METAL);
      if (tOff % 2 === 0) g.clearBox(tx, 7, tz + 3, tx, 7, tz + 3);
    }
  }

  // Caked river-mud & green moss patches clinging to key wards and tray floor
  g.ellipsoid(58, 6, 33, 4.5, 1.5, 3.5, riverMud);
  g.ellipsoid(54, 7, 20, 3.2, 1.3, 2.8, greenMoss);
  g.ellipsoid(18, 12, 36, 3.0, 1.5, 2.5, greenMoss);

  // Incised numbered oak evidence tally tag tied to left side of iron keeper ring
  g.box(12, 11, 26, 18, 13, 34, woodTag);
  g.box(14, 14, 28, 16, 14, 32, 0x26211c);

  return finalizeClue(id, g, ctx);
}

/**
 * 11. 滴蜡密信卷 (c11_sty_waxdrip_cipher_parchment)
 * Chamfered oak writing board, brass saucer candlestick with half-burnt dripping red/ivory candle
 * & glowing flame, pierced brass Fleissner cipher grille plate, and wax-dripped cipher parchment.
 */
function buildWaxdripCipherParchment(id, ctx) {
  const g = grid(78, 62, 60, 0.006);
  const oakBoard = paint('timber', 0x5c3c26);
  const darkOak = paint('timber', 0x3b2517);
  const parchment = paint('plaster', 0xefe2c4);
  const scrollRoll = paint('plaster', 0xd4c19a);
  const brass = paint('metal', 0xdca942);
  const redCandle = paint('glaze', 0xb8222b);
  const waxDrip = paint('glaze', 0xd9383e);

  // Heavy chamfered dark-oak cipher desk board (y = 0..6)
  stampChamferPlinth(g, 6, 0, 8, 72, 6, 52, 3, (x, y, z) =>
    y <= 2 ? darkOak(x, y, z) : oakBoard(x, y, z)
  );

  // Unrolled cipher parchment scroll with thick rolled cylindrical ends at left & right!
  for (let z = 14; z <= 46; z += 1) {
    for (let x = 14; x <= 62; x += 1) {
      const wave = Math.round(Math.sin((x - 14) * 0.16) * 0.7);
      const isCodeChar =
        z >= 18 &&
        z <= 42 &&
        x >= 20 &&
        x <= 54 &&
        z % 3 === 0 &&
        (x * 7 + z * 3) % 4 !== 0;
      g.box(x, 6, z, x, 7 + Math.max(0, wave), z, isCodeChar ? 0x2a2725 : parchment);
    }
    // Left & right rolled parchment scroll cylinders
    g.ellipsoid(13, 10, z, 3.2, 3.4, 1.2, scrollRoll);
    g.ellipsoid(63, 9, z, 2.8, 3.0, 1.2, scrollRoll);
  }

  // Pierced square brass cipher grille mask lying shifted at an angle over the cipher rows!
  for (let z = 20; z <= 41; z += 1) {
    for (let x = 22; x <= 44; x += 1) {
      // 6 asymmetric square decoding holes punched through the brass grille
      const gx = Math.floor((x - 24) / 3);
      const gz = Math.floor((z - 22) / 3);
      const inWindow =
        x >= 24 &&
        x <= 41 &&
        z >= 22 &&
        z <= 39 &&
        (x - 24) % 3 < 2 &&
        (z - 22) % 3 < 2 &&
        ((gx === 1 && gz === 1) ||
          (gx === 4 && gz === 0) ||
          (gx === 2 && gz === 3) ||
          (gx === 5 && gz === 2) ||
          (gx === 0 && gz === 4) ||
          (gx === 3 && gz === 5));
      if (inWindow) continue;
      g.box(x, 8, z, x, 9, z, brass, MAT_METAL);
    }
  }
  // Small turned brass finger-knob handle on corner of cipher grille
  lathe(g, 23, 40, [[9, 1.6], [13, 1.2], [15, 2.0]], brass, MAT_METAL);

  // Turned brass saucer candlestick with ring handle on upper-right corner (cx=56, cz=21)
  lathe(g, 56, 21, [[6, 8.5], [8, 8.8], [9, 6.0], [11, 3.2], [16, 4.0], [18, 4.5]], brass, MAT_METAL);
  strand(g, [[64, 8, 21], [68, 12, 21], [65, 14, 21]], brass, 1.1, MAT_METAL);

  // Half-burnt crimson wax candle (y = 18..46) with frozen wax icicle drips & glowing flame
  lathe(g, 56, 21, [[18, 3.6], [42, 3.5], [45, 2.8]], redCandle);
  // Cascading crimson wax drips running down candle onto parchment!
  strand(
    g,
    [
      [53, 43, 22],
      [52, 30, 23],
      [50, 17, 25],
      [48, 8, 28],
    ],
    waxDrip,
    1.1,
    MAT_MATTE
  );
  g.ellipsoid(47, 8, 29, 3.5, 1.0, 3.0, waxDrip);
  g.ellipsoid(41, 8, 33, 2.2, 1.0, 2.0, redCandle);
  // Blackened wick & warm glowing candle flame
  g.box(56, 45, 21, 56, 47, 21, 0x221e1d);
  lathe(g, 56, 21, [[47, 1.2], [50, 2.2], [55, 0.8]], 0xffc84a, MAT_GLOW);

  return finalizeClue(id, g, ctx);
}

/**
 * 12. 伪造铜税印 (c11_sty_forged_tax_copper_seal)
 * Hinged open false-compartment wooden seal box, beast-knob counterfeit brass/copper square
 * official seal with micro-chisel flaw, open wet cinnabar inkpad dish, and test-stamped tax slip.
 */
function buildForgedTaxCopperSeal(id, ctx) {
  const g = grid(74, 54, 60, 0.0058);
  const rosewood = paint('timber', 0x4d261c);
  const camphorLining = paint('timber', 0x9e7449);
  const greenBrocade = paint('silk', 0x2b5947);
  const copperSeal = paint('metal', 0xc9843b);
  const darkBronze = paint('metal', 0x855528);
  const porcelain = paint('glaze', 0xebf0f2);
  const cinnabar = paint('glaze', 0xd12626);
  const taxPaper = paint('plaster', 0xf0e4c9);

  // Rosewood secret-compartment seal casket at left-rear (x = 10..42, z = 14..42, y = 0..16)
  stampChamferPlinth(g, 10, 0, 14, 42, 14, 42, 2, rosewood);
  g.box(13, 9, 17, 39, 14, 39, greenBrocade);
  // Slid-out secret lower drawer tray extending right (+X = 38..56)
  g.box(26, 2, 18, 56, 7, 38, camphorLining);
  g.box(55, 2, 17, 57, 8, 39, rosewood);
  // Open hinged wooden lid standing upright at rear (-Z = 12..15, y = 14..38)
  for (let dy = 0; dy <= 24; dy += 1) {
    const lz = 14 - Math.round(dy * 0.16);
    g.box(11, 14 + dy, lz - 2, 41, 14 + dy, lz, dy <= 2 || dy >= 22 ? rosewood : camphorLining);
  }
  g.box(16, 12, 13, 19, 16, 15, copperSeal, MAT_METAL);
  g.box(33, 12, 13, 36, 16, 15, copperSeal, MAT_METAL);

  // Heavy counterfeit square brass/copper official seal standing atop the velvet box bed (x = 19..33, z = 21..35)
  g.box(19, 14, 21, 33, 24, 35, (x, y, z) => {
    // Fresh cinnabar red ink along bottom die rim + notched counterfeit chisel flaw on front-right corner!
    if (y <= 15) return cinnabar(x, y, z);
    return (x + z) % 9 === 0 ? darkBronze(x, y, z) : copperSeal(x, y, z);
  }, MAT_METAL);
  g.clearBox(32, 14, 34, 33, 18, 35); // deliberate visible carving flaw on corner!

  // Sculpted crouching beast-knob finial atop the square seal (y = 24..39)
  g.ellipsoid(26, 28, 28, 5.2, 4.2, 6.0, copperSeal, MAT_METAL);
  // Arched loop hole under beast belly for seal cord
  g.clearBox(24, 24, 27, 28, 26, 29);
  g.ellipsoid(26, 33, 32, 3.6, 3.4, 3.6, darkBronze, MAT_METAL); // beast head
  g.box(23, 35, 31, 24, 37, 32, copperSeal, MAT_METAL);
  g.box(28, 35, 31, 29, 37, 32, copperSeal, MAT_METAL);
  g.set(25, 34, 35, 0xffcc4d, MAT_GLOW);
  g.set(27, 34, 35, 0xffcc4d, MAT_GLOW);

  // Open round white-porcelain cinnabar inkpad dish in front-right (cx = 55, cz = 44)
  lathe(g, 55, 44, [[0, 7.5], [2, 8.5], [6, 8.2]], porcelain);
  lathe(g, 55, 44, [[5, 6.6], [7, 6.4]], cinnabar);
  // Porcelain lid resting tilted against the inkpad base
  stampTiltedDisc(g, 64, 7, 42, 0.5, 0, 2, 7.5, 7.5, 0.0, porcelain);

  // Test-stamped tax receipt corner resting across front floor (x = 20..45, z = 43..55)
  for (let z = 43; z <= 55; z += 1) {
    for (let x = 20; x <= 45; x += 1) {
      const inStamp =
        x >= 28 &&
        x <= 39 &&
        z >= 45 &&
        z <= 53 &&
        (x === 28 || x === 39 || z === 45 || z === 53 || (x + z) % 3 === 0);
      // Matching notched missing corner in the red test impression!
      const isFlaw = x >= 38 && z >= 52;
      g.box(x, 0, z, x, 1, z, inStamp && !isFlaw ? cinnabar : taxPaper);
    }
  }

  return finalizeClue(id, g, ctx);
}

/**
 * 13. 暗格旧账册 (c11_sty_cellar_hidden_ledger)
 * Pried grey-brick wine-cellar masonry niche diorama, oilcloth-wrapped thread-bound indigo
 * secret double ledger, miniature brass abacus, and clipped silver sycee ingot fragment.
 */
function buildCellarHiddenLedger(id, ctx) {
  const g = grid(76, 56, 58, 0.0062);
  const greyBrick = paint('ashlar', 0x56606b);
  const darkBrick = paint('ashlar', 0x3b424a);
  const limeMortar = paint('plaster', 0xb8b5ab);
  const cellarMoss = paint('fur', 0x3c5c3e);
  const oilcloth = paint('silk', 0x6e5d3e);
  const indigoCover = paint('silk', 0x223b63);
  const ledgerPage = paint('plaster', 0xebe0c5);
  const brass = paint('metal', 0xd6a43e);
  const silverSycee = paint('metal', 0xd8e1eb);
  const ironChisel = paint('metal', 0x525a66);

  // Cellar stone flagstone floor (y = 0..5)
  stampChamferPlinth(g, 8, 0, 10, 68, 5, 50, 2, (x, y, z) =>
    (x + z) % 13 === 0 && y >= 4 ? cellarMoss(x, y, z) : darkBrick(x, y, z)
  );

  // Rear 4-course grey-brick cellar wall section (y = 5..46, z = 12..28) with pried-open secret niche!
  for (let course = 0; course < 4; course += 1) {
    const y0 = 6 + course * 10;
    const y1 = y0 + 8;
    // Mortar bed
    g.box(10, y0 - 1, 12, 66, y0 - 1, 28, limeMortar);
    const stagger = (course % 2) * 9;
    for (let bx = 10 - stagger; bx <= 64; bx += 18) {
      const xLo = Math.max(10, bx);
      const xHi = Math.min(66, bx + 16);
      if (xLo >= xHi) continue;
      // Leave courses 1 & 2 center hollow for the secret ledger niche (x = 24..50, y = 15..34, z = 17..28)!
      g.box(xLo, y0, 12, xHi, y1, 28, course % 2 === 0 ? greyBrick : darkBrick);
      if (xHi < 66) g.box(xHi + 1, y0, 12, xHi + 1, y1, 28, limeMortar);
    }
  }
  g.clearBox(23, 14, 17, 51, 33, 29);

  // Loose pried grey brick resting canted on the cellar floor at left-front + iron pry-bar!
  g.box(11, 5, 31, 26, 13, 42, greyBrick);
  strand(g, [[22, 13, 30], [27, 16, 26], [30, 17, 23]], ironChisel, 1.3, MAT_METAL);

  // Oilcloth sheet draped out of the brick cavity + thread-bound indigo-blue double ledger angled forward!
  for (let s = 0; s <= 22; s += 1) {
    const ly = 15 - Math.round(s * 0.35);
    const lz = 20 + s;
    g.box(25, Math.max(5, ly - 1), lz, 48, Math.max(6, ly), lz, oilcloth);
    if (s >= 2 && s <= 20) {
      for (let x = 27; x <= 46; x += 1) {
        const isSpine = x >= 44;
        const isThread = isSpine && s % 4 === 0;
        const isLabel = x >= 31 && x <= 35 && s >= 7 && s <= 15;
        g.box(
          x,
          ly + 1,
          lz,
          x,
          ly + 4,
          lz,
          isThread || isLabel ? ledgerPage : indigoCover
        );
        if (!isSpine) {
          g.box(x, ly + 2, lz, x, ly + 3, lz, ledgerPage);
        }
      }
    }
  }

  // Miniature brass-and-ebony abacus resting on right flagstone floor (x = 50..65, z = 31..43)
  g.box(50, 5, 31, 65, 8, 43, darkBrick);
  g.clearBox(52, 6, 33, 63, 8, 41);
  g.box(50, 5, 35, 65, 8, 35, darkBrick);
  for (let rx = 53; rx <= 62; rx += 2) {
    g.box(rx, 6, 32, rx, 7, 42, brass, MAT_METAL);
    g.set(rx, 8, 33 + (rx % 3), brass(rx, 8, 33), MAT_METAL);
    g.set(rx, 8, 38 + (rx % 3), brass(rx, 8, 38), MAT_METAL);
  }

  // Clipped boat-shaped silver sycee ingot fragment glinting beside the abacus
  g.ellipsoid(44, 7, 45, 4.2, 2.2, 2.6, silverSycee, MAT_METAL);
  g.ellipsoid(44, 9, 45, 2.0, 1.5, 1.8, silverSycee, MAT_METAL);
  g.set(46, 8, 45, 0xa8f2ff, MAT_GLOW);

  return finalizeClue(id, g, ctx);
}

/**
 * 14. 断栓撬锁钩 (c11_sty_snapped_bolt_lockpick_set)
 * Slanted buckskin tool-roll laid across an artisan evidence block, neat array of hooks, rakes &
 * torsion wrenches, and disassembled cutaway brass cylinder lock exposing a jammed broken spring.
 */
function buildSnappedBoltLockpickSet(id, ctx) {
  const g = grid(78, 46, 58, 0.0058);
  const workbenchOak = paint('timber', 0x543722);
  const buckskin = paint('fur', 0xb88954);
  const leatherTrim = paint('timber', 0x6e4526);
  const pickSteel = paint('metal', 0xcfd8e3);
  const darkIron = paint('metal', 0x434b57);
  const brassLock = paint('metal', 0xd9a73f);

  // Slanted oak forensic workbench board (y = 0..22) so the unrolled tool kit reads clearly from front!
  stampChamferPlinth(g, 6, 0, 10, 72, 5, 50, 2, workbenchOak);
  for (let z = 12; z <= 46; z += 1) {
    const rise = Math.round((46 - z) * 0.34);
    g.box(9, 5, z, 49, 5 + rise, z, workbenchOak);
  }

  // Unrolled stitched buckskin tool-roll with folded lower pocket flap & leather tie thongs (x = 11..47)
  for (let z = 14; z <= 45; z += 1) {
    const baseY = 6 + Math.round((46 - z) * 0.34);
    for (let x = 11; x <= 47; x += 1) {
      const border = x === 11 || x === 47 || z === 14 || z === 45;
      const inPocket = z >= 33 && z <= 43 && x >= 13 && x <= 45;
      const stitch = inPocket && (x - 13) % 5 === 0;
      g.box(
        x,
        baseY,
        z,
        x,
        baseY + (inPocket ? 2 : 1),
        z,
        border || stitch ? leatherTrim : buckskin
      );
    }
  }
  strand(g, [[11, 11, 29], [7, 6, 33], [7, 5, 39]], leatherTrim, 0.9, MAT_MATTE);

  // Six distinct lockpicks, diamond rakes & Z-torsion wrenches protruding upward from pockets!
  const toolXs = [15, 20, 25, 30, 35, 41];
  for (const [idx, tx] of toolXs.entries()) {
    const isBrass = idx === 2 || idx === 5;
    const matCol = isBrass ? brassLock : pickSteel;
    const zTip = 17 + (idx % 3) * 2;
    for (let z = zTip; z <= 34; z += 1) {
      const py = 8 + Math.round((46 - z) * 0.34);
      g.set(tx, py, z, matCol(tx, py, z), MAT_METAL);
      if (z >= 30) g.set(tx + 1, py, z, darkIron(tx + 1, py, z), MAT_METAL);
    }
    // Distinct hook / diamond / wave / Z-wrench tips
    const tipY = 8 + Math.round((46 - zTip) * 0.34);
    if (idx === 0 || idx === 3) {
      g.box(tx + 1, tipY, zTip, tx + 2, tipY + 1, zTip + 1, matCol, MAT_METAL);
    } else if (idx === 1 || idx === 4) {
      g.set(tx + 1, tipY, zTip + 1, matCol(tx + 1, tipY, zTip + 1), MAT_METAL);
      g.set(tx + 1, tipY, zTip + 3, matCol(tx + 1, tipY, zTip + 3), MAT_METAL);
    } else {
      g.box(tx, tipY, zTip, tx + 3, tipY, zTip + 1, matCol, MAT_METAL);
    }
  }

  // Disassembled cutaway brass padlock/cylinder core mounted on right pedestal block (x = 52..69)
  g.box(52, 5, 18, 69, 12, 42, leatherTrim);
  // Heavy brass lock cylinder housing with cutaway top window exposing pin chambers & snapped spring!
  g.box(54, 12, 20, 67, 26, 38, brassLock, MAT_METAL);
  g.clearBox(57, 19, 23, 65, 26, 35);
  // Inner dark-iron plug core, 3 brass pin stacks & jammed snapped steel spring shard glinting inside
  g.box(58, 15, 22, 63, 20, 42, darkIron, MAT_METAL);
  for (const pz of [25, 29, 33]) {
    g.box(60, 20, pz, 61, 24, pz, brassLock, MAT_METAL);
  }
  // Jammed broken torsion tip & glowing fresh fracture face
  strand(g, [[61, 21, 29], [65, 25, 27]], pickSteel, 0.8, MAT_METAL);
  g.box(62, 22, 29, 63, 23, 30, 0x94f5ff, MAT_GLOW);

  return finalizeClue(id, g, ctx);
}

/**
 * 15. 误配残药瓶 (c11_sty_apothecary_misdosed_vial)
 * Teak apothecary inspection tray & bottle rack, tipped cracked-lip glass vial with residual
 * purple-green precipitate spill, scraped & re-pasted kraft label, and brass balance weights.
 */
function buildApothecaryMisdosedVial(id, ctx) {
  const g = grid(76, 54, 58, 0.006);
  const teak = paint('timber', 0x66442b);
  const darkTeak = paint('timber', 0x422a19);
  const seaGlass = paint('glaze', 0x76b8c4);
  const violetSediment = paint('glaze', 0x7a3ca6);
  const toxicGreen = paint('glaze', 0x3db87a);
  const kraftLabel = paint('plaster', 0xdcc396);
  const cork = paint('timber', 0xb88c58);
  const brass = paint('metal', 0xdba942);

  // Teak apothecary inspection tray with rear upright 2-slot bottle rack (y = 0..34)
  stampChamferPlinth(g, 8, 0, 10, 68, 5, 48, 2, darkTeak);
  g.box(10, 5, 12, 66, 7, 14, teak);
  g.box(10, 5, 44, 66, 7, 46, teak);
  g.box(10, 5, 12, 12, 7, 46, teak);
  g.box(64, 5, 12, 66, 7, 46, teak);

  // Rear teak rack frame (x = 13..36, z = 14..26, y = 5..26) holding 1 upright reference bottle
  g.box(13, 5, 15, 15, 26, 26, darkTeak);
  g.box(34, 5, 15, 36, 26, 26, darkTeak);
  g.box(13, 22, 15, 36, 25, 26, teak);
  g.clearBox(17, 22, 17, 24, 25, 24);
  g.clearBox(26, 22, 17, 32, 25, 24); // empty second slot where the tipped vial fell from!

  // Upright reference emerald-tincture glass bottle in left rack slot (cx = 20, cz = 20, y = 5..46)
  lathe(
    g,
    20,
    20,
    [[5, 5.0], [18, 5.2], [28, 5.0], [33, 2.5], [40, 2.2], [42, 2.8]],
    (x, y, z) => (y <= 21 ? toxicGreen(x, y, z) : seaGlass(x, y, z))
  );
  lathe(g, 20, 20, [[42, 2.0], [46, 2.3]], cork);
  g.box(15, 12, 25, 25, 20, 25, kraftLabel);

  // Tipped cracked-lip faceted glass vial lying diagonally on tray floor (x = 26..52, z = 29..37)
  for (let i = 0; i <= 24; i += 1) {
    const vx = 26 + i;
    const vy = 10;
    const vz = 32;
    const r = i < 16 ? 5.2 : i < 20 ? 5.2 - (i - 15) * 0.7 : 2.6;
    for (let dy = -6; dy <= 6; dy += 1) {
      for (let dz = -6; dz <= 6; dz += 1) {
        const d = Math.hypot(dy, dz);
        if (d > r) continue;
        // Jagged cracked neck opening at i >= 22
        if (i >= 22 && dy > 0 && dz > 0) continue;
        if (i >= 18 && d < r - 1.2) continue;
        // Scraped & crookedly re-pasted kraft dosage label on upper flank (i = 5..14, dz >= 3)
        const onLabel = i >= 5 && i <= 14 && dz >= 3 && Math.abs(dy) <= 3;
        const onSediment = dy <= -1 && i <= 17;
        let col = seaGlass;
        if (onLabel) {
          col = i >= 9 && i <= 12 && Math.abs(dy) <= 1 ? () => 0xf7f2e6 : (i === 10 ? () => 0x262220 : kraftLabel);
        } else if (onSediment) {
          col = (vx + dz) % 3 === 0 ? toxicGreen : violetSediment;
        }
        g.set(vx, Math.max(5, vy + dy), vz + dz, col(vx, vy + dy, vz + dz));
      }
    }
  }
  // Popped cork & spilled violet-green glowing precipitate puddle at the cracked mouth (x = 49..60)
  g.ellipsoid(57, 7, 27, 2.2, 2.0, 2.4, cork);
  for (let z = 29; z <= 41; z += 1) {
    for (let x = 48; x <= 61; x += 1) {
      const d = Math.hypot((x - 54) * 0.85, z - 35);
      if (d <= 6.2) {
        const isCore = d <= 2.4;
        const col = isCore ? 0x62ffb8 : d <= 4.2 ? toxicGreen : violetSediment;
        g.box(x, 5, z, x, isCore ? 6 : 5, z, col, isCore ? MAT_GLOW : MAT_MATTE);
      }
    }
  }

  // Three stepped cylindrical brass apothecary scale weights standing at rear-right (x = 45..61, z = 18)
  lathe(g, 46, 19, [[5, 3.6], [13, 3.6], [15, 1.6], [17, 2.2]], brass, MAT_METAL);
  lathe(g, 55, 19, [[5, 2.8], [11, 2.8], [13, 1.3], [14, 1.8]], brass, MAT_METAL);
  lathe(g, 61, 21, [[5, 2.1], [9, 2.1], [11, 1.2]], brass, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 16. 当铺赎票牌 (c11_sty_pawnshop_redeem_tally)
 * Ebony pawnbroker counter tray, upright half-split purple-sandalwood redeem tally plaque with
 * matching seam notches & inlaid serial strokes, red-cord bamboo counting rods & wax-sealed pawn scroll.
 */
function buildPawnshopRedeemTally(id, ctx) {
  const g = grid(74, 52, 56, 0.006);
  const ebony = paint('timber', 0x29211f);
  const sandalwood = paint('timber', 0x612824);
  const innerGrain = paint('endgrain', 0x8c4738);
  const brass = paint('metal', 0xdca942);
  const redCord = paint('silk', 0xc92c34);
  const bambooRod = paint('timber', 0xd6b46e);
  const pawnPaper = paint('plaster', 0xede0c4);

  // Ebony counter tray with inlaid brass rim molding & carved wooden tally stand
  stampChamferPlinth(g, 8, 0, 10, 66, 5, 46, 2, ebony);
  relief(g, 10, 5, 12, 54, 0, brass);
  g.box(10, 5, 12, 64, 6, 13, brass, MAT_METAL);
  g.box(10, 5, 43, 64, 6, 44, brass, MAT_METAL);
  g.box(16, 5, 20, 36, 11, 28, ebony);

  // Upright half-split purple-sandalwood pawn tally plaque (x = 18..33, y = 8..45, z = 23..26)
  // Left edge is rounded outer frame; right edge (x = 31..33) is the stepped interlocking split seam!
  for (let y = 8; y <= 45; y += 1) {
    const topArch = y > 40 ? Math.round((y - 40) * 1.1) : 0;
    const seamNotch =
      (y >= 15 && y <= 18) || (y >= 24 && y <= 27) || (y >= 33 && y <= 36) ? -3 : 0;
    const xRight = 33 + seamNotch - (y > 41 ? topArch : 0);
    for (let x = 18 + topArch; x <= xRight; x += 1) {
      if (Math.hypot(x - 24, y - 40) <= 2.0) continue; // cord suspension hole
      const onSplitFace = x >= xRight - 1;
      const isSerialStroke =
        x >= xRight - 4 && (y === 13 || y === 21 || y === 30 || y === 38);
      g.box(
        x,
        y,
        23,
        x,
        y,
        26,
        isSerialStroke ? brass : onSplitFace ? innerGrain : sandalwood,
        isSerialStroke ? MAT_METAL : MAT_MATTE
      );
    }
  }
  // Braided crimson silk lanyard threaded through top hole & draping onto tray
  strand(
    g,
    [
      [24, 41, 25],
      [20, 46, 26],
      [15, 34, 29],
      [14, 15, 33],
      [17, 6, 36],
    ],
    redCord,
    1.1,
    MAT_MATTE
  );

  // Bundle of bamboo counting rods bound with crimson silk cord on middle tray (x = 38..56, z = 18..27)
  for (let r = 0; r < 5; r += 1) {
    const rz = 18 + r * 2;
    const ry = 6 + (r % 2);
    g.box(39, ry, rz, 57, ry + 1, rz + 1, bambooRod);
  }
  g.box(47, 6, 17, 49, 9, 28, redCord);

  // Rolled vellum pawn ticket scroll with unbroken crimson wax seal & brass abacus coin at front-right
  for (let x = 36; x <= 60; x += 1) {
    g.ellipsoid(x, 8, 36, 1.0, 2.8, 2.8, pawnPaper);
  }
  g.box(46, 6, 33, 50, 11, 39, redCord);
  g.ellipsoid(48, 11, 36, 2.4, 1.2, 2.4, 0xc4252d);
  stampTiltedDisc(g, 25, 6, 37, 0, 0, 1, 4.5, 4.5, 0.35, brass, MAT_METAL);

  return finalizeClue(id, g, ctx);
}

/**
 * 17. 涂改红地契 (c11_sty_altered_red_land_deed)
 * Carved rosewood map-table stand, unrolled vermilion-bordered estate land-deed scroll with red
 * official seal & scraped/redrawn river boundary, jade scroll weights & brass magnifying glass.
 */
function buildAlteredRedLandDeed(id, ctx) {
  const g = grid(80, 46, 60, 0.006);
  const rosewood = paint('timber', 0x47211a);
  const darkRosewood = paint('timber', 0x2e1410);
  const deedPaper = paint('plaster', 0xf2e6cb);
  const scrapedPatch = paint('plaster', 0xfbf8f0);
  const redBorder = paint('silk', 0xc92e2e);
  const riverInk = paint('glaze', 0x3b6e8c);
  const warmJade = paint('glaze', 0x6cb899);
  const brass = paint('metal', 0xdca942);
  const lensGlass = paint('glaze', 0x9be0eb);

  // Carved rosewood scroll examination table stand with cabriole corner feet (y = 0..8)
  for (const fx of [10, 70]) {
    for (const fz of [12, 48]) {
      g.box(fx - 2, 0, fz - 2, fx + 2, 4, fz + 2, darkRosewood);
    }
  }
  stampChamferPlinth(g, 8, 4, 10, 72, 8, 50, 2, rosewood);

  // Unrolled vermilion-bordered estate map deed with thick scroll rollers at X = 13 and X = 67
  for (let z = 14; z <= 46; z += 1) {
    g.ellipsoid(13, 11, z, 2.8, 3.0, 1.2, redBorder);
    g.ellipsoid(67, 11, z, 2.8, 3.0, 1.2, deedPaper);
    g.box(13, 11, 12, 13, 12, 48, darkRosewood);
    g.box(67, 11, 12, 67, 12, 48, darkRosewood);

    for (let x = 15; x <= 65; x += 1) {
      const isFrame = x === 17 || x === 63 || z === 16 || z === 44;
      // Winding river boundary curve across deed + scraped/altered jog around (x=36..45, z=25..34)
      const riverZOrig = Math.round(29 + Math.sin((x - 15) * 0.14) * 5);
      const inScraped = x >= 35 && x <= 46 && z >= 24 && z <= 35;
      const riverZAltered = inScraped ? riverZOrig + 4 : riverZOrig;
      const onRiver = Math.abs(z - riverZAltered) <= 1;
      const onAlteredRedStroke = inScraped && Math.abs(z - (riverZOrig + 4)) === 0;
      // Official square vermilion magistrate stamp at lower-left (x = 20..28, z = 34..42)
      const inStamp =
        x >= 20 &&
        x <= 28 &&
        z >= 34 &&
        z <= 42 &&
        (x === 20 || x === 28 || z === 34 || z === 42 || (x + z) % 2 === 0);
      const onPlotGrid = !inScraped && (x % 10 === 0 || z % 8 === 0) && x > 18 && x < 62 && z > 17 && z < 43;

      let col = deedPaper;
      if (isFrame || inStamp || onAlteredRedStroke) col = redBorder;
      else if (onRiver) col = riverInk;
      else if (inScraped) col = scrapedPatch;
      else if (onPlotGrid) col = () => 0x3a3530;

      g.box(x, 8, z, x, 9, z, col);
    }
  }

  // Twin carved celadon-jade & brass scroll paperweights pinning upper corners
  for (const wx of [22, 58]) {
    g.box(wx - 2, 10, 17, wx + 2, 12, 25, warmJade);
    g.box(wx - 1, 12, 20, wx + 1, 14, 22, brass, MAT_METAL);
  }

  // Articulated brass inspection stand & tilted brass-rimmed magnifying glass poised over the scraped boundary!
  lathe(g, 54, 41, [[9, 3.8], [12, 2.5], [18, 1.6]], brass, MAT_METAL);
  strand(g, [[54, 18, 41], [47, 23, 35]], brass, 1.3, MAT_METAL);
  // Tilted brass magnifier bezel + domed sea-glass lens centered at (41, 22, 30)
  for (let dz = -8; dz <= 8; dz += 1) {
    for (let dx = -8; dx <= 8; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r > 8.2) continue;
      const ly = 21 + Math.round(-dz * 0.25);
      if (r >= 6.6) {
        g.box(41 + dx, ly, 30 + dz, 41 + dx, ly + 2, 30 + dz, brass, MAT_METAL);
      } else {
        const dome = r < 3.5 ? 1 : 0;
        g.set(
          41 + dx,
          ly + 1 + dome,
          30 + dz,
          r < 2.2 ? 0xc8faff : lensGlass(41 + dx, ly + 1, 30 + dz),
          r < 2.2 ? MAT_GLOW : MAT_MATTE
        );
      }
    }
  }

  return finalizeClue(id, g, ctx);
}

/**
 * 18. 遗落巡夜哨 (c11_sty_nightwatch_lost_whistle)
 * Damp bluestone street-corner stepped brick base with mossy joints, half muddy boot-print & puddle,
 * dented twin-barrel brass alarm whistle with snapped chain, and cracked nightwatch patrol tally plaque.
 */
function buildNightwatchLostWhistle(id, ctx) {
  const g = grid(76, 44, 60, 0.0062);
  const wetBluestone = paint('ashlar', 0x3b4652);
  const darkPaver = paint('ashlar', 0x283038);
  const streetMoss = paint('fur', 0x3b5e3c);
  const alleyMud = paint('fur', 0x4d3d2d);
  const puddleWater = paint('glaze', 0x2d546b);
  const brass = paint('metal', 0xdca83e);
  const tarnishedBrass = paint('metal', 0x916e2c);
  const silverChain = paint('metal', 0xc2ccd6);
  const woodBadge = paint('timber', 0x5e3b24);

  // Two-tier damp bluestone street-corner stone steps (lower step z = 30..52, upper step z = 10..32)
  for (let z = 10; z <= 52; z += 1) {
    const isUpper = z <= 31;
    const topY = isUpper ? 16 : 7;
    for (let x = 8; x <= 68; x += 1) {
      // Mortar joints between bluestone blocks
      const joint = x % 19 === 0 || z === 21 || z === 41;
      // Recessed muddy boot-heel print on lower-right step (x = 45..61, z = 36..46)
      const dxBoot = x - 53;
      const dzBoot = z - 41;
      const inBootHeel =
        !isUpper &&
        Math.hypot(dxBoot * 0.7, dzBoot * 1.1) <= 6.2 &&
        !(dxBoot >= -1 && dxBoot <= 1);
      // Shallow rainwater puddle on lower-left step (x = 13..29, z = 37..47)
      const inPuddle = !isUpper && Math.hypot((x - 21) * 0.8, z - 42) <= 6.0;

      const hHere = inBootHeel ? topY - 1 : topY;
      for (let y = 0; y <= hHere; y += 1) {
        let col = isUpper ? wetBluestone : darkPaver;
        if (y === hHere && inBootHeel) col = alleyMud;
        else if (y === hHere && !isUpper && Math.hypot(dxBoot * 0.7, dzBoot * 1.1) <= 7.4) col = alleyMud;
        else if (y === hHere && inPuddle) col = puddleWater;
        else if (y >= hHere - 1 && joint) col = streetMoss;
        g.set(x, y, z, col(x, y, z));
      }
    }
  }

  // Twin-barrel dented brass nightwatch alarm whistle lying diagonally near upper step edge (y = 17..24)
  for (let i = 0; i <= 24; i += 1) {
    const u = i / 24;
    const wx = 20 + i;
    const wz = Math.round(19 + i * 0.32);
    // Twin parallel octagonal whistle barrels (offset in Z by -3 and +2)
    for (const bOff of [-2.5, 2.5]) {
      const rBarrel = i < 4 ? 1.8 : 2.6;
      for (let dy = 0; dy <= 5; dy += 1) {
        for (let dz = -2; dz <= 2; dz += 1) {
          if (Math.hypot(dy - 2.5, dz) > rBarrel) continue;
          // Sound fipple notch at i = 8..10 + impact dent at i = 16..19 on front barrel!
          if (i >= 8 && i <= 10 && dy >= 4) continue;
          if (bOff > 0 && i >= 16 && i <= 19 && dy >= 4) continue;
          // Hollow open barrel ends
          if (i >= 22 && Math.hypot(dy - 2.5, dz) < 1.3) continue;
          const col = i < 4 || (i >= 15 && i <= 20) ? tarnishedBrass : brass;
          g.set(wx, 17 + dy, Math.round(wz + bOff + dz), col(wx, 17 + dy, wz), MAT_METAL);
        }
      }
    }
  }
  // Whistle lanyard ring with tooth/wrench bite marks + snapped silver chain cascading over the step riser!
  g.ellipsoid(18, 19, 19, 2.4, 2.0, 2.4, brass, MAT_METAL);
  strand(
    g,
    [
      [17, 18, 20],
      [21, 17, 29],
      [25, 13, 32],
      [28, 8, 35],
      [34, 8, 38],
    ],
    silverChain,
    1.0,
    MAT_METAL
  );

  // Cracked wooden-and-brass nightwatch patrol tally badge split into two angled halves on upper-right step
  g.box(48, 17, 16, 56, 20, 25, woodBadge);
  g.box(49, 20, 17, 55, 21, 24, brass, MAT_METAL);
  g.box(58, 17, 18, 63, 19, 26, woodBadge);
  // Broken glowing horn-lantern pane shard beside puddle on lower step
  g.box(27, 8, 41, 32, 10, 45, 0xffcf70, MAT_GLOW);

  return finalizeClue(id, g, ctx);
}

/* ==========================================================================
 * PART 1 V3 REGISTRY & UPGRADE ENTRYPOINT (18 ASSETS)
 * ========================================================================== */

export const PART1_STORY_CLUE_SPECS = Object.freeze({
  // Group A: 9 Journey & Keepsake Evidence Clues
  c11_sty_unbroken_wax_home_letter: {
    build: buildUnbrokenWaxHomeLetter,
    vs: 0.006,
    span: [57, 34, 39],
  },
  c11_sty_mud_torn_greysail_banner: {
    build: buildMudTornGreysailBanner,
    vs: 0.0068,
    span: [71, 89, 35],
  },
  c11_sty_engraved_broken_watch: {
    build: buildEngravedBrokenWatch,
    vs: 0.0058,
    span: [55, 56, 41],
  },
  c11_sty_locked_empty_bank_casket: {
    build: buildLockedEmptyBankCasket,
    vs: 0.0062,
    span: [65, 42, 45],
  },
  c11_sty_half_shipwreck_logbook: {
    build: buildHalfShipwreckLogbook,
    vs: 0.0062,
    span: [61, 41, 41],
  },
  c11_sty_belled_stray_pigeon_cage: {
    build: buildBelledStrayPigeonCage,
    vs: 0.0065,
    span: [43, 75, 49],
  },
  c11_sty_pressed_flower_old_diary: {
    build: buildPressedFlowerOldDiary,
    vs: 0.006,
    span: [61, 44, 39],
  },
  c11_sty_faded_bounty_poster_board: {
    build: buildFadedBountyPosterBoard,
    vs: 0.0068,
    span: [59, 90, 30],
  },
  c11_sty_unclaimed_waystation_trunk: {
    build: buildUnclaimedWaystationTrunk,
    vs: 0.0068,
    span: [67, 49, 38],
  },

  // Group B: 9 Urban Undercurrent, Cold-Case & Nightwatch Evidence Clues
  c11_sty_muddy_trapdoor_key_loop: {
    build: buildMuddyTrapdoorKeyLoop,
    vs: 0.0058,
    span: [65, 25, 45],
  },
  c11_sty_waxdrip_cipher_parchment: {
    build: buildWaxdripCipherParchment,
    vs: 0.006,
    span: [67, 56, 45],
  },
  c11_sty_forged_tax_copper_seal: {
    build: buildForgedTaxCopperSeal,
    vs: 0.0058,
    span: [62, 39, 48],
  },
  c11_sty_cellar_hidden_ledger: {
    build: buildCellarHiddenLedger,
    vs: 0.0062,
    span: [61, 45, 41],
  },
  c11_sty_snapped_bolt_lockpick_set: {
    build: buildSnappedBoltLockpickSet,
    vs: 0.0058,
    span: [67, 27, 41],
  },
  c11_sty_apothecary_misdosed_vial: {
    build: buildApothecaryMisdosedVial,
    vs: 0.006,
    span: [61, 47, 39],
  },
  c11_sty_pawnshop_redeem_tally: {
    build: buildPawnshopRedeemTally,
    vs: 0.006,
    span: [59, 48, 37],
  },
  c11_sty_altered_red_land_deed: {
    build: buildAlteredRedLandDeed,
    vs: 0.006,
    span: [65, 26, 41],
  },
  c11_sty_nightwatch_lost_whistle: {
    build: buildNightwatchLostWhistle,
    vs: 0.0062,
    span: [61, 23, 43],
  },
});

const ARTICULATED_CHEST_OVERRIDES = Object.freeze({
  c11_sty_locked_empty_bank_casket: Object.freeze({
    articulatedParts: BANK_CASKET_ARTICULATIONS,
    containerSpec: BANK_CASKET_FURNISHING_META.containerSpec,
    furnishingMeta: BANK_CASKET_FURNISHING_META,
    interactionSockets: BANK_CASKET_SOCKETS,
  }),
  c11_sty_unclaimed_waystation_trunk: Object.freeze({
    articulatedParts: WAYSTATION_TRUNK_ARTICULATIONS,
    containerSpec: WAYSTATION_TRUNK_FURNISHING_META.containerSpec,
    furnishingMeta: WAYSTATION_TRUNK_FURNISHING_META,
    interactionSockets: WAYSTATION_TRUNK_SOCKETS,
  }),
});

export function upgradeStoryCluePart1Entry(entry) {
  const cfg = PART1_STORY_CLUE_SPECS[entry.id];
  if (!cfg) return entry;
  const chestMeta = ARTICULATED_CHEST_OVERRIDES[entry.id];
  if (!chestMeta) {
    return upgrade(entry, cfg.build, cfg.vs, cfg.span);
  }
  const h = +(cfg.span[1] * cfg.vs).toFixed(5);
  const fullFurnishingMeta = Object.freeze({
    ...chestMeta.furnishingMeta,
    heightM: h,
  });
  return upgrade(entry, cfg.build, cfg.vs, cfg.span, {
    articulatedParts: chestMeta.articulatedParts,
    containerSpec: chestMeta.containerSpec,
    furnishingMeta: fullFurnishingMeta,
    interactionSockets: chestMeta.interactionSockets,
    createInstance() {
      const inst = entry.createInstance();
      inst.interactionSockets = chestMeta.interactionSockets;
      inst.furnishingMeta = fullFurnishingMeta;
      inst.articulatedParts = chestMeta.articulatedParts;
      return inst;
    },
  });
}
