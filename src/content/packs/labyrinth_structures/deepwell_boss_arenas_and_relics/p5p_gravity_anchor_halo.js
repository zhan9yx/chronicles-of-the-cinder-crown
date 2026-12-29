/**
 * @file src/content/packs/labyrinth_structures/deepwell_boss_arenas_and_relics/p5p_gravity_anchor_halo.js
 * Phase 5 Wave P5A17 - c8_dwb_mech_gravity_anchor_halo (重力锚定光环仪 / Gravity Anchor Halo).
 * Hard-surface micro-voxel Deepwell boss-arena dual-ring gravity stabilizer sculpted at
 * VS = 0.025m (1/40m): heavy cruciform basalt-and-bronze anchor-claw plinth grounded solidly
 * on y = 0 with a front gravity-lock control console, twin curved forged-iron cradle arms
 * supporting vertical double concentric hollowed metal halos (openwork cavities carved via
 * g.clear()), and a central gimbal-mounted violet-gold gravity singularity core using
 * forged_metal and emissive_rune channels. Zero fluid, cloth, or vegetation features.
 */

import {
  MASTER,
  finish,
  grid,
  paint,
  strand,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { buildCraftAssetHandle } from '../../../../core/VoxelCraftKernel.js';

export { MASTER };

export const entryId = 'c8_dwb_mech_gravity_anchor_halo';
export const id = entryId;

const VS = 1 / 40; // 0.025m per voxel
const DIM_X = 76;
const DIM_Y = 96;
const DIM_Z = 56;

const CX = 38;
const CY = 56; // 1.40m vertical center of the concentric halos
const CZ = 28;

const SIZE_M = Object.freeze([1.75, 2.35, 1.3]);

export const spec = Object.freeze({
  id: entryId,
  name: '重力锚定光环仪',
  nameEn: 'Gravity Anchor Halo',
  category: 'furnishing',
  subCategory: 'gravity_anchor_halo',
  voxelSizeMeters: VS,
  sizeM: SIZE_M,
});

export const kineticParts = Object.freeze([
  Object.freeze({
    node: 'gravity_anchor_inner_halo',
    mode: 'rotate',
    axis: Object.freeze([0, 0, 1]),
    speedRadPerSec: 0.65,
    pivot: Object.freeze([0, CY * VS, 0]),
  }),
]);

export const atomicSpec = Object.freeze({
  version: 1,
  ports: Object.freeze([
    Object.freeze({
      id: 'gravity_anchor_console',
      kind: 'control',
      socket: 'sock_gravity_anchor_front',
      at: Object.freeze([0, 0.52, 0.58]),
      rotation: Object.freeze([0, 0, 0, 1]),
    }),
  ]),
});

export const furnishingMeta = Object.freeze({
  category: 'labyrinth_mechanism',
  subcategory: 'gravity_anchor_halo',
  functionalSlotType: 'deepwell_boss_mechanism',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([
    Object.freeze({
      id: 'sock_gravity_anchor_front',
      kind: 'control',
      role: 'stabilize_gravity_halo',
      actionId: 'toggle_gravity_anchor',
      approachLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.05 }),
        yawRad: Math.PI,
      }),
      contactLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0.52, z: 0.58 }),
        yawRad: Math.PI,
      }),
      exitLocal: Object.freeze({
        position: Object.freeze({ x: 0, y: 0, z: 1.12 }),
        yawRad: Math.PI,
      }),
    }),
  ]),
});

const MAT_SOLID = 'stone';
const MAT_FORGED = 'forged_metal';
const MAT_BRONZE = 'brass';
const MAT_EMISSIVE = 'emissive_rune';

const PAL = Object.freeze({
  // Obsidian & Deepwell basalt stone
  basaltDeep: 0x181a22,
  basaltMid: 0x2a2e3b,
  basaltLight: 0x414759,
  slateTrim: 0x596175,

  // Forged blackened iron & steel cradle arms
  ironDeep: 0x1e222b,
  ironMid: 0x363d4a,
  ironBright: 0x5c6678,
  steelRivet: 0x8d99ad,

  // Forged dark bronze & gilt-gold halo trim
  bronzeDeep: 0x3d2a16,
  bronzeMid: 0x6e4d26,
  bronzeWarm: 0x9c6e34,
  goldMid: 0xc9963e,
  goldBright: 0xebb954,
  goldSpec: 0xffe08a,

  // Violet-gold gravity rune luminescence (emissive_rune)
  gravDeep: 0x4c1d95,
  gravViolet: 0x7c3aed,
  gravBright: 0xa855f7,
  gravLilac: 0xd8b4fe,
  gravGold: 0xf59e0b,
  gravCore: 0xfef3c7,
});

function setV(g, x, y, z, colorHex, mat = MAT_SOLID) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.set(ix, iy, iz, colorHex, mat);
}

function clearV(g, x, y, z) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.dimX || iy < 0 || iy >= g.dimY || iz < 0 || iz >= g.dimZ) return;
  g.clear(ix, iy, iz);
}

function buildCruciformBaseAndClaws(g, isLod1, stonePaint, bronzePaint, ironPaint) {
  // 1. Stepped cruciform black-stone plinth grounded firmly on y = 0..12
  for (let y = 0; y <= 12; y += 1) {
    const coreR = y <= 3 ? 17.5 : y <= 7 ? 15.8 : y <= 10 ? 14.0 : 12.2;
    const armLenX = y <= 3 ? 31 : y <= 7 ? 28 : 24;
    const armHalfZ = y <= 3 ? 8 : y <= 7 ? 7 : 6;
    const armLenZ = y <= 3 ? 23 : y <= 7 ? 20 : 17;
    const armHalfX = y <= 3 ? 8 : y <= 7 ? 7 : 6;

    for (let dz = -armLenZ; dz <= armLenZ; dz += 1) {
      for (let dx = -armLenX; dx <= armLenX; dx += 1) {
        const adx = Math.abs(dx);
        const adz = Math.abs(dz);
        const octD = Math.max(adx, adz, (adx + adz) * 0.7071);
        const inCore = octD <= coreR;
        const inArmX = adx <= armLenX && adz <= armHalfZ && (adx + adz <= armLenX + armHalfZ - 3);
        const inArmZ = adz <= armLenZ && adx <= armHalfX && (adx + adz <= armLenZ + armHalfX - 3);
        if (!inCore && !inArmX && !inArmZ) continue;

        const px = CX + dx;
        const pz = CZ + dz;
        const r = Math.hypot(dx, dz);

        if (y === 12) {
          // Top gravity-well plinth deck with concentric violet-gold stabilizer rune rings
          const onOuterRune = Math.abs(r - 10.2) < 0.8;
          const onInnerRune = Math.abs(r - 5.4) < 0.75;
          const onAxisChannel = (adx <= 0.6 || adz <= 0.6) && r >= 5.5 && r <= 10.5;
          if (onOuterRune || onInnerRune) {
            const isGoldNode = (adx <= 1 || adz <= 1);
            setV(g, px, y, pz, isGoldNode ? PAL.gravGold : PAL.gravBright, MAT_EMISSIVE);
          } else if (onAxisChannel) {
            setV(g, px, y, pz, PAL.gravViolet, MAT_EMISSIVE);
          } else if (r < 4.4) {
            setV(g, px, y, pz, PAL.basaltDeep, MAT_SOLID);
          } else if (octD > coreR - 1.2) {
            setV(g, px, y, pz, bronzePaint(px, y, pz), MAT_FORGED);
          } else {
            setV(g, px, y, pz, stonePaint(px, y, pz), MAT_SOLID);
          }
        } else if (y === 4 || y === 8) {
          // Forged bronze-iron trim bands along the step transitions
          const isRim = octD > coreR - 1.3 || (inArmX && (adx >= armLenX - 1 || adz >= armHalfZ - 1)) || (inArmZ && (adz >= armLenZ - 1 || adx >= armHalfX - 1));
          setV(g, px, y, pz, isRim ? bronzePaint(px, y, pz) : stonePaint(px, y, pz), isRim ? MAT_FORGED : MAT_SOLID);
        } else {
          setV(g, px, y, pz, stonePaint(px, y, pz), MAT_SOLID);
        }
      }
    }
  }

  // Hollow a recessed circular gravity dish inside the top deck (y = 11..12, r < 3.5)
  for (let dz = -4; dz <= 4; dz += 1) {
    for (let dx = -4; dx <= 4; dx += 1) {
      const r = Math.hypot(dx, dz);
      if (r <= 3.3) {
        clearV(g, CX + dx, 12, CZ + dz);
        setV(g, CX + dx, 11, CZ + dz, r <= 1.6 ? PAL.gravCore : PAL.gravDeep, MAT_EMISSIVE);
      }
    }
  }

  // 2. Four massive forged-bronze anchor claws gripping the ground at y = 0 along +/-X and +/-Z
  const clawDirs = [
    [1, 0, 31],
    [-1, 0, 31],
    [0, 1, 23],
    [0, -1, 23],
  ];
  for (const [ux, uz, reach] of clawDirs) {
    const pxDir = -uz;
    const pzDir = ux;
    // Twin forged-bronze talon prongs per cardinal anchor claw
    for (const spread of [-3.5, 3.5]) {
      const p0 = [CX + ux * (reach - 8) + pxDir * spread * 0.7, 9, CZ + uz * (reach - 8) + pzDir * spread * 0.7];
      const p1 = [CX + ux * (reach - 2) + pxDir * spread, 7, CZ + uz * (reach - 2) + pzDir * spread];
      const p2 = [CX + ux * (reach + 2) + pxDir * spread * 1.05, 3, CZ + uz * (reach + 2) + pzDir * spread * 1.05];
      const p3 = [CX + ux * (reach + 3) + pxDir * spread * 0.9, 0, CZ + uz * (reach + 3) + pzDir * spread * 0.9];
      strand(g, [p0, p1, p2, p3], bronzePaint, 1.55, MAT_FORGED);

      // Grounded anchor pad and gilt-bronze knuckle rivet
      setV(g, p3[0], 0, p3[2], PAL.bronzeDeep, MAT_FORGED);
      setV(g, p3[0] + ux, 0, p3[2] + uz, PAL.ironDeep, MAT_FORGED);
      if (!isLod1) {
        setV(g, p1[0], p1[1] + 2, p1[2], PAL.goldBright, MAT_FORGED);
      }
    }
    // Central heavy forged-iron anchor clamp plate over the stone arm
    for (let t = -7; t <= -1; t += 1) {
      for (let w = -3; w <= 3; w += 1) {
        const bx = CX + ux * (reach + t) + pxDir * w;
        const bz = CZ + uz * (reach + t) + pzDir * w;
        setV(g, bx, 9, bz, ironPaint(bx, 9, bz), MAT_FORGED);
        if (t === -4 && Math.abs(w) <= 1) {
          setV(g, bx, 10, bz, PAL.gravGold, MAT_EMISSIVE);
        }
      }
    }
  }

  // 3. Front gravity-lock calibration console (+Z face, matching sock_gravity_anchor_front)
  for (let y = 0; y <= 21; y += 1) {
    const hw = y <= 4 ? 5 : 4;
    const z0 = CZ + 18;
    const z1 = y <= 15 ? CZ + 24 : CZ + 23;
    for (let z = z0; z <= z1; z += 1) {
      for (let x = CX - hw; x <= CX + hw; x += 1) {
        const isEdge = x === CX - hw || x === CX + hw || z === z1;
        setV(g, x, y, z, isEdge ? ironPaint(x, y, z) : stonePaint(x, y, z), isEdge ? MAT_FORGED : MAT_SOLID);
      }
    }
  }
  // Slanted rune dial panel on the console front face
  for (let dx = -2; dx <= 2; dx += 1) {
    setV(g, CX + dx, 20, CZ + 24, Math.abs(dx) === 0 ? PAL.gravCore : PAL.gravBright, MAT_EMISSIVE);
    setV(g, CX + dx, 18, CZ + 24, Math.abs(dx) === 1 ? PAL.gravGold : PAL.gravViolet, MAT_EMISSIVE);
  }
  if (!isLod1) {
    // Brass calibration levers flanking the dial
    for (const s of [-3, 3]) {
      setV(g, CX + s, 21, CZ + 22, PAL.goldMid, MAT_FORGED);
      setV(g, CX + s, 22, CZ + 22, PAL.goldSpec, MAT_FORGED);
    }
  }
}

function buildCurvedIronCradles(g, isLod1, ironPaint, bronzePaint) {
  // Twin sweeping curved forged-iron brackets rising from the +/-X cross-arms to grip the outer halo
  for (const side of [-1, 1]) {
    const arcPoints = [];
    const steps = 28;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      // Smoothly curves from (CX + side*22, y=10) out to (CX + side*34, y=38) and into trunnion (CX + side*29, y=56)
      const y = 10 + t * 47;
      const xOff = 21.5 + Math.sin(t * Math.PI * 0.88) * 12.2 + t * 4.5;
      arcPoints.push([CX + side * xOff, y, CZ]);
    }

    // Thick forged-iron main curved spine
    for (let i = 0; i < arcPoints.length; i += 1) {
      const [ax, ay, az] = arcPoints[i];
      const radXY = i < 5 ? 2.8 : i > 23 ? 2.5 : 2.15;
      const radZ = i < 5 ? 3.4 : 2.6;
      const x0 = Math.floor(ax - radXY);
      const x1 = Math.ceil(ax + radXY);
      const y0 = Math.floor(ay - radXY);
      const y1 = Math.ceil(ay + radXY);
      const z0 = Math.floor(az - radZ);
      const z1 = Math.ceil(az + radZ);
      for (let z = z0; z <= z1; z += 1) {
        for (let y = y0; y <= y1; y += 1) {
          for (let x = x0; x <= x1; x += 1) {
            const d2 = ((x - ax) / radXY) ** 2 + ((y - ay) / radXY) ** 2 + ((z - az) / radZ) ** 2;
            if (d2 > 1.0) continue;
            const onSpineRib = Math.abs(z - CZ) <= 1 && d2 > 0.62;
            setV(g, x, y, z, onSpineRib ? bronzePaint(x, y, z) : ironPaint(x, y, z), MAT_FORGED);
          }
        }
      }
      // Subtle forged-iron rivets and violet rune conduits along the cradle flank (LOD0 detail)
      if (!isLod1 && i % 4 === 2 && i > 3 && i < 25) {
        setV(g, ax, ay, CZ + 3, PAL.steelRivet, MAT_FORGED);
        setV(g, ax, ay, CZ - 3, PAL.steelRivet, MAT_FORGED);
      }
    }

    // Lower diagonal buttress brace locking the curved cradle to the inner plinth
    strand(
      g,
      [
        [CX + side * 14, 11, CZ],
        [CX + side * 24, 21, CZ],
        [CX + side * 31, 31, CZ],
      ],
      ironPaint,
      1.6,
      MAT_FORGED,
    );

    // Heavy horizontal bronze-and-iron trunnion bearing housing at y = CY (56) clamping the outer halo
    for (let dz = -4; dz <= 4; dz += 1) {
      for (let dy = -4; dy <= 4; dy += 1) {
        if (Math.hypot(dy, dz) > 4.2) continue;
        for (let dx = -3; dx <= 3; dx += 1) {
          const px = CX + side * (29 + dx);
          const py = CY + dy;
          const pz = CZ + dz;
          const isCap = Math.abs(dx) === 3 || Math.hypot(dy, dz) > 3.2;
          setV(g, px, py, pz, isCap ? bronzePaint(px, py, pz) : ironPaint(px, py, pz), MAT_FORGED);
        }
      }
    }
    // Glowing gold-violet bearing seal in the trunnion hub
    setV(g, CX + side * 32, CY, CZ, PAL.gravGold, MAT_EMISSIVE);
    setV(g, CX + side * 32, CY + 1, CZ, PAL.gravViolet, MAT_EMISSIVE);
    setV(g, CX + side * 32, CY - 1, CZ, PAL.gravViolet, MAT_EMISSIVE);
  }
}

function buildConcentricHalosAndCore(g, innerHaloGrid, isLod1, ironPaint, bronzePaint) {
  // 1. OUTER VERTICAL CONCENTRIC HALO RING (centered at CX, CY, CZ; R = 22.5..28.2, depth dz = -4..+4)
  const rOutMax = 28.2;
  const rOutMin = 22.4;
  for (let dy = -30; dy <= 30; dy += 1) {
    for (let dx = -30; dx <= 30; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r < rOutMin || r > rOutMax) continue;
      const ang = Math.atan2(dy, dx);
      const px = CX + dx;
      const py = CY + dy;

      // Chamfered octagonal-like thickness profile along Z
      const edgeProx = Math.min(r - rOutMin, rOutMax - r);
      const maxDz = edgeProx < 1.1 ? 2 : 3;

      for (let dz = -maxDz; dz <= maxDz; dz += 1) {
        const pz = CZ + dz;
        const isRimTrim = r > rOutMax - 1.15 || r < rOutMin + 1.15;
        const isFaceRuneBand = Math.abs(dz) === maxDz && Math.abs(r - 25.3) < 0.85;

        if (isFaceRuneBand) {
          const seg = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 24);
          const col = seg % 3 === 0 ? PAL.gravGold : seg % 2 === 0 ? PAL.gravBright : PAL.gravViolet;
          setV(g, px, py, pz, col, MAT_EMISSIVE);
        } else if (isRimTrim) {
          const isGilt = Math.abs(dz) <= 1;
          setV(g, px, py, pz, isGilt ? PAL.goldMid : bronzePaint(px, py, pz), MAT_BRONZE);
        } else {
          setV(g, px, py, pz, ironPaint(px, py, pz), MAT_FORGED);
        }
      }
    }
  }

  // Carve 8 genuine openwork hollow slots through the outer halo ring using g.clear()
  // (placed at 22.5, 67.5, 112.5, ... degrees so they sit cleanly between cardinal/diagonal bosses)
  for (let k = 0; k < 8; k += 1) {
    const slotAng = ((k + 0.5) * Math.PI) / 4;
    for (let step = -3; step <= 3; step += 1) {
      const a = slotAng + step * 0.042;
      for (let rr = 24.4; rr <= 26.2; rr += 0.6) {
        const sx = CX + Math.cos(a) * rr;
        const sy = CY + Math.sin(a) * rr;
        for (let dz = -4; dz <= 4; dz += 1) {
          clearV(g, sx, sy, CZ + dz);
        }
      }
    }
  }

  // 8 raised bronze-and-gold compass bosses around the outer halo perimeter
  for (let k = 0; k < 8; k += 1) {
    const a = (k * Math.PI) / 4;
    const bx = CX + Math.cos(a) * 28.4;
    const by = CY + Math.sin(a) * 28.4;
    for (let dz = -2; dz <= 2; dz += 1) {
      for (let dy = -1; dy <= 1; dy += 1) {
        for (let dx = -1; dx <= 1; dx += 1) {
          setV(g, bx + dx, by + dy, CZ + dz, (dx === 0 && dy === 0) ? PAL.goldBright : bronzePaint(bx + dx, by + dy, CZ + dz), MAT_BRONZE);
        }
      }
    }
    if (!isLod1 && k % 2 === 1) {
      setV(g, bx, by, CZ + 3, PAL.gravGold, MAT_EMISSIVE);
      setV(g, bx, by, CZ - 3, PAL.gravGold, MAT_EMISSIVE);
    }
  }

  // Explicitly clear the interior cavity of the outer halo in root g so the kinetic inner halo is NOT duplicated
  for (let dy = -23; dy <= 23; dy += 1) {
    for (let dx = -23; dx <= 23; dx += 1) {
      if (Math.hypot(dx, dy) < 22.1) {
        for (let dz = -4; dz <= 4; dz += 1) {
          clearV(g, CX + dx, CY + dy, CZ + dz);
        }
      }
    }
  }

  // 2. INNER VERTICAL CONCENTRIC HALO RING built inside dedicated kinetic innerHaloGrid (R = 13.8..18.4, depth dz = -3..+3)
  const rInMax = 18.4;
  const rInMin = 13.8;
  for (let dy = -20; dy <= 20; dy += 1) {
    for (let dx = -20; dx <= 20; dx += 1) {
      const r = Math.hypot(dx, dy);
      if (r < rInMin || r > rInMax) continue;
      const ang = Math.atan2(dy, dx);
      const px = CX + dx;
      const py = CY + dy;
      const maxDz = (r < rInMin + 1.0 || r > rInMax - 1.0) ? 1 : 2;

      for (let dz = -maxDz; dz <= maxDz; dz += 1) {
        const pz = CZ + dz;
        const isInnerGlowRim = r <= rInMin + 1.15 && Math.abs(dz) <= 1;
        const isOuterGoldRim = r >= rInMax - 1.1;
        const isRuneTick = Math.abs(dz) === maxDz && Math.abs(r - 16.1) < 0.7 && Math.abs(Math.sin(ang * 8)) > 0.55;

        if (isInnerGlowRim) {
          setV(innerHaloGrid, px, py, pz, Math.abs(dz) === 0 ? PAL.gravLilac : PAL.gravBright, MAT_EMISSIVE);
        } else if (isRuneTick) {
          setV(innerHaloGrid, px, py, pz, PAL.gravGold, MAT_EMISSIVE);
        } else if (isOuterGoldRim) {
          setV(innerHaloGrid, px, py, pz, PAL.goldMid, MAT_BRONZE);
        } else {
          setV(innerHaloGrid, px, py, pz, bronzePaint(px, py, pz), MAT_BRONZE);
        }
      }
    }
  }

  // 4 diagonal forged-gold gimbal struts bridging Outer Halo <-> Inner Halo on root g (visual mounts)
  for (let k = 0; k < 4; k += 1) {
    const a = ((k + 0.5) * Math.PI) / 2;
    const cosA = Math.cos(a);
    const sinA = Math.sin(a);
    strand(
      g,
      [
        [CX + cosA * 18.6, CY + sinA * 18.6, CZ],
        [CX + cosA * 23.0, CY + sinA * 23.0, CZ],
      ],
      bronzePaint,
      1.25,
      MAT_BRONZE,
    );
    // Luminous violet-gold energy coupling collar on each diagonal gimbal bridge
    setV(g, CX + cosA * 20.6, CY + sinA * 20.6, CZ + 1, PAL.gravGold, MAT_EMISSIVE);
    setV(g, CX + cosA * 20.6, CY + sinA * 20.6, CZ - 1, PAL.gravGold, MAT_EMISSIVE);
  }

  // 3. CENTRAL VIOLET-GOLD GRAVITY SINGULARITY CORE (r = 7.0) + 4 CARDINAL GIMBAL SPOKES inside innerHaloGrid
  // Explicitly clear the inner halo cavity (r < 13.4) before sculpting the spokes & core
  for (let dy = -14; dy <= 14; dy += 1) {
    for (let dx = -14; dx <= 14; dx += 1) {
      if (Math.hypot(dx, dy) < 13.4) {
        for (let dz = -4; dz <= 4; dz += 1) {
          clearV(innerHaloGrid, CX + dx, CY + dy, CZ + dz);
        }
      }
    }
  }

  // 4 slender cardinal gimbal spokes linking Inner Halo (r=14.2) to the core containment rings (r=6.5)
  const cardinalDirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
  ];
  for (const [ux, uy] of cardinalDirs) {
    strand(
      innerHaloGrid,
      [
        [CX + ux * 14.2, CY + uy * 14.2, CZ],
        [CX + ux * 6.5, CY + uy * 6.5, CZ],
      ],
      PAL.goldMid,
      0.85,
      MAT_BRONZE,
    );
    if (!isLod1) {
      setV(innerHaloGrid, CX + ux * 10.5, CY + uy * 10.5, CZ + 1, PAL.gravLilac, MAT_EMISSIVE);
      setV(innerHaloGrid, CX + ux * 10.5, CY + uy * 10.5, CZ - 1, PAL.gravLilac, MAT_EMISSIVE);
    }
  }

  // Faceted octahedral/spherical violet-gold gravity singularity core with gold equatorial & meridian cages
  for (let dz = -7; dz <= 7; dz += 1) {
    for (let dy = -7; dy <= 7; dy += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const dSph = Math.hypot(dx, dy, dz);
        const dOct = (Math.abs(dx) + Math.abs(dy) + Math.abs(dz)) * 0.68;
        const d = dSph * 0.65 + dOct * 0.35;
        if (d > 6.8) continue;

        const px = CX + dx;
        const py = CY + dy;
        const pz = CZ + dz;
        const onGoldCage =
          d > 5.4 &&
          (Math.abs(dx) <= 1 || Math.abs(dy) <= 1 || Math.abs(dz) <= 1) &&
          (Math.abs(dx) + Math.abs(dy) + Math.abs(dz) > 6);

        if (onGoldCage) {
          setV(innerHaloGrid, px, py, pz, d > 6.1 ? PAL.goldSpec : PAL.goldMid, MAT_BRONZE);
        } else if (d < 2.6) {
          setV(innerHaloGrid, px, py, pz, PAL.gravCore, MAT_EMISSIVE);
        } else if (d < 4.3) {
          setV(innerHaloGrid, px, py, pz, ((dx + dy + dz) & 1) === 0 ? PAL.gravGold : PAL.gravLilac, MAT_EMISSIVE);
        } else {
          setV(innerHaloGrid, px, py, pz, ((dx * 3 + dy * 5 + dz) & 2) === 0 ? PAL.gravBright : PAL.gravViolet, MAT_EMISSIVE);
        }
      }
    }
  }

  // 4. Lower plumb anchor spire dropping from the bottom of the outer halo toward the base dish (y = 12..28)
  strand(
    g,
    [
      [CX, 12, CZ],
      [CX, 28, CZ],
    ],
    ironPaint,
    1.5,
    MAT_FORGED,
  );
  for (let y = 14; y <= 26; y += 3) {
    setV(g, CX, y, CZ + 2, PAL.gravBright, MAT_EMISSIVE);
    setV(g, CX, y, CZ - 2, PAL.gravBright, MAT_EMISSIVE);
  }

  // 5. Crown finial spire atop the outer halo (y = 84..93)
  strand(
    g,
    [
      [CX, 84, CZ],
      [CX, 93, CZ],
    ],
    bronzePaint,
    1.25,
    MAT_FORGED,
  );
  setV(g, CX, 91, CZ, PAL.gravGold, MAT_EMISSIVE);
  setV(g, CX, 92, CZ, PAL.gravLilac, MAT_EMISSIVE);
  setV(g, CX, 93, CZ, PAL.gravCore, MAT_EMISSIVE);
  if (!isLod1) {
    // Small twin gilt finial wings flanking the spire
    for (const s of [-1, 1]) {
      strand(
        g,
        [
          [CX + s * 2, 85, CZ],
          [CX + s * 5, 89, CZ],
        ],
        PAL.goldBright,
        0,
        MAT_FORGED,
      );
    }
  }
}


function getOccupiedOffsets(g) {
  const vs = g.voxelSizeMeters;
  let minX = g.dimX, minY = g.dimY, minZ = g.dimZ;
  let maxX = -1, maxY = -1, maxZ = -1;
  const cells = g.cells;
  for (let y = 0; y < g.dimY; y += 1) {
    for (let z = 0; z < g.dimZ; z += 1) {
      const base = y * g._strideY + z * g._strideZ;
      for (let x = 0; x < g.dimX; x += 1) {
        if (cells[base + x] === 0) continue;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        if (z < minZ) minZ = z;
        if (z > maxZ) maxZ = z;
      }
    }
  }
  if (maxX < minX) return { offX: 0, offY: 0, offZ: 0 };
  return {
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function attachKineticChild(handle, nodeName, rootGrid, childGrid, pivotVox, lodLevel) {
  const rootOff = getOccupiedOffsets(rootGrid);
  const childOff = getOccupiedOffsets(childGrid);
  const vs = rootGrid.voxelSizeMeters;
  const px = pivotVox[0] * vs + rootOff.offX;
  const py = pivotVox[1] * vs + rootOff.offY;
  const pz = pivotVox[2] * vs + rootOff.offZ;
  const shiftX = (rootOff.offX - childOff.offX) - px;
  const shiftY = (rootOff.offY - childOff.offY) - py;
  const shiftZ = (rootOff.offZ - childOff.offZ) - pz;

  const childHandle = buildCraftAssetHandle(`${entryId}__${nodeName}`, childGrid, {
    lodLevel,
    aoStrength: 1.0,
    heightGroundShade: 0.08,
    pivotOrigin: 'feet_bottom_center',
  });
  const rawBufs = childHandle?.object3D?.buffers || childHandle?.buffers || [];
  const buffers = rawBufs.map((b) => {
    const oldPos = b.positions;
    const shiftedPos = new Float32Array(oldPos.length);
    for (let i = 0; i < oldPos.length; i += 3) {
      shiftedPos[i] = oldPos[i] + shiftX;
      shiftedPos[i + 1] = oldPos[i + 1] + shiftY;
      shiftedPos[i + 2] = oldPos[i + 2] + shiftZ;
    }
    return {
      ...b,
      positions: shiftedPos,
      name: b.materialKey || b.name || 'brass',
    };
  });

  const node = {
    isObject3D: true,
    type: 'Group',
    name: nodeName,
    isBone: true,
    position: { x: px, y: py, z: pz },
    pivot: [px, py, pz],
    rotation: { x: 0, y: 0, z: 0 },
    quaternion: { x: 0, y: 0, z: 0, w: 1 },
    scale: { x: 1, y: 1, z: 1 },
    buffers,
    children: [],
  };
  if (!Array.isArray(handle.object3D.children)) handle.object3D.children = [];
  handle.object3D.children.push(node);
  return handle;
}

export function build(idOrCtx = {}, maybeCtx) {
  const resolvedId = typeof idOrCtx === 'string' && idOrCtx.length > 0 ? idOrCtx : entryId;
  const ctx = typeof idOrCtx === 'object' && idOrCtx !== null ? idOrCtx : maybeCtx || {};
  const isLod1 = (ctx?.lodLevel ?? 0) >= 1;

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  g.materialKeys = ['stone'];
  g._matIndexByKey = new Map([['stone', 1]]);

  const innerHaloGrid = grid(DIM_X, DIM_Y, DIM_Z, VS);
  innerHaloGrid.materialKeys = ['brass'];
  innerHaloGrid._matIndexByKey = new Map([['brass', 1]]);

  const stonePaint = paint('ashlar', PAL.basaltMid);
  const ironPaint = paint('metal', PAL.ironMid);
  const bronzePaint = paint('metal', PAL.bronzeWarm);

  buildCruciformBaseAndClaws(g, isLod1, stonePaint, bronzePaint, ironPaint);
  buildCurvedIronCradles(g, isLod1, ironPaint, bronzePaint);
  buildConcentricHalosAndCore(g, innerHaloGrid, isLod1, ironPaint, bronzePaint);

  g.pruneFloatingVoxels({ policy: 'ground' });
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(g, 'root');
  typeof ctx.inspectGrid === "function" && ctx.inspectGrid(innerHaloGrid, 'gravity_anchor_inner_halo');

  const handle = finish(resolvedId, g, ctx, {
    spec,
    atomicSpec,
    furnishingMeta,
    kineticParts,
    groundOffsetY: 0,
  });
  return attachKineticChild(handle, 'gravity_anchor_inner_halo', g, innerHaloGrid, [CX + 0.5, CY + 0.5, CZ + 0.5], ctx?.lodLevel ?? 0);
}

export const buildVisual = build;

export default Object.freeze({
  id,
  entryId,
  name: spec.name,
  nameEn: spec.nameEn,
  spec,
  atomicSpec,
  furnishingMeta,
  kineticParts,
  build,
  buildVisual,
});
