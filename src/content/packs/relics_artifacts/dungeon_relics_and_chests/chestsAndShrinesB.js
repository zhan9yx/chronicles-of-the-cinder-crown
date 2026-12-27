/**
 * @file src/content/packs/relics_artifacts/dungeon_relics_and_chests/chestsAndShrinesB.js
 * Field upgrade shrines & fast-travel waystone builders for
 * `pack_dungeon_relics_and_chests`:
 *   4. rel_shrine_wayfarer_healing_font (dry mosaic bowl + fluidContainers initialMass: 0)
 *   5. rel_shrine_cinder_forge_anvil_altar (dry quench bucket + fluidContainers initialMass: 0)
 *   6. rel_shrine_astral_fasttravel_obelisk (nested 6-connected brass astrolabe arcs)
 *
 * Zero Three.js imports, zero matte_voxel, zero static water, strictly
 * 6-connected and grounded at y === 0 with rawPruned === 0.
 */

import { strand } from '../../../../core/VoxelV3SurfaceCraft.js';
import {
  clamp,
  clearSafe,
  drawBeam,
  drawCap,
  drawConnectedRing3D,
  drawFacetedGem,
  drawHexColumn,
  drawHexLayer,
  finishRelicProp,
  hash2,
  hash3,
  lerp,
  makeRelicGrid,
  makeRelicPalettes,
  mixHex,
  setSafe,
} from './chestsAndShrinesA.js';

/**
 * 4. `rel_shrine_wayfarer_healing_font` (~2.0m x 2.0m x 2.3m)
 * Overgrown carved-limestone roadside blessing basin (dry mosaic-glazed bowl
 * with `fluidContainers` `initialMass: 0`) topped by a sculpted stone lotus
 * pedestal cradling a softly glowing emerald healing dew-orb.
 */
export function buildWayfarerHealingFontShrine(ctx = {}) {
  const id = 'rel_shrine_wayfarer_healing_font';
  const VS = 0.025;
  const g = makeRelicGrid(86, 98, 86, VS, [
    'ashlar', 'stone', 'glaze', 'foliage', 'soil', 'emissive_rune', 'brass', 'iron', 'tile',
  ]);
  const P = makeRelicPalettes();
  const cx = 43;
  const cz = 43;

  // Grounded octagonal/circular mossy roadside flagstone plinth (y = 0..7, dia ~2.0m)
  for (let y = 0; y <= 3; y += 1) {
    const r = y <= 1 ? 39.0 : 37.5;
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        // Subtle chamfered octant edge feel while staying organic
        if (d <= r + 0.15) {
          const isCurb = d > r - 3.5;
          const isMossEdge = d > r - 6.0 && hash2(cx + dx, cz + dz, 31) > 0.68 && y >= 2;
          if (isMossEdge) {
            setSafe(g, cx + dx, y, cz + dz, P.mossMid, 'foliage');
          } else {
            setSafe(g, cx + dx, y, cz + dz, isCurb ? P.graniteXZ : P.mossLimeXZ, isCurb ? 'stone' : 'ashlar');
          }
        }
      }
    }
  }
  // Second raised carved ashlar step ring (y = 4..7, r = 30.5)
  for (let y = 4; y <= 7; y += 1) {
    const r = y <= 5 ? 30.8 : 29.2;
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isRim = d > r - 2.4;
          setSafe(g, cx + dx, y, cz + dz, isRim ? P.limeTrim : P.mossLimeXZ, 'ashlar');
        }
      }
    }
  }
  // Front (+Z) carved pilgrim kneeling / offering tread projecting slightly to edge
  g.box(cx - 11, 0, cz + 29, cx + 11, 3, cz + 38, P.mossLimeXZ, 'ashlar');
  g.box(cx - 10, 4, cz + 28, cx + 10, 5, cz + 34, P.limeTrim, 'ashlar');
  // Small terracotta pilgrim offering cup seated solidly on front step edge
  drawCap(g, cx + 15, 4, cz + 31, 2.3, P.terracotta, 'tile');
  drawCap(g, cx + 15, 5, cz + 31, 2.6, P.terracotta, 'tile');
  drawCap(g, cx + 15, 6, cz + 31, 2.8, P.terracotta, 'tile');
  drawCap(g, cx + 15, 7, cz + 31, 2.1, P.soil, 'soil');

  // Flanking pockets of dark soil & lush mossy turf cushions clinging to plinth crevices
  const mossPatches = [
    [-25, 22, 6.2, 2.8],
    [24, 21, 5.4, 2.4],
    [-28, -14, 6.8, 3.0],
    [27, -18, 6.5, 2.8],
    [-10, -31, 5.8, 2.5],
    [14, -30, 5.0, 2.3],
  ];
  for (const [ox, oz, mr, mh] of mossPatches) {
    const px = cx + ox;
    const pz = cz + oz;
    const ir = Math.ceil(mr + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz) / mr;
        if (d <= 1.0) {
          const h = Math.max(1, Math.round((1 - d * d) * mh + hash2(px + dx, pz + dz, 71) * 0.9));
          setSafe(g, px + dx, 4, pz + dz, P.soil, 'soil');
          for (let dy = 1; dy <= h; dy += 1) {
            setSafe(g, px + dx, 4 + dy, pz + dz, dy === h ? P.mossBright : P.mossMid, 'foliage');
          }
        }
      }
    }
  }

  // Fluted carved-limestone pedestal column rising from plinth (y = 8..24)
  for (let y = 8; y <= 24; y += 1) {
    const t = (y - 8) / 16;
    const baseR = t < 0.25 ? 19 - t * 18 : (t > 0.78 ? 14.5 + (t - 0.78) * 28 : 14.5 - Math.sin(t * Math.PI) * 1.6);
    const ir = Math.ceil(baseR + 1.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = t >= 0.2 && t <= 0.8 ? Math.sin(ang * 12) * 0.75 : 0;
        if (d <= baseR + flute) {
          const isBrassRing = y === 12 || y === 21;
          setSafe(g, cx + dx, y, cz + dz, isBrassRing ? P.brass : P.mossLimeXY, isBrassRing ? 'brass' : 'ashlar');
        }
      }
    }
  }

  // Wide DRY concave blessing basin bowl (y = 22..41 -> rim height = 1.05m)
  // Strict closed-shell dry mosaic lining (ZERO water voxels!)
  const basinInnerFloorY = 27;
  const basinRimY = 41;
  for (let y = 22; y <= basinRimY; y += 1) {
    const t = (y - 22) / (basinRimY - 22);
    const rOut = 17.5 + Math.pow(t, 0.62) * 15.0; // flares cleanly to r = 32.5 (~1.63m dia)
    const rIn = y >= basinInnerFloorY ? (11.5 + Math.pow((y - basinInnerFloorY) / (basinRimY - basinInnerFloorY), 0.78) * 15.5) : -1;
    const ir = Math.ceil(rOut + 2);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const gadroon = y >= 24 && y <= 37 ? Math.cos(ang * 16) * 0.6 : 0;
        if (d <= rOut + gadroon && d >= rIn) {
          const isRimLip = y >= basinRimY - 2 && d >= rIn;
          const isMosaic = y >= basinInnerFloorY && (d <= rIn + 2.2 || y === basinInnerFloorY);
          if (isMosaic && y < basinRimY - 1) {
            const tilePat = (Math.floor(d * 0.85) + Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 16)) % 3;
            const col = tilePat === 0 ? P.mosaicTeal : (tilePat === 1 ? P.mosaicAqua : P.mosaicCream);
            setSafe(g, cx + dx, y, cz + dz, col, 'glaze');
          } else if (isRimLip) {
            const isRimCarve = y === basinRimY && d > rOut - 1.5;
            setSafe(g, cx + dx, y, cz + dz, isRimCarve ? P.brassDeep : P.limeTrim, isRimCarve ? 'brass' : 'ashlar');
          } else {
            const isWetMoss = y < 31 && hash3(cx + dx, y, cz + dz, 83) > 0.78;
            setSafe(g, cx + dx, y, cz + dz, isWetMoss ? P.mossDark : P.mossLimeXY, isWetMoss ? 'foliage' : 'ashlar');
          }
        }
      }
    }
  }
  // Overhanging rounded limestone coping lip around basin rim (y = 39..42)
  for (let y = 39; y <= 42; y += 1) {
    const rOuter = y === 40 || y === 41 ? 34.4 : 33.2;
    const rInner = y === 42 ? 27.6 : 27.0;
    const ir = Math.ceil(rOuter + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d >= rInner && d <= rOuter) {
          setSafe(g, cx + dx, y, cz + dz, y === 42 ? P.limeXZ : P.limeTrim, 'ashlar');
        }
      }
    }
  }
  // Recessed dry iron drain ring seated flush on dry mosaic basin floor (y = 28)
  for (let dz = -11; dz <= 11; dz += 1) {
    for (let dx = -11; dx <= 11; dx += 1) {
      const d = Math.hypot(dx, dz);
      if (d >= 8.2 && d <= 10.6) {
        setSafe(g, cx + dx, basinInnerFloorY + 1, cz + dz, (dx + dz) % 2 === 0 ? P.iron : P.ironDark, 'iron');
      }
    }
  }
  // 4 cardinal small bronze blessing spouts (dry!) rimming outer basin cornice
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    drawBeam(
      g,
      [cx + ux * 29, 36, cz + uz * 29],
      [cx + ux * 36, 35, cz + uz * 36],
      1.7,
      1.2,
      P.bronze,
      'brass'
    );
    drawCap(g, cx + ux * 36, 34, cz + uz * 36, 1.3, P.brassBright, 'brass');
  }

  // Sculpted central stone lotus pedestal rising from dry bowl center (y = 25..66)
  for (let y = 25; y <= 63; y += 1) {
    const t = (y - 25) / 38;
    const r = t < 0.35 ? lerp(11.5, 6.8, t / 0.35) : (t > 0.78 ? lerp(6.8, 10.5, (t - 0.78) / 0.22) : 6.8 + Math.sin(t * 7) * 0.65);
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const rib = Math.cos(ang * 8) * 0.45;
        if (d <= r + rib) {
          const isBrass = y === 42 || y === 58;
          setSafe(g, cx + dx, y, cz + dz, isBrass ? P.brass : P.limeXY, isBrass ? 'brass' : 'ashlar');
        }
      }
    }
  }
  // Ornate brass lotus collar platform cradling upper petal crown & dew-orb (y = 63..66)
  drawCap(g, cx, 63, cz, 10.2, P.brass, 'brass');
  drawCap(g, cx, 64, cz, 9.0, P.brassBright, 'brass');
  drawCap(g, cx, 65, cz, 6.8, P.brassDeep, 'brass');

  // TWO lush layered tiers of carved-stone lotus petals flaring gracefully around the orb pedestal!
  // Outer tier: 8 wide gracefully opened carved limestone petals draping outward over dry bowl
  for (let p = 0; p < 8; p += 1) {
    const a = (p / 8) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    const px = -uz;
    const pz = ux;
    const steps = 28;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const dist = 5.5 + t * 14.5;
      const py = 59 + Math.sin(t * Math.PI * 0.78) * 6.5 - t * 2.2;
      const halfW = Math.max(0.6, Math.sin(t * Math.PI) * 3.8 + (1 - t) * 1.1);
      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
        const cup = (Math.abs(w) / Math.max(1, halfW)) * 1.3;
        const isEdge = Math.abs(w) >= halfW - 0.8 || s === steps;
        const col = isEdge && t > 0.45 ? P.brass : (t > 0.7 ? P.limeTrim : P.mossLimeXY);
        const mat = isEdge && t > 0.45 ? 'brass' : 'ashlar';
        const wx = cx + ux * dist + px * w;
        const wz = cz + uz * dist + pz * w;
        const wy = Math.round(py + cup);
        setSafe(g, wx, wy, wz, col, mat);
        setSafe(g, wx, wy - 1, wz, P.limeDark, 'ashlar');
        if (s > 0) {
          setSafe(g, wx - ux * 0.55, wy - 1, wz - uz * 0.55, P.limeDark, 'ashlar');
        }
      }
    }
  }
  // Inner tier: 6 upward-cupped sculpted petals clasping closely around the emerald dew-orb
  for (let p = 0; p < 6; p += 1) {
    const a = (p / 6) * Math.PI * 2 + Math.PI / 6;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    const px = -uz;
    const pz = ux;
    const steps = 32;
    for (let s = 0; s <= steps; s += 1) {
      const t = s / steps;
      const dist = 6.2 + Math.sin(t * Math.PI * 0.65) * 6.8;
      const py = 63 + t * 14.5;
      const halfW = Math.max(0.5, Math.sin(t * Math.PI * 0.85) * 2.9 + (1 - t) * 0.8);
      for (let w = -Math.ceil(halfW); w <= Math.ceil(halfW); w += 1) {
        const isRim = Math.abs(w) >= halfW - 0.75 || s === steps;
        const wx = cx + ux * dist + px * w;
        const wz = cz + uz * dist + pz * w;
        const wy = Math.round(py);
        setSafe(g, wx, wy, wz, isRim ? P.brassBright : P.limeTrim, isRim ? 'brass' : 'ashlar');
        setSafe(g, wx, wy - 1, wz, isRim ? P.brass : P.limeDark, isRim ? 'brass' : 'ashlar');
        setSafe(g, cx + ux * (dist - 1) + px * w, wy, cz + uz * (dist - 1) + pz * w, P.mosaicAqua, 'glaze');
        setSafe(g, cx + ux * (dist - 1) + px * w, wy - 1, cz + uz * (dist - 1) + pz * w, P.mosaicTeal, 'glaze');
      }
    }
  }

  // Slender gilded brass stamen cradle prongs supporting the glowing emerald dew-orb solidly
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    strand(g, [
      [Math.round(cx + Math.cos(a) * 5.2), 64, Math.round(cz + Math.sin(a) * 5.2)],
      [Math.round(cx + Math.cos(a) * 8.4), 73, Math.round(cz + Math.sin(a) * 8.4)],
      [Math.round(cx + Math.cos(a) * 7.5), 79, Math.round(cz + Math.sin(a) * 7.5)],
    ], P.brassBright, 0.55, 'brass');
  }
  // Central brass anchor pin connecting lotus collar straight into dew-orb bottom
  drawBeam(g, [cx, 63, cz], [cx, 72, cz], 2.0, 1.5, P.brass, 'brass');

  // Hero softly glowing Emerald Healing Dew-Orb (teardrop silhouette peaking at y = 92 = 2.30m!)
  const orbCy = 78;
  for (let dy = -9; dy <= 14; dy += 1) {
    const t = (dy + 9) / 23; // 0 bottom .. 1 dew tip
    const r = t < 0.5
      ? Math.sqrt(Math.max(0, 1 - Math.pow((0.5 - t) / 0.5, 2))) * 7.4
      : Math.pow(Math.max(0, 1 - (t - 0.5) / 0.5), 0.78) * 7.4;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.1) {
          const coreK = clamp(t * 0.72 + (1 - d / Math.max(1, r)) * 0.35, 0, 1);
          const col = mixHex(0x169c66, 0x9efcd0, coreK);
          const isDewRim = d > r - 1.1 && t < 0.25;
          setSafe(g, cx + dx, orbCy + dy, cz + dz, isDewRim ? 0x1e6b54 : col, isDewRim ? 'glaze' : 'emissive_rune');
        }
      }
    }
  }
  // Dewdrop crown glint voxel
  setSafe(g, cx, orbCy + 14, cz, 0xc8ffea, 'emissive_rune');

  // Overgrown creeping emerald ivy vines winding organically up pedestal & draping over basin rim!
  const vinePaths = [
    [
      [cx - 24, 5, cz + 14],
      [cx - 17, 14, cz + 10],
      [cx - 16, 25, cz + 14],
      [cx - 26, 36, cz + 18],
      [cx - 29, 43, cz + 19],
      [cx - 34, 38, cz + 16],
      [cx - 36, 29, cz + 14],
    ],
    [
      [cx + 22, 5, cz - 16],
      [cx + 15, 16, cz - 11],
      [cx + 19, 28, cz - 16],
      [cx + 28, 39, cz - 18],
      [cx + 30, 43, cz - 15],
      [cx + 26, 36, cz - 13],
    ],
    [
      [cx + 18, 5, cz + 20],
      [cx + 14, 15, cz + 14],
      [cx + 16, 24, cz + 11],
    ],
  ];
  for (let vi = 0; vi < vinePaths.length; vi += 1) {
    const pts = vinePaths[vi];
    strand(g, pts, P.mossDark, 0.75, 'foliage');
    // Lush leaf clusters & occasional pale cream roadside blossom buds along vine
    for (let k = 1; k < pts.length; k += 1) {
      const [vx, vy, vz] = pts[k];
      const rad = k === pts.length - 1 ? 1.5 : 2.3;
      g.ellipsoid(vx, vy, vz, rad, 1.5, rad, k % 2 === 0 ? P.mossMid : P.mossBright, 'foliage');
      if (k === 2 || k === 4) {
        setSafe(g, vx + (vi === 0 ? -1 : 1), vy + 2, vz + 1, P.petalCream, 'foliage');
        setSafe(g, vx, vy + 2, vz, P.emeraldGlow, 'emissive_rune');
      }
    }
  }

  return finishRelicProp(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: [
      {
        id: 'healing_font_basin_shell',
        kind: 'open_mosaic_basin',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: +((1.32 * 1.32 * 0.35 * 0.78) * 1000).toFixed(1),
        rimY: +(42 * VS).toFixed(4),
        material: 'glaze',
      },
    ],
  });
}

/**
 * 5. `rel_shrine_cinder_forge_anvil_altar` (~2.2m x 1.8m x 1.9m)
 * Ancient runic basalt-and-bronze field tempering station combining a cleft
 * glowing ember hearth pedestal, heavy horned steel anvil, hanging blacksmith
 * tongs & dry oak quench bucket (`fluidContainers` `initialMass: 0`).
 */
export function buildCinderForgeAnvilAltarShrine(ctx = {}) {
  const id = 'rel_shrine_cinder_forge_anvil_altar';
  const VS = 0.025;
  const g = makeRelicGrid(94, 82, 80, VS, [
    'stone', 'ashlar', 'forged_metal', 'iron', 'brass', 'emissive_rune', 'timber', 'endgrain', 'tile', 'glaze',
  ]);
  const P = makeRelicPalettes();
  const cx = 47;
  const cz = 40;

  // Grounded runic chamfered dark-basalt forge dais (y = 0..6 -> ~2.20m W x 1.80m D)
  for (let y = 0; y <= 6; y += 1) {
    const hw = y <= 2 ? 43 : 41;
    const hd = y <= 2 ? 35 : 33;
    const ch = 7;
    for (let dz = -hd; dz <= hd; dz += 1) {
      for (let dx = -hw; dx <= hw; dx += 1) {
        if (Math.abs(dx) + Math.abs(dz) > hw + hd - ch) continue;
        const isEdge = Math.abs(dx) >= hw - 2 || Math.abs(dz) >= hd - 2 || Math.abs(dx) + Math.abs(dz) >= hw + hd - ch - 2;
        setSafe(g, cx + dx, y, cz + dz, isEdge ? P.basaltDark : P.basaltXZ, isEdge ? 'stone' : 'ashlar');
      }
    }
  }
  // Bronze corner angle clamps & glowing recessed floor rune veins running across dais top (y = 6)
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      g.box(cx + sx * 36 - 2, 2, cz + sz * 28 - 2, cx + sx * 36 + 2, 7, cz + sz * 28 + 2, P.bronze, 'brass');
    }
  }
  strand(g, [[cx - 32, 6, cz + 25], [cx - 12, 6, cz + 25], [cx - 12, 6, cz + 8]], P.amberRune, 0, 'emissive_rune');
  strand(g, [[cx + 32, 6, cz + 25], [cx + 12, 6, cz + 25], [cx + 12, 6, cz + 8]], P.amberRune, 0, 'emissive_rune');
  strand(g, [[cx - 32, 6, cz - 24], [cx + 32, 6, cz - 24]], P.amberRune, 0, 'emissive_rune');

  // --- LEFT/REAR: Cleft Runic Basalt Ember Hearth Pedestal (centered hx=32, hz=29) ---
  const hx = cx - 15;
  const hz = cz - 11;
  // Solid basalt firebox hearth plinth (y = 7..22)
  g.box(hx - 20, 7, hz - 15, hx + 20, 14, hz + 15, P.basaltXY, 'ashlar');
  g.box(hx - 18, 15, hz - 13, hx + 18, 22, hz + 13, P.basaltDark, 'stone');
  // Refractory firebrick hearth deck lip projecting slightly forward (+Z)
  g.box(hx - 14, 21, hz + 9, hx + 14, 23, hz + 16, P.firebrick, 'tile');
  // Twin cleaved monolith basalt cheeks framing central glowing ember cleft (y = 22..61)
  for (const sx of [-1, 1]) {
    const px = hx + sx * 12;
    g.box(px - 6, 22, hz - 11, px + 6, 52, hz + 10, P.basaltXY, 'ashlar');
    // Stepped bevel taper toward crown
    g.box(px - 5, 53, hz - 10, px + 5, 60, hz + 8, P.basaltDark, 'stone');
    // Heavy hammered bronze strapping collars & forge rivets binding the cleft stone
    g.box(px - 7, 29, hz - 12, px + 7, 31, hz + 11, P.bronze, 'brass');
    g.box(px - 7, 46, hz - 12, px + 7, 48, hz + 11, P.bronze, 'brass');
    // Glowing ancient ember rune glyphs carved along front pillar faces
    strand(g, [[px, 34, hz + 10], [px - sx * 2, 39, hz + 10], [px, 43, hz + 10]], P.amberRune, 0, 'emissive_rune');
    strand(g, [[px, 50, hz + 8], [px + sx * 1, 56, hz + 8]], P.amberRune, 0, 'emissive_rune');
  }
  // Rear hearth wall closing back half of cleft cleanly (y = 22..58) with bronze relief & ember vents
  g.box(hx - 10, 22, hz - 12, hx + 10, 58, hz - 7, P.basaltDark, 'stone');
  g.box(hx - 8, 23, hz - 6, hx + 8, 52, hz - 5, P.firebrick, 'tile');
  // Ornate rear stone buttress spine + bronze hammer-and-sun medallion + twin warm ember vents
  g.box(hx - 3, 7, hz - 14, hx + 3, 58, hz - 12, P.basaltXY, 'ashlar');
  g.box(hx - 6, 30, hz - 13, hx + 6, 31, hz - 12, P.bronze, 'brass');
  g.box(hx - 6, 46, hz - 13, hx + 6, 47, hz - 12, P.bronze, 'brass');
  drawCap(g, hx, 39, hz - 14, 3.2, P.bronze, 'brass');
  for (const sx of [-1, 1]) {
    g.box(hx + sx * 12 - 1, 34, hz - 12, hx + sx * 12 + 1, 42, hz - 12, P.ironDark, 'iron');
    strand(g, [[hx + sx * 12, 35, hz - 12], [hx + sx * 12, 41, hz - 12]], P.amberRune, 0, 'emissive_rune');
    // Rear bronze corner straps matching front monolith
    g.box(hx + sx * 12 - 6, 29, hz - 12, hx + sx * 12 + 6, 31, hz - 11, P.bronze, 'brass');
    g.box(hx + sx * 12 - 6, 46, hz - 12, hx + sx * 12 + 6, 48, hz - 11, P.bronze, 'brass');
  }

  // Arched runic basalt & bronze brow lintel crowning the cleft (y = 58..69)
  g.box(hx - 20, 58, hz - 12, hx + 20, 63, hz + 11, P.basaltXY, 'ashlar');
  g.box(hx - 22, 62, hz - 13, hx + 22, 64, hz + 12, P.bronze, 'brass');
  g.box(hx - 16, 64, hz - 10, hx + 16, 68, hz + 9, P.basaltDark, 'stone');
  // Twin bronze forge-horn crown fins peaking cleanly at y = 76 (~1.90m!)
  for (const sx of [-1, 1]) {
    drawBeam(g, [hx + sx * 15, 63, hz], [hx + sx * 20, 75, hz - 1], 2.2, 0.9, P.bronzeBright, 'brass', { bendX: sx * 1.4 });
  }
  // Central bronze sun-forge medallion atop altar lintel
  drawFacetedGem(g, hx, 66, hz + 10, 2.8, 3.0, 1.8, 0xc93a14, 0xffd66b, 'emissive_rune', 0x6b3f16, 'brass');
  g.box(hx - 4, 68, hz - 3, hx + 4, 72, hz + 3, P.bronze, 'brass');
  drawCap(g, hx, 73, hz, 2.2, P.emberGlow, 'emissive_rune');

  // Radiant glowing ember-coal bed & sculpted forge flames inside central cleft (y = 22..44)
  for (let z = hz - 4; z <= hz + 11; z += 1) {
    for (let x = hx - 6; x <= hx + 6; x += 1) {
      const nd = Math.hypot((x - hx) / 6.5, (z - (hz + 3)) / 7.5);
      if (nd <= 1.0) {
        const ch = Math.max(1, Math.round((1 - nd * 0.65) * 5.0 + hash2(x, z, 59) * 1.6));
        for (let dy = 0; dy < ch; dy += 1) {
          const isSlag = nd > 0.72 && dy === 0 && hash2(x, z, 63) > 0.38;
          setSafe(g, x, 23 + dy, z, isSlag ? P.slag : (dy >= 2 ? P.emberGlow : 0xcf3812), isSlag ? 'stone' : 'emissive_rune');
        }
      }
    }
  }
  // Sculpted glowing flame tongues leaping up inside the cleft hearth (6-connected strand spine)
  const flames = [
    [0, 2, 16, 2.8],
    [-3, 1, 12, 1.8],
    [3, 0, 13, 1.9],
  ];
  for (let fi = 0; fi < flames.length; fi += 1) {
    const [ox, oz, fh, r0] = flames[fi];
    const spine = [];
    for (let dy = 0; dy <= fh; dy += 1) {
      const t = dy / fh;
      const fx = Math.round(hx + ox * (1 - t * 0.45) + Math.sin(t * 4.5 + fi) * 1.1);
      const fz = Math.round(hz + 2 + oz + Math.cos(t * 3.8 + fi) * 0.9);
      const r = Math.max(0.55, r0 * (1 - t * 0.72));
      const cf = t < 0.45 ? 0xffd166 : P.emberGlow;
      spine.push([fx, 26 + dy, fz]);
      if (dy === 0) {
        // Root flame firmly into the ember bed at y=24..26
        g.box(fx - 1, 24, fz - 1, fx + 1, 26, fz + 1, 0xffa630, 'emissive_rune');
      }
      g.ellipsoid(fx, 26 + dy, fz, r, 1.0, r, cf, 'emissive_rune');
    }
    strand(g, spine, P.emberGlow, 0, 'emissive_rune');
  }
  // Two bronze heating iron bars projecting from glowing ember bed to front hearth shelf
  drawBeam(g, [hx - 3, 25, hz + 3], [hx - 4, 24, hz + 15], 0.9, 0.75, P.iron, 'forged_metal');
  setSafe(g, hx - 3, 25, hz + 3, 0xffb347, 'emissive_rune');

  // --- RIGHT/FRONT: Heavy Banded Oak Block & Horned Steel Anvil (ax=63, az=44) ---
  const ax = cx + 16;
  const az = cz + 4;
  // Stout circular oak anvil stump (y = 7..25) bound in two hammered iron hoops
  for (let y = 7; y <= 25; y += 1) {
    const r = 10.6 - ((y - 7) / 18) * 0.8;
    const ir = Math.ceil(r + 1);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r) {
          const isHoop = (y >= 11 && y <= 13) || (y >= 20 && y <= 22);
          const isEnd = y === 25 && d < r - 0.8;
          if (isHoop && d >= r - 1.1) {
            setSafe(g, ax + dx, y, az + dz, P.iron, 'iron');
          } else {
            setSafe(g, ax + dx, y, az + dz, isEnd ? P.endgrain : P.oakXY, isEnd ? 'endgrain' : 'timber');
          }
        }
      }
    }
  }
  // Heavy iron mounting bracket straps spiking anvil to stump
  for (const sx of [-1, 1]) {
    g.box(ax + sx * 6 - 1, 22, az - 5, ax + sx * 6 + 1, 26, az + 5, P.ironDark, 'iron');
  }
  // London-pattern horned forged-steel anvil (y = 26..42)
  // Splayed anvil foot plinth (y = 26..29)
  g.box(ax - 9, 26, az - 6, ax + 8, 28, az + 6, P.ironDark, 'iron');
  g.box(ax - 8, 28, az - 5, ax + 7, 30, az + 5, P.iron, 'forged_metal');
  // Waisted hourglass neck (y = 30..35)
  g.box(ax - 5, 30, az - 3, ax + 4, 35, az + 3, P.ironDark, 'iron');
  g.box(ax - 6, 31, az - 4, ax + 5, 34, az + 4, P.iron, 'forged_metal');
  // Broad hardened steel work face & heel (y = 35..41)
  g.box(ax - 11, 35, az - 5, ax + 8, 39, az + 5, P.iron, 'forged_metal');
  g.box(ax - 12, 39, az - 5, ax + 9, 41, az + 5, P.steel, 'forged_metal');
  g.box(ax - 12, 41, az - 5, ax + 9, 41, az + 5, P.steelBright, 'forged_metal');
  // Recessed square hardy hole & round pritchel hole near heel (-X)
  clearSafe(g, ax - 8, 41, az);
  clearSafe(g, ax - 9, 41, az);
  clearSafe(g, ax - 8, 40, az);
  clearSafe(g, ax - 10, 41, az - 2);
  // Long smoothly tapered conical anvil horn / bick pointing toward +X
  for (let s = 0; s <= 14; s += 1) {
    const t = s / 14;
    const x = ax + 9 + s;
    const r = Math.max(0.75, 4.2 * (1 - t * 0.85));
    const cyHorn = 38.2 + t * 1.4;
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dy = -ir; dy <= ir; dy += 1) {
        if (Math.hypot(dy, dz) <= r) {
          setSafe(g, x, Math.round(cyHorn + dy), az + dz, t > 0.65 ? P.steelBright : P.steel, 'forged_metal');
        }
      }
    }
  }
  // Heavy forged smithing hammer resting firmly diagonally on anvil face
  drawBeam(g, [ax - 6, 42, az + 1], [ax + 2, 42, az + 14], 0.9, 0.8, P.oakDarkXY, 'timber');
  g.box(ax - 8, 42, az - 2, ax - 3, 45, az + 4, P.ironDark, 'forged_metal');
  g.box(ax - 7, 42, az - 1, ax - 4, 45, az + 3, P.steel, 'forged_metal');

  // --- HANGING BLACKSMITH TONGS & RACK mounted solidly on hearth right cheek (raised for 3/4 visibility) ---
  const rx = hx + 20;
  g.box(hx + 17, 50, hz - 7, rx + 6, 52, hz + 7, P.bronze, 'brass');
  g.box(hx + 17, 48, hz - 5, rx + 2, 50, hz + 5, P.ironDark, 'iron');
  // Stout outer rack crossbar supporting 2 pairs of thick hanging forged-iron tongs
  const barX = rx + 5;
  g.box(barX - 1, 50, hz - 8, barX + 1, 52, hz + 8, P.iron, 'forged_metal');
  for (const tzOff of [-4, 4]) {
    const tz = hz + tzOff;
    g.box(barX - 1, 48, tz - 1, barX + 1, 52, tz + 1, P.brassBright, 'brass');
    g.box(barX, 43, tz - 1, barX + 1, 48, tz - 1, P.iron, 'forged_metal');
    g.box(barX, 43, tz + 1, barX + 1, 48, tz + 1, P.iron, 'forged_metal');
    g.box(barX, 41, tz - 1, barX + 2, 43, tz + 1, P.steel, 'forged_metal');
    setSafe(g, barX + 2, 42, tz, P.brassBright, 'brass');
    g.box(barX, 30, tz - 1, barX + 1, 41, tz - 1, P.ironDark, 'iron');
    g.box(barX, 30, tz + 1, barX + 1, 41, tz + 1, P.ironDark, 'iron');
  }

  // --- FRONT-LEFT: Iron-Hooped Oak Quench Bucket (DRY closed shell, crisp full oak exterior!) ---
  const bx = cx - 28;
  const bz = cz + 17;
  const bBot = 7;
  const bTop = 24;
  for (let y = bBot; y <= bTop; y += 1) {
    const t = (y - bBot) / (bTop - bBot);
    const rOut = 6.4 + t * 2.1;
    const rIn = y >= bBot + 2 ? rOut - 2.1 : -1;
    const ir = Math.ceil(rOut + 1);
    const isHoop = y === bBot + 3 || y === bTop - 3;
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= rOut && d >= rIn) {
          if (isHoop && d >= rOut - 1.05) {
            setSafe(g, bx + dx, y, bz + dz, P.iron, 'iron');
          } else if (d < rIn + 0.85 && y >= bBot + 2 && y <= bTop - 2) {
            setSafe(g, bx + dx, y, bz + dz, P.slateCeramic, 'glaze');
          } else if (y < bBot + 3 && d < rOut - 1.6) {
            setSafe(g, bx + dx, y, bz + dz, P.slateCeramic, 'glaze');
          } else {
            setSafe(g, bx + dx, y, bz + dz, P.oakXY, 'timber');
          }
        }
      }
    }
  }
  // Raised lug ears & arched iron bail handle resting downward against rim (6-connected!)
  for (const sx of [-1, 1]) {
    g.box(bx + sx * 8 - 1, bTop - 1, bz - 1, bx + sx * 8 + 1, bTop + 3, bz + 1, P.iron, 'forged_metal');
  }
  drawConnectedRing3D(g, bx, bTop + 2, bz, 8.2, [1, 0, 0], [0, 0.25, 1], P.ironDark, 'iron', 0.65, { a0: 0, a1: Math.PI, segs: 24 });

  // Small pair of bronze & steel ingots stacked cleanly on front-center dais step
  g.box(cx - 8, 7, cz + 19, cx - 1, 9, cz + 23, P.bronzeBright, 'brass');
  g.box(cx - 7, 10, cz + 20, cx - 2, 11, cz + 22, P.brassBright, 'brass');
  g.box(cx + 1, 7, cz + 19, cx + 8, 9, cz + 23, P.steel, 'forged_metal');

  return finishRelicProp(id, g, ctx, {
    forbidStaticWater: true,
    fluidContainers: [
      {
        id: 'quench_bucket_shell',
        kind: 'open_staved_bucket',
        closedShell: true,
        dry: true,
        dryShell: true,
        forbidStaticWater: true,
        initialVolumeLiters: 0,
        initialMass: 0,
        capacityLiters: +((0.32 * 0.32 * 0.38 * 0.78) * 1000).toFixed(1),
        rimY: +(bTop * VS).toFixed(4),
        material: 'glaze',
      },
    ],
  });
}

/**
 * 6. `rel_shrine_astral_fasttravel_obelisk` (~2.2m x 2.2m x 4.4m)
 * Stepped hexagonal Astral Monastery obsidian-and-brass fast-travel waystone
 * obelisk crowned with nested 6-connected brass astrolabe arcs framing a
 * luminous sapphire resonance crystal.
 */
export function buildAstralFasttravelObeliskShrine(ctx = {}) {
  const id = 'rel_shrine_astral_fasttravel_obelisk';
  const VS = 0.03125; // 1/32m pitch -> 141 vox = 4.406m majestic monolith!
  const g = makeRelicGrid(78, 148, 78, VS, [
    'stone', 'ashlar', 'brass', 'emissive_rune', 'glaze', 'forged_metal', 'metal',
  ]);
  const P = makeRelicPalettes();
  const cx = 39;
  const cz = 39;

  // --- Stepped Hexagonal Astral Monastery Obsidian & Brass Dais (y = 0..17, ~2.19m dia) ---
  drawHexColumn(g, cx, cz, 0, 5, 34.5, 34.0, P.obsidianFacet, 'stone');
  drawHexLayer(g, cx, 6, cz, 33.8, P.brassDeep, 'brass');
  drawHexLayer(g, cx, 6, cz, 31.8, P.obsidianFacet, 'stone');
  drawHexColumn(g, cx, cz, 6, 11, 28.0, 27.6, P.basaltXY, 'ashlar');
  drawHexLayer(g, cx, 12, cz, 27.4, P.brass, 'brass');
  drawHexLayer(g, cx, 12, cz, 25.4, P.basaltXZ, 'ashlar');
  drawHexColumn(g, cx, cz, 12, 16, 21.6, 21.2, P.obsidianFacet, 'stone');
  drawHexLayer(g, cx, 17, cz, 21.0, P.brassBright, 'brass');
  drawHexLayer(g, cx, 17, cz, 19.0, P.obsidianFacet, 'stone');
  // Subtle recessed glowing astral sapphire ring encircling top dais perimeter
  drawConnectedRing3D(g, cx, 17, cz, 17.5, [1, 0, 0], [0, 0, 1], P.sapphireGlow, 'emissive_rune', 0, { segs: 48 });

  // Glowing sapphire astral leyline slit rings recessed cleanly around step risers
  drawConnectedRing3D(g, cx, 3, cz, 31.8, [1, 0, 0], [0, 0, 1], P.sapphireGlow, 'emissive_rune', 0, { segs: 60 });
  drawConnectedRing3D(g, cx, 9, cz, 26.2, [1, 0, 0], [0, 0, 1], P.sapphireGlow, 'emissive_rune', 0, { segs: 54 });

  // 6 inlaid brass compass meridian spokes + short obsidian-and-brass corner bollard pylons
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    strand(g, [
      [Math.round(cx + ux * 14), 17, Math.round(cz + uz * 14)],
      [Math.round(cx + ux * 20), 17, Math.round(cz + uz * 20)],
      [Math.round(cx + ux * 21), 12, Math.round(cz + uz * 21)],
      [Math.round(cx + ux * 27), 12, Math.round(cz + uz * 27)],
      [Math.round(cx + ux * 28), 6, Math.round(cz + uz * 28)],
      [Math.round(cx + ux * 33), 6, Math.round(cz + uz * 33)],
    ], P.brassBright, 0.45, 'brass');
    // Short perimeter astral bollard pylons seated solidly on step 1
    const bx = Math.round(cx + ux * 29);
    const bz = Math.round(cz + uz * 29);
    drawHexColumn(g, bx, bz, 4, 15, 2.7, 2.0, P.obsidianEdge, 'stone');
    drawCap(g, bx, 16, bz, 2.1, P.brass, 'brass');
    setSafe(g, bx, 17, bz, P.sapphireGlow, 'emissive_rune');
    setSafe(g, bx, 18, bz, P.brassBright, 'brass');
  }

  // --- Tapered Fluted Hexagonal Obsidian Obelisk Shaft (y = 18..86) ---
  for (let y = 18; y <= 86; y += 1) {
    const t = (y - 18) / 68;
    // Graceful architectural taper with flared astral capital collar near y = 80..86
    let r;
    if (t < 0.08) r = lerp(15.5, 13.0, t / 0.08);
    else if (t < 0.85) r = lerp(13.0, 9.2, (t - 0.08) / 0.77);
    else r = lerp(9.2, 13.2, (t - 0.85) / 0.15);
    const isBrassBand = y === 23 || y === 46 || y === 69 || y === 78 || y === 85 || y === 86;
    drawHexLayer(g, cx, y, cz, r, isBrassBand ? P.brass : P.obsidianFacet, isBrassBand ? 'brass' : 'stone');
    if (y === 85 || y === 23) {
      drawHexLayer(g, cx, y, cz, r + 0.8, P.brassBright, 'brass');
    }
  }

  // Vertical inlaid brass corner edge-filigree + glowing sapphire constellation star-runes on 6 faces!
  for (let i = 0; i < 6; i += 1) {
    const aCorner = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const ux = Math.cos(aCorner);
    const uz = Math.sin(aCorner);
    // Corner brass edge molding climbing entire shaft cleanly
    strand(g, [
      [Math.round(cx + ux * 14.5), 19, Math.round(cz + uz * 14.5)],
      [Math.round(cx + ux * 11.8), 46, Math.round(cz + uz * 11.8)],
      [Math.round(cx + ux * 9.5), 76, Math.round(cz + uz * 9.5)],
      [Math.round(cx + ux * 13.0), 86, Math.round(cz + uz * 13.0)],
    ], P.brassBright, 0.55, 'brass');

    // Mid-face glowing sapphire rune channel proud on outer hexagonal obsidian flats
    const aFace = (i / 6) * Math.PI * 2;
    const fx = Math.cos(aFace);
    const fz = Math.sin(aFace);
    strand(g, [
      [Math.round(cx + fx * 12.6), 27, Math.round(cz + fz * 12.6)],
      [Math.round(cx + fx * 11.4), 46, Math.round(cz + fz * 11.4)],
      [Math.round(cx + fx * 9.8), 67, Math.round(cz + fz * 9.8)],
    ], P.sapphireGlow, 0, 'emissive_rune');
    // Subtle diamond star-rune glyphs branching off each vertical leyline
    for (const ry of [36, 56]) {
      const rr = ry === 36 ? 12.1 : 10.6;
      setSafe(g, Math.round(cx + fx * rr), ry, Math.round(cz + fz * rr), 0xb0f4ff, 'emissive_rune');
      setSafe(g, Math.round(cx + fx * rr - fz * 2.0), ry, Math.round(cz + fz * rr + fx * 2.0), 0x4db8ff, 'emissive_rune');
      setSafe(g, Math.round(cx + fx * rr + fz * 2.0), ry, Math.round(cz + fz * rr - fx * 2.0), 0x4db8ff, 'emissive_rune');
    }
  }

  // --- Crown Chalice Collar, Luminous Sapphire Resonance Crystal & Nested 6-Connected Astrolabe ---
  const orbCy = 110;
  // Solid flared brass chalice cradle platform atop obelisk capital (y = 86..90)
  drawCap(g, cx, 87, cz, 11.2, P.brassDeep, 'brass');
  drawCap(g, cx, 88, cz, 9.8, P.brass, 'brass');
  drawCap(g, cx, 89, cz, 7.6, P.brassBright, 'brass');
  // Central tapered dark-obsidian & brass conduit pin anchoring crystal base solidly
  drawBeam(g, [cx, 88, cz], [cx, 97, cz], 2.5, 1.5, P.brass, 'brass');

  // 4 sculpted brass cradle tines cradling lower faces of the glowing sapphire crystal
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    strand(g, [
      [Math.round(cx + ux * 7.8), 88, Math.round(cz + uz * 7.8)],
      [Math.round(cx + ux * 10.6), 95, Math.round(cz + uz * 10.6)],
      [Math.round(cx + ux * 9.0), 104, Math.round(cz + uz * 9.0)],
    ], P.brassBright, 0.85, 'brass');
  }

  // Hero Luminous Sapphire Resonance Crystal (double-terminated hexagonal bipyramid, y = 94..125)
  for (let y = 94; y <= 125; y += 1) {
    const t = (y - 94) / 31; // 0 bottom tip .. 0.5 waist .. 1.0 top tip
    const r = t < 0.5
      ? lerp(1.6, 8.2, t / 0.5)
      : lerp(8.2, 1.1, (t - 0.5) / 0.5);
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        const hexD = Math.max(ax * 0.8660254 + az * 0.5, az);
        if (hexD <= Math.max(0.45, r)) {
          const ang = Math.atan2(dz, dx);
          const facetShift = Math.floor(((ang + Math.PI) / (Math.PI * 2)) * 6) % 2 === 0 ? 0.14 : -0.1;
          const k = clamp(0.18 + Math.sin(t * Math.PI) * 0.65 + (t > 0.7 ? 0.25 : 0) + facetShift, 0, 1);
          const isLowerFrame = t < 0.16 && hexD > r - 1.3;
          setSafe(
            g,
            cx + dx,
            y,
            cz + dz,
            isLowerFrame ? P.sapphireGlaze : mixHex(0x165ce0, 0x9ef2ff, k),
            isLowerFrame ? 'glaze' : 'emissive_rune'
          );
        }
      }
    }
  }
  setSafe(g, cx, 126, cz, 0xcdfbff, 'emissive_rune');

  // --- Nested 6-Connected Brass Astrolabe Armillary Arcs (LOD1-safe rBrush >= 0.85!) ---
  // Outer vertical meridian ring along X-Y plane (r = 22, welded at bottom y=88 into capital!)
  drawConnectedRing3D(g, cx, orbCy, cz, 22.0, [1, 0, 0], [0, 1, 0], P.brassBright, 'brass', 1.15, { segs: 64 });
  // Welded curved anchor brackets joining outer meridian ring base solidly into capital collar
  for (const sx of [-1, 1]) {
    drawBeam(g, [cx + sx * 10, 86, cz], [cx + sx * 18, 97, cz], 1.8, 1.35, P.brass, 'brass', { bendY: -2.0 });
    drawBeam(g, [cx + sx * 6, 86, cz + sx * 8], [cx + sx * 10, 95, cz + sx * 10], 1.4, 1.1, P.brassDeep, 'brass');
  }

  // Horizontal equatorial ecliptic ring along X-Z plane (r = 22.0, intersects outer meridian at +-X!)
  drawConnectedRing3D(g, cx, orbCy, cz, 22.0, [1, 0, 0], [0, 0, 1], P.brass, 'brass', 1.0, { segs: 64 });
  // 4 cardinal brass compass bosses & sapphire cabochons pinned around equatorial band
  for (const [ux, uz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    drawCap(g, cx + ux * 22, orbCy, cz + uz * 22, 2.2, P.brassBright, 'brass');
    drawCap(g, cx + ux * 22, orbCy + 1, cz + uz * 22, 1.6, P.brass, 'brass');
    setSafe(g, cx + ux * 24, orbCy, cz + uz * 24, 0x6cd8ff, 'emissive_rune');
  }

  // Second perpendicular tilted meridian ring (r = 18.8, welded directly onto outer equatorial at +-Z & top!)
  const tiltA = 0.56;
  const uTilt1 = [Math.sin(tiltA), Math.cos(tiltA), 0];
  const vTilt1 = [0, 0, 1];
  drawConnectedRing3D(g, cx, orbCy, cz, 18.8, uTilt1, vTilt1, P.brass, 'brass', 0.95, { segs: 56 });
  // Explicit 6-connected radial brass bridge pins anchoring tilted ring to equatorial +-Z nodes
  for (const sz of [-1, 1]) {
    drawBeam(g, [cx, orbCy, cz + sz * 18.8], [cx, orbCy, cz + sz * 22.0], 1.25, 1.25, P.brassBright, 'brass');
  }

  // Inner tilted sapphire-accented orbital armillary ring (r = 14.5, opposite tilt, pinned to Z-Y plane!)
  const tiltB = -0.62;
  const uTilt2 = [Math.sin(tiltB), Math.cos(tiltB), 0];
  const vTilt2 = [0, 0, 1];
  drawConnectedRing3D(g, cx, orbCy, cz, 14.5, uTilt2, vTilt2, P.brassBright, 'brass', 0.85, { segs: 48 });
  // Radial brass struts binding inner orbital ring squarely to middle tilted ring at +-Z
  for (const sz of [-1, 1]) {
    drawBeam(g, [cx, orbCy, cz + sz * 14.5], [cx, orbCy, cz + sz * 18.8], 1.05, 1.05, P.silver, 'metal');
    // Small orbital sapphire node bead seated on the strut junction
    drawFacetedGem(g, cx, orbCy, cz + sz * 16.6, 1.6, 1.6, 1.6, 0x1e6ef0, 0x9cf2ff, 'emissive_rune');
  }
  // Upper pole weld connecting crystal apex spire softly to zenith crown finial? No — leave airy gap!
  // Instead anchor top zenith brass ring boss squarely atop outer meridian crown (y = 132..140 = 4.406m!)
  drawCap(g, cx, 132, cz, 3.0, P.brass, 'brass');
  drawCap(g, cx, 133, cz, 2.3, P.brassBright, 'brass');
  drawBeam(g, [cx, 132, cz], [cx, 140, cz], 1.2, 0.55, P.brassBright, 'brass');
  // Delicate 4-way star arms on zenith finial
  drawBeam(g, [cx - 4, 136, cz], [cx + 4, 136, cz], 0.7, 0.7, P.brassBright, 'brass');
  drawBeam(g, [cx, 136, cz - 4], [cx, 136, cz + 4], 0.7, 0.7, P.brassBright, 'brass');
  setSafe(g, cx, 136, cz, 0x8beaff, 'emissive_rune');
  setSafe(g, cx, 140, cz, 0xbef5ff, 'emissive_rune');

  // Pair of small diagonal brass star struts joining outer meridian top to middle tilted ring upper shoulder
  for (const sx of [-1, 1]) {
    drawBeam(
      g,
      [cx + Math.round(sx * Math.sin(tiltA) * 18.8), orbCy + Math.round(Math.cos(tiltA) * 18.8), cz],
      [cx + Math.round(sx * Math.sin(tiltA) * 22.0), orbCy + Math.round(Math.cos(tiltA) * 22.0), cz],
      0.95,
      0.95,
      P.brass,
      'brass'
    );
  }

  // Subtle wrought-silver base accent claws framing bottom obelisk plinth
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    drawBeam(
      g,
      [cx + Math.cos(a) * 15.5, 17, cz + Math.sin(a) * 15.5],
      [cx + Math.cos(a) * 12.6, 26, cz + Math.sin(a) * 12.6],
      1.1,
      0.65,
      P.silver,
      'forged_metal'
    );
  }

  return finishRelicProp(id, g, ctx);
}

export const CHESTS_AND_SHRINES_B_BUILDERS = Object.freeze({
  rel_shrine_wayfarer_healing_font: buildWayfarerHealingFontShrine,
  rel_shrine_cinder_forge_anvil_altar: buildCinderForgeAnvilAltarShrine,
  rel_shrine_astral_fasttravel_obelisk: buildAstralFasttravelObeliskShrine,
});
