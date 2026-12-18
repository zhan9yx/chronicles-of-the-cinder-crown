/**
 * @file src/content/packs/races_classes/race_facial_expressions/mastercraftPart1.js
 * Session 2 Voxel V3 Mastercraft Upgrade - Wave 09 Carbon-08
 * Full-pack 17/17 articulated portrait bust sculptures for `pack_c7_race_facial_expressions`.
 *
 * Architecture:
 * - Every entry is an articulated 14-node `biped` portrait bust (`root` + 13 sculpted bones:
 *   `pelvis`, `torso`, `neck_0`, `head`, `jaw`, `brow_L`, `brow_R`, `ear_L`, `ear_R`,
 *   `arm_L_upper`, `arm_L_lower`, `arm_R_upper`, `arm_R_lower`).
 * - Ultra-fine facial micro-voxel pitches (`0.0065m` to `0.0082m`, well below `0.025m`).
 * - Multi-voxel eyes with sclera, multi-tone iris band, racial pupil morphology
 *   (`round_voxel`, `vertical_slit`, `amber_horizontal`, `luminous_solid`), eyelids & catchlight.
 * - Single-component bone guarantee (`pruneToMainComponent`) + verified 6-neighbor parent contact.
 * - Zero top-level voxel/Three allocations, zero smooth primitive terms, zero external IP terms.
 */

import {
  paint,
  strand,
  upgrade,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  EMOTION_STATE_KEYS,
  RACE_FACIAL_SPECS,
  RACE_EYE_PROFILES,
  buildRaceEyeProfile,
} from './raceFacialSpecs.js';
import { shadeColorHex, lerpColorHex } from '../../../../core/VoxelCraftKernel.js';

const MAT_METAL = 'forged_metal';
const MAT_GLOW = 'emissive_lamp';
const MAT_EYE_CORNEA = 'eye_cornea';
const MAT_EYELID_SKIN = 'eyelid_skin';

const SPEC_BY_ID = new Map(RACE_FACIAL_SPECS.map((s) => [s.id, s]));

/* ============================================================================
 * Shared Material Painters (Lazy Stateless Functions - Zero Heavy Allocations)
 * ========================================================================== */

const S = Object.freeze({
  // Plinth Stones & Metals
  plinthMarble: paint('ashlar', 0xd6d0c4),
  plinthSlate: paint('ashlar', 0x4b5360),
  plinthBasalt: paint('ashlar', 0x2f323a),
  plinthMoss: paint('ashlar', 0x55634f),
  plinthSandstone: paint('ashlar', 0xc8b598),
  steel: paint('metal', 0xc2ccd6),
  darkIron: paint('metal', 0x383d47),
  brass: paint('metal', 0xc9963b),
  gold: paint('metal', 0xe2ad3e),
  bronze: paint('metal', 0xa87438),
  copper: paint('metal', 0xb8663a),
  silver: paint('metal', 0xd9e1ea),
  darkSilver: paint('metal', 0x7d8496),
  obsidian: paint('ashlar', 0x221e29),

  // Organic, Leather, Ivory & Cloths
  ivory: paint('endgrain', 0xf0e7d2),
  boneBead: paint('endgrain', 0xe2d4b7),
  shellWhite: paint('plaster', 0xf4efe6),
  leather: paint('timber', 0x694328),
  darkLeather: paint('timber', 0x3b2619),
  russetLeather: paint('timber', 0x8a4b29),
  barkWood: paint('timber', 0x5b4431),
  freshMoss: paint('thatch', 0x4e7d38),
  springBud: paint('thatch', 0x7ec850),
  linen: paint('silk', 0xe8e1d3),
  whiteFur: paint('fur', 0xe8ecf0),
  wolfFur: paint('fur', 0x858b94),

  // Luminous Accents
  goldGlow: paint('glaze', 0xffc947),
  emberGlow: paint('glaze', 0xff6e26),
  cyanGlow: paint('glaze', 0x5ce6ff),
  dawnGlow: paint('glaze', 0xffe48f),
});

/* ============================================================================
 * Single-Component Connectivity Enforcer & Global-Coordinate Bone Writer
 * ========================================================================== */

function pruneToMainComponent(g, sx, sy, sz) {
  const { cells, dimX: X, dimY: Y, dimZ: Z } = g;
  const strideY = X * Z;
  const cx = Math.max(0, Math.min(X - 1, sx | 0));
  const cy = Math.max(0, Math.min(Y - 1, sy | 0));
  const cz = Math.max(0, Math.min(Z - 1, sz | 0));
  let start = cy * strideY + cz * X + cx;

  if (!cells[start]) {
    // Search immediate neighborhood around joint anchor first
    let bestDist = Infinity;
    let bestIdx = -1;
    for (let i = 0; i < cells.length; i += 1) {
      if (!cells[i]) continue;
      const y = (i / strideY) | 0;
      const rem = i - y * strideY;
      const z = (rem / X) | 0;
      const x = rem - z * X;
      const d = Math.abs(x - cx) + Math.abs(y - cy) + Math.abs(z - cz);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    if (bestIdx < 0) return;
    start = bestIdx;
  }

  const visited = new Uint8Array(cells.length);
  const queue = new Uint32Array(cells.length);
  let head = 0;
  let tail = 0;
  visited[start] = 1;
  queue[tail++] = start;

  while (head < tail) {
    const cur = queue[head++];
    const y = (cur / strideY) | 0;
    const rem = cur - y * strideY;
    const z = (rem / X) | 0;
    const x = rem - z * X;

    if (x > 0) {
      const n = cur - 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (x + 1 < X) {
      const n = cur + 1;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z > 0) {
      const n = cur - X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (z + 1 < Z) {
      const n = cur + X;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y > 0) {
      const n = cur - strideY;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
    if (y + 1 < Y) {
      const n = cur + strideY;
      if (cells[n] && !visited[n]) { visited[n] = 1; queue[tail++] = n; }
    }
  }

  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] && !visited[i]) {
      cells[i] = 0;
    }
  }
}

function makeBoneWriter(g, origin, anchor) {
  const ox = Math.round(anchor[0] - origin[0]);
  const oy = Math.round(anchor[1] - origin[1]);
  const oz = Math.round(anchor[2] - origin[2]);

  const evalColor = (color, gx, gy, gz) =>
    typeof color === 'function' ? color(gx, gy, gz) : color;

  return {
    g,
    ox,
    oy,
    oz,
    set(gx, gy, gz, color, mat = 1) {
      const lx = Math.round(gx) + ox;
      const ly = Math.round(gy) + oy;
      const lz = Math.round(gz) + oz;
      if (lx < 0 || lx >= g.dimX || ly < 0 || ly >= g.dimY || lz < 0 || lz >= g.dimZ) return;
      g.set(lx, ly, lz, evalColor(color, Math.round(gx), Math.round(gy), Math.round(gz)), mat);
    },
    clear(gx, gy, gz) {
      const lx = Math.round(gx) + ox;
      const ly = Math.round(gy) + oy;
      const lz = Math.round(gz) + oz;
      if (lx < 0 || lx >= g.dimX || ly < 0 || ly >= g.dimY || lz < 0 || lz >= g.dimZ) return;
      g.clear(lx, ly, lz);
    },
    box(x0, y0, z0, x1, y1, z1, color, mat = 1) {
      const xa = Math.min(Math.round(x0), Math.round(x1));
      const xb = Math.max(Math.round(x0), Math.round(x1));
      const ya = Math.min(Math.round(y0), Math.round(y1));
      const yb = Math.max(Math.round(y0), Math.round(y1));
      const za = Math.min(Math.round(z0), Math.round(z1));
      const zb = Math.max(Math.round(z0), Math.round(z1));
      for (let y = ya; y <= yb; y += 1) {
        for (let z = za; z <= zb; z += 1) {
          for (let x = xa; x <= xb; x += 1) {
            this.set(x, y, z, color, mat);
          }
        }
      }
    },
    clearBox(x0, y0, z0, x1, y1, z1) {
      const xa = Math.min(Math.round(x0), Math.round(x1));
      const xb = Math.max(Math.round(x0), Math.round(x1));
      const ya = Math.min(Math.round(y0), Math.round(y1));
      const yb = Math.max(Math.round(y0), Math.round(y1));
      const za = Math.min(Math.round(z0), Math.round(z1));
      const zb = Math.max(Math.round(z0), Math.round(z1));
      for (let y = ya; y <= yb; y += 1) {
        for (let z = za; z <= zb; z += 1) {
          for (let x = xa; x <= xb; x += 1) {
            this.clear(x, y, z);
          }
        }
      }
    },
    ellipsoid(cx, cy, cz, rx, ry, rz, color, mat = 1) {
      const x0 = Math.floor(cx - rx);
      const x1 = Math.ceil(cx + rx);
      const y0 = Math.floor(cy - ry);
      const y1 = Math.ceil(cy + ry);
      const z0 = Math.floor(cz - rz);
      const z1 = Math.ceil(cz + rz);
      const irx = 1 / Math.max(0.5, rx);
      const iry = 1 / Math.max(0.5, ry);
      const irz = 1 / Math.max(0.5, rz);
      for (let y = y0; y <= y1; y += 1) {
        const dy = (y - cy) * iry;
        for (let z = z0; z <= z1; z += 1) {
          const dz = (z - cz) * irz;
          for (let x = x0; x <= x1; x += 1) {
            const dx = (x - cx) * irx;
            if (dx * dx + dy * dy + dz * dz <= 1.0) {
              this.set(x, y, z, color, mat);
            }
          }
        }
      }
    },
    strand(pts, color, r = 0, mat = 1) {
      const localPts = pts.map(([x, y, z]) => [x + ox, y + oy, z + oz]);
      const wrappedColor =
        typeof color === 'function'
          ? (lx, ly, lz) => color(lx - ox, ly - oy, lz - oz)
          : color;
      strand(g, localPts, wrappedColor, r, mat);
    },
  };
}

/* ============================================================================
 * Custom Facial Expression & Articulated Portrait Bust Motion Solver
 * ========================================================================== */

function makeFacialBustSolver(earMobility = 1.0, browMobility = 1.0) {
  return function solveFacialBust(node, t, clip, params = {}) {
    const key = node.name;
    const r = node.rotation;
    const lookYaw = params.headLook?.yaw ?? 0;
    const lookPitch = params.headLook?.pitch ?? 0;

    if (key === 'brow_L' || key === 'brow_R') {
      const s = key === 'brow_L' ? -1 : 1;
      const idleArch = 0.045 * Math.sin(t * 2.1 + s * 0.4);
      if (clip === 'attack') {
        const pulse = Math.pow((1 - Math.cos(5 * t)) * 0.5, 2);
        r.z = -s * (0.16 + 0.14 * pulse) * browMobility;
        r.x = 0.1 * pulse * browMobility;
      } else if (clip === 'roar') {
        r.z = -s * (0.24 + 0.06 * Math.sin(6 * t)) * browMobility;
        r.x = (0.14 + 0.04 * Math.sin(6 * t)) * browMobility;
      } else if (clip === 'run') {
        r.z = -s * 0.12 * browMobility;
        r.x = 0.05 * Math.sin(7.4 * t);
      } else if (clip === 'walk') {
        r.z = s * 0.06 * Math.sin(4 * t) * browMobility;
        r.x = -0.04 * Math.cos(4 * t);
      } else {
        r.z = s * idleArch * browMobility;
        r.x = (-0.03 * Math.sin(2 * t) + lookPitch * 0.12) * browMobility;
      }
    } else if (key === 'jaw') {
      if (clip === 'roar') {
        r.x = 0.42 + 0.14 * Math.sin(7.5 * t);
      } else if (clip === 'attack') {
        const bite = Math.pow((1 - Math.cos(5 * t)) * 0.5, 3);
        r.x = 0.05 + 0.44 * bite;
      } else if (clip === 'walk') {
        // Conversational lip-sync cadence during walk
        r.x = 0.08 + 0.07 * Math.abs(Math.sin(5.2 * t));
      } else if (clip === 'run') {
        r.x = 0.14 + 0.06 * Math.sin(7.4 * t);
      } else {
        r.x = 0.03 + 0.025 * Math.sin(2 * t);
      }
    } else if (key === 'ear_L' || key === 'ear_R') {
      const s = key === 'ear_L' ? -1 : 1;
      const gain = Math.max(0.35, earMobility);
      if (clip === 'roar' || clip === 'attack') {
        r.y = -s * (0.18 + 0.08 * Math.sin(6 * t)) * gain;
        r.z = s * (0.08 + 0.1 * Math.cos(5 * t)) * gain;
      } else {
        r.z = s * (0.08 + 0.09 * Math.sin(3.6 * t + s)) * gain;
        r.y = s * 0.05 * Math.cos(2.4 * t) * gain + lookYaw * 0.08;
      }
    } else if (key === 'head') {
      if (clip === 'roar') {
        r.x = -0.18 + 0.06 * Math.sin(5 * t) + lookPitch * 0.35;
        r.y = 0.09 * Math.sin(3.5 * t) + lookYaw * 0.35;
      }
    } else if (key.startsWith('arm_')) {
      const s = key.includes('_L_') ? -1 : 1;
      const isLower = key.endsWith('_lower');
      if (clip === 'roar') {
        r.z = s * (isLower ? 0.18 : 0.24 + 0.06 * Math.sin(5 * t));
        r.x = (isLower ? -0.32 : -0.22) + 0.08 * Math.sin(5 * t);
      } else if (clip === 'idle') {
        r.z = s * 0.025 * Math.sin(2 * t);
        r.x = (isLower ? -0.04 : 0.02) * Math.cos(2 * t);
      }
    }
  };
}

/* ============================================================================
 * Core 14-Node Articulated Racial Facial Portrait Bust Builder
 * ========================================================================== */

function buildPortraitBustRig(id, ctx, cfg) {
  const spec = SPEC_BY_ID.get(id);
  const vs = cfg.vs;
  const anat = spec.anatomyProfile;
  const requestedEmotion =
    typeof ctx?.emotion === 'string' && EMOTION_STATE_KEYS.includes(ctx.emotion)
      ? ctx.emotion
      : 'calm';
  const irisIdx = Number.isInteger(ctx?.irisPresetIndex)
    ? Math.abs(ctx.irisPresetIndex) % anat.irisPresetsHex.length
    : 0;

  const irisBaseHex = cfg.irisOverrideHex ?? anat.irisPresetsHex[irisIdx];
  const irisDarkHex = shadeColorHex(irisBaseHex, 0.62);
  const irisBrightHex = lerpColorHex(irisBaseHex, 0xffffff, 0.36);
  const scleraHex = anat.scleraHex;
  const pupilShape = cfg.pupilShape ?? anat.pupilShape;

  const P = {
    plinthR: 18,
    plinthD: 13,
    waistY: 16,
    waistRx: 13,
    waistRz: 9,
    shY: 43,
    chestRx: 21,
    chestRz: 11,
    neckY: 46,
    neckRx: 6,
    neckRz: 6,
    headY: 56,
    headCenterOffset: 15,
    headRx: 13,
    headRy: 15,
    headRz: 13,
    jawWidth: 10,
    jawDepthExtra: 0,
    jawDropExtra: 0,
    eyeX: 5,
    eyeW: 5,
    eyeYOffset: 1,
    noseStyle: 'classic',
    earStyle: 'round_human',
    earTopMounted: false,
    browThick: 2,
    browArch: 1,
    browSpan: 6,
    armLenUpper: 14,
    armLenLower: 14,
    armR: 4.5,
    ...cfg.prop,
  };

  const cy = Math.round(P.headY + P.headCenterOffset);
  const frontZ = Math.round(P.headRz);
  const shX = Math.round(P.chestRx) + 1;
  const elY = Math.round(P.shY - P.armLenUpper);
  const elZ = 2;

  const skinKind = cfg.skinSurfaceKind ?? 'plaster';
  const M = {
    skin: paint(skinKind, cfg.skinHex ?? spec.bustMorph.skinHex),
    skinShade: paint(skinKind, cfg.skinShadowHex ?? spec.bustMorph.skinShadowHex),
    cheekFlush: paint(
      skinKind,
      lerpColorHex(cfg.skinHex ?? spec.bustMorph.skinHex, 0xd46a64, cfg.flushMix ?? 0.26)
    ),
    hair: paint(cfg.hairSurfaceKind ?? 'fur', cfg.hairHex ?? spec.bustMorph.hairHex),
    hairShade: paint(
      cfg.hairSurfaceKind ?? 'fur',
      shadeColorHex(cfg.hairHex ?? spec.bustMorph.hairHex, 0.74)
    ),
    brow: paint(cfg.browSurfaceKind ?? 'fur', cfg.browHex ?? spec.bustMorph.browHex),
    lip: paint('plaster', cfg.lipHex ?? spec.bustMorph.lipHex),
    lipDark: paint('plaster', shadeColorHex(cfg.lipHex ?? spec.bustMorph.lipHex, 0.72)),
    attire: paint(cfg.attireSurfaceKind ?? 'silk', cfg.attireHex ?? spec.bustMorph.attireHex),
    attireSub: paint(
      cfg.attireSubKind ?? 'silk',
      cfg.attireSubHex ?? shadeColorHex(cfg.attireHex ?? spec.bustMorph.attireHex, 0.75)
    ),
    trim: paint(cfg.trimSurfaceKind ?? 'metal', cfg.trimHex ?? spec.bustMorph.trimHex),
    plinthStone: cfg.plinthStone ?? S.plinthSlate,
    plinthBase: cfg.plinthBase ?? S.plinthBasalt,
    scleraHex,
    irisBaseHex,
    irisDarkHex,
    irisBrightHex,
  };

  const earMobility = anat.earAndHornOffsets.hasMovableEars ? 1.25 : 0.45;
  const browMobility = requestedEmotion === 'anger' || requestedEmotion === 'joy' ? 1.2 : 1.0;

  const { bone, complete } = rig(id, vs, 'biped', ctx, {
    solve: makeFacialBustSolver(earMobility, browMobility),
  });

  // 1. Root
  bone('root', null, [0, 0, 0]);

  // 2. Grounded Sculpted Heraldic Portrait Pedestal & Waist Transition (`pelvis`)
  const pHalfX = Math.ceil(P.plinthR) + 7;
  const pDimY = Math.ceil(P.waistY) + 6;
  const pHalfZ = Math.ceil(P.plinthD) + 7;
  bone('pelvis', 'root', [0, 0, 0], [pHalfX * 2 + 1, pDimY, pHalfZ * 2 + 1], [pHalfX, 0, pHalfZ], (g, ax, ay, az) => {
    const w = makeBoneWriter(g, [0, 0, 0], [ax, ay, az]);
    // Stepped chamfered stone plinth base (`y = 0..4`) strictly grounded at `y = 0`
    for (let y = 0; y <= 4; y += 1) {
      const inset = y <= 1 ? 0 : y <= 3 ? 1 : 2;
      const rx = P.plinthR + 3 - inset;
      const rz = P.plinthD + 3 - inset;
      for (let z = -rz; z <= rz; z += 1) {
        for (let x = -rx; x <= rx; x += 1) {
          if (Math.abs(x) + Math.abs(z) <= rx + rz - 4) {
            w.set(x, y, z, y <= 1 ? M.plinthBase : M.plinthStone);
          }
        }
      }
    }
    // Waisted dado shaft (`y = 5..12`) with front & back heraldic plaque frames
    for (let y = 5; y <= 12; y += 1) {
      const rx = P.plinthR - 1;
      const rz = P.plinthD - 1;
      for (let z = -rz; z <= rz; z += 1) {
        for (let x = -rx; x <= rx; x += 1) {
          if (Math.abs(x) + Math.abs(z) <= rx + rz - 4) {
            w.set(x, y, z, M.plinthStone);
          }
        }
      }
    }
    // Front engraved racial tablet plaque (`y = 6..11, z = P.plinthD`)
    w.box(-8, 6, P.plinthD - 1, 8, 11, P.plinthD, M.trim);
    w.box(-6, 7, P.plinthD, 6, 10, P.plinthD, M.plinthBase);
    w.box(-3, 8, P.plinthD, 3, 9, P.plinthD + 1, M.trim);

    // Upper capital moulding & waist pedestal socket (`y = 13..P.waistY + 1`)
    for (let y = 13; y <= P.waistY + 1; y += 1) {
      const t = (y - 13) / Math.max(1, P.waistY + 1 - 13);
      const rx = Math.round(P.plinthR * (1 - t * 0.25) + P.waistRx * (t * 0.25));
      const rz = Math.round(P.plinthD * (1 - t * 0.25) + P.waistRz * (t * 0.25));
      w.ellipsoid(0, y, 0, rx, 1.1, rz, y === 13 || y === 14 ? M.trim : M.attireSub);
    }
    cfg.hooks?.plinth?.(w, P, M);
    pruneToMainComponent(g, ax, ay, az);
  });

  // 3. Sculpted Heroic Chest, Shoulders & Racial Collar (`torso`)
  const tHalfX = Math.ceil(P.chestRx) + 10;
  const tDimY = Math.ceil(P.neckY - P.waistY) + 14;
  const tHalfZ = Math.ceil(P.chestRz) + 12;
  bone('torso', 'pelvis', [0, P.waistY, 0], [tHalfX * 2 + 1, tDimY, tHalfZ * 2 + 1], [tHalfX, 3, tHalfZ], (g, ax, ay, az) => {
    const w = makeBoneWriter(g, [0, P.waistY, 0], [ax, ay, az]);
    // Core anatomical ribcage & pectoral bust volume (`y = P.waistY - 1 .. P.shY + 3`)
    for (let y = P.waistY - 1; y <= P.shY + 3; y += 1) {
      const t = Math.max(0, Math.min(1, (y - P.waistY) / Math.max(1, P.shY - P.waistY)));
      const curve = Math.sin(t * Math.PI * 0.58);
      const rx = P.waistRx + (P.chestRx - P.waistRx) * curve;
      const rz = P.waistRz + (P.chestRz - P.waistRz) * curve;
      w.ellipsoid(0, y, 0, rx, 1.3, rz, y < P.waistY + 3 ? S.darkLeather : M.attire);
    }
    // Waist belt & center buckle at base of bust (`y = P.waistY .. P.waistY + 3`)
    w.box(-4, P.waistY, P.waistRz, 4, P.waistY + 3, P.waistRz + 1, M.trim, MAT_METAL);
    // Lateral shoulder sockets ensuring solid overlap at `[+-shX, P.shY, 0]`
    for (const s of [-1, 1]) {
      w.ellipsoid(s * shX, P.shY, 0, 4.2, 4.0, 4.5, M.attireSub);
    }
    // Inner V-neck shirt / collarbone transition & neck socket overlap at `[0, P.neckY, 0]`
    w.ellipsoid(0, P.neckY, 0, P.neckRx + 2.5, 3.5, P.neckRz + 2.5, M.attireSub);
    w.ellipsoid(0, P.neckY - 1, 2, P.neckRx + 0.5, 3.0, P.neckRz, M.skinShade);

    // Default sculpted standing collar rim around neck (`y = P.shY + 1 .. P.neckY + 3`)
    for (let deg = 35; deg <= 325; deg += 10) {
      const rad = (deg * Math.PI) / 180;
      const cxCol = Math.sin(rad) * (P.neckRx + 2.6);
      const czCol = Math.cos(rad) * (P.neckRz + 2.6);
      w.box(cxCol - 1, P.shY + 1, czCol - 1, cxCol + 1, P.neckY + 2, czCol + 1, M.attireSub);
      w.set(cxCol, P.neckY + 3, czCol, M.trim);
    }

    cfg.hooks?.torso?.(w, P, M);
    pruneToMainComponent(g, ax, ay, az);
  });

  // 4-7. Left & Right Articulated Shoulders/Upper Arms & Expressive Forearms/Hands
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const elX = s * (shX + 3);
    const handX = s * Math.max(8, P.waistRx - 1);
    const handY = P.waistY + 6 + (s > 0 ? 2 : 0);
    const handZ = P.chestRz + 5;

    bone(`arm_${side}_upper`, 'torso', [s * shX, P.shY, 0], [25, P.armLenUpper + 16, 25], [12, P.armLenUpper + 7, 12], (g, ax, ay, az) => {
      const w = makeBoneWriter(g, [s * shX, P.shY, 0], [ax, ay, az]);
      // Shoulder cap & upper sleeve descending to elbow `[elX, elY, elZ]`
      w.ellipsoid(s * shX, P.shY + 1, 0, P.armR + 1.4, P.armR + 1.2, P.armR + 1.4, M.attireSub);
      w.strand([[s * shX, P.shY, 0], [elX, elY, elZ]], M.attire, P.armR);
      // Shoulder trim welt
      w.ellipsoid(s * (shX + 1), P.shY + 2, 0, P.armR + 1.8, 1.6, P.armR + 1.8, M.trim);
      cfg.hooks?.shoulder?.(w, s, P, M, shX);
      pruneToMainComponent(g, ax, ay, az);
    });

    bone(`arm_${side}_lower`, `arm_${side}_upper`, [elX, elY, elZ], [31, 25, 31], [15, 16, 8], (g, ax, ay, az) => {
      const w = makeBoneWriter(g, [elX, elY, elZ], [ax, ay, az]);
      const wristX = s * (Math.abs(handX) + 3);
      const wristY = handY + 1;
      const wristZ = handZ - 2;
      // Forearm bracer/cuff from elbow `[elX, elY, elZ]` to wrist
      w.strand([[elX, elY, elZ], [wristX, wristY, wristZ]], M.attireSub, P.armR - 0.6);
      w.ellipsoid(wristX, wristY, wristZ, P.armR - 0.2, 2.2, P.armR - 0.2, M.trim);
      // Sculpted expressive palm & curled fingers
      w.ellipsoid(handX, handY, handZ, 2.8, 2.2, 2.6, M.skin);
      w.strand([[wristX, wristY, wristZ], [handX, handY, handZ]], M.skin, 2.0);
      w.strand([[handX, handY + 1, handZ + 1], [handX - s * 2, handY + 2, handZ + 2]], M.skinShade, 1.1);
      w.box(
        Math.min(handX, handX - s * 3),
        handY - 1,
        handZ + 1,
        Math.max(handX, handX - s * 3),
        handY + 1,
        handZ + 3,
        M.skinShade
      );
      cfg.hooks?.forearm?.(w, s, P, M, elX, elY, elZ, handX, handY, handZ);
      pruneToMainComponent(g, ax, ay, az);
    });
  }

  // 8. Anatomical Neck Column (`neck_0`)
  bone('neck_0', 'torso', [0, P.neckY, 0], [29, P.headY - P.neckY + 13, 29], [14, 4, 14], (g, ax, ay, az) => {
    const w = makeBoneWriter(g, [0, P.neckY, 0], [ax, ay, az]);
    for (let y = P.neckY - 2; y <= P.headY + 3; y += 1) {
      const flare = y < P.neckY + 2 ? 1.1 : 0;
      w.ellipsoid(0, y, -0.5, P.neckRx + flare, 1.2, P.neckRz + flare, M.skinShade);
    }
    // Subtle anterior throat & sternocleidomastoid highlight
    w.ellipsoid(0, (P.neckY + P.headY) * 0.5, P.neckRz - 1, P.neckRx - 1.5, 4.5, 2.2, M.skin);
    cfg.hooks?.neck?.(w, P, M);
    pruneToMainComponent(g, ax, ay, az);
  });

  // 9. Ultra-High-Resolution Cranium, Eyes, Nose, Upper Mouth & Hair/Headgear (`head`)
  const hHalfX = Math.ceil(P.headRx) + 18;
  const hDimY = Math.ceil(P.headRy) * 2 + 28;
  const hHalfZ = Math.ceil(P.headRz) + 22;
  bone('head', 'neck_0', [0, P.headY, 0], [hHalfX * 2 + 1, hDimY, hHalfZ * 2 + 1], [hHalfX, 8, hHalfZ], (g, ax, ay, az) => {
    const w = makeBoneWriter(g, [0, P.headY, 0], [ax, ay, az]);

    // Base cranium & upper facial volume overlapping `neck_0` at `[0, P.headY, 0]`
    w.ellipsoid(0, P.headY + 2, 0, P.neckRx + 1, 3.5, P.neckRz + 1, M.skinShade);
    w.ellipsoid(0, cy + 2, -1, P.headRx, P.headRy - 1, P.headRz, M.skin);
    // Mid-face & cheekbone zygomatic structure (`y = cy - 6 .. cy + 4`)
    w.ellipsoid(0, cy - 2, 1, P.headRx - 0.8, P.headRy - 4, P.headRz - 0.5, M.skin);
    for (const s of [-1, 1]) {
      w.ellipsoid(s * (P.headRx - 3.2), cy - 2, frontZ - 4.2, 3.8, 3.2, 3.6, M.cheekFlush);
    }

    // Ensure solid palatal/TMJ joint core at `[0, cy - 7, 2]` for `jaw` contact
    w.ellipsoid(0, cy - 6, 2, P.jawWidth - 1.5, 3.2, P.headRz - 3.5, M.skinShade);

    // Supraorbital brow shelf backing & 1-voxel brow ridge overhang (`y = cy + 3 .. cy + 5`)
    w.box(-P.eyeX - P.eyeW, cy + 3, frontZ - 3, P.eyeX + P.eyeW, cy + 5, frontZ, M.skinShade);

    // Option B Recessed Orbital Eye Sockets, Layered Cornea & Integer-Stepped Eyelid Shutter
    const ey = cy + P.eyeYOffset;
    const emo = spec.emotions[requestedEmotion] || spec.emotions.calm;
    const upperDropSteps =
      emo.upperLidOpenRatio < 0.45 && emo.lowerLidSquintRatio <= 0.35
        ? 2
        : emo.upperLidOpenRatio < 0.72
          ? 1
          : 0;
    const lowerRaiseSteps = emo.lowerLidSquintRatio > 0.35 ? 1 : 0;
    const socketBackingHex = shadeColorHex(cfg.skinShadowHex ?? spec.bustMorph.skinShadowHex, 0.36);

    for (const s of [-1, 1]) {
      const exInner = s * Math.max(3, P.eyeX - 2);
      const exOuter = s * (P.eyeX + P.eyeW - 2);
      const xa = Math.min(exInner, exOuter);
      const xb = Math.max(exInner, exOuter);
      const ez = frontZ - 1;

      // 1. Clear old static eye voxels cleanly before sculpting socket recess
      w.clearBox(xa, ey - 1, ez, xb, ey + 1, frontZ + 2);

      // 2. Solid dark socket backing behind the eyeball (never hollowing through skull)
      w.box(xa - 1, ey - 2, ez - 3, xb + 1, ey + 2, ez - 2, socketBackingHex);

      // 3. 1-voxel brow ridge overhang above the eye socket
      w.box(xa - (s < 0 ? 1 : 0), ey + 3, frontZ - 1, xb + (s > 0 ? 1 : 0), ey + 4, frontZ + 1, M.skinShade);

      // 4. Layered micro-voxel eye (`eye_cornea` semantic material, 2v deep for LOD1 survival) strictly inside socket bounds
      w.box(xa, ey - 1, ez - 1, xb, ey + 1, ez, scleraHex, MAT_EYE_CORNEA);

      const icx = s * P.eyeX;
      w.box(icx - 1, ey - 1, ez, icx + 1, ey + 1, ez, irisDarkHex, MAT_EYE_CORNEA);
      w.box(icx - 1, ey - 1, ez, icx + 1, ey, ez, irisBaseHex, MAT_EYE_CORNEA);
      w.set(icx, ey - 1, ez, irisBrightHex, MAT_EYE_CORNEA);

      // Racial Pupil Morphology + Specular Catchlight
      if (pupilShape === 'vertical_slit') {
        w.box(icx, ey - 1, ez, icx, ey + 1, ez, 0x101218, MAT_EYE_CORNEA);
        w.set(icx - s, ey + 1, ez, 0xfafcff, MAT_EYE_CORNEA);
      } else if (pupilShape === 'amber_horizontal') {
        w.box(icx - 1, ey, ez, icx + 1, ey, ez, 0x1b1610, MAT_EYE_CORNEA);
        w.set(icx - s, ey + 1, ez, 0xfff8e6, MAT_EYE_CORNEA);
      } else if (pupilShape === 'luminous_solid') {
        w.box(icx - 1, ey - 1, ez, icx + 1, ey + 1, ez, irisBaseHex, MAT_EYE_CORNEA);
        w.set(icx, ey, ez, 0xfffbe6, MAT_EYE_CORNEA);
      } else {
        // `round_voxel`
        w.box(icx, ey - 1, ez, icx, ey, ez, 0x12131a, MAT_EYE_CORNEA);
        w.set(icx + s, ey, ez, 0x12131a, MAT_EYE_CORNEA);
        w.set(icx - s, ey + 1, ez, 0xffffff, MAT_EYE_CORNEA);
      }

      // 5. Hard-edge voxel sliding eyelid rim & 8-emotion integer-stepped shutter (`eyelid_skin`)
      w.box(xa - (s < 0 ? 1 : 0), ey + 2, ez, xb + (s > 0 ? 1 : 0), ey + 2, frontZ, M.skinShade, MAT_EYELID_SKIN);
      w.box(xa, ey - 2, ez, xb, ey - 2, frontZ, M.skinShade, MAT_EYELID_SKIN);
      for (let step = 0; step < upperDropSteps; step += 1) {
        w.box(xa, ey + 1 - step, frontZ, xb, ey + 1 - step, frontZ, M.skinShade, MAT_EYELID_SKIN);
      }
      if (lowerRaiseSteps > 0) {
        w.box(xa, ey - 1, frontZ, xb, ey - 1, frontZ, M.skinShade, MAT_EYELID_SKIN);
      }
    }

    // Sculpted 3D Nose & Upper Mouth / Maxilla (`y = cy - 7 .. cy + 3`)
    if (P.noseStyle === 'draconic') {
      // Layered-scale draconic upper snout projecting forward (`z = frontZ - 2 .. frontZ + 12`)
      for (let step = 0; step <= 13; step += 1) {
        const t = step / 13;
        const sxN = Math.max(3.4, 7.5 * (1 - t * 0.45));
        const syN = Math.max(2.6, 5.2 * (1 - t * 0.42));
        const ny = cy - 3.5 - t * 1.5;
        const nz = frontZ - 1 + step;
        w.ellipsoid(0, ny, nz, sxN, syN, 1.4, step % 3 === 0 ? M.skinShade : M.skin);
      }
      // Raised dorsal snout horn-crest & flared nostrils near snout tip
      w.strand([[0, cy + 2, frontZ], [0, cy - 1, frontZ + 7], [0, cy - 2, frontZ + 12]], M.trim, 1.2);
      w.clear(-2, cy - 3, frontZ + 11);
      w.clear(2, cy - 3, frontZ + 11);
      // Gleaming white upper draconic fangs along maxillary edge
      for (const zf of [frontZ + 3, frontZ + 6, frontZ + 9]) {
        for (const s of [-1, 1]) {
          w.set(s * 4, cy - 7, zf, S.ivory);
        }
      }
    } else if (P.noseStyle === 'feline') {
      // Short velvety cream feline muzzle + pink triangular nose pad + philtrum
      const creamFur = paint('fur', 0xf2e4cc);
      w.ellipsoid(0, cy - 4.5, frontZ + 1.5, 5.2, 3.4, 3.2, creamFur);
      w.box(-1, cy - 3, frontZ + 4, 1, cy - 2, frontZ + 5, 0xd97582);
      w.set(0, cy - 4, frontZ + 4, 0xd97582);
      w.box(0, cy - 6, frontZ + 4, 0, cy - 5, frontZ + 4, 0x3b2824);
    } else if (P.noseStyle === 'bulbous') {
      w.strand([[0, cy + 2, frontZ - 1], [0, cy - 3, frontZ + 3]], M.skin, 1.6);
      w.ellipsoid(0, cy - 3.5, frontZ + 2.8, 3.4, 2.5, 2.8, M.cheekFlush);
      w.ellipsoid(-2.4, cy - 4, frontZ + 1.4, 1.5, 1.4, 1.5, M.skinShade);
      w.ellipsoid(2.4, cy - 4, frontZ + 1.4, 1.5, 1.4, 1.5, M.skinShade);
    } else if (P.noseStyle === 'prominent') {
      w.strand([[0, cy + 2, frontZ - 1], [0, cy - 3, frontZ + 5]], M.skin, 1.5);
      w.ellipsoid(0, cy - 3.5, frontZ + 4.2, 2.2, 2.0, 2.5, M.cheekFlush);
      w.box(-2, cy - 4, frontZ + 1, 2, cy - 4, frontZ + 2, M.skinShade);
    } else if (P.noseStyle === 'button') {
      w.strand([[0, cy + 1, frontZ - 1], [0, cy - 3, frontZ + 2.5]], M.skin, 1.2);
      w.ellipsoid(0, cy - 3, frontZ + 2.4, 2.0, 1.7, 1.8, M.cheekFlush);
    } else if (P.noseStyle === 'broad_ridge') {
      w.strand([[0, cy + 3, frontZ - 1], [0, cy - 3.5, frontZ + 3.2]], M.skin, 2.0);
      w.ellipsoid(-2.4, cy - 4, frontZ + 1.8, 1.6, 1.4, 1.6, M.skinShade);
      w.ellipsoid(2.4, cy - 4, frontZ + 1.8, 1.6, 1.4, 1.6, M.skinShade);
    } else {
      // Classic sculpted human/elven aquiline nasal bridge & alar wings
      w.strand([[0, cy + 2, frontZ - 1], [0, cy - 3.5, frontZ + 3.4]], M.skin, 1.3);
      w.ellipsoid(0, cy - 3.8, frontZ + 2.8, 1.8, 1.5, 1.8, M.skin);
      w.set(-2, cy - 4, frontZ + 1, M.skinShade);
      w.set(2, cy - 4, frontZ + 1, M.skinShade);
    }

    // Upper Lip Bow & Oral Cavity Roof (`y = cy - 7 .. cy - 6`)
    if (P.noseStyle !== 'draconic') {
      const lipHalf = P.noseStyle === 'feline' ? 3 : 4;
      w.box(-lipHalf, cy - 6, frontZ - 1, lipHalf, cy - 6, frontZ + 1, M.lip);
      w.set(-1, cy - 6, frontZ + 2, M.lip);
      w.set(1, cy - 6, frontZ + 2, M.lip);
      w.box(-lipHalf + 1, cy - 7, frontZ - 2, lipHalf - 1, cy - 7, frontZ, 0x2a1718);
      w.box(-lipHalf + 2, cy - 7, frontZ, lipHalf - 2, cy - 7, frontZ, S.ivory);
    }

    cfg.hooks?.head?.(w, P, M, cy, frontZ);
    pruneToMainComponent(g, ax, ay, az);
  });

  // 10. Articulated Lower Jaw, Chin, Lower Lip, Fangs/Tusks & Beard (`jaw`)
  const jawOrigin = [0, cy - 7, 2];
  const jHalfX = Math.ceil(P.jawWidth) + 10;
  const jDrop = Math.ceil(16 + P.jawDropExtra);
  const jHalfZ = Math.ceil(P.headRz + 14 + P.jawDepthExtra);
  bone('jaw', 'head', jawOrigin, [jHalfX * 2 + 1, jDrop + 12, jHalfZ * 2 + 1], [jHalfX, jDrop + 3, jHalfZ - 4], (g, ax, ay, az) => {
    const w = makeBoneWriter(g, jawOrigin, [ax, ay, az]);
    // Core TMJ hinge contact block at `[0, cy - 7, 2]`
    w.ellipsoid(0, cy - 7, 2, P.jawWidth - 2, 2.4, 3.5, M.skinShade);

    if (P.noseStyle === 'draconic') {
      // Articulated scaled draconic lower mandible + lower fangs + chin spikes
      for (let step = 0; step <= 12; step += 1) {
        const t = step / 12;
        const sxJ = Math.max(2.8, (P.jawWidth - 2) * (1 - t * 0.5));
        const nz = frontZ - 2 + step;
        const ny = cy - 9.2 - t * 0.6;
        w.ellipsoid(0, ny, nz, sxJ, 2.3 * (1 - t * 0.25), 1.5, M.skinShade);
      }
      w.strand([[0, cy - 8, 2], [0, cy - 9, frontZ + 2]], M.skinShade, P.jawWidth - 3.5);
      for (const zf of [frontZ + 2, frontZ + 5, frontZ + 8, frontZ + 10]) {
        for (const s of [-1, 1]) {
          w.set(s * 3, cy - 7, zf, S.ivory);
        }
      }
      // Chin horn spikes under mandible
      for (const s of [-1, 1]) {
        w.strand([[s * 4, cy - 10, frontZ], [s * 5, cy - 13, frontZ - 2]], M.trim, 1.1);
      }
    } else {
      // Sculpted lower jaw rami, chin prominence, lower lip & lower tooth ridge
      w.ellipsoid(0, cy - 9.5, Math.round(frontZ * 0.45), P.jawWidth - 1, 3.6, P.headRz - 3.5, M.skinShade);
      w.ellipsoid(0, cy - 10.5, frontZ - 2.2, P.jawWidth * 0.58, 3.2, 3.8, M.skin);
      const lipHalf = Math.max(3, Math.round(P.jawWidth * 0.38));
      w.box(-lipHalf, cy - 8, frontZ - 1, lipHalf, cy - 8, frontZ + 1, M.lipDark);
      w.box(-lipHalf + 1, cy - 8, frontZ - 2, lipHalf - 1, cy - 8, frontZ - 1, S.ivory);
    }

    cfg.hooks?.jaw?.(w, P, M, cy, frontZ);
    pruneToMainComponent(g, ax, ay, az);
  });

  // 11-12. Articulated Left & Right Eyebrows (`brow_L`, `brow_R`)
  const browY = cy + P.eyeYOffset + 3;
  const browZ = frontZ - 1;
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const bx = s * P.eyeX;
    bone(`brow_${side}`, 'head', [bx, browY, browZ], [21, 15, 15], [10, 7, 7], (g, ax, ay, az) => {
      const w = makeBoneWriter(g, [bx, browY, browZ], [ax, ay, az]);
      const innerX = s * 2;
      const midX = s * P.eyeX;
      const outerX = s * (P.eyeX + P.browSpan - 1);
      // Anchor contact voxel touching supraorbital shelf on `head`
      w.box(
        Math.min(innerX, outerX),
        browY,
        browZ - 1,
        Math.max(innerX, outerX),
        browY + Math.max(0, P.browThick - 1),
        browZ,
        M.brow
      );
      w.strand(
        [
          [innerX, browY, browZ + 1],
          [midX, browY + P.browArch, browZ + 1],
          [outerX, browY, browZ],
        ],
        M.brow,
        P.browThick * 0.55
      );
      cfg.hooks?.brow?.(w, s, P, M, bx, browY, browZ);
      pruneToMainComponent(g, ax, ay, az);
    });
  }

  // 13-14. Articulated Left & Right Racial Ears (`ear_L`, `ear_R`)
  for (const s of [-1, 1]) {
    const side = s < 0 ? 'L' : 'R';
    const earOrigin = P.earTopMounted
      ? [s * Math.max(6, Math.round(P.headRx) - 4), cy + Math.round(P.headRy) - 3, -1]
      : [s * Math.round(P.headRx), cy, -1];

    bone(`ear_${side}`, 'head', earOrigin, [41, 35, 31], [20, 16, 15], (g, ax, ay, az) => {
      const w = makeBoneWriter(g, earOrigin, [ax, ay, az]);
      const [ex, ey0, ez0] = earOrigin;
      // Solid contact base overlapping lateral/upper cranium of `head`
      w.ellipsoid(ex - s, ey0, ez0, 1.8, 2.2, 1.8, M.skinShade);

      if (P.earStyle === 'top_feline') {
        // Upright fuzzy triangular tabby cat ears with pale-pink inner ear fluff & dark lynx tuft
        const innerPink = paint('plaster', 0xe6a3ab);
        for (let h = 0; h <= 13; h += 1) {
          const t = h / 13;
          const r = Math.max(0.8, 4.2 * (1 - t * 0.78));
          const cxE = ex + s * t * 2.5;
          const czE = ez0 - t * 1.5;
          w.ellipsoid(cxE, ey0 + h, czE, r, 1.0, r * 0.8, h >= 11 ? M.hairShade : M.skin);
          if (h >= 2 && h <= 9) {
            w.set(cxE, ey0 + h, czE + Math.ceil(r * 0.6), innerPink);
          }
        }
      } else if (P.earStyle === 'long_elven') {
        // Long horizontal gently-upswept pointed elven ear + hanging silver leaf ear-pendant
        w.strand(
          [
            [ex - s, ey0, ez0],
            [ex + s * 9, ey0 + 2, ez0 - 3],
            [ex + s * 17, ey0 + 5, ez0 - 6],
          ],
          M.skin,
          1.6
        );
        w.strand([[ex, ey0 - 2, ez0], [ex + s * 6, ey0, ez0 - 2]], M.skinShade, 1.1);
        // Hanging silver leaf ear-pendant connected directly under earlobe
        w.strand([[ex + s, ey0 - 2, ez0], [ex + s * 2, ey0 - 8, ez0]], S.silver, 0.9, MAT_METAL);
        w.ellipsoid(ex + s * 2, ey0 - 7, ez0, 1.2, 2.2, 0.9, S.silver, MAT_METAL);
      } else if (P.earStyle === 'drow_elven') {
        // Sleek swept-back dark-grey-violet pointed drow ear with dark-silver cuff studs
        w.strand(
          [
            [ex - s, ey0, ez0],
            [ex + s * 8, ey0 + 2, ez0 - 5],
            [ex + s * 16, ey0 + 4, ez0 - 10],
          ],
          M.skin,
          1.5
        );
        w.set(ex + s * 4, ey0 + 2, ez0 - 1, S.darkSilver, MAT_METAL);
        w.set(ex + s * 8, ey0 + 3, ez0 - 4, S.darkSilver, MAT_METAL);
      } else if (P.earStyle === 'half_elven') {
        w.strand(
          [
            [ex - s, ey0, ez0],
            [ex + s * 5, ey0 + 2, ez0 - 2],
            [ex + s * 9, ey0 + 3, ez0 - 5],
          ],
          M.skin,
          1.5
        );
      } else if (P.earStyle === 'broad_gnomish') {
        w.ellipsoid(ex + s * 3, ey0 + 1, ez0 - 1, 3.2, 3.6, 1.8, M.skin);
        w.strand([[ex + s * 3, ey0 + 1, ez0 - 1], [ex + s * 9, ey0 + 3, ez0 - 3]], M.skinShade, 1.6);
      } else if (P.earStyle === 'slightly_pointed') {
        w.ellipsoid(ex + s * 1.5, ey0, ez0, 2.0, 2.8, 1.8, M.skin);
        w.strand([[ex + s, ey0 + 1, ez0], [ex + s * 5, ey0 + 3, ez0 - 2]], M.skinShade, 1.2);
      } else if (P.earStyle === 'tiefling_pointed') {
        w.strand(
          [
            [ex - s, ey0, ez0],
            [ex + s * 5, ey0 + 2, ez0 - 3],
            [ex + s * 10, ey0 + 4, ez0 - 6],
          ],
          M.skin,
          1.4
        );
        w.box(ex + s * 2, ey0 - 2, ez0 - 1, ex + s * 3, ey0 - 1, ez0 + 1, S.gold, MAT_METAL);
      } else if (P.earStyle === 'scaled_frill') {
        // Fan-shaped bronze-and-gold draconic cheek frill with 3 radiating spines
        for (const [dy, dz] of [[5, -7], [1, -8], [-3, -7]]) {
          w.strand([[ex - s, ey0, ez0], [ex + s * 6, ey0 + dy, ez0 + dz]], M.trim, 1.2);
        }
        w.ellipsoid(ex + s * 3, ey0 + 1, ez0 - 4, 2.5, 4.2, 3.2, M.skinShade);
      } else if (P.earStyle === 'serrated_long') {
        w.strand(
          [
            [ex - s, ey0, ez0],
            [ex + s * 6, ey0 + 2, ez0 - 3],
            [ex + s * 12, ey0 + 5, ez0 - 7],
          ],
          M.skin,
          1.5
        );
        w.set(ex + s * 5, ey0, ez0 - 3, M.skinShade);
        w.set(ex + s * 8, ey0 + 1, ez0 - 5, M.skinShade);
      } else if (P.earStyle === 'droop_furred') {
        // Gentle outward-and-downward drooping furred woodland-giant ear
        w.strand(
          [
            [ex - s, ey0 + 1, ez0],
            [ex + s * 6, ey0, ez0 - 2],
            [ex + s * 12, ey0 - 3, ez0 - 4],
          ],
          M.skin,
          1.9
        );
        w.ellipsoid(ex + s * 11, ey0 - 3, ez0 - 4, 1.8, 1.6, 1.6, M.brow);
      } else {
        // Sculpted human/dwarven anatomical pinna with helix & earlobe
        w.ellipsoid(ex + s * 1.2, ey0, ez0 - 0.5, 1.8, 3.4, 2.2, M.skin);
        w.box(ex + s * 2, ey0 - 2, ez0 - 2, ex + s * 2, ey0 + 2, ez0 + 1, M.skinShade);
      }

      cfg.hooks?.ear?.(w, s, P, M, ex, ey0, ez0);
      pruneToMainComponent(g, ax, ay, az);
    });
  }

  const handle = complete();
  handle.raceKey = spec.raceKey;
  handle.emotion = requestedEmotion;
  Object.assign(handle.object3D, {
    raceKey: spec.raceKey,
    lexiconKey: spec.lexiconKey,
    emotion: requestedEmotion,
    emotionParams: spec.emotions[requestedEmotion],
  });
  return handle;
}

/* ============================================================================
 * 17 Bespoke Racial Facial Expression & Portrait Bust Sculptures
 * ========================================================================== */

// 1. Morningstar Human (`c7_face_human`, vs = 0.0074m)
function buildFaceHuman(id, ctx) {
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0074,
    prop: {
      headRx: 13, headRy: 15, headRz: 13, jawWidth: 10,
      noseStyle: 'classic', earStyle: 'round_human', browThick: 2, browArch: 1,
    },
    plinthStone: S.plinthMarble,
    hooks: {
      torso(w, P, M) {
        // Polished steel gorget collarplate & Morningstar royal-blue mantle cape with gold sun clasp
        w.ellipsoid(0, P.shY + 1, 2, P.neckRx + 4.5, 3.2, P.neckRz + 3.5, S.steel, MAT_METAL);
        w.ellipsoid(0, P.shY - 2, P.chestRz, 3.2, 3.2, 1.5, S.gold, MAT_METAL);
        for (let y = P.waistY + 4; y <= P.shY + 2; y += 1) {
          w.box(-P.chestRx, y, -P.chestRz - 2, P.chestRx, y, -P.chestRz + 1, M.attire);
        }
      },
      shoulder(w, s, P, M, shX) {
        w.ellipsoid(s * (shX + 1), P.shY + 2, 0, 5.8, 3.0, 5.8, S.steel);
        w.box(s * shX - 2, P.shY + 4, -3, s * shX + 2, P.shY + 4, 3, M.trim);
      },
      head(w, P, M, cy, frontZ) {
        // Swept chestnut hair bound at back with a russet leather headband/hair-tie
        w.ellipsoid(0, cy + 7, -2, P.headRx + 1.2, 8.5, P.headRz + 1.2, M.hair);
        w.box(-P.headRx - 1, cy - 2, -P.headRz - 2, P.headRx + 1, cy + 8, -2, M.hair);
        // Leather brow-and-temple tie band + bound nape warrior tail
        w.box(-P.headRx - 1, cy + 6, -P.headRz - 2, P.headRx + 1, cy + 8, frontZ - 1, S.russetLeather);
        w.box(-3, cy - 4, -P.headRz - 4, 3, cy - 1, -P.headRz - 1, S.russetLeather);
        w.strand([[0, cy - 3, -P.headRz - 3], [0, cy - 15, -P.headRz - 6]], M.hairShade, 2.8);
      },
    },
  });
}

// 2. Emerald Bough Elf (`c7_face_elf`, vs = 0.0072m)
function buildFaceElf(id, ctx) {
  const goldenLeaf = paint('metal', 0xd6b85a);
  const chestnutGoldHair = paint('fur', 0x566b2d);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0072,
    hairHex: 0x566b2d,
    prop: {
      chestRx: 19, chestRz: 10, headRx: 12, headRy: 15, headRz: 13, jawWidth: 8.5,
      noseStyle: 'classic', earStyle: 'long_elven', browThick: 1.5, browArch: 2, browSpan: 7,
    },
    plinthStone: S.plinthMoss,
    hooks: {
      torso(w, P, M) {
        // Layered emerald leaf-lapel collar & silver-gold woodland leaf brooch
        w.strand([[-9, P.neckY + 1, 5], [0, P.shY - 5, P.chestRz + 1], [9, P.neckY + 1, 5]], goldenLeaf, 1.4);
        w.ellipsoid(0, P.shY - 3, P.chestRz + 1, 2.4, 3.4, 1.4, S.silver, MAT_METAL);
      },
      head(w, P, _M, cy, frontZ) {
        // Center-parted woodland hair + twin finely braided side plaits & golden temple filigree
        w.ellipsoid(0, cy + 7, -2, P.headRx + 1.4, 8.2, P.headRz + 1.5, chestnutGoldHair);
        w.box(-P.headRx, cy - 8, -P.headRz - 3, P.headRx, cy + 8, -3, chestnutGoldHair);
        w.strand([[-P.headRx, cy + 6, frontZ - 2], [0, cy + 7, frontZ], [P.headRx, cy + 6, frontZ - 2]], goldenLeaf, 1.1, MAT_METAL);
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * (P.headRx - 1), cy + 4, frontZ - 4],
              [s * (P.headRx + 1), cy - 6, frontZ - 3],
              [s * (P.headRx - 1), cy - 17, frontZ - 1],
            ],
            chestnutGoldHair,
            1.9
          );
          w.box(s * (P.headRx - 2), cy - 14, frontZ - 3, s * P.headRx, cy - 13, frontZ, goldenLeaf, MAT_METAL);
        }
      },
    },
  });
}

// 3. Twilight Cavern Drow (`c7_face_drow`, vs = 0.0072m)
function buildFaceDrow(id, ctx) {
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0072,
    irisOverrideHex: 0xd12e46,
    prop: {
      chestRx: 19, chestRz: 10, headRx: 12, headRy: 15, headRz: 13, jawWidth: 8.5,
      noseStyle: 'classic', earStyle: 'drow_elven', browThick: 1.5, browArch: 2, browSpan: 7,
    },
    plinthStone: S.obsidian,
    hooks: {
      torso(w, P, M) {
        // High flared obsidian-indigo collar embroidered with dark-silver web ribs
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * 6, P.shY + 1, 4],
              [s * 12, P.neckY + 7, -2],
              [0, P.neckY + 8, -P.neckRz - 5],
            ],
            M.attire,
            2.2
          );
          w.strand(
            [
              [s * 5, P.shY, P.chestRz],
              [s * 11, P.neckY + 6, -1],
            ],
            S.darkSilver,
            1.0,
            MAT_METAL
          );
        }
        // Dark-silver web-weave chest filigree
        for (const dx of [-6, 0, 6]) {
          w.strand([[0, P.shY - 6, P.chestRz + 1], [dx, P.shY + 1, P.chestRz]], S.darkSilver, 0.9, MAT_METAL);
        }
      },
      head(w, P, M, cy, frontZ) {
        // Sleek swept silver-white crown hair & long draped cheek-framing locks
        w.ellipsoid(0, cy + 8, -2, P.headRx + 1.5, 8.6, P.headRz + 1.5, M.hair);
        w.box(-P.headRx, cy - 10, -P.headRz - 3, P.headRx, cy + 8, -3, M.hair);
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * (P.headRx - 2), cy + 7, frontZ - 2],
              [s * (P.headRx + 1), cy - 3, frontZ - 2],
              [s * (P.headRx - 2), cy - 16, frontZ + 1],
            ],
            M.hair,
            1.8
          );
        }
      },
    },
  });
}

// 4. Copperanvil Dwarf (`c7_face_dwarf`, vs = 0.0076m)
function buildFaceDwarf(id, ctx) {
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0076,
    prop: {
      plinthR: 20, chestRx: 24, chestRz: 13, shY: 42, neckY: 45, headY: 54,
      headRx: 14, headRy: 15, headRz: 14, jawWidth: 12.5, jawDropExtra: 18, jawDepthExtra: 6,
      noseStyle: 'bulbous', earStyle: 'round_human', browThick: 3, browArch: 0, browSpan: 7,
    },
    plinthStone: S.plinthSlate,
    hooks: {
      torso(w, P) {
        // Heavy forged-iron gorget & copper-riveted breastplate
        w.ellipsoid(0, P.shY, 1, P.neckRx + 6, 3.8, P.neckRz + 5, S.darkIron, MAT_METAL);
        for (const rx of [-12, -6, 6, 12]) {
          w.box(rx - 1, P.shY - 2, P.chestRz, rx + 1, P.shY, P.chestRz + 1, S.brass, MAT_METAL);
        }
      },
      shoulder(w, s, P, _M, shX) {
        // Layered riveted iron & brass dwarven pauldrons
        w.ellipsoid(s * (shX + 2), P.shY + 2, 0, 6.8, 4.2, 6.8, S.darkIron);
        w.ellipsoid(s * (shX + 2), P.shY + 4, 0, 5.2, 1.8, 5.2, S.brass);
      },
      head(w, P, M, cy) {
        // Thick swept fiery-auburn hair & sideburns merging into the beard
        w.ellipsoid(0, cy + 7, -2, P.headRx + 1.5, 8.2, P.headRz + 1.5, M.hair);
        w.box(-P.headRx - 1, cy - 7, -P.headRz - 2, P.headRx + 1, cy + 7, -2, M.hair);
      },
      jaw(w, _P, M, cy, frontZ) {
        // Lush sweeping mustache + THREE thick braided red-brown beard plaits bound with brass rune clasps!
        for (const s of [-1, 1]) {
          w.strand([[0, cy - 6, frontZ + 2], [s * 7, cy - 8, frontZ + 2], [s * 11, cy - 11, frontZ]], M.hair, 2.2);
        }
        w.ellipsoid(0, cy - 11, frontZ - 1, 11.5, 5.0, 6.0, M.hair);
        // Center main plait + left & right flanking plaits
        for (const [bx, drop, zOff] of [[0, 27, 3], [-6, 24, 2], [6, 24, 2]]) {
          w.strand(
            [
              [bx, cy - 10, frontZ + zOff - 1],
              [bx, cy - 18, frontZ + zOff],
              [bx, cy - drop, frontZ + zOff - 1],
            ],
            M.hair,
            2.6
          );
          // Engraved brass rune clasps around each braid
          const claspY = cy - drop + 5;
          w.box(bx - 2, claspY, frontZ + zOff - 3, bx + 2, claspY + 2, frontZ + zOff + 2, S.brass, MAT_METAL);
        }
      },
    },
  });
}

// 5. Deep-Mine Grey Dwarf (`c7_face_duergar`, vs = 0.0076m)
function buildFaceGreyDwarf(id, ctx) {
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0076,
    irisOverrideHex: 0xe09a2b, // Piercing glowing-amber iris contrast
    prop: {
      plinthR: 20, chestRx: 24, chestRz: 13, shY: 42, neckY: 45, headY: 54,
      headRx: 14, headRy: 15, headRz: 14, jawWidth: 12.5, jawDropExtra: 15, jawDepthExtra: 5,
      noseStyle: 'bulbous', earStyle: 'round_human', browThick: 3, browArch: -1, browSpan: 7,
    },
    plinthStone: S.plinthBasalt,
    hooks: {
      torso(w, P) {
        // High heavy black-iron neck guard gorget (`黑铁护颈`)
        for (let deg = 25; deg <= 335; deg += 10) {
          const rad = (deg * Math.PI) / 180;
          const gx = Math.sin(rad) * (P.neckRx + 4.5);
          const gz = Math.cos(rad) * (P.neckRz + 4.5);
          w.box(gx - 1, P.shY, gz - 1, gx + 1, P.neckY + 5, gz + 1, S.darkIron, MAT_METAL);
        }
      },
      shoulder(w, s, P, _M, shX) {
        w.ellipsoid(s * (shX + 2), P.shY + 2, 0, 6.5, 4.0, 6.5, S.darkIron);
        w.box(s * (shX + 2) - 2, P.shY + 5, -2, s * (shX + 2) + 2, P.shY + 7, 2, S.copper);
      },
      head(w, P, M, cy, frontZ) {
        // Bald weathered slate crown with forge-scar & cropped ash-white temple hair
        for (const s of [-1, 1]) {
          w.box(s * (P.headRx - 2), cy - 6, -P.headRz - 1, s * (P.headRx + 1), cy + 3, -1, M.hair);
        }
        w.box(-P.headRx + 2, cy - 6, -P.headRz - 2, P.headRx - 2, cy + 3, -P.headRz + 1, M.hair);
        w.strand([[3, cy + 11, frontZ - 4], [7, cy + 6, frontZ - 1]], M.skinShade, 0.9);
      },
      jaw(w, _P, M, cy, frontZ) {
        // Square-cut disciplined ash-white beard clamped in twin black-iron bands (`铁箍灰白方胡须`)
        w.box(-9, cy - 8, frontZ, 9, cy - 6, frontZ + 3, M.hair);
        w.box(-9, cy - 23, frontZ - 2, 9, cy - 8, frontZ + 3, M.hair);
        // Twin dark-iron beard clamps across the square beard
        for (const bx of [-5, 5]) {
          w.box(bx - 2, cy - 17, frontZ - 2, bx + 2, cy - 15, frontZ + 4, S.darkIron, MAT_METAL);
          w.box(bx - 2, cy - 22, frontZ - 2, bx + 2, cy - 21, frontZ + 4, S.darkIron, MAT_METAL);
        }
      },
    },
  });
}

// 6. Rivervale Halfling (`c7_face_halfling`, vs = 0.0065m)
function buildFaceHalfling(id, ctx) {
  const plaidRed = paint('silk', 0xb83b2b);
  const plaidGold = paint('silk', 0xe0b243);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0065,
    flushMix: 0.36,
    prop: {
      plinthR: 16, plinthD: 12, chestRx: 18, chestRz: 10, shY: 40, neckY: 43, headY: 52,
      headRx: 13, headRy: 14, headRz: 13, jawWidth: 10.5,
      noseStyle: 'button', earStyle: 'slightly_pointed', browThick: 1.8, browArch: 2,
    },
    plinthStone: S.plinthSandstone,
    hooks: {
      torso(w, P, M) {
        // Cheerful green waistcoat lapels + red-and-gold plaid neckerchief knotted at throat (`格纹领巾`)
        for (let deg = 0; deg < 360; deg += 12) {
          const rad = (deg * Math.PI) / 180;
          const sx = Math.sin(rad) * (P.neckRx + 2.8);
          const sz = Math.cos(rad) * (P.neckRz + 2.8);
          const checker = (Math.floor(deg / 24) % 2) === 0 ? plaidRed : plaidGold;
          w.ellipsoid(sx, P.neckY + 1, sz, 1.8, 2.0, 1.8, checker);
        }
        // Neckerchief knot & twin hanging tails on chest
        w.ellipsoid(0, P.shY - 1, P.chestRz + 1, 2.8, 2.4, 2.0, plaidRed);
        w.strand([[-1, P.shY - 2, P.chestRz + 1], [-4, P.shY - 11, P.chestRz + 1]], plaidGold, 1.5);
        w.strand([[1, P.shY - 2, P.chestRz + 1], [4, P.shY - 11, P.chestRz + 1]], plaidRed, 1.5);
        w.box(-2, P.waistY + 6, P.chestRz, 2, P.shY - 12, P.chestRz + 1, M.trim);
      },
      head(w, P, M, cy, frontZ) {
        // Warm smiling upper mouth corners + fluffy clustered chestnut curls (`蓬松栗色卷发`)
        w.set(-5, cy - 5, frontZ, M.lip);
        w.set(5, cy - 5, frontZ, M.lip);
        w.ellipsoid(0, cy + 7, -1, P.headRx + 1.8, 7.5, P.headRz + 1.8, M.hair);
        const curlOffsets = [
          [-8, 9, 6], [-3, 11, 8], [3, 11, 8], [8, 9, 6],
          [-12, 5, 2], [12, 5, 2], [-11, 7, -5], [11, 7, -5],
          [0, 12, 1], [-6, 11, -3], [6, 11, -3], [0, 8, -11],
        ];
        for (const [dx, dy, dz] of curlOffsets) {
          w.ellipsoid(dx, cy + dy, dz, 4.0, 3.4, 4.0, M.hair);
        }
      },
    },
  });
}

// 7. Ironthorn Half-Orc (`c7_face_half_orc`, vs = 0.0080m)
function buildFaceHalfOrc(id, ctx) {
  const scarSkin = paint('plaster', 0xb0bfa3);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.008,
    prop: {
      plinthR: 20, chestRx: 24, chestRz: 13, shY: 44, neckY: 47, headY: 57,
      headRx: 14, headRy: 16, headRz: 14, jawWidth: 13, jawDepthExtra: 3,
      noseStyle: 'broad_ridge', earStyle: 'slightly_pointed', browThick: 3, browArch: -1, browSpan: 7,
    },
    plinthStone: S.plinthBasalt,
    hooks: {
      torso(w, P) {
        // Rugged wolf-pelt fur collar & iron-studded leather harness (`兽皮护肩`)
        for (let deg = 35; deg <= 325; deg += 12) {
          const rad = (deg * Math.PI) / 180;
          w.ellipsoid(
            Math.sin(rad) * (P.neckRx + 5.0),
            P.shY + 2,
            Math.cos(rad) * (P.neckRz + 4.5),
            3.2,
            3.0,
            3.2,
            S.wolfFur
          );
        }
        w.strand([[-14, P.shY + 1, P.chestRz - 1], [12, P.waistY + 4, P.chestRz + 1]], S.darkLeather, 2.2);
      },
      shoulder(w, s, P, _M, shX) {
        w.ellipsoid(s * (shX + 2), P.shY + 2, 0, 6.8, 4.2, 6.8, S.wolfFur);
        w.strand([[s * (shX + 4), P.shY + 4, 0], [s * (shX + 8), P.shY + 9, -1]], S.ivory, 1.3);
      },
      brow(w, s, _P, _M, bx, browY, browZ) {
        if (s < 0) {
          // Pale battle-scar slash across left brow ridge (`眉骨战痕`)
          w.box(bx - 1, browY, browZ + 1, bx, browY + 2, browZ + 2, scarSkin);
        }
      },
      head(w, P, M, cy, frontZ) {
        // Diagonal pale battle-scar continuing above & below left eye + bone-beaded black warrior braids!
        w.strand([[-5, cy + 9, frontZ - 1], [-6, cy + 5, frontZ]], scarSkin, 0.9);
        w.strand([[-7, cy - 2, frontZ], [-8, cy - 5, frontZ - 1]], scarSkin, 0.9);
        w.ellipsoid(0, cy + 8, -3, P.headRx, 7.5, P.headRz, M.hair);
        // High topknot & twin bone-beaded braids (`束骨珠黑发辫`)
        w.strand([[0, cy + 13, -4], [0, cy + 19, -9], [0, cy + 9, -17]], M.hair, 3.0);
        w.ellipsoid(0, cy + 15, -5, 3.4, 2.2, 3.4, S.boneBead);
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * (P.headRx - 1), cy + 3, -5],
              [s * (P.headRx + 1), cy - 8, -6],
              [s * P.headRx, cy - 17, -4],
            ],
            M.hair,
            2.0
          );
          w.ellipsoid(s * (P.headRx + 1), cy - 9, -6, 2.4, 1.8, 2.4, S.boneBead);
        }
      },
      jaw(w, _P, _M, cy, frontZ) {
        // Twin prominent white-jade lower tusks jutting upward from lower mandible (`两枚白玉短獠牙`)!
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * 5, cy - 9, frontZ],
              [s * 5, cy - 5, frontZ + 3],
            ],
            S.ivory,
            1.2
          );
        }
      },
    },
  });
}

// 8. Free Concord Half-Elf (`c7_face_half_elf`, vs = 0.0073m)
function buildFaceHalfElf(id, ctx) {
  const burgundyVelvet = paint('silk', 0x7a1e34);
  const stubbleMat = paint('fur', 0xa87e5e);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0073,
    prop: {
      chestRx: 20, chestRz: 11, headRx: 12.5, headRy: 15, headRz: 13, jawWidth: 9.5,
      noseStyle: 'classic', earStyle: 'half_elven', browThick: 1.8, browArch: 1,
    },
    plinthStone: S.plinthMarble,
    hooks: {
      torso(w, P, M) {
        // Upturned burgundy-and-teal velvet diplomat collar lapels edged in bright gold (`天鹅绒翻领`)
        w.box(-4, P.shY - 5, P.chestRz, 4, P.neckY, P.chestRz + 1, S.linen);
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * 8, P.neckY + 3, 4],
              [s * 5, P.shY - 2, P.chestRz + 1],
              [s * 2, P.shY - 9, P.chestRz + 1],
            ],
            burgundyVelvet,
            2.2
          );
          w.strand(
            [
              [s * 9, P.neckY + 3, 4],
              [s * 6, P.shY - 2, P.chestRz + 2],
            ],
            M.trim,
            0.9,
            MAT_METAL
          );
        }
      },
      head(w, P, M, cy) {
        // Swept warm auburn hair gathered into a silk-ribbon-tied back diplomat queue (`丝带束褐发`)
        w.ellipsoid(0, cy + 7, -2, P.headRx + 1.4, 8.2, P.headRz + 1.4, M.hair);
        w.box(-P.headRx, cy - 4, -P.headRz - 2, P.headRx, cy + 7, -3, M.hair);
        w.box(-3, cy - 6, -P.headRz - 4, 3, cy - 3, -P.headRz - 1, burgundyVelvet);
        w.strand([[0, cy - 5, -P.headRz - 3], [0, cy - 18, -P.headRz - 5]], M.hair, 2.5);
      },
      jaw(w, P, _M, cy, frontZ) {
        // Subtle neatly trimmed diplomat jawline stubble (`微蓄修剪胡茬`)
        w.ellipsoid(0, cy - 11.2, frontZ - 2.0, P.jawWidth * 0.56, 2.2, 3.6, stubbleMat);
      },
    },
  });
}

// 9. Clockwork Rock Gnome (`c7_face_gnome`, vs = 0.0065m)
function buildFaceRockGnome(id, ctx) {
  const silverBlueHair = paint('fur', 0x8fb8de);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0065,
    hairHex: 0x8fb8de,
    browHex: 0x6c96bd,
    prop: {
      plinthR: 16, plinthD: 12, chestRx: 18, chestRz: 10, shY: 40, neckY: 43, headY: 52,
      headRx: 13, headRy: 15, headRz: 13, jawWidth: 9.5, eyeW: 6,
      noseStyle: 'prominent', earStyle: 'broad_gnomish', browThick: 2, browArch: 2,
    },
    plinthStone: S.plinthSlate,
    hooks: {
      torso(w, P) {
        // Artisan leather apron straps & gleaming brass clockwork gear collar clasp (`工匠领扣`)
        w.box(-8, P.waistY + 4, P.chestRz, -5, P.shY + 2, P.chestRz + 1, S.leather);
        w.box(5, P.waistY + 4, P.chestRz, 8, P.shY + 2, P.chestRz + 1, S.leather);
        w.ellipsoid(0, P.shY + 1, P.chestRz + 1, 3.4, 3.4, 1.5, S.brass, MAT_METAL);
        for (let a = 0; a < 8; a += 1) {
          const rad = (a * Math.PI) / 4;
          w.set(Math.round(Math.cos(rad) * 4), P.shY + 1 + Math.round(Math.sin(rad) * 4), P.chestRz + 1, S.gold, MAT_METAL);
        }
      },
      head(w, P, _M, cy, frontZ) {
        // Leather goggle strap + multi-lens brass magnifying goggles pushed onto forehead (`额推多镜片黄铜放大护目镜`)!
        w.box(-P.headRx - 1, cy + 5, -P.headRz - 1, P.headRx + 1, cy + 8, frontZ - 1, S.darkLeather);
        for (const s of [-1, 1]) {
          const gx = s * 5;
          w.ellipsoid(gx, cy + 7, frontZ + 1, 4.0, 4.0, 2.4, S.brass, MAT_METAL);
          w.ellipsoid(gx, cy + 7, frontZ + 2.5, 2.6, 2.6, 1.4, S.cyanGlow, MAT_GLOW);
          // Swing-out secondary jeweler loupe lens on outer hinge!
          w.ellipsoid(gx + s * 4.5, cy + 8, frontZ + 1, 2.2, 2.2, 1.5, S.gold, MAT_METAL);
        }
        // Fluffy upright spiky silver-blue hair tufts (`蓬松翘立银蓝发簇`)
        w.ellipsoid(0, cy + 10, -2, P.headRx + 1, 6.5, P.headRz + 1, silverBlueHair);
        const spikes = [
          [0, 21, 1], [-6, 19, 0], [6, 19, 0], [-10, 16, -3], [10, 16, -3], [-4, 18, -7], [4, 18, -7],
        ];
        for (const [tx, ty, tz] of spikes) {
          w.strand([[tx * 0.4, cy + 10, tz * 0.4 - 1], [tx, cy + ty, tz]], silverBlueHair, 2.6);
        }
      },
      jaw(w, _P, _M, cy, frontZ) {
        // Neat trimmed silver-blue artisan chin goatee tuft
        w.strand([[0, cy - 10, frontZ], [0, cy - 15, frontZ + 2]], silverBlueHair, 1.8);
      },
    },
  });
}

// 10. Saltcave Crystal-Miner Gnome (`c7_face_saltcave_gnome`, vs = 0.0065m)
function buildFaceSaltcaveGnome(id, ctx) {
  const saltAlabaster = 0xcfd4dc;
  const saltShadow = 0xa9b0bc;
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0065,
    skinHex: saltAlabaster,
    skinShadowHex: saltShadow,
    flushMix: 0.12,
    prop: {
      plinthR: 16, plinthD: 12, chestRx: 18, chestRz: 10, shY: 40, neckY: 43, headY: 52,
      headRx: 13, headRy: 15, headRz: 13, jawWidth: 9.5, eyeW: 6,
      noseStyle: 'prominent', earStyle: 'broad_gnomish', browThick: 2, browArch: 1,
    },
    plinthStone: S.plinthSlate,
    hooks: {
      torso(w, P, M) {
        // High buttoned miner dust-shield collar (`防尘护领`) with salt-crystal lantern buckle
        for (let deg = 20; deg <= 340; deg += 10) {
          const rad = (deg * Math.PI) / 180;
          w.box(
            Math.sin(rad) * (P.neckRx + 3.5) - 1,
            P.shY + 1,
            Math.cos(rad) * (P.neckRz + 3.5) - 1,
            Math.sin(rad) * (P.neckRx + 3.5) + 1,
            P.neckY + 5,
            Math.cos(rad) * (P.neckRz + 3.5) + 1,
            M.attire
          );
        }
        for (const by of [P.shY - 4, P.shY, P.neckY + 3]) {
          w.set(3, by, P.chestRz, S.silver, MAT_METAL);
        }
      },
      head(w, P, M, cy, frontZ) {
        // Miner leather-and-brass headband mounted with glowing fluorescent salt-crystal headlamp (`荧光水晶头灯箍`)!
        w.box(-P.headRx - 1, cy + 5, -P.headRz - 1, P.headRx + 1, cy + 8, frontZ - 1, S.darkLeather);
        w.ellipsoid(0, cy + 7, frontZ + 1, 4.2, 4.2, 2.2, S.brass, MAT_METAL);
        w.ellipsoid(0, cy + 7, frontZ + 3, 2.8, 2.8, 2.2, S.cyanGlow, MAT_GLOW);
        // Braided silver-white hair plaits flanking temples (`编细辫胡发`)
        w.ellipsoid(0, cy + 9, -2, P.headRx + 0.8, 7.2, P.headRz + 0.8, M.hair);
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * (P.headRx - 1), cy + 4, -2],
              [s * (P.headRx + 1), cy - 7, 0],
              [s * (P.headRx - 1), cy - 15, 2],
            ],
            M.hair,
            1.7
          );
        }
      },
      jaw(w, _P, M, cy, frontZ) {
        // Fine twin braided chin plaits with brass beads
        for (const s of [-1, 1]) {
          w.strand([[s * 2, cy - 10, frontZ], [s * 3, cy - 17, frontZ + 2]], M.hair, 1.4);
          w.set(s * 3, cy - 15, frontZ + 3, S.brass, MAT_METAL);
        }
      },
    },
  });
}

// 11. Cinder Tiefling (`c7_face_tiefling`, vs = 0.0074m)
function buildFaceTiefling(id, ctx) {
  const hornObsidian = paint('ashlar', 0x241f2b);
  const hornRidge = paint('ashlar', 0x3d3347);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0074,
    prop: {
      chestRx: 20, chestRz: 11, headRx: 12.5, headRy: 15, headRz: 13, jawWidth: 9.5,
      noseStyle: 'classic', earStyle: 'tiefling_pointed', browThick: 2, browArch: 2, browSpan: 7,
    },
    plinthStone: S.obsidian,
    hooks: {
      torso(w, P, M) {
        // High standing dark-gold & abyssal-violet collar (`暗金立领`) with ember ruby brooch
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * 5, P.shY, P.chestRz - 1],
              [s * 10, P.neckY + 6, 0],
              [0, P.neckY + 7, -P.neckRz - 4],
            ],
            M.attire,
            2.1
          );
          w.strand([[s * 5, P.shY, P.chestRz], [s * 10, P.neckY + 6, 1]], S.gold, 1.0, MAT_METAL);
        }
        w.ellipsoid(0, P.shY - 2, P.chestRz + 1, 2.2, 2.8, 1.4, S.emberGlow, MAT_GLOW);
      },
      head(w, P, M, cy, frontZ) {
        // Dark raven hair + twin long sweeping ribbed obsidian horns spiraling backward (`黑曜横棱双长角`)!
        w.ellipsoid(0, cy + 7, -2, P.headRx + 1.2, 8.2, P.headRz + 1.4, M.hair);
        w.box(-P.headRx, cy - 8, -P.headRz - 3, P.headRx, cy + 7, -3, M.hair);
        for (const s of [-1, 1]) {
          const steps = 18;
          let prev = [s * 6, cy + 9, frontZ - 3];
          for (let i = 1; i <= steps; i += 1) {
            const t = i / steps;
            const hx = s * (6 + t * 13 - Math.sin(t * Math.PI) * 1.5);
            const hy = cy + 10 + Math.sin(t * Math.PI * 0.78) * 15 + t * 7;
            const hz = frontZ - 2 - t * 30;
            const r = Math.max(1.1, 3.8 * (1 - t * 0.68));
            const cur = [hx, hy, hz];
            w.strand([prev, cur], i % 2 === 0 ? hornRidge : hornObsidian, r);
            prev = cur;
          }
        }
      },
    },
  });
}

// 12. Ancient-Lineage Dragonborn (`c7_face_dragonborn`, vs = 0.0080m)
function buildFaceDragonborn(id, ctx) {
  const frostBronzeHorn = paint('endgrain', 0xd8c39e);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.008,
    skinSurfaceKind: 'scale',
    irisOverrideHex: 0xeba028, // Fiery amber vertical-slit draconic eyes
    prop: {
      plinthR: 20, chestRx: 24, chestRz: 13, shY: 44, neckY: 47, headY: 57,
      headRx: 13.5, headRy: 15, headRz: 14, jawWidth: 11.5, jawDepthExtra: 12,
      noseStyle: 'draconic', earStyle: 'scaled_frill', browThick: 3, browArch: -1, browSpan: 7,
    },
    plinthStone: S.plinthSlate,
    hooks: {
      torso(w, P, M) {
        // Engraved ancient bronze scale gorget & draconic breastplate
        w.ellipsoid(0, P.shY + 1, 2, P.neckRx + 5.5, 3.5, P.neckRz + 4.5, S.bronze, MAT_METAL);
        w.strand([[-10, P.shY, P.chestRz], [0, P.waistY + 5, P.chestRz + 1], [10, P.shY, P.chestRz]], M.trim, 1.3, MAT_METAL);
      },
      neck(w, P, M) {
        // Layered ventral throat plates (`喉部腹鳞`)
        for (let y = P.neckY - 1; y <= P.headY; y += 3) {
          w.ellipsoid(0, y, P.neckRz, 4.0, 1.2, 1.8, M.trim);
        }
      },
      head(w, _P, M, cy, frontZ) {
        // Swept-back bony crown & multi-tier draconic neck-crest horns (`后掠骨质颈冠棘`)!
        const crestHorns = [
          [[5, 10, -2], [9, 19, -18]],
          [[-5, 10, -2], [-9, 19, -18]],
          [[8, 6, -4], [13, 13, -20]],
          [[-8, 6, -4], [-13, 13, -20]],
          [[0, 12, -3], [0, 20, -17]],
          [[4, 1, -8], [7, 4, -21]],
          [[-4, 1, -8], [-7, 4, -21]],
        ];
        for (const [[x0, y0, z0], [x1, y1, z1]] of crestHorns) {
          w.strand([[x0, cy + y0, frontZ + z0 - 6], [x1, cy + y1, z1]], frostBronzeHorn, 1.8);
        }
        // Armored supraorbital scale plates
        w.strand([[-10, cy + 5, frontZ - 2], [0, cy + 4, frontZ + 1], [10, cy + 5, frontZ - 2]], M.trim, 1.5);
      },
    },
  });
}

// 13. Clifferry Maritime Folk (`c7_face_clifferry_folk`, vs = 0.0073m)
function buildFaceClifferryFolk(id, ctx) {
  const sunBronzeSkin = 0xc49164;
  const sunBronzeShade = 0xa37148;
  const navyCoat = paint('silk', 0x1d3b5c);
  const crimsonCord = paint('silk', 0xb82828);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0073,
    skinHex: sunBronzeSkin,
    skinShadowHex: sunBronzeShade,
    irisOverrideHex: 0x2694c9, // Bright sea-blue eyes (`海蓝明眸`)
    prop: {
      chestRx: 20, chestRz: 11, headRx: 12.5, headRy: 15, headRz: 13, jawWidth: 9.5,
      noseStyle: 'classic', earStyle: 'serrated_long', browThick: 1.8, browArch: 1,
    },
    plinthStone: S.plinthSandstone,
    hooks: {
      torso(w, P) {
        // High windproof mariner standing storm-collar (`防风海员立领`) with brass toggle clasps
        for (let deg = 25; deg <= 335; deg += 10) {
          const rad = (deg * Math.PI) / 180;
          w.box(
            Math.sin(rad) * (P.neckRx + 3.8) - 1,
            P.shY,
            Math.cos(rad) * (P.neckRz + 3.8) - 1,
            Math.sin(rad) * (P.neckRx + 3.8) + 1,
            P.neckY + 5,
            Math.cos(rad) * (P.neckRz + 3.8) + 1,
            navyCoat
          );
        }
        for (const by of [P.shY - 5, P.shY - 1, P.neckY + 2]) {
          w.box(-3, by, P.chestRz, 3, by, P.chestRz + 1, S.brass, MAT_METAL);
        }
      },
      head(w, P, M, cy, frontZ) {
        // Wind-tossed dark chestnut mariner hair + crimson cord headband adorned with white sea-shells (`海贝红绳发带`)!
        w.ellipsoid(0, cy + 8, -2, P.headRx + 1.3, 8.0, P.headRz + 1.3, M.hair);
        w.box(-P.headRx, cy - 6, -P.headRz - 2, P.headRx, cy + 7, -3, M.hair);
        w.box(-P.headRx - 1, cy + 5, -P.headRz - 2, P.headRx + 1, cy + 7, frontZ, crimsonCord);
        // Tied crimson cord tails fluttering at right nape + white sea-shell inlays across brow
        w.strand([[P.headRx, cy + 5, -8], [P.headRx + 5, cy - 4, -19]], crimsonCord, 1.4);
        w.strand([[0, cy + 13, 0], [-2, cy + 18, -5]], M.hair, 2.2);
        for (const sx of [-6, 0, 6]) {
          w.ellipsoid(sx, cy + 6, frontZ + 1, 1.8, 1.5, 1.2, S.shellWhite);
        }
      },
    },
  });
}

// 14. Dawn Lampborn (`c7_face_lampborn`, vs = 0.0073m)
function buildFaceLampborn(id, ctx) {
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0073,
    prop: {
      chestRx: 20, chestRz: 11, headRx: 12.5, headRy: 15, headRz: 13, jawWidth: 9.5,
      noseStyle: 'classic', earStyle: 'round_human', browThick: 1.6, browArch: 1,
    },
    plinthStone: S.plinthMarble,
    hooks: {
      torso(w, P, M) {
        // Ivory-and-burnished-bronze liturgical high collar & lantern sun-pectoral
        w.strand([[-10, P.neckY + 2, 4], [0, P.shY - 6, P.chestRz + 1], [10, P.neckY + 2, 4]], S.bronze, 1.4, MAT_METAL);
        w.ellipsoid(0, P.shY - 3, P.chestRz + 1, 2.8, 2.8, 1.5, S.dawnGlow, MAT_GLOW);
        w.box(-P.chestRx + 2, P.waistY + 4, -P.chestRz - 1, P.chestRx - 2, P.shY + 1, -P.chestRz, M.attire);
      },
      head(w, P, M, cy, frontZ) {
        // Smooth flowing luminous pale-gold hair + ornate openwork bronze tiara + radiant warm-gold brow sigil!
        w.ellipsoid(0, cy + 8, -2, P.headRx + 1.5, 8.4, P.headRz + 1.5, M.hair);
        w.box(-P.headRx - 1, cy - 14, -P.headRz - 3, P.headRx + 1, cy + 8, -3, M.hair);
        for (const s of [-1, 1]) {
          w.strand([[s * (P.headRx - 1), cy + 5, -1], [s * (P.headRx + 1), cy - 13, 1]], M.hair, 2.1);
        }
        // Intricate burnished-bronze tiara crown (`精致铜纹头冠`)
        for (let deg = -110; deg <= 110; deg += 10) {
          const rad = (deg * Math.PI) / 180;
          const tx = Math.sin(rad) * (P.headRx + 0.8);
          const tz = Math.cos(rad) * (P.headRz + 0.8);
          w.box(tx - 1, cy + 6, tz - 1, tx + 1, cy + 8, tz + 1, S.bronze, MAT_METAL);
        }
        for (const [px, ph] of [[0, 21], [-5, 18], [5, 18], [-9, 15], [9, 15]]) {
          w.strand([[px, cy + 7, frontZ + 1 - Math.abs(px) * 0.35], [px, cy + ph, frontZ + 1 - Math.abs(px) * 0.35]], S.gold, 1.1, MAT_METAL);
        }
        // Luminous lantern-flame gem at glabella (`眉心散发明亮暖金灯火色阶光泽`)
        w.ellipsoid(0, cy + 5, frontZ + 1, 1.8, 2.4, 1.4, S.goldGlow, MAT_GLOW);
      },
    },
  });
}

// 15. Frostspine Ridgeborn (`c7_face_ridgeborn`, vs = 0.0082m)
function buildFaceRidgeborn(id, ctx) {
  const mountainTattoo = paint('plaster', 0x1d4b82);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0082,
    skinHex: 0xb7c2cf,
    skinShadowHex: 0x8d9aa8,
    prop: {
      plinthR: 20, chestRx: 25, chestRz: 13, shY: 44, neckY: 47, headY: 57,
      headRx: 14, headRy: 16, headRz: 14, jawWidth: 13,
      noseStyle: 'broad_ridge', earStyle: 'round_human', browThick: 3, browArch: 0, browSpan: 7,
    },
    plinthStone: S.plinthSlate,
    hooks: {
      torso(w, P) {
        // Thick lush white-and-grey snow-wolf fur mantle collar (`雪狼毛领`)
        for (let deg = 25; deg <= 335; deg += 10) {
          const rad = (deg * Math.PI) / 180;
          const fx = Math.sin(rad) * (P.neckRx + 5.8);
          const fz = Math.cos(rad) * (P.neckRz + 5.2);
          const furMat = (deg / 10) % 2 === 0 ? S.whiteFur : S.wolfFur;
          w.ellipsoid(fx, P.shY + 3, fz, 3.8, 3.6, 3.8, furMat);
        }
      },
      shoulder(w, s, P, _M, shX) {
        w.ellipsoid(s * (shX + 2), P.shY + 3, 0, 7.0, 4.4, 7.0, S.whiteFur);
      },
      head(w, P, M, cy, frontZ) {
        // Sculpted high angular cheekbones & deep cobalt-blue natural mountain lithoderm markings (`深蓝天然山纹面绘`)!
        for (const s of [-1, 1]) {
          w.ellipsoid(s * (P.headRx - 2), cy - 1, frontZ - 3.5, 3.6, 3.0, 3.6, M.skin);
          // Angular mountain-peak markings across forehead temples & cheekbones
          w.strand([[0, cy + 12, frontZ - 2], [s * 6, cy + 8, frontZ], [s * 10, cy + 10, frontZ - 3]], mountainTattoo, 1.0);
          w.strand([[s * 5, cy - 2, frontZ - 1], [s * 10, cy - 3, frontZ - 3], [s * 11, cy - 6, frontZ - 5]], mountainTattoo, 1.0);
        }
      },
      jaw(w, _P, _M, cy, frontZ) {
        // Chin ridge cobalt lithoderm stripe
        w.box(-1, cy - 13, frontZ - 2, 1, cy - 9, frontZ + 1, mountainTattoo);
      },
    },
  });
}

// 16. Nimble Catfolk (`c7_face_catfolk`, vs = 0.0073m)
function buildFaceCatfolk(id, ctx) {
  const creamFur = paint('fur', 0xf2e4cc);
  const tabbyStripe = paint('fur', 0x7d4c20);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0073,
    skinSurfaceKind: 'fur',
    irisOverrideHex: 0x39b552, // Vivid emerald-green vertical-slit feline eyes (`翠绿竖瞳`)
    prop: {
      chestRx: 19, chestRz: 10, headRx: 13.5, headRy: 14, headRz: 13, jawWidth: 10,
      noseStyle: 'feline', earStyle: 'top_feline', earTopMounted: true,
      browThick: 1.8, browArch: 1,
    },
    plinthStone: S.plinthSandstone,
    hooks: {
      neck(w, P) {
        // Reddish-brown leather throat collar + gleaming round brass bell (`铃铛皮领`)!
        for (let deg = 0; deg < 360; deg += 15) {
          const rad = (deg * Math.PI) / 180;
          w.box(
            Math.sin(rad) * (P.neckRx + 1.2) - 1,
            P.neckY + 2,
            Math.cos(rad) * (P.neckRz + 1.2) - 1,
            Math.sin(rad) * (P.neckRx + 1.2) + 1,
            P.neckY + 4,
            Math.cos(rad) * (P.neckRz + 1.2) + 1,
            S.russetLeather
          );
        }
        w.ellipsoid(0, P.neckY + 1, P.neckRz + 3, 2.6, 2.6, 2.6, S.gold, MAT_METAL);
        w.box(-1, P.neckY - 1, P.neckRz + 3, 1, P.neckY, P.neckRz + 4, S.darkIron);
      },
      head(w, P, M, cy, frontZ) {
        // Fluffy cheek ruff tufts, forehead M-tabby stripes & three crisp white whiskers per cheek (`粉鼻白须`)!
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * (P.headRx - 1), cy - 1, 0],
              [s * (P.headRx + 4), cy - 3, -1],
              [s * (P.headRx + 2), cy - 6, -2],
            ],
            creamFur,
            2.2
          );
          // Forehead tabby stripes
          w.strand([[s * 2, cy + 6, frontZ - 1], [s * 4, cy + 11, frontZ - 4]], tabbyStripe, 1.0);
          w.strand([[s * 9, cy - 1, frontZ - 4], [s * 13, cy - 2, frontZ - 5]], tabbyStripe, 1.0);
          // Crisp white whiskers sweeping out from muzzle pads
          w.strand([[s * 4, cy - 4, frontZ + 2], [s * 12, cy - 3, frontZ + 1]], S.whiteFur, 0.7);
          w.strand([[s * 4, cy - 5, frontZ + 2], [s * 12, cy - 6, frontZ + 1]], S.whiteFur, 0.7);
        }
        w.ellipsoid(0, cy + 6, -3, P.headRx, 7.5, P.headRz, M.skin);
      },
      jaw(w, _P, _M, cy, frontZ) {
        w.ellipsoid(0, cy - 10, frontZ - 1, 5.0, 2.5, 3.6, creamFur);
      },
    },
  });
}

// 17. Ancient Woodland Giant-Kin (`c7_face_woodland_giant`, vs = 0.0082m)
function buildFaceWoodlandGiant(id, ctx) {
  const barkSkin = paint('timber', 0x8d826c);
  const barkShade = paint('timber', 0x6b614e);
  const russetNose = paint('plaster', 0xa66e58);
  return buildPortraitBustRig(id, ctx, {
    vs: 0.0082,
    prop: {
      plinthR: 20, chestRx: 25, chestRz: 13, shY: 44, neckY: 47, headY: 57,
      headRx: 14.5, headRy: 16, headRz: 14, jawWidth: 12.5, jawDropExtra: 10,
      noseStyle: 'bulbous', earStyle: 'droop_furred', browThick: 3, browArch: 0, browSpan: 8,
    },
    plinthStone: S.plinthMoss,
    hooks: {
      torso(w, P) {
        // Woven living-vine & ancient bark collar mantle (`藤木肩甲`)
        for (let deg = 30; deg <= 330; deg += 12) {
          const rad = (deg * Math.PI) / 180;
          w.ellipsoid(
            Math.sin(rad) * (P.neckRx + 5.2),
            P.shY + 2,
            Math.cos(rad) * (P.neckRz + 4.8),
            3.2,
            2.8,
            3.2,
            (deg / 12) % 2 === 0 ? S.barkWood : S.freshMoss
          );
        }
      },
      shoulder(w, s, P, _M, shX) {
        w.ellipsoid(s * (shX + 2), P.shY + 3, 0, 7.0, 4.2, 7.0, S.barkWood);
        w.strand([[s * shX, P.shY + 5, -4], [s * (shX + 5), P.shY + 2, 4]], S.freshMoss, 1.6);
      },
      brow(w, s, _P, _M, bx, browY, browZ) {
        // Long overhanging mossy-green eyebrows (`苔绿长眉`)
        w.strand([[bx, browY + 1, browZ + 1], [bx + s * 6, browY - 1, browZ]], S.freshMoss, 1.6);
      },
      head(w, P, _M, cy, frontZ) {
        // Ancient bark-textured temples/forehead, warm russet nose tip, mossy hair & sprouting twig-antler crown with spring buds!
        for (const s of [-1, 1]) {
          w.ellipsoid(s * (P.headRx - 2), cy + 2, -2, 3.5, 8.0, 7.0, barkSkin);
        }
        w.ellipsoid(0, cy - 3.5, frontZ + 2.8, 3.6, 2.6, 2.9, russetNose);
        w.ellipsoid(0, cy + 8, -2, P.headRx + 1.5, 8.2, P.headRz + 1.5, S.freshMoss);
        w.box(-P.headRx, cy - 8, -P.headRz - 3, P.headRx, cy + 8, -3, barkShade);
        // Sprouting living twig-branch crown (`头生新芽小枝角冠`)
        for (const s of [-1, 1]) {
          w.strand(
            [
              [s * 7, cy + 10, frontZ - 4],
              [s * 12, cy + 17, frontZ - 6],
              [s * 15, cy + 23, frontZ - 8],
            ],
            S.barkWood,
            1.8
          );
          w.strand([[s * 12, cy + 17, frontZ - 6], [s * 9, cy + 22, frontZ - 4]], S.barkWood, 1.3);
          // Fresh spring-green leaf buds sprouting along the branch tips
          w.ellipsoid(s * 15, cy + 24, frontZ - 8, 2.2, 1.8, 2.2, S.springBud);
          w.ellipsoid(s * 9, cy + 23, frontZ - 4, 2.0, 1.6, 2.0, S.springBud);
        }
      },
      jaw(w, _P, _M, cy, frontZ) {
        // Lush mossy-green chin beard interwoven with bark & tiny leaf sprouts (`苔绿胡须`)
        w.ellipsoid(0, cy - 12, frontZ - 1, 10.5, 5.2, 5.2, S.freshMoss);
        w.strand([[-4, cy - 12, frontZ + 1], [-3, cy - 20, frontZ + 1]], S.freshMoss, 2.4);
        w.strand([[4, cy - 12, frontZ + 1], [3, cy - 20, frontZ + 1]], S.freshMoss, 2.4);
        w.strand([[0, cy - 12, frontZ + 2], [0, cy - 22, frontZ + 2]], S.freshMoss, 2.6);
        w.ellipsoid(2, cy - 18, frontZ + 3, 1.6, 1.4, 1.4, S.springBud);
      },
    },
  });
}

/* ============================================================================
 * Whole-Pack 17/17 V3 Configuration Table & Entry Upgrader
 * ========================================================================== */

export const RACE_FACIAL_V3_CONFIGS = Object.freeze({
  c7_face_human: { vs: 0.0074, span: [59, 88, 41], headRz: 13, eyeW: 5, build: buildFaceHuman },
  c7_face_elf: { vs: 0.0072, span: [61, 88, 35], headRz: 13, eyeW: 5, build: buildFaceElf },
  c7_face_drow: { vs: 0.0072, span: [59, 88, 35], headRz: 13, eyeW: 5, build: buildFaceDrow },
  c7_face_dwarf: { vs: 0.0076, span: [67, 86, 38], headRz: 14, eyeW: 5, build: buildFaceDwarf },
  c7_face_duergar: { vs: 0.0076, span: [67, 86, 37], headRz: 14, eyeW: 5, build: buildFaceGreyDwarf },
  c7_face_halfling: { vs: 0.0065, span: [53, 83, 34], headRz: 13, eyeW: 5, build: buildFaceHalfling },
  c7_face_half_orc: { vs: 0.008, span: [69, 95, 41], headRz: 14, eyeW: 5, build: buildFaceHalfOrc },
  c7_face_half_elf: { vs: 0.0073, span: [57, 88, 40], headRz: 13, eyeW: 5, build: buildFaceHalfElf },
  c7_face_gnome: { vs: 0.0065, span: [53, 91, 36], headRz: 13, eyeW: 6, build: buildFaceRockGnome },
  c7_face_saltcave_gnome: { vs: 0.0065, span: [53, 84, 35], headRz: 13, eyeW: 6, build: buildFaceSaltcaveGnome },
  c7_face_tiefling: { vs: 0.0074, span: [57, 104, 40], headRz: 13, eyeW: 5, build: buildFaceTiefling },
  c7_face_dragonborn: { vs: 0.008, span: [65, 94, 50], headRz: 14, eyeW: 5, build: buildFaceDragonborn },
  c7_face_clifferry_folk: { vs: 0.0073, span: [57, 92, 40], headRz: 13, eyeW: 5, build: buildFaceClifferryFolk },
  c7_face_lampborn: { vs: 0.0073, span: [57, 94, 36], headRz: 13, eyeW: 5, build: buildFaceLampborn },
  c7_face_ridgeborn: { vs: 0.0082, span: [71, 90, 37], headRz: 14, eyeW: 5, build: buildFaceRidgeborn },
  c7_face_catfolk: { vs: 0.0073, span: [55, 96, 35], headRz: 13, eyeW: 5, build: buildFaceCatfolk },
  c7_face_woodland_giant: { vs: 0.0082, span: [71, 98, 38], headRz: 14, eyeW: 5, build: buildFaceWoodlandGiant },
});

function buildRaceEyeSockets(id, cfg, eyeProfile) {
  const eyeX = 5;
  const eyeW = cfg.eyeW ?? 5;
  const eyLocal = 16; // headCenterOffset (15) + eyeYOffset (1) relative to head pivot [0, P.headY, 0]
  const ez = Math.round(cfg.headRz ?? 13) - 1;
  return Object.freeze(
    [-1, 1].map((s) => {
      const exInner = s * Math.max(3, eyeX - 2);
      const exOuter = s * (eyeX + eyeW - 2);
      const xa = Math.min(exInner, exOuter);
      const xb = Math.max(exInner, exOuter);
      // Head-bone local metres: voxel index i spans [i, i + 1] * vs, so max edges add one voxel.
      const toM = (v) => Number((v * cfg.vs).toFixed(6));
      const min = Object.freeze([toM(xa), toM(eyLocal - 1), toM(ez - 1)]);
      const max = Object.freeze([toM(xb + 1), toM(eyLocal + 2), toM(ez + 1)]);
      return Object.freeze({
        side: s < 0 ? 'L' : 'R',
        bone: 'head',
        bounds: Object.freeze({ min, max }),
        center: Object.freeze(min.map((v, i) => Number(((v + max[i]) * 0.5).toFixed(6)))),
        facing: Object.freeze([0, 0, 1]),
        voxelSize: cfg.vs,
        pupilShape: eyeProfile.pupilShape,
        irisHex: eyeProfile.irisHex,
        eyelidHex: eyeProfile.eyelidHex,
        nocturnal: eyeProfile.nocturnal,
      });
    })
  );
}

export const RACE_FACIAL_EYE_METADATA = Object.freeze(
  Object.fromEntries(
    Object.entries(RACE_FACIAL_V3_CONFIGS).map(([id, cfg]) => {
      const spec = SPEC_BY_ID.get(id);
      const eyeProfile = RACE_EYE_PROFILES[id] || buildRaceEyeProfile(spec);
      const eyeSockets = buildRaceEyeSockets(id, cfg, eyeProfile);
      return [id, Object.freeze({ eyeProfile, eyeSockets })];
    })
  )
);

export function buildRaceFacialBustV3(id, ctx = {}) {
  const cfg = RACE_FACIAL_V3_CONFIGS[id];
  if (!cfg) {
    throw new Error(`Unknown Race Facial Expression V3 asset id: ${id}`);
  }
  return cfg.build(id, ctx);
}

export function upgradeRaceFacialEntry(entry) {
  const cfg = RACE_FACIAL_V3_CONFIGS[entry.id];
  if (!cfg) return entry;
  const upgraded = upgrade(entry, cfg.build, cfg.vs, cfg.span);
  const eyeMeta = RACE_FACIAL_EYE_METADATA[entry.id];
  if (!eyeMeta) return upgraded;
  return Object.freeze({
    ...upgraded,
    eyeProfile: eyeMeta.eyeProfile,
    eyeSockets: eyeMeta.eyeSockets,
    creatureMeta: Object.freeze({
      ...(upgraded.creatureMeta || {}),
      eyeProfile: eyeMeta.eyeProfile,
      eyeSockets: eyeMeta.eyeSockets,
    }),
    facialExpressionMeta: Object.freeze({
      ...(upgraded.facialExpressionMeta || {}),
      eyeProfile: eyeMeta.eyeProfile,
      eyeSockets: eyeMeta.eyeSockets,
    }),
  });
}
