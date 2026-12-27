/**
 * @file src/content/packs/relics_artifacts/arcane_portals_and_mechanisms/mch_astral_mirror_light_pedestal.js
 * Astral Mirror Light Pedestal (`~1.8m x 1.8m x 2.6m`, VS = 0.025m).
 *
 * Interactive dungeon light-beam puzzle pedestal:
 * - Grounded stepped octagonal Astral white-limestone dais with dark slate footing,
 *   cardinal anchor wedges, inlaid bronze compass pointers, and sapphire alignment pip.
 * - Exposed forged-iron spur-gear track cradling a rotating brass azimuth dial ring with
 *   raised degree ticks, cardinal vernier tabs, turning hand-spurs, and worm-gear pinion.
 * - Fluted limestone drum with recessed glowing sapphire rune slits and twin swept
 *   brass-and-limestone yoke arms carrying trunnion elevation bearings, protractor arc,
 *   and small spoked vernier wheel.
 * - Angled (-22 deg X tilt) octagonal silver-glaze mirror plate with stepped bronze/silver
 *   bezel, sunburst rear relief boss, crowning apex spire, and 8 glowing sapphire prism
 *   crystal facets edging the octagonal rim (`emissive_rune` + translucent `glass` tips).
 *
 * Zero Three.js imports, canonical semantic materials only, zero matte fallback,
 * zero static fluids, strictly 6-connected and grounded at y === 0 (rawPruned === 0).
 */

import { VoxelCraftGrid } from '../../../../core/VoxelCraftKernel.js';
import { finish, paint, strand } from '../../../../core/VoxelV3SurfaceCraft.js';

export const entryId = 'mch_astral_mirror_light_pedestal';
export const VOXEL_SIZE_METERS = 0.025;

export const MATERIAL_KEYS = Object.freeze([
  'ashlar',
  'stone',
  'brass',
  'metal',
  'forged_metal',
  'glaze',
  'glass',
  'emissive_rune',
]);

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function hash2(x, z, seed = 17) {
  let h = (Math.imul(x | 0, 374761393) ^ Math.imul(z | 0, 668265263) ^ Math.imul(seed | 0, 1442695041)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function hash3(x, y, z, seed = 31) {
  let h = (
    Math.imul(x | 0, 374761393) ^
    Math.imul(y | 0, 668265263) ^
    Math.imul(z | 0, 2147483647) ^
    Math.imul(seed | 0, 1442695041)
  ) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mixHex(a, b, t) {
  const k = clamp(t, 0, 1);
  const ar = (a >>> 16) & 255;
  const ag = (a >>> 8) & 255;
  const ab = a & 255;
  const br = (b >>> 16) & 255;
  const bg = (b >>> 8) & 255;
  const bb = b & 255;
  return (
    (Math.round(ar + (br - ar) * k) << 16) |
    (Math.round(ag + (bg - ag) * k) << 8) |
    Math.round(ab + (bb - ab) * k)
  ) >>> 0;
}

function shadeHex(hex, mul) {
  const r = clamp(Math.round(((hex >>> 16) & 255) * mul), 0, 240);
  const g = clamp(Math.round(((hex >>> 8) & 255) * mul), 0, 240);
  const b = clamp(Math.round((hex & 255) * mul), 0, 240);
  return ((r << 16) | (g << 8) | b) >>> 0;
}

function evalCol(c, x, y, z, t = 0) {
  return typeof c === 'function' ? c(x, y, z, t) : c;
}

function octagonMetric(dx, dz) {
  const ax = Math.abs(dx);
  const az = Math.abs(dz);
  return Math.max(ax, az, (ax + az) * 0.70710678);
}

function makeHelpers(g) {
  const set = (x, y, z, col, mat, t = 0) => {
    const ix = Math.round(x);
    const iy = Math.round(y);
    const iz = Math.round(z);
    if (g.inBounds(ix, iy, iz)) {
      g.set(ix, iy, iz, evalCol(col, ix, iy, iz, t), mat);
    }
  };

  const disc = (cx, y, cz, r, col, mat, innerR = -1) => {
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        if (d <= r + 0.15 && d >= innerR) {
          set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  };

  const octLayer = (cx, y, cz, r, col, mat, innerR = -1) => {
    const ir = Math.ceil(r + 0.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = octagonMetric(dx, dz);
        if (d <= r + 0.12 && d >= innerR) {
          set(cx + dx, y, cz + dz, col, mat);
        }
      }
    }
  };

  const beam = (p0, p1, r0, r1, col, mat) => {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    const steps = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)) * 2.0));
    let prev = null;
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps;
      const px = p0[0] + dx * t;
      const py = p0[1] + dy * t;
      const pz = p0[2] + dz * t;
      const r = lerp(r0, r1, t);
      const cur = [Math.round(px), Math.round(py), Math.round(pz)];
      if (prev && r < 1.35) {
        let [qx, qy, qz] = prev;
        while (qx !== cur[0] || qy !== cur[1] || qz !== cur[2]) {
          if (qx !== cur[0]) qx += Math.sign(cur[0] - qx);
          else if (qy !== cur[1]) qy += Math.sign(cur[1] - qy);
          else if (qz !== cur[2]) qz += Math.sign(cur[2] - qz);
          set(qx, qy, qz, col, mat, t);
        }
      }
      if (r <= 0.55) {
        set(cur[0], cur[1], cur[2], col, mat, t);
      } else {
        const ir = Math.ceil(r + 0.3);
        for (let oy = -ir; oy <= ir; oy += 1) {
          for (let oz = -ir; oz <= ir; oz += 1) {
            for (let ox = -ir; ox <= ir; ox += 1) {
              if (Math.hypot(ox, oy, oz) <= r + 0.14) {
                set(cur[0] + ox, cur[1] + oy, cur[2] + oz, col, mat, t);
              }
            }
          }
        }
      }
      prev = cur;
    }
  };

  const sphere = (cx, cy, cz, rx, ry, rz, col, mat) => {
    const ix = Math.ceil(rx + 0.5);
    const iy = Math.ceil(ry + 0.5);
    const iz = Math.ceil(rz + 0.5);
    for (let dy = -iy; dy <= iy; dy += 1) {
      for (let dz = -iz; dz <= iz; dz += 1) {
        for (let dx = -ix; dx <= ix; dx += 1) {
          const val = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry) + (dz * dz) / (rz * rz);
          if (val <= 1.02) {
            set(cx + dx, cy + dy, cz + dz, col, mat);
          }
        }
      }
    }
  };

  const connectedRing = (cx, cy, cz, r, uAxis, vAxis, col, mat, rBrush = 0, segs = 40) => {
    const pts = [];
    for (let i = 0; i <= segs; i += 1) {
      const a = (i / segs) * Math.PI * 2;
      const ca = Math.cos(a) * r;
      const sa = Math.sin(a) * r;
      pts.push([
        Math.round(cx + uAxis[0] * ca + vAxis[0] * sa),
        Math.round(cy + uAxis[1] * ca + vAxis[1] * sa),
        Math.round(cz + uAxis[2] * ca + vAxis[2] * sa),
      ]);
    }
    strand(g, pts, col, rBrush, mat);
  };

  return { set, disc, octLayer, beam, sphere, connectedRing };
}

function countOccupiedCells(g) {
  let n = 0;
  const cells = g.cells;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] !== 0) n += 1;
  }
  return n;
}

function buildGrid() {
  const dimX = 76;
  const dimY = 108;
  const dimZ = 76;
  const cx = 38;
  const cz = 38;

  const g = new VoxelCraftGrid(dimX, dimY, dimZ, {
    voxelSizeMeters: VOXEL_SIZE_METERS,
    materialKeys: MATERIAL_KEYS,
  });
  const { set, disc, octLayer, beam, sphere, connectedRing } = makeHelpers(g);

  // Palettes (all RGB channels kept comfortably <= 0xf0 to avoid blowouts)
  const limeXZ = paint('ashlar', 0xc9c3b6, { plane: 'xz', blockW: 9, blockD: 9, variance: 0.06 });
  const limeXY = paint('ashlar', 0xd0cabd, { plane: 'xy', courseH: 5, blockW: 10, variance: 0.06 });
  const limeTrim = paint('ashlar', 0xded8ca, { plane: 'xz', blockW: 7, blockD: 7, variance: 0.05 });
  const slatePlinth = paint('ashlar', 0x454952, { plane: 'xz', blockW: 8, blockD: 8, variance: 0.07 });
  const slateWall = paint('ashlar', 0x3b3f48, { plane: 'xy', courseH: 4, blockW: 8, variance: 0.06 });
  const brass = paint('metal', 0xc2933a, { variance: 0.06 });
  const brassBright = paint('metal', 0xdcb252, { variance: 0.05 });
  const brassDeep = paint('metal', 0x8b6524, { variance: 0.06 });
  const silverRim = paint('metal', 0xadb8c4, { variance: 0.05 });
  const silverLight = paint('metal', 0xc8d2dc, { variance: 0.04 });
  const forgedIron = paint('metal', 0x323740, { variance: 0.06 });
  const sapphireGlass = paint('glaze', 0x2662b8, { variance: 0.07 });
  const prismCore = (x, y, z) => {
    const n = hash3(x, y, z, 73);
    if (n > 0.72) return 0x9ce2ff;
    if (n > 0.34) return 0x3ca4ff;
    return 0x165ce0;
  };
  const runeGlow = (x, y, z) => {
    const pulse = (Math.sin(y * 0.45 + x * 0.25) + 1) * 0.5;
    return mixHex(0x1f72ec, 0x82d8ff, pulse * 0.7 + hash3(x, y, z, 113) * 0.3);
  };
  const mirrorPlateCol = (u, v) => {
    // Smooth diagonal specular sheen across polished silver-glaze mirror plate
    const diag = (u * 0.62 + v * 0.78) / 18;
    const rad = Math.hypot(u, v) / 19;
    const bandA = Math.exp(-Math.pow((diag - 0.32) * 3.1, 2));
    const bandB = Math.exp(-Math.pow((diag + 0.38) * 3.8, 2));
    let c = mixHex(0x7086a0, 0xb8cbe0, clamp(0.45 + diag * 0.38 - rad * 0.2, 0, 1));
    c = mixHex(c, 0xdfebf5, clamp(bandA * 0.85, 0, 0.92));
    c = mixHex(c, 0x4e6480, clamp(bandB * 0.55 + Math.max(0, rad - 0.78) * 1.4, 0, 0.72));
    return c;
  };

  // =========================================================================
  // 1. Stepped Octagonal Astral White-Limestone Pedestal Base (y = 0..15)
  // =========================================================================
  // Grounded dark slate base footing (y = 0..3 -> 1.75m span + cardinal toes -> 1.80m)
  for (let y = 0; y <= 3; y += 1) {
    const r = y <= 1 ? 34.5 : 33.0;
    octLayer(cx, y, cz, r, (x, yy, z) => (
      octagonMetric(x - cx, z - cz) > r - 2.6 ? slateWall(x, yy, z) : slatePlinth(x, yy, z)
    ), 'stone');
  }
  // 4 projecting cardinal stepped limestone anchor toes touching y = 0 (footprint = 1.80m x 1.80m)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    const px = -uz;
    const pz = ux;
    for (let y = 0; y <= 5; y += 1) {
      const len = y <= 2 ? 36 : (y <= 3 ? 34 : 31);
      const halfW = y <= 2 ? 6 : 5;
      for (let d = 24; d <= len; d += 1) {
        for (let w = -halfW; w <= halfW; w += 1) {
          const isTrim = Math.abs(w) === halfW || d === len;
          set(
            cx + ux * d + px * w,
            y,
            cz + uz * d + pz * w,
            isTrim && y >= 2 ? limeTrim : slatePlinth,
            isTrim && y >= 2 ? 'ashlar' : 'stone'
          );
        }
      }
    }
    // Bronze wedge alignment arrow inset on top of each cardinal toe
    for (let s = 0; s <= 5; s += 1) {
      const d = 28 + s;
      const hw = Math.max(0, Math.round((5 - s) * 0.55));
      for (let w = -hw; w <= hw; w += 1) {
        set(cx + ux * d + px * w, 5, cz + uz * d + pz * w, i === 1 ? runeGlow : brassBright, i === 1 ? 'emissive_rune' : 'brass');
      }
    }
  }

  // Second dressed Astral white-limestone octagonal terrace (y = 4..9, r = 29 -> 27.5)
  for (let y = 4; y <= 9; y += 1) {
    const r = y <= 5 ? 29.0 : (y <= 8 ? 27.6 : 28.4);
    octLayer(cx, y, cz, r, (x, yy, z) => {
      const dx = x - cx;
      const dz = z - cz;
      const ang = Math.atan2(dz, dx);
      const od = octagonMetric(dx, dz);
      if (yy === 9 && od > r - 2.0) return limeTrim(x, yy, z);
      if (yy >= 6 && yy <= 7 && od > r - 1.4 && Math.abs(Math.sin(ang * 4)) > 0.72) {
        return brassDeep(x, yy, z);
      }
      return yy === 9 ? limeXZ(x, yy, z) : limeXY(x, yy, z);
    }, 'ashlar');
    // Recess crisp shadow reveals in 8 octagonal corners at y = 5..8
    if (y >= 5 && y <= 8) {
      for (let k = 0; k < 8; k += 1) {
        const ka = (k / 8) * Math.PI * 2 + Math.PI / 8;
        set(cx + Math.cos(ka) * 28.1, y, cz + Math.sin(ka) * 28.1, brass, 'brass');
      }
    }
  }

  // Third stepped collar & radial dial-bed ring (y = 10..15)
  for (let y = 10; y <= 15; y += 1) {
    const r = y <= 12 ? 24.0 : (y <= 14 ? 22.8 : 24.2);
    octLayer(cx, y, cz, r, (x, yy, z) => {
      const od = octagonMetric(x - cx, z - cz);
      if (yy === 15 && od >= 22.6) return brassDeep(x, yy, z);
      return yy === 15 ? limeXZ(x, yy, z) : limeXY(x, yy, z);
    }, (y === 15 ? 'ashlar' : 'ashlar'));
  }
  // Thin brass coping ring capping tier 3 edge
  for (let i = 0; i < 64; i += 1) {
    const a = (i / 64) * Math.PI * 2;
    const x = cx + Math.cos(a) * 23.2;
    const z = cz + Math.sin(a) * 23.2;
    set(x, 15, z, brass, 'brass');
    set(x, 14, z, brassDeep, 'brass');
  }

  // =========================================================================
  // 2. Rotating Azimuth Brass Dial Ring, Gear Track & Fluted Drum (y = 16..36)
  // =========================================================================
  // Forged-iron toothed bearing track ring (y = 16..18)
  for (let y = 16; y <= 18; y += 1) {
    disc(cx, y, cz, 21.6, forgedIron, 'forged_metal', 14.5);
  }
  // 16 proud forged-iron spur-gear teeth around the track
  for (let i = 0; i < 16; i += 1) {
    const a = (i / 16) * Math.PI * 2;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    for (let y = 16; y <= 19; y += 1) {
      for (let d = 21; d <= 23.2; d += 1) {
        set(cx + ux * d, y, cz + uz * d, forgedIron, 'forged_metal');
        set(cx + ux * d - uz * 0.8, y, cz + uz * d + ux * 0.8, forgedIron, 'forged_metal');
      }
    }
  }

  // Heavy rotating Brass Azimuth Ring (y = 19..24, inner r=17, outer r=24)
  for (let y = 19; y <= 24; y += 1) {
    const rOut = y === 21 || y === 22 ? 24.4 : 23.6;
    disc(cx, y, cz, rOut, (x, yy, z) => {
      const dx = x - cx;
      const dz = z - cz;
      const ang = Math.atan2(dz, dx);
      if (yy === 24 && Math.hypot(dx, dz) > 20.5) {
        const tick = Math.abs(Math.sin(ang * 12));
        return tick > 0.92 ? slatePlinth(x, yy, z) : brassBright(x, yy, z);
      }
      if (yy === 19 || yy === 23) return brassDeep(x, yy, z);
      return brass(x, yy, z);
    }, 'brass', 16.2);
  }
  // 24 crisp raised brass azimuth degree markers + 4 cardinal vernier pointer tabs
  for (let i = 0; i < 24; i += 1) {
    const a = (i / 24) * Math.PI * 2;
    const isCard = i % 6 === 0;
    const isDiag = i % 3 === 0;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    if (isCard) {
      // Cardinal brass vernier bracket with glowing sapphire alignment pip
      beam([cx + ux * 22, 22, cz + uz * 22], [cx + ux * 27.5, 22, cz + uz * 27.5], 1.7, 1.3, brassBright, 'brass');
      set(cx + ux * 26.5, 24, cz + uz * 26.5, runeGlow, 'emissive_rune');
      set(cx + ux * 25.5, 24, cz + uz * 25.5, runeGlow, 'emissive_rune');
    } else if (isDiag) {
      set(cx + ux * 24.5, 22, cz + uz * 24.5, brassBright, 'brass');
      set(cx + ux * 24.5, 23, cz + uz * 24.5, brassBright, 'brass');
    }
    set(cx + ux * 22.8, 25, cz + uz * 22.8, isCard ? brassBright : brassDeep, 'brass');
  }

  // Twin opposed ergonomic Brass Hand-Spur Turning Handles (x = ±25..31)
  for (const sx of [-1, 1]) {
    beam([cx + sx * 23, 21.5, cz], [cx + sx * 30.5, 23, cz], 1.8, 1.5, forgedIron, 'forged_metal');
    sphere(cx + sx * 31, 23.2, cz, 2.5, 2.5, 2.5, brassBright, 'brass');
    sphere(cx + sx * 26.5, 22.2, cz, 2.0, 2.0, 2.0, brassDeep, 'brass');
  }

  // Front-right pinion gear housing meshing directly into the azimuth track (grounded to y = 6!)
  const gx = cx + 19;
  const gz = cz + 18;
  beam([gx, 6, gz], [gx, 21, gz], 2.8, 2.4, slateWall, 'stone');
  beam([gx, 10, gz], [cx + 15, 10, cz + 14], 2.2, 2.2, slateWall, 'stone');
  disc(gx, 18, gz, 3.8, forgedIron, 'forged_metal');
  disc(gx, 19, gz, 3.8, forgedIron, 'forged_metal');
  sphere(gx, 22, gz, 2.4, 2.2, 2.4, brassBright, 'brass');
  // Horizontal drive shaft stub connecting pinion into brass azimuth teeth
  beam([gx, 18, gz], [cx + 16, 18, cz + 15], 1.4, 1.4, brass, 'brass');

  // Fluted Astral white-limestone central drum rising from azimuth center (y = 16..36)
  for (let y = 16; y <= 36; y += 1) {
    const t = (y - 16) / 20;
    const baseR = t < 0.2 ? 17.5 - t * 10 : (t > 0.8 ? 15.5 + (t - 0.8) * 18 : 15.5 - Math.sin(t * Math.PI) * 1.1);
    const ir = Math.ceil(baseR + 1.5);
    for (let dz = -ir; dz <= ir; dz += 1) {
      for (let dx = -ir; dx <= ir; dx += 1) {
        const d = Math.hypot(dx, dz);
        const ang = Math.atan2(dz, dx);
        const flute = t >= 0.15 && t <= 0.85 ? Math.cos(ang * 8) * 0.75 : 0;
        if (d <= baseR + flute) {
          const isBrassBand = y === 26 || y === 33;
          set(cx + dx, y, cz + dz, isBrassBand ? brassBright : limeXY, isBrassBand ? 'brass' : 'ashlar');
        }
      }
    }
  }
  // 4 recessed glowing sapphire vertical rune slits embedded on drum cardinals (2 vox wide for LOD1!)
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const ux = Math.cos(a);
    const uz = Math.sin(a);
    const px = -uz;
    const pz = ux;
    for (let y = 25; y <= 32; y += 1) {
      for (let w = -1; w <= 1; w += 1) {
        const isSlit = w === 0 || (y >= 27 && y <= 30 && Math.abs(w) <= 0.6);
        set(
          cx + ux * 14.8 + px * w,
          y,
          cz + uz * 14.8 + pz * w,
          isSlit ? runeGlow : brassDeep,
          isSlit ? 'emissive_rune' : 'brass'
        );
      }
    }
  }

  // Molded stone & brass turntable platform cap (y = 35..38)
  disc(cx, 35, cz, 19.2, limeTrim, 'ashlar');
  disc(cx, 36, cz, 19.8, brass, 'brass');
  disc(cx, 37, cz, 18.2, forgedIron, 'forged_metal');
  disc(cx, 38, cz, 11.2, forgedIron, 'forged_metal');
  // 8 brass flange bolts ringing turntable edge
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    set(cx + Math.cos(a) * 16.5, 38, cz + Math.sin(a) * 16.5, brassBright, 'brass');
    set(cx + Math.cos(a) * 16.5, 37, cz + Math.sin(a) * 16.5, brassBright, 'brass');
  }

  // =========================================================================
  // 3. Twin Swept Brass-and-Limestone Mirror Yoke Cradle (y = 37..72)
  // =========================================================================
  const pivotY = 67;
  // Central heavy yoke saddle hub anchored firmly into turntable cap
  sphere(cx, 39.5, cz, 9.5, 3.8, 7.5, forgedIron, 'forged_metal');
  for (const sx of [-1, 1]) {
    // Sweeping parabolic double-rib yoke arm rising to trunnion bearing at (cx + sx*24, pivotY, cz)
    const armSteps = 34;
    for (let i = 0; i <= armSteps; i += 1) {
      const t = i / armSteps;
      const ax = cx + sx * (7 + Math.pow(t, 0.62) * 17.2);
      const ay = 39 + Math.pow(t, 1.18) * (pivotY - 39);
      const az = cz;
      // Outer carved brass arc clad over limestone core + inner dark iron stiffener
      sphere(ax, ay, az, 2.7 - t * 0.4, 2.8 - t * 0.4, 3.8 - t * 0.6, brass, 'brass');
      if (t > 0.12 && t < 0.88) {
        sphere(ax - sx * 1.4, ay + 0.3, az, 1.8, 2.0, 2.5, limeTrim, 'ashlar');
      }
      if (Math.round(i) % 7 === 0 && t < 0.9) {
        sphere(ax + sx * 1.6, ay, az, 1.5, 1.5, 4.1, brassBright, 'brass');
      }
    }
    // Lower diagonal buttress brace tying yoke arm shoulder to drum edge
    beam([cx + sx * 13, 36, cz], [cx + sx * 19, 49, cz], 2.2, 1.8, forgedIron, 'forged_metal');

    // Heavy trunnion elevation bearing pillow block at mirror axis (x = ±24, y = pivotY)
    sphere(cx + sx * 24, pivotY, cz, 3.4, 4.8, 4.8, brassDeep, 'brass');
    beam([cx + sx * 20, pivotY, cz], [cx + sx * 28, pivotY, cz], 2.2, 2.2, forgedIron, 'forged_metal');
    sphere(cx + sx * 28.2, pivotY, cz, 2.4, 2.4, 2.4, brassBright, 'brass');
  }

  // Right (+X) brass semicircular elevation protractor quadrant arc (spoked into trunnion hub!)
  connectedRing(cx + 26, pivotY, cz, 10.5, [0, 1, 0], [0, 0, 1], brassBright, 'brass', 0.9, 28);
  for (const ang of [-Math.PI / 2, -Math.PI / 4, 0, Math.PI / 4, Math.PI / 2, Math.PI]) {
    beam(
      [cx + 26, pivotY, cz],
      [cx + 26, pivotY + Math.cos(ang) * 10.2, cz + Math.sin(ang) * 10.2],
      0.95,
      0.9,
      forgedIron,
      'forged_metal'
    );
  }
  beam([cx + 24, pivotY, cz], [cx + 26, pivotY, cz], 2.2, 2.2, brassDeep, 'brass');
  // Left (-X) spoked bronze elevation hand-knob wheel
  connectedRing(cx - 29.5, pivotY, cz, 6.2, [0, 1, 0], [0, 0, 1], brass, 'brass', 0.9, 22);
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    beam(
      [cx - 29.5, pivotY, cz],
      [cx - 29.5, pivotY + Math.cos(a) * 6, cz + Math.sin(a) * 6],
      0.85,
      0.85,
      forgedIron,
      'forged_metal'
    );
  }
  sphere(cx - 29.5, pivotY, cz, 1.6, 2.0, 2.0, brassBright, 'brass');

  // =========================================================================
  // 4. Angled Octagonal Silver-Glaze Mirror Plate & Sapphire Prism Facets
  // =========================================================================
  // Tilt backward ~22 deg around X axis so mirror face catches sky & player sightline (+Z, +Y)
  const tilt = -22 * (Math.PI / 180);
  const cosT = Math.cos(tilt);
  const sinT = Math.sin(tilt);
  const toWorld = (u, v, w) => [
    cx + u,
    pivotY + v * cosT - w * sinT,
    cz + v * sinT + w * cosT,
  ];

  // Inverse-transform every integer voxel inside the tilted mirror bounding volume into
  // mirror-local (u, v, w) space so tilted silver-glaze faces have ZERO banding or rear bleed!
  const R_OUT = 23.2;
  const R_BEZEL = 19.6;
  const R_MIRROR = 17.6;

  for (let y = Math.max(0, pivotY - 28); y <= Math.min(g.dimY - 1, pivotY + 28); y += 1) {
    const dy = y - pivotY;
    for (let z = Math.max(0, cz - 18); z <= Math.min(g.dimZ - 1, cz + 18); z += 1) {
      const dz = z - cz;
      // Inverse rotation by tilt around X
      const v = dy * cosT + dz * sinT;
      const w = -dy * sinT + dz * cosT;
      if (w < -4.2 || w > 3.1) continue;
      if (Math.abs(v) > R_OUT + 0.6) continue;
      for (let u = -24; u <= 24; u += 1) {
        const oct = octagonMetric(u, v);
        if (oct > R_OUT) continue;
        const x = cx + u;
        if (oct <= R_MIRROR) {
          if (w >= -0.4 && w <= 1.35) {
            // Smooth front polished silver-glaze mirror plate (zero bleed-through!)
            const mCol = mirrorPlateCol(u, v);
            set(x, y, z, oct >= R_MIRROR - 1.1 ? silverLight : mCol, oct >= R_MIRROR - 1.1 ? 'metal' : 'glaze');
          } else if (w >= -1.8 && w < -0.4) {
            set(x, y, z, silverRim, 'metal');
          } else if (w >= -4.2 && w < -1.8) {
            const ang = Math.atan2(v, u);
            const isSunRib = Math.abs(Math.sin(ang * 4)) < 0.14 && oct > 5.0;
            const isRearRing = Math.abs(oct - 12.2) < 1.35;
            if (w < -2.9) {
              set(x, y, z, (isSunRib || isRearRing) ? brassDeep : slateWall, (isSunRib || isRearRing) ? 'brass' : 'stone');
            } else {
              set(x, y, z, forgedIron, 'forged_metal');
            }
          }
        } else {
          // Stepped chamfered octagonal bezel frame
          const isOuterLip = oct >= R_OUT - 1.5;
          const isMidChannel = oct >= R_BEZEL + 0.7 && oct <= R_OUT - 1.8;
          if (w >= -3.8 && w <= 2.8) {
            if (w > 1.2 && isMidChannel) {
              set(x, y, z, brassBright, 'brass');
            } else if (isOuterLip) {
              set(x, y, z, w < -1.0 ? forgedIron : brassDeep, w < -1.0 ? 'forged_metal' : 'brass');
            } else if (oct <= R_BEZEL) {
              set(x, y, z, silverRim, 'metal');
            } else {
              set(x, y, z, limeTrim, 'ashlar');
            }
          }
        }
      }
    }
  }

  // Rear counterweight sunburst hub boss + sapphire rear collimator gem (great rear-view detail!)
  const [rearBossX, rearBossY, rearBossZ] = toWorld(0, 0, -5.2);
  sphere(rearBossX, rearBossY, rearBossZ, 6.2, 6.2, 3.0, brassDeep, 'brass');
  const [rearGemX, rearGemY, rearGemZ] = toWorld(0, 0, -7.2);
  sphere(rearGemX, rearGemY, rearGemZ, 3.2, 3.2, 2.2, runeGlow, 'emissive_rune');
  // Connect mirror sides firmly into trunnion axles along x = ±22..25
  for (const sx of [-1, 1]) {
    beam([cx + sx * 18, pivotY, cz], [cx + sx * 25, pivotY, cz], 2.6, 2.4, forgedIron, 'forged_metal');
    const [cxp, cyp, czp] = toWorld(sx * 21.5, 0, 0);
    sphere(cxp, cyp, czp, 3.0, 4.0, 3.8, brassBright, 'brass');
  }

  // 8 Glowing Sapphire Prism Facet Clusters edging the octagon bezel corners!
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const isTop = Math.sin(a) > 0.8;
    const pu = Math.cos(a) * 21.2;
    const pv = Math.sin(a) * 21.2;
    const [pBaseX, pBaseY, pBaseZ] = toWorld(pu, pv, 0.2);
    const [pTipX, pTipY, pTipZ] = toWorld(Math.cos(a) * (isTop ? 24.5 : 24.8), Math.sin(a) * (isTop ? 24.5 : 24.8), 2.8);
    // Brass claw bezel collar holding each prism crystal securely onto frame
    sphere(pBaseX, pBaseY, pBaseZ, 2.6, 2.6, 2.6, brassBright, 'brass');
    // Multi-layered glowing sapphire prism facet core + translucent glass outer bevel
    beam([pBaseX, pBaseY, pBaseZ], [pTipX, pTipY, pTipZ], 2.2, 1.3, prismCore, 'emissive_rune');
    const [pGlassX, pGlassY, pGlassZ] = toWorld(Math.cos(a) * 25.4, Math.sin(a) * 25.4, 3.1);
    sphere(pGlassX, pGlassY, pGlassZ, 1.6, 1.6, 1.5, sapphireGlass, 'glass');
  }

  // Additional 4 cardinal sapphire inlay bevel strips along top/bottom/left/right frame edges
  for (let i = 0; i < 4; i += 1) {
    const a = (i / 4) * Math.PI * 2;
    const cu = Math.cos(a);
    const cv = Math.sin(a);
    const tu = -cv;
    const tv = cu;
    for (let s = -6; s <= 6; s += 1) {
      const [sx, sy, sz] = toWorld(cu * 20.8 + tu * s, cv * 20.8 + tv * s, 2.5);
      set(sx, sy, sz, runeGlow, 'emissive_rune');
      const [sx2, sy2, sz2] = toWorld(cu * 20.8 + tu * s, cv * 20.8 + tv * s, 1.9);
      set(sx2, sy2, sz2, sapphireGlass, 'glass');
    }
  }

  // Crowning Astral Apex Prism Spire + Brass Sighting Ring (tops out cleanly at ~2.60m!)
  const [crownBaseX, crownBaseY, crownBaseZ] = toWorld(0, 22.8, 0.2);
  const [crownMidX, crownMidY, crownMidZ] = toWorld(0, 29.0, 0.8);
  const [crownTipX, crownTipY, crownTipZ] = toWorld(0, 35.5, 1.4);
  sphere(crownBaseX, crownBaseY, crownBaseZ, 4.2, 3.0, 3.6, brassBright, 'brass');
  beam([crownBaseX, crownBaseY, crownBaseZ], [crownMidX, crownMidY, crownMidZ], 2.5, 1.9, forgedIron, 'forged_metal');
  beam([crownMidX, crownMidY, crownMidZ], [crownTipX, Math.min(103, crownTipY), crownTipZ], 2.4, 1.0, prismCore, 'emissive_rune');
  sphere(crownMidX, crownMidY, crownMidZ, 3.2, 3.4, 2.8, sapphireGlass, 'glass');
  sphere(crownMidX, crownMidY, crownMidZ, 2.1, 2.5, 2.1, runeGlow, 'emissive_rune');

  // Slender forward brass optical sighting ring on upper mirror lip
  const [sightBaseX, sightBaseY, sightBaseZ] = toWorld(0, 17.5, 2.6);
  const [sightCtrX, sightCtrY, sightCtrZ] = toWorld(0, 17.5, 6.2);
  beam([sightBaseX, sightBaseY, sightBaseZ], [sightCtrX, sightCtrY, sightCtrZ], 1.1, 1.0, brassBright, 'brass');
  connectedRing(sightCtrX, sightCtrY, sightCtrZ, 2.5, [1, 0, 0], [0, cosT, sinT], brassBright, 'brass', 0.65, 18);

  return g;
}

export function buildVisual(ctx = {}) {
  const g = buildGrid();
  const before = countOccupiedCells(g);
  const pruneRes = g.pruneFloatingVoxels({ policy: 'ground' });
  const after = countOccupiedCells(g);
  const rawPruned = Math.max(0, typeof pruneRes === 'number' ? pruneRes : (pruneRes?.pruned ?? (before - after)));
  const handle = finish(entryId, g, ctx, {
    rawPruned,
    droppedVoxels: rawPruned,
    pruneStats: { pruned: rawPruned, before, after },
    occupiedVoxels: after,
  });
  if (handle?.object3D?.userData) {
    handle.object3D.userData.rawPruned = rawPruned;
    handle.object3D.userData.droppedVoxels = rawPruned;
    handle.object3D.userData.occupiedVoxels = after;
  }
  return handle;
}

export const build = buildVisual;
export default { entryId, VOXEL_SIZE_METERS, MATERIAL_KEYS, buildVisual, build };
