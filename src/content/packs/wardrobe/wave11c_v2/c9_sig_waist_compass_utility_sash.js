/**
 * @file src/content/packs/wardrobe/wave11c_v2/c9_sig_waist_compass_utility_sash.js
 * Wave-11C V2 Handcrafted Waist Ornament (G-OPT13, L3) - Wave 25C1 Track A Rework:
 * Compass Utility Sash.
 * Sculpted layered explorer leather belt with overlapped buckle strap, recessed glazed
 * brass star-compass housing with cardinal ticks & needle relief, contoured flap hip pouch,
 * and strapped chart-scroll cylinder.
 */

import { VoxelCraftGrid, buildCraftAssetHandle, makeScaledPaint } from '../../../../avatar/ReusableHumanoidAnatomyCore.js';
import { normalizeHexNumber, hexNumberToString } from '../../../../avatar/HumanoidBodyCage.js';

const CUS_ID = 'c9_sig_waist_compass_utility_sash';
const VS = 0.00625;
const GAP = 0.036;
const MATS = Object.freeze(['leather', 'brass', 'glass']);
const KEEP = Object.freeze(['HEAD', 'NECK', 'HAND_L', 'HAND_R']);
const CLOTH = Object.freeze([Object.freeze({
  id: 'compass_sash_tail',
  socketId: 'pelvis',
  anchorBones: Object.freeze(['pelvis']),
  anchorOffset: Object.freeze([0.10, 0.0, 0.08]),
  widthM: 0.12,
  heightM: 0.28,
  pinnedEdge: 'top',
  gridSize: Object.freeze([6, 8]),
  thicknessM: 0.010,
  minClearanceM: 0.028,
  maxBackwardPenetrationM: 0,
  collisionCapsules: Object.freeze(['pelvis', 'thigh.R']),
  stiffness: 0.62,
  damping: 0.24,
  windDrag: 0.36,
  materialId: 'leather',
})]);

export const ASSET_ENTRY = Object.freeze({
  schemaVersion: 2,
  id: CUS_ID,
  entryId: CUS_ID,
  label: 'Compass Utility Sash',
  labelZh: '星盘罗盘勘探腰带',
  hostSlot: 'waist_ornament',
  slot: 'waist_ornament',
  mountSlots: Object.freeze(['belt']),
  layer: 3,
  layerToken: 'L3',
  shellOffsetMeters: GAP,
  clearanceM: GAP,
  optTier: 'G-OPT13',
  hasSplitSkirt: false,
  hasDynamicCloth: true,
  voxelSizeMeters: VS,
  materialId: 'leather',
  compatibleRigProfiles: Object.freeze(['*']),
  requiredBones: Object.freeze(['pelvis']),
  requiredSockets: Object.freeze(['pelvis']),
  coverageMask: Object.freeze(['WAIST']),
  preserveMask: KEEP,
  declaredOpenings: Object.freeze(['waist_ring']),
  paletteSlots: Object.freeze(['primary', 'secondary', 'accent', 'metal', 'leather']),
  expectedConnectedComponents: 1,
  clothParts: CLOTH,
  sourceRefPath: 'src/content/packs/wardrobe/signature_relics_and_garments/mastercraftPart2.js',
});

export const GARMENT_DESCRIPTOR = ASSET_ENTRY;

function setSafe(g, x, y, z, col, mat) {
  const ix = Math.round(x);
  const iy = Math.round(y);
  const iz = Math.round(z);
  if (ix < 0 || ix >= g.w || iy < 0 || iy >= g.h || iz < 0 || iz >= g.d) return;
  g.set(ix, iy, iz, col, mat);
}

export function build(options = {}) {
  const o = options && typeof options === 'object' ? options : {};
  const lod = o.lod === 1 ? 1 : 0;
  const s = o?.dyePalette && typeof o.dyePalette === 'object' ? o.dyePalette : {};
  const hide = normalizeHexNumber(s.leather, 0x563825);
  const hideDark = 0x3b2416;
  const hideTrim = 0x734d33;
  const brass = normalizeHexNumber(s.metal, 0xd4a448);
  const brassBright = 0xf0c96c;
  const glass = normalizeHexNumber(s.accent, 0x76d9f2);
  const needleRed = 0xc93b32;
  const pal = {
    primary: hexNumberToString(hide),
    secondary: hexNumberToString(brass),
    accent: hexNumberToString(glass),
    metal: hexNumberToString(brass),
    leather: hexNumberToString(hide),
  };

  const W = 82;
  const H = 36;
  const D = 72;
  const g = new VoxelCraftGrid(W, H, D, { voxelSizeMeters: VS, materialKeys: MATS });
  const cHide = makeScaledPaint('timber', hide, VS, { blendBase: 0.42 });
  const cHideDark = makeScaledPaint('timber', hideDark, VS, { blendBase: 0.42 });
  const cHideTrim = makeScaledPaint('timber', hideTrim, VS, { blendBase: 0.40 });
  const cBrass = makeScaledPaint('metal', brass, VS, { blendBase: 0.22 });
  const cBrassBright = makeScaledPaint('metal', brassBright, VS, { blendBase: 0.18 });
  const cGlass = makeScaledPaint('glaze', glass, VS, { blendBase: 0.20 });
  const cNeedle = makeScaledPaint('metal', needleRed, VS, { blendBase: 0.22 });

  const cx = 41;
  const cz = 34;
  const rxIn = 25.0; // 0.156m inner waist cavity
  const rzIn = 20.2; // 0.126m inner waist cavity
  const yLo = 13;
  const yHi = 28;

  // 1. Sculpted layered explorer leather waist belt with beveled stitched edges & grommets
  for (let y = yLo; y <= yHi; y += 1) {
    const isEdge = y === yLo || y === yHi;
    const isStitchRow = y === yLo + 2 || y === yHi - 2;
    const isMidLine = y === Math.round((yLo + yHi) / 2);

    for (let x = 8; x <= W - 9; x += 1) {
      for (let z = 8; z <= D - 9; z += 1) {
        const dx = x - cx;
        const dz = z - cz;
        const inner = (dx / rxIn) ** 2 + (dz / rzIn) ** 2;
        if (inner < 1.0) continue;

        const ang = Math.atan2(dz, dx);
        // Overlapped front-left strap tongue relief
        const isOverlap = dz > 6 && dx < -4 && dx > -20 && y >= yLo + 2 && y <= yHi - 2;
        const swell = (isEdge ? -0.4 : 0.4) + (isOverlap ? 1.4 : 0);
        const rxOut = 28.8 + swell;
        const rzOut = 24.0 + swell;
        const outer = (dx / rxOut) ** 2 + (dz / rzOut) ** 2;
        if (outer > 1.0) continue;

        const isOuterFace = (dx / (rxOut - 1.1)) ** 2 + (dz / (rzOut - 1.1)) ** 2 >= 1.0;
        const stitchDot = isStitchRow && isOuterFace && ((Math.round(ang * 24) & 1) === 0);
        const isGrommet = isMidLine && isOuterFace && Math.abs(Math.sin(ang * 8)) > 0.96;

        if (isGrommet) {
          g.set(x, y, z, cBrass(x, y, z), 2);
        } else if (stitchDot) {
          g.set(x, y, z, cHideTrim(x, y, z), 1);
        } else if (isEdge) {
          g.set(x, y, z, cHideDark(x, y, z), 1);
        } else {
          g.set(x, y, z, cHide(x, y, z), 1);
        }
      }
    }
  }

  // Sculpted leather keeper loops + brass rivets flanking the front compass buckle
  for (const xKeep of [cx - 12, cx - 11, cx + 11, cx + 12]) {
    const dx = xKeep - cx;
    const zSurf = cz + Math.round(24.0 * Math.sqrt(Math.max(0.05, 1 - (dx / 28.8) ** 2)));
    for (let y = yLo - 1; y <= yHi + 1; y += 1) {
      for (let oz = 0; oz <= 2; oz += 1) {
        const isRivet = oz === 2 && (y === yLo + 3 || y === yHi - 3);
        setSafe(g, xKeep, y, zSurf + oz, isRivet ? cBrassBright(xKeep, y, zSurf + oz) : cHideDark(xKeep, y, zSurf + oz), isRivet ? 2 : 1);
      }
    }
  }

  // 2. Detailed recessed brass compass housing on front (+Z) with cardinal bezel & needle relief
  const compY = 20.5;
  const compZ = cz + 24;
  for (let y = 9; y <= 32; y += 1) {
    for (let x = cx - 11; x <= cx + 11; x += 1) {
      const dx = x - cx;
      const dy = y - compY;
      const r = Math.hypot(dx, dy);
      if (r > 10.6) continue;

      // Solid brass backing plate welded into front belt
      setSafe(g, x, y, compZ, cBrass(x, y, compZ), 2);
      setSafe(g, x, y, compZ + 1, cBrass(x, y, compZ + 1), 2);

      // Stepped beveled outer brass housing rim
      if (r >= 7.0 && r <= 10.4) {
        setSafe(g, x, y, compZ + 2, cBrass(x, y, compZ + 2), 2);
        if (r >= 7.4 && r <= 9.6) {
          setSafe(g, x, y, compZ + 3, cBrassBright(x, y, compZ + 3), 2);
        }
        // 8-point cardinal bezel ticks standing proud on z = compZ + 4
        const ang = Math.atan2(dy, dx);
        const cardTick = Math.abs(Math.sin(ang * 4)) < 0.22 && r >= 7.8 && r <= 9.6;
        if (cardTick) {
          setSafe(g, x, y, compZ + 4, cBrassBright(x, y, compZ + 4), 2);
        }
      } else if (r < 7.0) {
        // Recessed glazed compass dial with compass rose & needle relief
        const isCenterPin = r <= 1.4;
        const isNorthNeedle = Math.abs(dx) <= 1.0 && dy >= 1 && dy <= 5.6;
        const isSouthNeedle = Math.abs(dx) <= 1.0 && dy <= -1 && dy >= -5.6;
        const isEastWest = Math.abs(dy) <= 0.8 && Math.abs(dx) >= 2 && Math.abs(dx) <= 4.8;

        // Glazed dial base at compZ + 2
        setSafe(g, x, y, compZ + 2, cGlass(x, y, compZ + 2), 3);
        // Raised needle & cardinal rose at compZ + 3
        if (isCenterPin) {
          setSafe(g, x, y, compZ + 3, cBrassBright(x, y, compZ + 3), 2);
        } else if (isNorthNeedle) {
          setSafe(g, x, y, compZ + 3, cNeedle(x, y, compZ + 3), 2);
        } else if (isSouthNeedle || isEastWest) {
          setSafe(g, x, y, compZ + 3, cBrass(x, y, compZ + 3), 2);
        }
      }
    }
  }
  // Top brass compass winding crown / bail loop
  for (let ox = -2; ox <= 2; ox += 1) {
    for (let y = 31; y <= 34; y += 1) {
      if (y === 34 && Math.abs(ox) === 2) continue;
      setSafe(g, cx + ox, y, compZ + 1, cBrassBright(cx + ox, y, compZ + 1), 2);
      setSafe(g, cx + ox, y, compZ + 2, cBrass(cx + ox, y, compZ + 2), 2);
    }
  }

  // 3. Contoured rounded flap-and-strap leather hip pouch on RIGHT hip (+X)
  const pCx = cx + 31.5;
  const pCy = 12.0;
  const pCz = cz + 2.0;
  for (let x = Math.round(pCx - 4); x <= Math.round(pCx + 5); x += 1) {
    for (let y = 3; y <= 23; y += 1) {
      for (let z = Math.round(pCz - 9); z <= Math.round(pCz + 9); z += 1) {
        const nx = (x - pCx) / 4.6;
        const ny = (y - pCy) / 9.2;
        const nz = (z - pCz) / 8.8;
        // Softly rounded leather saddlebag profile (superellipsoid, not a sharp box)
        const d = Math.pow(Math.abs(nx), 2.6) + Math.pow(Math.abs(ny), 2.6) + Math.pow(Math.abs(nz), 2.6);
        if (d > 1.0) continue;

        const isFlap = y >= 13 && nx >= -0.2;
        const isFlapSeam = y === 13 && nx >= 0.45 && Math.abs(nz) <= 0.88;
        const isVerticalStrap = Math.abs(z - pCz) <= 1 && y >= 5 && y <= 21 && nx >= 0.55;
        const isClasp = Math.abs(z - pCz) <= 1 && y >= 10 && y <= 13 && nx >= 0.65;
        const isCornerRivet = nx >= 0.55 && (y === 19 || y === 6) && Math.abs(Math.abs(z - pCz) - 6) <= 1;

        if (isClasp || isCornerRivet) {
          setSafe(g, x, y, z, cBrassBright(x, y, z), 2);
        } else if (isVerticalStrap || isFlapSeam) {
          setSafe(g, x, y, z, cHideDark(x, y, z), 1);
        } else if (isFlap) {
          setSafe(g, x, y, z, cHideTrim(x, y, z), 1);
        } else {
          setSafe(g, x, y, z, cHide(x, y, z), 1);
        }
      }
    }
  }
  // Two thick leather suspension straps anchoring pouch cleanly to right belt waist
  for (const sz of [pCz - 5, pCz + 5]) {
    for (let y = 18; y <= yHi - 1; y += 1) {
      for (let ox = -2; ox <= 1; ox += 1) {
        setSafe(g, cx + 28 + ox, y, sz, cHideDark(cx + 28 + ox, y, sz), 1);
        setSafe(g, cx + 28 + ox, y, sz + 1, cHideDark(cx + 28 + ox, y, sz + 1), 1);
      }
    }
  }

  // 4. Cylindrical leather chart-scroll tube with beveled brass end-caps on LEFT hip (-X)
  const tCx = cx - 31.0;
  const tCy = 10.5;
  for (let z = cz - 11; z <= cz + 11; z += 1) {
    const isEndCap = z <= cz - 8 || z >= cz + 8;
    const isBand = Math.abs(z - (cz - 4)) <= 1 || Math.abs(z - (cz + 4)) <= 1;
    const rad = isEndCap ? 4.0 : isBand ? 3.9 : 3.5;
    for (let x = Math.round(tCx - 5); x <= Math.round(tCx + 5); x += 1) {
      for (let y = Math.round(tCy - 5); y <= Math.round(tCy + 5); y += 1) {
        const r = Math.hypot(x - tCx, y - tCy);
        if (r > rad) continue;
        // Bevel very outer lip of end caps
        if ((z === cz - 11 || z === cz + 11) && r > 3.1) continue;
        if (isEndCap) {
          setSafe(g, x, y, z, r > 2.8 ? cBrassBright(x, y, z) : cBrass(x, y, z), 2);
        } else if (isBand) {
          setSafe(g, x, y, z, cHideDark(x, y, z), 1);
        } else {
          setSafe(g, x, y, z, cHide(x, y, z), 1);
        }
      }
    }
  }
  // Suspenders linking left chart tube cleanly up to the leather belt
  for (const sz of [cz - 4, cz + 4]) {
    for (let y = 13; y <= yHi - 2; y += 1) {
      for (let ox = -1; ox <= 2; ox += 1) {
        setSafe(g, cx - 29 + ox, y, sz, cHideDark(cx - 29 + ox, y, sz), 1);
      }
    }
  }

  const handle = buildCraftAssetHandle(CUS_ID, g, {
    lodLevel: lod, id: CUS_ID, entryId: CUS_ID, slot: 'waist_ornament', hostSlot: 'waist_ornament',
    mountSlots: ['belt'], layer: 3, shellOffsetMeters: GAP, clearanceM: GAP, optTier: 'G-OPT13',
    materialId: 'leather', clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS },
  });
  return { ...handle, grid: g, materialKeys: MATS, dyePalette: pal, clothParts: CLOTH, garmentMeta: { ...ASSET_ENTRY, voxelSizeMeters: VS }, meta: { ...ASSET_ENTRY, voxelSizeMeters: VS } };
}

export const buildVisual = build;
export default { ASSET_ENTRY, GARMENT_DESCRIPTOR, build, buildVisual };
