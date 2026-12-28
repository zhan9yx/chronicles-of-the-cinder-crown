/**
 * @file src/content/packs/settlement_layouts/world_event_and_estate_blueprints/la01_glasshouse_tea_parlor.js
 * Session 4 LA01 Batch 2 Carbon-06 Dedicated Architectural Mastercraft Module:
 * c9_blp_glasshouse_tea_parlor (Glasshouse Tea Parlor / 玻璃花房茶叙馆)
 *
 * Key architectural & functional structures:
 * 1. Stepped two-tier wrought-iron & red-brick conservatory on the East wing
 *    (upper double-height clerestory gallery with 2F tea-tasting mezzanine setback
 *    stepping down to a projecting lower botanical glasshouse bay).
 * 2. Raised operable wrought-iron ventilation ridge lanterns on both conservatory
 *    roofs, paired with a copper-louvered tea-brewing steam hood & rear brick
 *    tea-roasting kiln chimney on the main two-story parlor.
 * 3. Continuous copper/iron eave gutters around main parlor and stepped conservatory
 *    roofs feeding corner collector hoppers, clamped downspouts, and two stone-plinth
 *    copper-hooped rainwater harvesting cisterns with brass taps & overflow stone troughs.
 * 4. Southeast forecourt shaded tea terrace pergola with carved stone balustrade,
 *    timber-and-iron lattice overhead rafters, climbing vines, and open street access
 *    (fixed architectural frame only; zero baked movable chairs or tables).
 * 5. 26 real glassPanes across through-wall mullioned windows, conservatory walls,
 *    dual-tier glass skylights, and ridge lanterns (zero emissive_glass voxels),
 *    preserving clear street sightlines into the terraced brick camellia nursery racks.
 */

import { VoxelCraftGrid, shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import { steppedPier, wallFrame } from '../../../../core/ArchitecturalRelief.js';

export const entryId = 'c9_blp_glasshouse_tea_parlor';
const ID = entryId;
const VS = 1 / 16; // 0.0625m architectural micro-voxel pitch
const GRADE = 14; // 14 * 0.0625m = 0.875m grounded stone plinth -> minY = -0.875m
const ORIGIN_Y = -(GRADE * VS);

const PLAN_A = 18;
const PLAN_B = 162;
const PLAN_C = 28;
const PLAN_D = 146;
const PLAN_MID = Math.floor((PLAN_A + PLAN_B) / 2); // 90
const TREADS = 17;
const PLATE = 112;
const DOOR_W = 30 / 16;
const DOOR_H = 45 / 16;

const MAT_METAL = 'forged_metal';
const MAT_LAMP = 'emissive_lamp';
const MAT_RUNE = 'emissive_rune';

export const spec = Object.freeze({
  id: ID,
  isW01: true,
  isHouse: true,
  plan: Object.freeze([PLAN_A, PLAN_B, PLAN_C, PLAN_D]),
  grade: GRADE,
  plate: PLATE,
  treads: TREADS,
  origin: Object.freeze([12, 9]),
  span: Object.freeze([222, 160, 151]),
  minY: ORIGIN_Y,
  doorW: DOOR_W,
  doorH: DOOR_H,
});

function makeMicroVariants(baseHex) {
  const base = baseHex & 0xf8f8f8;
  return [
    base | 0x010101,
    base | 0x030302,
    base | 0x050504,
    base | 0x070605,
  ];
}

function stoneCourseBand(baseHex, altHex = null, stepY = 19, _stepXZ = 22) {
  const pA = paint('ashlar', baseHex);
  const pB = paint('ashlar', altHex ?? shadeColorHex(baseHex, 0.89));
  return (x, y, z) => {
    const bandY = Math.floor(y / stepY);
    return (bandY % 5 === 0 ? pB : pA)(x & ~63, y & ~63, z & ~63);
  };
}

function timberGrainBand(baseHex, _stepY = 18, _stepXZ = 22) {
  const fn = paint('timber', baseHex);
  return (x, y, z) => fn(x & ~63, y & ~63, z & ~63);
}

function slateTileBand(baseHex, altHex = null) {
  const pA = paint('tile', baseHex);
  const pB = paint('tile', altHex ?? shadeColorHex(baseHex, 0.87));
  return (x, y, z) => {
    const course = Math.floor(y / 14);
    return (course % 5 === 0 ? pB : pA)(x & ~31, y & ~31, z & ~31);
  };
}

function tagBrush(fn, semanticMat) {
  if (typeof fn === 'function') fn._semanticMat = semanticMat;
  return fn;
}

function makeTeaParlorPalette() {
  return {
    plinth: tagBrush(stoneCourseBand(0x58635e, 0x47514c, 19, 22), 'stone'),
    plinthDark: tagBrush(stoneCourseBand(0x434d49, 0x37403c, 19, 22), 'stone'),
    wainscot: tagBrush(stoneCourseBand(0x915544, 0x7a4536, 19, 22), 'ashlar'),
    quoin: tagBrush(stoneCourseBand(0x88948d, 0x9aa69e, 18, 21), 'ashlar'),
    trimStone: tagBrush(stoneCourseBand(0xd5ccb8, 0xc0b6a0, 18, 21), 'ashlar'),
    wall: tagBrush(stoneCourseBand(0xefe9da, 0xe1d9c6, 19, 22), 'plaster'),
    wallWarm: tagBrush(stoneCourseBand(0xe3dac6, 0xd4c9b2, 19, 22), 'plaster'),
    brick: tagBrush(stoneCourseBand(0x9b5240, 0x804132, 17, 21), 'ashlar'),
    brickDark: tagBrush(stoneCourseBand(0x783d2f, 0x633126, 17, 21), 'ashlar'),
    cobble: tagBrush(stoneCourseBand(0x707973, 0x5d6660, 18, 21), 'stone'),
    flagstone: tagBrush(stoneCourseBand(0x8d948c, 0x788078, 18, 21), 'stone'),
    wetStone: tagBrush(stoneCourseBand(0x3b4441, 0x2e3633, 16, 18), 'stone'),
    timber: tagBrush(timberGrainBand(0x4d3829, 18, 22), 'timber'),
    timberDark: tagBrush(timberGrainBand(0x3a291d, 18, 21), 'timber'),
    plank: tagBrush(timberGrainBand(0x9c754e, 18, 22), 'timber'),
    cedar: tagBrush(timberGrainBand(0x855a3c, 18, 21), 'timber'),
    floor1: tagBrush(timberGrainBand(0x8a6745, 19, 22), 'timber'),
    floor2: tagBrush(timberGrainBand(0x987450, 19, 22), 'timber'),
    roof: tagBrush(slateTileBand(0x38756d, 0x2b5b54), 'tile'),
    roofAlt: tagBrush(slateTileBand(0x2c5c55, 0x224842), 'tile'),
    shutter: tagBrush(timberGrainBand(0x39746c, 16, 19), 'timber'),
    iron: tagBrush(timberGrainBand(0x323941, 18, 21), 'forged_metal'),
    copper: tagBrush(timberGrainBand(0x528273, 18, 21), 'brass'),
    copperAged: tagBrush(timberGrainBand(0x659987, 18, 21), 'brass'),
    brass: tagBrush(timberGrainBand(0xc99b45, 18, 21), 'brass'),
    soil: tagBrush(stoneCourseBand(0x4b382a, 0x3d2c20, 14, 16), 'soil'),
    foliageA: tagBrush(timberGrainBand(0x3c6e35, 7, 8), 'foliage'),
    foliageB: tagBrush(timberGrainBand(0x588b44, 7, 8), 'foliage'),
    vineLeaf: tagBrush(timberGrainBand(0x487d3d, 7, 8), 'foliage'),
    bloomPink: 0xe36681,
    bloomCream: 0xf2c957,
    bloomLilac: 0xc97ab8,
    ashlarRaw: 0x8c9790,
    trimRaw: 0xd6cdb9,
  };
}

function resolveSemanticMat(colFn, mat) {
  if (typeof mat === 'string' && mat.length > 0) return mat;
  if (typeof colFn === 'function' && colFn._semanticMat) return colFn._semanticMat;
  if (colFn === 0xe36681 || colFn === 0xf2c957 || colFn === 0xc97ab8) return 'foliage';
  return 'ashlar';
}

function fillSpanX(g, x0, x1, y, z, colFn, mat = 1) {
  const lo = Math.max(0, x0);
  const hi = Math.min(g.dimX - 1, x1);
  if (y < 0 || y >= g.dimY || z < 0 || z >= g.dimZ) return;
  const resolvedMat = resolveSemanticMat(colFn, mat);
  for (let x = lo; x <= hi; x += 1) {
    g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, resolvedMat);
  }
}

function fillBox(g, x0, y0, z0, x1, y1, z1, colFn, mat = 1) {
  const yLo = Math.max(0, Math.min(y0, y1));
  const yHi = Math.min(g.dimY - 1, Math.max(y0, y1));
  const zLo = Math.max(0, Math.min(z0, z1));
  const zHi = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const xLo = Math.min(x0, x1);
  const xHi = Math.max(x0, x1);
  for (let y = yLo; y <= yHi; y += 1) {
    for (let z = zLo; z <= zHi; z += 1) {
      fillSpanX(g, xLo, xHi, y, z, colFn, mat);
    }
  }
}

function clearBox(g, x0, y0, z0, x1, y1, z1) {
  const yLo = Math.max(0, Math.min(y0, y1));
  const yHi = Math.min(g.dimY - 1, Math.max(y0, y1));
  const zLo = Math.max(0, Math.min(z0, z1));
  const zHi = Math.min(g.dimZ - 1, Math.max(z0, z1));
  const xLo = Math.max(0, Math.min(x0, x1));
  const xHi = Math.min(g.dimX - 1, Math.max(x0, x1));
  for (let y = yLo; y <= yHi; y += 1) {
    for (let z = zLo; z <= zHi; z += 1) {
      for (let x = xLo; x <= xHi; x += 1) {
        g.clear(x, y, z);
      }
    }
  }
}

function fillCylinderY(g, cx, cz, y0, y1, radius, colFn, mat = 1) {
  const rCeil = Math.ceil(radius);
  const r2 = radius * radius;
  const resolvedMat = resolveSemanticMat(colFn, mat);
  for (let y = y0; y <= y1; y += 1) {
    for (let dz = -rCeil; dz <= rCeil; dz += 1) {
      for (let dx = -rCeil; dx <= rCeil; dx += 1) {
        if (dx * dx + dz * dz <= r2) {
          const x = Math.round(cx + dx);
          const z = Math.round(cz + dz);
          g.set(x, y, z, typeof colFn === 'function' ? colFn(x, y, z) : colFn, resolvedMat);
        }
      }
    }
  }
}

function stampBracketLanternZ(g, x, y, zWall, dirZ, m) {
  const zArm = zWall + dirZ * 4;
  fillBox(g, x, y + 4, zWall + dirZ, x, y + 5, zArm, m.iron, MAT_METAL);
  strand(g, [[x, y + 8, zWall + dirZ], [x, y + 5, zArm]], m.iron, 0, MAT_METAL);
  fillBox(g, x - 1, y + 3, zArm - 1, x + 1, y + 3, zArm + 1, m.brass, MAT_METAL);
  fillBox(g, x - 1, y, zArm - 1, x + 1, y + 2, zArm + 1, 0xffd584, MAT_LAMP);
  fillBox(g, x - 1, y - 1, zArm - 1, x + 1, y - 1, zArm + 1, m.iron, MAT_METAL);
}

function stampHangingLantern(g, cx, topY, cz, drop, m) {
  fillBox(g, cx, topY - drop + 3, cz, cx, topY, cz, m.iron, MAT_METAL);
  fillBox(g, cx - 1, topY - drop + 2, cz - 1, cx + 1, topY - drop + 2, cz + 1, m.brass, MAT_METAL);
  fillBox(g, cx - 1, topY - drop, cz - 1, cx + 1, topY - drop + 1, cz + 1, 0xffd788, MAT_LAMP);
  fillBox(g, cx, topY - drop - 1, cz, cx, topY - drop - 1, cz, m.iron, MAT_METAL);
}

function sculptHippedRoof(g, { x0, x1, z0, z1, plate, rise, kick = 4, over = 5, cover, wall }) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  function at(x, z) {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = Math.max(u, v);
    return plate + 2 + Math.round(rise * Math.max(0, 1 - t) + kick * Math.pow(t, 4));
  }
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const edge =
        x >= x0 &&
        x <= x1 &&
        z >= z0 &&
        z <= z1 &&
        Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const wallMat = resolveSemanticMat(wall, 'plaster');
        for (let y = Math.min(plate - 2, low); y <= Math.max(plate + 1, low); y += 1) {
          g.set(x, y, z, typeof wall === 'function' ? wall(x, y, z) : wall, wallMat);
        }
        (g.roofSeams ??= []).push([x, z, plate, h]);
      }
      const coverMat = resolveSemanticMat(cover, 'tile');
      for (let y = low; y <= h; y += 1) {
        g.set(x, y, z, typeof cover === 'function' ? cover(x, y, z) : cover, coverMat);
      }
    }
  }
}

function carveMullionedWindowZ(g, {
  wx,
  wy,
  zWall,
  dirZ,
  halfW = 7,
  height = 17,
  m,
  panes,
  tint = 0xcff2ea,
  withHood = true,
  withPlanter = false,
  louvered = false,
}) {
  const zIn = dirZ > 0 ? zWall - 4 : zWall;
  const zOut = dirZ > 0 ? zWall : zWall + 4;
  const zMullion = dirZ > 0 ? zWall - 2 : zWall + 2;
  const zFace = zWall + dirZ;
  const zFace2 = zWall + dirZ * 2;
  const zFace3 = zWall + dirZ * 3;

  for (let dx = -halfW; dx <= halfW; dx += 1) {
    const arch = Math.round((dx * dx) / Math.max(5, halfW * 2.0));
    const topY = wy + height - arch;
    clearBox(g, wx + dx, wy, zIn - 1, wx + dx, topY, zOut + 1);
    if (!louvered) {
      const zGlaze = dirZ > 0 ? zWall - 3 : zWall + 3;
      fillBox(g, wx + dx, wy, zGlaze, wx + dx, topY, zGlaze, 0xffd080, MAT_RUNE);
    }
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      g.set(wx + dx, y, zWall, m.timber(wx + dx, y, zWall));
      g.set(wx + dx, y, zFace, m.timber(wx + dx, y, zFace));
      g.set(wx + dx, y, zFace2, m.trimStone(wx + dx, y, zFace2));
    }
    if (louvered) {
      for (let y = wy + 1; y <= topY - 1; y += 3) {
        g.set(wx + dx, y, zMullion, m.cedar(wx + dx, y, zMullion));
      }
    }
    if (dx === 0 || (halfW >= 8 && Math.abs(dx) === 5)) {
      for (let y = wy; y <= topY; y += 1) {
        g.set(wx + dx, y, zMullion, m.timber(wx + dx, y, zMullion));
      }
    }
  }

  const barY = wy + Math.floor(height * 0.54);
  for (let dx = -halfW; dx <= halfW; dx += 1) {
    g.set(wx + dx, barY, zMullion, m.timber(wx + dx, barY, zMullion));
  }

  fillBox(g, wx - halfW - 3, wy - 2, zMullion, wx + halfW + 3, wy - 1, zFace3, m.trimStone);
  fillBox(g, wx - halfW - 2, wy - 3, zFace, wx + halfW + 2, wy - 3, zFace2, m.quoin);

  if (withPlanter) {
    const zBoxA = zWall + dirZ * 2;
    const zBoxB = zWall + dirZ * 4;
    fillBox(g, wx - halfW - 1, wy - 1, zBoxA, wx + halfW + 1, wy + 1, zBoxB, m.cedar);
    fillBox(g, wx - halfW - 1, wy, zBoxB, wx + halfW + 1, wy, zBoxB, m.iron, MAT_METAL);
    for (let dx = -halfW + 1; dx <= halfW - 1; dx += 3) {
      fillBox(g, wx + dx - 1, wy + 2, zBoxA, wx + dx + 1, wy + 3, zBoxB, dx % 2 === 0 ? m.foliageA : m.foliageB);
      g.set(wx + dx, wy + 4, zWall + dirZ * 3, dx % 6 === 0 ? m.bloomPink : m.bloomCream);
    }
  }

  for (const s of [-1, 1]) {
    const jx = wx + s * (halfW + 1);
    fillBox(g, jx, wy, zWall, jx, wy + height, zFace2, m.timber);
    const sx0 = wx + s * (halfW + 2);
    const sx1 = wx + s * (halfW + 5);
    fillBox(g, sx0, wy, zFace, sx1, wy + height - 1, zFace2, m.shutter);
  }

  if (withHood) {
    const hoodY = wy + height + 3;
    fillBox(g, wx - halfW - 4, hoodY, zFace, wx + halfW + 4, hoodY + 1, zWall + dirZ * 4, m.roofAlt);
    fillBox(g, wx - halfW - 3, hoodY + 2, zFace, wx + halfW + 3, hoodY + 3, zFace2, m.roof);
    for (const s of [-1, 1]) {
      const bx = wx + s * (halfW + 3);
      strand(g, [[bx, hoodY - 4, zFace], [bx, hoodY, zWall + dirZ * 3]], m.timber);
    }
  }

  if (panes && !louvered) {
    panes.push({
      gx: wx + 0.5,
      gy: wy + height * 0.48,
      gz: zMullion + (dirZ > 0 ? -0.3 : 1.3),
      rot: [0, 0, 0],
      size: [+((halfW * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function carveMullionedWindowX(g, {
  xWall,
  wy,
  wz,
  dirX,
  halfD = 7,
  height = 17,
  m,
  panes,
  tint = 0xcff2ea,
  withSunHood = true,
  withPlanter = false,
  louvered = false,
}) {
  const xIn = dirX > 0 ? xWall - 4 : xWall;
  const xOut = dirX > 0 ? xWall : xWall + 4;
  const xMullion = dirX > 0 ? xWall - 2 : xWall + 2;
  const xFace = xWall + dirX;
  const xFace2 = xWall + dirX * 2;
  const xFace3 = xWall + dirX * 3;

  for (let dz = -halfD; dz <= halfD; dz += 1) {
    const arch = Math.round((dz * dz) / Math.max(5, halfD * 2.0));
    const topY = wy + height - arch;
    clearBox(g, xIn - 1, wy, wz + dz, xOut + 1, topY, wz + dz);
    if (!louvered) {
      const xGlaze = dirX > 0 ? xWall - 3 : xWall + 3;
      fillBox(g, xGlaze, wy, wz + dz, xGlaze, topY, wz + dz, 0xffd080, MAT_RUNE);
    }
    for (let y = topY + 1; y <= topY + 2; y += 1) {
      g.set(xWall, y, wz + dz, m.timber(xWall, y, wz + dz));
      g.set(xFace, y, wz + dz, m.timber(xFace, y, wz + dz));
      g.set(xFace2, y, wz + dz, m.trimStone(xFace2, y, wz + dz));
    }
    if (louvered) {
      for (let y = wy + 1; y <= topY - 1; y += 3) {
        g.set(xMullion, y, wz + dz, m.cedar(xMullion, y, wz + dz));
      }
    }
    if (dz === 0 || (halfD >= 8 && Math.abs(dz) === 5)) {
      for (let y = wy; y <= topY; y += 1) {
        g.set(xMullion, y, wz + dz, m.timber(xMullion, y, wz + dz));
      }
    }
  }

  const barY = wy + Math.floor(height * 0.54);
  for (let dz = -halfD; dz <= halfD; dz += 1) {
    g.set(xMullion, barY, wz + dz, m.timber(xMullion, barY, wz + dz));
  }

  fillBox(g, xMullion, wy - 2, wz - halfD - 3, xFace3, wy - 1, wz + halfD + 3, m.trimStone);
  fillBox(g, xFace, wy - 3, wz - halfD - 2, xFace2, wy - 3, wz + halfD + 2, m.quoin);

  if (withPlanter) {
    const xBoxA = xWall + dirX * 2;
    const xBoxB = xWall + dirX * 4;
    fillBox(g, xBoxA, wy - 1, wz - halfD - 1, xBoxB, wy + 1, wz + halfD + 1, m.cedar);
    fillBox(g, xBoxB, wy, wz - halfD - 1, xBoxB, wy, wz + halfD + 1, m.iron, MAT_METAL);
    for (let dz = -halfD + 1; dz <= halfD - 1; dz += 3) {
      fillBox(g, xBoxA, wy + 2, wz + dz - 1, xBoxB, wy + 3, wz + dz + 1, dz % 2 === 0 ? m.foliageA : m.foliageB);
      g.set(xWall + dirX * 3, wy + 4, wz + dz, dz % 6 === 0 ? m.bloomPink : m.bloomCream);
    }
  }

  for (const s of [-1, 1]) {
    const jz = wz + s * (halfD + 1);
    fillBox(g, xWall, wy, jz, xFace2, wy + height, jz, m.timber);
    const sz0 = wz + s * (halfD + 2);
    const sz1 = wz + s * (halfD + 5);
    fillBox(g, xFace, wy, sz0, xFace2, wy + height - 1, sz1, m.shutter);
  }

  // Projecting sun-shade awning hood (遮阳挑檐窗罩, projecting 5 cells outward)
  if (withSunHood) {
    const hoodY = wy + height + 3;
    fillBox(g, xFace, hoodY + 2, wz - halfD - 4, xFace2, hoodY + 4, wz + halfD + 4, m.roof);
    fillBox(g, xFace2, hoodY + 1, wz - halfD - 4, xWall + dirX * 4, hoodY + 2, wz + halfD + 4, m.roofAlt);
    fillBox(g, xWall + dirX * 4, hoodY, wz - halfD - 4, xWall + dirX * 5, hoodY + 1, wz + halfD + 4, m.timber);
    for (const s of [-1, 1]) {
      const bz = wz + s * (halfD + 3);
      strand(g, [[xFace, hoodY - 5, bz], [xWall + dirX * 4, hoodY, bz]], m.timber);
    }
  }

  if (panes && !louvered) {
    panes.push({
      gx: xMullion + (dirX > 0 ? -0.3 : 1.3),
      gy: wy + height * 0.48,
      gz: wz + 0.5,
      rot: [0, 1.570796, 0],
      size: [+((halfD * 2) * VS).toFixed(3), +((height - 1) * VS).toFixed(3)],
      tint,
    });
  }
}

function stampRoofDormerZ(g, cx, plate, zEdge, dirZ, m, panes, louvered = false, tint = 0xcff2ea) {
  const zIn = zEdge - dirZ * 18;
  const zOut = zEdge - dirZ * 7;
  const za = Math.min(zIn, zOut);
  const zb = Math.max(zIn, zOut);
  fillBox(g, cx - 8, plate + 7, za, cx + 8, plate + 20, zb, m.wallWarm);
  fillBox(g, cx - 9, plate + 7, zOut, cx - 8, plate + 20, zOut, m.timber);
  fillBox(g, cx + 8, plate + 7, zOut, cx + 9, plate + 20, zOut, m.timber);
  clearBox(g, cx - 5, plate + 10, za - 1, cx + 5, plate + 18, zb + 1);
  if (louvered) {
    for (let y = plate + 11; y <= plate + 17; y += 2) {
      fillBox(g, cx - 5, y, zOut, cx + 5, y, zOut, m.copperAged, MAT_METAL);
    }
  } else {
    fillBox(g, cx - 5, plate + 10, zOut - dirZ, cx + 5, plate + 18, zOut - dirZ, 0xffd080, MAT_RUNE);
    fillBox(g, cx, plate + 10, zOut, cx, plate + 18, zOut, m.timber);
    fillBox(g, cx - 5, plate + 14, zOut, cx + 5, plate + 14, zOut, m.timber);
  }
  for (let r = 0; r <= 6; r += 1) {
    fillBox(g, cx - 10 + r, plate + 20 + r, za - 1, cx + 10 - r, plate + 21 + r, zb + 1, m.roof);
  }
  if (panes && !louvered) {
    panes.push({
      gx: cx + 0.5,
      gy: plate + 14.5,
      gz: zOut + (dirZ > 0 ? -0.25 : 1.25),
      rot: [0, 0, 0],
      size: [+(10 * VS).toFixed(3), +(8 * VS).toFixed(3)],
      tint,
    });
  }
}

function buildMainTeaParlorCore(g, plan, m, panes, isLod1 = false) {
  const { a, b, c, d, mid, treads, plate } = plan;
  const stairRise = 3;
  const stairRun = 4;
  const stairWidth = 18;
  const floor = GRADE + treads * stairRise - 1; // 64
  const upperMeters = +((treads * stairRise) * VS).toFixed(4); // 3.1875

  fillBox(g, a - 4, 0, c - 4, b + 3, GRADE - 1, d + 4, m.plinth);
  clearBox(g, a + 10, 4, c + 10, b - 10, GRADE - 4, d - 10);
  fillBox(g, mid - 26, 0, d, mid + 28, GRADE - 1, d + 12, m.cobble);
  fillBox(g, a + 5, GRADE - 2, c + 5, b - 5, GRADE - 1, d - 5, m.floor1);

  const buildWall = (x0, z0, x1, z1) => {
    fillBox(g, x0, GRADE, z0, x1, GRADE + 15, z1, m.wainscot);
    fillBox(g, x0, GRADE + 16, z0, x1, plate, z1, m.wall);
  };
  buildWall(a, c, b, c + 4);
  buildWall(a, d - 4, b, d);
  buildWall(a, c, a + 4, d);
  buildWall(b - 4, c, b, d);

  for (const [qx, qz] of [
    [a, c],
    [b - 4, c],
    [a, d - 4],
    [b - 4, d - 4],
  ]) {
    for (let y = GRADE; y <= plate - 3; y += 14) {
      const proud = ((y - GRADE) / 14) % 2 === 0 ? 2 : 1;
      fillBox(g, qx - proud, y, qz - proud, qx + 4 + proud, Math.min(plate - 3, y + 10), qz + 4 + proud, m.quoin);
    }
  }

  fillBox(g, a + 5, floor - 1, c + 5, b - 5, floor, d - 5, m.floor2);

  const sx = 128;
  const sz = d - 18; // 128
  const stairEndZ = sz - treads * stairRun; // 60
  const stairs = {
    x: sx,
    z: sz,
    width: stairWidth,
    treads,
    rise: stairRise,
    run: stairRun,
  };

  if (!isLod1) {
    clearBox(g, sx, floor - 3, stairEndZ + 1, sx + stairWidth - 1, floor + 2, sz + 1);
    fillBox(g, sx, GRADE, stairEndZ, sx + stairWidth - 1, floor - 1, stairEndZ + 2, m.timber);
    for (let i = 0; i < treads; i += 1) {
      const ty = GRADE - 1 + (i + 1) * stairRise;
      const tz = sz - i * stairRun;
      const botY = i === 0 ? GRADE : Math.max(GRADE, ty - stairRise - 2);
      fillBox(g, sx, botY, tz - stairRun, sx + stairWidth - 1, ty, tz, m.plank);
      fillBox(g, sx, botY, tz - stairRun, sx + 1, ty + 2, tz, m.timber);
      fillBox(g, sx + stairWidth - 2, botY, tz - stairRun, sx + stairWidth - 1, ty + 2, tz, m.timber);
    }
    fillBox(g, sx - 1, floor + 1, stairEndZ, sx - 1, floor + 13, sz + 2, m.timber);

    const partX = 66;
    fillBox(g, partX, GRADE, c + 5, partX + 2, floor - 2, d - 34, m.wallWarm);
    clearBox(g, partX, GRADE, 64, partX + 2, GRADE + 37, 94);
    fillBox(g, partX, GRADE + 38, 63, partX + 2, GRADE + 40, 95, m.timber);
  }

  const rise = 30;
  sculptHippedRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise,
    kick: 4,
    over: 5,
    cover: m.roof,
    wall: m.wall,
  });

  // Main ridge copper-and-timber Tea Steam Monitor Hood (主楼屋脊茶炉排汽风帽)
  const cz = Math.round((c + d) * 0.5); // 87
  const ridgeBaseY = plate + rise - 2; // 140
  fillBox(g, 79, ridgeBaseY - 3, cz - 5, 101, ridgeBaseY + 7, cz + 5, m.timberDark);
  for (let ly = ridgeBaseY + 1; ly <= ridgeBaseY + 6; ly += 2) {
    fillBox(g, 81, ly, cz - 6, 99, ly, cz - 5, m.copperAged, MAT_METAL);
    fillBox(g, 81, ly, cz + 5, 99, ly, cz + 6, m.copperAged, MAT_METAL);
  }
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, 77 + r, ridgeBaseY + 8 + r, cz - 7 + r, 103 - r, ridgeBaseY + 9 + r, cz + 7 - r, m.copper, MAT_METAL);
  }
  fillBox(g, 89, ridgeBaseY + 14, cz - 1, 91, ridgeBaseY + 18, cz + 1, m.brass, MAT_METAL);

  stampRoofDormerZ(g, 52, plate, d, 1, m, panes, false);
  stampRoofDormerZ(g, 128, plate, d, 1, m, panes, true);
  stampRoofDormerZ(g, 58, plate, c, -1, m, panes, true);

  return {
    floor,
    upperMeters,
    doorHalf: 15,
    doorTopY: GRADE + 44, // 58
    stairs,
    stairEndZ,
    partX: 66,
    rise,
  };
}

function sculptFrontSouthFacade(g, plan, core, m, panes) {
  const { a, b, d, mid, plate } = plan;
  const { floor, doorHalf, doorTopY } = core;
  const front = wallFrame(g, 'front', d);

  front(a + 2, 14, 1, mid - doorHalf - 4, 21, 2, m.plinthDark);
  front(a + 2, 27, 1, mid - doorHalf - 4, 29, 3, m.trimRaw);
  front(mid + doorHalf + 4, 14, 1, b - 2, 21, 2, m.plinthDark);
  front(mid + doorHalf + 4, 27, 1, b - 2, 29, 3, m.trimRaw);

  for (const px of [a + 7, mid - 21, mid + 21, b - 7]) {
    steppedPier(front, {
      center: px,
      base: GRADE,
      spring: floor - 4,
      half: 3,
      stone: m.ashlarRaw,
      trim: m.trimRaw,
    });
    front(px - 2, floor + 2, 1, px + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      front(px - 2, plate - 9 + k, 1, px + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }

  front(a + 1, floor - 2, 1, b - 1, floor + 1, 2, m.timber);
  for (let x = a + 16; x <= b - 16; x += 18) {
    if (Math.abs(x - mid) < 20) continue;
    front(x - 1, floor - 4, 1, x + 1, floor, 4, m.timberDark);
  }
  front(a + 1, plate - 5, 1, b - 1, plate - 3, 2, m.timber);
  for (let x = a + 20; x <= b - 20; x += 22) {
    front(x - 1, plate - 7, 1, x + 1, plate - 4, 4, m.timberDark);
  }

  for (const wx of [46, 134]) {
    carveMullionedWindowZ(g, {
      wx,
      wy: GRADE + 17,
      zWall: d,
      dirZ: 1,
      halfW: 8,
      height: 18,
      m,
      panes,
      withHood: true,
      withPlanter: true,
    });
    carveMullionedWindowZ(g, {
      wx,
      wy: floor + 11,
      zWall: d,
      dirZ: 1,
      halfW: 8,
      height: 17,
      m,
      panes,
      withHood: true,
      withPlanter: false,
    });
  }

  // Central 2F Tea-Master Projecting Oriel Window (x = mid = 90)
  clearBox(g, mid - 9, floor + 11, d - 5, mid + 9, floor + 29, d + 1);
  fillBox(g, mid - 12, floor + 8, d + 1, mid + 12, floor + 10, d + 5, m.timber);
  for (const dx of [-9, 9]) {
    for (let k = 0; k < 4; k += 1) {
      fillBox(g, mid + dx - 1, floor + 4 + k, d + 1, mid + dx + 1, floor + 4 + k, d + 2 + k, m.timberDark);
    }
  }
  fillBox(g, mid - 10, floor + 11, d + 3, mid + 10, floor + 29, d + 3, 0xffd080, MAT_RUNE);
  for (const dx of [-11, -5, 0, 5, 11]) {
    fillBox(g, mid + dx, floor + 11, d + 4, mid + dx, floor + 29, d + 5, m.timber);
  }
  for (const side of [-1, 1]) {
    fillBox(g, mid + side * 11, floor + 11, d + 1, mid + side * 11, floor + 29, d + 4, m.timber);
  }
  fillBox(g, mid - 11, floor + 20, d + 4, mid + 11, floor + 20, d + 5, m.timber);
  for (let r = 0; r <= 4; r += 1) {
    fillBox(g, mid - 13 + r, floor + 30 + r, d + 1, mid + 13 - r, floor + 31 + r, d + 6 - r, m.copper, MAT_METAL);
  }
  panes.push({
    gx: mid + 0.5,
    gy: floor + 20,
    gz: d + 3.8,
    rot: [0, 0, 0],
    size: [+(20 * VS).toFixed(3), +(18 * VS).toFixed(3)],
    tint: 0xcff2ea,
  });

  // Main Entrance Portal (x = mid-15 .. mid+15 = 75..105 kept 100% clear for y = 14..58!)
  clearBox(g, mid - doorHalf, GRADE, d - 6, mid + doorHalf, doorTopY, d + 4);
  for (const s of [-1, 1]) {
    const jx0 = s < 0 ? mid - doorHalf - 4 : mid + doorHalf + 1;
    const jx1 = s < 0 ? mid - doorHalf - 1 : mid + doorHalf + 4;
    fillBox(g, jx0, GRADE, d - 4, jx1, doorTopY + 2, d + 3, m.quoin);
    const bx = mid + s * (doorHalf + 3);
    fillBox(g, bx - 1, GRADE, d + 9, bx + 1, doorTopY + 2, d + 11, m.timber);
    strand(g, [[bx, doorTopY - 9, d + 2], [bx, doorTopY + 1, d + 10]], m.timberDark);
  }
  fillBox(g, mid - doorHalf - 6, doorTopY + 1, d + 1, mid + doorHalf + 6, doorTopY + 2, d + 12, m.timber);
  fillBox(g, mid - doorHalf - 7, doorTopY + 3, d + 1, mid + doorHalf + 7, doorTopY + 4, d + 12, m.roof);
  fillBox(g, mid - doorHalf - 7, doorTopY + 2, d + 12, mid + doorHalf + 7, doorTopY + 3, d + 13, m.copper, MAT_METAL);

  stampBracketLanternZ(g, mid - doorHalf - 8, GRADE + 26, d, 1, m);
  const signX = mid + doorHalf + 9;
  fillBox(g, signX, GRADE + 38, d + 1, signX + 1, GRADE + 39, d + 13, m.iron, MAT_METAL);
  strand(g, [[signX, GRADE + 44, d + 1], [signX, GRADE + 39, d + 11]], m.iron, 0, MAT_METAL);
  fillBox(g, signX, GRADE + 27, d + 5, signX + 1, GRADE + 35, d + 11, m.brass, MAT_METAL);
  fillBox(g, signX, GRADE + 36, d + 7, signX + 1, GRADE + 37, d + 9, m.copper, MAT_METAL);
  strand(g, [[signX, GRADE + 30, d + 11], [signX, GRADE + 34, d + 13]], m.brass, 0, MAT_METAL);
  strand(g, [[signX, GRADE + 29, d + 5], [signX, GRADE + 34, d + 3], [signX, GRADE + 35, d + 5]], m.brass, 0, MAT_METAL);
}

function sculptRearNorthServiceFacade(g, plan, core, m, panes, isLod1 = false) {
  const { a, b, c, plate } = plan;
  const { floor } = core;
  const rear = wallFrame(g, 'rear', c);

  rear(a + 2, 14, 1, b - 2, 20, 2, m.plinthDark);
  rear(a + 2, 27, 1, b - 2, 29, 3, m.trimRaw);
  rear(a + 1, floor - 2, 1, b - 1, floor + 1, 2, m.timber);
  for (let x = a + 12; x <= b - 12; x += 18) {
    if (x >= 108 && x <= 138) continue;
    rear(x - 1, floor - 4, 1, x + 1, floor, 4, m.timberDark);
  }
  rear(a + 1, plate - 5, 1, b - 1, plate - 3, 2, m.timber);
  for (let x = a + 16; x <= b - 16; x += 20) {
    if (x >= 112 && x <= 134) continue;
    rear(x - 1, plate - 8, 1, x + 1, plate - 4, 4, m.timberDark);
  }

  for (const px of [37, 71, 155]) {
    steppedPier(rear, {
      center: px,
      base: GRADE,
      spring: floor - 4,
      half: 3,
      stone: m.ashlarRaw,
      trim: m.trimRaw,
    });
    rear(px - 2, floor + 2, 1, px + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      rear(px - 2, plate - 9 + k, 1, px + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }

  // Tea-Roasting Brick Kiln Buttress & Twin-Flue Chimney Stack (茶叶烘焙炉砖砌烟道扶壁, x = 112..136)
  const kx = 124;
  fillBox(g, kx - 13, 0, c - 10, kx + 13, GRADE - 1, c - 1, m.plinthDark);
  fillBox(g, kx - 12, GRADE, c - 9, kx + 12, GRADE + 34, c - 1, m.brick);
  if (!isLod1) {
    fillBox(g, kx - 10, GRADE, c + 5, kx + 10, floor - 2, c + 10, m.brick);
    clearBox(g, kx - 6, GRADE + 2, c + 5, kx + 6, GRADE + 15, c + 10);
    fillBox(g, kx - 4, GRADE + 2, c + 5, kx + 4, GRADE + 4, c + 8, 0xff6828, MAT_LAMP);
  }
  fillBox(g, kx - 5, GRADE + 4, c - 10, kx + 5, GRADE + 15, c - 9, m.iron, MAT_METAL);
  fillBox(g, kx - 3, GRADE + 6, c - 10, kx + 3, GRADE + 7, c - 10, 0xff6a2a, MAT_LAMP);
  fillBox(g, kx - 13, GRADE + 35, c - 10, kx + 13, GRADE + 37, c - 1, m.trimStone);
  fillBox(g, kx - 10, GRADE + 38, c - 8, kx + 10, floor + 18, c - 1, m.brick);
  fillBox(g, kx - 11, floor + 19, c - 9, kx + 11, floor + 21, c - 1, m.trimStone);
  fillBox(g, kx - 8, floor + 22, c - 7, kx + 8, 150, c + 4, m.brick);
  fillBox(g, kx - 10, 149, c - 8, kx + 10, 152, c + 5, m.quoin);
  fillBox(g, kx - 5, 153, c - 3, kx - 2, 158, c, m.brickDark);
  fillBox(g, kx + 2, 153, c - 3, kx + 5, 158, c, m.brickDark);
  fillBox(g, kx - 6, 159, c - 4, kx - 1, 159, c + 1, m.copper, MAT_METAL);
  fillBox(g, kx + 1, 159, c - 4, kx + 6, 159, c + 1, m.copper, MAT_METAL);

  // Rear Service Tea-Leaf Delivery Porch & 2F Sack-Hoist Beam (后勤备茶门廊, x = 77..103)
  const px = 90;
  fillBox(g, px - 13, 0, c - 10, px + 13, GRADE - 1, c - 1, m.plinth);
  fillBox(g, px - 12, GRADE, c - 9, px + 12, GRADE + 2, c - 1, m.flagstone);
  fillBox(g, px - 10, GRADE, c - 12, px + 10, GRADE, c - 10, m.cobble);
  clearBox(g, px - 7, GRADE + 3, c, px + 7, GRADE + 34, c + 1);
  fillBox(g, px - 7, GRADE + 3, c + 2, px + 7, GRADE + 34, c + 3, m.cedar);
  fillBox(g, px, GRADE + 3, c + 1, px, GRADE + 34, c + 1, m.timberDark);
  for (const hy of [GRADE + 9, GRADE + 26]) {
    fillBox(g, px - 7, hy, c + 1, px - 2, hy + 1, c + 1, m.iron, MAT_METAL);
    fillBox(g, px + 2, hy, c + 1, px + 7, hy + 1, c + 1, m.iron, MAT_METAL);
  }
  for (const s of [-1, 1]) {
    fillBox(g, px + s * 8, GRADE + 3, c - 2, px + s * 9, GRADE + 36, c + 1, m.quoin);
    const postX = px + s * 11;
    fillBox(g, postX - 1, GRADE + 3, c - 8, postX, GRADE + 37, c - 7, m.timber);
    strand(g, [[postX, GRADE + 27, c - 1], [postX, GRADE + 36, c - 7]], m.timberDark);
  }
  for (let r = 0; r <= 5; r += 1) {
    fillBox(g, px - 13 + r, GRADE + 37 + r, c - 9 + Math.floor(r * 0.5), px + 13 - r, GRADE + 38 + r, c - 1, m.roofAlt);
  }
  stampBracketLanternZ(g, px - 12, GRADE + 24, c, -1, m);

  carveMullionedWindowZ(g, {
    wx: px,
    wy: floor + 11,
    zWall: c,
    dirZ: -1,
    halfW: 7,
    height: 16,
    m,
    panes,
    withHood: false,
    withPlanter: false,
  });
  fillBox(g, px - 1, floor + 31, c - 9, px + 1, floor + 33, c + 2, m.timberDark);
  strand(g, [[px, floor + 27, c - 1], [px, floor + 31, c - 7]], m.timber);
  fillBox(g, px, floor + 26, c - 8, px, floor + 30, c - 8, m.iron, MAT_METAL);
  fillBox(g, px - 1, floor + 28, c - 9, px + 1, floor + 29, c - 7, m.brass, MAT_METAL);

  for (const [wx, isLouver] of [[53, false], [145, true]]) {
    carveMullionedWindowZ(g, {
      wx,
      wy: GRADE + 18,
      zWall: c,
      dirZ: -1,
      halfW: 6,
      height: 16,
      m,
      panes,
      withHood: true,
      withPlanter: false,
      louvered: isLouver,
    });
    carveMullionedWindowZ(g, {
      wx,
      wy: floor + 11,
      zWall: c,
      dirZ: -1,
      halfW: 6,
      height: 16,
      m,
      panes,
      withHood: true,
      withPlanter: false,
      louvered: isLouver,
    });
  }

  fillBox(g, 43, floor - 9, c - 4, 63, floor - 8, c - 1, m.cedar);
  for (const rx of [44, 53, 62]) {
    strand(g, [[rx, floor - 13, c - 1], [rx, floor - 9, c - 4]], m.timberDark);
  }
}

function sculptWestLeftStreetFacade(g, plan, core, m, panes) {
  const { a, c, d, plate } = plan;
  const { floor } = core;
  const left = wallFrame(g, 'left', a);

  // 1. Damp-proof stepped stone plinth & chamfered drip-moulding (防潮勒脚)
  left(c + 2, GRADE, 1, d - 2, GRADE + 7, 3, m.plinthDark);
  left(c + 2, GRADE + 8, 1, d - 2, GRADE + 13, 2, m.ashlarRaw);
  left(c + 2, GRADE + 14, 1, d - 2, GRADE + 16, 3, m.trimRaw);

  // 2. Four stepped stone piers (分级石壁柱 steppedPier) + 2F posts & stepped eave corbels
  for (const pz of [35, 70, 104, 139]) {
    steppedPier(left, {
      center: pz,
      base: GRADE,
      spring: floor - 4,
      half: 3,
      stone: m.ashlarRaw,
      trim: m.trimRaw,
    });
    left(pz - 2, floor + 2, 1, pz + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      left(pz - 2, plate - 9 + k, 1, pz + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }

  // 3. Projecting >= 2-cell 2F jetty timber girt & corbelled floor-joist tails (层间木托梁)
  left(c + 1, floor - 2, 1, d - 1, floor + 1, 2, m.timber);
  for (let z = c + 10; z <= d - 10; z += 16) {
    left(z - 1, floor - 5, 1, z + 1, floor, 4, m.timberDark);
  }
  left(c + 1, plate - 5, 1, d - 1, plate - 3, 2, m.timber);
  for (let z = c + 14; z <= d - 14; z += 20) {
    left(z - 1, plate - 8, 1, z + 1, plate - 4, 4, m.timberDark);
  }

  // 4. 1F & 2F North and South bays (z = 52, 122) with sun-shade awning hoods (遮阳挑檐窗罩)
  for (const wz of [52, 122]) {
    carveMullionedWindowX(g, {
      xWall: a,
      wy: GRADE + 19,
      wz,
      dirX: -1,
      halfD: 7,
      height: 17,
      m,
      panes,
      withSunHood: true,
      withPlanter: true,
      louvered: false,
    });
    carveMullionedWindowX(g, {
      xWall: a,
      wy: floor + 11,
      wz,
      dirX: -1,
      halfD: 7,
      height: 16,
      m,
      panes,
      withSunHood: true,
      withPlanter: false,
      louvered: wz === 52,
    });
  }

  // 5. 1F Center Bay (z = 87): Recessed Ashlar Tea-Spring Wall Niche & Botanical Guild Plaque
  clearBox(g, a, GRADE + 19, 80, a + 1, GRADE + 37, 94);
  left(78, GRADE + 17, 1, 96, GRADE + 18, 4, m.trimRaw);
  left(78, GRADE + 19, 1, 79, GRADE + 38, 3, m.ashlarRaw);
  left(95, GRADE + 19, 1, 96, GRADE + 38, 3, m.ashlarRaw);
  for (let r = 0; r <= 3; r += 1) {
    left(77 + r, GRADE + 38 + r, 1, 97 - r, GRADE + 39 + r, 4 - r, m.roof);
  }
  fillBox(g, a + 1, GRADE + 22, 83, a + 1, GRADE + 34, 91, m.copperAged, MAT_METAL);
  fillBox(g, a - 1, GRADE + 25, 86, a, GRADE + 26, 88, m.brass, MAT_METAL);

  // 6. 2F Center Bay (z = 87): Projecting Corbelled Timber Oriel Tea-Reading Bay
  const oz = 87;
  clearBox(g, a - 1, floor + 10, oz - 8, a + 5, floor + 28, oz + 8);
  fillBox(g, a - 5, floor + 7, oz - 10, a - 1, floor + 9, oz + 10, m.timber);
  for (const dz of [-8, 0, 8]) {
    for (let k = 0; k < 5; k += 1) {
      fillBox(g, a - 1 - k, floor + 2 + k, oz + dz - 1, a - 1, floor + 2 + k, oz + dz + 1, m.timberDark);
    }
  }
  fillBox(g, a - 3, floor + 10, oz - 8, a - 3, floor + 28, oz + 8, 0xffd080, MAT_RUNE);
  for (const dz of [-9, -3, 3, 9]) {
    fillBox(g, a - 5, floor + 10, oz + dz, a - 4, floor + 28, oz + dz, m.timber);
  }
  for (const s of [-1, 1]) {
    fillBox(g, a - 4, floor + 10, oz + s * 9, a - 1, floor + 28, oz + s * 9, m.timber);
  }
  fillBox(g, a - 5, floor + 19, oz - 9, a - 4, floor + 19, oz + 9, m.timber);
  for (let r = 0; r <= 4; r += 1) {
    fillBox(g, a - 6 + r, floor + 29 + r, oz - 11 + r, a - 1, floor + 30 + r, oz + 11 - r, m.roofAlt);
  }
  panes.push({
    gx: a - 3.8,
    gy: floor + 19,
    gz: oz + 0.5,
    rot: [0, 1.570796, 0],
    size: [+(16 * VS).toFixed(3), +(18 * VS).toFixed(3)],
    tint: 0xcff2ea,
  });
}

function stampCamelliaCluster(g, cx, baseY, cz, m, idx = 0) {
  fillBox(g, cx - 2, baseY, cz - 2, cx + 2, baseY + 2, cz + 2, m.brick);
  fillBox(g, cx - 1, baseY + 3, cz - 1, cx + 1, baseY + 3, cz + 1, m.soil);
  fillBox(g, cx, baseY + 4, cz, cx, baseY + 5, cz, m.timber);
  g.ellipsoid(cx, baseY + 7, cz, 3, 2, 3, idx % 2 === 0 ? m.foliageA : m.foliageB);
  const bloom = idx % 3 === 0 ? m.bloomPink : idx % 3 === 1 ? m.bloomCream : m.bloomLilac;
  g.set(cx + 2, baseY + 8, cz, bloom);
  g.set(cx - 1, baseY + 9, cz + 1, bloom);
}

function buildSteppedConservatoryAndNursery(g, plan, core, m, panes, isLod1 = false) {
  const { b, c, d, plate } = plan;
  const { floor } = core;
  const right = wallFrame(g, 'right', b);

  // 0. Relief detailing on exposed North/South/Upper strips of Main Building East Wall (x = b = 162)
  for (const pz of [33, 117, 141]) {
    steppedPier(right, {
      center: pz,
      base: GRADE,
      spring: floor - 4,
      half: 2,
      stone: m.ashlarRaw,
      trim: m.trimRaw,
    });
    right(pz - 2, floor + 2, 1, pz + 2, plate - 6, 2, m.timber);
    for (let k = 0; k < 4; k += 1) {
      right(pz - 2, plate - 9 + k, 1, pz + 2, plate - 9 + k, 2 + k, m.timberDark);
    }
  }
  right(c + 1, floor - 2, 1, 38, floor + 1, 2, m.timber);
  right(113, floor - 2, 1, d - 1, floor + 1, 2, m.timber);
  right(c + 1, plate - 5, 1, d - 1, plate - 3, 2, m.timber);
  for (let z = c + 10; z <= d - 10; z += 16) {
    right(z - 1, plate - 8, 1, z + 1, plate - 4, 4, m.timberDark);
    if (z > 42 && z < 108) {
      right(z - 1, 90, 1, z + 1, plate - 6, 2, m.timber);
    }
  }
  // 2F South-East louvered airing casement overlooking the shaded tea terrace pergola
  carveMullionedWindowX(g, {
    xWall: b,
    wy: floor + 11,
    wz: 129,
    dirX: 1,
    halfD: 6,
    height: 16,
    m,
    panes,
    withSunHood: true,
    withPlanter: false,
    louvered: true,
  });

  // 1. Open 1F & 2F Interior Archways linking Main Tea Parlor into Upper Conservatory
  const gcz = 75;
  clearBox(g, b - 5, GRADE, 62, b + 1, GRADE + 36, 88);
  fillBox(g, b - 4, GRADE + 37, 61, b, GRADE + 39, 89, m.timber);
  clearBox(g, b - 5, floor + 1, 64, b + 1, floor + 34, 86);
  fillBox(g, b - 4, floor + 35, 63, b, floor + 37, 87, m.timber);

  // =========================================================================
  // TIER 1: Upper Double-Height Conservatory Bay & 2F Tasting Mezzanine Setback
  // x = 163..196, z = 38..112 (gcz = 75), eave = 88, ridge = 102
  // =========================================================================
  const ux0 = b + 1; // 163
  const ux1 = 196;
  const uz0 = 38;
  const uz1 = 112;
  const uEaveY = 88;
  const uRidgeY = 102;

  fillBox(g, ux0, 0, uz0 - 2, ux1 + 2, GRADE - 1, uz1 + 2, m.plinth);
  clearBox(g, ux0 + 5, 4, uz0 + 6, ux1 - 5, GRADE - 4, uz1 - 6);
  fillBox(g, ux0, GRADE - 2, uz0 + 3, ux1, GRADE - 1, uz1 - 3, m.cobble);

  fillBox(g, ux0, GRADE, uz0, ux1, GRADE + 11, uz0 + 2, m.brick);
  fillBox(g, ux0, GRADE, uz1 - 2, ux1, GRADE + 11, uz1, m.brick);
  for (let x = ux0 + 4; x <= ux1 - 8; x += 11) {
    fillBox(g, x, GRADE + 3, uz0, x + 5, GRADE + 8, uz0, m.brickDark);
    fillBox(g, x, GRADE + 3, uz1, x + 5, GRADE + 8, uz1, m.brickDark);
  }
  fillBox(g, ux0, GRADE + 12, uz0 - 1, ux1 + 1, GRADE + 13, uz0 + 3, m.trimStone);
  fillBox(g, ux0, GRADE + 12, uz1 - 3, ux1 + 1, GRADE + 13, uz1 + 1, m.trimStone);

  // South Garden Archway from Upper Conservatory directly into Shaded Tea Pergola
  clearBox(g, 174, GRADE, uz1 - 3, 185, GRADE + 35, uz1 + 2);
  fillBox(g, 172, GRADE, uz1 - 2, 173, GRADE + 36, uz1 + 1, m.iron, MAT_METAL);
  fillBox(g, 186, GRADE, uz1 - 2, 187, GRADE + 36, uz1 + 1, m.iron, MAT_METAL);
  fillBox(g, 172, GRADE + 36, uz1 - 2, 187, GRADE + 37, uz1 + 1, m.iron, MAT_METAL);

  if (!isLod1) {
    fillBox(g, ux0, floor - 1, uz0 + 4, 178, floor, uz1 - 4, m.cedar);
    fillBox(g, 178, floor + 1, uz0 + 4, 178, floor + 11, uz1 - 4, m.iron, MAT_METAL);
    clearBox(g, 178, floor + 2, uz0 + 6, 178, floor + 9, uz1 - 6);
    for (let z = uz0 + 6; z <= uz1 - 6; z += 8) {
      fillBox(g, 178, floor + 2, z, 178, floor + 10, z, m.iron, MAT_METAL);
    }
    for (const sz of [52, 98]) {
      fillBox(g, 176, GRADE, sz - 1, 178, floor - 2, sz + 1, m.iron, MAT_METAL);
    }
  }

  for (const x of [ux0 + 1, 173, 185, ux1 - 1]) {
    fillBox(g, x, GRADE + 14, uz0 + 1, x + 1, uEaveY, uz0 + 2, m.iron, MAT_METAL);
    if (!(x >= 173 && x <= 186)) {
      fillBox(g, x, GRADE + 14, uz1 - 2, x + 1, uEaveY, uz1 - 1, m.iron, MAT_METAL);
    } else {
      fillBox(g, x, GRADE + 37, uz1 - 2, x + 1, uEaveY, uz1 - 1, m.iron, MAT_METAL);
    }
    strand(g, [[x, uEaveY, uz0 + 1], [x, uRidgeY, gcz], [x, uEaveY, uz1 - 1]], m.iron, 0, MAT_METAL);
  }
  for (const ty of [GRADE + 36, floor, uEaveY - 1]) {
    fillBox(g, ux0, ty, uz0 + 1, ux1, ty + 1, uz0 + 2, m.iron, MAT_METAL);
    fillBox(g, ux0, ty, uz1 - 2, ux1, ty + 1, uz1 - 1, m.iron, MAT_METAL);
  }
  fillBox(g, ux1 - 1, 54, uz0 + 1, ux1, uEaveY, uz0 + 6, m.iron, MAT_METAL);
  fillBox(g, ux1 - 1, 54, uz1 - 6, ux1, uEaveY, uz1 - 1, m.iron, MAT_METAL);
  for (const z of [52, 63, 75, 87, 98]) {
    const roofAtZ = 54 + Math.round(14 * Math.max(0, 1 - Math.abs(z - gcz) / 30));
    const uRoofAtZ = uEaveY + Math.round(14 * Math.max(0, 1 - Math.abs(z - gcz) / 36));
    fillBox(g, ux1 - 1, roofAtZ, z, ux1, uRoofAtZ, z + 1, m.iron, MAT_METAL);
  }
  fillBox(g, ux1 - 1, uEaveY - 1, uz0 + 1, ux1, uEaveY, uz1 - 1, m.iron, MAT_METAL);

  // Upper Raised Wrought-Iron Ventilation Ridge Lantern (高阶温室通风天窗脊)
  const ulx0 = 167;
  const ulx1 = 193;
  fillBox(g, ux0, uRidgeY - 1, gcz - 1, ux1, uRidgeY, gcz + 1, m.iron, MAT_METAL);
  for (const lx of [ulx0, 176, 184, ulx1]) {
    fillBox(g, lx, uRidgeY - 2, gcz - 4, lx, uRidgeY + 7, gcz - 4, m.iron, MAT_METAL);
    fillBox(g, lx, uRidgeY - 2, gcz + 4, lx, uRidgeY + 7, gcz + 4, m.iron, MAT_METAL);
    strand(g, [[lx, uRidgeY + 7, gcz - 4], [lx, uRidgeY + 11, gcz], [lx, uRidgeY + 7, gcz + 4]], m.iron, 0, MAT_METAL);
  }
  fillBox(g, ulx0, uRidgeY + 7, gcz - 4, ulx1, uRidgeY + 7, gcz - 4, m.iron, MAT_METAL);
  fillBox(g, ulx0, uRidgeY + 7, gcz + 4, ulx1, uRidgeY + 7, gcz + 4, m.iron, MAT_METAL);
  fillBox(g, ulx0 - 1, uRidgeY + 11, gcz, ulx1 + 1, uRidgeY + 12, gcz, m.copper, MAT_METAL);
  for (let fx = ulx0; fx <= ulx1; fx += 8) {
    g.set(fx, uRidgeY + 13, gcz, m.brass(fx, uRidgeY + 13, gcz), MAT_METAL);
  }

  // =========================================================================
  // TIER 2: Stepped Lower Projecting Conservatory Bay
  // x = 197..230, z = 44..106 (gcz = 75), eave = 54, ridge = 68
  // =========================================================================
  const lx0 = ux1 + 1; // 197
  const lx1 = 230;
  const lz0 = 44;
  const lz1 = 106;
  const lEaveY = 54;
  const lRidgeY = 68;

  fillBox(g, lx0, 0, lz0 - 2, lx1 + 3, GRADE - 1, lz1 + 2, m.plinth);
  clearBox(g, lx0 + 4, 4, lz0 + 6, lx1 - 6, GRADE - 4, lz1 - 6);
  fillBox(g, lx0, GRADE - 2, lz0 + 3, lx1 - 3, GRADE - 1, lz1 - 3, m.cobble);

  fillBox(g, lx0, GRADE, lz0, lx1, GRADE + 10, lz0 + 2, m.brick);
  fillBox(g, lx0, GRADE, lz1 - 2, lx1, GRADE + 10, lz1, m.brick);
  fillBox(g, lx1 - 2, GRADE, lz0, lx1, GRADE + 10, lz1, m.brick);
  for (let z = lz0 + 5; z <= lz1 - 10; z += 13) {
    fillBox(g, lx1 + 1, GRADE, z, lx1 + 1, GRADE + 10, z + 2, m.brickDark);
  }
  fillBox(g, lx0, GRADE + 11, lz0 - 1, lx1 + 1, GRADE + 12, lz0 + 3, m.trimStone);
  fillBox(g, lx0, GRADE + 11, lz1 - 3, lx1 + 1, GRADE + 12, lz1 + 1, m.trimStone);
  fillBox(g, lx1 - 3, GRADE + 11, lz0 - 1, lx1 + 1, GRADE + 12, lz1 + 1, m.trimStone);

  for (const x of [lx0 + 1, 208, 219, lx1 - 2]) {
    fillBox(g, x, GRADE + 13, lz0 + 1, x + 1, lEaveY, lz0 + 2, m.iron, MAT_METAL);
    fillBox(g, x, GRADE + 13, lz1 - 2, x + 1, lEaveY, lz1 - 1, m.iron, MAT_METAL);
    strand(g, [[x, lEaveY, lz0 + 1], [x, lRidgeY, gcz], [x, lEaveY, lz1 - 1]], m.iron, 0, MAT_METAL);
  }
  for (const z of [lz0 + 1, 56, 68, 82, 94, lz1 - 2]) {
    fillBox(g, lx1 - 2, GRADE + 13, z, lx1 - 1, lEaveY, z + 1, m.iron, MAT_METAL);
  }
  for (const ty of [GRADE + 26, lEaveY - 1]) {
    fillBox(g, lx0, ty, lz0 + 1, lx1 - 1, ty + 1, lz0 + 2, m.iron, MAT_METAL);
    fillBox(g, lx0, ty, lz1 - 2, lx1 - 1, ty + 1, lz1 - 1, m.iron, MAT_METAL);
    fillBox(g, lx1 - 2, ty, lz0 + 1, lx1 - 1, ty + 1, lz1 - 1, m.iron, MAT_METAL);
  }
  fillBox(g, ux0, 95, 56, ux1, 95, 56, m.iron, MAT_METAL);
  fillBox(g, ux0, 95, 94, ux1, 95, 94, m.iron, MAT_METAL);
  fillBox(g, lx0, 61, 59, lx1 - 1, 61, 59, m.iron, MAT_METAL);
  fillBox(g, lx0, 61, 91, lx1 - 1, 61, 91, m.iron, MAT_METAL);

  // Lower Raised Wrought-Iron Ventilation Ridge Lantern (低阶温室通风天窗脊)
  const llx0 = 201;
  const llx1 = 225;
  fillBox(g, lx0, lRidgeY - 1, gcz - 1, lx1 - 1, lRidgeY, gcz + 1, m.iron, MAT_METAL);
  for (const lx of [llx0, 209, 217, llx1]) {
    fillBox(g, lx, lRidgeY - 2, gcz - 3, lx, lRidgeY + 5, gcz - 3, m.iron, MAT_METAL);
    fillBox(g, lx, lRidgeY - 2, gcz + 3, lx, lRidgeY + 5, gcz + 3, m.iron, MAT_METAL);
    strand(g, [[lx, lRidgeY + 5, gcz - 3], [lx, lRidgeY + 8, gcz], [lx, lRidgeY + 5, gcz + 3]], m.iron, 0, MAT_METAL);
  }
  fillBox(g, llx0, lRidgeY + 5, gcz - 3, llx1, lRidgeY + 5, gcz - 3, m.iron, MAT_METAL);
  fillBox(g, llx0, lRidgeY + 5, gcz + 3, llx1, lRidgeY + 5, gcz + 3, m.iron, MAT_METAL);
  fillBox(g, llx0 - 1, lRidgeY + 8, gcz, llx1 + 1, lRidgeY + 9, gcz, m.copper, MAT_METAL);
  for (let fx = llx0; fx <= llx1; fx += 8) {
    g.set(fx, lRidgeY + 10, gcz, m.brass(fx, lRidgeY + 10, gcz), MAT_METAL);
  }

  stampHangingLantern(g, 186, uRidgeY - 1, gcz, 11, m);
  stampHangingLantern(g, 213, lRidgeY - 1, gcz, 9, m);

  // Interior Fixed Terraced Brick Camellia Nursery Benches (固定砖石育苗阶梯花台架)
  fillBox(g, 169, GRADE, 48, 221, GRADE + 9, 52, m.brick);
  fillBox(g, 169, GRADE + 10, 48, 221, GRADE + 10, 52, m.trimStone);
  fillBox(g, 169, GRADE, 53, 221, GRADE + 5, 57, m.brickDark);
  fillBox(g, 169, GRADE + 6, 53, 221, GRADE + 6, 57, m.trimStone);
  if (!isLod1) {
    for (let x = 173, idx = 0; x <= 217; x += 11, idx += 1) {
      stampCamelliaCluster(g, x, GRADE + 11, 50, m, idx);
      if (idx % 2 === 0) stampCamelliaCluster(g, x + 4, GRADE + 7, 55, m, idx + 1);
    }
  }

  fillBox(g, 190, GRADE, 98, 221, GRADE + 8, 101, m.brick);
  fillBox(g, 190, GRADE + 9, 98, 221, GRADE + 9, 101, m.trimStone);
  fillBox(g, 190, GRADE, 93, 221, GRADE + 4, 97, m.brickDark);
  fillBox(g, 190, GRADE + 5, 93, 221, GRADE + 5, 97, m.trimStone);
  if (!isLod1) {
    for (let x = 194, idx = 1; x <= 218; x += 12, idx += 1) {
      stampCamelliaCluster(g, x, GRADE + 10, 99, m, idx);
      stampCamelliaCluster(g, x + 3, GRADE + 6, 95, m, idx + 2);
    }
  }

  fillBox(g, 205, GRADE, 71, 213, GRADE + 6, 79, m.trimStone);
  fillBox(g, 206, GRADE + 7, 72, 212, GRADE + 7, 78, m.soil);
  if (!isLod1) {
    stampCamelliaCluster(g, 209, GRADE + 7, 75, m, 0);
  }

  // Real Conservatory Glass Panes (13 panes -> total 26 real glassPanes across entire building!)
  const uSpanW = +(((ux1 - ux0 - 1) * VS).toFixed(3));
  const uFullH = +(((uEaveY - (GRADE + 14)) * VS).toFixed(3));
  const uClerestoryH = +(((uEaveY - (GRADE + 37)) * VS).toFixed(3));
  const uSlopeLen = +(Math.hypot(gcz - (uz0 + 1), uRidgeY - uEaveY) * VS).toFixed(3);
  const uSlopeTilt = +Math.atan2(gcz - (uz0 + 1), uRidgeY - uEaveY).toFixed(4);

  panes.push(
    { gx: (ux0 + ux1) * 0.5, gy: (GRADE + 14 + uEaveY) * 0.5, gz: uz0 + 2.2, rot: [0, 0, 0], size: [uSpanW, uFullH], tint: 0xc4f0e6 },
    { gx: (ux0 + ux1) * 0.5, gy: (GRADE + 37 + uEaveY) * 0.5, gz: uz1 - 1.2, rot: [0, 0, 0], size: [uSpanW, uClerestoryH], tint: 0xcdf3ea },
    { gx: ux1 - 0.3, gy: 78, gz: gcz + 0.5, rot: [0, 1.570796, 0], size: [+(58 * VS).toFixed(3), +(20 * VS).toFixed(3)], tint: 0xcdf3ea },
    { gx: (ux0 + ux1) * 0.5, gy: (uEaveY + uRidgeY) * 0.5 - 0.2, gz: (uz0 + 1 + gcz) * 0.5, rot: [uSlopeTilt, 0, 0], size: [uSpanW, uSlopeLen], tint: 0xd6f6ef },
    { gx: (ux0 + ux1) * 0.5, gy: (uEaveY + uRidgeY) * 0.5 - 0.2, gz: (uz1 - 1 + gcz) * 0.5, rot: [-uSlopeTilt, 0, 0], size: [uSpanW, uSlopeLen], tint: 0xd6f6ef },
    { gx: (ulx0 + ulx1) * 0.5, gy: uRidgeY + 3.5, gz: gcz - 3.6, rot: [0, 0, 0], size: [+((ulx1 - ulx0) * VS).toFixed(3), +(6 * VS).toFixed(3)], tint: 0xdcf8f2 },
    { gx: (ulx0 + ulx1) * 0.5, gy: uRidgeY + 3.5, gz: gcz + 4.6, rot: [0, 0, 0], size: [+((ulx1 - ulx0) * VS).toFixed(3), +(6 * VS).toFixed(3)], tint: 0xdcf8f2 }
  );

  const lSpanW = +(((lx1 - 2 - lx0) * VS).toFixed(3));
  const lWallH = +(((lEaveY - (GRADE + 13)) * VS).toFixed(3));
  const lSpanD = +(((lz1 - 3 - (lz0 + 3)) * VS).toFixed(3));
  const lSlopeLen = +(Math.hypot(gcz - (lz0 + 1), lRidgeY - lEaveY) * VS).toFixed(3);
  const lSlopeTilt = +Math.atan2(gcz - (lz0 + 1), lRidgeY - lEaveY).toFixed(4);

  panes.push(
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (GRADE + 13 + lEaveY) * 0.5, gz: lz0 + 2.2, rot: [0, 0, 0], size: [lSpanW, lWallH], tint: 0xc2efe4 },
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (GRADE + 13 + lEaveY) * 0.5, gz: lz1 - 1.2, rot: [0, 0, 0], size: [lSpanW, lWallH], tint: 0xc2efe4 },
    { gx: lx1 - 1.2, gy: (GRADE + 13 + lEaveY) * 0.5, gz: gcz + 0.5, rot: [0, 1.570796, 0], size: [lSpanD, lWallH], tint: 0xc2efe4 },
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (lEaveY + lRidgeY) * 0.5 - 0.2, gz: (lz0 + 1 + gcz) * 0.5, rot: [lSlopeTilt, 0, 0], size: [lSpanW, lSlopeLen], tint: 0xd6f6ef },
    { gx: (lx0 + lx1 - 1) * 0.5, gy: (lEaveY + lRidgeY) * 0.5 - 0.2, gz: (lz1 - 1 + gcz) * 0.5, rot: [-lSlopeTilt, 0, 0], size: [lSpanW, lSlopeLen], tint: 0xd6f6ef },
    { gx: (llx0 + llx1) * 0.5, gy: lRidgeY + 2.5, gz: gcz + 3.6, rot: [0, 0, 0], size: [+((llx1 - llx0) * VS).toFixed(3), +(5 * VS).toFixed(3)], tint: 0xdcf8f2 }
  );
}

function buildShadedTeaPergola(g, plan, m, isLod1 = false) {
  const px0 = plan.b + 1; // 163
  const px1 = 224;
  const pz0 = 113;
  const pz1 = plan.d; // 146

  fillBox(g, px0, 0, pz0, px1 + 2, GRADE - 1, pz1 + 2, m.plinth);
  clearBox(g, px0 + 6, 4, pz0 + 6, px1 - 6, GRADE - 4, pz1 - 6);
  fillBox(g, px0, GRADE - 1, pz0, px1, GRADE, pz1, m.flagstone);
  fillBox(g, 182, 0, pz1 + 1, 202, GRADE - 1, pz1 + 5, m.cobble);

  fillBox(g, px1 - 2, GRADE + 1, pz0 + 2, px1, GRADE + 7, pz1, m.quoin);
  fillBox(g, px1 - 3, GRADE + 8, pz0 + 2, px1 + 1, GRADE + 8, pz1 + 1, m.trimStone);
  for (let z = pz0 + 8; z <= pz1 - 8; z += 9) {
    clearBox(g, px1 - 2, GRADE + 3, z, px1, GRADE + 6, z + 3);
  }
  fillBox(g, px0 + 2, GRADE + 1, pz1 - 2, 181, GRADE + 7, pz1, m.quoin);
  fillBox(g, px0 + 2, GRADE + 8, pz1 - 3, 181, GRADE + 8, pz1 + 1, m.trimStone);
  fillBox(g, 203, GRADE + 1, pz1 - 2, px1, GRADE + 7, pz1, m.quoin);
  fillBox(g, 203, GRADE + 8, pz1 - 3, px1 + 1, GRADE + 8, pz1 + 1, m.trimStone);

  const pergolaY = GRADE + 36; // y = 50
  const colXs = [168, 192, 221];
  const colZs = [116, 143];
  for (const cx of colXs) {
    for (const cz of colZs) {
      fillBox(g, cx - 1, GRADE + 1, cz - 1, cx + 1, GRADE + 8, cz + 1, m.trimStone);
      fillBox(g, cx, GRADE + 9, cz, cx + 1, pergolaY, cz + 1, m.timberDark);
      if (!isLod1) {
        strand(g, [[cx, pergolaY - 5, cz], [cx + (cx > 192 ? -4 : 4), pergolaY, cz]], m.iron, 0, MAT_METAL);
        strand(g, [[cx, pergolaY - 5, cz], [cx, pergolaY, cz + (cz > 125 ? -4 : 4)]], m.iron, 0, MAT_METAL);
      }
    }
  }

  for (const cz of colZs) {
    fillBox(g, px0, pergolaY, cz, px1, pergolaY + 1, cz + 1, m.timber);
  }
  fillBox(g, px1 - 1, pergolaY, pz0, px1, pergolaY + 1, pz1, m.timber);
  for (let x = px0 + 4; x <= px1; x += 8) {
    fillBox(g, x, pergolaY + 2, pz0 - 1, x + 1, pergolaY + 2, pz1 + 2, m.cedar);
  }
  for (let z = pz0 + 4; z <= pz1; z += 9) {
    fillBox(g, px0, pergolaY + 3, z, px1 + 1, pergolaY + 3, z, m.iron, MAT_METAL);
  }

  for (let x = px0 + 6; x <= px1 - 4; x += 10) {
    for (let z = pz0 + 5; z <= pz1 - 3; z += 10) {
      if ((x + z) % 3 !== 0) {
        fillBox(g, x - 3, pergolaY + 3, z - 3, x + 3, pergolaY + 4, z + 3, m.vineLeaf);
        if (!isLod1) g.set(x, pergolaY + 5, z, (x + z) % 2 === 0 ? m.bloomLilac : m.bloomPink);
      }
    }
  }
  strand(g, [[222, GRADE + 8, 143], [221, GRADE + 22, 142], [222, pergolaY + 2, 143]], m.vineLeaf);
  stampHangingLantern(g, 195, pergolaY + 1, 129, 7, m);
}

function stampCooperedRainCistern(g, { cx, cz, radius, plinthTopY, tankTopY, tapDirX, tapDirZ, m }) {
  fillBox(g, cx - radius - 2, 0, cz - radius - 2, cx + radius + 2, GRADE + 1, cz + radius + 2, m.plinthDark);
  fillBox(g, cx - radius - 1, GRADE + 2, cz - radius - 1, cx + radius + 1, plinthTopY, cz + radius + 1, m.trimStone);

  fillCylinderY(g, cx, cz, plinthTopY + 1, tankTopY, radius, m.cedar);
  const h1 = plinthTopY + 3;
  const h2 = Math.round((plinthTopY + tankTopY) * 0.5);
  const h3 = tankTopY - 2;
  for (const hy of [h1, h2, h3]) {
    fillCylinderY(g, cx, cz, hy, hy, radius + 0.65, m.copper, MAT_METAL);
  }
  fillCylinderY(g, cx, cz, tankTopY + 1, tankTopY + 1, radius - 0.5, m.copperAged, MAT_METAL);
  fillBox(g, cx - 2, tankTopY + 2, cz - 2, cx + 2, tankTopY + 3, cz + 2, m.brass, MAT_METAL);

  const tx = cx + tapDirX * (radius + 1);
  const tz = cz + tapDirZ * (radius + 1);
  const tapY = plinthTopY + 3;
  fillBox(g, cx + tapDirX * radius, tapY, cz + tapDirZ * radius, tx + tapDirX, tapY + 1, tz + tapDirZ, m.brass, MAT_METAL);
  g.set(tx + tapDirX, tapY + 2, tz + tapDirZ, m.brass(tx, tapY + 2, tz), MAT_METAL);
  g.set(tx + tapDirX, tapY - 1, tz + tapDirZ, m.brass(tx, tapY - 1, tz), MAT_METAL);

  const bx = cx + tapDirX * (radius + 3);
  const bz = cz + tapDirZ * (radius + 3);
  fillBox(g, bx - 3, 0, bz - 3, bx + 3, GRADE - 1, bz + 3, m.plinth);
  fillBox(g, bx - 3, GRADE, bz - 3, bx + 3, GRADE + 3, bz + 3, m.quoin);
  fillBox(g, bx - 2, GRADE + 1, bz - 2, bx + 2, GRADE + 2, bz + 2, m.wetStone);
  clearBox(g, bx - 2, GRADE + 3, bz - 2, bx + 2, GRADE + 3, bz + 2);
}

function buildEaveGuttersAndRainwaterCisterns(g, plan, m, isLod1 = false) {
  const { a, b, c, d, plate } = plan;
  const gY = plate + 1; // 113

  fillBox(g, a - 6, gY - 1, c - 6, b + 6, gY, c - 5, m.copper, MAT_METAL);
  fillBox(g, a - 6, gY - 1, d + 5, b + 6, gY, d + 6, m.copper, MAT_METAL);
  fillBox(g, a - 6, gY - 1, c - 5, a - 5, gY, d + 5, m.copper, MAT_METAL);
  fillBox(g, b + 5, gY - 1, c - 5, b + 6, gY, d + 5, m.copper, MAT_METAL);

  if (!isLod1) {
    for (let x = a; x <= b; x += 28) {
      strand(g, [[x, plate - 4, c - 1], [x, gY - 1, c - 5]], m.iron, 0, MAT_METAL);
      strand(g, [[x, plate - 4, d + 1], [x, gY - 1, d + 5]], m.iron, 0, MAT_METAL);
    }
    for (let z = c; z <= d; z += 28) {
      strand(g, [[a - 1, plate - 4, z], [a - 5, gY - 1, z]], m.iron, 0, MAT_METAL);
      strand(g, [[b + 1, plate - 4, z], [b + 5, gY - 1, z]], m.iron, 0, MAT_METAL);
    }
  }

  fillBox(g, 163, 87, 36, 197, 88, 37, m.copper, MAT_METAL);
  fillBox(g, 163, 87, 113, 197, 88, 114, m.copper, MAT_METAL);
  fillBox(g, 197, 53, 42, 231, 54, 43, m.copper, MAT_METAL);
  fillBox(g, 197, 53, 107, 231, 54, 108, m.copper, MAT_METAL);
  strand(g, [[196, 87, 37], [197, 72, 39], [198, 54, 42]], m.brass, 0, MAT_METAL);
  strand(g, [[196, 87, 113], [197, 72, 110], [198, 54, 107]], m.brass, 0, MAT_METAL);

  // Primary Northeast Conservatory Irrigation Rainwater Cistern (x=204, z=30)
  stampCooperedRainCistern(g, {
    cx: 204,
    cz: 30,
    radius: 7,
    plinthTopY: GRADE + 5,
    tankTopY: GRADE + 25,
    tapDirX: 1,
    tapDirZ: 0,
    m,
  });
  fillBox(g, b + 3, plate - 3, c - 6, b + 6, gY, c - 3, m.brass, MAT_METAL);
  fillBox(g, b + 3, 56, c - 3, b + 4, plate - 3, c - 2, m.copper, MAT_METAL);
  for (let py = 62; py <= 104; py += 20) {
    fillBox(g, b, py, c - 2, b + 3, py + 1, c, m.iron, MAT_METAL);
  }
  strand(g, [[b + 4, 56, c - 2], [184, 48, 28], [203, 42, 30]], m.copper, 0, MAT_METAL);
  strand(g, [[184, 48, 28], [184, 27, 38]], m.iron, 0, MAT_METAL);
  fillBox(g, 204, 50, 41, 206, 53, 43, m.brass, MAT_METAL);
  strand(g, [[205, 50, 41], [205, 43, 35], [205, 42, 31]], m.copper, 0, MAT_METAL);

  // Secondary Northwest Rear Tea-Garden Rainwater Cistern (x=26, z=20)
  stampCooperedRainCistern(g, {
    cx: 26,
    cz: 20,
    radius: 5,
    plinthTopY: GRADE + 4,
    tankTopY: GRADE + 22,
    tapDirX: 0,
    tapDirZ: -1,
    m,
  });
  fillBox(g, a - 6, plate - 3, c - 6, a - 3, gY, c - 3, m.brass, MAT_METAL);
  strand(g, [[a - 4, plate - 3, c - 4], [a + 2, plate - 9, c - 2]], m.copper, 0, MAT_METAL);
  fillBox(g, a + 2, 40, c - 3, a + 3, plate - 9, c - 2, m.copper, MAT_METAL);
  for (let py = 46; py <= 98; py += 24) {
    fillBox(g, a + 1, py, c - 3, a + 4, py + 1, c, m.iron, MAT_METAL);
  }
  strand(g, [[a + 3, 40, c - 2], [26, 39, 20]], m.copper, 0, MAT_METAL);

  // Southwest Front-West Downspout & Carved Stone Drainage Catch Basin
  fillBox(g, a - 6, plate - 3, d + 3, a - 3, gY, d + 6, m.brass, MAT_METAL);
  strand(g, [[a - 4, plate - 3, d + 4], [a - 2, plate - 8, d - 2]], m.copper, 0, MAT_METAL);
  fillBox(g, a - 3, GRADE + 4, d - 3, a - 2, plate - 8, d - 2, m.copper, MAT_METAL);
  for (let py = 32; py <= 98; py += 22) {
    fillBox(g, a - 3, py, d - 3, a, py + 1, d - 1, m.iron, MAT_METAL);
  }
  fillBox(g, a - 5, 0, d - 5, a - 1, GRADE + 3, d + 1, m.quoin);
  fillBox(g, a - 4, GRADE + 2, d - 4, a - 2, GRADE + 3, d - 1, m.wetStone);
}

function computeOccupiedBounds(g) {
  let minX = g.dimX;
  let minY = g.dimY;
  let minZ = g.dimZ;
  let maxX = -1;
  let maxY = -1;
  let maxZ = -1;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (g.cells[base + x] !== 0) {
          if (x < minX) minX = x;
          if (y < minY) minY = y;
          if (z < minZ) minZ = z;
          if (x > maxX) maxX = x;
          if (y > maxY) maxY = y;
          if (z > maxZ) maxZ = z;
        }
      }
    }
  }
  return {
    minX,
    minY,
    minZ,
    maxX,
    maxY,
    maxZ,
    span: [maxX - minX + 1, maxY - minY + 1, maxZ - minZ + 1],
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
  };
}

function buildShellSpecAndFoundation(plan, core, occ) {
  const { a, b, c, d, mid, plate } = plan;
  const { floor, upperMeters, stairs } = core;
  const lx = (gx) => +(((gx - occ.cx) * VS).toFixed(4));
  const lz = (gz) => +(((gz - occ.cz) * VS).toFixed(4));
  const ly = (gy) => +(((gy - GRADE) * VS).toFixed(4));

  const ceil1 = +(((floor - 2 - GRADE) * VS).toFixed(4));
  const ceil2 = +(((plate - floor - 1) * VS).toFixed(4));

  const rx0 = lx(a + 5);
  const rx1 = lx(b - 4);
  const rz0 = lz(c + 5);
  const rz1 = lz(d - 4);
  const roomX = +((rx0 + rx1) * 0.5).toFixed(4);
  const roomZ = +((rz0 + rz1) * 0.5).toFixed(4);
  const roomHx = +Math.max(1.5, (rx1 - rx0) * 0.5).toFixed(4);
  const roomHz = +Math.max(1.5, (rz1 - rz0) * 0.5).toFixed(4);

  const sEndZ = stairs.z - stairs.treads * stairs.run;
  const stairRect = Object.freeze({
    x: +(((stairs.x + stairs.width * 0.5 - occ.cx) * VS).toFixed(4)),
    z: +((((sEndZ + stairs.z) * 0.5 - occ.cz) * VS).toFixed(4)),
    hx: +((stairs.width * 0.5 * VS).toFixed(4)),
    hz: +(((stairs.treads * 2) * VS).toFixed(4)),
  });

  const frontDoorRect = Object.freeze({
    x: lx(mid + 0.5),
    z: lz(d - 1),
    hx: +(15 * VS).toFixed(4),
    hz: +(3 * VS).toFixed(4),
  });
  const conservatoryArchRect = Object.freeze({
    x: lx(b),
    z: lz(75),
    hx: +(3 * VS).toFixed(4),
    hz: +(12 * VS).toFixed(4),
  });
  const mezzanineArchRect = Object.freeze({
    x: lx(b),
    z: lz(75),
    hx: +(3 * VS).toFixed(4),
    hz: +(10 * VS).toFixed(4),
  });
  const pergolaGardenDoorRect = Object.freeze({
    x: lx(179.5),
    z: lz(111),
    hx: +(5.5 * VS).toFixed(4),
    hz: +(2.5 * VS).toFixed(4),
  });

  const mainWinRects = Object.freeze([
    Object.freeze({ x: lx(46.5), z: lz(d - 1), hx: +(8 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(134.5), z: lz(d - 1), hx: +(8 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(53.5), z: lz(c + 2), hx: +(6 * VS).toFixed(4), hz: +(2.5 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(52.5), hx: +(2.5 * VS).toFixed(4), hz: +(7 * VS).toFixed(4) }),
    Object.freeze({ x: lx(a + 2), z: lz(122.5), hx: +(2.5 * VS).toFixed(4), hz: +(7 * VS).toFixed(4) }),
  ]);

  const cx0 = lx(164);
  const cx1 = lx(228);
  const cz0 = lz(45);
  const cz1 = lz(105);
  const consFixed = Object.freeze([
    Object.freeze({
      x: +(((lx(169) + lx(221)) * 0.5).toFixed(4)),
      z: +(((lz(48) + lz(57)) * 0.5).toFixed(4)),
      hx: +(((lx(221) - lx(169)) * 0.5).toFixed(4)),
      hz: +(((lz(57) - lz(48)) * 0.5).toFixed(4)),
    }),
    Object.freeze({
      x: +(((lx(190) + lx(221)) * 0.5).toFixed(4)),
      z: +(((lz(93) + lz(101)) * 0.5).toFixed(4)),
      hx: +(((lx(221) - lx(190)) * 0.5).toFixed(4)),
      hz: +(((lz(101) - lz(93)) * 0.5).toFixed(4)),
    }),
  ]);

  const shellSpec = Object.freeze({
    mode: 'procedural',
    rooms: Object.freeze([
      Object.freeze({
        id: 'ground_tea_parlor_1f',
        kind: 'blueprint_ground_hall',
        floorId: 0,
        floorY: 0,
        ceiling: Math.max(2.65, ceil1),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([frontDoorRect, conservatoryArchRect]),
        windows: mainWinRects,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'stepped_camellia_conservatory_1f',
        kind: 'conservatory_atrium',
        floorId: 0,
        floorY: 0,
        ceiling: 2.75,
        x: +((cx0 + cx1) * 0.5).toFixed(4),
        z: +((cz0 + cz1) * 0.5).toFixed(4),
        hx: +Math.max(1.2, (cx1 - cx0) * 0.5).toFixed(4),
        hz: +Math.max(1.2, (cz1 - cz0) * 0.5).toFixed(4),
        doors: Object.freeze([conservatoryArchRect, pergolaGardenDoorRect]),
        windows: Object.freeze([
          Object.freeze({ x: lx(196), z: lz(45), hx: +(16 * VS).toFixed(4), hz: +(2 * VS).toFixed(4) }),
          Object.freeze({ x: lx(229), z: lz(75), hx: +(2 * VS).toFixed(4), hz: +(24 * VS).toFixed(4) }),
        ]),
        stairs: Object.freeze([]),
        fixed: consFixed,
      }),
      Object.freeze({
        id: 'upper_tasting_gallery_2f',
        kind: 'blueprint_upper_loft',
        floorId: 1,
        floorY: upperMeters,
        ceiling: Math.max(2.65, ceil2),
        x: roomX,
        z: roomZ,
        hx: roomHx,
        hz: roomHz,
        doors: Object.freeze([mezzanineArchRect]),
        windows: mainWinRects,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });

  const halfWM = +((occ.span[0] * VS) * 0.5).toFixed(4);
  const halfDM = +((occ.span[2] * VS) * 0.5).toFixed(4);
  const foundationMeta = Object.freeze({
    skirtDepthMeters: +(GRADE * VS).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: -halfDM }),
      Object.freeze({ x: -halfWM, y: ORIGIN_Y, z: halfDM }),
      Object.freeze({ x: halfWM, y: ORIGIN_Y, z: halfDM }),
    ]),
  });

  return { shellSpec, foundationMeta, lx, ly, lz };
}

function _buildRoomKitBase(id = ID, ctx = {}) {
  const isLod1 = Number(ctx?.lodLevel) >= 1;
  const g = new VoxelCraftGrid(248, 184, 180, { voxelSizeMeters: VS, materialKeys: ['ashlar'] });
  const m = makeTeaParlorPalette();
  const plan = {
    a: PLAN_A,
    b: PLAN_B,
    c: PLAN_C,
    d: PLAN_D,
    mid: PLAN_MID,
    treads: TREADS,
    plate: PLATE,
  };
  const rawPanes = [];

  const core = buildMainTeaParlorCore(g, plan, m, rawPanes, isLod1);

  sculptFrontSouthFacade(g, plan, core, m, rawPanes);
  sculptRearNorthServiceFacade(g, plan, core, m, rawPanes, isLod1);
  sculptWestLeftStreetFacade(g, plan, core, m, rawPanes);
  buildSteppedConservatoryAndNursery(g, plan, core, m, rawPanes, isLod1);
  buildShadedTeaPergola(g, plan, m, isLod1);
  buildEaveGuttersAndRainwaterCisterns(g, plan, m, isLod1);

  // Subtle botanical craft elevation: brass hip-roof ridge finials & damp moss hugging the stone plinth
  if (!isLod1) {
    for (const fx of [PLAN_A + 28, PLAN_B - 28]) {
      fillBox(g, fx - 1, PLATE + 31, Math.round((PLAN_C + PLAN_D) * 0.5) - 1, fx + 1, PLATE + 36, Math.round((PLAN_C + PLAN_D) * 0.5) + 1, m.brass, 'brass');
      fillBox(g, fx, PLATE + 37, Math.round((PLAN_C + PLAN_D) * 0.5), fx, PLATE + 39, Math.round((PLAN_C + PLAN_D) * 0.5), m.brass, 'brass');
    }
    for (let mx = PLAN_A + 8; mx <= PLAN_B - 12; mx += 28) {
      fillBox(g, mx, GRADE - 2, PLAN_D + 2, mx + 6, GRADE, PLAN_D + 3, m.foliageA, 'foliage');
      fillBox(g, mx, GRADE - 2, PLAN_C - 3, mx + 6, GRADE, PLAN_C - 2, m.foliageA, 'foliage');
    }
  }

  fillBox(g, plan.mid - core.doorHalf, 0, plan.d - 6, plan.mid + core.doorHalf, GRADE - 1, plan.d + 4, m.cobble);
  clearBox(g, plan.mid - core.doorHalf, GRADE, plan.d - 6, plan.mid + core.doorHalf, core.doorTopY, plan.d + 4);
  if (!isLod1) {
    for (let i = 0; i < core.stairs.treads; i += 1) {
      const ty = GRADE - 1 + (i + 1) * core.stairs.rise;
      const tz = core.stairs.z - i * core.stairs.run;
      clearBox(
        g,
        core.stairs.x + 2,
        ty + 1,
        tz - core.stairs.run,
        core.stairs.x + core.stairs.width - 3,
        ty + 33,
        tz
      );
    }
  }

  g.pruneFloatingVoxels({ policy: 'ground' });
  const occ = computeOccupiedBounds(g);
  const { shellSpec, foundationMeta, lx, ly, lz } = buildShellSpecAndFoundation(plan, core, occ);

  const glassPanes = Object.freeze(
    rawPanes.map((p) =>
      Object.freeze({
        position: Object.freeze([lx(p.gx), ly(p.gy), lz(p.gz)]),
        rotation: Object.freeze([...p.rot]),
        size: Object.freeze([...p.size]),
        tint: p.tint ?? 0xcff2ea,
      })
    )
  );

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    floors: [0, core.upperMeters],
    rooms: [
      'botanical_tea_counter_hall',
      'stepped_camellia_glasshouse',
      'upper_tea_tasting_mezzanine',
    ],
    stairwell: core.stairs,
    furnitureZones: [
      { floor: 0, x: 44, z: 62, tag: 'samovar_tea_infusion_bar', reservedOnly: true },
      { floor: 0, x: 102, z: 98, tag: 'parlor_tasting_tables', reservedOnly: true },
      { floor: 0, x: 194, z: 75, tag: 'conservatory_specimen_display', reservedOnly: true },
      { floor: 0, x: 194, z: 129, tag: 'shaded_pergola_tea_seating', reservedOnly: true },
      { floor: 1, x: 88, z: 92, tag: 'upper_oriel_tea_salon', reservedOnly: true },
      { floor: 1, x: 170, z: 75, tag: 'conservatory_mezzanine_tasting_rail', reservedOnly: true },
    ],
    doorClearanceMeters: { width: DOOR_W, height: DOOR_H },
    doorBaseY: 0,
    storyHeightsMeters: [core.upperMeters, +((PLATE - core.floor) * VS).toFixed(4)],
    plan: { a: PLAN_A, b: PLAN_B, c: PLAN_C, d: PLAN_D, mid: PLAN_MID, grade: GRADE, plate: PLATE },
    footprintMeters: [+((PLAN_B - PLAN_A - 9) * VS).toFixed(4), +((PLAN_D - PLAN_C - 9) * VS).toFixed(4)],
  };


  const handle = finish(id, g, ctx, {
    interiorMeta,
    interiorMode: 'procedural',
    shellSpec,
    foundationMeta,
    groundOffsetY: 0,
    glassPanes,
    clothParts,
  });

  for (let bi = 0; bi < handle.object3D.buffers.length; bi += 1) {
    const buf = handle.object3D.buffers[bi];
    for (let i = 1; i < buf.positions.length; i += 3) {
      buf.positions[i] += ORIGIN_Y;
    }
  }
  handle.bounds.min.y = ORIGIN_Y;
  handle.bounds.max.y = +(handle.bounds.max.y + ORIGIN_Y).toFixed(4);
  handle.object3D.bounds = handle.bounds;
  handle.interactionSockets = interactionSockets;
  handle.furnishingMeta = furnishingMeta;
  handle.atomicSpec = atomicSpec;
  handle.kineticParts = kineticParts;
  handle.clothParts = clothParts;
  handle.roomKit = roomKit;
  return handle;
}

export const interactionSockets = Object.freeze([
  Object.freeze({
    id: 'sock_glasshouse_tea_entry',
    role: 'entry',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.5 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 3.4 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 4.9 }) }),
  }),
  Object.freeze({
    id: 'sock_glasshouse_tea_station',
    role: 'station',
    approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.7 }) }),
    contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0.9, z: 0.9 }) }),
    exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 2.1 }) }),
  }),
]);

export const furnishingMeta = Object.freeze({
  category: 'building',
  functionalSlotType: 'workbench_anvil',
  interactionSockets,
});

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'glasshouse_tea_parlor_station',
      kind: 'station',
      domain: 'tea_parlor',
      socket: 'sock_glasshouse_tea_station',
      at: Object.freeze([0, 0.9, 0.9]),
    }),
  ]),
});

export const kineticParts = Object.freeze([]);

export const clothParts = Object.freeze([]);

export const roomKit = {"slots":[{"id":"plan","kind":"plan","at":[0,0,0],"yaw":0,"sizeM":[10.5,9,9.5],"options":["plan_primary","plan_alt"]},{"id":"finish_trim","kind":"wall","at":[0,0,0],"yaw":0,"sizeM":[2,2,0.25],"options":["trim_standard","trim_weathered"]}],"variants":[{"id":"plan_primary","kind":"plan","use":"residential","rooms":[{"roomId":"glasshouse_tea_salon","floorId":0,"kind":"hall","x":0,"z":0,"hx":3.6,"hz":3,"floorY":0,"ceiling":3.6}],"connectors":[],"targets":[{"id":"primary_focus","kind":"room","at":[0,0,0]}],"parts":[{"id":"finish_trim","roomId":"glasshouse_tea_salon"}]},{"id":"plan_alt","kind":"plan","use":"residential","rooms":[{"roomId":"glasshouse_tea_salon","floorId":0,"kind":"hall","x":-1.6465,"z":0,"hx":1.9535,"hz":3,"floorY":0,"ceiling":3.6},{"roomId":"glasshouse_tea_salon_alcove","floorId":0,"floorY":0,"ceiling":3.6,"kind":"alcove","x":2.0785,"z":0,"hx":1.5215,"hz":3}],"connectors":[{"id":"door_alt_glasshouse_tea_salon_alcove","kind":"doorway","from":"glasshouse_tea_salon","to":"glasshouse_tea_salon_alcove","points":[[-0.4744,0,0],[1.1656,0,0]]}],"targets":[{"id":"primary_focus","kind":"room","at":[-1.6465,0,0]},{"id":"glasshouse_tea_salon_alcove_target","kind":"room","at":[2.0785,0,0]}],"parts":[{"id":"finish_trim","roomId":"glasshouse_tea_salon"}]},{"id":"trim_standard","kind":"wall","material":"stone"},{"id":"trim_weathered","kind":"wall","material":"ashlar"}]};

const _ROOMKIT_FLOORS = Object.freeze([0]);
export function build(...args) {
  const ctx = (args[0] && typeof args[0] === 'object' && !Array.isArray(args[0])) ? args[0] : (args[1] && typeof args[1] === 'object' ? args[1] : {});
  const handle = args[0] === ctx ? _buildRoomKitBase(entryId, ctx) : _buildRoomKitBase(...args);
  if (handle && typeof handle === 'object') {
    const layout = ctx?.layout;
    const variantKey = layout?.variantKey ?? null;
    const altPlan = (layout?.planId === 'plan_alt') || (Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === 'plan' && s?.variantId === 'plan_alt'));
    const altTrim = Array.isArray(layout?.slots) && layout.slots.some((s) => s?.id === "finish_trim" && s?.variantId === "trim_weathered");
    if (altPlan || altTrim) {
      const bufs = Array.isArray(handle.object3D?.buffers) && handle.object3D.buffers.length
        ? handle.object3D.buffers
        : Array.isArray(handle.buffers) && handle.buffers.length
          ? handle.buffers
          : (handle.object3D?.children ?? []).flatMap((c) => c?.buffers ?? []);
      for (const b of bufs) {
        if (b?.colors && b.colors.length >= 3) {
          const rMul = (altTrim ? 0.94 : 1.0) * (altPlan ? 0.97 : 1.0);
          const gMul = (altTrim ? 0.96 : 1.0) * (altPlan ? 0.99 : 1.0);
          const bMul = (altTrim ? 1.02 : 1.0) * (altPlan ? 0.95 : 1.0);
          b.colors[0] = Math.max(0, Math.min(1, b.colors[0] * rMul));
          b.colors[1] = Math.max(0, Math.min(1, b.colors[1] * gMul));
          b.colors[2] = Math.max(0, Math.min(1, b.colors[2] * bMul));
          break;
        }
      }
    }
    const prevMeta = (handle.interiorMeta && typeof handle.interiorMeta === 'object') ? handle.interiorMeta : {};
    const floors = Array.isArray(prevMeta.floors) && prevMeta.floors.length ? prevMeta.floors : _ROOMKIT_FLOORS;
    handle.interiorMeta = Object.freeze({ ...prevMeta, variantKey, floors });
    if (!handle.roomKit) handle.roomKit = roomKit;
    if (!handle.atomicSpec) handle.atomicSpec = atomicSpec;
    if (!handle.interactionSockets) handle.interactionSockets = interactionSockets;
    if (!handle.furnishingMeta) handle.furnishingMeta = furnishingMeta;
  }
  return handle;
}
export const buildVisual = build;
