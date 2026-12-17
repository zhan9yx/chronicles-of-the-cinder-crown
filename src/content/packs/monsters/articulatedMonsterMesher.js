/**
 * @file src/content/packs/monsters/articulatedMonsterMesher.js
 * V2 Sculpted Organic Micro-Voxel & Multi-Joint Articulated Mesher powered by
 * `VoxelCraftKernel` (26-neighbor Baked Vertex AO, `sculptTaperedSpine`,
 * `sculptThinMembrane`, `sculptTaperedBlade`) for `pack_c2_monsters_isekai_ecology`.
 *
 * Guarantees:
 * - Zero top-level mesh creation and zero external Three.js runtime dependency.
 * - 100% non-smooth micro-voxel sculpting with 26-neighbor 4-corner Baked Vertex AO.
 * - Grounded feet/base contact plane at y = 0 around pivot (0, 0, 0) with 0 floating voxels.
 * - Full backward compatibility with multi-joint hierarchy (`joints`, `children`, `animate`).
 */

import {
  VoxelCraftGrid,
  lerpColorHex,
  shadeColorHex,
} from '../../../core/VoxelCraftKernel.js';

export const MONSTER_SHARED_MATERIAL_KEYS = Object.freeze([
  'voxel_creature_matte_skin',
  'voxel_creature_emissive_core',
]);

export const TINT_CHANNEL_CODES = Object.freeze({
  fixed: 0,
  primary: 1,
  secondary: 2,
});

const MAT_SKIN = MONSTER_SHARED_MATERIAL_KEYS[0];
const MAT_EMISSIVE = MONSTER_SHARED_MATERIAL_KEYS[1];

const _craftBoundsCache = new Map();
let _visualScopeSeq = 0;

function cleanZero(n) {
  const rounded = Math.round(n * 1e6) / 1e6;
  return rounded === 0 ? 0 : rounded;
}

function modulateHexColor(hex, factor = 1) {
  if (factor === 1) return hex >>> 0;
  const r = Math.max(4, Math.min(255, Math.round(((hex >>> 16) & 0xff) * factor)));
  const g = Math.max(4, Math.min(255, Math.round(((hex >>> 8) & 0xff) * factor)));
  const b = Math.max(4, Math.min(255, Math.round((hex & 0xff) * factor)));
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function stampDualEyes(g, cx, y, z, halfGap, scleraHex, pupilHex, emissive = true) {
  g.set(cx - halfGap, y, z, pupilHex, emissive ? MAT_EMISSIVE : MAT_SKIN);
  g.set(cx - halfGap - 1, y, z, scleraHex, MAT_SKIN);
  g.set(cx + halfGap, y, z, pupilHex, emissive ? MAT_EMISSIVE : MAT_SKIN);
  g.set(cx + halfGap + 1, y, z, scleraHex, MAT_SKIN);
}

function sculptBentLimb(g, joints, topHex, botHex, clawHex) {
  g.sculptTaperedSpine(
    joints.map((pt, idx) => ({
      ...pt,
      color: lerpColorHex(topHex, botHex, idx / Math.max(1, joints.length - 1)),
    })),
    { matKey: MAT_SKIN, stepsPerSeg: 10 }
  );
  const foot = joints[joints.length - 1];
  g.box(foot.x - 1, 0, foot.z - 1, foot.x + 1, 1, foot.z + 2, botHex, MAT_SKIN);
  g.set(foot.x - 1, 0, foot.z + 3, clawHex, MAT_SKIN);
  g.set(foot.x + 1, 0, foot.z + 3, clawHex, MAT_SKIN);
}

/**
 * Builds the V2 organic high-precision `VoxelCraftGrid` for each of the 14 iconic
 * labyrinth ecology monsters & bosses, hitting 2,000-7,200 Baked-AO vertices.
 */
export function buildMonsterCraftGrid(spec, options = {}) {
  const vs = Number(options.voxelSizeMeters ?? spec.voxelSizeMeters);
  const raw = _buildRawMonsterCraftGrid(spec, { ...options, voxelSizeMeters: vs * 0.5 });
  const out = raw.downsample(2);
  out.voxelSizeMeters = vs;
  out.pruneFloatingVoxels({ policy: 'ground' });
  return out;
}

function _buildRawMonsterCraftGrid(spec, options = {}) {
  const vs = Number(options.voxelSizeMeters ?? spec.voxelSizeMeters);
  const cf = typeof options.colorFactor === 'number' ? options.colorFactor : 1;
  const tint = (hex) => modulateHexColor(hex, cf);

  switch (spec.id) {
    case 'c2_mon_colonial_living_plate_armor': {
      const g = new VoxelCraftGrid(44, 48, 44, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 22;
      const cz = 20;
      // Articulated steel sabatons, greaves & knee poleyns
      for (const side of [-1, 1]) {
        const lx = cx + side * 4;
        sculptBentLimb(
          g,
          [
            { x: lx, y: 18, z: cz, rx: 2.6, ry: 2.4, rz: 2.6 },
            { x: lx + side * 0.5, y: 10, z: cz + 1, rx: 2.3, ry: 2.2, rz: 2.4 },
            { x: lx, y: 2, z: cz, rx: 2.2, ry: 2.0, rz: 2.6 },
          ],
          tint(0x94a3b8),
          tint(0x475569),
          tint(0x334155)
        );
        g.box(lx - 2, 9, cz + 2, lx + 2, 11, cz + 3, tint(0xcbd5e1), MAT_SKIN);
      }
      // Fluted gothic cuirass + glowing colonial mollusk muscle tendrils in waist/shoulder gaps
      g.sculptTaperedSpine(
        [
          { x: cx, y: 17, z: cz, rx: 5.5, ry: 2.8, rz: 4.0, color: tint(0x475569) },
          { x: cx, y: 22, z: cz, rx: 4.6, ry: 2.4, rz: 3.6, color: tint(0xf59e0b) },
          { x: cx, y: 28, z: cz + 0.5, rx: 6.8, ry: 4.2, rz: 4.8, color: tint(0xcbd5e1) },
          { x: cx, y: 33, z: cz, rx: 5.8, ry: 2.6, rz: 4.2, color: tint(0x94a3b8) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      // Glowing amber-orange colonial adductor muscle strands peeking between plates
      for (let ty = 20; ty <= 23; ty += 1) {
        g.box(cx - 4, ty, cz - 3, cx + 4, ty, cz + 4, tint(0xf59e0b), MAT_EMISSIVE);
      }
      g.box(cx - 2, 26, cz + 4, cx + 2, 31, cz + 5, tint(0xd97706), MAT_SKIN);
      // Visored knight greathelm, crimson horsehair crest & glowing mollusk eye-slit
      g.ellipsoid(cx, 38, cz + 0.5, 4.2, 4.6, 4.5, tint(0x94a3b8), MAT_SKIN);
      g.box(cx - 3, 36, cz + 4, cx + 3, 39, cz + 5, tint(0x64748b), MAT_SKIN);
      g.box(cx - 2, 38, cz + 5, cx + 2, 38, cz + 5, tint(0xfbbf24), MAT_EMISSIVE);
      g.sculptThinMembrane(
        { x: cx, y: 42, z: cz + 2 },
        { x: cx, y: 46, z: cz - 3 },
        { x: cx, y: 37, z: cz - 6 },
        { color: tint(0x991b1b), edgeColor: tint(0xdc2626), matKey: MAT_SKIN, steps: 20 }
      );
      // Left arm + beveled heater tower shield
      g.sculptTaperedSpine(
        [
          { x: cx - 8, y: 32, z: cz, rx: 3.0, ry: 2.8, rz: 3.0, color: tint(0xcbd5e1) },
          { x: cx - 10, y: 24, z: cz + 2, rx: 2.2, ry: 2.2, rz: 2.2, color: tint(0x64748b) },
          { x: cx - 10, y: 18, z: cz + 5, rx: 2.0, ry: 2.0, rz: 2.2, color: tint(0x475569) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 10 }
      );
      g.box(cx - 13, 12, cz + 2, cx - 12, 29, cz + 11, tint(0x334155), MAT_SKIN);
      g.box(cx - 14, 15, cz + 4, cx - 13, 26, cz + 9, tint(0xd97706), MAT_SKIN);
      // Right arm + fullered steel broadsword
      g.sculptTaperedSpine(
        [
          { x: cx + 8, y: 32, z: cz, rx: 3.0, ry: 2.8, rz: 3.0, color: tint(0xcbd5e1) },
          { x: cx + 10, y: 24, z: cz + 2, rx: 2.2, ry: 2.2, rz: 2.2, color: tint(0x64748b) },
          { x: cx + 10, y: 18, z: cz + 6, rx: 2.0, ry: 2.0, rz: 2.2, color: tint(0x475569) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 10 }
      );
      g.box(cx + 8, 21, cz + 7, cx + 12, 22, cz + 8, tint(0xd97706), MAT_SKIN);
      g.sculptTaperedBlade({
        cx: cx + 10,
        cz: cz + 8,
        yStart: 22,
        yTip: 43,
        baseHalfW: 2,
        edgeColor: tint(0xf1f5f9),
        coreColor: tint(0xcbd5e1),
        fullerColor: tint(0x64748b),
        matKey: MAT_SKIN,
      });
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_shrieking_abyss_mandrake': {
      const g = new VoxelCraftGrid(40, 46, 40, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 20;
      const cz = 20;
      // Twisted forked taproot legs & rootlet tendrils anchored at y=0
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 3, y: 12, z: cz, rx: 2.8, ry: 2.5, rz: 2.8, color: tint(0xb45309) },
            { x: cx + side * 4.5, y: 5, z: cz + 1, rx: 2.1, ry: 2.0, rz: 2.1, color: tint(0x92400e) },
            { x: cx + side * 6, y: 1, z: cz + 3, rx: 1.4, ry: 1.2, rz: 1.8, color: tint(0x78350f) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 10 }
        );
        g.sculptTaperedSpine(
          [
            { x: cx + side * 4, y: 5, z: cz, rx: 1.6, ry: 1.5, rz: 1.6, color: tint(0x92400e) },
            { x: cx + side * 5, y: 1, z: cz - 3, rx: 1.2, ry: 1.0, rz: 1.5, color: tint(0x5c2b0e) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 8 }
        );
      }
      // Plump ringed ginseng taproot torso + screaming head
      g.sculptTaperedSpine(
        [
          { x: cx, y: 10, z: cz, rx: 5.4, ry: 3.5, rz: 5.0, color: tint(0x92400e) },
          { x: cx, y: 17, z: cz + 0.5, rx: 6.6, ry: 4.5, rz: 5.8, color: tint(0xb45309) },
          { x: cx, y: 24, z: cz, rx: 5.4, ry: 3.6, rz: 5.0, color: tint(0xd97706) },
          { x: cx, y: 30, z: cz + 0.5, rx: 4.8, ry: 4.2, rz: 4.6, color: tint(0xe08e26) },
        ],
        {
          matKey: MAT_SKIN,
          stepsPerSeg: 12,
          colorFn: (_x, y) =>
            y % 3 === 0 ? tint(0x92400e) : y > 23 ? tint(0xd97706) : tint(0xb45309),
        }
      );
      // Waving rootlet arms
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 5.5, y: 22, z: cz, rx: 2.0, ry: 1.8, rz: 2.0, color: tint(0xb45309) },
            { x: cx + side * 9.5, y: 25, z: cz + 2, rx: 1.4, ry: 1.4, rz: 1.4, color: tint(0x92400e) },
            { x: cx + side * 12, y: 28, z: cz + 3, rx: 0.9, ry: 0.9, rz: 0.9, color: tint(0x78350f) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 10 }
        );
      }
      // Wide-open shrieking cavern mouth & glowing yellow eyes
      g.clearBox(cx - 2, 27, cz + 3, cx + 2, 30, cz + 6);
      g.box(cx - 2, 27, cz + 2, cx + 2, 30, cz + 2, tint(0x3b1506), MAT_SKIN);
      stampDualEyes(g, cx, 32, cz + 4, 2, tint(0xfef9c3), tint(0xfacc15), true);
      // Stem + 4 sweeping 1-voxel-thin lush mandrake crown leaves
      g.sculptTaperedSpine(
        [
          { x: cx, y: 33, z: cz, rx: 1.8, ry: 1.8, rz: 1.8, color: tint(0x15803d) },
          { x: cx, y: 38, z: cz, rx: 1.3, ry: 1.3, rz: 1.3, color: tint(0x22c55e) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 8 }
      );
      const leafDirs = [
        [9, 4],
        [-9, 4],
        [4, -9],
        [-4, -9],
        [0, 9],
      ];
      for (const [dx, dz] of leafDirs) {
        g.sculptThinMembrane(
          { x: cx, y: 37, z: cz },
          { x: cx + dx, y: 43, z: cz + dz },
          { x: cx + Math.round(dx * 0.55), y: 39, z: cz + Math.round(dz * 0.55) + (dx === 0 ? 3 : 0) },
          { color: tint(0x16a34a), edgeColor: tint(0x4ade80), matKey: MAT_SKIN, steps: 22 }
        );
      }
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_petrifying_crest_cockatrice': {
      const g = new VoxelCraftGrid(48, 44, 52, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 24;
      const cz = 26;
      // Scaled golden avian raptor legs & 3-toed talons
      for (const side of [-1, 1]) {
        sculptBentLimb(
          g,
          [
            { x: cx + side * 4, y: 14, z: cz + 1, rx: 2.5, ry: 2.4, rz: 2.6 },
            { x: cx + side * 4.5, y: 7, z: cz - 1, rx: 1.7, ry: 1.7, rz: 1.8 },
            { x: cx + side * 4, y: 1, z: cz + 1, rx: 1.6, ry: 1.2, rz: 2.4 },
          ],
          tint(0xf59e0b),
          tint(0xd97706),
          tint(0x475569)
        );
      }
      // Plump russet-crimson feathered breast, S-curved neck, head & hooked iron beak
      g.sculptTaperedSpine(
        [
          { x: cx, y: 16, z: cz - 5, rx: 5.5, ry: 4.8, rz: 5.5, color: tint(0x7c2d12) },
          { x: cx, y: 18, z: cz + 2, rx: 6.4, ry: 5.6, rz: 6.2, color: tint(0x9a3412) },
          { x: cx, y: 25, z: cz + 6, rx: 3.4, ry: 3.4, rz: 3.6, color: tint(0xb91c1c) },
          { x: cx, y: 31, z: cz + 8, rx: 3.6, ry: 3.4, rz: 4.2, color: tint(0xdc2626) },
          { x: cx, y: 30, z: cz + 14, rx: 1.5, ry: 1.8, rz: 2.8, color: tint(0x64748b) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 14 }
      );
      // 1-voxel-thin jagged crimson cockscomb & wattle + petrifying glowing eyes
      g.sculptThinMembrane(
        { x: cx, y: 33, z: cz + 6 },
        { x: cx, y: 40, z: cz + 8 },
        { x: cx, y: 34, z: cz + 11 },
        { color: tint(0xef4444), edgeColor: tint(0xfca5a5), matKey: MAT_EMISSIVE, steps: 18 }
      );
      stampDualEyes(g, cx, 32, cz + 10, 2, tint(0xfef08a), tint(0xef4444), true);
      // 1-voxel-thin barbed bat-feather hybrid wings on left & right
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 5, y: 21, z: cz + 2, rx: 1.8, ry: 1.8, rz: 1.8, color: tint(0x7c2d12) },
            { x: cx + side * 14, y: 27, z: cz, rx: 1.3, ry: 1.3, rz: 1.3, color: tint(0x991b1b) },
            { x: cx + side * 21, y: 24, z: cz - 5, rx: 0.9, ry: 0.9, rz: 0.9, color: tint(0x450a0a) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 10 }
        );
        g.sculptThinMembrane(
          { x: cx + side * 5, y: 20, z: cz + 2 },
          { x: cx + side * 21, y: 24, z: cz - 5 },
          { x: cx + side * 9, y: 14, z: cz - 8 },
          { color: tint(0x991b1b), edgeColor: tint(0x450a0a), matKey: MAT_SKIN, steps: 26 }
        );
      }
      // Coiled emerald-scaled venomous serpent tail whipping behind
      g.sculptTaperedSpine(
        [
          { x: cx, y: 15, z: cz - 6, rx: 3.6, ry: 3.2, rz: 3.6, color: tint(0x14532d) },
          { x: cx + 3, y: 12, z: cz - 14, rx: 2.6, ry: 2.4, rz: 2.8, color: tint(0x166534) },
          { x: cx - 2, y: 14, z: cz - 20, rx: 1.8, ry: 1.8, rz: 2.0, color: tint(0x15803d) },
          { x: cx, y: 19, z: cz - 23, rx: 1.1, ry: 1.1, rz: 1.4, color: tint(0x4ade80) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_treasure_chest_hermit_mimic': {
      const g = new VoxelCraftGrid(46, 38, 46, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 23;
      const cz = 21;
      // 6 jointed scarlet crab walking legs grounded at y=0
      for (const side of [-1, 1]) {
        for (const zOff of [-5, 0, 5]) {
          g.sculptTaperedSpine(
            [
              { x: cx + side * 8, y: 7, z: cz + zOff, rx: 1.8, ry: 1.8, rz: 1.8, color: tint(0xb91c1c) },
              { x: cx + side * 14, y: 9, z: cz + zOff + 1, rx: 1.5, ry: 1.5, rz: 1.5, color: tint(0xdc2626) },
              { x: cx + side * 17, y: 1, z: cz + zOff + 2, rx: 1.1, ry: 1.1, rz: 1.1, color: tint(0xf87171) },
            ],
            { matKey: MAT_SKIN, stepsPerSeg: 10 }
          );
          g.box(cx + side * 17 - 1, 0, cz + zOff + 1, cx + side * 17 + 1, 1, cz + zOff + 3, tint(0x7f1d1d), MAT_SKIN);
        }
      }
      // Ironbound camphor-oak treasure chest lower coffer resting at y=3..14 + central crab abdomen base touching y=0
      g.ellipsoid(cx, 3, cz, 6.5, 3.2, 5.5, tint(0x991b1b), MAT_SKIN);
      g.box(cx - 10, 4, cz - 8, cx + 10, 14, cz + 6, tint(0x5c3a21), MAT_SKIN);
      // Brass corner straps & rivets
      for (const bx of [cx - 10, cx - 4, cx + 4, cx + 10]) {
        g.box(bx, 4, cz - 8, bx, 14, cz + 6, tint(0xd97706), MAT_SKIN);
      }
      // Tilted-open vaulted chest lid revealing crystal-lined crab shell & glowing eye stalks
      g.box(cx - 10, 16, cz - 9, cx + 10, 22, cz + 4, tint(0x6e472b), MAT_SKIN);
      g.box(cx - 8, 22, cz - 7, cx + 8, 25, cz + 2, tint(0x7c5032), MAT_SKIN);
      g.box(cx - 10, 14, cz - 9, cx + 10, 16, cz - 7, tint(0xb45309), MAT_SKIN);
      g.box(cx - 2, 14, cz + 4, cx + 2, 18, cz + 5, tint(0xfbbf24), MAT_SKIN);
      // Peeking hermit crab face + glowing golden eye stalks inside chest gap
      g.ellipsoid(cx, 13, cz + 4, 6.0, 3.5, 3.5, tint(0xdc2626), MAT_SKIN);
      for (const side of [-1, 1]) {
        g.box(cx + side * 3, 14, cz + 6, cx + side * 3, 17, cz + 7, tint(0xef4444), MAT_SKIN);
        g.set(cx + side * 3, 17, cz + 8, tint(0xfef08a), MAT_EMISSIVE);
      }
      // Asymmetric giant serrated crusher claws extending forward (`z+`)
      for (const side of [-1, 1]) {
        const big = side === 1 ? 1.2 : 0.95;
        g.sculptTaperedSpine(
          [
            { x: cx + side * 8, y: 10, z: cz + 5, rx: 2.2, ry: 2.0, rz: 2.2, color: tint(0xb91c1c) },
            { x: cx + side * 12, y: 11, z: cz + 11, rx: 3.2 * big, ry: 2.6 * big, rz: 3.6 * big, color: tint(0xdc2626) },
            { x: cx + side * 10, y: 12, z: cz + 18, rx: 2.0 * big, ry: 1.8 * big, rz: 2.6 * big, color: tint(0xf87171) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 12 }
        );
        g.sculptTaperedSpine(
          [
            { x: cx + side * 12, y: 9, z: cz + 12, rx: 1.8, ry: 1.4, rz: 2.0, color: tint(0x991b1b) },
            { x: cx + side * 9, y: 9, z: cz + 17, rx: 1.1, ry: 1.0, rz: 1.6, color: tint(0xfecaca) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 8 }
        );
      }
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_stalactite_amber_gel_slime': {
      const g = new VoxelCraftGrid(44, 36, 44, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 22;
      const cz = 22;
      // Rippled undulating amber gelatin dome & spreading basal pseudopod lobes
      g.ellipsoid(cx, 4, cz, 14.5, 4.2, 14.0, tint(0xb45309), MAT_SKIN);
      g.ellipsoid(cx, 10, cz, 12.0, 9.5, 11.5, (x, y) =>
        y > 15 ? tint(0xfbbf24) : y > 9 ? tint(0xf59e0b) : tint(0xd97706),
      MAT_SKIN);
      for (let k = 0; k < 6; k += 1) {
        const ang = (k / 6) * Math.PI * 2;
        const lx = cx + Math.cos(ang) * 13;
        const lz = cz + Math.sin(ang) * 13;
        g.ellipsoid(lx, 2, lz, 3.6, 2.2, 3.6, tint(0xd97706), MAT_SKIN);
      }
      // Crown drip stalactite tip & whipping gel pseudopod arms
      g.sculptTaperedSpine(
        [
          { x: cx, y: 17, z: cz, rx: 4.5, ry: 3.5, rz: 4.5, color: tint(0xfbbf24) },
          { x: cx + 1, y: 24, z: cz + 1, rx: 1.6, ry: 2.2, rz: 1.6, color: tint(0xfef08a) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 10 }
      );
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 10, y: 9, z: cz + 2, rx: 2.6, ry: 2.4, rz: 2.6, color: tint(0xf59e0b) },
            { x: cx + side * 16, y: 15, z: cz + 6, rx: 1.9, ry: 1.9, rz: 1.9, color: tint(0xfbbf24) },
            { x: cx + side * 18, y: 20, z: cz + 9, rx: 1.2, ry: 1.2, rz: 1.2, color: tint(0xfef08a) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 12 }
        );
      }
      // Front concave window revealing suspended glowing violet magic-stone nucleus & digested bone pearl
      g.clearBox(cx - 4, 8, cz + 7, cx + 4, 14, cz + 13);
      g.ellipsoid(cx, 11, cz + 6, 3.2, 3.2, 2.6, tint(0xa855f7), MAT_EMISSIVE);
      g.ellipsoid(cx + 3, 9, cz + 5, 1.5, 1.5, 1.5, tint(0xf8fafc), MAT_EMISSIVE);
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_sporelight_walking_myconid_guard': {
      const g = new VoxelCraftGrid(44, 46, 44, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 22;
      const cz = 22;
      // Stout fibrous cream stipe legs & mycelial root toes
      for (const side of [-1, 1]) {
        sculptBentLimb(
          g,
          [
            { x: cx + side * 4, y: 13, z: cz, rx: 3.0, ry: 2.8, rz: 3.0 },
            { x: cx + side * 4.5, y: 6, z: cz + 0.5, rx: 2.6, ry: 2.5, rz: 2.6 },
            { x: cx + side * 4.5, y: 1, z: cz + 1, rx: 2.8, ry: 1.5, rz: 3.2 },
          ],
          tint(0xf5f5f4),
          tint(0xd6d3d1),
          tint(0xa8a29e)
        );
      }
      // Plump ivory stipe torso + club-like mycelial arms + glowing cyan spore eyes
      g.sculptTaperedSpine(
        [
          { x: cx, y: 12, z: cz, rx: 6.2, ry: 4.0, rz: 5.8, color: tint(0xe7e5e4) },
          { x: cx, y: 20, z: cz, rx: 5.5, ry: 4.5, rz: 5.2, color: tint(0xf5f5f4) },
          { x: cx, y: 27, z: cz, rx: 4.8, ry: 3.6, rz: 4.6, color: tint(0xfafaf9) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      stampDualEyes(g, cx, 22, cz + 5, 2, tint(0xbae6fd), tint(0x22d3ee), true);
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 6, y: 23, z: cz, rx: 2.4, ry: 2.2, rz: 2.4, color: tint(0xe7e5e4) },
            { x: cx + side * 10, y: 16, z: cz + 3, rx: 3.2, ry: 3.0, rz: 3.2, color: tint(0xd6d3d1) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 10 }
        );
        g.ellipsoid(cx + side * 10, 15, cz + 4, 2.2, 2.0, 2.2, tint(0x38bdf8), MAT_EMISSIVE);
      }
      // Radiant cyan spore-gill underside ribs + wide overhanging indigo-azure mushroom cap with glowing spots
      g.ellipsoid(cx, 28, cz, 12.5, 2.0, 12.5, tint(0x22d3ee), MAT_EMISSIVE);
      g.ellipsoid(cx, 32, cz, 15.0, 4.8, 15.0, (x, y) =>
        y > 35 ? tint(0x2563eb) : y > 32 ? tint(0x1d4ed8) : tint(0x1e3a8a),
      MAT_SKIN);
      g.ellipsoid(cx, 37, cz, 8.5, 3.4, 8.5, tint(0x3b82f6), MAT_SKIN);
      const spots = [
        [6, 35, 6],
        [-7, 34, 5],
        [7, 34, -6],
        [-6, 35, -7],
        [0, 39, 3],
        [-3, 38, -3],
      ];
      for (const [sx, sy, sz] of spots) {
        g.ellipsoid(cx + sx, sy, cz + sz, 2.0, 1.3, 2.0, tint(0x67e8f9), MAT_EMISSIVE);
      }
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_golden_belfry_gargoyle_sentry': {
      const g = new VoxelCraftGrid(50, 46, 42, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 25;
      const cz = 20;
      // Digitigrade clawed granite gargoyle legs
      for (const side of [-1, 1]) {
        sculptBentLimb(
          g,
          [
            { x: cx + side * 4.5, y: 16, z: cz, rx: 3.0, ry: 2.8, rz: 3.0 },
            { x: cx + side * 5.5, y: 9, z: cz - 2, rx: 2.4, ry: 2.4, rz: 2.5 },
            { x: cx + side * 5, y: 1, z: cz + 1, rx: 2.4, ry: 1.5, rz: 3.2 },
          ],
          tint(0x78716c),
          tint(0x57534e),
          tint(0x292524)
        );
      }
      // Chiseled ashlar stone chest + golden belfry halite salt core + back moss crust
      g.sculptTaperedSpine(
        [
          { x: cx, y: 15, z: cz, rx: 5.2, ry: 3.4, rz: 4.2, color: tint(0x57534e) },
          { x: cx, y: 24, z: cz + 1, rx: 7.4, ry: 5.2, rz: 5.2, color: tint(0x78716c) },
          { x: cx, y: 31, z: cz + 2, rx: 5.8, ry: 3.6, rz: 4.5, color: tint(0xa8a29e) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      g.ellipsoid(cx, 24, cz + 5.5, 2.8, 3.4, 1.8, tint(0xfbbf24), MAT_EMISSIVE);
      g.ellipsoid(cx, 27, cz - 4, 4.5, 3.0, 1.8, tint(0x4d7c0f), MAT_SKIN);
      // Clawed stone arms, horned gargoyle skull & barbed stone tail
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 7.5, y: 28, z: cz + 1, rx: 2.8, ry: 2.6, rz: 2.8, color: tint(0x78716c) },
            { x: cx + side * 10, y: 20, z: cz + 4, rx: 2.3, ry: 2.3, rz: 2.4, color: tint(0x57534e) },
            { x: cx + side * 9, y: 14, z: cz + 7, rx: 2.0, ry: 1.8, rz: 2.4, color: tint(0x44403c) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 10 }
        );
      }
      g.ellipsoid(cx, 35, cz + 3, 4.2, 3.8, 4.6, tint(0x78716c), MAT_SKIN);
      stampDualEyes(g, cx, 36, cz + 7, 2, tint(0xfef3c7), tint(0xf59e0b), true);
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 3, y: 38, z: cz + 2, rx: 1.6, ry: 1.6, rz: 1.6, color: tint(0xd6d3d1) },
            { x: cx + side * 6, y: 43, z: cz - 2, rx: 0.9, ry: 0.9, rz: 0.9, color: tint(0xf5f5f4) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 8 }
        );
        // 1-voxel-thin chiseled slate gargoyle wings with stone spar bones
        g.sculptTaperedSpine(
          [
            { x: cx + side * 5, y: 28, z: cz - 2, rx: 1.8, ry: 1.8, rz: 1.8, color: tint(0x57534e) },
            { x: cx + side * 16, y: 36, z: cz - 5, rx: 1.4, ry: 1.4, rz: 1.4, color: tint(0x44403c) },
            { x: cx + side * 23, y: 29, z: cz - 8, rx: 1.0, ry: 1.0, rz: 1.0, color: tint(0x292524) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 12 }
        );
        g.sculptThinMembrane(
          { x: cx + side * 5, y: 27, z: cz - 2 },
          { x: cx + side * 23, y: 29, z: cz - 8 },
          { x: cx + side * 12, y: 16, z: cz - 9 },
          { color: tint(0x44403c), edgeColor: tint(0x78716c), matKey: MAT_SKIN, steps: 28 }
        );
      }
      g.sculptTaperedSpine(
        [
          { x: cx, y: 15, z: cz - 3, rx: 2.4, ry: 2.2, rz: 2.4, color: tint(0x57534e) },
          { x: cx, y: 9, z: cz - 11, rx: 1.4, ry: 1.4, rz: 1.6, color: tint(0x44403c) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 10 }
      );
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_aquifer_frostjaw_sea_serpent': {
      const g = new VoxelCraftGrid(44, 42, 62, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 22;
      // S-coiled glacier-blue sea serpent body with marbled frost-white belly & raised striking neck
      g.sculptTaperedSpine(
        [
          { x: cx - 5, y: 2, z: 6, rx: 2.2, ry: 1.8, rz: 2.4 },
          { x: cx + 6, y: 3, z: 15, rx: 3.6, ry: 3.0, rz: 3.8 },
          { x: cx - 6, y: 4, z: 26, rx: 4.8, ry: 4.0, rz: 4.8 },
          { x: cx + 4, y: 5, z: 37, rx: 5.2, ry: 4.4, rz: 5.2 },
          { x: cx, y: 14, z: 45, rx: 4.4, ry: 4.2, rz: 4.4 },
          { x: cx, y: 26, z: 48, rx: 3.8, ry: 3.8, rz: 4.2 },
          { x: cx, y: 31, z: 54, rx: 4.2, ry: 3.6, rz: 5.4 },
        ],
        {
          matKey: MAT_SKIN,
          stepsPerSeg: 14,
          colorFn: (_x, _y, _z, _t, _dx, dy) =>
            dy < -0.28 ? tint(0xe0f2fe) : dy > 0.35 ? tint(0x0369a1) : tint(0x0284c7),
        }
      );
      // Frost-crystal lower jaw fangs & glowing cyan eyes
      g.sculptTaperedSpine(
        [
          { x: cx, y: 27, z: 50, rx: 3.2, ry: 1.8, rz: 3.6, color: tint(0xbae6fd) },
          { x: cx, y: 25, z: 57, rx: 2.0, ry: 1.3, rz: 2.4, color: tint(0xf0f9ff) },
        ],
        { matKey: MAT_EMISSIVE, stepsPerSeg: 8 }
      );
      stampDualEyes(g, cx, 33, 55, 3, tint(0xf0f9ff), tint(0x38bdf8), true);
      // 1-voxel-thin translucent crystal head crest, dorsal fin sail, pectoral fins & caudal fluke
      g.sculptThinMembrane(
        { x: cx, y: 33, z: 51 },
        { x: cx, y: 40, z: 45 },
        { x: cx, y: 26, z: 45 },
        { color: tint(0x38bdf8), edgeColor: tint(0xbae6fd), matKey: MAT_EMISSIVE, steps: 22 }
      );
      g.sculptThinMembrane(
        { x: cx - 5, y: 8, z: 26 },
        { x: cx, y: 15, z: 32 },
        { x: cx + 4, y: 9, z: 37 },
        { color: tint(0x0ea5e9), edgeColor: tint(0x7dd3fc), matKey: MAT_SKIN, steps: 22 }
      );
      for (const side of [-1, 1]) {
        g.sculptThinMembrane(
          { x: cx + side * 4, y: 13, z: 45 },
          { x: cx + side * 14, y: 17, z: 40 },
          { x: cx + side * 8, y: 9, z: 38 },
          { color: tint(0x38bdf8), edgeColor: tint(0xe0f2fe), matKey: MAT_SKIN, steps: 20 }
        );
      }
      g.sculptThinMembrane(
        { x: cx - 5, y: 2, z: 7 },
        { x: cx - 13, y: 5, z: 2 },
        { x: cx + 3, y: 4, z: 2 },
        { color: tint(0x38bdf8), edgeColor: tint(0xe0f2fe), matKey: MAT_SKIN, steps: 20 }
      );
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_magma_crucible_salamander': {
      const g = new VoxelCraftGrid(44, 34, 60, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 22;
      // Four splayed reptilian obsidian-clawed limbs
      const limbSpecs = [
        [-1, 38],
        [1, 38],
        [-1, 22],
        [1, 22],
      ];
      for (const [side, lz] of limbSpecs) {
        sculptBentLimb(
          g,
          [
            { x: cx + side * 5, y: 10, z: lz, rx: 2.8, ry: 2.6, rz: 2.8 },
            { x: cx + side * 10, y: 7, z: lz + 1, rx: 2.4, ry: 2.2, rz: 2.5 },
            { x: cx + side * 11, y: 1, z: lz + 3, rx: 2.2, ry: 1.4, rz: 2.8 },
          ],
          tint(0x7f1d1d),
          tint(0x292524),
          tint(0xf97316)
        );
      }
      // Muscular basalt-crimson salamander spine from broad molten jaws to rudder tail
      g.sculptTaperedSpine(
        [
          { x: cx - 3, y: 5, z: 4, rx: 1.5, ry: 2.0, rz: 2.2 },
          { x: cx + 2, y: 7, z: 14, rx: 3.2, ry: 2.8, rz: 3.4 },
          { x: cx, y: 10, z: 25, rx: 5.8, ry: 4.5, rz: 5.5 },
          { x: cx, y: 11, z: 37, rx: 6.4, ry: 4.8, rz: 5.8 },
          { x: cx, y: 11, z: 47, rx: 5.2, ry: 3.8, rz: 5.2 },
          { x: cx, y: 10, z: 54, rx: 3.6, ry: 2.6, rz: 3.8 },
        ],
        {
          matKey: MAT_SKIN,
          stepsPerSeg: 14,
          colorFn: (_x, _y, _z, _t, _dx, dy) =>
            dy < -0.3 ? tint(0xf59e0b) : dy > 0.35 ? tint(0x450a0a) : tint(0x991b1b),
        }
      );
      // Glowing volatile magma dorsal oil sacs & 1-voxel-thin flame-crest tail fin
      for (let z = 18; z <= 44; z += 4) {
        g.ellipsoid(cx, 15, z, 2.2, 2.4, 1.8, tint(0xf97316), MAT_EMISSIVE);
        g.set(cx, 17, z, tint(0xfef08a), MAT_EMISSIVE);
      }
      g.sculptThinMembrane(
        { x: cx - 2, y: 6, z: 5 },
        { x: cx + 2, y: 15, z: 12 },
        { x: cx, y: 11, z: 20 },
        { color: tint(0xf97316), edgeColor: tint(0xfef08a), matKey: MAT_EMISSIVE, steps: 20 }
      );
      stampDualEyes(g, cx, 13, 51, 3, tint(0xfef08a), tint(0xffedd5), true);
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_crimson_miasma_carrion_roc': {
      const g = new VoxelCraftGrid(62, 46, 48, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 31;
      const cz = 24;
      // Heavy iron-grey raptorial talons grounded on crag perch
      for (const side of [-1, 1]) {
        sculptBentLimb(
          g,
          [
            { x: cx + side * 5, y: 15, z: cz + 1, rx: 3.0, ry: 2.8, rz: 3.0 },
            { x: cx + side * 5.5, y: 7, z: cz - 1, rx: 2.0, ry: 2.0, rz: 2.2 },
            { x: cx + side * 5, y: 1, z: cz + 2, rx: 2.4, ry: 1.4, rz: 3.2 },
          ],
          tint(0x64748b),
          tint(0x475569),
          tint(0x1e293b)
        );
      }
      // Crimson-ash raptor breast, pale ash feather ruff collar, arched neck & hooked steel beak
      g.sculptTaperedSpine(
        [
          { x: cx, y: 16, z: cz - 6, rx: 6.2, ry: 5.2, rz: 6.0, color: tint(0x334155) },
          { x: cx, y: 20, z: cz + 2, rx: 7.4, ry: 6.4, rz: 7.0, color: tint(0x451a1a) },
          { x: cx, y: 27, z: cz + 6, rx: 5.6, ry: 3.6, rz: 5.4, color: tint(0xd6d3d1) },
          { x: cx, y: 33, z: cz + 9, rx: 3.8, ry: 3.8, rz: 4.4, color: tint(0x7f1d1d) },
          { x: cx, y: 31, z: cz + 16, rx: 1.8, ry: 2.4, rz: 3.6, color: tint(0x94a3b8) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 14 }
      );
      g.box(cx - 1, 28, cz + 17, cx + 1, 30, cz + 19, tint(0x475569), MAT_SKIN);
      stampDualEyes(g, cx, 34, cz + 12, 2, tint(0xfef08a), tint(0xef4444), true);
      // Huge sweeping 1-voxel-thin primary & secondary flight pinions + fanned wedge tail
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 6, y: 24, z: cz + 2, rx: 2.2, ry: 2.0, rz: 2.2, color: tint(0x334155) },
            { x: cx + side * 18, y: 31, z: cz, rx: 1.6, ry: 1.5, rz: 1.6, color: tint(0x475569) },
            { x: cx + side * 28, y: 35, z: cz - 5, rx: 1.1, ry: 1.1, rz: 1.1, color: tint(0x991b1b) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 14 }
        );
        g.sculptThinMembrane(
          { x: cx + side * 6, y: 23, z: cz + 2 },
          { x: cx + side * 28, y: 35, z: cz - 5 },
          { x: cx + side * 15, y: 17, z: cz - 10 },
          { color: tint(0x334155), edgeColor: tint(0x991b1b), matKey: MAT_SKIN, steps: 32 }
        );
      }
      g.sculptThinMembrane(
        { x: cx, y: 16, z: cz - 6 },
        { x: cx - 8, y: 13, z: cz - 19 },
        { x: cx + 8, y: 13, z: cz - 19 },
        { color: tint(0x334155), edgeColor: tint(0x991b1b), matKey: MAT_SKIN, steps: 24 }
      );
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_boss_sunken_belfry_bronze_colossus': {
      const g = new VoxelCraftGrid(58, 66, 52, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 29;
      const cz = 24;
      // Verdigris-bronze architectural pillar greaves & stepped plinth sabatons
      for (const side of [-1, 1]) {
        const lx = cx + side * 6;
        sculptBentLimb(
          g,
          [
            { x: lx, y: 24, z: cz, rx: 4.0, ry: 3.6, rz: 4.0 },
            { x: lx + side * 0.5, y: 13, z: cz + 1, rx: 3.5, ry: 3.2, rz: 3.6 },
            { x: lx, y: 2, z: cz, rx: 3.8, ry: 2.4, rz: 4.4 },
          ],
          tint(0xb45309),
          tint(0x78350f),
          tint(0x0f766e)
        );
        g.box(lx - 3, 12, cz + 3, lx + 3, 15, cz + 4, tint(0x2dd4bf), MAT_SKIN);
      }
      // Ribbed bronze belfry torso with hollow bell-arch cavity & suspended golden bell core
      g.sculptTaperedSpine(
        [
          { x: cx, y: 23, z: cz, rx: 7.5, ry: 3.8, rz: 5.5, color: tint(0x92400e) },
          { x: cx, y: 34, z: cz, rx: 10.2, ry: 6.8, rz: 7.2, color: tint(0xb45309) },
          { x: cx, y: 44, z: cz, rx: 9.0, ry: 4.0, rz: 6.4, color: tint(0xd97706) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 14 }
      );
      g.clearBox(cx - 4, 29, cz + 2, cx + 4, 39, cz + 8);
      g.ellipsoid(cx, 35, cz + 2, 3.2, 4.0, 3.2, tint(0xfbbf24), MAT_EMISSIVE);
      g.box(cx - 6, 40, cz + 5, cx + 6, 43, cz + 6, tint(0x2dd4bf), MAT_SKIN);
      // Astral-crowned colossus helm
      g.ellipsoid(cx, 51, cz + 0.5, 5.2, 5.5, 5.2, tint(0xd97706), MAT_SKIN);
      g.box(cx - 3, 51, cz + 5, cx + 3, 52, cz + 6, tint(0x5eead4), MAT_EMISSIVE);
      for (let kx = -6; kx <= 6; kx += 3) {
        g.box(cx + kx, 55, cz - 2, cx + kx + 1, 60, cz + 3, tint(0xfbbf24), MAT_SKIN);
      }
      // Left arm + engraved verdigris-bronze tower aegis
      g.sculptTaperedSpine(
        [
          { x: cx - 12, y: 43, z: cz, rx: 4.2, ry: 3.8, rz: 4.2, color: tint(0x0f766e) },
          { x: cx - 15, y: 31, z: cz + 3, rx: 3.2, ry: 3.0, rz: 3.2, color: tint(0x92400e) },
          { x: cx - 15, y: 22, z: cz + 7, rx: 2.8, ry: 2.8, rz: 3.0, color: tint(0x78350f) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      g.box(cx - 19, 12, cz + 3, cx - 17, 38, cz + 15, tint(0xb45309), MAT_SKIN);
      g.box(cx - 20, 16, cz + 6, cx - 19, 34, cz + 12, tint(0x2dd4bf), MAT_SKIN);
      // Right arm + giant belfry bronze halberd
      g.sculptTaperedSpine(
        [
          { x: cx + 12, y: 43, z: cz, rx: 4.2, ry: 3.8, rz: 4.2, color: tint(0x0f766e) },
          { x: cx + 15, y: 31, z: cz + 3, rx: 3.2, ry: 3.0, rz: 3.2, color: tint(0x92400e) },
          { x: cx + 15, y: 22, z: cz + 8, rx: 2.8, ry: 2.8, rz: 3.0, color: tint(0x78350f) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      g.box(cx + 14, 6, cz + 9, cx + 16, 52, cz + 11, tint(0x5c3a21), MAT_SKIN);
      g.sculptTaperedBlade({
        cx: cx + 15,
        cz: cz + 10,
        yStart: 48,
        yTip: 63,
        baseHalfW: 3,
        edgeColor: tint(0xfef08a),
        coreColor: tint(0xfbbf24),
        fullerColor: tint(0xb45309),
        matKey: MAT_SKIN,
      });
      g.sculptThinMembrane(
        { x: cx + 15, y: 43, z: cz + 11 },
        { x: cx + 15, y: 54, z: cz + 19 },
        { x: cx + 15, y: 49, z: cz + 11 },
        { color: tint(0xfbbf24), edgeColor: tint(0x5eead4), matKey: MAT_SKIN, steps: 20 }
      );
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_boss_cinder_crown_chimera_lord': {
      const g = new VoxelCraftGrid(64, 50, 62, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 32;
      const cz = 30;
      // Four muscular lion-drake limbs grounded at y=0
      for (const [side, lz, cTop, cBot] of [
        [-1, cz + 9, 0xb91c1c, 0x7f1d1d],
        [1, cz + 9, 0xb91c1c, 0x7f1d1d],
        [-1, cz - 10, 0x7f1d1d, 0x450a0a],
        [1, cz - 10, 0x7f1d1d, 0x450a0a],
      ]) {
        sculptBentLimb(
          g,
          [
            { x: cx + side * 7, y: 16, z: lz, rx: 3.6, ry: 3.4, rz: 3.6 },
            { x: cx + side * 8, y: 8, z: lz - 1, rx: 2.8, ry: 2.6, rz: 2.8 },
            { x: cx + side * 7.5, y: 1, z: lz + 2, rx: 2.8, ry: 1.6, rz: 3.4 },
          ],
          tint(cTop),
          tint(cBot),
          tint(0xf59e0b)
        );
      }
      // Muscular crimson chimera thorax & blazing molten-gold lion mane
      g.sculptTaperedSpine(
        [
          { x: cx, y: 17, z: cz - 12, rx: 6.8, ry: 5.5, rz: 6.5, color: tint(0x7f1d1d) },
          { x: cx, y: 19, z: cz, rx: 8.2, ry: 6.6, rz: 8.0, color: tint(0x991b1b) },
          { x: cx, y: 22, z: cz + 10, rx: 9.4, ry: 7.8, rz: 7.4, color: tint(0xea580c) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 14 }
      );
      // Primary solar-lion head + cinder crown + roaring fangs
      g.sculptTaperedSpine(
        [
          { x: cx + 3, y: 24, z: cz + 11, rx: 5.8, ry: 5.6, rz: 5.2, color: tint(0xea580c) },
          { x: cx + 4, y: 27, z: cz + 18, rx: 4.8, ry: 4.4, rz: 5.0, color: tint(0xdc2626) },
          { x: cx + 4, y: 25, z: cz + 24, rx: 3.0, ry: 2.6, rz: 3.2, color: tint(0xf59e0b) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 10 }
      );
      stampDualEyes(g, cx + 4, 29, cz + 22, 2, tint(0xfef08a), tint(0xffedd5), true);
      g.box(cx + 2, 31, cz + 17, cx + 6, 35, cz + 20, tint(0xfbbf24), MAT_EMISSIVE);
      // Secondary obsidian horned ram-goat head rising from left shoulder
      g.sculptTaperedSpine(
        [
          { x: cx - 6, y: 24, z: cz + 9, rx: 3.8, ry: 3.8, rz: 3.8, color: tint(0x292524) },
          { x: cx - 9, y: 30, z: cz + 15, rx: 3.6, ry: 3.4, rz: 4.4, color: tint(0x44403c) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 10 }
      );
      for (const hSide of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx - 9 + hSide * 2, y: 33, z: cz + 14, rx: 1.5, ry: 1.5, rz: 1.5, color: tint(0x78716c) },
            { x: cx - 9 + hSide * 5, y: 38, z: cz + 10, rx: 1.0, ry: 1.0, rz: 1.0, color: tint(0xd6d3d1) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 8 }
        );
      }
      // Twin sweeping 1-voxel-thin charred dragon-membrane wings
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 7, y: 24, z: cz + 3, rx: 2.2, ry: 2.0, rz: 2.2, color: tint(0x450a0a) },
            { x: cx + side * 20, y: 36, z: cz, rx: 1.6, ry: 1.6, rz: 1.6, color: tint(0x7f1d1d) },
            { x: cx + side * 23, y: 30, z: cz - 6, rx: 1.1, ry: 1.1, rz: 1.1, color: tint(0xf97316) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 14 }
        );
        g.sculptThinMembrane(
          { x: cx + side * 7, y: 23, z: cz + 3 },
          { x: cx + side * 23, y: 30, z: cz - 6 },
          { x: cx + side * 14, y: 17, z: cz - 12 },
          { color: tint(0x450a0a), edgeColor: tint(0xf97316), matKey: MAT_SKIN, steps: 22 }
        );
      }
      // Coiled emerald-scaled venom viper tail
      g.sculptTaperedSpine(
        [
          { x: cx, y: 18, z: cz - 13, rx: 3.2, ry: 3.0, rz: 3.2, color: tint(0x14532d) },
          { x: cx - 3, y: 22, z: cz - 22, rx: 2.2, ry: 2.2, rz: 2.4, color: tint(0x166534) },
          { x: cx, y: 28, z: cz - 26, rx: 2.4, ry: 2.0, rz: 2.8, color: tint(0x22c55e) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_boss_frostspine_ironclad_behemoth': {
      const g = new VoxelCraftGrid(54, 62, 74, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 27;
      const cz = 34;
      // Four colossal iron-shackled pillar legs grounded at y=0
      for (const [side, lz] of [
        [-1, cz + 10],
        [1, cz + 10],
        [-1, cz - 12],
        [1, cz - 12],
      ]) {
        sculptBentLimb(
          g,
          [
            { x: cx + side * 8, y: 18, z: lz, rx: 3.6, ry: 3.4, rz: 3.6 },
            { x: cx + side * 8.2, y: 9, z: lz, rx: 3.2, ry: 3.0, rz: 3.2 },
            { x: cx + side * 8, y: 2, z: lz, rx: 3.4, ry: 2.0, rz: 3.6 },
          ],
          tint(0x64748b),
          tint(0x334155),
          tint(0x1e293b)
        );
      }
      // Mountainous frost-shag mammoth torso + riveted cold-iron flank barding + dorsal war-howdah
      g.sculptTaperedSpine(
        [
          { x: cx, y: 21, z: cz - 14, rx: 8.4, ry: 7.2, rz: 7.8, color: tint(0x475569) },
          { x: cx, y: 25, z: cz - 2, rx: 10.2, ry: 8.8, rz: 10.2, color: tint(0x64748b) },
          { x: cx, y: 28, z: cz + 9, rx: 9.6, ry: 9.2, rz: 8.6, color: tint(0x475569) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 14 }
      );
      g.box(cx - 11, 21, cz - 9, cx + 11, 28, cz + 7, tint(0x1e293b), MAT_SKIN);
      // Dorsal dwarven war-howdah fortress with frost-crystal beacon
      g.box(cx - 7, 36, cz - 8, cx + 7, 43, cz + 4, tint(0x334155), MAT_SKIN);
      g.box(cx - 8, 43, cz - 9, cx + 8, 45, cz + 5, tint(0x94a3b8), MAT_SKIN);
      g.ellipsoid(cx, 48, cz - 2, 3.2, 3.5, 3.2, tint(0x38bdf8), MAT_EMISSIVE);
      // Iron-visored mammoth skull, curled muscular trunk, and twin sweeping ivory war-tusks
      g.ellipsoid(cx, 25, cz + 16, 6.4, 6.0, 5.8, tint(0x334155), MAT_SKIN);
      stampDualEyes(g, cx, 29, cz + 23, 4, tint(0xe0f2fe), tint(0x38bdf8), true);
      g.sculptTaperedSpine(
        [
          { x: cx, y: 24, z: cz + 22, rx: 3.4, ry: 3.4, rz: 3.4, color: tint(0x64748b) },
          { x: cx, y: 13, z: cz + 27, rx: 2.5, ry: 2.5, rz: 2.5, color: tint(0x475569) },
          { x: cx, y: 7, z: cz + 24, rx: 1.8, ry: 1.8, rz: 1.8, color: tint(0x334155) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 12 }
      );
      for (const side of [-1, 1]) {
        g.sculptTaperedSpine(
          [
            { x: cx + side * 6, y: 21, z: cz + 19, rx: 2.6, ry: 2.6, rz: 2.6, color: tint(0xe2e8f0) },
            { x: cx + side * 9, y: 16, z: cz + 28, rx: 2.1, ry: 2.1, rz: 2.1, color: tint(0xf8fafc) },
            { x: cx + side * 7, y: 25, z: cz + 36, rx: 1.3, ry: 1.3, rz: 1.3, color: tint(0xffffff) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 14 }
        );
      }
      // Spiked iron-flail tail
      g.sculptTaperedSpine(
        [
          { x: cx, y: 22, z: cz - 17, rx: 2.8, ry: 2.6, rz: 2.8, color: tint(0x475569) },
          { x: cx, y: 15, z: cz - 27, rx: 3.2, ry: 3.2, rz: 3.2, color: tint(0x1e293b) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 10 }
      );
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }

    case 'c2_mon_boss_karst_abyss_hydra_matriarch':
    default: {
      const g = new VoxelCraftGrid(60, 56, 66, {
        voxelSizeMeters: vs,
        materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
      });
      const cx = 30;
      const cz = 32;
      // Heavy amphibious abyssal coil torso, stabilizing hind flippers & twin-fluked rudder tail
      g.sculptTaperedSpine(
        [
          { x: cx, y: 3, z: cz - 26, rx: 3.2, ry: 2.4, rz: 3.6, color: tint(0x172554) },
          { x: cx, y: 5, z: cz - 14, rx: 5.5, ry: 4.2, rz: 5.8, color: tint(0x1e3a8a) },
          { x: cx, y: 8, z: cz - 2, rx: 8.0, ry: 6.0, rz: 8.0, color: tint(0x1d4ed8) },
          { x: cx, y: 11, z: cz + 7, rx: 7.4, ry: 5.8, rz: 7.0, color: tint(0x0369a1) },
        ],
        { matKey: MAT_SKIN, stepsPerSeg: 14 }
      );
      for (const side of [-1, 1]) {
        g.sculptThinMembrane(
          { x: cx + side * 8, y: 4, z: cz - 3 },
          { x: cx + side * 18, y: 1, z: cz - 8 },
          { x: cx + side * 15, y: 1, z: cz + 4 },
          { color: tint(0x0f766e), edgeColor: tint(0x2dd4bf), matKey: MAT_SKIN, steps: 20 }
        );
        g.sculptThinMembrane(
          { x: cx, y: 3, z: cz - 25 },
          { x: cx + side * 9, y: 2, z: cz - 30 },
          { x: cx + side * 4, y: 5, z: cz - 29 },
          { color: tint(0x0284c7), edgeColor: tint(0x5eead4), matKey: MAT_SKIN, steps: 18 }
        );
      }
      // Five sinuous crowned hydra necks & heads fanning out in a commanding arc
      const hydraHeads = [
        { ox: 0, oy: 44, oz: 20, col: 0x1d4ed8, finCol: 0x5eead4 },
        { ox: -10, oy: 38, oz: 18, col: 0x0284c7, finCol: 0x2dd4bf },
        { ox: 10, oy: 38, oz: 18, col: 0x0284c7, finCol: 0x2dd4bf },
        { ox: -19, oy: 30, oz: 13, col: 0x0f766e, finCol: 0x5eead4 },
        { ox: 19, oy: 30, oz: 13, col: 0x0f766e, finCol: 0x5eead4 },
      ];
      for (const h of hydraHeads) {
        const hx = cx + h.ox;
        const hz = cz + h.oz;
        g.sculptTaperedSpine(
          [
            { x: cx + h.ox * 0.35, y: 14, z: cz + 7, rx: 3.4, ry: 3.4, rz: 3.4, color: tint(0x1e3a8a) },
            { x: cx + h.ox * 0.75, y: Math.round(h.oy * 0.68), z: cz + Math.round(h.oz * 0.62), rx: 2.6, ry: 2.6, rz: 2.6, color: tint(h.col) },
            { x: hx, y: h.oy, z: hz, rx: 3.6, ry: 3.0, rz: 4.8, color: tint(h.col) },
          ],
          { matKey: MAT_SKIN, stepsPerSeg: 12 }
        );
        stampDualEyes(g, hx, h.oy + 1, hz + 3, 2, tint(0xe0f2fe), tint(0x5eead4), true);
        g.sculptThinMembrane(
          { x: hx, y: h.oy + 3, z: hz + 1 },
          { x: hx, y: h.oy + 9, z: hz - 4 },
          { x: hx, y: h.oy + 1, z: hz - 5 },
          { color: tint(h.finCol), edgeColor: tint(0xccfbf1), matKey: MAT_EMISSIVE, steps: 16 }
        );
      }
      g.pruneFloatingVoxels({ policy: 'ground' });
      return g;
    }
  }
}

/**
 * Computes exact model-space AABB bounds in meters from the V2 `VoxelCraftGrid` mesh
 * (memoized by `spec.id + voxelSizeMeters`), while preserving fallback support for legacy box arrays.
 */
export function computeMonsterSteppedBounds(boxesOrSpec, voxelSizeMeters) {
  if (boxesOrSpec && typeof boxesOrSpec === 'object' && !Array.isArray(boxesOrSpec) && boxesOrSpec.id) {
    const vs = Number(voxelSizeMeters ?? boxesOrSpec.voxelSizeMeters);
    const cacheKey = `${boxesOrSpec.id}:${vs}`;
    if (_craftBoundsCache.has(cacheKey)) {
      return _craftBoundsCache.get(cacheKey);
    }
    const grid = buildMonsterCraftGrid(boxesOrSpec, { voxelSizeMeters: vs });
    const meshed = grid.meshWithBakedAO({ lodStep: 1, pivotOrigin: 'feet_bottom_center' });
    const b = Object.freeze({
      min: Object.freeze({
        x: cleanZero(meshed.bounds.min.x),
        y: cleanZero(meshed.bounds.min.y),
        z: cleanZero(meshed.bounds.min.z),
      }),
      max: Object.freeze({
        x: cleanZero(meshed.bounds.max.x),
        y: cleanZero(meshed.bounds.max.y),
        z: cleanZero(meshed.bounds.max.z),
      }),
    });
    _craftBoundsCache.set(cacheKey, b);
    return b;
  }

  const boxes = boxesOrSpec;
  if (!Array.isArray(boxes) || boxes.length === 0) {
    return {
      min: { x: 0, y: 0, z: 0 },
      max: { x: 0, y: 0, z: 0 },
    };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  return {
    min: {
      x: cleanZero(minGx * voxelSizeMeters),
      y: cleanZero(minGy * voxelSizeMeters),
      z: cleanZero(minGz * voxelSizeMeters),
    },
    max: {
      x: cleanZero(maxGx * voxelSizeMeters),
      y: cleanZero(maxGy * voxelSizeMeters),
      z: cleanZero(maxGz * voxelSizeMeters),
    },
  };
}

export function deriveMonsterLod1Boxes(boxes) {
  const out = [];
  for (let i = 0; i < boxes.length; i += 1) {
    const box = boxes[i];
    const keepInLod1 = box[9] !== false;
    if (keepInLod1 || box[1] === 0) {
      out.push(box);
    }
  }
  if (out.length >= boxes.length && boxes.length > 6) {
    return boxes.slice(0, Math.max(6, Math.floor(boxes.length * 0.7)));
  }
  return out;
}

/**
 * Runs 6-axis 2D greedy quad merging on a set of stepped micro-voxel boxes for per-joint
 * hinge buffers (`joints` / `children`) consumed by `animateArticulatedMonsterRig`.
 */
export function buildGreedyVoxelMeshFromBoxes(boxes, voxelSizeMeters, options = {}) {
  const pivotOffset = options.pivotOffset || { x: 0, y: 0, z: 0 };
  const colorFactor = typeof options.colorFactor === 'number' ? options.colorFactor : 1;

  if (!Array.isArray(boxes) || boxes.length === 0) {
    return {
      primitiveCount: 0,
      quadCount: 0,
      vertexCount: 0,
      triangleCount: 0,
      indexCount: 0,
      bounds: { min: { x: 0, y: 0, z: 0 }, max: { x: 0, y: 0, z: 0 } },
      attributes: {
        position: new Float32Array(0),
        normal: new Float32Array(0),
        color: new Float32Array(0),
        uv: new Float32Array(0),
        tintChannel: new Uint8Array(0),
      },
      indices: new Uint32Array(0),
    };
  }

  let minGx = Infinity;
  let minGy = Infinity;
  let minGz = Infinity;
  let maxGx = -Infinity;
  let maxGy = -Infinity;
  let maxGz = -Infinity;

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz] = boxes[i];
    if (gx < minGx) minGx = gx;
    if (gy < minGy) minGy = gy;
    if (gz < minGz) minGz = gz;
    if (gx + sx > maxGx) maxGx = gx + sx;
    if (gy + sy > maxGy) maxGy = gy + sy;
    if (gz + sz > maxGz) maxGz = gz + sz;
  }

  const dimX = maxGx - minGx;
  const dimY = maxGy - minGy;
  const dimZ = maxGz - minGz;
  const strideY = dimX;
  const strideZ = dimX * dimY;
  const grid = new Int32Array(dimX * dimY * dimZ);

  const paletteColors = [0];
  const paletteTints = [0];
  const paletteLookup = new Map();

  function getPaletteToken(rawHex, tintName) {
    const modHex = modulateHexColor(rawHex, colorFactor);
    const tintCode = TINT_CHANNEL_CODES[tintName] ?? 0;
    const key = `${modHex}:${tintCode}`;
    let token = paletteLookup.get(key);
    if (!token) {
      token = paletteColors.length;
      paletteColors.push(modHex);
      paletteTints.push(tintCode);
      paletteLookup.set(key, token);
    }
    return token;
  }

  for (let i = 0; i < boxes.length; i += 1) {
    const [gx, gy, gz, sx, sy, sz, rawHex, tintName = 'primary'] = boxes[i];
    const token = getPaletteToken(rawHex, tintName);
    const x0 = gx - minGx;
    const y0 = gy - minGy;
    const z0 = gz - minGz;
    for (let dz = 0; dz < sz; dz += 1) {
      const zOff = (z0 + dz) * strideZ;
      for (let dy = 0; dy < sy; dy += 1) {
        const yOff = zOff + (y0 + dy) * strideY;
        for (let dx = 0; dx < sx; dx += 1) {
          grid[yOff + x0 + dx] = token;
        }
      }
    }
  }

  function sampleCell(ix, iy, iz) {
    if (ix < 0 || ix >= dimX || iy < 0 || iy >= dimY || iz < 0 || iz >= dimZ) {
      return 0;
    }
    return grid[iz * strideZ + iy * strideY + ix];
  }

  const posList = [];
  const normList = [];
  const colList = [];
  const uvList = [];
  const tintList = [];
  const idxList = [];
  let quadCount = 0;

  function emitQuad(v0, v1, v2, v3, normal, spanU, spanV, token) {
    const baseVertex = posList.length / 3;
    const hex = paletteColors[token];
    const tintCode = paletteTints[token];
    const r = ((hex >>> 16) & 0xff) / 255;
    const g = ((hex >>> 8) & 0xff) / 255;
    const b = (hex & 0xff) / 255;

    const verts = [v0, v1, v2, v3];
    const uvs = [
      [0, 0],
      [spanU * voxelSizeMeters, 0],
      [spanU * voxelSizeMeters, spanV * voxelSizeMeters],
      [0, spanV * voxelSizeMeters],
    ];

    for (let k = 0; k < 4; k += 1) {
      posList.push(
        cleanZero(verts[k][0] * voxelSizeMeters - pivotOffset.x),
        cleanZero(verts[k][1] * voxelSizeMeters - pivotOffset.y),
        cleanZero(verts[k][2] * voxelSizeMeters - pivotOffset.z)
      );
      normList.push(normal[0], normal[1], normal[2]);
      colList.push(r, g, b);
      uvList.push(cleanZero(uvs[k][0]), cleanZero(uvs[k][1]));
      tintList.push(tintCode);
    }

    idxList.push(
      baseVertex,
      baseVertex + 1,
      baseVertex + 2,
      baseVertex,
      baseVertex + 2,
      baseVertex + 3
    );
    quadCount += 1;
  }

  function sweepGreedyMask(mask, width, height, emitRect) {
    for (let v = 0; v < height; v += 1) {
      for (let u = 0; u < width; ) {
        const token = mask[v * width + u];
        if (token === 0) {
          u += 1;
          continue;
        }
        let w = 1;
        while (u + w < width && mask[v * width + u + w] === token) {
          w += 1;
        }
        let h = 1;
        let canGrow = true;
        while (v + h < height && canGrow) {
          const rowOffset = (v + h) * width;
          for (let k = 0; k < w; k += 1) {
            if (mask[rowOffset + u + k] !== token) {
              canGrow = false;
              break;
            }
          }
          if (canGrow) h += 1;
        }
        emitRect(u, v, w, h, token);
        for (let dv = 0; dv < h; dv += 1) {
          const rowOffset = (v + dv) * width;
          for (let du = 0; du < w; du += 1) {
            mask[rowOffset + u + du] = 0;
          }
        }
        u += w;
      }
    }
  }

  // +Y and -Y faces
  {
    const maskPos = new Int32Array(dimX * dimZ);
    const maskNeg = new Int32Array(dimX * dimZ);
    for (let iy = 0; iy < dimY; iy += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iz = 0; iz < dimZ; iz += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy + 1, iz) === 0) maskPos[iz * dimX + ix] = cur;
          if (sampleCell(ix, iy - 1, iz) === 0) maskNeg[iz * dimX + ix] = cur;
        }
      }
      const wyTop = minGy + iy + 1;
      const wyBot = minGy + iy;
      sweepGreedyMask(maskPos, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyTop, z1], [x1, wyTop, z1], [x1, wyTop, z0], [x0, wyTop, z0], [0, 1, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimZ, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const z0 = minGz + v;
        const z1 = z0 + h;
        emitQuad([x0, wyBot, z0], [x1, wyBot, z0], [x1, wyBot, z1], [x0, wyBot, z1], [0, -1, 0], w, h, token);
      });
    }
  }

  // +Z and -Z faces
  {
    const maskPos = new Int32Array(dimX * dimY);
    const maskNeg = new Int32Array(dimX * dimY);
    for (let iz = 0; iz < dimZ; iz += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let ix = 0; ix < dimX; ix += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix, iy, iz + 1) === 0) maskPos[iy * dimX + ix] = cur;
          if (sampleCell(ix, iy, iz - 1) === 0) maskNeg[iy * dimX + ix] = cur;
        }
      }
      const wzFront = minGz + iz + 1;
      const wzBack = minGz + iz;
      sweepGreedyMask(maskPos, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x0, y0, wzFront], [x1, y0, wzFront], [x1, y1, wzFront], [x0, y1, wzFront], [0, 0, 1], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimX, dimY, (u, v, w, h, token) => {
        const x0 = minGx + u;
        const x1 = x0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([x1, y0, wzBack], [x0, y0, wzBack], [x0, y1, wzBack], [x1, y1, wzBack], [0, 0, -1], w, h, token);
      });
    }
  }

  // +X and -X faces
  {
    const maskPos = new Int32Array(dimZ * dimY);
    const maskNeg = new Int32Array(dimZ * dimY);
    for (let ix = 0; ix < dimX; ix += 1) {
      maskPos.fill(0);
      maskNeg.fill(0);
      for (let iy = 0; iy < dimY; iy += 1) {
        for (let iz = 0; iz < dimZ; iz += 1) {
          const cur = sampleCell(ix, iy, iz);
          if (cur === 0) continue;
          if (sampleCell(ix + 1, iy, iz) === 0) maskPos[iy * dimZ + iz] = cur;
          if (sampleCell(ix - 1, iy, iz) === 0) maskNeg[iy * dimZ + iz] = cur;
        }
      }
      const wxRight = minGx + ix + 1;
      const wxLeft = minGx + ix;
      sweepGreedyMask(maskPos, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxRight, y0, z1], [wxRight, y0, z0], [wxRight, y1, z0], [wxRight, y1, z1], [1, 0, 0], w, h, token);
      });
      sweepGreedyMask(maskNeg, dimZ, dimY, (u, v, w, h, token) => {
        const z0 = minGz + u;
        const z1 = z0 + w;
        const y0 = minGy + v;
        const y1 = y0 + h;
        emitQuad([wxLeft, y0, z0], [wxLeft, y0, z1], [wxLeft, y1, z1], [wxLeft, y1, z0], [-1, 0, 0], w, h, token);
      });
    }
  }

  const positions = new Float32Array(posList);
  const normals = new Float32Array(normList);
  const colors = new Float32Array(colList);
  const uvs = new Float32Array(uvList);
  const tintChannel = new Uint8Array(tintList);
  const vCount = positions.length / 3;
  const indices = vCount > 65535 ? new Uint32Array(idxList) : new Uint16Array(idxList);

  let bMinX = Infinity;
  let bMinY = Infinity;
  let bMinZ = Infinity;
  let bMaxX = -Infinity;
  let bMaxY = -Infinity;
  let bMaxZ = -Infinity;

  for (let i = 0; i < positions.length; i += 3) {
    const px = positions[i];
    const py = positions[i + 1];
    const pz = positions[i + 2];
    if (px < bMinX) bMinX = px;
    if (py < bMinY) bMinY = py;
    if (pz < bMinZ) bMinZ = pz;
    if (px > bMaxX) bMaxX = px;
    if (py > bMaxY) bMaxY = py;
    if (pz > bMaxZ) bMaxZ = pz;
  }

  return {
    voxelSizeMeters,
    primitiveCount: boxes.length,
    quadCount,
    vertexCount: vCount,
    triangleCount: indices.length / 3,
    indexCount: indices.length,
    bounds: {
      min: { x: cleanZero(bMinX), y: cleanZero(bMinY), z: cleanZero(bMinZ) },
      max: { x: cleanZero(bMaxX), y: cleanZero(bMaxY), z: cleanZero(bMaxZ) },
    },
    attributes: {
      position: positions,
      normal: normals,
      color: colors,
      uv: uvs,
      tintChannel,
    },
    indices,
  };
}

function packBakedMeshedLevel(meshed, primitiveCount, level, switchDistanceM) {
  const firstBuf = meshed.buffers[0] || {
    positions: new Float32Array(0),
    normals: new Float32Array(0),
    colors: new Float32Array(0),
    indices: new Uint16Array(0),
  };
  return {
    level,
    switchDistanceM,
    voxelSizeMeters: meshed.stats.voxelSizeMeters,
    primitiveCount,
    quadCount: meshed.stats.quadCount,
    vertexCount: meshed.stats.vertexCount,
    triangleCount: meshed.stats.triangleCount,
    indexCount: meshed.stats.triangleCount * 3,
    bounds: {
      min: {
        x: cleanZero(meshed.bounds.min.x),
        y: cleanZero(meshed.bounds.min.y),
        z: cleanZero(meshed.bounds.min.z),
      },
      max: {
        x: cleanZero(meshed.bounds.max.x),
        y: cleanZero(meshed.bounds.max.y),
        z: cleanZero(meshed.bounds.max.z),
      },
    },
    attributes: {
      position: firstBuf.positions,
      normal: firstBuf.normals,
      color: firstBuf.colors,
    },
    indices: firstBuf.indices,
  };
}

/**
 * Builds a V2 Baked-AO sculpted micro-voxel creature rig from a monster sculpt spec,
 * exposing `buffers` + `craftTier: 'v2_sculpted'` + `stats.hasBakedAO: true` while
 * preserving per-joint articulation (`joints`, `children`) for `animateArticulatedMonsterRig`.
 */
export function buildArticulatedMonsterRig(spec, options = {}) {
  const vs = Number(options.voxelSizeMeters ?? spec.voxelSizeMeters);
  const variantSeed = Number(options.variantSeed ?? 0);
  const colorFactor = options.prosperityState === 'ruined' ? 0.85 : 1;
  const lodLevel = Math.max(0, Math.min(2, Math.floor(Number(options.lodLevel ?? 0))));
  const lodStep = lodLevel === 0 ? 1 : lodLevel === 1 ? 2 : 4;

  // Primary V2 26-neighbor Baked-AO high-precision sculpt
  const craftGrid = buildMonsterCraftGrid(spec, { voxelSizeMeters: vs, colorFactor });
  const meshed0 = craftGrid.meshWithBakedAO({
    lodStep,
    pivotOrigin: 'feet_bottom_center',
  });
  const meshed1 = craftGrid.meshWithBakedAO({
    lodStep: Math.max(2, lodStep * 2),
    pivotOrigin: 'feet_bottom_center',
  });

  const boxesByJoint = new Map();
  for (let i = 0; i < spec.boxes.length; i += 1) {
    const box = spec.boxes[i];
    const jointId = box[8] || 'torso';
    if (!boxesByJoint.has(jointId)) {
      boxesByJoint.set(jointId, []);
    }
    boxesByJoint.get(jointId).push(box);
  }

  const joints = {};
  const children = [];
  let totalJointVertices = 0;
  let totalJointQuads = 0;

  for (const [jointId, jointBoxes] of boxesByJoint.entries()) {
    const jDef = (spec.joints && spec.joints[jointId]) || {
      parent: jointId === 'torso' ? 'root' : 'torso',
      pivotGrid: [0, 0, 0],
    };
    const [pgx, pgy, pgz] = jDef.pivotGrid || [0, 0, 0];
    const bindPosition = {
      x: cleanZero(pgx * vs),
      y: cleanZero(pgy * vs),
      z: cleanZero(pgz * vs),
    };

    const jointMesh = buildGreedyVoxelMeshFromBoxes(jointBoxes, vs, {
      pivotOffset: bindPosition,
      colorFactor,
    });
    totalJointVertices += jointMesh.vertexCount;
    totalJointQuads += jointMesh.quadCount;

    const jointNode = {
      name: `${spec.id}_${jointId}`,
      jointId,
      parentJointId: jDef.parent || 'root',
      bindPosition: { ...bindPosition },
      position: { ...bindPosition },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      primitiveCount: jointBoxes.length,
      mesh: jointMesh,
    };
    joints[jointId] = jointNode;
    children.push(jointNode);
  }

  const lod0 = packBakedMeshedLevel(meshed0, spec.boxes.length, 0, 0);
  const lod1PrimCount = Math.max(6, Math.floor(spec.boxes.length * 0.65));
  const lod1 = packBakedMeshedLevel(
    meshed1,
    lod1PrimCount,
    1,
    spec.lod1SwitchDistanceM ?? 34
  );

  return {
    isObject3D: true,
    type: 'Group',
    name: spec.id,
    assetId: spec.id,
    craftTier: 'v2_sculpted',
    kind: 'ArticulatedMicroVoxelCreatureRig',
    isArticulatedMicroVoxelRig: true,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: { x: 0, y: 0, z: 0 },
    castShadow: true,
    receiveShadow: true,
    drawCalls: meshed0.stats.drawCalls,
    materialKeys: MONSTER_SHARED_MATERIAL_KEYS,
    materials: options.materials || null,
    variantSeed,
    bounds: lod0.bounds,
    buffers: meshed0.buffers,
    stats: meshed0.stats,
    primitiveCount: spec.boxes.length,
    quadCount: meshed0.stats.quadCount,
    vertexCount: meshed0.stats.vertexCount,
    indexCount: meshed0.stats.triangleCount * 3,
    articulatedJointVertexCount: totalJointVertices,
    articulatedJointQuadCount: totalJointQuads,
    joints,
    children,
    sockets: Array.isArray(spec.sockets) ? spec.sockets.map((s) => ({ ...s })) : [],
    animState: 'idle',
    animTime: 0,
    lod0,
    lod1,
  };
}

/**
 * Procedural multi-joint skeletal animation driver covering all 7 rig categories
 * ('biped', 'quadruped', 'arachnid', 'floating', 'avian', 'aquatic', 'colossus')
 * and canonical combat/locomotion states ('idle', 'walk', 'attack', 'stagger', 'defeat').
 */
export function animateArticulatedMonsterRig(rigGroup, animState = 'idle', elapsed = 0, dt = 0.016) {
  if (!rigGroup || typeof rigGroup !== 'object' || !rigGroup.joints) return rigGroup;

  const t = Number(elapsed) || 0;
  const stepDt = Number(dt) || 0.016;
  rigGroup.animState = animState;
  rigGroup.animTime = cleanZero(t + stepDt);

  const joints = rigGroup.joints;
  for (const j of Object.values(joints)) {
    j.position.x = j.bindPosition.x;
    j.position.y = j.bindPosition.y;
    j.position.z = j.bindPosition.z;
    j.rotation.x = 0;
    j.rotation.y = 0;
    j.rotation.z = 0;
    j.scale.x = 1;
    j.scale.y = 1;
    j.scale.z = 1;
  }

  const cat = rigGroup.rigCategory || 'biped';
  const torso = joints.torso;
  const head = joints.head;
  const armL = joints.armL;
  const armR = joints.armR;
  const legL = joints.legL;
  const legR = joints.legR;
  const wingL = joints.wingL;
  const wingR = joints.wingR;
  const tail = joints.tail;
  const neckAux = joints.neckAux;

  if (animState === 'defeat') {
    if (torso) {
      torso.rotation.x = 1.25;
      torso.position.y = cleanZero(Math.max(0, torso.bindPosition.y * 0.35));
    }
    if (head) head.rotation.x = 0.45;
    if (armL) armL.rotation.z = 0.65;
    if (armR) armR.rotation.z = -0.65;
    return rigGroup;
  }

  if (animState === 'stagger') {
    const recoil = Math.sin(t * 14) * 0.24;
    if (torso) torso.rotation.x = -0.28 + recoil * 0.5;
    if (head) head.rotation.x = -0.35;
    if (armL) armL.rotation.z = 0.38;
    if (armR) armR.rotation.z = -0.38;
    return rigGroup;
  }

  const speed = animState === 'walk' ? 6.0 : animState === 'attack' ? 9.0 : 2.2;
  const wave = Math.sin(t * speed);
  const cosWave = Math.cos(t * speed);

  if (cat === 'floating') {
    const pulse = Math.sin(t * 3.2);
    if (torso) {
      torso.scale.x = cleanZero(1 + pulse * 0.06);
      torso.scale.y = cleanZero(1 - pulse * 0.05);
      torso.scale.z = cleanZero(1 + pulse * 0.06);
    }
    if (head) {
      head.position.y = cleanZero(head.bindPosition.y + pulse * 0.05);
      head.rotation.y = cleanZero(t * 0.8);
    }
    if (armL) armL.rotation.z = cleanZero(0.25 + wave * 0.35);
    if (armR) armR.rotation.z = cleanZero(-0.25 - wave * 0.35);
    return rigGroup;
  }

  if (cat === 'avian') {
    const flapAmp = animState === 'attack' ? 0.72 : animState === 'walk' ? 0.42 : 0.16;
    if (wingL) wingL.rotation.z = cleanZero(Math.abs(wave) * flapAmp);
    if (wingR) wingR.rotation.z = cleanZero(-Math.abs(wave) * flapAmp);
    if (legL && animState === 'walk') legL.rotation.x = cleanZero(wave * 0.45);
    if (legR && animState === 'walk') legR.rotation.x = cleanZero(-wave * 0.45);
    if (head) head.rotation.x = cleanZero(animState === 'attack' ? 0.48 * Math.abs(wave) : cosWave * 0.12);
    if (tail) tail.rotation.x = cleanZero(wave * 0.18);
    return rigGroup;
  }

  if (cat === 'arachnid') {
    const scuttle = animState === 'walk' ? 0.38 : 0.08;
    if (legL) legL.rotation.z = cleanZero(wave * scuttle);
    if (legR) legR.rotation.z = cleanZero(-wave * scuttle);
    if (head) {
      head.rotation.x = cleanZero(animState === 'attack' ? -0.75 * Math.abs(wave) : -0.08 * Math.abs(wave));
    }
    if (armL) armL.rotation.y = cleanZero(animState === 'attack' ? wave * 0.52 : wave * 0.15);
    if (armR) armR.rotation.y = cleanZero(animState === 'attack' ? -wave * 0.52 : -wave * 0.15);
    return rigGroup;
  }

  if (cat === 'aquatic') {
    const slither = animState === 'walk' ? 0.36 : animState === 'attack' ? 0.52 : 0.2;
    if (torso) torso.rotation.y = cleanZero(wave * slither * 0.4);
    if (head) {
      head.rotation.x = cleanZero(animState === 'attack' ? 0.55 * Math.abs(wave) : cosWave * 0.14);
      head.rotation.y = cleanZero(-wave * slither * 0.5);
    }
    if (armL) armL.rotation.y = cleanZero(wave * slither);
    if (armR) armR.rotation.y = cleanZero(-cosWave * slither);
    if (tail) tail.rotation.y = cleanZero(-wave * slither * 0.85);
    return rigGroup;
  }

  if (cat === 'quadruped') {
    const stride = animState === 'walk' ? 0.44 : animState === 'attack' ? 0.56 : 0.06;
    if (armL) armL.rotation.x = cleanZero(wave * stride);
    if (legR) legR.rotation.x = cleanZero(wave * stride);
    if (armR) armR.rotation.x = cleanZero(-wave * stride);
    if (legL) legL.rotation.x = cleanZero(-wave * stride);
    if (head) head.rotation.x = cleanZero(animState === 'attack' ? 0.45 * Math.abs(wave) : cosWave * 0.1);
    if (neckAux) neckAux.rotation.y = cleanZero(wave * 0.28);
    if (wingL) wingL.rotation.z = cleanZero(Math.abs(cosWave) * (animState === 'attack' ? 0.55 : 0.15));
    if (wingR) wingR.rotation.z = cleanZero(-Math.abs(cosWave) * (animState === 'attack' ? 0.55 : 0.15));
    if (tail) tail.rotation.y = cleanZero(cosWave * 0.32);
    return rigGroup;
  }

  const heavyScale = cat === 'colossus' ? 0.72 : 1.0;
  const walkSwing = (animState === 'walk' ? 0.48 : 0.06) * heavyScale;
  if (legL) legL.rotation.x = cleanZero(wave * walkSwing);
  if (legR) legR.rotation.x = cleanZero(-wave * walkSwing);

  if (animState === 'attack') {
    if (armR) armR.rotation.x = cleanZero(-1.05 * Math.abs(wave));
    if (armL) armL.rotation.x = cleanZero(-0.45 * Math.abs(cosWave));
    if (torso) torso.rotation.y = cleanZero(wave * 0.22 * heavyScale);
  } else {
    if (armL) armL.rotation.x = cleanZero(-wave * walkSwing * 0.85);
    if (armR) armR.rotation.x = cleanZero(wave * walkSwing * 0.85);
    if (torso) torso.position.y = cleanZero(torso.bindPosition.y + Math.abs(wave) * 0.02);
  }

  if (head) head.rotation.y = cleanZero(cosWave * 0.1 * heavyScale);
  if (wingL) wingL.rotation.y = cleanZero(Math.abs(wave) * 0.2);
  if (wingR) wingR.rotation.y = cleanZero(-Math.abs(wave) * 0.2);
  if (tail) tail.rotation.y = cleanZero(wave * 0.24);

  return rigGroup;
}

/**
 * Lazily constructs a V2 Baked-AO BuiltAssetHandle for a monster or boss entry,
 * wiring ResourceScope cleanup and explicit idempotent disposal.
 */
export function buildLazyMonsterVisualHandle(entry, spec, ctx = {}) {
  const variantSeed = Number(ctx?.variantSeed ?? 0);
  const polityId = typeof ctx?.polityId === 'string' ? ctx.polityId : 'kingdom_morningstar';
  const prosperityState =
    typeof ctx?.prosperityState === 'string' ? ctx.prosperityState : 'flourishing';
  const lodLevel = Number(ctx?.lodLevel ?? 0);
  const rawScope = ctx && typeof ctx.scope === 'object' && ctx.scope !== null ? ctx.scope : null;
  const scope = rawScope && !rawScope.disposed ? rawScope : null;

  const rigGroup = buildArticulatedMonsterRig(spec, {
    voxelSizeMeters: entry.budget.voxelSizeMeters,
    variantSeed,
    prosperityState,
    lodLevel,
    materials: ctx?.sharedMaterials || null,
  });

  rigGroup.userData = {
    assetId: entry.id,
    craftTier: 'v2_sculpted',
    hasBakedAO: true,
    stats: rigGroup.stats,
    category: entry.category,
    domain: entry.domain,
    baseClass: entry.baseClass,
    rigCategory: spec.rigCategory,
    sizeTier: spec.sizeTier,
    polityId,
    prosperityState,
    variantSeed,
  };

  let isDisposed = false;
  let cancelScopeHook = null;

  function releaseRigBuffers() {
    if (isDisposed) return;
    isDisposed = true;
    const stop = cancelScopeHook;
    cancelScopeHook = null;
    try {
      if (typeof stop === 'function' && (!scope || !scope.disposed)) {
        stop();
      }
    } finally {
      if (Array.isArray(rigGroup.buffers)) {
        rigGroup.buffers.length = 0;
      }
      if (rigGroup.lod0) {
        rigGroup.lod0.attributes = null;
        rigGroup.lod0.indices = null;
      }
      if (rigGroup.lod1) {
        rigGroup.lod1.attributes = null;
        rigGroup.lod1.indices = null;
      }
      if (rigGroup.joints) {
        for (const jointNode of Object.values(rigGroup.joints)) {
          if (jointNode && jointNode.mesh) {
            jointNode.mesh.attributes = null;
            jointNode.mesh.indices = null;
          }
        }
      }
    }
  }

  if (scope) {
    try {
      if (typeof scope.onDispose === 'function') {
        const unsub = scope.onDispose(() => {
          cancelScopeHook = null;
          releaseRigBuffers();
        });
        if (typeof unsub === 'function' && !isDisposed) {
          cancelScopeHook = unsub;
        }
      } else if (typeof scope.trackDisposable === 'function') {
        _visualScopeSeq += 1;
        const tracked = scope.trackDisposable(
          () => {
            cancelScopeHook = null;
            releaseRigBuffers();
          },
          {
            id: `monster_visual_${entry.id}_${variantSeed}_${_visualScopeSeq}`,
            category: 'geometry',
          }
        );
        if (tracked && typeof tracked.release === 'function' && !isDisposed) {
          cancelScopeHook = () => tracked.release();
        }
      }
    } catch (err) {
      releaseRigBuffers();
      throw err;
    }
  }

  return {
    craftTier: 'v2_sculpted',
    get assetId() {
      return entry.id;
    },
    get object3D() {
      return rigGroup;
    },
    get disposed() {
      return isDisposed;
    },
    get bounds() {
      return rigGroup.bounds;
    },
    get stats() {
      return {
        ...rigGroup.stats,
        hasBakedAO: true,
        primitiveCount: rigGroup.primitiveCount,
        quadCount: rigGroup.quadCount,
        vertexCount: rigGroup.vertexCount,
        articulatedJointVertexCount: rigGroup.articulatedJointVertexCount,
        lod1PrimitiveCount: rigGroup.lod1.primitiveCount,
        lod1VertexCount: rigGroup.lod1.vertexCount,
        jointCount: rigGroup.children.length,
        drawCalls: rigGroup.drawCalls,
      };
    },
    animate(animState = 'idle', elapsed = 0, dt = 0.016) {
      if (isDisposed) return rigGroup;
      return animateArticulatedMonsterRig(rigGroup, animState, elapsed, dt);
    },
    dispose() {
      releaseRigBuffers();
    },
  };
}
