/**
 * @file tests/character-standard-checks.test.js
 * Comprehensive verification suite for WP-AC07:
 *   - data/asset_standards/humanoids.v1.json
 *   - data/asset_standards/garments.v1.json
 *   - data/asset_standards/components.v1.json
 *   - scripts/engineering/lib/character-standard-checks.mjs
 *   - scripts/engineering/lib/garment-shape-audit.mjs
 *
 * Tests positive specimens AND all brutal negative counterexamples:
 *   - wrong slot & sleeved jackets masquerading as hats/ear-drops/horns/visors/kilts/capes/boots
 *   - fake solid/flat hats & fake rectangular brick or fused monoblock boots
 *   - waffle-grid forehead visor hair, color-checkerboard hair, and <2v hair grid edge padding
 *   - 26-connected floating voxel debris (single-piece >1, paired >2, imbalanced micro-debris)
 *   - hollow pipe-mouth sleeves glued onto coats & broken rear visor straps
 *   - open trouser crotch gusset & severed apron straps
 *   - copy-pasted uber-template AST 10-gram Jaccard >= 0.75 + embedded if(style===...) ladder
 *   - 1-voxel-salt near-clone coarse 6x6x6 occupancy cosine > 0.985
 *   - two-color identical mesh (same-wave AND cross-wave global 0-duplicate enforcement)
 *   - unsplit tubular Opt-2 skirt & missing skirt_F/skirt_B bones
 *   - missing Opt-3 XPBD clothParts[] fields (widthM, heightM, anchorOffset, minClearanceM, maxBackwardPenetrationM)
 *   - HEAD/NECK/HAND_L/HAND_R permanent bodyMask protection & 4 concentric shell layer bands
 *   - ReusableHumanoidAnatomyCore anatomy & Rev C3 4x2 Option B eye defects
 *   - all 6 modular appearance components (face, hair, eyebrow, beard, ear_horn, tattoo_scar)
 *   - Wave-8B 287 expected distribution strictly staying `unverified` until verified delivery arrives
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VoxelCraftGrid } from '../src/core/VoxelCraftKernel.js';
import {
  CANONICAL_HUMANOID_BONES,
  createDefaultHumanoidExpressionSpec,
} from '../src/content/packs/shared/FacialExpressionContract.js';
import {
  DEFAULT_STANDARDS_DIR,
  loadAssetStandardRegistry,
  validateRegistry,
} from '../scripts/engineering/lib/asset-standard-registry.mjs';
import {
  PROTECTED_BODY_REGIONS,
  analyzeConnectedComponents26,
  auditGarmentBatch,
  auditGarmentShape,
  computeCoarse6x6x6Vector,
  computeColorBlindOccupancyHash,
  computeCosineSimilarity,
  computeJaccardSimilarity,
  computeTokenNgrams,
  detectUberTemplateBranches,
  extractOccupancy,
  tokenizeJsNormalized,
} from '../scripts/engineering/lib/garment-shape-audit.mjs';
import {
  checkGarmentBatchStandard,
  checkGarmentStandard,
  checkHumanoidStandard,
  checkModularComponentStandard,
  loadCharacterStandards,
  verifyWave8bExpectedDistribution,
} from '../scripts/engineering/lib/character-standard-checks.mjs';
import { scanSourceForCopyAndIp } from '../scripts/engineering/check-copy-and-ip.mjs';
import { evaluateUnifiedAsset } from '../scripts/engineering/check-asset-standard.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const STANDARDS = loadCharacterStandards();

// ============================================================================
// Geometry Fixture Builders (Pure VoxelCraftGrid at 0.010 m)
// ============================================================================

function makeGrid(dx, dy, dz, materialKeys = ['fabric', 'leather', 'brass'], vs = 0.01) {
  return new VoxelCraftGrid(dx, dy, dz, { voxelSizeMeters: vs, materialKeys });
}

function makeValidHollowHatGrid(colorMain = 0x5c4330, colorBand = 0xc8a252) {
  const g = makeGrid(42, 30, 42, ['fabric', 'brass']);
  const cx = 21, cz = 21;
  // Wide brim ring at y = 6..7 (hollow inside radius < 8)
  for (let y = 6; y <= 7; y += 1) {
    for (let z = 6; z <= 36; z += 1) {
      for (let x = 6; x <= 36; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= 14.5 && r >= 8.2) g.set(x, y, z, colorMain, 'fabric');
      }
    }
  }
  // Hollow dome crown y = 7..22 (hollow head cavity inside for y = 7..17)
  for (let y = 7; y <= 22; y += 1) {
    const t = (y - 7) / 15;
    const rOut = 10.2 * Math.sqrt(Math.max(0.08, 1 - t * t * 0.85));
    const rIn = Math.max(0, rOut - 2.1);
    for (let z = 8; z <= 34; z += 1) {
      for (let x = 8; x <= 34; x += 1) {
        const r = Math.hypot(x - cx, z - cz);
        if (r <= rOut && (y >= 19 || r >= rIn)) {
          g.set(x, y, z, y === 8 || y === 9 ? colorBand : colorMain, y === 8 ? 'brass' : 'fabric');
        }
      }
    }
  }
  return g;
}

function makeFakeSolidCubeHatGrid() {
  const g = makeGrid(30, 24, 30, ['fabric']);
  // Solid un-hollowed brick cube with zero head cavity
  g.box(6, 4, 6, 23, 19, 23, 0x5c4330, 'fabric');
  return g;
}

function makeFakeFlatPancakeHatGrid() {
  const g = makeGrid(34, 10, 34, ['fabric']);
  // 2v-tall flat pancake disk (0.02m < 0.04m minHatHeightMeters)
  for (let y = 4; y <= 5; y += 1) {
    for (let z = 6; z <= 28; z += 1) {
      for (let x = 6; x <= 28; x += 1) {
        const r = Math.hypot(x - 17, z - 17);
        if (r <= 10 && r >= 6) g.set(x, y, z, 0x5c4330, 'fabric');
      }
    }
  }
  return g;
}

function makeValidAnatomicalBootsGrid(colorMain = 0x4a3121, colorTrim = 0xc89a4a) {
  const g = makeGrid(40, 34, 34, ['leather', 'brass']);
  for (const cx of [11, 29]) {
    // Tapered anatomical sole & toe box (longer in +Z than upper ankle shaft!)
    for (let y = 2; y <= 7; y += 1) {
      for (let z = 6; z <= 27; z += 1) {
        const zFrac = (z - 6) / 21;
        // Taper toe width smoothly near z > 20
        const halfW = zFrac > 0.65 ? Math.max(1.6, 4.4 - (zFrac - 0.65) * 7.5) : 4.4;
        const maxYHere = zFrac > 0.5 ? 5 : 7;
        if (y > maxYHere) continue;
        for (let x = Math.round(cx - halfW); x <= Math.round(cx + halfW); x += 1) {
          g.set(x, y, z, colorMain, 'leather');
        }
      }
    }
    // Hollow contoured ankle & shin boot shaft (narrower Z span 7..16 vs sole 6..27)
    for (let y = 7; y <= 26; y += 1) {
      const rX = 4.2 + ((y - 7) / 19) * 0.8;
      const rZ = 4.4 + ((y - 7) / 19) * 0.6;
      for (let z = 6; z <= 18; z += 1) {
        for (let x = cx - 6; x <= cx + 6; x += 1) {
          const rOut = Math.hypot((x - cx) / rX, (z - 12) / rZ);
          const rIn = Math.hypot((x - cx) / (rX - 1.8), (z - 12) / (rZ - 1.8));
          if (rOut <= 1.0 && rIn >= 0.85) {
            g.set(x, y, z, y >= 24 ? colorTrim : colorMain, y >= 24 ? 'brass' : 'leather');
          }
        }
      }
    }
  }
  return g;
}

function makeFakeBrickBootsGrid() {
  const g = makeGrid(40, 26, 30, ['leather']);
  // Two solid rectangular bricks with zero instep step, zero toe taper, 100% fill
  g.box(6, 2, 8, 14, 18, 22, 0x4a3121, 'leather');
  g.box(25, 2, 8, 33, 18, 22, 0x4a3121, 'leather');
  return g;
}

function makeFakeMonoblockBootsGrid() {
  const g = makeGrid(40, 22, 28, ['leather']);
  // Fused single slab spanning across left/right centerline
  g.box(8, 2, 8, 32, 14, 20, 0x4a3121, 'leather');
  return g;
}

function makeSleevedJacketGrid(colorMain = 0x2e4a62, colorTrim = 0xd2a854) {
  const g = makeGrid(70, 62, 34, ['fabric', 'brass']);
  const cx = 35, cz = 17;
  // Contoured torso shell y = 8..52 (width ~ 32v, hollow inside)
  for (let y = 8; y <= 52; y += 1) {
    const t = (y - 8) / 44;
    const rx = 14.5 + t * 2.5;
    const rz = 10.5 + Math.sin(t * Math.PI) * 1.6;
    for (let z = 4; z <= 30; z += 1) {
      for (let x = 16; x <= 54; x += 1) {
        const rOut = Math.hypot((x - cx) / rx, (z - cz) / rz);
        const rIn = Math.hypot((x - cx) / (rx - 2.1), (z - cz) / (rz - 2.1));
        if (rOut <= 1.0 && rIn >= 0.88) {
          g.set(x, y, z, y <= 10 || y >= 50 ? colorTrim : colorMain, y <= 10 ? 'brass' : 'fabric');
        }
      }
    }
  }
  // Natural downward-angled A-stance sleeves sloping from shoulders (y=46, x=+-16) to cuffs (y=24, x=+-29)
  for (const sgn of [-1, 1]) {
    for (let s = 0; s <= 24; s += 1) {
      const frac = s / 24;
      const sx = cx + sgn * (15 + frac * 14);
      const sy = 46 - frac * 22;
      const sz = cz + frac * 2.5;
      const rad = 4.6 - frac * 1.1;
      for (let dy = -5; dy <= 5; dy += 1) {
        for (let dz = -5; dz <= 5; dz += 1) {
          for (let dx = -5; dx <= 5; dx += 1) {
            if (dx * dx + dy * dy + dz * dz <= rad * rad) {
              g.set(Math.round(sx + dx), Math.round(sy + dy), Math.round(sz + dz), colorMain, 'fabric');
            }
          }
        }
      }
    }
  }
  return g;
}

function makeHollowPipeMouthCoatGrid() {
  const g = makeGrid(76, 60, 34, ['fabric']);
  const cx = 38, cz = 17;
  // Torso cylinder
  for (let y = 8; y <= 50; y += 1) {
    for (let z = 6; z <= 28; z += 1) {
      for (let x = 22; x <= 54; x += 1) {
        const rOut = Math.hypot((x - cx) / 15, (z - cz) / 10);
        const rIn = Math.hypot((x - cx) / 13, (z - cz) / 8);
        if (rOut <= 1.0 && rIn >= 0.88) g.set(x, y, z, 0x3b4958, 'fabric');
      }
    }
  }
  // Rigid horizontal hollow pipe sleeves sticking straight out +-X at constant y = 40..48
  for (const sgn of [-1, 1]) {
    const xStart = sgn < 0 ? 4 : 52;
    const xEnd = sgn < 0 ? 24 : 72;
    for (let x = xStart; x <= xEnd; x += 1) {
      for (let y = 38; y <= 48; y += 1) {
        for (let z = 12; z <= 22; z += 1) {
          const r = Math.hypot(y - 43, z - 17);
          if (r <= 4.6 && r >= 2.8) {
            g.set(x, y, z, 0x3b4958, 'fabric');
          }
        }
      }
    }
  }
  return g;
}

function makeTrousersGrid({ openCrotch = false, colorMain = 0x3d3833 } = {}) {
  const g = makeGrid(42, 64, 28, ['fabric', 'leather']);
  const cx = 21, cz = 14;
  // Left and right trouser leg tubes y = 4..36
  for (const lx of [14, 28]) {
    for (let y = 4; y <= 36; y += 1) {
      const rOut = 5.4 + ((y - 4) / 32) * 1.4;
      const rIn = rOut - 1.9;
      for (let z = 6; z <= 22; z += 1) {
        for (let x = lx - 8; x <= lx + 8; x += 1) {
          const r = Math.hypot(x - lx, z - cz);
          if (r <= rOut && r >= rIn) {
            if (openCrotch && Math.abs(x - cx) <= 1) continue;
            g.set(x, y, z, colorMain, 'fabric');
          }
        }
      }
    }
  }
  // Pelvis + closed crotch bridge y = 35..56
  for (let y = 35; y <= 56; y += 1) {
    for (let z = 6; z <= 22; z += 1) {
      for (let x = 7; x <= 35; x += 1) {
        if (openCrotch && Math.abs(x - cx) <= 1) continue;
        const rOut = Math.hypot((x - cx) / 13.5, (z - cz) / 7.8);
        const rIn = Math.hypot((x - cx) / 11.4, (z - cz) / 5.8);
        const isCrotchGusset = !openCrotch && y >= 35 && y <= 38 && Math.abs(x - cx) <= 4 && Math.abs(z - cz) <= 5;
        if ((rOut <= 1.0 && rIn >= 0.88) || isCrotchGusset) {
          g.set(x, y, z, y >= 53 ? 0x5c3c22 : colorMain, y >= 53 ? 'leather' : 'fabric');
        }
      }
    }
  }
  return g;
}

function makeSkirtGrid({ openSideSlits = true, colorMain = 0x2a4566, colorTrim = 0xd6b05c } = {}) {
  const g = makeGrid(46, 52, 38, ['fabric', 'silk']);
  const cx = 23, cz = 19;
  // Waistband ring y = 40..46
  for (let y = 40; y <= 46; y += 1) {
    for (let z = 7; z <= 31; z += 1) {
      for (let x = 7; x <= 39; x += 1) {
        const rOut = Math.hypot((x - cx) / 14.2, (z - cz) / 10.2);
        const rIn = Math.hypot((x - cx) / 12.1, (z - cz) / 8.1);
        if (rOut <= 1.0 && rIn >= 0.88) g.set(x, y, z, colorTrim, 'silk');
      }
    }
  }
  // Skirt drop y = 6..39 with optional real open side slits at |z - cz| <= 2
  for (let y = 6; y <= 39; y += 1) {
    const t = (39 - y) / 33;
    const rx = 14.5 + t * 4.5;
    const rz = 10.5 + t * 3.5;
    for (let z = 3; z <= 35; z += 1) {
      for (let x = 3; x <= 43; x += 1) {
        const dx = x - cx, dz = z - cz;
        if (openSideSlits && Math.abs(dz) <= 2 && Math.abs(dx) > 5) continue;
        const ang = Math.atan2(dz, dx);
        const pleat = Math.cos(ang * 8) * (0.6 + t * 0.6);
        const rOut = Math.hypot(dx / (rx + pleat), dz / (rz + pleat));
        const rIn = Math.hypot(dx / (rx + pleat - 2.0), dz / (rz + pleat - 2.0));
        if (rOut <= 1.0 && rIn >= 0.88) {
          g.set(x, y, z, y <= 8 ? colorTrim : colorMain, y <= 8 ? 'silk' : 'fabric');
        }
      }
    }
  }
  return g;
}

function makeCloakYokeGrid(colorMain = 0x5c2228, colorClasp = 0xdba742) {
  const g = makeGrid(50, 26, 36, ['fabric', 'fur', 'brass']);
  const cx = 25, cz = 18;
  // Sculpted shoulder mantle & rear cape collar y = 8..20 (NO sleeves, open chest front)
  for (let y = 8; y <= 20; y += 1) {
    const t = (y - 8) / 12;
    const rx = 18.5 - t * 4.5;
    const rz = 12.5 - t * 2.5;
    for (let z = 4; z <= 30; z += 1) {
      for (let x = 4; x <= 46; x += 1) {
        const dx = x - cx, dz = z - cz;
        if (dz > 5 && y < 16 && Math.abs(dx) < 8) continue;
        const rOut = Math.hypot(dx / rx, dz / rz);
        const rIn = Math.hypot(dx / (rx - 2.4), dz / (rz - 2.4));
        if (rOut <= 1.0 && rIn >= 0.86) {
          g.set(x, y, z, y >= 17 ? 0x6f5a4a : colorMain, y >= 17 ? 'fur' : 'fabric');
        }
      }
    }
  }
  // Front brass cloak clasp connecting left/right collar lapels
  g.box(cx - 5, 16, cz + 7, cx + 5, 19, cz + 10, colorClasp, 'brass');
  return g;
}

function makeApronGrid({ severStraps = false } = {}) {
  const g = makeGrid(44, 54, 34, ['fabric', 'leather', 'brass']);
  const cx = 22, cz = 17;
  // Waistband y = 26..30
  for (let y = 26; y <= 30; y += 1) {
    for (let z = 6; z <= 28; z += 1) {
      for (let x = 6; x <= 38; x += 1) {
        const rOut = Math.hypot((x - cx) / 14, (z - cz) / 10);
        const rIn = Math.hypot((x - cx) / 12, (z - cz) / 8);
        if (rOut <= 1.0 && rIn >= 0.88) g.set(x, y, z, 0x5c3e26, 'leather');
      }
    }
  }
  // Opt-2 split front & back apron panels y = 6..25 with open lateral slits
  for (let y = 6; y <= 25; y += 1) {
    for (let z = 6; z <= 28; z += 1) {
      for (let x = 6; x <= 38; x += 1) {
        const dx = x - cx, dz = z - cz;
        if (Math.abs(dz) <= 2 && Math.abs(dx) > 5) continue;
        const rOut = Math.hypot(dx / 14.2, dz / 10.2);
        const rIn = Math.hypot(dx / 12.2, dz / 8.2);
        if (rOut <= 1.0 && rIn >= 0.88) g.set(x, y, z, 0x7a654e, 'fabric');
      }
    }
  }
  // Chest bib y = 30..44 on +Z front
  g.box(cx - 8, 30, cz + 8, cx + 8, 44, cz + 10, 0x7a654e, 'fabric');
  // Bilateral shoulder straps curving over shoulders from bib (y=44, z=cz+9) to rear waist (y=30, z=cz-9)
  for (const sgn of [-1, 1]) {
    const sx = cx + sgn * 7;
    // Front vertical rise
    g.box(sx - 1, severStraps ? 47 : 43, cz + 7, sx + 1, 50, cz + 9, 0x5c3e26, 'leather');
    // Top shoulder arch
    g.box(sx - 1, 49, cz - 9, sx + 1, 50, cz + 9, 0x5c3e26, 'leather');
    // Rear strap down to waist
    g.box(sx - 1, severStraps ? 36 : 29, cz - 10, sx + 1, 49, cz - 8, 0x5c3e26, 'leather');
  }
  return g;
}

function makeHairGrid({ padding = 4, checkerboard = false, waffleForehead = false, floatingDebris = false } = {}) {
  const g = makeGrid(40, 44, 40, ['fur', 'brass']);
  const cx = 20, cy = 24, cz = 20;
  const rCap = padding < 2 ? 19.5 : 10.5;
  // Cranial hair shell with open face cutout
  for (let y = Math.max(0, padding); y <= 43 - padding; y += 1) {
    for (let z = Math.max(0, padding); z <= 39 - padding; z += 1) {
      for (let x = Math.max(0, padding); x <= 39 - padding; x += 1) {
        const dx = (x - cx) / rCap;
        const dy = (y - cy) / 10.2;
        const dz = (z - cz) / 10.4;
        const r = Math.sqrt(dx * dx + dy * dy + dz * dz);
        const faceCut = z > cz + 3 && y < cy + 4 && Math.abs(x - cx) < 6.5;
        const neckCut = y < cy - 8 && z > cz - 2;
        if (r <= 1.0 && r >= 0.76 && !faceCut && !neckCut) {
          let col = 0x3b2a1e;
          if (checkerboard) {
            col = ((x + y + z) & 1) === 0 ? 0x18120e : 0xc8a472;
          } else {
            // Smooth natural vertical lock gradient
            col = Math.sin((x - cx) * 0.35) > 0.6 ? 0x4c3626 : 0x3b2a1e;
          }
          g.set(x, y, z, col, 'fur');
        }
      }
    }
  }
  if (waffleForehead) {
    // Perforated checkerboard/waffle-grid forehead visor glued across front brow
    for (let y = cy + 3; y <= cy + 9; y += 1) {
      for (let x = cx - 7; x <= cx + 7; x += 1) {
        if (((x + y) & 1) === 0) {
          g.set(x, y, cz + 11, 0x3b2a1e, 'fur');
        }
      }
    }
  }
  if (floatingDebris) {
    g.set(4, 4, 4, 0xc8a252, 'brass');
  }
  return g;
}

function makeWrapVisorGrid({ breakRearStrap = false } = {}) {
  const g = makeGrid(32, 18, 30, ['leather', 'glass', 'brass']);
  const cx = 16, cy = 9, cz = 15;
  // Continuous headband + front goggle lens housing
  for (let a = 0; a < 72; a += 1) {
    const ang = (a / 72) * Math.PI * 2;
    const x = Math.round(cx + Math.cos(ang) * 10.5);
    const z = Math.round(cz + Math.sin(ang) * 10.5);
    if (breakRearStrap && z < cz - 7 && Math.abs(x - cx) <= 3) continue;
    g.box(x, cy - 1, z, x, cy + 1, z, 0x4b3322, 'leather');
  }
  // Twin brass-rimmed glass lenses on front (+Z)
  for (const sx of [-4, 4]) {
    g.box(cx + sx - 2, cy - 2, cz + 10, cx + sx + 2, cy + 2, cz + 12, 0xc99c42, 'brass');
    g.box(cx + sx - 1, cy - 1, cz + 11, cx + sx + 1, cy + 1, cz + 12, 0x7cb8d6, 'glass');
  }
  return g;
}

function makePairedGlovesGrid() {
  const g = makeGrid(42, 20, 22, ['leather', 'brass']);
  for (const cx of [10, 32]) {
    // Sculpted palm + wrist cuff + thumb
    g.box(cx - 3, 4, 8, cx + 3, 14, 14, 0x523622, 'leather');
    g.box(cx - 4, 12, 7, cx + 4, 15, 15, 0xc49a45, 'brass');
    g.box(cx + (cx < 20 ? 3 : -4), 6, 11, cx + (cx < 20 ? 5 : -2), 10, 14, 0x523622, 'leather');
  }
  return g;
}

function makeClothPanel(overrides = {}) {
  return {
    id: 'cape_drape_main',
    socketId: 'cape.root',
    anchorBones: ['chest', 'shoulder.L', 'shoulder.R'],
    anchorOffset: [0, -0.02, -0.11],
    widthM: 0.62,
    heightM: 0.96,
    pinnedEdge: 'top',
    gridSize: [8, 10],
    thicknessM: 0.008,
    minClearanceM: 0.028,
    maxBackwardPenetrationM: 0,
    collisionCapsules: ['chest', 'upper_back', 'shoulder.L', 'shoulder.R', 'pelvis'],
    stiffness: 0.82,
    damping: 0.14,
    windDrag: 0.45,
    materialId: 'fabric',
    primaryHex: '#5c2228',
    trimHex: '#dba742',
    ...overrides,
  };
}

function makeValidHumanoidGrid({ includeEyeCornea = true } = {}) {
  const mats = new Array(32).fill('fabric');
  mats[29] = 'eye_cornea';  // 1-indexed ID 30
  mats[30] = 'eyelid_skin'; // 1-indexed ID 31
  mats[31] = 'skin_living'; // 1-indexed ID 32
  const g = new VoxelCraftGrid(70, 180, 42, { voxelSizeMeters: 0.01, materialKeys: mats });
  const cx = 35, cz = 21;
  // Two anatomical legs y = 0..84 (separated across cx below y = 83)
  g.box(cx - 12, 0, cz - 5, cx - 5, 84, cz + 6, 0x3f3c39, 'fabric');
  g.box(cx + 5, 0, cz - 5, cx + 12, 84, cz + 6, 0x3f3c39, 'fabric');
  // Pelvis & torso y = 83..142 with >= 0.32 m depth (32v in Z)
  g.box(cx - 16, 83, cz - 16, cx + 16, 142, cz + 15, 0xc8b99e, 'fabric');
  // Arms attached to shoulders
  g.box(cx - 26, 86, cz - 4, cx - 16, 138, cz + 5, 0xdca57c, 'skin_living');
  g.box(cx + 16, 86, cz - 4, cx + 26, 138, cz + 5, 0xdca57c, 'skin_living');
  // Sculpted neck y = 143..150 (10v = 0.10 m <= 0.12 m!)
  g.box(cx - 5, 143, cz - 5, cx + 4, 150, cz + 4, 0xdca57c, 'skin_living');
  // Rev C3 head y = 150..175
  g.box(cx - 9, 150, cz - 10, cx + 9, 175, cz + 10, 0xdca57c, 'skin_living');
  if (includeEyeCornea) {
    // 4x2 Option B recessed eye_cornea (ID 30) + flush eyelid_skin (ID 31)
    g.box(cx - 5, 160, cz + 9, cx - 2, 161, cz + 9, 0xa16220, 'eye_cornea');
    g.box(cx + 2, 160, cz + 9, cx + 5, 161, cz + 9, 0xa16220, 'eye_cornea');
    g.box(cx - 5, 162, cz + 9, cx - 2, 162, cz + 10, 0xbd815b, 'eyelid_skin');
    g.box(cx + 2, 162, cz + 9, cx + 5, 162, cz + 10, 0xbd815b, 'eyelid_skin');
  }
  return g;
}

function makeValidHumanoidSubject(overrides = {}) {
  return {
    entryId: 'c2_rc_race_steppe_nomad_human',
    category: 'humanoid_body',
    standardId: 'humanoid.body',
    voxelSizeMeters: 0.01,
    lod0Vertices: 68832,
    grid: makeValidHumanoidGrid(),
    anatomyMetrics: {
      headRatio: 7.1,
    },
    headCraft: {
      midfaceExpFront: 3.55,
      closedBlinkIrisLeakVoxels: 0,
      hasDarkGoggleFrame: false,
      hasExteriorPinkGumBleed: false,
      hasDetachedBoxJaw: false,
    },
    materialChannelIds: {
      eye_cornea: 30,
      eyelid_skin: 31,
      skin_living: 32,
    },
    eyeSockets: [
      { id: 'eye_L', side: 'L', recessDepthV: 1, eyeWidthV: 4, eyeHeightV: 2, irisHex: '#a16220' },
      { id: 'eye_R', side: 'R', recessDepthV: 1, eyeWidthV: 4, eyeHeightV: 2, irisHex: '#a16220' },
    ],
    expressionSpec: createDefaultHumanoidExpressionSpec({ voxelSizeMeters: 0.01 }),
    bones: [...CANONICAL_HUMANOID_BONES.body, ...CANONICAL_HUMANOID_BONES.facial],
    sockets: [
      'grip.L', 'grip.R', 'belt.L', 'belt.R',
      'back.high', 'back.low', 'cape.root', 'head.crown', 'head.face',
    ],
    bodyRegions: [...STANDARDS.humanoids.rigAndMaskContract.bodyRegions],
    culledRegions: [],
    hardWeldedOuterCloak: false,
    hardWeldedWeapon: false,
    ...overrides,
  };
}

// ============================================================================
// 1. Frozen Registry & Wave-8B Expected Distribution (stays `unverified`)
// ============================================================================

test('WP-AC07 frozen humanoids/garments/components JSONs load cleanly in registry with zero conflicts', () => {
  const registry = loadAssetStandardRegistry({ dir: DEFAULT_STANDARDS_DIR });
  const report = validateRegistry(registry);
  assert.equal(report.ok, true, `Registry validation failed: ${JSON.stringify(report.errors)}`);

  const loadedNames = registry.loadedRuleFiles.map((f) => f.file).sort();
  assert.ok(loadedNames.includes('humanoids.v1.json'));
  assert.ok(loadedNames.includes('garments.v1.json'));
  assert.ok(loadedNames.includes('components.v1.json'));

  // Required schema keys check across all 3 WP-AC07 files
  for (const fname of ['humanoids.v1.json', 'garments.v1.json', 'components.v1.json']) {
    const data = JSON.parse(fs.readFileSync(path.join(DEFAULT_STANDARDS_DIR, fname), 'utf8'));
    for (const k of ['schemaVersion', 'standardVersion', 'categories', 'standards', 'rules']) {
      assert.ok(k in data, `${fname} missing required key '${k}'`);
    }
    assert.ok(Array.isArray(data.rules) && data.rules.length > 0, `${fname} must define rules`);
  }
});

test('Wave-8B expected 287-garment distribution is consistent across contracts and stays strictly unverified', () => {
  const report = verifyWave8bExpectedDistribution({ standards: STANDARDS });
  assert.equal(report.contractConsistent, true, `Errors: ${JSON.stringify(report.errors)}`);
  assert.equal(report.deliveryStatus, 'unverified');
  assert.notEqual(report.deliveryStatus, 'passed');
  assert.equal(report.expectedTotal, 287);
  assert.deepEqual(report.expectedByHostSlot, {
    upper_outfit: 78,
    cloak_backpiece: 64,
    headwear_hat: 49,
    lower_outfit: 41,
    waist_ornament: 24,
    face_accessory: 19,
    footwear_shoes: 12,
  });
  assert.deepEqual(report.expectedByOptTier, {
    'G-OPT1': 133,
    'G-OPT12': 71,
    'G-OPT13': 82,
    'G-OPT123': 1,
  });
  assert.equal(report.expectedSplitSkirtCount, 72);
  assert.equal(report.expectedXpbdClothCount, 83);
  assert.equal(report.expectedMisfiledHairCount, 16);
  assert.equal(report.crossRaceBaseMatrix, 287 * 17);
  assert.equal(report.crossRaceFullMatrix, 287 * 17 * 3);
  assert.ok(report.diagnostics.some((d) => d.status === 'unverified'));

  // Extension hooks gloves & hair exist in garments.v1.json without polluting the 287 distribution
  assert.equal(STANDARDS.garments.hostSlotContracts.gloves.inWave8bDistribution, false);
  assert.equal(STANDARDS.garments.hostSlotContracts.gloves.expectedWave8bCount, 0);
  assert.equal(STANDARDS.garments.hostSlotContracts.hair.inWave8bDistribution, false);
  assert.equal(STANDARDS.garments.hostSlotContracts.hair.expectedWave8bCount, 0);
});

// ============================================================================
// 2. Humanoid Anatomy Core & Rev C3 Standards (Positive + Negative)
// ============================================================================

test('Host-selected adult calibration uses bare landmarks and preserves frozen legacy checks', () => {
  const adultCalibration = { profile: 'adult_78_80_v1', baselineStatureM: 1.76 };
  const subject = makeValidHumanoidSubject();
  const metrics = { soleYM: 0, chinYM: 1.54, headCrownYM: 1.76, headRatio: 8 };
  const check = (changes, options = adultCalibration, overrides = {}) =>
    checkHumanoidStandard({ ...subject, anatomyMetrics: { ...metrics, ...changes }, ...overrides },
      { standards: STANDARDS, adultCalibration: options });
  assert.equal(check({}).ok, true);
  assert.equal(check({ chinYM: 1.76 - 1.76 / 7.8, headRatio: 7.8 }).ok, true);
  const legacy = checkHumanoidStandard({ ...subject, anatomyMetrics: metrics, adultCalibration }, { standards: STANDARDS });
  assert.ok(legacy.diagnostics.some(d => d.rule === 'HUMANOID.ANATOMY.HEAD_RATIO_RANGE'));
  for (const result of [
    check({ chinYM: undefined }), check({ chinYM: 1.76 }), check({ headCrownYM: Infinity }),
    check({ headRatio: 7.1 }), check({ chinYM: 1.52, headRatio: undefined }),
    check({ chinYM: 1.56, headRatio: undefined }), check({}, { ...adultCalibration, baselineStatureM: 1.8 }),
    check({}, { ...adultCalibration, profile: 'unknown' }), check({}, adultCalibration, { raceSizeTier: 'small' }),
  ]) {
    assert.ok(!result.ok && result.diagnostics.some(d => d.rule === 'HUMANOID.ANATOMY.ADULT_CALIBRATION'));
  }
  assert.equal(check({ neckWidthMeters: 0.31 }).ok, false);
  const integrated = evaluateUnifiedAsset({ ...subject, anatomyMetrics: metrics }, { adultCalibration });
  assert.equal(integrated.specializedReport?.humReport?.ok, true, JSON.stringify(integrated.diagnostics));
});

test('Humanoid standard passes valid ReusableHumanoidAnatomyCore 0.010m base and rejects all anatomical defects', () => {
  const valid = checkHumanoidStandard(makeValidHumanoidSubject(), { standards: STANDARDS });
  assert.equal(valid.ok, true, `Unexpected humanoid failures: ${JSON.stringify(valid.diagnostics)}`);
  assert.equal(valid.status, 'passed');

  // Negative 1: Swallowed neck (0.31m > 0.12m)
  const swallowedNeck = checkHumanoidStandard(
    makeValidHumanoidSubject({ anatomyMetrics: { headRatio: 7.1, neckWidthMeters: 0.31 } }),
    { standards: STANDARDS }
  );
  assert.equal(swallowedNeck.ok, false);
  assert.ok(swallowedNeck.diagnostics.some((d) => d.rule === 'HUMANOID.ANATOMY.SCULPTED_NECK_MAX'));

  // Negative 2: Diaper crotch (0.68m < 0.80m)
  const diaperCrotch = checkHumanoidStandard(
    makeValidHumanoidSubject({ anatomyMetrics: { headRatio: 7.1, crotchClearanceMeters: 0.68 } }),
    { standards: STANDARDS }
  );
  assert.equal(diaperCrotch.ok, false);
  assert.ok(diaperCrotch.diagnostics.some((d) => d.rule === 'HUMANOID.ANATOMY.CROTCH_CLEARANCE_MIN'));

  // Negative 3: Flat cardboard torso (0.22m < 0.30m)
  const flatTorso = checkHumanoidStandard(
    makeValidHumanoidSubject({ anatomyMetrics: { headRatio: 7.1, torsoDepthMeters: 0.22 } }),
    { standards: STANDARDS }
  );
  assert.equal(flatTorso.ok, false);
  assert.ok(flatTorso.diagnostics.some((d) => d.rule === 'HUMANOID.ANATOMY.TORSO_DEPTH_MIN'));

  // Negative 4: Dummy metadata-only eyes (zero carved eye_cornea voxels)
  const dummyEyes = checkHumanoidStandard(
    makeValidHumanoidSubject({ grid: makeValidHumanoidGrid({ includeEyeCornea: false }) }),
    { standards: STANDARDS }
  );
  assert.equal(dummyEyes.ok, false);
  assert.ok(dummyEyes.diagnostics.some((d) => d.rule === 'FEATURE.OPTION_B_EYES.REAL_CORNEA_VOXELS'));

  // Negative 5: 5x4 Disney eye, 2v skull pit, dead black iris, closed blink iris leak, BAN #2 goggle frame
  const badEyes = checkHumanoidStandard(
    makeValidHumanoidSubject({
      eyeSockets: [
        { id: 'eye_L', side: 'L', recessDepthV: 2, eyeWidthV: 5, eyeHeightV: 4, irisHex: '#101010' },
        { id: 'eye_R', side: 'R', recessDepthV: 2, eyeWidthV: 5, eyeHeightV: 4, irisHex: '#101010' },
      ],
      headCraft: { midfaceExpFront: 2.0, closedBlinkIrisLeakVoxels: 3, hasDarkGoggleFrame: true },
    }),
    { standards: STANDARDS }
  );
  assert.equal(badEyes.ok, false);
  assert.ok(badEyes.diagnostics.some((d) => d.rule === 'HUMANOID.REV_C3.OPTION_B_4X2_EYES'));
  assert.ok(badEyes.diagnostics.some((d) => d.rule === 'HUMANOID.REV_C3.DUAL_EXPONENT_CHEEKS'));
  assert.ok(badEyes.diagnostics.some((d) => d.rule === 'FEATURE.REV_C3_FACE.ZERO_CLOSED_IRIS_LEAK'));
  assert.ok(badEyes.diagnostics.some((d) => d.rule === 'HUMANOID.REV_C3.ORAL_AND_GOGGLE_BAN'));

  // Negative 6: Hard-welded cloak & culling protected HAND_L
  const badBase = checkHumanoidStandard(
    makeValidHumanoidSubject({ hardWeldedOuterCloak: true, culledRegions: ['HAND_L'] }),
    { standards: STANDARDS }
  );
  assert.equal(badBase.ok, false);
  assert.ok(badBase.diagnostics.some((d) => d.rule === 'HUMANOID.ANATOMY.BARE_UNDER_TUNIC_NO_WELDED_GEAR'));
  assert.ok(badBase.diagnostics.some((d) => d.rule === 'HUMANOID.BODY_MASK.PROTECTED_4_ZONES'));
});

// ============================================================================
// 3. Modular Swappable Appearance Components (All 6 Kinds)
// ============================================================================

test('Modular appearance component contracts validate face, hair, eyebrow, beard, ear_horn, and tattoo_scar', () => {
  const validComponents = [
    {
      entryId: 'steppe_face_02',
      componentType: 'face',
      neckSeamRing: { radiusM: 0.055, yM: 1.49 },
      hairlineAnchor: { yM: 1.66, zM: 0.09 },
      voxelSizeMeters: 0.01,
      eyeSockets: [
        { id: 'eye_L', side: 'L', recessDepthV: 1, eyeWidthV: 4, eyeHeightV: 2, irisHex: '#a16220' },
        { id: 'eye_R', side: 'R', recessDepthV: 1, eyeWidthV: 4, eyeHeightV: 2, irisHex: '#a16220' },
      ],
      expressionSpec: createDefaultHumanoidExpressionSpec({ voxelSizeMeters: 0.01 }),
      paletteSlots: ['skin_base', 'skin_warm', 'iris_bright'],
    },
    {
      entryId: 'steppe_braid_03',
      componentType: 'hair',
      anchorId: 'head.scalp',
      scalpBoundary: { minY: 1.52, maxY: 1.76 },
      hairVariants: ['hair.default', 'hair.under_hat', 'hair.under_helmet', 'hair.hidden_regions'],
      hiddenRegionsUnderHat: ['scalp_crown'],
      paletteSlots: ['hair_base', 'hair_highlight'],
      grid: makeHairGrid({ padding: 4 }),
    },
    {
      entryId: 'straight_02',
      componentType: 'eyebrow',
      anchorBones: ['brow.L', 'brow.R'],
      quantizeConnectivity: 'adjacent_dy_le_1',
      maxAdjacentDy: 1,
      reliefZ: 1,
      paletteSlots: ['brow'],
    },
    {
      entryId: 'dwarf_braided_beard_01',
      componentType: 'beard',
      anchorId: 'head.beard',
      jawWeightBinding: { head: 0.35, jaw: 0.65 },
      preserveMustacheWindow: true,
      paletteSlots: ['beard'],
    },
    {
      entryId: 'tiefling_swept_horns_01',
      componentType: 'ear_horn',
      anchors: ['head.horn.L', 'head.horn.R'],
      kind: 'horn',
      speciesTopology: 'tiefling_swept_horns',
      accommodationTags: ['horn_cutout_helm'],
      paletteSlots: ['skin_shadow'],
    },
    {
      entryId: 'scar_left_cheek_02',
      componentType: 'tattoo_scar',
      anchorId: 'face.cheek.L',
      kind: 'scar',
      colorId: 'scar_healed_01',
      surfaceMaskMode: 'voxel_surface_semantic_mask',
      paletteSlots: ['scar'],
    },
  ];

  for (const comp of validComponents) {
    const res = checkModularComponentStandard(comp, { standards: STANDARDS });
    assert.equal(res.ok, true, `Expected ${comp.componentType} to pass, got: ${JSON.stringify(res.diagnostics)}`);
  }

  // Negative modular component checks
  const badHair = checkModularComponentStandard(
    {
      entryId: 'bad_hair_01',
      componentType: 'hair',
      anchorId: 'head.crown',
      hairVariants: ['hair.default'],
      mutatesRecipeHairstyleIdOnHatEquip: true,
      paletteSlots: ['hair_base'],
      grid: makeHairGrid({ padding: 0, waffleForehead: true }),
    },
    { standards: STANDARDS }
  );
  assert.equal(badHair.ok, false);
  assert.ok(badHair.diagnostics.some((d) => d.rule === 'COMPONENT.HAIR.COEXISTENCE_4_VARIANTS'));
  assert.ok(badHair.diagnostics.some((d) => d.rule === 'COMPONENT.HAIR.NO_WAFFLE_CHECKERBOARD_DEBRIS'));

  const badBrow = checkModularComponentStandard(
    {
      entryId: 'bad_brow_01',
      componentType: 'eyebrow',
      anchorBones: ['brow.L'],
      maxAdjacentDy: 2,
      reliefZ: 3,
      paletteSlots: ['brow'],
    },
    { standards: STANDARDS }
  );
  assert.equal(badBrow.ok, false);
  assert.ok(badBrow.diagnostics.some((d) => d.rule === 'COMPONENT.BROW.ADJACENT_DY_LE_1'));
  assert.ok(badBrow.diagnostics.some((d) => d.rule === 'COMPONENT.BROW.MAX_RELIEF_Z_2V'));

  const badBeard = checkModularComponentStandard(
    {
      entryId: 'bad_beard_01',
      componentType: 'beard',
      anchorId: 'head.beard',
      jawWeightBinding: { head: 0.95, jaw: 0.05 },
      paletteSlots: ['beard'],
    },
    { standards: STANDARDS }
  );
  assert.equal(badBeard.ok, false);
  assert.ok(badBeard.diagnostics.some((d) => d.rule === 'COMPONENT.BEARD.JAW_WEIGHT_SPLIT_VALID'));

  const badMark = checkModularComponentStandard(
    {
      entryId: 'bad_scar_01',
      componentType: 'tattoo_scar',
      anchorId: 'invalid.anchor',
      kind: 'scar',
      surfaceMaskMode: 'full_head_mesh_swap',
      swapsFullHeadMesh: true,
      paletteSlots: ['scar'],
    },
    { standards: STANDARDS }
  );
  assert.equal(badMark.ok, false);
  assert.ok(badMark.diagnostics.some((d) => d.rule === 'COMPONENT.SWAP.NO_FULL_HEAD_SWAP_FOR_COLOR_OR_BLINK'));
  assert.ok(badMark.diagnostics.some((d) => d.rule === 'COMPONENT.TATTOO_SCAR.VALID_SURFACE_ANCHOR'));
});

// ============================================================================
// 4. Positive Garment Suite Across All 7 Live Slots + Gloves/Hair + Opt 1/2/3
// ============================================================================

test('Positive bespoke garments pass all 5 anti-clone, topology, silhouette, Opt-2, and Opt-3 gates', () => {
  const bespokeBatch = [
    {
      entryId: 'c3_sk_hat_felt_khanate',
      hostSlot: 'headwear_hat',
      mountSlots: ['hat'],
      layer: 2,
      optTier: 'G-OPT1',
      shellOffsetMeters: 0.022,
      coverageMask: [],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makeValidHollowHatGrid(),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const crown = 14; for (let y = 6; y <= 22; y++) { const rad = Math.sqrt(crown - y * 0.4); g.set(y, 1, 2, rad); } return finish(); }`,
    },
    {
      entryId: 'c3_sk_boots_steppe_riding',
      hostSlot: 'footwear_shoes',
      mountSlots: ['foot.L', 'foot.R'],
      layer: 2,
      optTier: 'G-OPT1',
      shellOffsetMeters: 0.022,
      coverageMask: ['FOOT_L', 'FOOT_R'],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makeValidAnatomicalBootsGrid(),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const sides = [-1, 1]; sides.forEach((s) => { g.box(s * 8, 0, 2, s * 12, 5, 20, 0x4a3121); }); return finish(); }`,
    },
    {
      entryId: 'c3_sk_trousers_rider_breeches',
      hostSlot: 'lower_outfit',
      mountSlots: ['outer_bottom'],
      layer: 2,
      optTier: 'G-OPT1',
      shellOffsetMeters: 0.024,
      coverageMask: ['PELVIS', 'THIGH_L', 'THIGH_R', 'SHIN_L', 'SHIN_R'],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makeTrousersGrid({ openCrotch: false }),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { let h = 56; while (h > 4) { g.ellipsoid(14, h, 14, 5, 1, 5); h -= 2; } return finish(); }`,
    },
    {
      entryId: 'c2_ward_lower_astral_layered_astrologer_skirt',
      hostSlot: 'lower_outfit',
      mountSlots: ['skirt'],
      layer: 2,
      optTier: 'G-OPT12',
      hasSplitSkirt: true,
      requiredBones: ['pelvis', 'thigh.L', 'thigh.R', 'skirt_F', 'skirt_B'],
      shellOffsetMeters: 0.024,
      coverageMask: ['PELVIS', 'THIGH_L', 'THIGH_R'],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makeSkirtGrid({ openSideSlits: true }),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const pleats = [0, 1, 2, 3, 4, 5]; return pleats.map((p) => Math.cos(p * 1.2)); }`,
    },
    {
      entryId: 'c6_rc_cloak_fur_collar_mantle',
      hostSlot: 'cloak_backpiece',
      mountSlots: ['cape'],
      layer: 4,
      optTier: 'G-OPT13',
      hasDynamicCloth: true,
      shellOffsetMeters: 0.064,
      coverageMask: [],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      clothParts: [makeClothPanel()],
      grid: makeCloakYokeGrid(),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const clasp = { x: 25, y: 18, z: 26 }; g.box(clasp.x - 4, clasp.y, clasp.z, clasp.x + 4, clasp.y + 3, clasp.z + 2); return finish(); }`,
    },
    {
      entryId: 'c4_mf_garment_herb_pouch_sash_apron',
      hostSlot: 'waist_ornament',
      mountSlots: ['belt', 'apron'],
      layer: 3,
      optTier: 'G-OPT123',
      hasSplitSkirt: true,
      hasDynamicCloth: true,
      requiredBones: ['pelvis', 'skirt_F', 'skirt_B'],
      shellOffsetMeters: 0.038,
      coverageMask: ['PELVIS'],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      clothParts: [makeClothPanel({ id: 'herb_apron_ribbon', socketId: 'pelvis', anchorBones: ['pelvis', 'skirt_F'] })],
      grid: makeApronGrid({ severStraps: false }),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const strapPts = [[15, 44, 25], [15, 50, 17], [15, 30, 8]]; strand(g, strapPts, 0x5c3e26, 2, 2); return finish(); }`,
    },
    {
      entryId: 'c6_rc_hair_twin_braids',
      hostSlot: 'headwear_hat',
      mountSlots: ['hair'],
      layer: 1,
      optTier: 'G-OPT1',
      shellOffsetMeters: 0.012,
      coverageMask: [],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makeHairGrid({ padding: 4, checkerboard: false, waffleForehead: false }),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const locks = 9; for (let k = -locks; k <= locks; k += 2) { const sway = Math.sin(k * 0.7); g.set(20 + k, 24, 15, sway); } return finish(); }`,
    },
    {
      entryId: 'c4_ca_garment_welder_amber_goggle_mask',
      hostSlot: 'face_accessory',
      mountSlots: ['eyes'],
      layer: 2,
      optTier: 'G-OPT1',
      shellOffsetMeters: 0.02,
      coverageMask: [],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makeWrapVisorGrid({ breakRearStrap: false }),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const lenses = [-4, 4]; for (const lx of lenses) { g.box(16 + lx - 2, 7, 25, 16 + lx + 2, 11, 27); } return finish(); }`,
    },
    {
      entryId: 'c3_sk_garment_sable_trim_brocade_deel',
      hostSlot: 'upper_outfit',
      mountSlots: ['outer_top'],
      layer: 2,
      optTier: 'G-OPT1',
      shellOffsetMeters: 0.023,
      coverageMask: ['CHEST', 'BACK', 'ABDOMEN', 'UPPER_ARM_L', 'UPPER_ARM_R'],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makeSleevedJacketGrid(),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const lapels = [1, -1]; return lapels.reduce((acc, s) => acc + s * Math.PI, 0); }`,
    },
    {
      entryId: 'c3_sk_gloves_falconer_leather',
      hostSlot: 'gloves',
      mountSlots: ['glove.L', 'glove.R'],
      layer: 2,
      optTier: 'G-OPT1',
      shellOffsetMeters: 0.02,
      coverageMask: [],
      preserveMask: [...PROTECTED_BODY_REGIONS],
      grid: makePairedGlovesGrid(),
      waveId: 'W-CLEAN-01',
      sourceCode: `export function buildVisual() { const cuff = 14; const thumb = 8; g.box(6, 4, 8, 14, cuff, thumb + 6); return finish(); }`,
    },
  ];

  const batchRes = checkGarmentBatchStandard(bespokeBatch, { standards: STANDARDS });
  assert.equal(batchRes.ok, true, `Clean bespoke batch failed: ${JSON.stringify(batchRes.diagnostics)}`);
  assert.equal(batchRes.summary.itemsPassed, bespokeBatch.length);
  assert.equal(batchRes.summary.globalUniqueRatio, 1);
  assert.equal(batchRes.summary.exactDuplicateClusterCount, 0);
  assert.equal(batchRes.summary.highCosinePairCount, 0);
  assert.equal(batchRes.summary.highJaccardPairCount, 0);
});

// ============================================================================
// 5. NEGATIVE COUNTEREXAMPLES: Wrong Slot, Fake Hat/Boots, Sleeves, Visors
// ============================================================================

test('NEGATIVE: rejects wrong-slot jackets masquerading as hats, ear-drops, horns, visors, kilts, capes, and boots', () => {
  const jacketGrid = makeSleevedJacketGrid();

  // Wrong slot metadata mismatch
  const slotMismatch = checkGarmentStandard(
    {
      entryId: 'bad_slot_mismatch',
      hostSlot: 'headwear_hat',
      garmentMeta: { id: 'bad_slot_mismatch', slot: 'upper_outfit' },
      grid: makeValidHollowHatGrid(),
    },
    { standards: STANDARDS }
  );
  assert.equal(slotMismatch.ok, false);
  assert.ok(slotMismatch.diagnostics.some((d) => d.rule === 'REGISTRY.HOST_SLOT_STANDARD_MISMATCH'));

  // Sleeved jacket stuffed into every non-upper slot
  const wrongSlots = [
    ['headwear_hat', ['hat']],
    ['face_accessory', ['ear.L', 'ear.R']],
    ['face_accessory', ['horn.L', 'horn.R']],
    ['face_accessory', ['eyes']],
    ['lower_outfit', ['skirt']],
    ['lower_outfit', ['greaves']],
    ['cloak_backpiece', ['cape']],
    ['footwear_shoes', ['foot.L', 'foot.R']],
    ['waist_ornament', ['belt']],
  ];

  for (const [hostSlot, mountSlots] of wrongSlots) {
    const res = checkGarmentStandard(
      {
        entryId: `jacket_botch_${hostSlot}_${mountSlots[0]}`,
        hostSlot,
        mountSlots,
        layer: hostSlot === 'cloak_backpiece' ? 4 : 2,
        optTier: 'G-OPT1',
        grid: jacketGrid,
      },
      { standards: STANDARDS }
    );
    assert.equal(res.ok, false, `Expected wrong-slot jacket in ${hostSlot} (${mountSlots}) to fail`);
    assert.ok(
      res.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.NO_WRONG_SLOT_JACKET'),
      `Missing NO_WRONG_SLOT_JACKET for ${hostSlot}: ${JSON.stringify(res.diagnostics)}`
    );
  }

  // Explicitly exempted legacy weather slicker in cloak_backpiece is NOT false-positived
  const exemptSlicker = auditGarmentShape({
    entryId: 'c4_cw_garment_oilcloth_gear_pocket_coat',
    hostSlot: 'cloak_backpiece',
    mountSlots: ['outer_top'],
    layer: 3,
    optTier: 'G-OPT1',
    grid: jacketGrid,
  });
  assert.equal(
    exemptSlicker.findings.some((f) => f.ruleId === 'GARMENT.SILHOUETTE.NO_WRONG_SLOT_JACKET'),
    false
  );
});

test('NEGATIVE: rejects fake solid/flat hats, fake brick/monoblock boots, hollow pipe-mouth sleeves, and broken rear visor straps', () => {
  // Fake solid un-hollowed cube hat
  const solidHat = checkGarmentStandard(
    { entryId: 'fake_solid_hat', hostSlot: 'headwear_hat', mountSlots: ['hat'], layer: 2, grid: makeFakeSolidCubeHatGrid() },
    { standards: STANDARDS }
  );
  assert.equal(solidHat.ok, false);
  assert.ok(solidHat.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.FAKE_HAT_HOLLOW_CAVITY'));

  // Fake flat pancake disk hat
  const flatHat = checkGarmentStandard(
    { entryId: 'fake_flat_hat', hostSlot: 'headwear_hat', mountSlots: ['hat'], layer: 2, grid: makeFakeFlatPancakeHatGrid() },
    { standards: STANDARDS }
  );
  assert.equal(flatHat.ok, false);
  assert.ok(flatHat.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.FAKE_HAT_HOLLOW_CAVITY'));

  // Fake rectangular brick boots
  const brickBoots = checkGarmentStandard(
    { entryId: 'fake_brick_boots', hostSlot: 'footwear_shoes', mountSlots: ['foot.L', 'foot.R'], layer: 2, grid: makeFakeBrickBootsGrid() },
    { standards: STANDARDS }
  );
  assert.equal(brickBoots.ok, false);
  assert.ok(brickBoots.diagnostics.some((d) => d.rule === 'GARMENT.FOOTWEAR.ANATOMICAL_LAST'));

  // Fake fused monoblock boots
  const monoBoots = checkGarmentStandard(
    { entryId: 'fake_mono_boots', hostSlot: 'footwear_shoes', mountSlots: ['foot.L', 'foot.R'], layer: 2, grid: makeFakeMonoblockBootsGrid() },
    { standards: STANDARDS }
  );
  assert.equal(monoBoots.ok, false);
  assert.ok(monoBoots.diagnostics.some((d) => d.rule === 'GARMENT.FOOTWEAR.ANATOMICAL_LAST'));

  // Hollow pipe-mouth sleeves glued onto coat
  const pipeCoat = checkGarmentStandard(
    { entryId: 'pipe_mouth_coat', hostSlot: 'upper_outfit', mountSlots: ['outer_top'], layer: 2, grid: makeHollowPipeMouthCoatGrid() },
    { standards: STANDARDS }
  );
  assert.equal(pipeCoat.ok, false);
  assert.ok(pipeCoat.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.NO_HOLLOW_PIPE_MOUTH_SLEEVES'));

  // Broken rear visor strap
  const brokenVisor = checkGarmentStandard(
    { entryId: 'broken_rear_visor', hostSlot: 'face_accessory', mountSlots: ['eyes'], layer: 2, grid: makeWrapVisorGrid({ breakRearStrap: true }) },
    { standards: STANDARDS }
  );
  assert.equal(brokenVisor.ok, false);
  assert.ok(brokenVisor.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.VISOR_REAR_STRAP_CONTINUOUS'));
});

// ============================================================================
// 6. NEGATIVE COUNTEREXAMPLES: Waffle/Checkerboard Hair, Floating Debris,
//    Open Crotch, Severed Apron Straps
// ============================================================================

test('NEGATIVE: rejects waffle-grid forehead hair, checkerboard hair, <2v hair padding, floating debris, open crotch, and severed apron straps', () => {
  // Waffle-grid forehead visor hair
  const waffleHair = checkGarmentStandard(
    {
      entryId: 'c6_rc_hair_waffle_bad',
      hostSlot: 'headwear_hat',
      mountSlots: ['hair'],
      isHair: true,
      layer: 1,
      grid: makeHairGrid({ padding: 4, waffleForehead: true }),
    },
    { standards: STANDARDS }
  );
  assert.equal(waffleHair.ok, false);
  assert.ok(waffleHair.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.HAIR_NO_WAFFLE_OR_CHECKERBOARD'));

  // Color checkerboard hair
  const checkerHair = checkGarmentStandard(
    {
      entryId: 'c6_rc_hair_checker_bad',
      hostSlot: 'headwear_hat',
      mountSlots: ['hair'],
      isHair: true,
      layer: 1,
      grid: makeHairGrid({ padding: 4, checkerboard: true }),
    },
    { standards: STANDARDS }
  );
  assert.equal(checkerHair.ok, false);
  assert.ok(checkerHair.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.HAIR_NO_WAFFLE_OR_CHECKERBOARD'));

  // Hair missing >= 2v grid edge padding
  const unpaddedHair = checkGarmentStandard(
    {
      entryId: 'c6_rc_hair_unpadded_bad',
      hostSlot: 'headwear_hat',
      mountSlots: ['hair'],
      isHair: true,
      layer: 1,
      grid: makeHairGrid({ padding: 0 }),
    },
    { standards: STANDARDS }
  );
  assert.equal(unpaddedHair.ok, false);
  assert.ok(unpaddedHair.diagnostics.some((d) => d.rule === 'FEATURE.HAIR_HAT_COMPAT.GRID_EDGE_PADDING'));

  // Floating 26-connected debris on single-piece hair / visor / hat
  const debrisHair = checkGarmentStandard(
    {
      entryId: 'c6_rc_hair_debris_bad',
      hostSlot: 'headwear_hat',
      mountSlots: ['hair'],
      isHair: true,
      layer: 1,
      grid: makeHairGrid({ padding: 4, floatingDebris: true }),
    },
    { standards: STANDARDS }
  );
  assert.equal(debrisHair.ok, false);
  assert.ok(debrisHair.diagnostics.some((d) => d.rule === 'GARMENT.TOPOLOGY.CONNECTED_COMPONENTS_SINGLE'));
  assert.ok(debrisHair.diagnostics.some((d) => d.rule === 'GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS'));

  // Floating debris on paired footwear (3 components: 2 boots + 1 detached lace voxel)
  const bootsWithDebris = makeValidAnatomicalBootsGrid();
  bootsWithDebris.set(2, 30, 2, 0xc89a4a, 'brass');
  const compBoots = analyzeConnectedComponents26(extractOccupancy(bootsWithDebris));
  assert.equal(compBoots.componentCount, 3);
  const debrisBootsRes = checkGarmentStandard(
    { entryId: 'boots_with_debris', hostSlot: 'footwear_shoes', mountSlots: ['foot.L', 'foot.R'], layer: 2, grid: bootsWithDebris },
    { standards: STANDARDS }
  );
  assert.equal(debrisBootsRes.ok, false);
  assert.ok(debrisBootsRes.diagnostics.some((d) => d.rule === 'GARMENT.TOPOLOGY.CONNECTED_COMPONENTS_PAIRED'));
  assert.ok(debrisBootsRes.diagnostics.some((d) => d.rule === 'GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS'));

  // Imbalanced 2-component paired footwear (1 boot + 3-voxel floating speck masquerading as pair!)
  const imbalancedBoots = makeGrid(40, 34, 34, ['leather']);
  imbalancedBoots.box(6, 2, 8, 15, 20, 22, 0x4a3121, 'leather');
  imbalancedBoots.box(30, 30, 2, 30, 30, 4, 0x4a3121, 'leather'); // 3-voxel floating speck
  const imbalancedRes = checkGarmentStandard(
    { entryId: 'imbalanced_pair_debris', hostSlot: 'footwear_shoes', mountSlots: ['foot.L', 'foot.R'], layer: 2, grid: imbalancedBoots },
    { standards: STANDARDS }
  );
  assert.equal(imbalancedRes.ok, false);
  assert.ok(imbalancedRes.diagnostics.some((d) => d.rule === 'GARMENT.TOPOLOGY.ZERO_FLOATING_DEBRIS'));

  // Open trouser crotch gusset
  const openCrotchRes = checkGarmentStandard(
    { entryId: 'open_crotch_trousers', hostSlot: 'lower_outfit', mountSlots: ['outer_bottom'], layer: 2, grid: makeTrousersGrid({ openCrotch: true }) },
    { standards: STANDARDS }
  );
  assert.equal(openCrotchRes.ok, false);
  assert.ok(openCrotchRes.diagnostics.some((d) => d.rule === 'GARMENT.LOWER.CLOSED_CROTCH_GUSSET'));

  // Severed apron straps
  const severedApron = checkGarmentStandard(
    {
      entryId: 'severed_apron_straps',
      hostSlot: 'waist_ornament',
      mountSlots: ['belt', 'apron'],
      layer: 3,
      optTier: 'G-OPT12',
      requiredBones: ['pelvis', 'skirt_F', 'skirt_B'],
      grid: makeApronGrid({ severStraps: true }),
    },
    { standards: STANDARDS }
  );
  assert.equal(severedApron.ok, false);
  assert.ok(severedApron.diagnostics.some((d) => d.rule === 'GARMENT.SILHOUETTE.APRON_STRAPS_CONTINUOUS'));
});

// ============================================================================
// 7. NEGATIVE COUNTEREXAMPLES: Anti-Clone Brutal Gates
//    (Uber-Template AST Jaccard >= 0.75, 1-Voxel-Salt 6x6x6 Cosine > 0.985,
//     Two-Color Identical Mesh Across Waves)
// ============================================================================

test('NEGATIVE: rejects copy-pasted uber-template AST 10-gram Jaccard >= 0.75 and embedded style ladders', () => {
  const makeUberTemplateSource = (entryId, styleVal, mainHex, hiHex) => `
    export const entryId = "${entryId}";
    export function buildVisual(opts = {}) {
      const g = grid(40, 54, 42, 0.01);
      const pMain = paint('fur', "${mainHex}");
      const pHi = paint('fur', "${hiHex}");
      const style = "${styleVal}";
      const cx = 20, cy = 32, cz = 21;
      for (let y = 21; y <= 43; y += 1) {
        for (let z = 9; z <= 32; z += 1) {
          for (let x = 9; x <= 31; x += 1) {
            const r = Math.hypot((x - cx) / 9.2, (y - cy) / 9.4, (z - cz) / 9.6);
            if (r <= 1.0 && r >= 0.76) g.set(x, y, z, pMain(x, y, z), 1);
          }
        }
      }
      if (style === 'fluffy_curled_bun') {
        g.ellipsoid(cx, cy + 10, cz - 4, 6.2, 5.2, 5.4, pMain(cx, cy, cz), 1);
      } else if (style === 'high_ponytail') {
        g.ellipsoid(cx, cy + 7, cz - 9, 2.4, 2.2, 2.2, pHi(cx, cy, cz), 1);
      } else if (style === 'twin_braids') {
        g.box(cx - 10, cy - 10, cz, cx - 8, cy, cz + 2, pMain(cx, cy, cz), 1);
      } else if (style === 'wavy_short') {
        g.box(cx - 8, cy - 5, cz - 8, cx + 8, cy, cz - 6, pHi(cx, cy, cz), 1);
      } else if (style === 'woodpin_updo') {
        g.ellipsoid(cx, cy + 6, cz - 7, 5.4, 4.8, 4.6, pMain(cx, cy, cz), 1);
      } else if (style === 'swordsman_topknot') {
        g.ellipsoid(cx, cy + 12, cz - 1, 3.6, 4.4, 3.6, pMain(cx, cy, cz), 1);
      }
      return finish(entryId, g, opts);
    }
  `;

  const srcA = makeUberTemplateSource('uber_a', 'fluffy_curled_bun', '#3a281e', '#5a4030');
  const srcB = makeUberTemplateSource('uber_b', 'high_ponytail', '#1c1816', '#332c28');

  // Verify direct AST 10-gram Jaccard is ~1.0 (>= 0.75)
  const tokA = computeTokenNgrams(tokenizeJsNormalized(srcA), 10);
  const tokB = computeTokenNgrams(tokenizeJsNormalized(srcB), 10);
  const jac = computeJaccardSimilarity(tokA, tokB);
  assert.ok(jac >= 0.75, `Expected uber-template AST 10-gram Jaccard >= 0.75, got ${jac}`);
  assert.equal(detectUberTemplateBranches(srcA).flagged, true);

  // Even with completely different 3D grids, batch audit MUST reject copy-pasted uber-template source
  const res = checkGarmentBatchStandard(
    [
      {
        entryId: 'uber_a',
        hostSlot: 'headwear_hat',
        mountSlots: ['hat'],
        layer: 2,
        grid: makeValidHollowHatGrid(0x5c4330, 0xc8a252),
        sourceCode: srcA,
        waveId: 'W-UBER-01',
      },
      {
        entryId: 'uber_b',
        hostSlot: 'cloak_backpiece',
        mountSlots: ['cape'],
        layer: 4,
        grid: makeCloakYokeGrid(0x2e4a62, 0xc8a252),
        sourceCode: srcB,
        waveId: 'W-UBER-01',
      },
    ],
    { standards: STANDARDS }
  );
  assert.equal(res.ok, false);
  assert.ok(res.diagnostics.some((d) => d.rule === 'GARMENT.ANTI_CLONE.AST_10GRAM_JACCARD_MAX'));
  assert.ok(res.diagnostics.some((d) => d.rule === 'GARMENT.ANTI_CLONE.NO_UBER_TEMPLATE_BRANCHES'));
});

test('NEGATIVE: rejects 1-voxel-salt near-clones via coarse 6x6x6 occupancy cosine > 0.985', () => {
  const coatBase = makeSleevedJacketGrid(0x2e4a62, 0xd2a854);
  const coatSalted = makeSleevedJacketGrid(0x5a282e, 0xc4c4c4);
  // Add 1 connected surface voxel salt on front exterior (z=30) so exact color-blind SHA-256 differs!
  coatSalted.set(35, 30, 30, 0xc4c4c4, 'brass');

  const occA = extractOccupancy(coatBase);
  const occB = extractOccupancy(coatSalted);
  const hashA = computeColorBlindOccupancyHash(occA);
  const hashB = computeColorBlindOccupancyHash(occB);
  assert.notEqual(hashA.relativeShapeHash, hashB.relativeShapeHash, '1-voxel salt changes exact SHA-256');

  const cos = computeCosineSimilarity(computeCoarse6x6x6Vector(occA), computeCoarse6x6x6Vector(occB));
  assert.ok(cos > 0.985, `Expected 1-voxel-salt coarse 6x6x6 cosine > 0.985, got ${cos}`);

  const batchRes = auditGarmentBatch([
    { entryId: 'coat_base', hostSlot: 'upper_outfit', mountSlots: ['outer_top'], layer: 2, grid: coatBase, waveId: 'W-SALT-01' },
    { entryId: 'coat_1v_salt', hostSlot: 'upper_outfit', mountSlots: ['outer_top'], layer: 2, grid: coatSalted, waveId: 'W-SALT-02' },
  ]);
  assert.equal(batchRes.ok, false);
  assert.equal(batchRes.summary.exactDuplicateClusterCount, 0);
  assert.equal(batchRes.summary.highCosinePairCount, 1);
  assert.ok(batchRes.allFindings.some((f) => f.ruleId === 'GARMENT.ANTI_CLONE.COARSE_6X6X6_COSINE_MAX'));
});

test('NEGATIVE: rejects two-color identical mesh across waves (global 0-duplicate & wave >= 90% gates)', () => {
  const redHat = makeValidHollowHatGrid(0x8c2222, 0xe0b84c);
  const blueHat = makeValidHollowHatGrid(0x1f4e8c, 0xc2d4e8);

  const hashRed = computeColorBlindOccupancyHash(extractOccupancy(redHat));
  const hashBlue = computeColorBlindOccupancyHash(extractOccupancy(blueHat));
  assert.equal(hashRed.relativeShapeHash, hashBlue.relativeShapeHash, 'Color-blind hash must match');
  assert.notEqual(hashRed.colorSignatureHash, hashBlue.colorSignatureHash, 'Colors must differ');

  // Placed in TWO DIFFERENT waves so each wave individually has 1/1 = 100% uniqueness,
  // proving global 100% zero-cross-wave-duplicate enforcement!
  const crossWaveRes = auditGarmentBatch([
    { entryId: 'hat_red_w1', hostSlot: 'headwear_hat', mountSlots: ['hat'], layer: 2, grid: redHat, waveId: 'W-01' },
    { entryId: 'hat_blue_w2', hostSlot: 'headwear_hat', mountSlots: ['hat'], layer: 2, grid: blueHat, waveId: 'W-02' },
  ]);
  assert.equal(crossWaveRes.ok, false);
  assert.equal(crossWaveRes.summary.exactDuplicateClusterCount, 1);
  assert.equal(crossWaveRes.summary.twoColorIdenticalClusterCount, 1);
  assert.ok(crossWaveRes.allFindings.some((f) => f.ruleId === 'GARMENT.ANTI_CLONE.EXACT_3D_HASH_GLOBAL_ZERO_DUP'));
  assert.ok(crossWaveRes.allFindings.some((f) => f.ruleId === 'GARMENT.ANTI_CLONE.NO_TWO_COLOR_IDENTICAL_MESH'));

  // Same-wave duplicate violates >= 90% per-wave unique ratio as well
  const sameWaveRes = auditGarmentBatch([
    { entryId: 'hat_dup_1', hostSlot: 'headwear_hat', mountSlots: ['hat'], layer: 2, grid: redHat, waveId: 'W-SAME' },
    { entryId: 'hat_dup_2', hostSlot: 'headwear_hat', mountSlots: ['hat'], layer: 2, grid: blueHat, waveId: 'W-SAME' },
  ]);
  assert.equal(sameWaveRes.ok, false);
  assert.ok(sameWaveRes.allFindings.some((f) => f.ruleId === 'GARMENT.ANTI_CLONE.EXACT_3D_HASH_WAVE_MIN'));
});

// ============================================================================
// 8. NEGATIVE COUNTEREXAMPLES: Unsplit Opt-2 Skirt, Missing Opt-3 XPBD Fields,
//    Protected Body Regions & Layer Band Violations
// ============================================================================

test('NEGATIVE: rejects unsplit tubular Opt-2 skirt, missing XPBD clothParts fields, protected mask culling, and layer/material errors', () => {
  // 1. Unsplit closed tubular skirt claiming G-OPT12
  const unsplitSkirt = checkGarmentStandard(
    {
      entryId: 'unsplit_tubular_skirt',
      hostSlot: 'lower_outfit',
      mountSlots: ['skirt'],
      layer: 2,
      optTier: 'G-OPT12',
      hasSplitSkirt: true,
      requiredBones: ['pelvis', 'skirt_F', 'skirt_B'],
      shellOffsetMeters: 0.024,
      grid: makeSkirtGrid({ openSideSlits: false }),
    },
    { standards: STANDARDS }
  );
  assert.equal(unsplitSkirt.ok, false);
  assert.ok(unsplitSkirt.diagnostics.some((d) => d.rule === 'GARMENT.OPT2.SPLIT_SKIRT_REAL_SIDE_SLITS'));

  // 2. Opt-2 missing skirt_F / skirt_B bones
  const missingSkirtBones = checkGarmentStandard(
    {
      entryId: 'opt2_missing_bones',
      hostSlot: 'lower_outfit',
      mountSlots: ['skirt'],
      layer: 2,
      optTier: 'G-OPT12',
      requiredBones: ['pelvis'],
      grid: makeSkirtGrid({ openSideSlits: true }),
    },
    { standards: STANDARDS }
  );
  assert.equal(missingSkirtBones.ok, false);
  assert.ok(missingSkirtBones.diagnostics.some((d) => d.rule === 'GARMENT.LOWER_SPLIT.FRONT_BACK_BONES'));

  // 3. Opt-3 missing required fields (widthM, heightM, anchorOffset) + bad minClearanceM & maxBackwardPenetrationM
  const badClothPanel = makeClothPanel({
    minClearanceM: 0.012,
    maxBackwardPenetrationM: 0.01,
    pinnedEdge: 'left',
    rotationY: 0.5,
  });
  delete badClothPanel.widthM;
  delete badClothPanel.heightM;
  delete badClothPanel.anchorOffset;

  const badOpt3 = checkGarmentStandard(
    {
      entryId: 'bad_xpbd_cloak',
      hostSlot: 'cloak_backpiece',
      mountSlots: ['cape'],
      layer: 4,
      optTier: 'G-OPT13',
      hasDynamicCloth: true,
      shellOffsetMeters: 0.064,
      clothParts: [badClothPanel],
      grid: makeCloakYokeGrid(),
    },
    { standards: STANDARDS }
  );
  assert.equal(badOpt3.ok, false);
  const opt3Msgs = badOpt3.diagnostics
    .filter((d) => d.rule === 'GARMENT.OPT3.XPBD_ALL_REQUIRED_FIELDS')
    .map((d) => d.message)
    .join('\n');
  assert.ok(opt3Msgs.includes("'widthM'"));
  assert.ok(opt3Msgs.includes("'heightM'"));
  assert.ok(opt3Msgs.includes("'anchorOffset'"));
  assert.ok(opt3Msgs.includes('minClearanceM'));
  assert.ok(opt3Msgs.includes('maxBackwardPenetrationM'));
  assert.ok(opt3Msgs.includes('pinnedEdge'));
  assert.ok(opt3Msgs.includes('rotationY'));

  // 4. Protected regions HEAD/NECK/HAND_L/HAND_R in coverageMask + out-of-band shellOffsetMeters + matte_voxel
  const badMaskAndLayer = checkGarmentStandard(
    {
      entryId: 'bad_mask_layer_mat',
      hostSlot: 'upper_outfit',
      mountSlots: ['outer_top'],
      layer: 2,
      shellOffsetMeters: 0.01, // inside L1, violates L2 [0.018, 0.030]
      materialId: 'matte_voxel',
      coverageMask: ['CHEST', 'HEAD', 'HAND_L'],
      preserveMask: ['HAND_R'], // omits HEAD, NECK, HAND_L
      grid: makeSleevedJacketGrid(),
    },
    { standards: STANDARDS }
  );
  assert.equal(badMaskAndLayer.ok, false);
  assert.ok(badMaskAndLayer.diagnostics.some((d) => d.rule === 'GARMENT.BODY_MASK.PROTECTED_REGIONS_UNTOUCHED'));
  assert.ok(badMaskAndLayer.diagnostics.some((d) => d.rule === 'GARMENT.LAYERS.SHELL_OFFSET_IN_BAND'));
  assert.ok(badMaskAndLayer.diagnostics.some((d) => d.rule === 'COMMON.SEMANTIC_MATERIAL_DECLARED'));
});

// ============================================================================
// 9. Character, Copy/IP & Zero-Three Hygiene Across All 6 WP-AC07 Files
// ============================================================================

test('all 6 WP-AC07 files pass strict zero-middot, zero-emoji, zero-Three, and copy-IP hygiene', () => {
  const files = [
    'data/asset_standards/humanoids.v1.json',
    'data/asset_standards/garments.v1.json',
    'data/asset_standards/components.v1.json',
    'scripts/engineering/lib/character-standard-checks.mjs',
    'scripts/engineering/lib/garment-shape-audit.mjs',
    'tests/character-standard-checks.test.js',
  ];
  const emojiRe = /\p{Extended_Pictographic}/u;
  const threeImportRe = /\bfrom\s+['"]three(?:\/[^'"]*)?['"]/;

  for (const rel of files) {
    const text = fs.readFileSync(path.join(REPO_ROOT, rel), 'utf8');
    assert.equal(text.includes(' \u00b7 '), false, `Spaced middle-dot found in ${rel}`);
    assert.equal(text.includes('\u00b7'), false, `Middle-dot found in ${rel}`);
    assert.equal(emojiRe.test(text), false, `Unicode emoji found in ${rel}`);
    if (rel.endsWith('.js') || rel.endsWith('.mjs')) {
      assert.equal(threeImportRe.test(text), false, `Three.js import found in ${rel}`);
      const copyIssues = scanSourceForCopyAndIp(text, rel).filter((i) => i.severity === 'error');
      assert.deepEqual(copyIssues, [], `Copy/IP errors in ${rel}: ${JSON.stringify(copyIssues)}`);
    }
  }
});
