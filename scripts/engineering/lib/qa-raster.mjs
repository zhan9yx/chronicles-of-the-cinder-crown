/**
 * @file scripts/engineering/lib/qa-raster.mjs
 * Shared pure-Node software rasterizer for headless asset QA sheets: camera
 * fitting, a y=0 locked ground plane with contact shadow, SSAA triangle
 * rasterization, a 5x7 pixel font, and a zero-dependency PNG encoder.
 *
 * Used by `render-creature-motion-filmstrip.mjs` and `render-garment-fit-sheet.mjs`.
 * No GPU, window, browser, or Python dependency, so it runs in cloud sandboxes.
 */

import { deflateSync } from 'node:zlib';

// ============================================================================
// 6. Fast CPU Rasterizer with Fixed y=0 Ground Plane & Contact Shadow
// ============================================================================

export function buildCameraBasis(azimuthDeg, elevationDeg) {
  const az = (azimuthDeg * Math.PI) / 180;
  const el = (elevationDeg * Math.PI) / 180;
  const cosEl = Math.cos(el);
  const toCamX = Math.sin(az) * cosEl;
  const toCamY = Math.sin(el);
  const toCamZ = Math.cos(az) * cosEl;
  const fwdX = -toCamX, fwdY = -toCamY, fwdZ = -toCamZ;
  let rx = -fwdZ, rz = fwdX;
  const rLen = Math.hypot(rx, rz) || 1;
  rx /= rLen; rz /= rLen;
  const ux = -rz * fwdY;
  const uy = rz * fwdX - rx * fwdZ;
  const uz = rx * fwdY;
  return {
    toCam: [toCamX, toCamY, toCamZ],
    fwd: [fwdX, fwdY, fwdZ],
    right: [rx, 0, rz],
    up: [ux, uy, uz],
  };
}

export function fitCameraToBounds(bounds, azimuthDeg, elevationDeg, options = {}) {
  const fovDeg = options.fovDeg ?? 32;
  const fill = options.fill ?? 0.78;
  const tanHalf = Math.tan((fovDeg * Math.PI) / 360);
  const basis = buildCameraBasis(azimuthDeg, elevationDeg);

  // Include y=0 in bounds so ground line is always framed consistently.
  // Close-up crops pass `includeGround: false` to frame only the region.
  const includeGround = options.includeGround !== false;
  const minY = includeGround ? Math.min(bounds.minY, -0.02) : bounds.minY;
  const maxY = includeGround ? Math.max(bounds.maxY, 0.2) : Math.max(bounds.maxY, bounds.minY + 0.01);
  const cx = (bounds.minX + bounds.maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  const cz = (bounds.minZ + bounds.maxZ) * 0.5;

  const [rx, ry, rz] = basis.right;
  const [ux, uy, uz] = basis.up;
  const [tcx, tcy, tcz] = basis.toCam;
  const invFillTan = 1 / (fill * tanHalf);

  let dist = 0.08;
  const xs = [bounds.minX, bounds.maxX];
  const ys = [minY, maxY];
  const zs = [bounds.minZ, bounds.maxZ];
  for (let ix = 0; ix < 2; ix += 1) {
    for (let iy = 0; iy < 2; iy += 1) {
      for (let iz = 0; iz < 2; iz += 1) {
        const dx = xs[ix] - cx;
        const dy = ys[iy] - cy;
        const dz = zs[iz] - cz;
        const projR = Math.abs(dx * rx + dy * ry + dz * rz);
        const projU = Math.abs(dx * ux + dy * uy + dz * uz);
        const along = dx * tcx + dy * tcy + dz * tcz;
        const need = along + Math.max(projR, projU) * invFillTan;
        if (need > dist) dist = need;
      }
    }
  }

  return {
    pos: [cx + tcx * dist, cy + tcy * dist, cz + tcz * dist],
    target: [cx, cy, cz],
    fwd: basis.fwd,
    right: basis.right,
    up: basis.up,
    tanHalfFov: tanHalf,
    near: Math.max(0.01, dist * 0.03),
    dist,
    azimuthDeg,
    elevationDeg,
  };
}

/** Projects a world point into panel pixel coordinates for `camera` (null if behind the near plane). */
export function projectToPanel(camera, panelSize, x, y, z) {
  const [px, py, pz] = camera.pos;
  const [fx, fy, fz] = camera.fwd;
  const [rx, ry, rz] = camera.right;
  const [ux, uy, uz] = camera.up;
  const dx = x - px, dy = y - py, dz = z - pz;
  const cd = dx * fx + dy * fy + dz * fz;
  if (cd < camera.near) return null;
  const half = panelSize * 0.5;
  const scale = half / camera.tanHalfFov;
  return [half + ((dx * rx + dy * ry + dz * rz) / cd) * scale, half - ((dx * ux + dy * uy + dz * uz) / cd) * scale];
}

export function buildFixedGroundShadowMap(mesh, sharedBounds, res = 48) {
  const sizeX = Math.max(0.1, sharedBounds.maxX - sharedBounds.minX);
  const sizeY = Math.max(0.1, sharedBounds.maxY - Math.min(0, sharedBounds.minY));
  const sizeZ = Math.max(0.1, sharedBounds.maxZ - sharedBounds.minZ);
  const pad = Math.max(sizeX, sizeZ) * 0.35 + 0.05;
  const minX = sharedBounds.minX - pad;
  const maxX = sharedBounds.maxX + pad;
  const minZ = sharedBounds.minZ - pad;
  const maxZ = sharedBounds.maxZ + pad;
  const invSpanX = (res - 1) / (maxX - minX);
  const invSpanZ = (res - 1) / (maxZ - minZ);
  const groundY = 0.0; // Strictly locked to world y=0!

  const grid = new Float32Array(res * res);
  const { pos, idx } = mesh;
  const heightScale = 1 / (sizeY * 0.55 + 1e-4);

  for (let t = 0; t < idx.length; t += 3) {
    const a = idx[t] * 3, b = idx[t + 1] * 3, c = idx[t + 2] * 3;
    const x0 = pos[a], y0 = pos[a + 1], z0 = pos[a + 2];
    const x1 = pos[b], y1 = pos[b + 1], z1 = pos[b + 2];
    const x2 = pos[c], y2 = pos[c + 1], z2 = pos[c + 2];
    const avgY = (y0 + y1 + y2) * (1 / 3);
    const weight = 0.25 + 0.75 / (1 + Math.max(0, avgY - groundY) * heightScale);
    const gx0 = Math.max(0, Math.min(res - 1, Math.floor((Math.min(x0, x1, x2) - minX) * invSpanX)));
    const gx1 = Math.max(0, Math.min(res - 1, Math.ceil((Math.max(x0, x1, x2) - minX) * invSpanX)));
    const gz0 = Math.max(0, Math.min(res - 1, Math.floor((Math.min(z0, z1, z2) - minZ) * invSpanZ)));
    const gz1 = Math.max(0, Math.min(res - 1, Math.ceil((Math.max(z0, z1, z2) - minZ) * invSpanZ)));
    for (let gz = gz0; gz <= gz1; gz += 1) {
      const row = gz * res;
      for (let gx = gx0; gx <= gx1; gx += 1) {
        if (weight > grid[row + gx]) grid[row + gx] = weight;
      }
    }
  }

  // Fast 1-pass separable blur
  const tmp = new Float32Array(res * res);
  const r = 2;
  const inv = 1 / (r * 2 + 1);
  for (let z = 0; z < res; z += 1) {
    const row = z * res;
    for (let x = 0; x < res; x += 1) {
      let sum = 0;
      for (let k = -r; k <= r; k += 1) sum += grid[row + Math.max(0, Math.min(res - 1, x + k))];
      tmp[row + x] = sum * inv;
    }
  }
  for (let x = 0; x < res; x += 1) {
    for (let z = 0; z < res; z += 1) {
      let sum = 0;
      for (let k = -r; k <= r; k += 1) sum += tmp[Math.max(0, Math.min(res - 1, z + k)) * res + x];
      grid[z * res + x] = sum * inv;
    }
  }

  return { res, minX, maxX, minZ, maxZ, invSpanX, invSpanZ, grid, groundY };
}

export function softTone(v) {
  if (v <= 0) return 0;
  if (v <= 0.92) return v;
  return 0.92 + 0.08 * Math.tanh((v - 0.92) / 0.24);
}

export class FilmstripRasterizer {
  constructor(panelSize, ssaa = 2) {
    this.panelSize = panelSize;
    this.ssaa = ssaa;
    this.rw = panelSize * ssaa;
    this.rh = panelSize * ssaa;
    this.fb = new Uint8Array(this.rw * this.rh * 4);
    this.zBuf = new Float32Array(this.rw * this.rh);
    this.outPanel = new Uint8Array(panelSize * panelSize * 4);
  }

  renderPanel(mesh, sharedBounds, camera) {
    const { rw, rh, fb, zBuf } = this;
    zBuf.fill(0);
    const shadowMap = buildFixedGroundShadowMap(mesh, sharedBounds);
    this._renderBackdropAndZeroFloor(camera, sharedBounds, shadowMap);
    this._renderMesh(mesh, camera);
    // In side view, draw a crisp horizontal y=0 reference axis hairline at z=0
    if (Math.abs(camera.azimuthDeg - 90) < 1) {
      this._drawGroundAxisLine(camera, sharedBounds);
    }
    return this._downsample();
  }

  _renderBackdropAndZeroFloor(camera, bounds, shadowMap) {
    const { rw, rh, fb } = this;
    const [cx, cy, cz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, , rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const tanH = camera.tanHalfFov;
    const groundY = 0.0;

    const midX = (bounds.minX + bounds.maxX) * 0.5;
    const midZ = (bounds.minZ + bounds.maxZ) * 0.5;
    const span = Math.max(bounds.maxX - bounds.minX, bounds.maxZ - bounds.minZ, 0.4);
    const floorRadius = span * 2.2;
    const floorR2 = floorRadius * floorRadius;
    const invFloorR2 = 1 / floorR2;
    const gridStep = span <= 0.6 ? 0.1 : span <= 2.2 ? 0.25 : 0.5;
    const invGrid = 1 / gridStep;

    const sRes = shadowMap.res;
    const sGrid = shadowMap.grid;
    const sResM1 = sRes - 1;
    const invRh = 1 / rh;
    const invRw = 1 / rw;
    const ndcStepX = 2 * invRw * tanH;

    for (let y = 0; y < rh; y += 1) {
      const vFrac = y * invRh;
      const bgR = 204 + vFrac * 18;
      const bgG = 210 + vFrac * 17;
      const bgB = 220 + vFrac * 14;
      const ndcY = (1 - 2 * (y + 0.5) * invRh) * tanH;
      const rayY = fy + uy * ndcY;
      const rowOff = y * rw * 4;

      const canHit = cy > groundY + 1e-4 && rayY < -1e-4;
      const t = canHit ? (groundY - cy) / rayY : -1;
      if (!canHit || t <= 0 || t > camera.dist * 14) {
        const r8 = bgR | 0, g8 = bgG | 0, b8 = bgB | 0;
        for (let x = 0, idx = rowOff; x < rw; x += 1, idx += 4) {
          fb[idx] = r8; fb[idx + 1] = g8; fb[idx + 2] = b8; fb[idx + 3] = 255;
        }
        continue;
      }

      const ndcX0 = (-1 + invRw) * tanH;
      let hitX = cx + t * (fx + ux * ndcY + rx * ndcX0);
      let hitZ = cz + t * (fz + uz * ndcY + rz * ndcX0);
      const stepX = t * rx * ndcStepX;
      const stepZ = t * rz * ndcStepX;
      const pxW = Math.hypot(stepX, stepZ);
      const lineHalf = Math.max(gridStep * 0.025, pxW * 0.6);

      for (let x = 0, idx = rowOff; x < rw; x += 1, idx += 4) {
        const dx = hitX - midX;
        const dz = hitZ - midZ;
        const distSq = dx * dx + dz * dz;
        if (distSq >= floorR2) {
          fb[idx] = bgR | 0; fb[idx + 1] = bgG | 0; fb[idx + 2] = bgB | 0; fb[idx + 3] = 255;
        } else {
          const radial = 1 - distSq * invFloorR2;
          const alpha = radial * radial;
          let fr = bgR + 12 * alpha;
          let fg = bgG + 12 * alpha;
          let fbC = bgB + 9 * alpha;

          const gx = Math.abs(hitX - Math.round(hitX * invGrid) * gridStep);
          const gz = Math.abs(hitZ - Math.round(hitZ * invGrid) * gridStep);
          const dMin = gx < gz ? gx : gz;
          if (dMin < lineHalf) {
            const isOriginAxis = Math.abs(hitX) < lineHalf * 1.4 || Math.abs(hitZ) < lineHalf * 1.4;
            const k = 1 - (isOriginAxis ? 0.24 : 0.12) * alpha * (1 - dMin / lineHalf);
            fr *= k; fg *= k; fbC *= k;
          }

          if (hitX > shadowMap.minX && hitX < shadowMap.maxX && hitZ > shadowMap.minZ && hitZ < shadowMap.maxZ) {
            const fxS = (hitX - shadowMap.minX) * shadowMap.invSpanX;
            const fzS = (hitZ - shadowMap.minZ) * shadowMap.invSpanZ;
            const ix0 = fxS | 0, iz0 = fzS | 0;
            const ix1 = ix0 < sResM1 ? ix0 + 1 : sResM1;
            const iz1 = iz0 < sResM1 ? iz0 + 1 : sResM1;
            const tx = fxS - ix0, tz = fzS - iz0;
            const r0 = iz0 * sRes, r1 = iz1 * sRes;
            const occ =
              (sGrid[r0 + ix0] * (1 - tx) + sGrid[r0 + ix1] * tx) * (1 - tz) +
              (sGrid[r1 + ix0] * (1 - tx) + sGrid[r1 + ix1] * tx) * tz;
            if (occ > 0.002) {
              const sm = 1 - occ * 0.36;
              fr *= sm; fg *= sm; fbC *= sm * 1.015;
            }
          }
          fb[idx] = fr > 255 ? 255 : fr < 0 ? 0 : fr | 0;
          fb[idx + 1] = fg > 255 ? 255 : fg < 0 ? 0 : fg | 0;
          fb[idx + 2] = fbC > 255 ? 255 : fbC < 0 ? 0 : fbC | 0;
          fb[idx + 3] = 255;
        }
        hitX += stepX;
        hitZ += stepZ;
      }
    }
  }

  _drawGroundAxisLine(camera, bounds) {
    const { rw, rh, fb } = this;
    const [px, py, pz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const projScale = halfH / camera.tanHalfFov;
    const midX = (bounds.minX + bounds.maxX) * 0.5;
    const z0 = bounds.minZ - 0.15;
    const z1 = bounds.maxZ + 0.15;

    const project = (wx, wy, wz) => {
      const dx = wx - px, dy = wy - py, dz = wz - pz;
      const cd = dx * fx + dy * fy + dz * fz;
      if (cd < camera.near) return null;
      const cx = dx * rx + dy * ry + dz * rz;
      const cy = dx * ux + dy * uy + dz * uz;
      return [Math.round(halfW + (cx / cd) * projScale), Math.round(halfH - (cy / cd) * projScale)];
    };
    const p0 = project(midX, 0, z0);
    const p1 = project(midX, 0, z1);
    if (p0 && p1) {
      drawLine(fb, rw, rh, p0[0], p0[1], p1[0], p1[1], 42, 138, 128, 195);
      drawLine(fb, rw, rh, p0[0], p0[1] + 1, p1[0], p1[1] + 1, 42, 138, 128, 120);
    }
  }

  _renderMesh(mesh, camera) {
    const { vertexCount, pos, nrm, col, idx } = mesh;
    const { rw, rh, fb, zBuf } = this;
    const [px, py, pz] = camera.pos;
    const [fx, fy, fz] = camera.fwd;
    const [rx, ry, rz] = camera.right;
    const [ux, uy, uz] = camera.up;
    const near = camera.near;
    const halfW = rw * 0.5;
    const halfH = rh * 0.5;
    const projScale = halfH / camera.tanHalfFov;

    const camD = new Float32Array(vertexCount);
    const scrX = new Float32Array(vertexCount);
    const scrY = new Float32Array(vertexCount);
    const shR = new Float32Array(vertexCount);
    const shG = new Float32Array(vertexCount);
    const shB = new Float32Array(vertexCount);

    let kx = rx * 0.48 - fx * 0.46, ky = 0.74 - fy * 0.46, kz = rz * 0.48 - fz * 0.46;
    const kLen = Math.hypot(kx, ky, kz) || 1;
    kx /= kLen; ky /= kLen; kz /= kLen;
    let lx = -rx * 0.65 - fx * 0.35, ly = 0.45 - fy * 0.35, lz = -rz * 0.65 - fz * 0.35;
    const lLen = Math.hypot(lx, ly, lz) || 1;
    lx /= lLen; ly /= lLen; lz /= lLen;

    for (let i = 0; i < vertexCount; i += 1) {
      const i3 = i * 3;
      const dx = pos[i3] - px, dy = pos[i3 + 1] - py, dz = pos[i3 + 2] - pz;
      const cd = dx * fx + dy * fy + dz * fz;
      camD[i] = cd;
      if (cd >= near) {
        const invD = projScale / cd;
        scrX[i] = halfW + (dx * rx + dy * ry + dz * rz) * invD;
        scrY[i] = halfH - (dx * ux + dy * uy + dz * uz) * invD;
      }
      const nx = nrm[i3], ny = nrm[i3 + 1], nz = nrm[i3 + 2];
      const ndlK = Math.max(0, nx * kx + ny * ky + nz * kz);
      const ndlF = Math.max(0, nx * lx + ny * ly + nz * lz);
      const hemi = 0.5 + 0.5 * ny;
      const light = 0.36 + hemi * 0.22 + ndlK * 0.62 + ndlF * 0.22;
      shR[i] = softTone(col[i3] * light) * 255;
      shG[i] = softTone(col[i3 + 1] * light) * 255;
      shB[i] = softTone(col[i3 + 2] * light) * 255;
    }

    for (let t = 0; t < idx.length; t += 3) {
      const v0 = idx[t], v1 = idx[t + 1], v2 = idx[t + 2];
      const d0 = camD[v0], d1 = camD[v1], d2 = camD[v2];
      if (d0 < near || d1 < near || d2 < near) continue;
      const x0 = scrX[v0], y0 = scrY[v0];
      const x1 = scrX[v1], y1 = scrY[v1];
      const x2 = scrX[v2], y2 = scrY[v2];
      let area = (x1 - x0) * (y2 - y0) - (y1 - y0) * (x2 - x0);
      if (Math.abs(area) < 0.05) continue;

      let ax = x0, ay = y0, aiz = 1 / d0, ar = shR[v0], ag = shG[v0], ab = shB[v0];
      let bx = x1, by = y1, biz = 1 / d1, br = shR[v1], bg = shG[v1], bb = shB[v1];
      let cx2 = x2, cy2 = y2, ciz = 1 / d2, cr = shR[v2], cg = shG[v2], cb = shB[v2];
      if (area < 0) {
        area = -area;
        const tx = bx, ty = by, tiz = biz, tr = br, tg = bg, tb = bb;
        bx = cx2; by = cy2; biz = ciz; br = cr; bg = cg; bb = cb;
        cx2 = tx; cy2 = ty; ciz = tiz; cr = tr; cg = tg; cb = tb;
      }

      const minX = Math.max(0, Math.floor(Math.min(ax, bx, cx2)));
      const maxX = Math.min(rw - 1, Math.ceil(Math.max(ax, bx, cx2)));
      const minY = Math.max(0, Math.floor(Math.min(ay, by, cy2)));
      const maxY = Math.min(rh - 1, Math.ceil(Math.max(ay, by, cy2)));
      if (minX > maxX || minY > maxY) continue;

      const invArea = 1 / area;
      const a01 = ay - by, b01 = bx - ax;
      const a12 = by - cy2, b12 = cx2 - bx;
      const a20 = cy2 - ay, b20 = ax - cx2;
      const sx0 = minX + 0.5, sy0 = minY + 0.5;
      let w0Row = (bx - ax) * (sy0 - ay) - (by - ay) * (sx0 - ax);
      let w1Row = (cx2 - bx) * (sy0 - by) - (cy2 - by) * (sx0 - bx);
      let w2Row = (ax - cx2) * (sy0 - cy2) - (ay - cy2) * (sx0 - cx2);

      for (let py = minY; py <= maxY; py += 1) {
        let w0 = w0Row, w1 = w1Row, w2 = w2Row;
        let pix = py * rw + minX;
        for (let px2 = minX; px2 <= maxX; px2 += 1, pix += 1) {
          if (w0 >= -1e-4 && w1 >= -1e-4 && w2 >= -1e-4) {
            const k0 = w1 * invArea;
            const k1 = w2 * invArea;
            const k2 = w0 * invArea;
            const invZ = k0 * aiz + k1 * biz + k2 * ciz;
            if (invZ > zBuf[pix]) {
              zBuf[pix] = invZ;
              const o4 = pix * 4;
              const rr = k0 * ar + k1 * br + k2 * cr;
              const gg = k0 * ag + k1 * bg + k2 * cg;
              const bb2 = k0 * ab + k1 * bb + k2 * cb;
              fb[o4] = rr > 255 ? 255 : rr < 0 ? 0 : rr | 0;
              fb[o4 + 1] = gg > 255 ? 255 : gg < 0 ? 0 : gg | 0;
              fb[o4 + 2] = bb2 > 255 ? 255 : bb2 < 0 ? 0 : bb2 | 0;
              fb[o4 + 3] = 255;
            }
          }
          w0 += a01; w1 += a12; w2 += a20;
        }
        w0Row += b01; w1Row += b12; w2Row += b20;
      }
    }
  }

  _downsample() {
    const { panelSize, ssaa, rw, fb, outPanel } = this;
    if (ssaa === 1) {
      outPanel.set(fb);
      return outPanel;
    }
    const rowStride = rw * 4;
    for (let y = 0; y < panelSize; y += 1) {
      const r0 = y * 2 * rowStride;
      const r1 = r0 + rowStride;
      let dst = y * panelSize * 4;
      for (let x = 0; x < panelSize; x += 1, dst += 4) {
        const s = x * 8;
        const a0 = r0 + s, a1 = a0 + 4, b0 = r1 + s, b1 = b0 + 4;
        outPanel[dst]     = (fb[a0]     + fb[a1]     + fb[b0]     + fb[b1]     + 2) >> 2;
        outPanel[dst + 1] = (fb[a0 + 1] + fb[a1 + 1] + fb[b0 + 1] + fb[b1 + 1] + 2) >> 2;
        outPanel[dst + 2] = (fb[a0 + 2] + fb[a1 + 2] + fb[b0 + 2] + fb[b1 + 2] + 2) >> 2;
        outPanel[dst + 3] = 255;
      }
    }
    return outPanel;
  }
}

// ============================================================================
// 7. Crisp 5x7 Pixel Font, Primitives & Zero-Dependency PNG Encoder
// ============================================================================

export const FONT_5X7 = {
  ' ': [0, 0, 0, 0, 0, 0, 0],
  '!': [4, 4, 4, 4, 4, 0, 4],
  '#': [10, 31, 10, 10, 31, 10, 0],
  '%': [25, 26, 4, 4, 11, 19, 0],
  '(': [2, 4, 8, 8, 8, 4, 2],
  ')': [8, 4, 2, 2, 2, 4, 8],
  '+': [0, 4, 4, 31, 4, 4, 0],
  '*': [0, 21, 14, 31, 14, 21, 0],
  '<': [2, 4, 8, 16, 8, 4, 2],
  '>': [8, 4, 2, 1, 2, 4, 8],
  '[': [14, 8, 8, 8, 8, 8, 14],
  ']': [14, 2, 2, 2, 2, 2, 14],
  '?': [14, 17, 1, 2, 4, 0, 4],
  "'": [4, 4, 8, 0, 0, 0, 0],
  '&': [12, 18, 20, 8, 21, 18, 13],
  ',': [0, 0, 0, 0, 4, 4, 8],
  '-': [0, 0, 0, 31, 0, 0, 0],
  '.': [0, 0, 0, 0, 0, 12, 12],
  '/': [1, 2, 2, 4, 8, 8, 16],
  '0': [14, 17, 19, 21, 25, 17, 14],
  '1': [4, 12, 4, 4, 4, 4, 14],
  '2': [14, 17, 1, 2, 4, 8, 31],
  '3': [30, 1, 1, 14, 1, 1, 30],
  '4': [2, 6, 10, 18, 31, 2, 2],
  '5': [31, 16, 30, 1, 1, 17, 14],
  '6': [6, 8, 16, 30, 17, 17, 14],
  '7': [31, 1, 2, 4, 8, 8, 8],
  '8': [14, 17, 17, 14, 17, 17, 14],
  '9': [14, 17, 17, 15, 1, 2, 12],
  ':': [0, 4, 4, 0, 4, 4, 0],
  '=': [0, 0, 31, 0, 31, 0, 0],
  '_': [0, 0, 0, 0, 0, 0, 31],
  '|': [4, 4, 4, 4, 4, 4, 4],
  'A': [14, 17, 17, 31, 17, 17, 17],
  'B': [30, 17, 17, 30, 17, 17, 30],
  'C': [14, 17, 16, 16, 16, 17, 14],
  'D': [28, 18, 17, 17, 17, 18, 28],
  'E': [31, 16, 16, 30, 16, 16, 31],
  'F': [31, 16, 16, 30, 16, 16, 16],
  'G': [14, 17, 16, 23, 17, 17, 15],
  'H': [17, 17, 17, 31, 17, 17, 17],
  'I': [14, 4, 4, 4, 4, 4, 14],
  'J': [7, 2, 2, 2, 18, 18, 12],
  'K': [17, 18, 20, 24, 20, 18, 17],
  'L': [16, 16, 16, 16, 16, 16, 31],
  'M': [17, 27, 21, 21, 17, 17, 17],
  'N': [17, 25, 21, 19, 17, 17, 17],
  'O': [14, 17, 17, 17, 17, 17, 14],
  'P': [30, 17, 17, 30, 16, 16, 16],
  'Q': [14, 17, 17, 17, 21, 18, 13],
  'R': [30, 17, 17, 30, 20, 18, 17],
  'S': [15, 16, 16, 14, 1, 1, 30],
  'T': [31, 4, 4, 4, 4, 4, 4],
  'U': [17, 17, 17, 17, 17, 17, 14],
  'V': [17, 17, 17, 17, 17, 10, 4],
  'W': [17, 17, 17, 21, 21, 27, 17],
  'X': [17, 17, 10, 4, 10, 17, 17],
  'Y': [17, 17, 10, 4, 4, 4, 4],
  'Z': [31, 1, 2, 4, 8, 16, 31],
};

export function fillRect(buf, w, h, x, y, rw, rh, r, g, b, a = 255) {
  const x0 = Math.max(0, x | 0), y0 = Math.max(0, y | 0);
  const x1 = Math.min(w, (x + rw) | 0), y1 = Math.min(h, (y + rh) | 0);
  const invA = 255 - a;
  for (let py = y0; py < y1; py += 1) {
    let o = (py * w + x0) * 4;
    for (let px = x0; px < x1; px += 1, o += 4) {
      if (a >= 255) {
        buf[o] = r; buf[o + 1] = g; buf[o + 2] = b; buf[o + 3] = 255;
      } else {
        buf[o]     = (r * a + buf[o]     * invA + 127) >> 8;
        buf[o + 1] = (g * a + buf[o + 1] * invA + 127) >> 8;
        buf[o + 2] = (b * a + buf[o + 2] * invA + 127) >> 8;
        buf[o + 3] = 255;
      }
    }
  }
}

export function drawLine(buf, w, h, x0, y0, x1, y1, r, g, b, a = 255) {
  let dx = Math.abs(x1 - x0), sx = x0 < x1 ? 1 : -1;
  let dy = -Math.abs(y1 - y0), sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  const invA = 255 - a;
  while (true) {
    if (x0 >= 0 && x0 < w && y0 >= 0 && y0 < h) {
      const o = (y0 * w + x0) * 4;
      buf[o]     = (r * a + buf[o]     * invA + 127) >> 8;
      buf[o + 1] = (g * a + buf[o + 1] * invA + 127) >> 8;
      buf[o + 2] = (b * a + buf[o + 2] * invA + 127) >> 8;
      buf[o + 3] = 255;
    }
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}

export function drawText(buf, w, h, x, y, text, scale = 1, r = 240, g = 244, b = 250) {
  const s = String(text || '').toUpperCase();
  let cx = x | 0;
  for (let i = 0; i < s.length; i += 1) {
    const glyph = FONT_5X7[s[i]] || FONT_5X7[' '];
    for (let row = 0; row < 7; row += 1) {
      const bits = glyph[row];
      for (let col = 0; col < 5; col += 1) {
        if ((bits >> (4 - col)) & 1) {
          fillRect(buf, w, h, cx + col * scale, y + row * scale, scale, scale, r, g, b, 255);
        }
      }
    }
    cx += 6 * scale;
  }
}

export function drawBadge(buf, w, h, x, y, text, bg = [20, 26, 36, 210], fg = [238, 244, 252]) {
  const s = String(text || '').toUpperCase();
  const tw = s.length * 6;
  fillRect(buf, w, h, x, y, tw + 8, 13, bg[0], bg[1], bg[2], bg[3] ?? 210);
  drawText(buf, w, h, x + 4, y + 3, s, 1, fg[0], fg[1], fg[2]);
}

export function blitPanel(sheet, sheetW, dstX, dstY, panel, size) {
  for (let y = 0; y < size; y += 1) {
    const srcOff = y * size * 4;
    const dstOff = ((dstY + y) * sheetW + dstX) * 4;
    sheet.set(panel.subarray(srcOff, srcOff + size * 4), dstOff);
  }
}

const CRC_TABLE = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

export function pngChunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, 4, 'ascii');
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

export function encodePngRgba(width, height, rgba) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 6; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y += 1) {
    const rowOff = y * (1 + width * 4);
    raw[rowOff] = 0;
    const srcOff = y * width * 4;
    raw.set(rgba.subarray(srcOff, srcOff + width * 4), rowOff + 1);
  }
  const compressed = deflateSync(raw, { level: 6 });
  return Buffer.concat([
    sig,
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', compressed),
    pngChunk('IEND', Buffer.alloc(0)),
  ]);
}
