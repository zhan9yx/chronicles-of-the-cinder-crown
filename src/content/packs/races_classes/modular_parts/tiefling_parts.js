/**
 * @file src/content/packs/races_classes/modular_parts/tiefling_parts.js
 * Species-unique modular parts for Cinder Crown Flameblood Tiefling (`c2_rc_race_cinder_tiefling`).
 * Modular split:
 *   - `sculptTieflingTail`: curved spade-tip tail anchored cleanly flush at rear pelvis surface
 *     with zero body/pelvis overwrites and `tail.root` bone binding metadata.
 *   - `sculptTieflingHornAccents`: swept ember horn ridge accents coexisting cleanly alongside
 *     both `tiefling_swept_horns_01` and `elf_pointed_01` ear slots without collision.
 * Zero `three` imports. Zero `matte_voxel`. Zero middot. Zero emoji.
 */

function makeGridHelpers(grid, vs = 0.01) {
  const cx = grid ? Math.floor(grid.dimX / 2) : 0;
  const cz = grid ? Math.floor(grid.dimZ / 2) : 0;

  const isOccupied = (xm, ym, zm) => {
    if (!grid) return false;
    const ix = Math.round(cx + xm / vs);
    const iy = Math.round(ym / vs);
    const iz = Math.round(cz + zm / vs);
    return grid.inBounds(ix, iy, iz) && grid.isSolid(ix, iy, iz);
  };

  const setIfEmpty = (brush, xm, ym, zm, col, mat) => {
    if (isOccupied(xm, ym, zm)) return false;
    brush.setM(xm, ym, zm, col, mat);
    return true;
  };

  const findRearSurfaceZ = (ym, xCenterM = 0, zMinM = -0.24, zMaxM = 0.02) => {
    if (!grid) return -0.13;
    const ix = Math.round(cx + xCenterM / vs);
    const iy = Math.round(ym / vs);
    const izMin = Math.round(zMinM / vs);
    const izMax = Math.round(zMaxM / vs);
    for (let z = izMin; z <= izMax; z += 1) {
      const iz = cz + z;
      if (grid.inBounds(ix, iy, iz) && grid.isSolid(ix, iy, iz)) {
        return z * vs;
      }
    }
    return -0.13;
  };

  return { cx, cz, isOccupied, setIfEmpty, findRearSurfaceZ };
}

export function sculptTieflingTail(brush, lm, opts = {}) {
  const vs = 0.01;
  const skinHex = opts.skinToneHex ?? 0x9b2c2c;
  const darkHex = opts.hornHex ?? 0x2c1e22;
  const emberHex = opts.emberHex ?? 0xff7b29;
  const { setIfEmpty, findRearSurfaceZ } = makeGridHelpers(opts.grid, vs);

  const baseY = Math.max(0.75, lm.pelvisY + 0.02);
  // Probe exact rear pelvis surface so the tail attaches flush with zero overwrites
  const pelvisRearZ = findRearSurfaceZ(baseY, 0);
  const startZ = pelvisRearZ - vs; // 1 voxel clear behind pelvis skin, face-connected

  let placedVoxels = 0;
  const steps = 68;
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const z = startZ - t * 0.36 - Math.sin(t * Math.PI) * 0.08;
    const y = baseY - Math.sin(t * Math.PI * 0.85) * 0.24 + Math.pow(t, 2.2) * 0.14;
    const x = Math.sin(t * Math.PI * 1.4) * 0.04;
    const rad = Math.max(0.012, 0.032 * (1 - t * 0.62));
    const col = t > 0.82 ? emberHex : t > 0.55 ? darkHex : skinHex;
    const mat = t > 0.82 ? 'gem_emissive' : 'skin_living';
    for (let dx = -rad; dx <= rad + 0.001; dx += vs) {
      for (let dy = -rad; dy <= rad + 0.001; dy += vs) {
        if (dx * dx + dy * dy <= rad * rad) {
          if (setIfEmpty(brush, x + dx, y + dy, z, col, mat)) placedVoxels += 1;
        }
      }
    }
  }

  // Spade arrowhead tip
  const tipX = Math.sin(Math.PI * 1.4) * 0.04;
  const tipY = baseY - Math.sin(Math.PI * 0.85) * 0.24 + 0.14;
  const tipZ = startZ - 0.36;
  for (let i = 0; i < 6; i += 1) {
    const w = i < 3 ? 0.01 + i * 0.012 : 0.046 - (i - 2) * 0.012;
    const z = tipZ - i * vs;
    for (let dx = -w; dx <= w + 0.001; dx += vs) {
      if (setIfEmpty(brush, tipX + dx, tipY + i * 0.006, z, i >= 3 ? emberHex : darkHex, i >= 3 ? 'gem_emissive' : 'horn_keratin')) {
        placedVoxels += 1;
      }
      if (setIfEmpty(brush, tipX + dx, tipY + i * 0.006 + vs, z, darkHex, 'horn_keratin')) {
        placedVoxels += 1;
      }
    }
  }

  return {
    partId: 'species_module_tiefling_tail_pelvis',
    bone: 'tail.root',
    parentBone: 'pelvis',
    seam: 'pelvis_rear_flush',
    rootAnchorM: [0, Number(baseY.toFixed(4)), Number(startZ.toFixed(4))],
    placedVoxels,
  };
}

export function sculptTieflingHornAccents(brush, lm, opts = {}) {
  const vs = 0.01;
  const darkHex = opts.hornHex ?? 0x2c1e22;
  const emberHex = opts.emberHex ?? 0xff7b29;
  const { setIfEmpty } = makeGridHelpers(opts.grid, vs);

  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const hy = lm.chinY + headH * 0.78;
  let placedVoxels = 0;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 14; k += 1) {
      const t = k / 13;
      const hx = s * (0.068 + t * 0.065);
      const hyP = hy + t * 0.115 - t * t * 0.02;
      const hz = 0.03 - t * 0.11;
      const col = k % 3 === 0 ? emberHex : darkHex;
      if (setIfEmpty(brush, hx, hyP, hz, col, 'horn_keratin')) placedVoxels += 1;
      if (setIfEmpty(brush, hx, hyP + vs, hz, darkHex, 'horn_keratin')) placedVoxels += 1;
    }
  }

  return {
    partId: 'species_module_tiefling_horn_accents',
    bone: 'head',
    anchors: ['head.horn.L', 'head.horn.R'],
    coexistsWithEarSlot: ['elf_pointed_01', 'human_default'],
    placedVoxels,
  };
}

export function sculptTieflingTailAndAccents(brush, lm, opts = {}) {
  // Curved spade-tip tail anchored cleanly to rear pelvis surface (zero overwrites)
  const tailPart = sculptTieflingTail(brush, lm, opts);

  // Swept ember horn ridge accents on brow (coexisting with ear/horn slot)
  const hornPart = sculptTieflingHornAccents(brush, lm, opts);

  return {
    floatingAccentParts: [],
    modularParts: [tailPart, hornPart],
    dualSlotCoexistence: {
      hornsAnchor: ['head.horn.L', 'head.horn.R'],
      earsAnchor: ['head.ear.L', 'head.ear.R'],
      compatiblePresets: ['tiefling_swept_horns_01', 'elf_pointed_01'],
      slotCollision: false,
    },
  };
}
