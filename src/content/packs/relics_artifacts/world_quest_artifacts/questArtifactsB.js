/**
 * @file src/content/packs/relics_artifacts/world_quest_artifacts/questArtifactsB.js
 * Remaining 3 iconic world-bible quest relics (`VS = 0.01m`) for
 * `pack_world_quest_artifacts`:
 *   4. qart_copperanvil_runic_heart_ingot
 *   5. qart_emeraldbough_heartseed_chalice
 *   6. qart_underdark_drow_matron_seal
 *
 * Zero Three.js imports, canonical semantic material keys only, zero matte
 * fallback, zero static fluids, strictly 6-connected and grounded at y === 0
 * with rawPruned === 0 across both LOD0 and LOD1.
 */

import { strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  QUEST_ARTIFACT_VOXEL_SIZE,
  clearSafe,
  drawBeam,
  drawConnectedRing3D,
  drawDisc,
  drawFacetedGem,
  drawSphere,
  finishQuestRelic,
  hash3,
  lerp,
  makeQuestPalettes,
  makeQuestRelicGrid,
  setSafe,
} from './questArtifactsA.js';

/**
 * 4. `qart_copperanvil_runic_heart_ingot` (~0.68m W x 0.44m D x 0.56m H, VS = 0.01m)
 * Mythic beveled dwarven mithril-and-gold forged rune-ingot with glowing
 * orange-hot carved runes resting inside a riveted bronze display cradle.
 */
export function buildCopperanvilRunicHeartIngot(ctx = {}) {
  const id = 'qart_copperanvil_runic_heart_ingot';
  const g = makeQuestRelicGrid(76, 62, 54, QUEST_ARTIFACT_VOXEL_SIZE, [
    'stone', 'ashlar', 'brass', 'iron', 'forged_metal', 'metal', 'glaze', 'emissive_rune',
  ]);
  const P = makeQuestPalettes();
  const cx = 38;
  const cz = 27;

  // Heavy stepped dwarven geometric basalt plinth (y = 0..8, 66 x 40 vox)
  for (let y = 0; y <= 8; y += 1) {
    const hw = y <= 1 ? 33 : y <= 3 ? 31 : y <= 6 ? 29 : 30;
    const hd = y <= 1 ? 20 : y <= 3 ? 18 : y <= 6 ? 16 : 17;
    const cut = y <= 1 ? 6 : 5;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - cut) continue;
        // Dwarven stepped key-fret groove along front/rear faces
        const isFret = y >= 4 && y <= 5 && Math.abs(dz) === hd && Math.abs(dx) <= 22 && (Math.abs(dx) % 6 < 2);
        if (isFret) continue;
        let col = y >= 7 ? P.basaltXZ : (Math.abs(dx) >= hw - 2 ? P.basaltZY : P.basaltXY);
        let mat = y === 7 || y <= 1 ? 'stone' : 'ashlar';
        if (y === 3 && (Math.abs(dx) === hw || Math.abs(dz) === hd)) {
          col = P.bronzeDeep;
          mat = 'brass';
        } else if (y === 7 && (Math.abs(dx) >= hw - 1 || Math.abs(dz) >= hd - 1)) {
          col = P.iron;
          mat = 'iron';
        }
        setSafe(g, cx + dx, y, cz + dz, col, mat);
      }
    }
  }

  // Heavy corner iron anchor bolts seated on plinth lower ledge
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 26 - 1, 1, cz + sz * 12 - 1, cx + sx * 26 + 1, 4, cz + sz * 12 + 1, P.ironDark, 'iron');
      setSafe(g, cx + sx * 26, 4, cz + sz * 12, P.brassBright, 'brass');
    }
  }

  // Riveted bronze lower tie-beam bridging both cradle jaws + front/rear hammer-diamond crest
  g.box(cx - 21, 8, cz - 7, cx + 21, 15, cz + 7, P.bronzeDeep, 'brass');
  g.box(cx - 19, 10, cz - 8, cx + 19, 13, cz + 8, P.rubbedBronze, 'brass');
  // Iron reinforcement strapping & rivets along tie-beam
  for (const sz of [-1, 1]) {
    for (let rx = -15; rx <= 15; rx += 6) {
      drawSphere(g, cx + rx, 11.5, cz + sz * 8.4, 0.9, 0.9, 0.7, P.steel, 'metal');
    }
    // Central dwarven anvil-diamond foundry crest
    for (let dy = -4; dy <= 4; dy += 1) {
      for (let dx = -5; dx <= 5; dx += 1) {
        if (Math.abs(dx) * 0.9 + Math.abs(dy) <= 4.6) {
          const isBorder = Math.abs(dx) * 0.9 + Math.abs(dy) > 3.2;
          setSafe(
            g,
            cx + dx,
            12 + dy,
            cz + sz * 9,
            isBorder ? P.brassBright : P.ironDark,
            isBorder ? 'brass' : 'iron'
          );
        }
      }
    }
    // Glowing forge-heart pip inside crest center
    setSafe(g, cx, 12, cz + sz * 9, P.forgeRuneHot, 'emissive_rune');
    setSafe(g, cx, 13, cz + sz * 9, P.forgeRuneHot, 'emissive_rune');
  }

  // Twin monumental riveted bronze A-frame cradle jaws gripping ingot at x = ±16
  for (const sx of [-1, 1]) {
    const jx = cx + sx * 16;
    for (let y = 8; y <= 33; y += 1) {
      const t = (y - 8) / 25;
      const halfZ = lerp(14.5, 9.5, t);
      const jawHalfX = y <= 14 ? 4 : 3;
      // U-shaped pocket notch starting at y >= 22 to cradle the tilted ingot symmetrically
      const cradleFloorY = 23.5;
      for (let dz = -Math.ceil(halfZ); dz <= Math.ceil(halfZ); dz += 1) {
        if (y >= cradleFloorY && Math.abs(dz) < lerp(8.5, 6.2, t)) continue;
        for (let dx = -jawHalfX; dx <= jawHalfX; dx += 1) {
          const isOuterPlate = Math.abs(dx) === jawHalfX || Math.abs(dz) >= halfZ - 1.5;
          let col = isOuterPlate ? P.rubbedBronze : P.bronzeDeep;
          let mat = 'brass';
          if (Math.abs(dz) >= halfZ - 1.4 && (y % 7 <= 1)) {
            col = P.iron;
            mat = 'iron';
          }
          setSafe(g, jx + dx, y, cz + dz, col, mat);
        }
      }
      // Corner rivets climbing outer A-frame flanges
      if (y === 12 || y === 18 || y === 24 || y === 30) {
        for (const sz of [-1, 1]) {
          drawSphere(g, jx + sx * jawHalfX, y, cz + sz * Math.round(halfZ - 0.5), 0.95, 0.95, 0.95, P.steel, 'metal');
        }
      }
    }
    // Flanking miniature forged anvil-horn side lugs on outer jaws
    drawBeam(g, [jx + sx * 3, 18, cz], [jx + sx * 10, 21, cz], 2.6, 1.3, P.iron, 'iron');
    drawSphere(g, jx + sx * 3.5, 18, cz, 2.8, 3.0, 3.2, P.brassBright, 'brass');
    // Dark refractory ceramic saddle cushion pads inside jaws gripping the hot ingot safely
    for (let dz = -8; dz <= 8; dz += 1) {
      g.box(jx - 3, 21, cz + dz, jx + 3, 24, cz + dz, P.refractoryGlaze, 'glaze');
    }
  }

  // Mythic beveled dwarven mithril-and-gold rune-ingot leveled symmetrically across jaws, pitched ~26 deg forward (+Z)
  const pitchX = 0.45; // ~26 deg forward tilt toward +Z viewer so top crown & runes blaze clearly
  const cosX = Math.cos(pitchX);
  const sinX = Math.sin(pitchX);
  const pivX = cx;
  const pivY = 31.0;
  const pivZ = cz + 0.5;

  const toWorld = (lx, ly, lz) => [
    pivX + lx,
    pivY + ly * cosX - lz * sinX,
    pivZ + ly * sinX + lz * cosX,
  ];

  // Helper evaluating crisp dwarven geometric rune glyphs across the top & front ingot faces
  const isTopRuneGlyph = (lx, lz) => {
    const slots = [-12, -4, 4, 12];
    for (let si = 0; si < slots.length; si += 1) {
      const u = lx - slots[si];
      if (Math.abs(u) > 3.5 || Math.abs(lz) > 4.8) continue;
      if (si === 0) {
        if (Math.abs(u) < 1.05 || (lz > 1.0 && lz < 3.6) || (Math.abs(u) > 1.6 && Math.abs(u) < 3.0 && lz > -3.2 && lz < 0.7)) return true;
      } else if (si === 1) {
        const d = Math.abs(u) * 1.12 + Math.abs(lz) * 0.78;
        if ((d > 1.6 && d < 3.6) || Math.abs(u) < 0.85) return true;
      } else if (si === 2) {
        if (Math.abs(Math.abs(u) - Math.abs(lz + 0.8) * 0.65) < 1.05 || (Math.abs(lz - 2.4) < 1.0 && Math.abs(u) < 2.6)) return true;
      } else {
        if ((Math.abs(Math.abs(u) - 1.9) < 1.0 && Math.abs(lz) < 4.0) || Math.abs(lz + u * 0.7) < 0.95) return true;
      }
    }
    return false;
  };

  const isSideRuneGlyph = (lx, ly) => {
    if (Math.abs(ly) > 3.2 || Math.abs(lx) > 16.5) return false;
    const mod = ((Math.round(lx + 40)) % 8);
    if (mod === 1 || mod === 5) return true;
    if (Math.abs(ly) < 0.95 && mod >= 1 && mod <= 5) return true;
    if (mod === 3 && Math.abs(ly) > 1.0) return true;
    return false;
  };

  // Sculpt solid beveled trapezoidal master-ingot (length 48 vox = 0.48m, height 15 vox, width 22 vox)
  for (let lx = -24; lx <= 24; lx += 0.5) {
    const absX = Math.abs(lx);
    const isEndGoldCap = absX >= 19.2;
    const isGoldStrap = Math.abs(absX - 8.2) <= 1.25;
    for (let ly = -7.5; ly <= 7.5; ly += 0.5) {
      const ty = (ly + 7.5) / 15.0; // 0 = bottom, 1 = crown top
      const taperZ = lerp(11.5, 7.6, ty);
      const maxXAtY = lerp(24.0, 20.5, ty);
      if (absX > maxXAtY) continue;
      // Top bevel crown facet
      const isCrownFace = ly >= 6.4;
      const isBevelEdge = Math.abs(absX - maxXAtY) <= 1.1 && ty > 0.72;

      for (let lz = -taperZ; lz <= taperZ; lz += 0.5) {
        const isSideFace = Math.abs(lz) >= taperZ - 1.1;
        const isRecessRuneTop = ly >= 5.8 && !isEndGoldCap && !isGoldStrap && Math.abs(lz) <= 5.2 && isTopRuneGlyph(lx, lz);
        const isRecessRuneSide = Math.abs(lz) >= taperZ - 1.3 && !isEndGoldCap && !isGoldStrap && isSideRuneGlyph(lx, ly);

        // Keep inner glowing rune grooves flush-bright and legible on both LOD0 and LOD1
        if ((isCrownFace && isRecessRuneTop) || (isSideFace && isRecessRuneSide)) {
          const [wx, wy, wz] = toWorld(lx, ly, lz);
          setSafe(g, wx, wy, wz, P.forgeRuneHot, 'emissive_rune');
          continue;
        }

        const [wx, wy, wz] = toWorld(lx, ly, lz);
        let col = P.mithril;
        let mat = 'forged_metal';

        if (isEndGoldCap || isGoldStrap || isBevelEdge) {
          col = ly > 5.0 || isBevelEdge ? P.brassBright : (absX > 22.0 ? P.brassDeep : P.brassGilded);
          mat = 'brass';
        } else if (isRecessRuneTop || isRecessRuneSide) {
          col = P.forgeRuneHot;
          mat = 'emissive_rune';
        } else if (ly < -5.8) {
          col = P.steel;
          mat = 'metal';
        } else if (Math.abs(lz) < taperZ - 1.8 && ly > 4.0) {
          // Subtle glowing thermal core seam visible underneath outer mithril shell edge
          col = P.mithril;
          mat = 'forged_metal';
        }
        setSafe(g, wx, wy, wz, col, mat);
      }
    }
  }

  // Ornate gold ridge spine & corner rivets on ingot end caps + glowing central heart-ember slot
  for (const sx of [-1, 1]) {
    const [ex, ey, ez] = toWorld(sx * 21.8, 0.5, 0);
    drawSphere(g, ex, ey, ez, 2.2, 3.0, 4.2, P.brassBright, 'brass');
    drawFacetedGem(g, ex + sx * 1.1, ey, ez, 1.4, 1.9, 2.1, 0xd93808, 0xffe066, 'emissive_rune');
  }

  // Solid underside seating bolster inside bronze jaws so tilted ingot touches both saddles cleanly
  for (const sx of [-1, 1]) {
    const jx = cx + sx * 16;
    const [ix, iy, iz] = toWorld(sx * 16, -6.5, 0);
    drawBeam(g, [jx, 21, cz], [ix, iy, iz], 3.0, 2.6, P.refractoryGlaze, 'glaze');
    // Upper bronze claw-clamp lips wrapping over the front & back lower bevel of ingot
    for (const sz of [-1, 1]) {
      const [clx, cly, clz] = toWorld(sx * 16, -1.5, sz * 10.6);
      drawBeam(g, [jx, 23, cz + sz * 9.5], [clx, cly, clz], 1.7, 1.3, P.brassGilded, 'brass');
      setSafe(g, clx, cly + 1, clz, P.brassBright, 'brass');
    }
  }

  return finishQuestRelic(id, g, ctx);
}

/**
 * 5. `qart_emeraldbough_heartseed_chalice` (~0.56m W x 0.56m D x 0.72m H, VS = 0.01m)
 * Carved living-oak and silver-filigree woodland chalice cradling a radiant
 * golden-emerald world-tree heartseed framed by curled leaf tendrils (strictly dry bowl!).
 */
export function buildEmeraldboughHeartseedChalice(ctx = {}) {
  const id = 'qart_emeraldbough_heartseed_chalice';
  const g = makeQuestRelicGrid(62, 78, 62, QUEST_ARTIFACT_VOXEL_SIZE, [
    'stone', 'timber', 'endgrain', 'forged_metal', 'brass', 'foliage', 'glass', 'emissive_rune',
  ]);
  const P = makeQuestPalettes();
  const cx = 31;
  const cz = 31;

  // Compact organic forest slate plinth base (y = 0..7, r = 21) with creeping moss patches
  for (let y = 0; y <= 7; y += 1) {
    const baseR = y <= 1 ? 21.5 : y <= 4 ? 19.5 : y <= 6 ? 18.0 : 16.5;
    for (let dz = -23; dz <= 23; dz += 1) {
      for (let dx = -23; dx <= 23; dx += 1) {
        const ang = Math.atan2(dz, dx);
        const ripple = Math.sin(ang * 5) * 1.1 + Math.cos(ang * 3 + 0.7) * 0.8;
        const d = Math.hypot(dx, dz);
        if (d <= baseR + ripple) {
          const isMossCap = y >= 6 && d > 11.5 && hash3(cx + dx, y, cz + dz, 37) > 0.36;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            isMossCap ? (y === 7 ? P.mossBright : P.mossMid) : (y >= 6 ? P.forestSlateXZ : P.forestSlateXY),
            isMossCap ? 'foliage' : 'stone'
          );
        }
      }
    }
  }

  // Sculpted living-oak buttress roots gripping the slate plinth and spiraling up into the goblet stem
  for (let ri = 0; ri < 6; ri += 1) {
    const a0 = (ri / 6) * Math.PI * 2 + 0.2;
    const pts = [];
    for (let s = 0; s <= 18; s += 1) {
      const t = s / 18;
      const twist = a0 + t * 0.78;
      const rad = lerp(17.5, 4.2, Math.pow(t, 0.72));
      const py = lerp(5.0, 29.0, t);
      pts.push([
        cx + Math.cos(twist) * rad,
        py,
        cz + Math.sin(twist) * rad,
      ]);
    }
    strand(g, pts, P.oakBark, 1.85, 'timber');
    // Grounded root claw tips resting deeply into slate plinth
    drawBeam(g, pts[0], [cx + Math.cos(a0) * 19.5, 2.5, cz + Math.sin(a0) * 19.5], 2.0, 1.25, P.oakBark, 'timber');
    // Pale exposed endgrain growth-ring detail on cut root face
    if (ri % 2 === 0) {
      drawSphere(g, cx + Math.cos(a0) * 19.8, 3.0, cz + Math.sin(a0) * 19.8, 1.15, 1.15, 1.15, P.oakEndgrain, 'endgrain');
    }
  }

  // Solid twisted living-oak pedestal trunk core (y = 6..32) with sturdy neck & silver collar rings
  for (let y = 6; y <= 32; y += 1) {
    const t = (y - 6) / 26;
    const r = lerp(8.8, 5.4, Math.sin(Math.min(1, t * 1.15) * Math.PI * 0.5)) +
      (y >= 19 && y <= 23 ? 2.6 * Math.sin(((y - 19) / 4) * Math.PI) : 0) +
      (y >= 29 ? (y - 29) * 1.3 : 0);
    drawDisc(g, cx, y, cz, r, P.oakWarm, 'timber');
    if (y === 8 || y === 17 || y === 25 || y === 31) {
      drawConnectedRing3D(g, cx, y, cz, r + 0.6, [1, 0, 0], [0, 0, 1], P.silver, 'forged_metal', 0.85, { segs: 28 });
    }
  }

  // Broad flared living-oak goblet bowl (y = 32..50), hollowed strictly dry inside!
  const bowlOuterR = (y) => {
    const t = (y - 32) / 18;
    return 7.5 + 11.2 * Math.sin(t * Math.PI * 0.52) + (y >= 48 ? 1.0 : 0);
  };
  for (let y = 32; y <= 50; y += 1) {
    const rOut = bowlOuterR(y);
    const rIn = y <= 35 ? -1 : rOut - 2.6;
    for (let dz = -21; dz <= 21; dz += 1) {
      for (let dx = -21; dx <= 21; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        // Subtle 6-lobe organic petal scalloping around upper lip (y >= 46)
        const scallop = y >= 46 ? Math.cos(ang * 6) * 0.9 : 0;
        if (d <= rOut + scallop && (rIn < 0 || d >= rIn)) {
          const isCutLip = y === 50 && d > rIn + 0.5 && d < rOut - 0.5;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            isCutLip ? P.oakEndgrain : (y >= 46 ? P.oakWarm : P.oakBark),
            isCutLip ? 'endgrain' : 'timber'
          );
        }
      }
    }
  }
  // Ensure inner cavity above calyx floor is cleanly hollowed and strictly dry
  for (let y = 37; y <= 49; y += 1) {
    const rClear = bowlOuterR(y) - 3.2;
    for (let dz = -18; dz <= 18; dz += 1) {
      for (let dx = -18; dx <= 18; dx += 1) {
        if (Math.hypot(dx, dz) < rClear) {
          clearSafe(g, cx + dx, y, cz + dz);
        }
      }
    }
  }

  // Silver-filigree beaded rim ring + 6 sweeping spiraling exterior leaf-arch ribs
  drawConnectedRing3D(g, cx, 50.0, cz, 19.3, [1, 0, 0], [0, 0, 1], P.silverBright, 'forged_metal', 1.0, { segs: 48 });
  for (let ri = 0; ri < 6; ri += 1) {
    const a0 = (ri / 6) * Math.PI * 2;
    const ribPts = [];
    for (let s = 0; s <= 18; s += 1) {
      const t = s / 18;
      const y = lerp(31.5, 50.0, t);
      const r = bowlOuterR(y) + 0.85;
      const a = a0 + Math.sin(t * Math.PI) * 0.32;
      ribPts.push([cx + Math.cos(a) * r, y, cz + Math.sin(a) * r]);
    }
    strand(g, ribPts, P.silver, 0.9, 'forged_metal');
    // Silver finial bead where each rib crowns the lip
    drawSphere(g, cx + Math.cos(a0) * 19.6, 51.0, cz + Math.sin(a0) * 19.6, 1.35, 1.5, 1.35, P.silverBright, 'forged_metal');
  }

  // Twin graceful elven silver handle-volutes sweeping off -X and +X flanks
  for (const sx of [-1, 1]) {
    const volPts = [
      [cx + sx * 10.5, 34, cz],
      [cx + sx * 21.5, 39, cz],
      [cx + sx * 25.0, 48, cz],
      [cx + sx * 22.0, 56, cz],
      [cx + sx * 18.2, 52, cz],
    ];
    strand(g, volPts, P.silverBright, 1.05, 'forged_metal');
    drawBeam(g, [cx + sx * 18.5, 49, cz], [cx + sx * 22.0, 56, cz], 0.85, 0.85, P.silver, 'forged_metal');
  }

  // Delicate gilded-gold calyx cradle grounded solidly on dry chalice interior floor (y = 35..54)
  drawDisc(g, cx, 36, cz, 8.2, P.brassDeep, 'brass');
  drawBeam(g, [cx, 35, cz], [cx, 48, cz], 3.2, 2.2, P.brassGilded, 'brass');
  for (let pi = 0; pi < 6; pi += 1) {
    const a = (pi / 6) * Math.PI * 2 + 0.26;
    const petalPts = [
      [cx + Math.cos(a) * 2.5, 42, cz + Math.sin(a) * 2.5],
      [cx + Math.cos(a) * 6.8, 48, cz + Math.sin(a) * 6.8],
      [cx + Math.cos(a) * 8.4, 55, cz + Math.sin(a) * 8.4],
      [cx + Math.cos(a) * 6.4, 60, cz + Math.sin(a) * 6.4],
    ];
    strand(g, petalPts, P.brassBright, 0.88, 'brass');
  }

  // Radiant Golden-Emerald World-Tree Heartseed nestled cleanly in the calyx (teardrop/acorn silhouette)
  const seedCy = 57.5;
  for (let dy = -9; dy <= 11; dy += 1) {
    const k = (dy + 9) / 20; // 0 = base, 1 = pointed sprout tip
    const r = k < 0.45
      ? lerp(2.8, 6.2, Math.sin((k / 0.45) * Math.PI * 0.5))
      : 6.2 * Math.pow(1 - (k - 0.45) / 0.55, 0.78);
    if (r < 0.6) continue;
    for (let dz = -7; dz <= 7; dz += 1) {
      for (let dx = -7; dx <= 7; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.12) {
          // Spiral golden-emerald heartseed veins inside translucent crystal dew-shell
          const a = Math.atan2(dz, dx);
          const isShell = d > r - 1.15 && k > 0.12 && k < 0.92;
          if (isShell && Math.sin(a * 3 + dy * 0.45) > 0.15) {
            setSafe(g, cx + dx, seedCy + dy, cz + dz, P.emeraldGlass, 'glass');
          } else {
            const col = k > 0.68 || Math.sin(a * 3 + dy * 0.5) < -0.35 ? 0xfff078 : P.heartseedGlow;
            setSafe(g, cx + dx, seedCy + dy, cz + dz, col, 'emissive_rune');
          }
        }
      }
    }
  }
  // Tiny delicate emerald sprout bud crowning the heartseed apex
  drawBeam(g, [cx, 67, cz], [cx + 2, 72, cz + 1], 0.95, 0.72, P.mossBright, 'foliage');
  drawBeam(g, [cx, 68, cz], [cx - 2.5, 71, cz - 1], 0.85, 0.7, P.mossMid, 'foliage');

  // 5 Curled Living Leaf Tendrils arching gracefully up from the oak chalice rim to frame the Heartseed
  // (Kept cleanly spaced so the front view clearly showcases the glowing heartseed!)
  const tendrilAngles = [-2.55, -1.65, -0.82, 0.88, 2.15];
  for (let ti = 0; ti < tendrilAngles.length; ti += 1) {
    const a = tendrilAngles[ti];
    const hMax = 64 + (ti % 2) * 5;
    const pts = [];
    for (let s = 0; s <= 18; s += 1) {
      const t = s / 18;
      const rad = lerp(18.8, 10.5, t) + Math.sin(t * Math.PI) * 3.8;
      const py = lerp(49.0, hMax, Math.pow(t, 0.82)) - Math.pow(Math.max(0, t - 0.78) / 0.22, 2) * 4.5;
      const ta = a + Math.sin(t * Math.PI) * 0.22;
      pts.push([cx + Math.cos(ta) * rad, py, cz + Math.sin(ta) * rad]);
    }
    strand(g, pts, (x, y, z) => (y > 60 ? P.mossBright : P.mossMid), 1.1, 'foliage');
    // Tapered sculptural botanical leaf blades flanking mid-tendril for crisp LOD0 & LOD1 silhouette
    for (let s = 4; s <= 15; s += 3) {
      const [lx, ly, lz] = pts[s];
      const outX = Math.cos(a);
      const outZ = Math.sin(a);
      const tanX = -outZ;
      const tanZ = outX;
      const side = (s % 2 === 0 ? 1 : -1) * 1.2;
      drawBeam(
        g,
        [lx, ly, lz],
        [lx + outX * 3.8 + tanX * side, ly + 2.2, lz + outZ * 3.8 + tanZ * side],
        1.75,
        0.72,
        P.mossBright,
        'foliage'
      );
      drawSphere(g, lx + outX * 1.1, ly - 0.3, lz + outZ * 1.1, 1.85, 1.15, 1.85, P.mossDark, 'foliage');
    }
    // Delicate silver dew-bud tip at end of curled tendril
    const tip = pts[pts.length - 1];
    drawSphere(g, tip[0], tip[1], tip[2], 1.0, 1.0, 1.0, P.silverBright, 'forged_metal');
  }

  return finishQuestRelic(id, g, ctx);
}

/**
 * 6. `qart_underdark_drow_matron_seal` (~0.52m W x 0.50m D x 0.74m H, VS = 0.01m)
 * Faceted dark-obsidian and wrought-silver Underdark spider-crest noble signet
 * monolith housing a gleaming violet venom-amethyst gem on an angled display stand.
 */
export function buildUnderdarkDrowMatronSeal(ctx = {}) {
  const id = 'qart_underdark_drow_matron_seal';
  const g = makeQuestRelicGrid(60, 78, 58, QUEST_ARTIFACT_VOXEL_SIZE, [
    'stone', 'glaze', 'forged_metal', 'metal', 'silk', 'glass', 'emissive_rune',
  ]);
  const P = makeQuestPalettes();
  const cx = 30;
  const cz = 29;

  // Sharp faceted hexagonal Underdark dark-basalt plinth (y = 0..8, r = 21)
  for (let y = 0; y <= 8; y += 1) {
    const r = y <= 1 ? 21.5 : y <= 3 ? 19.5 : y <= 6 ? 18.0 : 19.0;
    for (let dz = -22; dz <= 22; dz += 1) {
      for (let dx = -22; dx <= 22; dx += 1) {
        // Pointed-diamond hex rotated 90 deg for dramatic gothic prow facing +Z
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const d = Math.max(ax * 0.5 + az * 0.8660254, ax);
        if (d <= r + 0.1) {
          const isRim = d > r - 1.5;
          let col = y >= 7 ? P.obsidianFacet : P.basaltXY;
          let mat = 'stone';
          if (y === 3 && isRim) {
            col = P.silverDark;
            mat = 'metal';
          } else if (y === 7 && isRim) {
            col = P.silver;
            mat = 'forged_metal';
          } else if (y === 8 && dz > -4 && d < r - 2.6) {
            // Rich plum-indigo velvet apron inlaid on front terrace
            col = dz > 6 ? 0x5c2b75 : P.plumVelvet;
            mat = 'silk';
          }
          setSafe(g, cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  }
  // Tiny front terrace silver spike-stops cupping lower monolith foot on +Z
  for (const sx of [-1, 1]) {
    drawBeam(g, [cx + sx * 9, 8, cz + 11], [cx + sx * 7, 15, cz + 8], 1.5, 0.95, P.silverBright, 'forged_metal');
    drawSphere(g, cx + sx * 10, 8, cz + 11, 1.8, 1.6, 1.8, P.silverDark, 'metal');
  }

  // Swept twin-buttress easel cradle brackets rising from rear (-Z) to hold monolith at ~16 deg tilt
  for (const sx of [-1, 1]) {
    drawBeam(g, [cx + sx * 9, 7, cz - 14], [cx + sx * 8, 36, cz - 5], 2.2, 1.6, P.silverDark, 'metal');
    drawBeam(g, [cx + sx * 12, 7, cz - 8], [cx + sx * 9, 24, cz - 2], 1.6, 1.2, P.obsidianFacet, 'stone');
    drawSphere(g, cx + sx * 9, 7, cz - 14, 2.5, 2.0, 2.5, P.silverDark, 'metal');
  }
  // Crossbar linking easel spine brackets behind monolith
  drawBeam(g, [cx - 9, 28, cz - 3], [cx + 9, 28, cz - 3], 1.4, 1.4, P.silver, 'forged_metal');

  // Monolith local-to-world frame tilted backward 16 deg around X
  const tiltX = -0.28; // top tilts back toward -Z so front face catches zenith light!
  const cosX = Math.cos(tiltX);
  const sinX = Math.sin(tiltX);
  const pivX = cx;
  const pivY = 12.0;
  const pivZ = cz + 5.5;

  const toWorld = (lx, ly, lz) => [
    pivX + lx,
    pivY + ly * cosX - lz * sinX,
    pivZ + ly * sinX + lz * cosX,
  ];

  // Dramatic sharp elongated coffin/kite-cut faceted obsidian monolith (height 56 vox, width 30 vox)
  const monolithHalfW = (ly) => {
    if (ly < 0) return 0;
    if (ly < 10) return lerp(7.5, 11.5, ly / 10);
    if (ly < 36) return lerp(11.5, 15.8, (ly - 10) / 26); // broad gothic shoulders
    if (ly < 54) return lerp(15.8, 3.0, (ly - 36) / 18);  // sharp faceted needle crown
    return lerp(3.0, 0.8, (ly - 54) / 3);
  };

  for (let ly = 0; ly <= 56; ly += 0.65) {
    const hw = monolithHalfW(ly);
    for (let lx = -hw; lx <= hw; lx += 0.65) {
      const edgeDist = hw - Math.abs(lx);
      const isOuterFrame = edgeDist <= 1.85 || ly <= 2.0 || ly >= 53.5;
      // Faceted diamond-ridge thickness peaking cleanly along vertical spine
      const ridge = 1.0 - (Math.abs(lx) / Math.max(1, hw)) * 0.52;
      const halfZ = (isOuterFrame ? 3.2 : 4.3 * ridge) * (ly > 44 ? lerp(1.0, 0.65, (ly - 44) / 12) : 1.0);

      for (let lz = -halfZ; lz <= halfZ; lz += 0.65) {
        const isFront = lz >= halfZ - 0.9;
        const isBack = lz <= -halfZ + 0.9;
        const [wx, wy, wz] = toWorld(lx, ly, lz);

        let col = P.obsidianFacet;
        let mat = 'stone';
        if (isOuterFrame) {
          col = Math.abs(lx) > hw - 1.0 || ly > 52 ? P.silverBright : P.silver;
          mat = 'forged_metal';
        } else if (isFront || isBack) {
          // Polished midnight indigo-obsidian mirror facets
          col = P.obsidianGlaze;
          mat = 'glaze';
          // Etched silver house-rune vertical flank channels along lower monolith stem
          if (ly >= 8 && ly <= 24 && Math.abs(Math.abs(lx) - 6.0) < 0.7 && Math.abs(lz) > halfZ - 1.0) {
            col = (Math.floor(ly / 3) % 2 === 0) ? P.venomAmethyst : P.silver;
            mat = (Math.floor(ly / 3) % 2 === 0) ? 'emissive_rune' : 'forged_metal';
          }
          // Subtle recessed silver web rays radiating behind front spider crest
          const radDist = Math.hypot(lx, ly - 32);
          const ang = Math.atan2(ly - 32, lx);
          if (isFront && radDist > 6.5 && radDist < 13.5 && Math.abs(Math.sin(ang * 4)) < 0.08) {
            col = P.silverDark;
            mat = 'metal';
          }
        }
        setSafe(g, wx, wy, wz, col, mat);
      }
    }
  }

  // Seat monolith lower base solidly onto the plinth stone terrace (y = 8..13)
  for (let lx = -8; lx <= 8; lx += 1) {
    const [bx, by, bz] = toWorld(lx, 0, 0);
    for (let y = 7; y <= Math.round(by + 1); y += 1) {
      setSafe(g, bx, y, bz, y <= 9 ? P.silverDark : P.obsidianFacet, y <= 9 ? 'metal' : 'stone');
      setSafe(g, bx, y, bz - 1, P.obsidianFacet, 'stone');
      setSafe(g, bx, y, bz + 1, P.obsidianFacet, 'stone');
    }
  }

  // Sharp wrought-silver gothic crown horns arching above monolith apex & shoulder barbs
  for (const sx of [-1, 1]) {
    // Upper crown horns rising to y ~ 72
    const hPts = [
      toWorld(sx * 10.5, 43, 0),
      toWorld(sx * 13.0, 52, 0.5),
      toWorld(sx * 8.0, 62, 1.0),
    ];
    strand(g, hPts, P.silverBright, 0.95, 'forged_metal');
    // Outer shoulder fang barbs
    const sPts = [
      toWorld(sx * 14.8, 34, 0),
      toWorld(sx * 19.6, 39, 0.5),
      toWorld(sx * 17.5, 45, 0.8),
    ];
    strand(g, sPts, P.silver, 0.95, 'forged_metal');
    // Glowing tiny violet shoulder warning-pins
    const [px, py, pz] = toWorld(sx * 15.8, 35.5, 2.2);
    drawSphere(g, px, py, pz, 1.15, 1.15, 1.15, P.venomAmethyst, 'emissive_rune');
  }
  // Sharp apical crown lance finial
  const apex0 = toWorld(0, 53, 0);
  const apex1 = toWorld(0, 62.5, 0.5);
  drawBeam(g, apex0, apex1, 1.55, 0.72, P.silverBright, 'forged_metal');
  drawSphere(g, apex1[0], apex1[1] - 3.0, apex1[2], 1.3, 1.8, 1.3, P.venomAmethyst, 'emissive_rune');

  // Hero Front (+Z) 3D Wrought-Silver 8-Legged Spider Crest framing the Violet Venom-Amethyst Gem
  const scY = 31.5;
  const scZ = 4.6;
  const [abX, abY, abZ] = toWorld(0, scY + 3.2, scZ);
  const [hdX, hdY, hdZ] = toWorld(0, scY - 3.4, scZ + 0.3);

  // Silver spider collar bezels anchoring deeply into monolith front face
  drawSphere(g, abX, abY, abZ - 1.1, 5.2, 6.2, 2.4, P.silverDark, 'metal');
  drawSphere(g, hdX, hdY, hdZ - 1.0, 3.2, 3.4, 2.0, P.silver, 'forged_metal');

  // 8 jointed sharp-kneed wrought-silver spider legs tucked inside obsidian face so all 8 legs pop starkly!
  const legSpecs = [
    // [midX, midY, midZ, tipX, tipY, tipZ]
    [7.4, 9.2, 2.2, 10.6, 14.8, 0.4],
    [8.8, 3.8, 2.4, 12.2, 5.2, 0.5],
    [8.6, -1.8, 2.3, 11.6, -4.8, 0.5],
    [6.6, -6.8, 2.0, 9.2, -13.0, 0.4],
  ];
  for (const sx of [-1, 1]) {
    for (const [mx, my, mz, tx, ty, tz] of legSpecs) {
      const p0 = toWorld(sx * 3.0, scY + 0.2, scZ - 0.5);
      const p1 = toWorld(sx * mx, scY + my, scZ + mz);
      const p2 = toWorld(sx * tx, scY + ty, scZ - 1.4 + tz);
      drawBeam(g, p0, p1, 0.95, 0.82, P.silverBright, 'forged_metal');
      drawBeam(g, p1, p2, 0.82, 0.72, P.silver, 'forged_metal');
      // Sharp knee knuckle highlight
      drawSphere(g, p1[0], p1[1], p1[2], 0.95, 0.95, 0.95, P.silverBright, 'forged_metal');
    }
    // Twin curved wrought-silver chelicera fangs gripping below head bezel
    const f0 = toWorld(sx * 2.0, scY - 5.2, scZ + 0.6);
    const f1 = toWorld(sx * 2.8, scY - 8.6, scZ + 1.0);
    drawBeam(g, f0, f1, 0.85, 0.72, P.silverBright, 'forged_metal');
  }

  // Gleaming Violet Venom-Amethyst Gem (emissive core + translucent faceted glass outer crown!)
  drawFacetedGem(g, abX, abY, abZ + 0.8, 3.6, 4.9, 2.6, 0x7214d4, 0xf2c6ff, 'emissive_rune');
  drawFacetedGem(g, abX, abY, abZ + 1.5, 4.2, 5.5, 2.2, 0x8f38dc, 0xd898f2, 'glass');
  // Secondary violet thorax/head gem + crisp eyes
  drawFacetedGem(g, hdX, hdY, hdZ + 0.9, 2.1, 2.3, 1.8, 0x8c2be0, 0xf0c2ff, 'emissive_rune');

  // Rear (-Z) sculpted silver web-rosette & house sigil amethyst pin for rich 360-degree craft
  const [rX, rY, rZ] = toWorld(0, 32, -4.4);
  drawConnectedRing3D(g, rX, rY, rZ, 6.2, [1, 0, 0], [0, cosX, sinX], P.silver, 'forged_metal', 0.82, { segs: 28 });
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const pEnd = toWorld(Math.cos(a) * 6.5, 32 + Math.sin(a) * 6.5, -4.4);
    drawBeam(g, [rX, rY, rZ], pEnd, 0.75, 0.72, P.silverDark, 'metal');
  }
  drawSphere(g, rX, rY, rZ - 0.8, 2.1, 2.4, 1.6, P.venomAmethyst, 'emissive_rune');

  return finishQuestRelic(id, g, ctx);
}

export const QUEST_ARTIFACTS_B_BUILDERS = Object.freeze({
  qart_copperanvil_runic_heart_ingot: buildCopperanvilRunicHeartIngot,
  qart_emeraldbough_heartseed_chalice: buildEmeraldboughHeartseedChalice,
  qart_underdark_drow_matron_seal: buildUnderdarkDrowMatronSeal,
});
