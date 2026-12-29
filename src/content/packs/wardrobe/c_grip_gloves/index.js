/**
 * @file src/content/packs/wardrobe/c_grip_gloves/index.js
 * Standalone Track C Wardrobe Pack: 8 Sculpted 1.5625 cm C-Grip Gloves & Gauntlets
 * (`pack_wardrobe_c_grip_gloves`).
 *
 * Coordinate-locked 1:1 to `buildV7HandSegment` (`V7_HAND_PITCH_M = 0.015625 m`)
 * in `hand_pivot_local` coordinates (`(v.x + 0.5) * gp`, `(v.y + 0.5) * gp`, `(v.z + 0.5) * gp`):
 *   - `hand.R` (side = -1): dorsal back-of-hand `-X`, inner palm & thumb `+X`,
 *     pinky/ulnar `-Z`, index/radial `+Z`, wrist/forearm `+Y`, curled fingers `-Y`.
 *   - `hand.L` (side = +1): exact integer mirror `x -> -1 - x` (plus true functional
 *     asymmetry on the archer draw-hand vs bow-hand bracer-gloves).
 *   - Every glove preserves the open C-grip weapon channel `(vx in [1,2], vy in [-7,-6])`
 *     and never culls protected regions (`HEAD`, `NECK`, `HAND_L`, `HAND_R`).
 *
 * Hard Guarantees:
 *   - Pure ESM with zero smooth primitives, zero emoji, zero spaced middle-dots.
 *   - Canonical semantic PBR material channels only (leather, fabric, silk, forged_metal,
 *     iron, brass, fur, timber, emissive_rune).
 *   - Zero top-level `build()` calls (100% lazy construction inside `buildVisual` / `build`).
 *   - 8 completely distinct sculpted 3D silhouettes with contrasting PBR roughness channels.
 */

import {
  VoxelCraftGrid,
  buildCraftAssetHandle,
} from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import {
  V7_HAND_PITCH_M,
  normalizeHexNumber,
  scaleLinearHex,
  hexNumberToString,
} from '../../../../avatar/HumanoidBodyCage.js';
import { IsekaiRelicAndGuildArtifactBase } from '../../../../registry/PolymorphicBaseClasses.js';
import { CONTRACT_VERSION } from '../../../../contracts/validators.js';

export const PACK_ID = 'pack_wardrobe_c_grip_gloves';
export const PACK_DOMAIN = 'wardrobe';
export const BASE_CLASSES_USED = Object.freeze(['IsekaiRelicAndGuildArtifactBase']);
export const GLOVE_PITCH_M = V7_HAND_PITCH_M; // 0.015625 m (1.5625 cm)

const PROTECTED_MASK = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const GLOVE_MOUNT_SLOTS = Object.freeze(['glove.L', 'glove.R']);
const GLOVE_REQUIRED_BONES = Object.freeze(['forearm.L', 'hand.L', 'forearm.R', 'hand.R']);

export const V7_GLOVE_IDS = Object.freeze([
  'glove_fingerless_travel_leather',
  'glove_archer_reinforced_bracer',
  'glove_padded_gambeson_mitts',
  'glove_forged_steel_plate_gauntlets',
  'glove_filigree_silver_spellcaster',
  'glove_fur_lined_winter_mittens',
  'glove_studded_rogue_leather',
  'glove_brass_riveted_smithing_gauntlets',
]);

function tone(hex, x, y, z, amp = 0.045) {
  const h = (((x * 374761393) ^ (y * 668265263) ^ (z * 2147483647)) >>> 0) % 7 - 3;
  return scaleLinearHex(hex, 1 + (h / 3) * amp) & 0xffffff;
}

/**
 * Hand-local voxel builder in canonical `hand.R` integer cell coords.
 * Mirroring to `hand.L` applies `x -> -1 - x` so `((x + 0.5) * gp)` flips sign cleanly.
 */
class HandShellSculptor {
  constructor() {
    this.map = new Map();
  }

  set(x, y, z, color, material) {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    this.map.set(`${ix},${iy},${iz}`, { x: ix, y: iy, z: iz, color: color & 0xffffff, material });
  }

  clear(x, y, z) {
    this.map.delete(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  }

  has(x, y, z) {
    return this.map.has(`${Math.round(x)},${Math.round(y)},${Math.round(z)}`);
  }

  box(x0, y0, z0, x1, y1, z1, colorOrFn, materialOrFn) {
    const ax0 = Math.min(x0, x1);
    const ax1 = Math.max(x0, x1);
    const ay0 = Math.min(y0, y1);
    const ay1 = Math.max(y0, y1);
    const az0 = Math.min(z0, z1);
    const az1 = Math.max(z0, z1);
    for (let y = ay0; y <= ay1; y += 1) {
      for (let z = az0; z <= az1; z += 1) {
        for (let x = ax0; x <= ax1; x += 1) {
          const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : tone(colorOrFn, x, y, z);
          const mat = typeof materialOrFn === 'function' ? materialOrFn(x, y, z) : materialOrFn;
          this.set(x, y, z, col, mat);
        }
      }
    }
  }

  /**
   * Draws a hollow rectangular ring tube from y0..y1 enclosing interior `(x0+1..x1-1, z0+1..z1-1)`.
   */
  hollowTube(x0, x1, y0, y1, z0, z1, colorOrFn, materialOrFn, opts = {}) {
    const bevelCorners = opts.bevelCorners === true;
    const skipFn = typeof opts.skipFn === 'function' ? opts.skipFn : null;
    for (let y = y0; y <= y1; y += 1) {
      for (let z = z0; z <= z1; z += 1) {
        for (let x = x0; x <= x1; x += 1) {
          const onWall = x === x0 || x === x1 || z === z0 || z === z1;
          if (!onWall) continue;
          if (bevelCorners && (x === x0 || x === x1) && (z === z0 || z === z1)) continue;
          if (skipFn && skipFn(x, y, z)) continue;
          const col = typeof colorOrFn === 'function' ? colorOrFn(x, y, z) : tone(colorOrFn, x, y, z);
          const mat = typeof materialOrFn === 'function' ? materialOrFn(x, y, z) : materialOrFn;
          this.set(x, y, z, col, mat);
        }
      }
    }
  }

  /**
   * Standard hollow wrist + palm sleeve wrapping snugly +1 voxel outside the bare V7 C-grip hand
   * (`handR`: palm x in [-2..+1], z in [-2.5..+2.5]), leaving the thumb attachment window open.
   */
  wrapWristAndPalm(yTop, yBot, colorFn, matFn, opts = {}) {
    const palmCol = typeof colorFn === 'function' ? colorFn : (x, y, z) => tone(colorFn, x, y, z);
    const palmMat = typeof matFn === 'function' ? matFn : () => matFn;
    const leaveThumbRootOpen = opts.leaveThumbRootOpen !== false;
    for (let y = yBot; y <= yTop; y += 1) {
      for (let z = -3; z <= 2; z += 1) {
        for (let x = -3; x <= 2; x += 1) {
          const onWall = x === -3 || x === 2 || z === -3 || z === 2;
          if (!onWall) continue;
          // Open medial passage where the thumb root joins palm (x=2, y=-5..-3, z=-1..1)
          if (leaveThumbRootOpen && x === 2 && y <= -3 && y >= -5 && z >= -1 && z <= 1) continue;
          this.set(x, y, z, palmCol(x, y, z), palmMat(x, y, z));
        }
      }
    }
  }

  /**
   * Wraps the curled C-grip outer fingers (`vy = -9..-5`) while keeping the inner C-grip
   * weapon channel (`vx in [1,2], vy in [-7,-6]`) strictly open.
   */
  wrapCurledFingers(colorFn, matFn, opts = {}) {
    const colOf = typeof colorFn === 'function' ? colorFn : (x, y, z) => tone(colorFn, x, y, z);
    const matOf = typeof matFn === 'function' ? matFn : () => matFn;
    const yMin = opts.yMin ?? -9;
    const yMax = opts.yMax ?? -5;
    const zMin = opts.zMin ?? -3;
    const zMax = opts.zMax ?? 2;
    const includeCurlCap = opts.includeCurlCap !== false;
    for (let y = yMin; y <= yMax; y += 1) {
      for (let z = zMin; z <= zMax; z += 1) {
        // Dorsal finger back (vx = -3)
        if (y >= -8) {
          this.set(-3, y, z, colOf(-3, y, z), matOf(-3, y, z));
        }
        // Ulnar (-Z) & radial (+Z) finger side walls
        if ((z === zMin || z === zMax) && y >= -8) {
          for (let x = -2; x <= 0; x += 1) {
            this.set(x, y, z, colOf(x, y, z), matOf(x, y, z));
          }
        }
        // Inner C-channel backing wall only at fingertip curl (y = -9..-8), never filling vy=-7..-6 at x>=1
        if (y === -9 && includeCurlCap) {
          for (let x = -2; x <= 1; x += 1) {
            this.set(x, -9, z, colOf(x, -9, z), matOf(x, -9, z));
          }
        }
        if (y === -8 && includeCurlCap && z >= zMin + 1 && z <= zMax - 1) {
          this.set(2, -8, z, colOf(2, -8, z), matOf(2, -8, z));
        }
      }
    }
  }

  /**
   * Wraps the separated V7 opposable thumb (`x in [2,3], y in [-6,-2], z in [-1,2]`),
   * leaving the C-grip channel cleanly below the thumb tip.
   */
  wrapThumb(colorFn, matFn, opts = {}) {
    const colOf = typeof colorFn === 'function' ? colorFn : (x, y, z) => tone(colorFn, x, y, z);
    const matOf = typeof matFn === 'function' ? matFn : () => matFn;
    const openTip = opts.openTip === true;
    // Upper saddle ridge over thumb base (vx=2..3, vy=-2, vz=-1..2)
    for (let x = 2; x <= (openTip ? 2 : 3); x += 1) {
      for (let z = -1; z <= 2; z += 1) {
        this.set(x, -2, z, colOf(x, -2, z), matOf(x, -2, z));
      }
    }
    // Front (+Z=2) and rear (-Z=-2) thumb sides
    const yBot = openTip ? -4 : -5;
    for (let y = yBot; y <= -3; y += 1) {
      for (let x = 2; x <= (openTip ? 2 : 3); x += 1) {
        this.set(x, y, 2, colOf(x, y, 2), matOf(x, y, 2));
        this.set(x, y, -2, colOf(x, y, -2), matOf(x, y, -2));
      }
    }
    // Full enclosed thumb tip cap (vx = 4, vy = -5..-3, vz = -1..1) + underside tip lip
    if (!openTip) {
      for (let y = -5; y <= -3; y += 1) {
        for (let z = -1; z <= 1; z += 1) {
          this.set(4, y, z, colOf(4, y, z), matOf(4, y, z));
        }
      }
      for (let z = -1; z <= 1; z += 1) {
        this.set(3, -6, z, colOf(3, -6, z), matOf(3, -6, z));
      }
    }
  }

  /**
   * Carves and enforces the open C-grip weapon channel so weapons never collide with glove fills.
   */
  enforceCGripChannel() {
    for (let z = -2; z <= 1; z += 1) {
      this.clear(1, -6, z);
      this.clear(2, -6, z);
      this.clear(1, -7, z);
      this.clear(2, -7, z);
    }
  }

  exportVoxels(side) {
    const isLeft = side > 0;
    const bone = isLeft ? 'hand.L' : 'hand.R';
    const region = isLeft ? 'HAND_L' : 'HAND_R';
    const out = [];
    for (const v of this.map.values()) {
      out.push({
        x: isLeft ? (-1 - v.x) : v.x,
        y: v.y,
        z: v.z,
        color: v.color,
        material: v.material,
        bone,
        region,
      });
    }
    return out;
  }
}

function resolvePalette(spec, opts) {
  const dp = opts?.dyePalette && typeof opts.dyePalette === 'object' ? opts.dyePalette : {};
  const primary = normalizeHexNumber(dp.primary, spec.defaults.primary);
  const secondary = normalizeHexNumber(dp.secondary, spec.defaults.secondary);
  const accent = normalizeHexNumber(dp.accent, spec.defaults.accent);
  const metal = normalizeHexNumber(dp.metal, spec.defaults.metal);
  return {
    primary,
    primaryHi: scaleLinearHex(primary, 1.24),
    primaryDk: scaleLinearHex(primary, 0.66),
    secondary,
    secondaryHi: scaleLinearHex(secondary, 1.22),
    secondaryDk: scaleLinearHex(secondary, 0.68),
    accent,
    accentHi: scaleLinearHex(accent, 1.26),
    accentDk: scaleLinearHex(accent, 0.72),
    metal,
    metalHi: scaleLinearHex(metal, 1.28),
    metalDk: scaleLinearHex(metal, 0.66),
    dyeStrings: Object.freeze({
      primary: hexNumberToString(primary),
      secondary: hexNumberToString(secondary),
      accent: hexNumberToString(accent),
      metal: hexNumberToString(metal),
    }),
  };
}

// ============================================================================
// 8 Hand-Crafted Sculptors (100% Distinct 3D Silhouettes, Zero Color-Swap Clones)
// ============================================================================

function sculptFingerlessTravelLeather(pal) {
  const s = new HandShellSculptor();
  // Short fitted palm & open-fingertip wrap (terminates cleanly at vy=-5, exposing curled bare fingertips!)
  s.wrapWristAndPalm(-1, -5, (x, y, z) => {
    const stitch = y === -5 && ((x + z) & 1) === 0;
    return tone(stitch ? pal.primaryDk : (x === 2 ? pal.secondary : pal.primary), x, y, z);
  }, (x, y) => (y === -1 && x === 2 ? 'fabric' : 'leather'));

  // Exposed-tip thumb cuff (openTip: true stops cleanly at thumb midpoint)
  s.wrapThumb((x, y, z) => tone(y === -4 ? pal.primaryDk : pal.primary, x, y, z), 'leather', { openTip: true });

  // Raised 3D stitched dorsal leather knuckle guard bolster (vx = -4, vy = -5..-4, vz = -2..+1)
  s.box(-4, -5, -2, -4, -4, 1, (x, y, z) => {
    const welt = z === -2 || z === 1;
    return tone(welt ? pal.primaryDk : pal.primaryHi, x, y, z);
  }, 'leather');
  // Subtle dorsal finger-knuckle notches stepping out on knuckle crest
  s.set(-4, -5, -1, pal.accent, 'brass');
  s.set(-4, -5, 0, pal.accent, 'brass');

  // Rolled leather wrist cuff (vy = 0..+1) with linen inner rim & 3D brass side buckle
  s.hollowTube(-4, 3, 0, 1, -4, 3, (x, y, z) => tone(y === 1 ? pal.primaryHi : pal.primaryDk, x, y, z), 'leather', { bevelCorners: true });
  s.hollowTube(-3, 2, 1, 1, -3, 2, (x, y, z) => tone(pal.secondary, x, y, z), 'fabric');
  // Protruding 3D brass side buckle clasp + leather tab on dorsal-radial wrist (vx = -4, vz = +2)
  s.set(-4, 0, 2, pal.metalHi, 'brass');
  s.set(-4, 1, 2, pal.metal, 'brass');
  s.set(-4, 0, 3, pal.metal, 'brass');
  s.set(-3, 0, 3, pal.primaryDk, 'leather');

  s.enforceCGripChannel();
  return { right: s.exportVoxels(-1), left: s.exportVoxels(1) };
}

function sculptArcherReinforcedBracer(pal) {
  const buildSide = (isBowHand) => {
    const s = new HandShellSculptor();
    // Base wrist & palm leather wrap
    s.wrapWristAndPalm(-1, -5, (x, y, z) => tone(x === 2 ? pal.primaryDk : pal.primary, x, y, z), 'leather');

    if (!isBowHand) {
      // DRAW HAND (hand.R): reinforced thick index/middle leather shooting tab + heavy thumb-ring guard;
      // pinky & ring edge stay open for tactile arrow-nock clearance
      s.wrapCurledFingers(
        (x, y, z) => tone(z >= 1 ? pal.accent : pal.primary, x, y, z),
        (x, y, z) => (z >= 1 && x === -3 ? 'timber' : 'leather'),
        { yMin: -9, yMax: -5, zMin: -1, zMax: 2, includeCurlCap: true }
      );
      s.wrapThumb((x, y, z) => tone(x === 4 ? pal.accentHi : pal.primary, x, y, z), (x) => (x === 4 ? 'timber' : 'leather'));
      // Raised horn/wood thumb-release ring collar on draw thumb
      s.box(3, -4, 0, 4, -4, 2, (x, y, z) => tone(pal.metal, x, y, z), 'brass');
    } else {
      // BOW HAND (hand.L): open-finger grip strap + sculpted rigid arrow-pass bolster along radial thumb-index web!
      s.wrapThumb((x, y, z) => tone(pal.primary, x, y, z), 'leather', { openTip: true });
      // Rigid dorsal-radial bowstring & arrow-pass shield ridge (vz = +3, vy = -5..-1)
      s.box(-3, -5, 3, 1, -1, 3, (x, y, z) => tone(x === -3 ? pal.accentHi : pal.accent, x, y, z), 'timber');
      s.box(-4, -4, 1, -4, -2, 2, (x, y, z) => tone(pal.primaryHi, x, y, z), 'leather');
      // Single protective leather grip loop across palm-back
      s.box(-3, -6, -2, -3, -5, 2, (x, y, z) => tone(pal.primaryDk, x, y, z), 'leather');
    }

    // Elongated laced leather forearm bracer extending cleanly 6 voxels up forearm (vy = 0..+6)
    s.hollowTube(-4, 3, 0, 6, -4, 3, (x, y, z) => {
      if (y === 6 || y === 0) return tone(pal.primaryDk, x, y, z);
      if (z === 3 && y >= 1 && y <= 5) return tone(pal.primaryHi, x, y, z);
      return tone(pal.primary, x, y, z);
    }, 'leather', { bevelCorners: true });

    // Raised inner-bowstring guard plate on anterior forearm (+Z = 4, vy = 1..5)
    s.box(-2, 1, 4, 1, 5, 4, (x, y, z) => tone(y === 3 ? pal.accentHi : pal.accent, x, y, z), 'timber');

    // Dorsal lacing channel with alternating gleaming brass eyelets & waxed cord cross-laces (vx = -4)
    for (let y = 1; y <= 5; y += 1) {
      if (y % 2 === 1) {
        s.set(-4, y, -2, pal.metalHi, 'brass');
        s.set(-4, y, 1, pal.metalHi, 'brass');
        s.set(-4, y, -1, pal.secondary, 'fabric');
        s.set(-4, y, 0, pal.secondary, 'fabric');
      } else {
        s.set(-4, y, -1, pal.secondaryDk, 'fabric');
        s.set(-4, y, 0, pal.secondaryDk, 'fabric');
      }
    }
    // Stitched top bracer cuff lip + brass strap cinch at vy = +6
    s.set(-4, 6, -1, pal.metal, 'brass');
    s.set(-4, 6, 0, pal.metal, 'brass');

    s.enforceCGripChannel();
    return s;
  };

  return {
    right: buildSide(false).exportVoxels(-1),
    left: buildSide(true).exportVoxels(1),
  };
}

function sculptPaddedGambesonMitts(pal) {
  const s = new HandShellSculptor();
  // Base quilted linen hand body + dark supple leather inner palm
  s.wrapWristAndPalm(
    -1,
    -5,
    (x, y, z) => {
      if (x === 2) return tone(pal.secondary, x, y, z);
      const diamond = ((x + y + z + 16) % 3 === 0);
      return tone(diamond ? pal.primaryDk : pal.primary, x, y, z);
    },
    (x) => (x === 2 ? 'leather' : 'fabric')
  );

  // Rounded enclosed mitten dome wrapping curled fingers with leather palm traction
  s.wrapCurledFingers(
    (x, y, z) => {
      if (x >= 1 || y === -9) return tone(pal.secondary, x, y, z);
      const baffle = ((y + z + 16) % 2 === 0);
      return tone(baffle ? pal.primaryHi : pal.primary, x, y, z);
    },
    (x, y) => (x >= 1 || y === -9 ? 'leather' : 'fabric')
  );

  // Plush articulated quilted thumb pocket with leather inner pad
  s.wrapThumb(
    (x, y, z) => tone(x <= 2 ? pal.secondary : pal.primary, x, y, z),
    (x) => (x <= 2 ? 'leather' : 'fabric')
  );

  // Thick diamond-baffle dorsal padding cushion stepping outward on back of hand (vx = -4, vy = -8..-2)
  for (let y = -8; y <= -2; y += 1) {
    for (let z = -3; z <= 2; z += 1) {
      if ((y === -8 || y === -2) && (z === -3 || z === 2)) continue;
      const quiltSeam = ((y + z + 16) % 3 === 0) || ((y - z + 16) % 3 === 0);
      s.set(-4, y, z, tone(quiltSeam ? pal.primaryDk : pal.primaryHi, -4, y, z), 'fabric');
    }
  }
  // Extra center dorsal pillow puff (vx = -5, vy = -6..-4, vz = -1..0)
  s.box(-5, -6, -1, -5, -4, 0, (x, y, z) => tone(pal.primaryHi, x, y, z), 'fabric');

  // Cinched corded wrist cuff (vy = 0..+2) with leather drawstring & brass aglet dangling off ulnar side
  s.hollowTube(-4, 3, 0, 2, -4, 3, (x, y, z) => {
    if (y === 0) return tone(pal.secondaryDk, x, y, z);
    return tone(y === 2 ? pal.primaryHi : pal.primary, x, y, z);
  }, (x, y) => (y === 0 ? 'leather' : 'fabric'), { bevelCorners: true });
  // Hanging braided leather cord & brass toggle off ulnar wrist (-Z = -4)
  s.set(-1, 0, -4, pal.secondary, 'leather');
  s.set(-1, -1, -4, pal.secondaryDk, 'leather');
  s.set(-1, -2, -4, pal.metalHi, 'brass');

  s.enforceCGripChannel();
  return { right: s.exportVoxels(-1), left: s.exportVoxels(1) };
}

function sculptForgedSteelPlateGauntlets(pal) {
  const s = new HandShellSculptor();
  // Dark supple leather inner-palm glove foundation + forged steel outer plating
  s.wrapWristAndPalm(
    -1,
    -5,
    (x, y, z) => tone(x === 2 ? pal.secondary : (y === -2 ? pal.accentDk : pal.primary), x, y, z),
    (x, y) => (x === 2 ? 'leather' : (y === -2 ? 'iron' : 'forged_metal'))
  );

  // Overlapping articulated beveled metal finger lames stepping outward at every knuckle joint!
  s.wrapCurledFingers(
    (x, y, z) => {
      if (x >= 1) return tone(pal.secondary, x, y, z);
      const isGroove = y === -6 || y === -8;
      return tone(isGroove ? pal.accentDk : pal.primary, x, y, z);
    },
    (x, y) => (x >= 1 ? 'leather' : (y === -6 || y === -8 ? 'iron' : 'forged_metal'))
  );
  // Raised overlapping horizontal finger lames stepping proud to vx = -4
  for (const lameY of [-7, -5, -3]) {
    for (let z = -3; z <= 2; z += 1) {
      const edge = z === -3 || z === 2;
      s.set(-4, lameY, z, tone(edge ? pal.primaryDk : pal.primaryHi, -4, lameY, z), 'forged_metal');
    }
  }
  // Articulated metal thumb plates + leather underside
  s.wrapThumb(
    (x, y, z) => tone(y === -4 ? pal.accentDk : pal.primaryHi, x, y, z),
    (x, y) => (y === -6 ? 'leather' : (y === -4 ? 'iron' : 'forged_metal'))
  );
  s.set(4, -3, 0, pal.metal, 'brass');

  // Iconic spiked gothic knuckle crest protruding to vx = -5 along vy = -4!
  s.box(-4, -4, -3, -4, -4, 2, (x, y, z) => tone(pal.primaryHi, x, y, z), 'forged_metal');
  for (const sz of [-2, 0, 2]) {
    s.set(-5, -4, sz, pal.primaryHi, 'forged_metal');
    s.set(-5, -5, sz, pal.accent, 'iron');
  }

  // Hourglass gothic plate gauntlet cuff: pinched articulated wrist (vy=0) flaring out to wide beveled bell (vy=+1..+5)!
  s.hollowTube(-3, 2, 0, 0, -3, 2, (x, y, z) => tone(pal.accentDk, x, y, z), 'iron');
  s.hollowTube(-4, 3, 1, 2, -4, 3, (x, y, z) => tone(pal.primary, x, y, z), 'forged_metal', { bevelCorners: true });
  s.hollowTube(-5, 4, 3, 5, -4, 3, (x, y, z) => {
    const isTrim = y === 5 || (x === -5 && z === 0);
    return tone(isTrim ? pal.metalHi : (y === 3 ? pal.primaryDk : pal.primaryHi), x, y, z);
  }, (x, y, z) => ((y === 5 || (x === -5 && z === 0)) ? 'brass' : 'forged_metal'), { bevelCorners: true });
  // Dorsal pointed gothic cuff crest peak at vy = +6, vx = -5
  s.box(-5, 6, -1, -5, 6, 0, (x, y, z) => tone(pal.metalHi, x, y, z), 'brass');

  s.enforceCGripChannel();
  return { right: s.exportVoxels(-1), left: s.exportVoxels(1) };
}

function sculptFiligreeSilverSpellcaster(pal) {
  const s = new HandShellSculptor();
  // Sleek fitted midnight-silk evening/mage glove with thin dark-plum palm leather
  s.wrapWristAndPalm(
    -1,
    -5,
    (x, y, z) => tone(x === 2 ? pal.secondary : pal.primary, x, y, z),
    (x) => (x === 2 ? 'leather' : 'silk')
  );
  s.wrapCurledFingers(
    (x, y, z) => tone(x >= 1 ? pal.secondary : pal.primary, x, y, z),
    (x) => (x >= 1 ? 'leather' : 'silk')
  );
  s.wrapThumb(
    (x, y, z) => tone(y === -6 ? pal.secondary : pal.primary, x, y, z),
    (x, y) => (y === -6 ? 'leather' : 'silk')
  );

  // Raised silver forged_metal arcane diamond filigree lattice along dorsal back of hand (vx = -4)
  const filigreePts = [
    [-4, -6, -1], [-4, -6, 0],
    [-4, -5, -2], [-4, -5, 1],
    [-4, -4, -2], [-4, -4, 1],
    [-4, -3, -2], [-4, -3, 1],
    [-4, -2, -1], [-4, -2, 0],
    [-4, -1, -1], [-4, -1, 0],
  ];
  for (const [fx, fy, fz] of filigreePts) {
    s.set(fx, fy, fz, tone(pal.metalHi, fx, fy, fz, 0.03), 'forged_metal');
  }
  // Radiant emissive_rune arcane knuckle focus sigil inset inside the silver filigree diamond!
  s.set(-4, -4, -1, pal.accentHi, 'emissive_rune');
  s.set(-4, -4, 0, pal.accent, 'emissive_rune');
  s.set(-4, -5, -1, pal.accent, 'emissive_rune');
  s.set(-4, -3, 0, pal.accent, 'emissive_rune');

  // Graceful asymmetric scalloped flared silk cuff (peaking taller on dorsal side to vy=+4, dipping on palm to vy=+2)
  s.hollowTube(-4, 3, 0, 4, -4, 3, (x, y, z) => {
    const isTrim = (x === -4 && y === 4) || (x === 3 && y === 2) || ((z === -4 || z === 3) && y === 3);
    if (isTrim) return tone(pal.metalHi, x, y, z, 0.02);
    return tone(y >= 2 ? pal.primaryHi : pal.primary, x, y, z);
  }, (x, y, z) => {
    const isTrim = (x === -4 && y === 4) || (x === 3 && y === 2) || ((z === -4 || z === 3) && y === 3);
    return isTrim ? 'forged_metal' : 'silk';
  }, {
    bevelCorners: true,
    skipFn: (x, y, z) => {
      // Sculpt scalloped asymmetrical petal edge: tall on dorsal (-X), lower on inner palm (+X)
      if (x === 3 && y > 2) return true;
      if ((z === -4 || z === 3) && y > 3) return true;
      if (x === -4 && y === 4 && (z < -1 || z > 0)) return true;
      return false;
    },
  });
  // Glowing rune clasp pin centered on the dorsal scalloped cuff crest
  s.set(-4, 2, -1, pal.accentHi, 'emissive_rune');
  s.set(-4, 2, 0, pal.accentHi, 'emissive_rune');
  s.set(-4, 3, -1, pal.metalHi, 'forged_metal');
  s.set(-4, 3, 0, pal.metalHi, 'forged_metal');

  s.enforceCGripChannel();
  return { right: s.exportVoxels(-1), left: s.exportVoxels(1) };
}

function sculptFurLinedWinterMittens(pal) {
  const s = new HandShellSculptor();
  // Weather-tanned insulated hide mitten body + crimson woven alpine trim band at wrist (vy = -2)
  s.wrapWristAndPalm(
    -1,
    -5,
    (x, y, z) => {
      if (y === -2) {
        const pattern = ((x + z + 16) % 2 === 0);
        return tone(pattern ? pal.accentHi : pal.accentDk, x, y, z);
      }
      return tone(x === 2 ? pal.primaryDk : pal.primary, x, y, z);
    },
    (x, y) => (y === -2 ? 'fabric' : 'leather')
  );

  // Insulated rounded hide mitten dome enclosing fingers + sturdy separated thumb pocket
  s.wrapCurledFingers((x, y, z) => tone(y <= -8 ? pal.primaryDk : pal.primary, x, y, z), 'leather');
  s.wrapThumb((x, y, z) => tone(x === 4 ? pal.primaryHi : pal.primary, x, y, z), 'leather');
  // Rounded padded winter hide dome swell on dorsal mitten back (vx = -4, vy = -7..-4, vz = -2..+1)
  s.box(-4, -7, -2, -4, -4, 1, (x, y, z) => tone(y === -5 ? pal.primaryHi : pal.primary, x, y, z), 'leather');
  // Tiny brass mitten-cord eyelet on ulnar trim band
  s.set(-3, -2, -3, pal.metalHi, 'brass');

  // Plush chunky sculpted fur cuff roll billowing organically around wrist (vy = -1..+3)
  s.hollowTube(-4, 3, -1, 3, -4, 3, (x, y, z) => {
    const tuft = (((x * 11 + y * 17 + z * 23) & 3) === 0);
    return tone(tuft ? pal.secondaryHi : (y === -1 ? pal.secondaryDk : pal.secondary), x, y, z, 0.06);
  }, 'fur', { bevelCorners: false });
  // Organic staggered outer shaggy fur tufts bursting out to vx = -5/+4 and vz = -5/+4 at vy = 0..+2
  for (let y = 0; y <= 2; y += 1) {
    for (let z = -3; z <= 2; z += 1) {
      if (((y + z + 16) % 2) === 0 || y === 1) {
        s.set(-5, y, z, tone(pal.secondaryHi, -5, y, z, 0.06), 'fur');
        s.set(4, y, z, tone(pal.secondary, 4, y, z, 0.06), 'fur');
      }
    }
    for (let x = -3; x <= 2; x += 1) {
      if (((x + y + 16) % 2) === 0 || y === 1) {
        s.set(x, y, -4, tone(pal.secondary, x, y, -4, 0.06), 'fur');
        s.set(x, y, 3, tone(pal.secondaryHi, x, y, 3, 0.06), 'fur');
      }
    }
  }

  s.enforceCGripChannel();
  return { right: s.exportVoxels(-1), left: s.exportVoxels(1) };
}

function sculptStuddedRogueLeather(pal) {
  const s = new HandShellSculptor();
  // Sleek fitted smoked-charcoal leather hugging hand & fingers closely
  s.wrapWristAndPalm(
    -1,
    -5,
    (x, y, z) => {
      // Reinforced horizontal palm traction grip bars at vy=-4 and vy=-3
      const gripBar = x === 2 && (y === -4 || y === -3);
      return tone(gripBar ? pal.primaryDk : pal.primary, x, y, z);
    },
    'leather'
  );
  s.wrapCurledFingers((x, y, z) => tone(y === -9 ? pal.primaryDk : pal.primary, x, y, z), 'leather');
  s.wrapThumb((x, y, z) => tone(pal.primary, x, y, z), 'leather');

  // 4 distinct raised 3D iron knuckle combat studs across dorsal knuckles (vx = -4)
  s.set(-4, -5, -3, pal.accentHi, 'iron');
  s.set(-4, -5, -1, pal.accentHi, 'iron');
  s.set(-4, -5, 1, pal.accentHi, 'iron');
  s.set(-4, -4, 2, pal.accentHi, 'iron');
  // Subtle leather knuckle strip backing the studs
  s.box(-3, -5, -3, -3, -4, 2, (x, y, z) => tone(pal.primaryDk, x, y, z), 'leather');

  // Dual strapped wrist cuff: recessed matte woven gusset (vy = 0..+2) cinched by 2 distinct raised straps (vy = 0 & +2)
  s.hollowTube(-3, 2, 0, 2, -3, 2, (x, y, z) => tone(pal.secondary, x, y, z), 'fabric');
  // Strap 1 (vy = 0) & Strap 2 (vy = +2) stepping proud to [-4..+3, -4..+3] with visible fabric groove at vy = +1!
  for (const strapY of [0, 2]) {
    s.hollowTube(-4, 3, strapY, strapY, -4, 3, (x, y, z) => tone(pal.primaryHi, x, y, z), 'leather', { bevelCorners: true });
    // Micro brass buckle on outer dorsal-ulnar edge of BOTH wrist straps!
    s.set(-4, strapY, -2, pal.metalHi, 'brass');
    s.set(-4, strapY, -1, pal.metal, 'brass');
  }
  // Vertical leather keeper loop bridging the two straps on dorsal center
  s.set(-4, 1, 0, pal.primaryDk, 'leather');

  s.enforceCGripChannel();
  return { right: s.exportVoxels(-1), left: s.exportVoxels(1) };
}

function sculptBrassRivetedSmithingGauntlets(pal) {
  const s = new HandShellSculptor();
  // Heavy oiled dark-umber forge hide wrapping hand & fingers with thick heat protection
  s.wrapWristAndPalm(-1, -5, (x, y, z) => tone(x === 2 ? pal.primaryDk : pal.primary, x, y, z), 'leather');
  s.wrapCurledFingers((x, y, z) => tone(y === -9 ? pal.primaryDk : pal.primary, x, y, z), 'leather');
  s.wrapThumb((x, y, z) => tone(pal.primary, x, y, z), 'leather');

  // Reinforced armored leather + forged-metal thumb shield protecting thumb from forge sparks (vx = +4, vy = -6..-2)
  s.box(4, -5, -1, 4, -2, 2, (x, y, z) => tone(y === -3 ? pal.accentHi : pal.primaryHi, x, y, z), (x, y) => (y === -3 ? 'forged_metal' : 'leather'));
  s.set(4, -2, 1, pal.metalHi, 'brass');

  // Thick horizontal forged-metal dorsal heat-bar bolted across back of hand (vx = -4..-5, vy = -5..-3, vz = -2..+1)
  s.box(-4, -5, -2, -4, -3, 1, (x, y, z) => tone(pal.accent, x, y, z), 'forged_metal');
  s.box(-5, -4, -1, -5, -4, 0, (x, y, z) => tone(pal.accentHi, x, y, z), 'forged_metal');
  // Chunky raised brass dome bolts pinning both ends of the heat-bar!
  s.set(-5, -4, -2, pal.metalHi, 'brass');
  s.set(-5, -4, 1, pal.metalHi, 'brass');

  // Wide protective flared forge bell gauntlet cuff (vy = 0..+5)
  s.hollowTube(-4, 3, 0, 2, -4, 3, (x, y, z) => tone(pal.primary, x, y, z), 'leather', { bevelCorners: true });
  s.hollowTube(-5, 4, 3, 4, -4, 3, (x, y, z) => tone(y === 3 ? pal.primaryDk : pal.primaryHi, x, y, z), 'leather', { bevelCorners: true });
  // Stiffened blackened iron mouth reinforcement band at top of bell cuff (vy = +5)
  s.hollowTube(-5, 4, 5, 5, -4, 3, (x, y, z) => tone(pal.secondaryHi, x, y, z), 'iron', { bevelCorners: true });

  // Chunky protruding brass rivets studded all around upper bell cuff rim (vy = +4)
  for (const [rx, rz] of [[-5, -2], [-5, 1], [4, -2], [4, 1], [-2, -4], [1, -4], [-2, 3], [1, 3]]) {
    s.set(rx, 4, rz, pal.metalHi, 'brass');
  }
  // Extra dorsal rivet row at vy = +1
  s.set(-4, 1, -2, pal.metal, 'brass');
  s.set(-4, 1, 1, pal.metal, 'brass');

  s.enforceCGripChannel();
  return { right: s.exportVoxels(-1), left: s.exportVoxels(1) };
}

// ============================================================================
// 8 Neutral Semantic Glove Specifications (Zero Provisional Polity Names)
// ============================================================================

const GLOVE_SPECS = Object.freeze([
  Object.freeze({
    id: 'glove_fingerless_travel_leather',
    name: '旅行露指皮手套',
    nameEn: 'Leather Fingerless Travel Gloves',
    lore: '短口卷边旅人皮手套，露出指尖便于稳握缰绳与工具，手背缝有加厚护指垫与铜侧扣。',
    layer: 1,
    layerToken: 'L1',
    clearanceM: 0.012,
    cuffExtendsForearmV: 2,
    materialId: 'leather',
    materials: Object.freeze(['leather', 'brass', 'fabric']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'leather', 'travel', 'fingerless']),
    defaults: Object.freeze({ primary: 0x7c4e2a, secondary: 0xc2b092, accent: 0xd8a848, metal: 0xd8a848 }),
    defaultPrimaryDyeId: 'saddle_ochre',
    defaultSecondaryDyeId: 'unbleached_linen',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.172, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.172, y: 0.141, z: 0.078 }),
    }),
    sculpt: sculptFingerlessTravelLeather,
  }),
  Object.freeze({
    id: 'glove_archer_reinforced_bracer',
    name: '游弓加固护腕手套',
    nameEn: 'Reinforced Archer Bracer-Gloves',
    lore: '左右手异形设计的猎弓护腕手套，拉弦手缝有硬革指垫与扳指护环，持弓手配有防弦刮长护臂与箭台棱脊。',
    layer: 2,
    layerToken: 'L2',
    clearanceM: 0.020,
    cuffExtendsForearmV: 7,
    materialId: 'leather',
    materials: Object.freeze(['leather', 'brass', 'fabric', 'timber']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'archer', 'bracer', 'asymmetric']),
    defaults: Object.freeze({ primary: 0x523b26, secondary: 0xd2c3a4, accent: 0x9b6b3e, metal: 0xcfa042 }),
    defaultPrimaryDyeId: 'forest_umber',
    defaultSecondaryDyeId: 'waxed_cord',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.172, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.172, y: 0.250, z: 0.094 }),
    }),
    sculpt: sculptArcherReinforcedBracer,
  }),
  Object.freeze({
    id: 'glove_padded_gambeson_mitts',
    name: '绗缝衬棉护手',
    nameEn: 'Padded Gambeson Mitts',
    lore: '菱格厚绗缝亚麻衬棉护手，内掌加缝揉制抓握软革，独立拇指分槽并在腕口配有系带铜坠。',
    layer: 2,
    layerToken: 'L2',
    clearanceM: 0.022,
    cuffExtendsForearmV: 3,
    materialId: 'fabric',
    materials: Object.freeze(['fabric', 'leather', 'brass']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'gambeson', 'quilted', 'padded']),
    defaults: Object.freeze({ primary: 0xcab894, secondary: 0x6b4528, accent: 0x8f7e60, metal: 0xd0a244 }),
    defaultPrimaryDyeId: 'natural_ecru',
    defaultSecondaryDyeId: 'tan_hide',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.188, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.188, y: 0.188, z: 0.078 }),
    }),
    sculpt: sculptPaddedGambesonMitts,
  }),
  Object.freeze({
    id: 'glove_forged_steel_plate_gauntlets',
    name: '锻钢关节板甲护手',
    nameEn: 'Forged Steel Plate Gauntlets',
    lore: '叠片式锻钢关节护手，指背铸有尖棱指节脊，沙漏收腰喇叭护腕配黄铜滚边与深革内衬。',
    layer: 3,
    layerToken: 'L3',
    clearanceM: 0.032,
    cuffExtendsForearmV: 7,
    materialId: 'forged_metal',
    materials: Object.freeze(['forged_metal', 'iron', 'brass', 'leather']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'plate', 'gauntlet', 'armor']),
    defaults: Object.freeze({ primary: 0x9aa4b0, secondary: 0x382820, accent: 0x525a64, metal: 0xdca944 }),
    defaultPrimaryDyeId: 'burnished_steel',
    defaultSecondaryDyeId: 'charcoal_leather',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.188, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.188, y: 0.250, z: 0.078 }),
    }),
    sculpt: sculptForgedSteelPlateGauntlets,
  }),
  Object.freeze({
    id: 'glove_filigree_silver_spellcaster',
    name: '银丝纹饰施法手套',
    nameEn: 'Filigree Silver Spellcaster Gloves',
    lore: '贴合手型的夜蓝丝绸施法手套，手背浮雕银丝菱纹并镶嵌微光法术聚焦印记，袖口呈花瓣微喇剪裁。',
    layer: 2,
    layerToken: 'L2',
    clearanceM: 0.020,
    cuffExtendsForearmV: 5,
    materialId: 'silk',
    materials: Object.freeze(['silk', 'forged_metal', 'emissive_rune', 'leather']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'silk', 'spellcaster', 'filigree']),
    defaults: Object.freeze({ primary: 0x262d54, secondary: 0x33243b, accent: 0x6ce8ff, metal: 0xd4dce6 }),
    defaultPrimaryDyeId: 'midnight_indigo',
    defaultSecondaryDyeId: 'veinsilver_trim',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.172, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.172, y: 0.219, z: 0.078 }),
    }),
    sculpt: sculptFiligreeSilverSpellcaster,
  }),
  Object.freeze({
    id: 'glove_fur_lined_winter_mittens',
    name: '毛边冬绒连指手套',
    nameEn: 'Fur-Lined Winter Mittens',
    lore: '耐寒鞣革连指冬绒手套，腕口翻卷蓬松厚毛绒并配绯红织纹镶带，拇指分槽兼顾保暖与握持。',
    layer: 3,
    layerToken: 'L3',
    clearanceM: 0.028,
    cuffExtendsForearmV: 4,
    materialId: 'fur',
    materials: Object.freeze(['fur', 'leather', 'fabric', 'brass']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'winter', 'fur', 'mittens']),
    defaults: Object.freeze({ primary: 0x6c462c, secondary: 0xe2d8c8, accent: 0x9b2c30, metal: 0xd4a44a }),
    defaultPrimaryDyeId: 'weathered_chestnut',
    defaultSecondaryDyeId: 'winter_fleece',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.188, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.188, y: 0.203, z: 0.078 }),
    }),
    sculpt: sculptFurLinedWinterMittens,
  }),
  Object.freeze({
    id: 'glove_studded_rogue_leather',
    name: '铆钉轻甲皮手套',
    nameEn: 'Studded Rogue Leather Gloves',
    lore: '炭黑贴身轻甲皮手套，指节嵌有四枚立体锻铁铆钉，双道腕带配黄铜小扣并在掌心压有防滑纹条。',
    layer: 2,
    layerToken: 'L2',
    clearanceM: 0.018,
    cuffExtendsForearmV: 3,
    materialId: 'leather',
    materials: Object.freeze(['leather', 'iron', 'brass', 'fabric']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'rogue', 'studded', 'stealth']),
    defaults: Object.freeze({ primary: 0x2c2b30, secondary: 0x454a52, accent: 0x7a838e, metal: 0xcda046 }),
    defaultPrimaryDyeId: 'smoked_charcoal',
    defaultSecondaryDyeId: 'dark_iron',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.172, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.172, y: 0.188, z: 0.078 }),
    }),
    sculpt: sculptStuddedRogueLeather,
  }),
  Object.freeze({
    id: 'glove_brass_riveted_smithing_gauntlets',
    name: '黄铜铆接锻造护手',
    nameEn: 'Brass-Riveted Smithing Gauntlets',
    lore: '重油深褐隔热锻造护手，手背铆接厚实锻钢防渣横梁与护拇盾片，阔口喇叭护腕密嵌粗黄铜铆钉。',
    layer: 3,
    layerToken: 'L3',
    clearanceM: 0.030,
    cuffExtendsForearmV: 6,
    materialId: 'leather',
    materials: Object.freeze(['leather', 'brass', 'forged_metal', 'iron']),
    tags: Object.freeze(['wardrobe', 'gloves', 'c_grip', 'smithing', 'gauntlet', 'riveted']),
    defaults: Object.freeze({ primary: 0x4a2f1d, secondary: 0x3b4047, accent: 0x7b8590, metal: 0xdca840 }),
    defaultPrimaryDyeId: 'oiled_umber',
    defaultSecondaryDyeId: 'forged_brass',
    bounds: Object.freeze({
      min: Object.freeze({ x: -0.188, y: 0, z: -0.078 }),
      max: Object.freeze({ x: 0.188, y: 0.234, z: 0.078 }),
    }),
    sculpt: sculptBrassRivetedSmithingGauntlets,
  }),
]);

const SPEC_BY_ID = new Map(GLOVE_SPECS.map((s) => [s.id, s]));

function makeV7Meta(spec) {
  return Object.freeze({
    glovesNative: true,
    pitchM: GLOVE_PITCH_M,
    cGripOpenChannel: true,
    bilateralPair: true,
    cuffExtendsForearmV: spec.cuffExtendsForearmV,
    asymmetricHands: spec.id === 'glove_archer_reinforced_bracer',
  });
}

function buildShowcaseGrid(spec, rightVoxels, leftVoxels, lodLevel) {
  const step = lodLevel >= 1 ? 2 : 1;
  // Place right glove on -X side and left glove on +X side with a crisp 6-voxel gap
  // so both sculpted gloves stand cleanly side-by-side as 2 balanced components grounded at y = 0.
  const all = [];
  for (const v of rightVoxels) all.push({ ...v, sx: v.x - 7 });
  for (const v of leftVoxels) all.push({ ...v, sx: v.x + 7 });

  let minX = Infinity, maxX = -Infinity;
  let minY = Infinity, maxY = -Infinity;
  let minZ = Infinity, maxZ = -Infinity;
  for (const v of all) {
    if (v.sx < minX) minX = v.sx;
    if (v.sx > maxX) maxX = v.sx;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
    if (v.z < minZ) minZ = v.z;
    if (v.z > maxZ) maxZ = v.z;
  }

  const dimX = Math.max(4, Math.ceil((maxX - minX + 1) / step) + 2);
  const dimY = Math.max(4, Math.ceil((maxY - minY + 1) / step) + 2);
  const dimZ = Math.max(4, Math.ceil((maxZ - minZ + 1) / step) + 2);
  const grid = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: GLOVE_PITCH_M * step,
    materialKeys: spec.materials,
  });

  const matIndex = new Map(spec.materials.map((m, idx) => [m, idx + 1]));
  const seen = new Set();
  for (const v of all) {
    const gx = Math.floor((v.sx - minX) / step) + 1;
    const gy = Math.floor((v.y - minY) / step); // Grounded cleanly at y = 0
    const gz = Math.floor((v.z - minZ) / step) + 1;
    const key = `${gx},${gy},${gz}`;
    if (step > 1 && seen.has(key)) continue;
    seen.add(key);
    grid.set(gx, gy, gz, v.color, matIndex.get(v.material) || 1);
  }
  return grid;
}

/**
 * Builds the coordinate-locked 1.5625 cm `hand_pivot_local` wearable descriptor for any
 * of the 8 C-grip gloves & gauntlets.
 */
export function buildGloveWearableDescriptor(entryId, opts = {}) {
  const spec = SPEC_BY_ID.get(entryId);
  if (!spec) {
    throw new Error(`Unknown C-grip glove entryId: ${JSON.stringify(entryId)}`);
  }
  const pal = resolvePalette(spec, opts);
  const { right, left } = spec.sculpt(pal);
  const v7Meta = makeV7Meta(spec);
  return {
    id: spec.id,
    name: spec.nameEn,
    nameZh: spec.name,
    voxelSizeMeters: GLOVE_PITCH_M,
    v7LocalPitchM: GLOVE_PITCH_M,
    v7HandOriginMode: 'hand_pivot_local',
    hostSlot: 'gloves',
    slot: 'gloves',
    rigSchema: 'voxel_v3_wearable',
    cageId: 'teardown_v7_option3',
    mountSlot: 'glove.L',
    mountSlots: [...GLOVE_MOUNT_SLOTS],
    layer: spec.layer,
    coverageMask: [],
    occludesBodyRegions: [],
    preserveMask: [...PROTECTED_MASK],
    expectedConnectedComponents: 2,
    v7Meta,
    wearableParts: [
      { bone: 'hand.R', region: 'HAND_R', voxels: right },
      { bone: 'hand.L', region: 'HAND_L', voxels: left },
    ],
    dyePalette: pal.dyeStrings,
    dispose() {},
  };
}

function createGloveEntry(spec) {
  const v7Meta = makeV7Meta(spec);
  const iconRecipe = Object.freeze({
    recipeId: `icon_${spec.id}`,
    assetId: spec.id,
    track: 'atlas',
    projection: 'orthographic',
    geometryId: `geo_${spec.id}`,
    azimuthDeg: 32,
    elevationDeg: 22,
    bakeResolutionPx: 256,
    outputSizePx: 128,
    cameraFramingRatio: 0.84,
    safePaddingRatio: 0.08,
    tintChannels: Object.freeze(['primary', 'secondary', 'fixed']),
    primaryMaterialIds: Object.freeze([spec.materials[0]]),
    secondaryMaterialIds: Object.freeze([spec.materials[1] || spec.materials[0]]),
    fixedMaterialIds: Object.freeze([spec.materials[spec.materials.length - 1]]),
    canonicalBodyProfile: 'teardown_v7_option3',
  });

  const colliders = Object.freeze([
    Object.freeze({
      id: `${spec.id}_col_pickup`,
      kind: 'aabb',
      layerMask: 0,
      isTrigger: true,
      ownerId: spec.id,
      floorId: 0,
      revision: 1,
      tag: 'garment_gloves',
      bounds: spec.bounds,
    }),
  ]);

  const budget = Object.freeze({
    category: 'garment',
    geometryMode: 'greedy_micro_voxel',
    maxPrimitives: 84,
    declaredPrimitives: 64,
    maxVertices: 4200,
    declaredVertices: 2800,
    maxDrawCalls: 2,
    declaredDrawCalls: 2,
    sharedMaterialKeys: spec.materials,
    instanced: false,
    voxelSizeMeters: GLOVE_PITCH_M,
    usesSmoothPrimitives: false,
    geometryPrimitives: Object.freeze(['greedy_voxel_quads', 'stepped_micro_voxel_boxes']),
  });

  // Note: garmentMeta.slot uses frozen FASHION_SLOTS fallback ('upper_outfit') for contract
  // validator parity while hostSlot/slot/mountSlots expose the canonical 'gloves' slot cleanly.
  const garmentMeta = Object.freeze({
    slot: 'upper_outfit',
    hostSlot: 'gloves',
    mountSlot: 'glove.L',
    mountSlots: GLOVE_MOUNT_SLOTS,
    shellLayer: spec.layer,
    shellOffsetMeters: spec.clearanceM,
    clearanceM: spec.clearanceM,
    bodyMask: Object.freeze([]),
    coverageMask: Object.freeze([]),
    preserveMask: PROTECTED_MASK,
    requiredBones: GLOVE_REQUIRED_BONES,
    clearanceByRegion: Object.freeze({}),
    incompatibleTags: Object.freeze([]),
    dyeChannels: Object.freeze({ primary: true, secondary: true, hardwareFixed: true }),
    defaultPrimaryDyeId: spec.defaultPrimaryDyeId,
    defaultSecondaryDyeId: spec.defaultSecondaryDyeId,
    collectionId: 'c_grip_gloves',
    acquisitionChannels: Object.freeze(['tailor_craft', 'guild_quartermaster']),
    expectedConnectedComponents: 2,
    voxelSizeMeters: GLOVE_PITCH_M,
    cageId: 'teardown_v7_option3',
    rigSchema: 'voxel_v3_wearable',
    v7Meta,
    iconRecipe,
  });

  function createInstance() {
    return new IsekaiRelicAndGuildArtifactBase({
      id: spec.id,
      name: spec.name,
      nameEn: spec.nameEn,
      lore: spec.lore,
      icon: iconRecipe.recipeId,
      tags: [...spec.tags],
      artifactCategory: 'otherworld_hero_keepsake',
      requiredGuildPlateRank: spec.layer >= 3 ? 'D' : 'E',
      appraisalDifficultyDc: 10,
      requiresTrueSightEye: false,
      unidentifiedMask: {
        maskedNameZh: `成对${spec.name}`,
        maskedLoreZh: '一双做工扎实的双手工装护手，按手掌虎口剪裁，握持武器顺手利落。',
        apparentRarity: 'common',
        disguisedStats: { slot: 'gloves', shellLayer: spec.layer },
        suspiciousAuraHintZh: '指节压线匀整，护腕收口利落',
      },
      revealedTrueState: {
        trueNameZh: spec.name,
        trueLoreZh: spec.lore,
        alignmentAspect: 'blessed',
        trueRarity: spec.layer >= 3 ? 'rare' : 'uncommon',
        trueStats: {
          slot: 'gloves',
          shellLayer: spec.layer,
          shellOffsetMeters: spec.clearanceM,
        },
        passivePowers: ['c_grip_handwear_fit'],
      },
    });
  }

  function buildVisual(ctx = {}) {
    const o = ctx && typeof ctx === 'object' ? ctx : {};
    const wearable = buildGloveWearableDescriptor(spec.id, o);
    if (o.mode === 'wearable') return wearable;

    const lodLevel = Number(o.lodLevel ?? o.lod ?? 0) >= 1 ? 1 : 0;
    const grid = buildShowcaseGrid(
      spec,
      wearable.wearableParts[0].voxels,
      wearable.wearableParts[1].voxels,
      lodLevel
    );
    const handle = buildCraftAssetHandle(spec.id, grid, {
      lodLevel,
      id: spec.id,
      entryId: spec.id,
      slot: 'gloves',
      hostSlot: 'gloves',
      mountSlot: 'glove.L',
      mountSlots: [...GLOVE_MOUNT_SLOTS],
      layer: spec.layer,
      shellOffsetMeters: spec.clearanceM,
      clearanceM: spec.clearanceM,
      optTier: 'G-OPT1',
      hasDynamicCloth: false,
      materialId: spec.materialId,
      garmentMeta,
    });
    return {
      ...handle,
      wearable,
      grid,
      materialKeys: spec.materials,
      dyePalette: wearable.dyePalette,
      v7Meta,
      garmentMeta,
      meta: garmentMeta,
    };
  }

  return Object.freeze({
    schemaVersion: 3,
    id: spec.id,
    entryId: spec.id,
    name: spec.name,
    nameEn: spec.nameEn,
    label: spec.nameEn,
    labelZh: spec.name,
    lore: spec.lore,
    category: 'garment',
    domain: PACK_DOMAIN,
    baseClass: 'IsekaiRelicAndGuildArtifactBase',
    tags: spec.tags,
    hostSlot: 'gloves',
    slot: 'gloves',
    mountSlot: 'glove.L',
    mountSlots: GLOVE_MOUNT_SLOTS,
    isPaired: true,
    layer: spec.layer,
    layerToken: spec.layerToken,
    shellOffsetMeters: spec.clearanceM,
    clearanceM: spec.clearanceM,
    optTier: 'G-OPT1',
    hasSplitSkirt: false,
    hasDynamicCloth: false,
    voxelSizeMeters: GLOVE_PITCH_M,
    cageId: 'teardown_v7_option3',
    rigSchema: 'voxel_v3_wearable',
    materialId: spec.materialId,
    compatibleRigProfiles: Object.freeze(['*']),
    requiredBones: GLOVE_REQUIRED_BONES,
    requiredSockets: Object.freeze([]),
    coverageMask: Object.freeze([]),
    preserveMask: PROTECTED_MASK,
    declaredOpenings: Object.freeze(['wrist_cuff.L', 'wrist_cuff.R', 'c_grip_channel']),
    paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal']),
    expectedConnectedComponents: 2,
    clothParts: Object.freeze([]),
    v7Meta,
    units: 'meter',
    upAxis: '+Y',
    forwardAxis: '+Z',
    pivotOrigin: 'feet_bottom_center',
    pivot: Object.freeze({ x: 0, y: 0, z: 0 }),
    bounds: spec.bounds,
    colliders,
    budget,
    iconRecipe,
    garmentMeta,
    createInstance,
    buildVisual,
    build: buildVisual,
  });
}

export const V7_GLOVE_ENTRIES = Object.freeze(GLOVE_SPECS.map(createGloveEntry));

const activePackDisposers = new Set();

export const ASSET_PACK = Object.freeze({
  contractVersion: CONTRACT_VERSION,
  packId: PACK_ID,
  packVersion: '1.0.0',
  domain: PACK_DOMAIN,
  units: 'meter',
  upAxis: '+Y',
  forwardAxis: '+Z',
  baseClassesUsed: BASE_CLASSES_USED,
  lazyLoadable: true,
  entries: V7_GLOVE_ENTRIES,

  async load(scope = null) {
    const instances = Object.freeze(V7_GLOVE_ENTRIES.map((entry) => entry.createInstance()));
    let disposed = false;
    let cancelHook = null;

    const disposeLoaded = () => {
      if (disposed) return;
      disposed = true;
      activePackDisposers.delete(disposeLoaded);
      if (typeof cancelHook === 'function') {
        const fn = cancelHook;
        cancelHook = null;
        fn();
      }
    };

    activePackDisposers.add(disposeLoaded);
    if (scope && typeof scope.onDispose === 'function' && !scope.disposed) {
      cancelHook = scope.onDispose(() => {
        cancelHook = null;
        disposeLoaded();
      });
    }

    return Object.freeze({
      packId: PACK_ID,
      entries: V7_GLOVE_ENTRIES,
      instances,
      get disposed() {
        return disposed;
      },
      dispose: disposeLoaded,
    });
  },

  registerInto(registry) {
    if (!registry || typeof registry !== 'object') {
      throw new TypeError('registerInto requires a valid WorldContentRegistry instance');
    }
    let count = 0;
    for (const entry of V7_GLOVE_ENTRIES) {
      registry.registerIsekaiRelicOrArtifact(entry.createInstance());
      count += 1;
    }
    return count;
  },

  dispose() {
    for (const fn of Array.from(activePackDisposers)) {
      fn();
    }
    activePackDisposers.clear();
  },
});

export async function loadPack(scope = null) {
  return ASSET_PACK.load(scope);
}

export const pack = ASSET_PACK;
export default ASSET_PACK;
