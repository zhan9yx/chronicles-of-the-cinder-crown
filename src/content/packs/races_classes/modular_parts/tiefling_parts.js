/**
 * @file src/content/packs/races_classes/modular_parts/tiefling_parts.js
 * Species-unique modular parts for Cinder Crown Flameblood Tiefling (`c2_rc_race_cinder_tiefling`).
 * Includes curved spade-tip tail anchored solidly to pelvis and ember horn accents.
 */

export function sculptTieflingTailAndAccents(brush, lm, opts = {}) {
  const skinHex = opts.skinToneHex ?? 0x9b2c2c;
  const darkHex = opts.hornHex ?? 0x2c1e22;
  const emberHex = opts.emberHex ?? 0xff7b29;

  // Curved spade-tip tail anchored solidly to rear pelvis (connected to torso/pelvis at y=pelvisY)
  const baseY = Math.max(0.75, lm.pelvisY + 0.02);
  const steps = 68;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const z = -0.05 - t * 0.42 - Math.sin(t * Math.PI) * 0.08;
    const y = baseY - Math.sin(t * Math.PI * 0.85) * 0.24 + Math.pow(t, 2.2) * 0.14;
    const x = Math.sin(t * Math.PI * 1.4) * 0.04;
    const rad = Math.max(0.012, 0.032 * (1 - t * 0.62));
    const col = t > 0.82 ? emberHex : t > 0.55 ? darkHex : skinHex;
    const mat = t > 0.82 ? 'gem_emissive' : 'skin_living';
    for (let dx = -rad; dx <= rad + 0.001; dx += 0.01) {
      for (let dy = -rad; dy <= rad + 0.001; dy += 0.01) {
        if (dx * dx + dy * dy <= rad * rad) {
          brush.setM(x + dx, y + dy, z, col, mat);
        }
      }
    }
  }
  // Spade arrowhead tip
  const tipX = Math.sin(Math.PI * 1.4) * 0.04;
  const tipY = baseY - Math.sin(Math.PI * 0.85) * 0.24 + 0.14;
  const tipZ = -0.47;
  for (let i = 0; i < 6; i++) {
    const w = i < 3 ? 0.01 + i * 0.012 : 0.046 - (i - 2) * 0.012;
    const z = tipZ - i * 0.01;
    for (let dx = -w; dx <= w + 0.001; dx += 0.01) {
      brush.setM(tipX + dx, tipY + i * 0.006, z, i >= 3 ? emberHex : darkHex, i >= 3 ? 'gem_emissive' : 'horn_keratin');
      brush.setM(tipX + dx, tipY + i * 0.006 + 0.01, z, darkHex, 'horn_keratin');
    }
  }
  // Swept ember horn ridge accents on brow (coexisting with ear/horn slot)
  const headH = Math.max(0.18, lm.headCrownY - lm.chinY);
  const hy = lm.chinY + headH * 0.78;
  for (const s of [-1, 1]) {
    for (let k = 0; k < 14; k++) {
      const t = k / 13;
      const hx = s * (0.068 + t * 0.065);
      const hyP = hy + t * 0.115 - t * t * 0.02;
      const hz = 0.03 - t * 0.11;
      const col = k % 3 === 0 ? emberHex : darkHex;
      brush.setM(hx, hyP, hz, col, 'horn_keratin');
      brush.setM(hx, hyP + 0.01, hz, darkHex, 'horn_keratin');
    }
  }
  return { floatingAccentParts: [] };
}
