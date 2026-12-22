import { grid, paint, finish } from '../../../../core/VoxelV3SurfaceCraft.js';

const ENTRY_ID = 'c9_wpn_woodshadow_twin_huntknife';

// Woodshadow Twin Huntknives — paired separated ranger curved hunting knives
// VS = 0.005m/voxel (engine floor), left height = 0.375m, right height = 0.350m (within 0.34-0.40m target)
const DIM_X = 60;
const DIM_Y = 78;
const DIM_Z = 16;
const VS = 0.005;

const SIZE_M = Object.freeze([0.25, 0.375, 0.05]);

export const atomicSpec = Object.freeze({
  version: 1,
  item: Object.freeze({
    tags: Object.freeze([
      'weapon',
      'hunting_blade',
      'twin_blades',
      'ranger',
      'dual_wield',
      'emerald_bough',
      'provenance',
      'portable_weapon_tool',
    ]),
    mounts: Object.freeze([
      Object.freeze({
        kind: 'display',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
      Object.freeze({
        kind: 'surface',
        at: Object.freeze([0, 0, 0]),
        rotation: Object.freeze([0, 0, 0, 1]),
        sizeM: SIZE_M,
      }),
    ]),
  }),
});

export const furnishingMeta = Object.freeze({
  category: 'weapon',
  subcategory: 'twin_hunting_knives',
  sizeM: SIZE_M,
  interactionSockets: Object.freeze([]),
});

export function build(idOrCtx = {}, maybeCtx) {
  const entryId = typeof idOrCtx === 'string' && idOrCtx ? idOrCtx : ENTRY_ID;
  const ctx = typeof idOrCtx === 'string' ? (maybeCtx || {}) : (idOrCtx || {});
  const lod = Number.isFinite(ctx.lodLevel) ? ctx.lodLevel : (Number.isFinite(ctx.lod) ? ctx.lod : 0);

  const g = grid(DIM_X, DIM_Y, DIM_Z, VS);
  const cz = 8;

  // Semantic material palette (zero matte_voxel)
  const EDGE_BRIGHT = paint('metal', 0xedf4f0)(0, 0, 0);
  const STEEL_LIGHT = paint('metal', 0xbacbc2)(0, 0, 0);
  const FOREST_STEEL = paint('metal', 0x6c8478)(0, 0, 0);
  const CARBON_DARK = paint('metal', 0x35473f)(0, 0, 0);
  const CARBON_DEEP = paint('metal', 0x1e2924)(0, 0, 0);
  const PATINA_MOSS = paint('metal', 0x45614c)(0, 0, 0);

  const BRASS_BRIGHT = paint('metal', 0xf0c969)(0, 0, 0);
  const BRASS_MAIN = paint('metal', 0xc99638)(0, 0, 0);
  const BRASS_DEEP = paint('metal', 0x7a5418)(0, 0, 0);

  const ANTLER_LIGHT = paint('ashlar', 0xf3ebda)(0, 0, 0);
  const ANTLER_MAIN = paint('ashlar', 0xe2d6bc)(0, 0, 0);
  const ANTLER_SHADE = paint('ashlar', 0xbfb297)(0, 0, 0);
  const ANTLER_GROOVE = paint('ashlar', 0x8f826a)(0, 0, 0);

  const CORD_LIGHT = paint('timber', 0x6b472b)(0, 0, 0);
  const CORD_MAIN = paint('timber', 0x4d311c)(0, 0, 0);
  const CORD_DARK = paint('timber', 0x301d10)(0, 0, 0);

  const EMERALD_RUNE = 0x8ce874;
  const EMERALD_DARK = 0x3c8a31;

  const setVox = (x, y, z, col, mat) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (ix < 0 || ix >= DIM_X || iy < 0 || iy >= DIM_Y || iz < 0 || iz >= DIM_Z) return;
    g.set(ix, iy, iz, col, mat);
  };

  // Two cleanly separated upright curved ranger knives side-by-side (ZERO crossing/fusion, 26-conn === 2)
  // Left knife (side = -1): primary curved clipped-point ranger knife, baseX = 16, tipY = 74 (0.375m)
  // Right knife (side = +1): companion curved skinning huntknife, baseX = 44, tipY = 69 (0.350m)
  for (const cfg of [
    { side: -1, baseX: 16, tipY: 74, curveAmp: 2.6, bladeMaxW: 6.6, gripTop: 23, hasSpineEngraving: true },
    { side: 1, baseX: 44, tipY: 69, curveAmp: 2.2, bladeMaxW: 6.0, gripTop: 22, hasSpineEngraving: false },
  ]) {
    const { side, baseX, tipY, curveAmp, bladeMaxW, gripTop, hasSpineEngraving } = cfg;
    const spineAxisX = (y) => {
      if (y <= gripTop + 4) return baseX;
      const t = (y - (gripTop + 4)) / Math.max(1, tipY - (gripTop + 4));
      return baseX - side * Math.sin(t * Math.PI * 0.72) * curveAmp;
    };

    // 1. Brass pommel cap & emerald inset (y = 0..4, flush grounded at y = 0)
    for (let y = 0; y <= 4; y++) {
      const rx = y === 0 ? 2.1 : y <= 2 ? 2.9 : 2.3;
      const rz = y === 0 ? 1.8 : y <= 2 ? 2.4 : 1.9;
      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -3; dz <= 3; dz++) {
          const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d2 > 1.04) continue;
          const isPommelGem = y === 2 && dx === 0 && Math.abs(dz) >= 2;
          if (isPommelGem) {
            setVox(baseX + dx, y, cz + dz, EMERALD_RUNE, 'emissive_rune');
          } else {
            setVox(baseX + dx, y, cz + dz, y === 0 ? BRASS_DEEP : y === 4 ? BRASS_BRIGHT : BRASS_MAIN, 'forged_metal');
          }
        }
      }
    }

    // 2. Contoured corded leather & antler grip with brass rivets (y = 4..gripTop)
    const gripSpan = gripTop - 4;
    for (let y = 4; y <= gripTop; y++) {
      const t = (y - 4) / gripSpan;
      const rx = 2.2 + Math.sin(t * Math.PI) * 0.55;
      const rz = 1.85 + Math.sin(t * Math.PI) * 0.3;
      const isAntlerInlay = t > 0.26 && t < 0.72;
      const isCordBand = (y % 3 === 0);
      const isRivet = (y === 8 || y === Math.round(gripTop * 0.56) || y === gripTop - 2);

      for (let dx = -3; dx <= 3; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          const d2 = (dx * dx) / (rx * rx) + (dz * dz) / (rz * rz);
          if (d2 > 1.02) continue;
          const absX = Math.abs(dx);
          const absZ = Math.abs(dz);
          if (isRivet && absX === 0 && absZ >= 2) {
            setVox(baseX + dx, y, cz + dz, BRASS_BRIGHT, 'forged_metal');
          } else if (absX >= 2 && dz === 0) {
            setVox(baseX + dx, y, cz + dz, CARBON_DARK, 'forged_metal');
          } else if (isAntlerInlay && absZ >= 1 && !isCordBand) {
            const groove = (y + dx) % 4 === 0;
            setVox(baseX + dx, y, cz + dz, groove ? ANTLER_GROOVE : dz > 0 ? ANTLER_LIGHT : ANTLER_MAIN, 'bone');
          } else {
            const cordCol = isCordBand ? CORD_DARK : (dx + y) % 2 === 0 ? CORD_LIGHT : CORD_MAIN;
            setVox(baseX + dx, y, cz + dz, cordCol, 'leather');
          }
        }
      }
    }

    // 3. Sculpted brass crossguard with swept quillons (y = gripTop..gripTop+3)
    const gStart = gripTop;
    for (let y = gStart; y <= gStart + 3; y++) {
      const ly = y - gStart;
      const xHalf = ly === 1 || ly === 2 ? 5 : 4;
      const zHalf = ly <= 2 ? 2 : 2;
      for (let dx = -xHalf; dx <= xHalf; dx++) {
        for (let dz = -zHalf; dz <= zHalf; dz++) {
          if (Math.abs(dx) === xHalf && Math.abs(dz) === zHalf) continue;
          if (ly === 0 && Math.abs(dx) > 3) continue;
          if (ly === 3 && Math.abs(dx) > 3) continue;
          const droopY = Math.abs(dx) >= 4 ? 1 : 0;
          const col = ly === 3 || (Math.abs(dx) === 2 && ly === 2)
            ? BRASS_BRIGHT
            : Math.abs(dx) >= 4
              ? BRASS_DEEP
              : BRASS_MAIN;
          setVox(baseX + dx, y + droopY, cz + dz, col, 'forged_metal');
        }
      }
    }

    // 4. Antler ricasso collar ferrule (y = gripTop+3..gripTop+5)
    for (let y = gStart + 3; y <= gStart + 5; y++) {
      for (let dx = -2; dx <= 2; dx++) {
        for (let dz = -2; dz <= 2; dz++) {
          if (Math.abs(dx) === 2 && Math.abs(dz) === 2) continue;
          setVox(baseX + dx, y, cz + dz, y === gStart + 5 ? ANTLER_LIGHT : ANTLER_SHADE, 'bone');
        }
      }
    }

    // 5. Curved clipped-point forest-steel blade with solid spine, fuller groove & bright beveled edge
    const bladeBaseY = gStart + 5;
    const bladeLen = tipY - bladeBaseY;
    const edgeDir = -side;
    const steps = bladeLen * 2;
    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const yf = bladeBaseY + t * bladeLen;
      const iy = Math.round(yf);
      const ax = spineAxisX(yf);

      let width;
      if (t < 0.62) {
        width = bladeMaxW * (0.86 + 0.16 * Math.sin(t * Math.PI / 0.62));
      } else {
        const u = (t - 0.62) / 0.38;
        width = Math.max(1.2, bladeMaxW * 0.92 * Math.pow(1 - u, 0.92));
      }
      const wi = Math.max(1, Math.round(width));

      for (let i = 0; i < wi; i++) {
        const px = Math.round(ax + edgeDir * (i - 1.2));
        const fromEdge = wi - 1 - i;
        const hz = fromEdge === 0 ? 0 : fromEdge <= 2 ? 1 : 2;
        const inFuller = i === 1 && t > 0.14 && t < 0.64 && hz >= 2;
        const inEngraving = hasSpineEngraving && i === 1 && t > 0.18 && t < 0.48 && (iy % 4 === 0);

        for (let dz = -hz; dz <= hz; dz++) {
          if (inFuller && Math.abs(dz) === hz) continue;
          let col;
          let mat = 'forged_metal';
          if (fromEdge === 0) {
            col = EDGE_BRIGHT;
          } else if (fromEdge <= 2) {
            col = (iy + i) % 3 === 0 ? STEEL_LIGHT : FOREST_STEEL;
          } else if (inEngraving && Math.abs(dz) === hz) {
            col = EMERALD_DARK;
            mat = 'emissive_rune';
          } else if (inFuller) {
            col = CARBON_DEEP;
          } else if (i === 0) {
            col = (iy % 4 === 0) ? PATINA_MOSS : CARBON_DEEP;
          } else {
            col = (iy + i) % 5 === 0 ? PATINA_MOSS : CARBON_DARK;
          }
          setVox(px, iy, cz + dz, col, mat);
        }
      }
    }
  }

  return finish(entryId, g, { ...ctx, lodLevel: lod }, {
    atomicSpec,
    furnishingMeta,
    groundOffsetY: 0,
    kineticParts: [],
  });
}

export const buildVisual = build;

export default Object.freeze({
  id: ENTRY_ID,
  entryId: ENTRY_ID,
  atomicSpec,
  furnishingMeta,
  build,
  buildVisual,
});
