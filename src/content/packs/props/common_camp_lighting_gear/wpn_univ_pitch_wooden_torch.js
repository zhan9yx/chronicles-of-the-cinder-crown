import { finish, grid } from '../../../../core/VoxelV3SurfaceCraft.js';

export const ITEM_ID = 'wpn_univ_pitch_wooden_torch';
export const VOXEL_SIZE = 0.008;

const CANONICAL_MATERIAL_KEYS = ['timber', 'fabric', 'glaze'];
const STANDARD_ID = 'weapon.staff';

function hash3(x, y, z) {
  let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(z, 2147483647);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

function clampByte(v) {
  return Math.max(0, Math.min(255, Math.round(v)));
}

function mixHex(a, b, t) {
  const k = Math.max(0, Math.min(1, t));
  const ar = (a >>> 16) & 0xff, ag = (a >>> 8) & 0xff, ab = a & 0xff;
  const br = (b >>> 16) & 0xff, bg = (b >>> 8) & 0xff, bb = b & 0xff;
  return (clampByte(ar + (br - ar) * k) << 16)
    | (clampByte(ag + (bg - ag) * k) << 8)
    | clampByte(ab + (bb - ab) * k);
}

function jitterHex(hex, amount, n) {
  const d = Math.round((n - 0.5) * 2 * amount);
  const r = clampByte(((hex >>> 16) & 0xff) + d);
  const g = clampByte(((hex >>> 8) & 0xff) + Math.round(d * 0.92));
  const b = clampByte((hex & 0xff) + Math.round(d * 0.85));
  return (r << 16) | (g << 8) | b;
}

function makePitchTorchGrid() {
  const dimX = 17;
  const dimY = 68; // 68 * 0.008 = 0.544m (target 0.54m, allowed [0.5022, 0.5778])
  const dimZ = 17;
  const cx = 8;
  const cz = 8;

  const g = grid(dimX, dimY, dimZ, VOXEL_SIZE);

  const woodDark = 0x4b311d;
  const woodMid = 0x6c482c;
  const woodLight = 0x8b623d;
  const knotDark = 0x3b2415;

  const linenDark = 0x7c6a51;
  const linenMid = 0x9b8768;
  const linenLight = 0xb5a281;

  const pitchBlack = 0x1e1917;
  const pitchAmber = 0x3a2a1e;
  const pitchGloss = 0x4d3726;

  // Tapered knotted wooden torch shaft from y = 0 to y = 55
  for (let y = 0; y <= 55; y++) {
    const t = y / 55;
    // Slight natural organic bend
    const bendX = Math.sin(t * Math.PI * 1.15) * 0.45;
    const bendZ = Math.cos(t * Math.PI * 1.6) * 0.28;
    // Subtle taper: narrower handle base, thicker flared torch neck under rag head
    let radius = 1.75 + t * 1.15;
    if (y <= 3) radius = 1.85 - (3 - y) * 0.22; // chamfered pommel tip
    if (y >= 41) radius += (y - 41) * 0.14; // flare into head socket
    // Bark knots
    const knot1 = Math.exp(-((y - 14) ** 2) / 6.0) * 0.42;
    const knot2 = Math.exp(-((y - 31) ** 2) / 5.0) * 0.36;

    const rMax = Math.ceil(radius + 1.2);
    for (let z = Math.floor(cz - rMax); z <= Math.ceil(cz + rMax); z++) {
      for (let x = Math.floor(cx - rMax); x <= Math.ceil(cx + rMax); x++) {
        if (x < 0 || x >= dimX || z < 0 || z >= dimZ) continue;
        const dx = x - (cx + bendX);
        const dz = z - (cz + bendZ);
        const ang = Math.atan2(dz, dx);
        const dist = Math.hypot(dx, dz);

        const barkGroove = Math.sin(ang * 5 + y * 0.18) * 0.18 + (hash3(x, Math.floor(y / 2), z) - 0.5) * 0.16;
        const kBump = (knot1 * Math.max(0, Math.cos(ang - 0.6))) + (knot2 * Math.max(0, Math.cos(ang + 2.1)));
        const localR = radius + barkGroove + kBump;

        if (dist <= localR) {
          const n = hash3(x, y, z);
          const grain = (Math.sin(ang * 7 + y * 0.22) * 0.5 + 0.5) * 0.65 + n * 0.35;
          let hex = grain < 0.38 ? mixHex(woodDark, woodMid, grain / 0.38) : mixHex(woodMid, woodLight, (grain - 0.38) / 0.62);
          if (kBump > 0.22) hex = mixHex(hex, knotDark, 0.55);
          if (y <= 1) hex = mixHex(hex, woodDark, 0.4);
          // Scorched/resin-darkened upper wood just below rag wrap
          if (y >= 42) hex = mixHex(hex, pitchAmber, (y - 42) / 14 * 0.55);
          g.set(x, y, z, jitterHex(hex, 12, n), 'timber');
        }
      }
    }
  }

  // Binding twine collar right below the rag wrap (y = 44..46)
  for (let y = 44; y <= 46; y++) {
    const t = y / 55;
    const bendX = Math.sin(t * Math.PI * 1.15) * 0.45;
    const bendZ = Math.cos(t * Math.PI * 1.6) * 0.28;
    const r = 3.15 + (y - 44) * 0.18;
    for (let z = 2; z < dimZ - 2; z++) {
      for (let x = 2; x < dimX - 2; x++) {
        const dx = x - (cx + bendX);
        const dz = z - (cz + bendZ);
        const dist = Math.hypot(dx, dz);
        if (dist >= r - 1.15 && dist <= r) {
          const n = hash3(x, y, z);
          const ang = Math.atan2(dz, dx);
          const cord = Math.sin(y * 2.8 + ang * 2.0) * 0.5 + 0.5;
          const hex = mixHex(linenDark, linenMid, cord * 0.8 + n * 0.2);
          g.set(x, y, z, jitterHex(hex, 10, n), 'fabric');
        }
      }
    }
  }

  // Layered spiral linen rags wrapped around the upper head (y = 46..67)
  // Lower section shows dry-to-amber linen wraps; upper crown coated in dark glossy pine pitch (glaze)
  // ZERO static flame voxels — unlit soaked torch head
  for (let y = 46; y <= 67; y++) {
    const u = (y - 46) / 21; // 0 at base of wrap, 1 at top crown
    const bendX = Math.sin((Math.min(y, 55) / 55) * Math.PI * 1.15) * 0.45;
    const bendZ = Math.cos((Math.min(y, 55) / 55) * Math.PI * 1.6) * 0.28;

    // Bulging bulb silhouette that tapers gently into a rough folded crown at y=67
    let baseR;
    if (u < 0.35) {
      baseR = 3.25 + (u / 0.35) * 2.15;
    } else if (u < 0.78) {
      baseR = 5.4 + Math.sin(((u - 0.35) / 0.43) * Math.PI) * 0.45;
    } else {
      const topT = (u - 0.78) / 0.22;
      baseR = 5.35 * (1 - topT * 0.52);
    }

    const rScan = Math.ceil(baseR + 1.5);
    for (let z = Math.floor(cz - rScan); z <= Math.ceil(cz + rScan); z++) {
      for (let x = Math.floor(cx - rScan); x <= Math.ceil(cx + rScan); x++) {
        if (x < 0 || x >= dimX || z < 0 || z >= dimZ) continue;
        const dx = x - (cx + bendX);
        const dz = z - (cz + bendZ);
        const dist = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);

        // Spiral rag overlap ridge
        const spiralPhase = (y * 0.72 + ang * 1.45) % (Math.PI * 2);
        const spiralRidge = Math.sin(spiralPhase) * 0.38;
        // Asymmetric torn cloth folds near the crown
        const crownFold = u > 0.72 ? Math.sin(ang * 3 + u * 4.5) * 0.42 : 0;
        const outerR = baseR + spiralRidge + crownFold;

        if (dist <= outerR) {
          // Hollow recessed wick dimple in the very top center for realistic wrapped cloth end
          if (y >= 64 && dist < 1.25 - (67 - y) * 0.35) continue;

          const n = hash3(x, y, z);
          const isDrip = Math.sin(ang * 4.0 + 0.7) > 0.32 && u > 0.26 + Math.sin(ang * 3) * 0.08;
          const isPitchZone = u >= 0.56 || (u >= 0.42 && Math.sin(ang * 2.0 + y * 0.3) > -0.15) || isDrip;

          if (isPitchZone && dist >= outerR - 1.7) {
            // Glossy dark pine-pitch resin coating ('glaze', NEVER 'oil')
            const dripShine = (n * 0.65 + (Math.sin(ang * 3 + y * 0.4) * 0.5 + 0.5) * 0.35);
            let hex = dripShine < 0.55
              ? mixHex(pitchBlack, pitchAmber, dripShine / 0.55)
              : mixHex(pitchAmber, pitchGloss, (dripShine - 0.55) / 0.45);
            // Slightly warmer amber pitch near the lower drip line
            if (u < 0.52) hex = mixHex(hex, pitchGloss, 0.45);
            g.set(x, y, z, jitterHex(hex, 8, n), 'glaze');
          } else {
            // Layered spiral linen rag ('fabric')
            const foldTone = Math.sin(spiralPhase) * 0.5 + 0.5;
            let hex = foldTone < 0.45
              ? mixHex(linenDark, linenMid, foldTone / 0.45)
              : mixHex(linenMid, linenLight, (foldTone - 0.45) / 0.55);
            // Pitch seepage staining on fabric near the soaked crown
            const stain = Math.max(0, (u - 0.25) / 0.65) * 0.55;
            hex = mixHex(hex, pitchAmber, stain);
            g.set(x, y, z, jitterHex(hex, 11, n), 'fabric');
          }
        }
      }
    }
  }

  // Two short dark pitch drips running slightly down the rag folds
  const dripSpecs = [
    { ang: 0.9, yTop: 55, yBot: 48 },
    { ang: -2.1, yTop: 56, yBot: 49 },
    { ang: 2.6, yTop: 54, yBot: 50 },
  ];
  for (const d of dripSpecs) {
    for (let y = d.yBot; y <= d.yTop; y++) {
      const u = (y - 46) / 21;
      const r = (u < 0.35 ? 3.25 + (u / 0.35) * 2.15 : 5.4) + 0.35;
      const x = Math.round(cx + Math.cos(d.ang) * r);
      const z = Math.round(cz + Math.sin(d.ang) * r);
      if (x >= 0 && x < dimX && z >= 0 && z < dimZ) {
        g.set(x, y, z, jitterHex(y === d.yBot ? pitchGloss : pitchAmber, 7, hash3(x, y, z)), 'glaze');
      }
    }
  }

  if (typeof g.pruneFloatingVoxels === "function") g.pruneFloatingVoxels();
  return g;
}

function downsample2x(src) {
  const dimX = Math.max(1, Math.ceil(src.dimX / 2));
  const dimY = Math.max(1, Math.ceil(src.dimY / 2));
  const dimZ = Math.max(1, Math.ceil(src.dimZ / 2));
  const dst = grid(dimX, dimY, dimZ, src.voxelSizeMeters * 2);

  for (let y = 0; y < dimY; y++) {
    for (let z = 0; z < dimZ; z++) {
      for (let x = 0; x < dimX; x++) {
        let best = 0;
        let bestSlot = 0;
        for (let dy = 0; dy < 2; dy++) {
          const sy = y * 2 + dy;
          if (sy >= src.dimY) continue;
          for (let dz = 0; dz < 2; dz++) {
            const sz = z * 2 + dz;
            if (sz >= src.dimZ) continue;
            for (let dx = 0; dx < 2; dx++) {
              const sx = x * 2 + dx;
              if (sx >= src.dimX) continue;
              const v = src.cells[sx + sy * src._strideY + sz * src._strideZ];
              const slot = v >>> 24;
              if (v && slot > 0 && (!best || slot > bestSlot)) {
                best = v;
                bestSlot = slot;
              }
            }
          }
        }
        if (best) {
          dst.set(x, y, z, best & 0xffffff, src.materialKeys[bestSlot - 1]);
        }
      }
    }
  }
  if (typeof dst.pruneFloatingVoxels === "function") dst.pruneFloatingVoxels();
  return dst;
}

function buildTorch(opts = {}) {
  const lodLevel = opts?.lodLevel ?? 0;
  let g = makePitchTorchGrid();
  if (lodLevel >= 1) g = downsample2x(g);
  const finishCtx = lodLevel >= 1 ? { ...opts, lodLevel: 0, lod: 0 } : opts;
  return finish(ITEM_ID, g, finishCtx);
}

export const weaponMeta = {
  standardId: STANDARD_ID,
  weaponClass: 'wand',
  attackClass: 'wand',
  gripMode: 'one_hand',
  delivery: 'physical',
  gripDiameterMeters: 0.034,
  lengthMeters: 0.544,
  gripSocket: {
    position: [0, 0.16, 0],
    rotation: [0, 0, 0, 1],
  },
  castOrigin: [0, 0.544, 0],
  tipPoint: [0, 0.544, 0],
  unlitDefault: true,
};

export const furnishingMeta = {
  id: ITEM_ID,
  standardId: STANDARD_ID,
  category: 'weapon_tool',
  subKind: 'lighting',
  displayNameZh: '浸脂粗木火把',
  displayNameEn: 'Pitch-Soaked Wooden Torch',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  dimensionsM: [0.136, 0.544, 0.136],
  oilRemappedToGlaze: true,
  unlitDefault: true,
};

export const atomicSpec = {
  item: {
    mounts: ['hand_right', 'hand_left', 'wall_sconce', 'floor_rest'],
    tags: ['common_everyday', 'lighting', 'torch', 'unlit', 'pitch_resin', 'camp_gear'],
  },
};

export function build(idOrOpts, maybeOpts) {
  const opts = typeof idOrOpts === 'string' ? (maybeOpts || {}) : (idOrOpts || {});
  return buildTorch(opts);
}

export function buildVisual(opts = {}) {
  return buildTorch(opts);
}

export function createInstance(opts = {}) {
  return {
    id: ITEM_ID,
    entry,
    visual: buildVisual(opts),
    weaponMeta,
    furnishingMeta,
  };
}

export const entry = {
  id: ITEM_ID,
  category: 'weapon_tool',
  standardId: STANDARD_ID,
  subKind: 'lighting',
  displayNameZh: '浸脂粗木火把',
  displayNameEn: 'Pitch-Soaked Wooden Torch',
  voxelPitchM: VOXEL_SIZE,
  materialKeys: CANONICAL_MATERIAL_KEYS,
  weaponMeta,
  furnishingMeta,
  atomicSpec,
  build,
  buildVisual,
  createInstance,
};

export const ENTRIES = [entry];
export default entry;
