/**
 * @file src/content/packs/races_classes/modular_parts/aasimar_parts.js
 * Species-unique modular parts for Dawn Crest Celestial Aasimar (`c2_rc_race_dawn_aasimar`).
 * Intentionally hovering celestial halo crown flagged in `floatingAccentParts[]`.
 */

export function sculptAasimarCelestialHalo(brush, lm, opts = {}) {
  const haloGold = opts.haloGoldHex ?? 0xffd454;
  const haloCore = opts.haloCoreHex ?? 0xfff6d1;
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const cy = lm.headCrownY + 0.085;
  const cz = -0.04;
  const rx = 0.145;
  const rz = 0.145;
  const steps = 96;
  let haloWrites = 0;
  let claspWrites = 0;

  // Hovering luminous ring tilted gently behind crown
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    const x = Math.cos(a) * rx;
    const z = cz + Math.sin(a) * rz * 0.92;
    const y = cy + Math.sin(a) * 0.035;
    const col = i % 4 === 0 ? haloCore : haloGold;
    brush.setM(x, y, z, col, 'gem_emissive');
    brush.setM(x, y + 0.008, z, haloGold, 'metal_gold');
    brush.setM(x * 0.94, y, z, haloGold, 'metal_gold');
    haloWrites += 3;
  }
  // Radiant crest rays pointing up along rear arc
  for (let k = -3; k <= 3; k++) {
    const a = -Math.PI * 0.5 + k * 0.22;
    const bx = Math.cos(a) * (rx + 0.01);
    const bz = cz + Math.sin(a) * (rz * 0.92);
    const by = cy + Math.sin(a) * 0.035;
    const rayH = k === 0 ? 4 : Math.abs(k) === 1 ? 3 : 2;
    for (let r = 0; r < rayH; r++) {
      brush.setM(bx * (1 + r * 0.02), by + r * 0.008, bz, r === rayH - 1 ? haloCore : haloGold, 'gem_emissive');
      haloWrites += 1;
    }
  }
  // Shoulder dawn-light filigree clasps (attached cleanly to shoulders)
  if (!opts.isBaseBody) {
    const sy = lm.shoulderY + 0.01;
    const sx = Math.max(0.14, lm.shoulderHalfWidth * 0.85);
    for (const s of [-1, 1]) {
      for (let dz = -0.02; dz <= 0.02; dz += 0.01) {
        brush.setM(s * sx, sy, dz, haloGold, 'metal_gold');
        brush.setM(s * sx, sy + 0.01, dz, haloCore, 'gem_emissive');
        claspWrites += 2;
      }
    }
  }
  const modularParts = [
    {
      partId: 'species_module_aasimar_celestial_halo',
      bone: 'head',
      intentionalFloat: true,
      seam: 'detached_hovering_halo',
      placedVoxels: haloWrites,
      offsetY: Number((cy - lm.chinY - headH).toFixed(3)),
    },
  ];
  if (!opts.isBaseBody) {
    modularParts.push({
      partId: 'species_module_aasimar_shoulder_clasps',
      bone: 'shoulder.L',
      secondaryBones: ['shoulder.R'],
      intentionalFloat: false,
      seam: 'shoulder_top_flush',
      placedVoxels: claspWrites,
    });
  }
  return {
    floatingAccentParts: [
      { id: 'aasimar_celestial_halo', bone: 'head', intentionalFloat: true, offsetY: Number((cy - lm.chinY - headH).toFixed(3)) },
    ],
    modularParts,
  };
}
