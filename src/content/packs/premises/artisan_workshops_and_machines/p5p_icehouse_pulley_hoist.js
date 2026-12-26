/**
 * @file src/content/packs/premises/artisan_workshops_and_machines/p5p_icehouse_pulley_hoist.js
 * Phase 5 Wave P5A35 Craft - c11_mch_icehouse_pulley_hoist (冰窖滑轮吊架 / Icehouse Pulley Hoist).
 * High-precision hard-surface micro-voxel artisan workshop machine sculpted at 0.035m grain:
 * heavy dark-cedar A-frame portal gantry anchored on timber sill skids with forged-iron gusset
 * brackets (`metallic_forged`) and an anti-slip slatted timber duckboard (`g.clear()` drainage
 * gaps), fitted with an overhead forged-iron sheave pulley block (`g.clear()` cheek aperture),
 * a side-mounted toothed ratchet crank winch, a solid twisted-hemp hoisting rope, and crossed
 * forged-iron scissor ice tongs suspending a massive hand-sawn translucent glacier-blue ice block
 * (`translucent_crystal` + subtle `emissive_rune` crystal refraction glints), grounded at y = 0.
 */

import { finish } from '../../../../core/VoxelV3SurfaceCraft.js';
import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';

export const entryId = 'c11_mch_icehouse_pulley_hoist';
export const id = entryId;

const VS = 0.035; // 3.5cm per voxel
const DIM_X = 76;
const DIM_Y = 82;
const DIM_Z = 56;

const CX = 38;
const CZ = 28;

const SIZE_M = Object.freeze([2.31, 2.695, 1.575]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'winch_crank_operate',
      kind: 'control',
      socket: 'operate_winch_crank',
      at: Object.freeze([0.92, 1.15, 0]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
    Object.freeze({
      id: 'ice_hoist_bay',
      kind: 'station',
      domain: 'ice_handling',
      socket: 'load_ice_platform',
      at: Object.freeze([0, 0.85, 0.55]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'workshop_machine',
  style: 'icehouse_pulley_hoist',
  portable: false,
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'operate_winch_crank',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 1.48, y: 0, z: 0 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 1.18, y: 0, z: 0 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 1.58, y: 0, z: 0 }) }),
    }),
    Object.freeze({
      id: 'load_ice_platform',
      approachLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.25 }) }),
      contactLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 0.88 }) }),
      exitLocal: Object.freeze({ position: Object.freeze({ x: 0, y: 0, z: 1.35 }) }),
    }),
  ]),
});

const PAL = Object.freeze({
  // Heavy dark cedar gantry beams & anti-slip duckboard planks (timber)
  cedarVoid: 0x24160e,
  cedarDeep: 0x3b2417,
  cedarMid: 0x593824,
  cedarWarm: 0x7a5035,
  plankLight: 0x9e7350,

  // Ballast stone anchor blocks (stone)
  stoneDark: 0x4b525c,
  stoneMid: 0x737d8a,
  stoneEdge: 0x8c96a4,

  // Forged-iron gussets, pulley block, ratchet gear, crank & scissor ice tongs (forged_metal)
  ironVoid: 0x1c2026,
  ironDark: 0x262b33,
  ironForged: 0x363d47,
  ironSteel: 0x626e7d,
  ironHighlight: 0xa2b0c2,

  // Aged brass pulley bearing caps, lantern cage & winch collar accents (brass)
  brassDark: 0x8f6b29,
  brassWarm: 0xc99c3e,
  brassBright: 0xe6bf63,

  // Solid twisted-hemp hoisting rope & winch coil (fabric)
  ropeDeep: 0x735936,
  ropeMid: 0x9c7e4e,
  ropeTan: 0xc2a26b,
  ropePale: 0xdec492,

  // Translucent hand-sawn glacier-blue ice block (ice_crystal)
  iceDeep: 0x0369a1,
  iceBlue: 0x0ea5e9,
  iceCyan: 0x7dd3fc,
  iceFrost: 0xe0f2fe,

  // Internal crystalline light-refraction glints & warm bay work-lantern core (emissive_rune)
  iceGlint: 0xbae6fd,
  iceSparkle: 0xf0f9ff,
  lanternAmber: 0xffb84d,
  lanternCore: 0xffe299,
});

function hash3(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = ((h ^ (h >> 13)) * 1274126177) | 0;
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}

function setMat(g, x, y, z, color, mat = 'timber') {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.set(xi, yi, zi, color, mat);
}

function clearAt(g, x, y, z) {
  const xi = Math.round(x);
  const yi = Math.round(y);
  const zi = Math.round(z);
  if (xi < 0 || xi >= DIM_X || yi < 0 || yi >= DIM_Y || zi < 0 || zi >= DIM_Z) return;
  g.clear(xi, yi, zi);
}

function drawBeam(g, p0, p1, halfW, halfD, colorFn, mat = 'timber') {
  const dist = Math.hypot(p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]);
  const steps = Math.max(1, Math.ceil(dist * 2.2));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const cx = p0[0] + (p1[0] - p0[0]) * t;
    const cy = p0[1] + (p1[1] - p0[1]) * t;
    const cz = p0[2] + (p1[2] - p0[2]) * t;
    for (let dx = -halfW; dx <= halfW; dx++) {
      for (let dy = -halfD; dy <= halfD; dy++) {
        for (let dz = -halfW; dz <= halfW; dz++) {
          const x = Math.round(cx + dx);
          const y = Math.round(cy + dy);
          const z = Math.round(cz + dz);
          setMat(g, x, y, z, colorFn(x, y, z, dx, dy, dz), mat);
        }
      }
    }
  }
}

/**
 * Grounded cedar base sill skids (y = 0..4), ballast anchor stones,
 * and central anti-slip slatted timber duckboard platform (g.clear() drainage slots).
 */
function buildBaseSillsAndDuckboard(g) {
  // Left (x = 12..18) and Right (x = 58..64) heavy longitudinal cedar base skids (z = 6..50, y = 0..4)
  for (const sx0 of [12, 58]) {
    for (let y = 0; y <= 4; y++) {
      for (let x = sx0; x <= sx0 + 6; x++) {
        for (let z = 6; z <= 50; z++) {
          const isEdge = x === sx0 || x === sx0 + 6 || z === 6 || z === 50;
          const col = y === 0
            ? PAL.cedarVoid
            : y === 4
              ? (isEdge ? PAL.cedarWarm : PAL.cedarMid)
              : (x + z) % 5 === 0
                ? PAL.cedarDeep
                : PAL.cedarMid;
          setMat(g, x, y, z, col, 'timber');
        }
      }
    }

    // Iron end-cap straps pinning both ends of each base sill
    for (const ez of [7, 49]) {
      for (let x = sx0; x <= sx0 + 6; x++) {
        setMat(g, x, 4, ez, PAL.ironSteel, 'forged_metal');
        setMat(g, x, 3, ez, PAL.ironForged, 'forged_metal');
      }
    }
  }

  // Four dressed stone ballast blocks weighting the outer corners of the skids (y = 0..5)
  for (const [bx, bz] of [[9, 10], [9, 46], [67, 10], [67, 46]]) {
    for (let y = 0; y <= 5; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          if (y === 5 && (Math.abs(dx) === 2 || Math.abs(dz) === 3)) continue;
          const isRim = y === 5 || (y === 4 && (Math.abs(dx) === 2 || Math.abs(dz) === 3));
          const col = isRim ? PAL.stoneEdge : y >= 3 ? PAL.stoneMid : PAL.stoneDark;
          setMat(g, bx + dx, y, bz + dz, col, 'stone');
        }
      }
    }
    // Forged-iron anchor clamp over each ballast block
    setMat(g, bx, 5, bz - 1, PAL.ironSteel, 'forged_metal');
    setMat(g, bx, 5, bz, PAL.brassWarm, 'brass');
    setMat(g, bx, 5, bz + 1, PAL.ironSteel, 'forged_metal');
  }

  // Anti-slip slatted timber duckboard platform spanning the loading bay (x = 19..57, z = 12..44, y = 0..3)
  // Three longitudinal cedar sleeper runners grounded at y = 0..1
  for (const rx of [22, 38, 54]) {
    for (let z = 12; z <= 44; z++) {
      setMat(g, rx - 1, 0, z, PAL.cedarVoid, 'timber');
      setMat(g, rx, 0, z, PAL.cedarVoid, 'timber');
      setMat(g, rx + 1, 0, z, PAL.cedarVoid, 'timber');
      setMat(g, rx - 1, 1, z, PAL.cedarDeep, 'timber');
      setMat(g, rx, 1, z, PAL.cedarMid, 'timber');
      setMat(g, rx + 1, 1, z, PAL.cedarDeep, 'timber');
    }
  }
  // Transverse anti-slip duckboard slats (y = 2..3) with real 1-voxel g.clear() drainage air slots between slats
  for (let z = 12; z <= 44; z++) {
    const isSlot = z % 4 === 1;
    for (let x = 19; x <= 57; x++) {
      if (isSlot) {
        clearAt(g, x, 2, z);
        clearAt(g, x, 3, z);
      } else {
        const isNail = (x === 22 || x === 38 || x === 54) && z % 4 === 3;
        setMat(g, x, 2, z, PAL.cedarMid, 'timber');
        if (isNail) {
          setMat(g, x, 3, z, PAL.ironHighlight, 'forged_metal');
        } else {
          const col = (x + z) % 6 === 0 ? PAL.cedarWarm : PAL.plankLight;
          setMat(g, x, 3, z, col, 'timber');
        }
      }
    }
  }

  // Ice-handling timber loading chock blocks & forged-iron tie-down cleats resting on front duckboard edge
  for (const cx of [25, 51]) {
    for (let dx = -2; dx <= 2; dx++) {
      for (let dz = 0; dz <= 2; dz++) {
        setMat(g, cx + dx, 4, 40 + dz, dz === 2 ? PAL.cedarDeep : PAL.cedarWarm, 'timber');
        if (dz <= 1 && Math.abs(dx) <= 1) {
          setMat(g, cx + dx, 5, 40 + dz, PAL.plankLight, 'timber');
        }
      }
    }
  }
}

/**
 * Heavy dark-cedar A-frame portal gantry (y = 4..76) with overhead crossbeam,
 * diagonal knee braces, horizontal side cross-ties, and riveted forged-iron gusset plates.
 */
function buildCedarAFrameGantry(g) {
  const woodColor = (x, y, z, dx, dy) => {
    const n = hash3(x, y, z);
    if (dy > 0) return n > 0.5 ? PAL.cedarWarm : PAL.cedarMid;
    return n > 0.65 ? PAL.cedarMid : n < 0.25 ? PAL.cedarVoid : PAL.cedarDeep;
  };

  // Left (x = 15) and Right (x = 61) A-frame timber leg pairs angling up to (y = 73, z = CZ)
  for (const ax of [15, 61]) {
    drawBeam(g, [ax, 4, 10], [ax, 73, CZ - 2], 2, 2, woodColor, 'timber');
    drawBeam(g, [ax, 4, 46], [ax, 73, CZ + 2], 2, 2, woodColor, 'timber');

    // Horizontal mid-height A-frame cross-tie beam (y = 30, z = 17..39)
    drawBeam(g, [ax, 30, 17], [ax, 30, 39], 2, 1, woodColor, 'timber');

    // Forged-iron gusset plates & corner brackets at foot, mid-tie & apex joints
    for (const [gz, gy] of [[11, 6], [45, 6], [19, 30], [37, 30], [CZ, 70]]) {
      for (let dx = -3; dx <= 3; dx++) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dz = -2; dz <= 2; dz++) {
            if (Math.abs(dx) < 2 && Math.abs(dz) < 2) continue;
            const isRivet = (dy === 1 || dy === -1) && Math.abs(dz) === 1;
            const col = isRivet ? PAL.ironHighlight : dy === 2 ? PAL.ironSteel : PAL.ironForged;
            setMat(g, ax + dx, gy + dy, gz + dz, col, 'forged_metal');
          }
        }
      }
    }
  }

  // Warm icehouse work-lantern bracket mounted on left A-frame cross-tie (x = 17..21, y = 24..31, z = CZ)
  for (let x = 16; x <= 20; x++) {
    setMat(g, x, 31, CZ, PAL.ironSteel, 'forged_metal');
  }
  setMat(g, 20, 30, CZ, PAL.ironForged, 'forged_metal');
  for (let dx = -1; dx <= 1; dx++) {
    for (let dz = -1; dz <= 1; dz++) {
      setMat(g, 20 + dx, 29, CZ + dz, PAL.brassWarm, 'brass');
      setMat(g, 20 + dx, 25, CZ + dz, PAL.brassDark, 'brass');
    }
  }
  for (let ly = 26; ly <= 28; ly++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        const isCorner = Math.abs(dx) === 1 && Math.abs(dz) === 1;
        if (isCorner) {
          setMat(g, 20 + dx, ly, CZ + dz, PAL.brassDark, 'brass');
        } else if (dx === 0 && dz === 0) {
          setMat(g, 20, ly, CZ, ly === 27 ? PAL.lanternCore : PAL.lanternAmber, 'emissive_rune');
        }
      }
    }
  }

  // Heavy overhead cedar header crossbeam spanning both A-frames (x = 8..68, y = 71..76, z = CZ - 3 .. CZ + 3)
  for (let y = 71; y <= 76; y++) {
    for (let x = 8; x <= 68; x++) {
      for (let z = CZ - 3; z <= CZ + 3; z++) {
        const isIronClamp = (x >= 13 && x <= 17) || (x >= 59 && x <= 63) || (x >= CX - 3 && x <= CX + 3);
        if (isIronClamp && (y === 71 || y === 76 || Math.abs(z - CZ) === 3)) {
          const isBolt = y === 76 && (x === 15 || x === 61 || x === CX);
          setMat(g, x, y, z, isBolt ? PAL.brassBright : PAL.ironForged, isBolt ? 'brass' : 'forged_metal');
        } else {
          const col = y === 76 ? PAL.cedarWarm : y === 71 ? PAL.cedarVoid : (x + z) % 4 === 0 ? PAL.cedarDeep : PAL.cedarMid;
          setMat(g, x, y, z, col, 'timber');
        }
      }
    }
  }

  // Diagonal cedar knee-braces locking the overhead header beam into both A-frames (y = 56..72)
  drawBeam(g, [15, 56, CZ], [27, 72, CZ], 1, 2, woodColor, 'timber');
  drawBeam(g, [61, 56, CZ], [49, 72, CZ], 1, 2, woodColor, 'timber');
}

/**
 * Overhead forged-iron fixed sheave pulley block (x = CX, y = 60..71) with g.clear() housing gap,
 * plus right-side forged-iron toothed ratchet crank winch (x = 56..70, y = 26..38).
 */
function buildPulleyAndRatchetWinch(g) {
  // 1. Overhead forged-iron pulley hanger cheeks & grooved sheave wheel (x = CX, y = 60..71, z = CZ)
  for (let y = 62; y <= 71; y++) {
    for (let dx = -3; dx <= 3; dx++) {
      for (const zCheek of [CZ - 3, CZ + 3]) {
        if (y < 64 && Math.abs(dx) === 3) continue;
        const col = y === 71 || Math.abs(dx) === 3 ? PAL.ironSteel : PAL.ironForged;
        setMat(g, CX + dx, y, zCheek, col, 'forged_metal');
      }
    }
  }
  // Central forged-iron axle bolt with brass bearing end-caps & spoked circular sheave wheel (y = 64, R = 4.2)
  for (let dz = -4; dz <= 4; dz++) {
    setMat(g, CX, 64, CZ + dz, Math.abs(dz) === 4 ? PAL.brassBright : PAL.ironSteel, Math.abs(dz) === 4 ? 'brass' : 'forged_metal');
  }
  for (let dx = -4; dx <= 4; dx++) {
    for (let dy = -4; dy <= 4; dy++) {
      const d = Math.hypot(dx, dy);
      if (d > 4.3) continue;
      if (d < 2.2 && dx !== 0 && dy !== 0) {
        // Open wheel spoke windows via g.clear()
        clearAt(g, CX + dx, 64 + dy, CZ);
        clearAt(g, CX + dx, 64 + dy, CZ - 1);
        clearAt(g, CX + dx, 64 + dy, CZ + 1);
      } else {
        const isRim = d >= 3.3;
        const col = isRim ? PAL.ironHighlight : PAL.ironForged;
        setMat(g, CX + dx, 64 + dy, CZ - 2, col, 'forged_metal');
        setMat(g, CX + dx, 64 + dy, CZ + 2, col, 'forged_metal');
        if (!isRim) {
          setMat(g, CX + dx, 64 + dy, CZ, PAL.ironSteel, 'forged_metal');
        }
      }
    }
  }

  // 2. Right-side ratchet crank winch mounted on the right A-frame cross-tie (x = 56..70, y = 32, z = CZ)
  const wy = 33;
  // Horizontal iron winch axle spanning x = 55..67
  for (let x = 55; x <= 67; x++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dy) + Math.abs(dz) > 1) continue;
        setMat(g, x, wy + dy, CZ + dz, x === 67 ? PAL.brassWarm : PAL.ironSteel, x === 67 ? 'brass' : 'forged_metal');
      }
    }
  }

  // Rope-wound cylindrical winch drum barrel (x = 56..60, R = 3.2)
  for (let x = 56; x <= 60; x++) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dz = -3; dz <= 3; dz++) {
        const d = Math.hypot(dy, dz);
        if (d > 3.2) continue;
        const isFlange = x === 56 || x === 60;
        if (isFlange) {
          setMat(g, x, wy + dy, CZ + dz, d > 2.4 ? PAL.ironHighlight : PAL.ironForged, 'forged_metal');
        } else {
          // Coiled solid hemp rope layers around drum
          const col = (x + dy + dz) % 2 === 0 ? PAL.ropeTan : PAL.ropeMid;
          setMat(g, x, wy + dy, CZ + dz, col, 'fabric');
        }
      }
    }
  }

  // Toothed forged-iron ratchet gear wheel on outer right side (x = 64, R = 4.6) + pawl latch
  for (let dy = -5; dy <= 5; dy++) {
    for (let dz = -5; dz <= 5; dz++) {
      const d = Math.hypot(dy, dz);
      const ang = Math.atan2(dz, dy);
      const tooth = Math.sin(ang * 10) > 0.15 ? 0.85 : 0;
      if (d > 4.0 + tooth) continue;
      const col = d > 3.8 ? PAL.ironHighlight : d > 2.2 ? PAL.ironSteel : PAL.ironForged;
      setMat(g, 64, wy + dy, CZ + dz, col, 'forged_metal');
    }
  }
  // Ratchet locking pawl dog anchored above gear
  for (let s = 0; s <= 4; s++) {
    setMat(g, 64, wy + 5, CZ - 4 + s, s === 4 ? PAL.brassBright : PAL.ironDark, s === 4 ? 'brass' : 'forged_metal');
  }

  // L-shaped forged-iron hand crank arm (x = 67, rising up to y = wy + 8) + turned oak grip handle (x = 68..72)
  for (let dy = 0; dy <= 8; dy++) {
    setMat(g, 67, wy + dy, CZ, PAL.ironSteel, 'forged_metal');
    setMat(g, 67, wy + dy, CZ + 1, PAL.ironForged, 'forged_metal');
  }
  for (let x = 68; x <= 72; x++) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dy) + Math.abs(dz) > 1) continue;
        const isTip = x === 72;
        setMat(g, x, wy + 8 + dy, CZ + dz, isTip ? PAL.brassBright : dy > 0 ? PAL.plankLight : PAL.cedarWarm, isTip ? 'brass' : 'timber');
      }
    }
  }
}

/**
 * Solid twisted-hemp hoisting rope running from the right winch drum up over the overhead pulley
 * and straight down to the forged-iron scissor ice tongs clutching the suspended translucent ice block.
 */
function buildHoistRopeTongsAndIceBlock(g) {
  // 1. Diagonal haul rope from right winch drum (58, 36, CZ) up to overhead pulley (CX + 3, 66, CZ)
  const diagSteps = 56;
  for (let i = 0; i <= diagSteps; i++) {
    const t = i / diagSteps;
    const rx = 58 + (CX + 3 - 58) * t;
    const ry = 36 + (66 - 36) * t;
    const phase = Math.sin(t * Math.PI * 16);
    const col = phase > 0.35 ? PAL.ropePale : phase > -0.25 ? PAL.ropeTan : PAL.ropeDeep;
    setMat(g, rx, ry, CZ, col, 'fabric');
    setMat(g, rx, ry + 1, CZ, PAL.ropeMid, 'fabric');
  }
  // Rope wrapping smoothly over top arc of overhead pulley sheave
  for (let a = 0; a <= 12; a++) {
    const ang = (a / 12) * Math.PI;
    const rx = CX + Math.cos(ang) * 3.8;
    const ry = 64 + Math.sin(ang) * 3.8;
    setMat(g, rx, ry, CZ, a % 2 === 0 ? PAL.ropePale : PAL.ropeTan, 'fabric');
  }

  // 2. Vertical heavy twisted-hemp load rope dropping from pulley (CX, 64, CZ) down to shackle (CX, 44, CZ)
  for (let y = 44; y <= 64; y++) {
    for (let dx = -1; dx <= 1; dx++) {
      for (let dz = -1; dz <= 1; dz++) {
        if (Math.abs(dx) + Math.abs(dz) > 1) continue;
        const twist = Math.sin(y * 0.9 + dx * 1.3 + dz * 1.3);
        const col = twist > 0.4 ? PAL.ropePale : twist > -0.2 ? PAL.ropeTan : PAL.ropeDeep;
        setMat(g, CX + dx, y, CZ + dz, col, 'fabric');
      }
    }
  }

  // 3. Forged-iron hoisting shackle ring (y = 40..44, hollowed center via g.clear())
  for (let dx = -2; dx <= 2; dx++) {
    for (let dy = -2; dy <= 2; dy++) {
      const d = Math.hypot(dx, dy);
      if (d > 2.4) continue;
      if (d < 1.1) {
        clearAt(g, CX + dx, 42 + dy, CZ);
      } else {
        setMat(g, CX + dx, 42 + dy, CZ, dy > 0 ? PAL.ironHighlight : PAL.ironSteel, 'forged_metal');
      }
    }
  }

  // 4. Articulated crossed forged-iron scissor ice tongs (y = 20..40) clamping the ice block sides
  // Upper scissor links from shackle (CX, 40) out to elbow pivots (CX +/- 9, 36), then down to jaws (CX +/- 12, 23)
  for (const side of [-1, 1]) {
    // Upper link arm
    drawBeam(
      g,
      [CX, 40, CZ],
      [CX + side * 11, 35, CZ],
      1,
      1,
      (x, y, z, dx, dy) => (dy > 0 ? PAL.ironHighlight : PAL.ironForged),
      'forged_metal'
    );
    // Lower jaw arm curving down the side flank of the ice block
    drawBeam(
      g,
      [CX + side * 11, 35, CZ],
      [CX + side * 12, 23, CZ],
      1,
      1,
      (x, y, z, dx) => (dx * side > 0 ? PAL.ironSteel : PAL.ironForged),
      'metallic_forged'
    );
    // Sharp inward-biting forged-iron ice claw spikes gripping into the ice block at y = 23
    for (let k = 0; k <= 3; k++) {
      setMat(g, CX + side * (12 - k), 23, CZ, k >= 2 ? PAL.ironHighlight : PAL.ironSteel, 'metallic_forged');
      setMat(g, CX + side * (12 - k), 23, CZ - 1, PAL.ironForged, 'metallic_forged');
      setMat(g, CX + side * (12 - k), 23, CZ + 1, PAL.ironForged, 'metallic_forged');
    }
  }
  // Central scissor pivot bolt
  for (let dz = -2; dz <= 2; dz++) {
    setMat(g, CX, 38, CZ + dz, Math.abs(dz) === 2 ? PAL.ironHighlight : PAL.ironVoid, 'metallic_forged');
  }

  // 5. Suspended massive hand-sawn translucent glacier-blue ice block (x = 27..49, y = 11..34, z = 19..37)
  const ix0 = 27;
  const ix1 = 49;
  const iy0 = 11;
  const iy1 = 34;
  const iz0 = 19;
  const iz1 = 37;

  for (let y = iy0; y <= iy1; y++) {
    for (let x = ix0; x <= ix1; x++) {
      for (let z = iz0; z <= iz1; z++) {
        // Bevel outer edges & subtle hand-sawn glacial corner chips
        const dxEdge = Math.min(x - ix0, ix1 - x);
        const dyEdge = Math.min(y - iy0, iy1 - y);
        const dzEdge = Math.min(z - iz0, iz1 - z);
        if (dxEdge + dyEdge + dzEdge < 2) continue;

        const n = hash3(x, y, z);
        // Internal diagonal crystalline fracture plane
        const fracture = Math.abs((x - CX) * 0.7 + (y - 22) * 0.9 - (z - CZ) * 0.6);
        const isGlint = fracture < 0.75 && n > 0.86 && dxEdge > 1 && dzEdge > 1;

        if (isGlint) {
          setMat(g, x, y, z, n > 0.93 ? PAL.iceSparkle : PAL.iceGlint, 'emissive_rune');
        } else {
          // Layered translucent crystal depth: frosted white edges, luminous cyan mid, deep glacier-blue heart
          const onShell = dxEdge === 0 || dyEdge === 0 || dzEdge === 0;
          let col;
          if (onShell && (dyEdge === 0 || dxEdge + dzEdge <= 2)) {
            col = n > 0.45 ? PAL.iceFrost : PAL.iceCyan;
          } else if (onShell || fracture < 1.3) {
            col = n > 0.55 ? PAL.iceCyan : PAL.iceBlue;
          } else {
            col = n > 0.5 ? PAL.iceBlue : PAL.iceDeep;
          }
          setMat(g, x, y, z, col, 'ice_crystal');
        }
      }
    }
  }
}

/**
 * Dual-signature build entry point.
 */
export function build(idOrCtx = {}, maybeCtx) {
  const isStr = typeof idOrCtx === 'string';
  const resolvedId = isStr && idOrCtx.trim() ? idOrCtx : entryId;
  const ctx = (isStr ? maybeCtx : idOrCtx) || {};
  const g = new VoxelCraftGrid(DIM_X, DIM_Y, DIM_Z, { voxelSizeMeters: VS, materialKeys: ['timber'] });

  buildBaseSillsAndDuckboard(g);
  buildCedarAFrameGantry(g);
  buildPulleyAndRatchetWinch(g);
  buildHoistRopeTongsAndIceBlock(g);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === 'function' && ctx.inspectGrid(g, 'root');

  return finish(resolvedId, g, { ...ctx, inspectGrid: undefined }, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
  });
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: '冰窖滑轮吊架',
  nameEn: 'Icehouse Pulley Hoist',
  build,
  buildVisual,
  atomicSpec,
  furnishingMeta,
});
