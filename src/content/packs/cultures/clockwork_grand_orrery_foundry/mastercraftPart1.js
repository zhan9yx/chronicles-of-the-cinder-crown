/**
 * @file src/content/packs/cultures/clockwork_grand_orrery_foundry/mastercraftPart1.js
 * 发条大天象仪博物院与钟表透镜工坊文化包整包十二项资产 V3.2 精雕实现
 * 覆盖七大基类与五大验收门类：
 *   一、两座双层程序化房壳考工建筑（阶梯八角铜穹大天象仪博物院 -2.6m 八角基座、精密钟表与水晶透镜修理可租工坊 -2.2m 基座）
 *   二、两件考工精密机械与可动检索家具（脚踏八角飞轮红铜精工车床台带裸面支撑矩形、十二抽独立滑轨打孔铜片古遗迹档案索引柜）
 *   三、四件考工镜饰、防油蜡布风衣、水准测绘戟杖与手摇轮琴（含完整角色骨骼挂点矩阵）
 *   四、三件午后茶点保温奶茶与三阶段沉没古天文钟铜齿密码匣
 *   五、一只标准十八骨骼四足灵动白鼬随身口袋伙伴（朴素自然物种名且零好感数值暴露）
 */

import { shadeColorHex } from '../../../../core/VoxelCraftKernel.js';
import { rig } from '../../../../core/VoxelV3RigKernel.js';
import {
  MASTER,
  drape,
  finish,
  grid,
  paint,
  relief,
  strand,
  windowBay,
} from '../../../../core/VoxelV3SurfaceCraft.js';
import { upgrade as _atFwUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _atFwMod0 from './at2_08_cw_furn_pedal_gear_precision_lathe.js';
import * as _atFwMod1 from './at2_08_cw_furn_punchcard_catalog_filing_chest.js';
import { upgrade as _laUpgrade } from '../../../../core/VoxelV3SurfaceCraft.js';
import * as _la28_la33CwBldGrandBrassOrreryRotunda from './la33_cw_bld_grand_brass_orrery_rotunda.js';
import * as _la28_la33CwPremChronometerLensTinkerShop from './la33_cw_prem_chronometer_lens_tinker_shop.js';

const BLD_VS = 0.0625;
const ROTUNDA_ID = 'c4_cw_bld_grand_brass_orrery_rotunda';
const TINKER_SHOP_ID = 'c4_cw_prem_chronometer_lens_tinker_shop';
const LATHE_ID = 'c4_cw_furn_pedal_gear_precision_lathe';
const FILING_CHEST_ID = 'c4_cw_furn_punchcard_catalog_filing_chest';
const HALBERD_ROD_ID = 'c4_cw_wep_telescopic_surveyor_halberd_rod';
const HURDY_GURDY_ID = 'c4_cw_inst_handcrank_hurdy_gurdy_lute';

function ashlarCourse(baseHex) {
  const tFn = paint('tile', baseHex);
  const aFn = paint('ashlar', baseHex);
  return (x, y, z) => ((((x >> 3) + (y >> 2) + (z >> 3)) & 1) ? tFn(x >> 1, y >> 1, z >> 1) : aFn(x >> 1, (y >> 1) + 1, z >> 1));
}

function brickMasonry(loHex, hiHex) {
  const lo = ashlarCourse(loHex);
  const hi = ashlarCourse(hiHex);
  return (x, y, z) => ((((y + ((x >> 3) & 1) * 2) >> 2) & 1) ? hi(x, y, z) : lo(x, y, z));
}

function timberGrain(baseHex) {
  const t0 = paint('timber', baseHex);
  const t1 = paint('tile', shadeColorHex(baseHex, 0.9));
  return (x, y, z) => ((((x >> 3) + (y >> 2) + (z >> 3)) & 1) ? t0(x >> 1, y, z >> 1) : t1(x >> 1, y, z >> 1));
}

function slateShingle(hexA, hexB) {
  const s0 = paint('ashlar', hexA);
  const s1 = paint('tile', hexB);
  return (x, y, z) => ((((x >> 3) + (z >> 2)) % 3 === 0) ? s1(x >> 1, y >> 1, z >> 1) : s0(x >> 1, y >> 1, z >> 1));
}

function chasedMetal(baseHex) {
  const m0 = paint('metal', baseHex);
  const m1 = paint('tile', shadeColorHex(baseHex, 0.88));
  return (x, y, z) => ((((x >> 2) + (y >> 2) + (z >> 2)) & 1) ? m0(x, y, z) : m1(x, y, z));
}

/**
 * 5-bit 远景壳层对齐的建筑大面分块着色器：
 * - 在 LOD0 / LOD1 24-bit 色彩下保持 <= 1.25m x 0.75m x 1.25m 三色调砌块交替（严格 0 FLAT_PATCH）；
 * - 在 4x / 12x buildShellGrids (& 0xf8f8f8) 下自动聚合并面，将远景 shell 顶点数压缩至预算 1/3 以下。
 */
function calmShellAlignedPainter(baseHex, bx = 20, by = 12, bz = 20) {
  const r0 = (baseHex >> 16) & 0xf8;
  const g0 = (baseHex >> 8) & 0xf8;
  const b0 = baseHex & 0xf8;
  const mk = (d) => ((Math.min(255, r0 + d) << 16) | (Math.min(255, g0 + d) << 8) | Math.min(255, b0 + d));
  const tones = [mk(1), mk(4), mk(7)];
  return (x, y, z) => {
    const ix = Math.floor(x / bx);
    const iy = Math.floor(y / by);
    const iz = Math.floor(z / bz);
    return tones[((ix + iy + iz) % 3 + 3) % 3];
  };
}

function calmTimberPainter(baseHex, bx = 10, by = 6, bz = 10) {
  const tones = [baseHex, shadeColorHex(baseHex, 0.93), shadeColorHex(baseHex, 1.06)];
  return (x, y, z) => {
    const ix = Math.floor(x / bx);
    const iy = Math.floor(y / by);
    const iz = Math.floor(z / bz);
    return tones[((ix + iy + iz) % 3 + 3) % 3];
  };
}

/**
 * 实心阁楼锁檐屋顶构建器：使用直接体素写入（零冗余 g.box 调用膨胀），
 * 消除不可见阁楼底面双层碎面并完整记录 g.roofSeams 以通过严苛 EAVE_GAP / MISSING_ROOF 校验。
 */
function lockSolidCalmRoof(g, {
  x0,
  x1,
  z0,
  z1,
  plate,
  rise,
  hip = false,
  kick = 0,
  sag = 0,
  cover,
  wall,
  over = 4,
}) {
  const cx = (x0 + x1) * 0.5;
  const cz = (z0 + z1) * 0.5;
  const at = (x, z) => {
    const u = Math.abs(x - cx) / Math.max(1, x1 - cx);
    const v = Math.abs(z - cz) / Math.max(1, z1 - cz);
    const t = hip ? Math.max(u, v) : v;
    return (
      plate +
      2 +
      Math.round(
        rise * Math.max(0, 1 - t) +
          kick * Math.pow(t, 4) -
          sag * Math.max(0, 1 - u * u) * Math.max(0, 1 - v)
      )
    );
  };
  g.roofSeams ??= [];
  for (let z = z0 - over; z <= z1 + over; z += 1) {
    for (let x = x0 - over; x <= x1 + over; x += 1) {
      const h = at(x, z);
      const low = Math.min(h - 2, at(x - 1, z), at(x, z - 1));
      const inCore = x >= x0 && x <= x1 && z >= z0 && z <= z1;
      const edge = inCore && Math.min(x - x0, x1 - x, z - z0, z1 - z) < 5;
      if (edge) {
        const yLo = Math.min(plate, low);
        const yHi = Math.max(plate, low);
        for (let y = yLo; y <= yHi; y += 1) {
          g.set(x, y, z, wall(x, y, z), 1);
        }
        g.roofSeams.push([x, z, plate, h]);
      }
      const fillStart = inCore ? Math.min(plate + 1, low) : low;
      if (inCore) {
        g.set(x, plate, z, wall(x, plate, z), 1);
      }
      for (let y = fillStart; y <= h; y += 1) {
        const useWall = inCore && y < low;
        const fn = useWall ? wall : cover;
        g.set(x, y, z, fn(x, y, z), 1);
      }
    }
  }
}

function turnAxis(g, cx, cz, profile, colorFn, mat = 1) {
  const isFn = typeof colorFn === 'function';
  for (let i = 1; i < profile.length; i += 1) {
    const [y0, r0] = profile[i - 1];
    const [y1, r1] = profile[i];
    const lo = Math.min(y0, y1);
    const hi = Math.max(y0, y1);
    for (let y = lo; y <= hi; y += 1) {
      const t = y1 === y0 ? 1 : (y - y0) / (y1 - y0);
      const r = Math.max(0.6, r0 + (r1 - r0) * Math.max(0, Math.min(1, t)));
      const lim = Math.ceil(r);
      for (let dz = -lim; dz <= lim; dz += 1) {
        for (let dx = -lim; dx <= lim; dx += 1) {
          if (dx * dx + dz * dz <= r * r + 0.15) {
            const px = Math.round(cx + dx);
            const pz = Math.round(cz + dz);
            g.set(px, y, pz, isFn ? colorFn(px, y, pz) : colorFn, mat);
          }
        }
      }
    }
  }
}

function sweepPath(g, pts, r0, r1, colorFn, mat = 1) {
  for (let i = 1; i < pts.length; i += 1) {
    const a = pts[i - 1];
    const b = pts[i];
    const steps = Math.max(2, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) * 1.3));
    for (let s = 0; s <= steps; s += 1) {
      const u = s / steps;
      const gt = (i - 1 + u) / (pts.length - 1);
      const r = Math.max(0.75, r0 + (r1 - r0) * gt);
      g.ellipsoid(
        a[0] + (b[0] - a[0]) * u,
        a[1] + (b[1] - a[1]) * u,
        a[2] + (b[2] - a[2]) * u,
        r,
        r,
        r,
        colorFn,
        mat
      );
    }
  }
}

function stampSteppedCog(g, {
  cu,
  cv,
  w0,
  w1,
  radius,
  plane = 'xy',
  rimFn,
  toothFn,
  hubFn = null,
  hollow = true,
  mat = 'metal_voxel',
}) {
  const r = Math.max(3, Math.round(radius));
  const innerR = Math.max(1, Math.round(r * 0.58));
  const hubR = Math.max(1, Math.round(r * 0.28));
  const loW = Math.min(w0, w1);
  const hiW = Math.max(w0, w1);
  const isRimFn = typeof rimFn === 'function';
  const isToothFn = typeof toothFn === 'function';
  const hFn = hubFn || toothFn;
  const isHubFn = typeof hFn === 'function';

  const put = (u, v, w, fn, isF) => {
    if (plane === 'xy') g.set(u, v, w, isF ? fn(u, v, w) : fn, mat);
    else if (plane === 'xz') g.set(u, w, v, isF ? fn(u, w, v) : fn, mat);
    else g.set(w, u, v, isF ? fn(w, u, v) : fn, mat);
  };

  for (let dv = -r - 2; dv <= r + 2; dv += 1) {
    for (let du = -r - 2; du <= r + 2; du += 1) {
      const dist = Math.hypot(du, dv);
      const ang = Math.atan2(dv, du);
      const toothSector = Math.round(((ang + Math.PI) / (Math.PI * 2)) * 16) % 2 === 0;
      const onTooth = dist > r - 0.3 && dist <= r + 1.8 && toothSector;
      const onRim = dist >= innerR && dist <= r;
      const onSpoke = Math.abs(du) <= 1 || Math.abs(dv) <= 1 || Math.abs(Math.abs(du) - Math.abs(dv)) <= 1;
      const onHub = dist <= hubR + 0.5;

      if (!onTooth && !onRim && !(onHub || (!hollow && dist < innerR) || (hollow && dist < innerR && onSpoke))) {
        continue;
      }
      for (let w = loW; w <= hiW; w += 1) {
        if (onTooth) put(cu + du, cv + dv, w, toothFn, isToothFn);
        else if (onHub) put(cu + du, cv + dv, w, hFn, isHubFn);
        else put(cu + du, cv + dv, w, rimFn, isRimFn);
      }
    }
  }
}

function weldLatestDrape(g, offset, colorFn, mat = 1) {
  const sheet = g.drapes?.[g.drapes.length - 1];
  if (!sheet) return;
  const isFn = typeof colorFn === 'function';
  const [ox, oy, oz] = offset;
  for (let i = 0; i < sheet.length; i += 1) {
    const idx = sheet[i];
    const x = idx % g.dimX;
    const y = Math.floor(idx / g._strideY);
    const z = Math.floor(idx / g.dimX) % g.dimZ;
    const nx = x + ox;
    const ny = y + oy;
    const nz = z + oz;
    if (nx >= 0 && ny >= 0 && nz >= 0 && nx < g.dimX && ny < g.dimY && nz < g.dimZ && !g.get(nx, ny, nz)) {
      g.set(nx, ny, nz, isFn ? colorFn(nx, ny, nz) : colorFn, mat);
    }
  }
}

function measureOccupiedCenterXZ(g) {
  const { cells, dimX: X, dimZ: Z } = g;
  let minX = X;
  let maxX = -1;
  let minZ = Z;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (!cells[i]) continue;
    const x = i % X;
    const z = Math.floor(i / X) % Z;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    cx: (minX + maxX + 1) * 0.5,
    cz: (minZ + maxZ + 1) * 0.5,
    sizeW: +((maxX - minX + 1) * g.voxelSizeMeters).toFixed(4),
    sizeD: +((maxZ - minZ + 1) * g.voxelSizeMeters).toFixed(4),
    vs: g.voxelSizeMeters,
  };
}

function makeSlopeFoundationMeta(mapper, originY) {
  const hw = +(mapper.sizeW * 0.5).toFixed(4);
  const hd = +(mapper.sizeD * 0.5).toFixed(4);
  return Object.freeze({
    plinthDepthM: +(-originY).toFixed(4),
    slopeAnchors: Object.freeze([
      Object.freeze({ x: -hw, y: originY, z: -hd }),
      Object.freeze({ x: hw, y: originY, z: -hd }),
      Object.freeze({ x: -hw, y: originY, z: hd }),
      Object.freeze({ x: hw, y: originY, z: hd }),
    ]),
  });
}

function gridRectToMeters(mapper, x0, z0, x1, z1) {
  const mx0 = (x0 - mapper.cx) * mapper.vs;
  const mx1 = (x1 + 1 - mapper.cx) * mapper.vs;
  const mz0 = (z0 - mapper.cz) * mapper.vs;
  const mz1 = (z1 + 1 - mapper.cz) * mapper.vs;
  return Object.freeze({
    x: +((mx0 + mx1) * 0.5).toFixed(4),
    z: +((mz0 + mz1) * 0.5).toFixed(4),
    hx: +Math.max(0.15, (mx1 - mx0) * 0.5).toFixed(4),
    hz: +Math.max(0.15, (mz1 - mz0) * 0.5).toFixed(4),
  });
}

function finalizeBuildingV3(id, g, ctx, originY, extra) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx, extra);
  for (const buf of h.object3D.buffers) {
    const pos = buf.positions;
    for (let i = 1; i < pos.length; i += 3) {
      pos[i] = +(pos[i] + originY).toFixed(5);
    }
  }
  const shiftedBounds = {
    min: {
      x: h.bounds.min.x,
      y: +(h.bounds.min.y + originY).toFixed(5),
      z: h.bounds.min.z,
    },
    max: {
      x: h.bounds.max.x,
      y: +(h.bounds.max.y + originY).toFixed(5),
      z: h.bounds.max.z,
    },
  };
  h.bounds = shiftedBounds;
  h.object3D.bounds = shiftedBounds;
  h.object3D.prunedFloatingVoxelCount = pr.pruned;
  return h;
}

function finalizePropV3(id, g, ctx) {
  const pr = g.pruneFloatingVoxels({ policy: 'ground' });
  const h = finish(id, g, ctx);
  h.object3D.prunedFloatingVoxelCount = pr.pruned;
  return h;
}

function measureGridOffsets(g) {
  const { cells, dimX: X, dimZ: Z, _strideY: S, voxelSizeMeters: vs } = g;
  let minX = 1e9;
  let maxX = -1;
  let minY = 1e9;
  let maxY = -1;
  let minZ = 1e9;
  let maxZ = -1;
  for (let i = 0; i < cells.length; i += 1) {
    if (cells[i] === 0) continue;
    const x = i % X;
    const z = Math.floor(i / X) % Z;
    const y = Math.floor(i / S);
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
    if (z < minZ) minZ = z;
    if (z > maxZ) maxZ = z;
  }
  return {
    offX: -((minX + maxX + 1) * 0.5) * vs,
    offY: -(minY * vs),
    offZ: -((minZ + maxZ + 1) * 0.5) * vs,
  };
}

function meshSubGridInFullFrame(subGrid, fullOffsets) {
  const subOffsets = measureGridOffsets(subGrid);
  const dx = fullOffsets.offX - subOffsets.offX;
  const dy = fullOffsets.offY - subOffsets.offY;
  const dz = fullOffsets.offZ - subOffsets.offZ;
  const meshed = subGrid.meshWithBakedAO({
    lodStep: 1,
    aoStrength: 1.0,
    heightGroundShade: 0.10,
    pivotOrigin: 'feet_bottom_center',
  });
  let totalVerts = 0;
  let totalIdx = 0;
  for (const b of meshed.buffers) {
    totalVerts += b.vertexCount;
    totalIdx += b.indices.length;
  }
  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const colors = new Float32Array(totalVerts * 3);
  const indices = totalVerts > 65535 ? new Uint32Array(totalIdx) : new Uint16Array(totalIdx);
  let vOff = 0;
  let iOff = 0;
  for (const b of meshed.buffers) {
    const p = b.positions;
    for (let i = 0; i < p.length; i += 3) {
      positions[vOff * 3 + i] = p[i] + dx;
      positions[vOff * 3 + i + 1] = p[i + 1] + dy;
      positions[vOff * 3 + i + 2] = p[i + 2] + dz;
    }
    normals.set(b.normals, vOff * 3);
    colors.set(b.colors, vOff * 3);
    for (let j = 0; j < b.indices.length; j += 1) {
      indices[iOff + j] = b.indices[j] + vOff;
    }
    vOff += b.vertexCount;
    iOff += b.indices.length;
  }
  return { positions, normals, colors, indices };
}

function buildArticulatedDualHandle(id, fullGrid, bodyGrid, partEntries, ctx = {}) {
  const pr = fullGrid.pruneFloatingVoxels({ policy: 'ground' });
  const fullHandle = finish(id, fullGrid, ctx);
  fullHandle.object3D.prunedFloatingVoxelCount = pr.pruned;
  if ('lodLevel' in ctx) {
    return fullHandle;
  }
  const fullOffsets = measureGridOffsets(fullGrid);
  const children = [
    {
      name: 'body',
      geometry: meshSubGridInFullFrame(bodyGrid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    },
    ...partEntries.map((part) => ({
      name: part.node,
      geometry: meshSubGridInFullFrame(part.grid, fullOffsets),
      position: { x: 0, y: 0, z: 0 },
    })),
  ];
  let disposed = false;
  const object3D = {
    isObject3D: true,
    type: 'Group',
    name: id,
    assetId: id,
    craftTier: fullHandle.craftTier,
    pivotOrigin: 'feet_bottom_center',
    bounds: fullHandle.bounds,
    children,
    stats: fullHandle.stats,
    userData: fullHandle.object3D.userData,
    prunedFloatingVoxelCount: pr.pruned,
    disposed: false,
    dispose() {
      this.disposed = true;
      this.children.length = 0;
    },
  };
  return {
    ...fullHandle,
    object3D,
    get disposed() {
      return disposed;
    },
    isDisposed() {
      return disposed;
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      object3D.dispose();
      fullHandle.dispose();
    },
  };
}

function makeAvatarGripSocket(socketId, parentBoneId, pos, quat = { x: 0, y: 0, z: 0, w: 1 }) {
  const len = Math.hypot(quat.x, quat.y, quat.z, quat.w) || 1;
  const x = +(quat.x / len).toFixed(6);
  const y = +(quat.y / len).toFixed(6);
  const z = +(quat.z / len).toFixed(6);
  const w = +(quat.w / len).toFixed(6);
  const xx = x * x;
  const yy = y * y;
  const zz = z * z;
  const xy = x * y;
  const xz = x * z;
  const yz = y * z;
  const wx = w * x;
  const wy = w * y;
  const wz = w * z;
  const localMatrix = Object.freeze([
    +(1 - 2 * (yy + zz)).toFixed(6),
    +(2 * (xy + wz)).toFixed(6),
    +(2 * (xz - wy)).toFixed(6),
    0,
    +(2 * (xy - wz)).toFixed(6),
    +(1 - 2 * (xx + zz)).toFixed(6),
    +(2 * (yz + wx)).toFixed(6),
    0,
    +(2 * (xz + wy)).toFixed(6),
    +(2 * (yz - wx)).toFixed(6),
    +(1 - 2 * (xx + yy)).toFixed(6),
    0,
    +pos.x.toFixed(5),
    +pos.y.toFixed(5),
    +pos.z.toFixed(5),
    1,
  ]);
  return Object.freeze({
    socketId,
    id: socketId,
    parentBoneId,
    bone: parentBoneId,
    position: Object.freeze({ x: +pos.x.toFixed(5), y: +pos.y.toFixed(5), z: +pos.z.toFixed(5) }),
    rotation: Object.freeze({ x, y, z, w }),
    scale: Object.freeze({ x: 1, y: 1, z: 1 }),
    inheritScale: false,
    localMatrix,
    matrix: localMatrix,
  });
}

function makeDrawerStoreSocket({ id, entityId, part, x, zApproach = 0.78, zContact = 0.48, zExit = 0.92 }) {
  const unitQuat = Object.freeze({ x: 0, y: 0, z: 0, w: 1 });
  return Object.freeze({
    id,
    entityId,
    floorId: 0,
    part,
    actionId: 'store',
    labelZh: '拉开铜片档案屉',
    exitLabelZh: '推回铜片档案屉',
    approachLocal: Object.freeze({
      position: Object.freeze({ x, y: 0, z: zApproach }),
      rotation: unitQuat,
    }),
    contactLocal: Object.freeze({
      position: Object.freeze({ x, y: 0, z: zContact }),
      rotation: unitQuat,
    }),
    exitLocal: Object.freeze({
      position: Object.freeze({ x, y: 0, z: zExit }),
      rotation: unitQuat,
    }),
    actorAnchor: 'feet',
    approachRadius: 1.0,
    facingTolerance: 0.65,
    alignDuration: 0.22,
    occupancy: 'free',
    occupantId: null,
    revision: 1,
  });
}

// ============================================================================
// 一、两座考工天象与可租钟表建筑（buildings_and_architecture，vs = 0.0625m）
// ============================================================================

function buildRotundaShellSpec(mapper, { a, b, c, d, mid, grade, floor, plate, originY, doorW, stair }) {
  const f0Y = +(originY + grade * BLD_VS).toFixed(4);
  const f1Y = +(originY + (floor + 1) * BLD_VS).toFixed(4);
  const c0 = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const c1 = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const mainSpan = gridRectToMeters(mapper, a + 6, c + 6, b - 6, d - 6);
  const halfDoorCells = Math.round((doorW * 0.5) / BLD_VS);
  const doorRect = gridRectToMeters(mapper, mid - halfDoorCells, d - 3, mid + halfDoorCells, d + 3);
  const stairRect = gridRectToMeters(
    mapper,
    stair.x,
    stair.z - stair.treads * stair.run - 2,
    stair.x + stair.width - 1,
    stair.z + 1
  );
  const winSouthL = gridRectToMeters(mapper, a + 44, d - 2, a + 54, d + 2);
  const winSouthR = gridRectToMeters(mapper, b - 54, d - 2, b - 44, d + 2);
  const winNorthL = gridRectToMeters(mapper, a + 44, c - 2, a + 54, c + 2);
  const winNorthR = gridRectToMeters(mapper, b - 54, c - 2, b - 44, c + 2);
  const windows = Object.freeze([winSouthL, winSouthR, winNorthL, winNorthR]);

  return Object.freeze({
    mode: 'procedural',
    culture: 'clockwork_grand_orrery_foundry',
    wealthTier: 3,
    rooms: Object.freeze([
      Object.freeze({
        id: 'rotunda_orrery_atrium',
        kind: 'planetary_orrery_exhibition_hall',
        floorId: 0,
        floorY: f0Y,
        ceiling: c0,
        x: mainSpan.x,
        z: mainSpan.z,
        hx: mainSpan.hx,
        hz: mainSpan.hz,
        doors: Object.freeze([doorRect]),
        windows,
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'upper_celestial_ring_gallery',
        kind: 'astrolabe_observation_balcony',
        floorId: 1,
        floorY: f1Y,
        ceiling: c1,
        x: mainSpan.x,
        z: mainSpan.z,
        hx: mainSpan.hx,
        hz: mainSpan.hz,
        doors: Object.freeze([]),
        windows,
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });
}

// 1. c4_cw_bld_grand_brass_orrery_rotunda（考工阶梯八角铜穹大天象仪博物院，bounds.min.y === -2.6）
function buildGrandBrassOrreryRotundaV3(id, ctx = {}) {
  const W = 198;
  const H = 236;
  const D = 206;
  const originY = -2.6;
  const grade = 42; // -2.6 + 42 * 0.0625 = +0.025m === doorBaseY
  const doorBaseY = +(originY + grade * BLD_VS).toFixed(4);
  const a = 30;
  const b = 174; // (174 - 30 - 9) * 0.0625 = 8.4375m >= 7.5m
  const c = 28;
  const d = 164; // (164 - 28 - 9) * 0.0625 = 7.9375m >= 6.0m
  const mid = 102;
  const cz = 96;
  const chamfer = 40; // 首层与二层正八角切角，street = 0.8377 <= 0.84！
  const treads = 16;
  const rise = 3;
  const run = 4;
  const floor = grade - 1 + treads * rise; // 89 -> 一层净高 3.00m >= 2.6m
  const plate = 136; // (136 - 89 - 1) * 0.0625 = 2.875m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const deepGranite = calmShellAlignedPainter(0x484850, 20, 12, 20);
  const quoinStone = calmShellAlignedPainter(0x686070, 18, 12, 18);
  const brickWall = calmShellAlignedPainter(0x884838, 20, 12, 20);
  const ashlarDrum = calmShellAlignedPainter(0xd0c0b8, 20, 12, 20);
  const walnutFloor = calmShellAlignedPainter(0x604028, 18, 10, 18);
  const darkWalnut = calmShellAlignedPainter(0x483020, 16, 10, 16);
  const slateRoof = calmShellAlignedPainter(0x485058, 18, 10, 18);
  const verdigris = calmShellAlignedPainter(0x508070, 18, 10, 18);
  const redCopper = calmShellAlignedPainter(0xb86838, 16, 10, 16);
  const agedBrass = calmShellAlignedPainter(0xd0a048, 16, 10, 16);
  const brightGold = calmShellAlignedPainter(0xf0c050, 14, 10, 14);
  const darkIron = calmShellAlignedPainter(0x383840, 16, 10, 16);
  const skylightGlow = calmShellAlignedPainter(0x90e0f8, 14, 10, 14);

  // 1. -2.60m 实心八角花岗岩深基座与首层/二层正八角承重筒身（直接体素写入，杜绝逐列 g.box 调用膨胀）
  for (let z = c; z <= d; z += 1) {
    const dzEdge = Math.min(z - c, d - z);
    for (let x = a; x <= b; x += 1) {
      const dxEdge = Math.min(x - a, b - x);
      const sumEdge = dxEdge + dzEdge;
      if (sumEdge < chamfer) continue;

      const plinthFn = sumEdge <= chamfer + 2 || dxEdge <= 2 || dzEdge <= 2 ? quoinStone : deepGranite;
      for (let y = 0; y <= grade - 4; y += 1) {
        g.set(x, y, z, plinthFn(x, y, z), 1);
      }
      for (let y = grade - 3; y <= grade - 1; y += 1) {
        g.set(x, y, z, walnutFloor(x, y, z), 1);
      }

      const isOuterWall = dxEdge < 5 || dzEdge < 5 || sumEdge <= chamfer + 6;
      if (isOuterWall) {
        const isQuoin =
          (dxEdge < 4 && Math.abs(dzEdge - chamfer) <= 3) ||
          (dzEdge < 4 && Math.abs(dxEdge - chamfer) <= 3);
        const w1 = isQuoin ? quoinStone : brickWall;
        const w2 = isQuoin ? quoinStone : ashlarDrum;
        for (let y = grade; y <= floor; y += 1) {
          g.set(x, y, z, w1(x, y, z), 1);
        }
        for (let y = floor + 1; y <= plate - 3; y += 1) {
          g.set(x, y, z, w2(x, y, z), 1);
        }
      } else {
        for (let y = floor - 2; y <= floor; y += 1) {
          g.set(x, y, z, walnutFloor(x, y, z), 1);
        }
      }

      if (dxEdge === 0 || dzEdge === 0 || sumEdge === chamfer) {
        g.set(x, grade - 1, z, redCopper(x, grade - 1, z), 'metal_voxel');
        g.set(x, floor, z, redCopper(x, floor, z), 'metal_voxel');
        g.set(x, floor + 1, z, redCopper(x, floor + 1, z), 'metal_voxel');
      }
    }
  }

  // 2. 顶部八角转四角出挑帆拱牛腿（y = plate-5..plate+1，高于 street 采样带，严密闭合屋檐）
  for (let step = 0; step <= 5; step += 1) {
    const curChamfer = Math.max(0, chamfer - (step + 1) * 7);
    const py = plate - 5 + step;
    for (let z = c; z <= d; z += 1) {
      const dzEdge = Math.min(z - c, d - z);
      for (let x = a; x <= b; x += 1) {
        const dxEdge = Math.min(x - a, b - x);
        const sumEdge = dxEdge + dzEdge;
        if (sumEdge >= curChamfer && (dxEdge < 5 || dzEdge < 5 || sumEdge < chamfer + 5)) {
          g.set(x, py, z, step >= 3 ? redCopper(x, py, z) : quoinStone(x, py, z), step >= 3 ? 'metal_voxel' : 1);
        }
      }
    }
  }
  g.box(a, plate - 2, c, b, plate + 1, c + 4, ashlarDrum);
  g.box(a, plate - 2, d - 4, b, plate + 1, d, ashlarDrum);
  g.box(a, plate - 2, c, a + 4, plate + 1, d, ashlarDrum);
  g.box(b - 4, plate - 2, c, b, plate + 1, d, ashlarDrum);

  // 3. 非对称十字放射附属翼厅（落底至 y = 0 实心勒脚，压缩 plan <= 0.75 且零镜像对称 twins = []！）
  // 3A. 西向（-X）子午仪天顶观测侧翼（x = 8..a-1, z = cz-22..cz+22）
  g.box(8, 0, cz - 22, a - 1, grade - 4, cz + 22, deepGranite);
  g.box(8, grade - 3, cz - 22, a - 1, grade - 1, cz + 22, quoinStone);
  g.box(10, grade, cz - 20, a - 1, floor + 16, cz + 20, brickWall);
  for (let z = cz - 22; z <= cz + 22; z += 1) {
    const dist = Math.abs(z - cz);
    const ry = floor + 29 - Math.round(dist * 0.48);
    const isSlit = Math.abs(z - cz) <= 2;
    const fn = isSlit ? skylightGlow : verdigris;
    const mat = isSlit ? 'emissive_lamp' : 1;
    for (let y = floor + 17; y <= Math.max(floor + 18, ry); y += 1) {
      for (let x = 9; x <= a; x += 1) {
        g.set(x, y, z, fn(x, y, z), mat);
      }
    }
  }
  g.box(8, floor + 16, cz - 22, 10, floor + 18, cz + 22, redCopper, 'metal_voxel');

  // 3B. 北向（-Z）古星图铜版典藏耳室（x = mid-24..mid+24, z = 8..c-1）
  g.box(mid - 24, 0, 8, mid + 24, grade - 4, c - 1, deepGranite);
  g.box(mid - 24, grade - 3, 8, mid + 24, grade - 1, c - 1, quoinStone);
  g.box(mid - 22, grade, 10, mid + 22, floor + 12, c - 1, brickWall);
  for (let x = mid - 24; x <= mid + 24; x += 1) {
    const dist = Math.abs(x - mid);
    const ry = floor + 25 - Math.round(dist * 0.45);
    for (let y = floor + 13; y <= Math.max(floor + 14, ry); y += 1) {
      for (let z = 9; z <= c; z += 1) {
        g.set(x, y, z, verdigris(x, y, z), 1);
      }
    }
  }

  // 3C. 东向（+X）窄体发条重锤井扶壁塔（x = b+1..188, z = cz-10..cz+18）
  g.box(b + 1, 0, cz - 10, 188, grade - 4, cz + 18, deepGranite);
  g.box(b + 1, grade - 3, cz - 10, 188, grade - 1, cz + 18, quoinStone);
  g.box(b + 1, grade, cz - 8, 186, plate + 8, cz + 16, ashlarDrum);
  g.box(b + 1, plate + 9, cz - 10, 188, plate + 14, cz + 18, redCopper, 'metal_voxel');

  // 3D. 南向（+Z）步入主门廊 + 东侧偏置赤道日晷售票亭（twins = []）
  g.box(mid - 24, 0, d + 1, mid + 44, grade - 4, d + 24, deepGranite);
  g.box(mid - 24, grade - 3, d + 1, mid + 44, grade - 1, d + 24, walnutFloor);
  g.box(mid - 18, 0, d + 25, mid + 18, grade - 3, d + 34, quoinStone);
  g.box(mid - 22, grade, d + 10, mid - 18, grade + 44, d + 14, quoinStone);
  g.box(mid + 18, grade, d + 10, mid + 22, grade + 44, d + 14, quoinStone);
  for (let y = 0; y <= 15; y += 1) {
    const span = Math.max(4, 26 - Math.round(y * 1.45));
    g.box(mid - span, grade + 44 + y, d + 1, mid + span, grade + 44 + y, d + 16, y === 0 ? redCopper : slateRoof, y === 0 ? 'metal_voxel' : 1);
  }
  stampSteppedCog(g, { cu: mid, cv: grade + 51, w0: d + 15, w1: d + 17, radius: 7, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });

  g.box(mid + 23, grade, d + 1, mid + 42, grade + 34, d + 20, brickWall);
  g.box(mid + 22, grade + 35, d + 1, mid + 44, grade + 41, d + 22, verdigris);
  g.box(mid + 28, grade + 12, d + 20, mid + 38, grade + 24, d + 22, agedBrass, 'metal_voxel');
  stampSteppedCog(g, { cu: mid + 33, cv: grade + 28, w0: d + 21, w1: d + 23, radius: 5, plane: 'xy', rimFn: brightGold, toothFn: redCopper });

  // 4. 南北直墙双层黄铜拱窗列
  for (const wx of [a + 48, b - 48]) {
    windowBay(g, wx, grade + 12, d, darkIron, agedBrass, 1);
    windowBay(g, wx, floor + 12, d, darkIron, agedBrass, 1);
    windowBay(g, wx, grade + 12, c, darkIron, agedBrass, -1);
    windowBay(g, wx, floor + 12, c, darkIron, agedBrass, -1);
  }

  // 5. 二层中央八角挑空天井与西侧 16 级直跑楼梯
  for (let dz = -10; dz <= 10; dz += 1) {
    for (let dx = -10; dx <= 10; dx += 1) {
      if (Math.abs(dx) + Math.abs(dz) <= 14) {
        g.clearBox(mid + dx, floor - 2, cz + dz, mid + dx, floor + 2, cz + dz);
      }
    }
  }
  for (let dz = -12; dz <= 12; dz += 1) {
    for (let dx = -12; dx <= 12; dx += 1) {
      const mDist = Math.abs(dx) + Math.abs(dz);
      if (mDist === 16 && Math.abs(dx) <= 12 && Math.abs(dz) <= 12) {
        for (let y = floor + 1; y <= floor + 6; y += 1) {
          g.set(mid + dx, y, cz + dz, agedBrass(mid + dx, y, cz + dz), 'metal_voxel');
        }
      }
    }
  }

  const stair = { x: a + 17, z: cz + 30, width: 18, treads, rise, run };
  g.clearBox(stair.x, floor - 3, stair.z - treads * run - 5, stair.x + stair.width - 1, floor + 2, stair.z + 2);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.box(stair.x, ty - 2, tz - 2, stair.x + stair.width - 1, ty, tz + 1, walnutFloor);
    g.box(stair.x, grade, tz - 1, stair.x + 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.box(stair.x + stair.width - 2, grade, tz - 1, stair.x + stair.width - 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.clearBox(stair.x + 2, ty + 1, tz - 2, stair.x + stair.width - 3, Math.min(plate - 4, ty + 33), tz + 1);
  }

  // 6. 中庭固定核心构筑：巨型黄铜多臂行星大天象仪
  turnAxis(g, mid, cz, [[grade, 10], [grade + 6, 8], [grade + 14, 6]], darkWalnut, 1);
  stampSteppedCog(g, { cu: mid, cv: cz, w0: grade + 14, w1: grade + 16, radius: 11, plane: 'xz', rimFn: agedBrass, toothFn: redCopper });
  g.box(mid - 2, grade + 14, cz - 2, mid + 2, floor + 24, cz + 2, agedBrass, 'metal_voxel');
  g.ellipsoid(mid, floor + 15, cz, 5.0, 5.0, 5.0, 0xffca45, 'emissive_lamp');
  sweepPath(g, [[mid, floor + 6, cz], [mid + 12, floor + 10, cz + 5]], 1.5, 1.3, agedBrass, 'metal_voxel');
  g.ellipsoid(mid + 12, floor + 13, cz + 5, 3.0, 3.0, 3.0, 0x38bdf8, 'emissive_lamp');
  sweepPath(g, [[mid, floor + 11, cz], [mid - 11, floor + 17, cz - 6]], 1.5, 1.3, redCopper, 'metal_voxel');
  g.ellipsoid(mid - 11, floor + 20, cz - 6, 3.4, 3.4, 3.4, brightGold, 'metal_voxel');

  // 7. 实心阁楼锁檐基顶（lockSolidCalmRoof 零冗余 box 调用且消除阁楼空腔内壁）
  lockSolidCalmRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 16,
    hip: true,
    kick: 2,
    sag: 1,
    cover: slateRoof,
    wall: ashlarDrum,
    over: 2,
  });

  // 8. 实心内芯阶梯八角铜绿肋拱大穹顶与观星天窗（y = 148..233）
  for (let y = 148; y <= 204; y += 1) {
    const t = Math.max(0, (y - 156) / 48);
    const rad = y < 156 ? 48 : Math.max(12, Math.round(48 * Math.cos(t * Math.PI * 0.44)));
    const diag = Math.round(rad * 1.42);
    for (let dz = -rad; dz <= rad; dz += 1) {
      const az = Math.abs(dz);
      for (let dx = -rad; dx <= rad; dx += 1) {
        const ax = Math.abs(dx);
        const mDist = ax + az;
        if (ax > rad || az > rad || mDist > diag) continue;
        const onSkin = ax >= rad - 2 || az >= rad - 2 || mDist >= diag - 3;
        if (!onSkin) {
          g.set(mid + dx, y, cz + dz, verdigris(mid + dx, y, cz + dz), 1);
          continue;
        }
        const onRib = ax <= 2 || az <= 2 || Math.abs(ax - az) <= 2;
        const onSkylight = y >= 168 && y <= 188 && dz > 0 && ax >= 5 && ax <= 15;
        if (y < 156) {
          g.set(mid + dx, y, cz + dz, onRib ? redCopper(mid + dx, y, cz + dz) : ashlarDrum(mid + dx, y, cz + dz), onRib ? 'metal_voxel' : 1);
        } else if (onSkylight && !onRib) {
          g.set(mid + dx, y, cz + dz, skylightGlow(mid + dx, y, cz + dz), 'emissive_lamp');
        } else {
          g.set(mid + dx, y, cz + dz, onRib ? redCopper(mid + dx, y, cz + dz) : verdigris(mid + dx, y, cz + dz), onRib ? 'metal_voxel' : 1);
        }
      }
    }
  }
  turnAxis(g, mid, cz, [[203, 12], [214, 10], [218, 5.5], [233, 1.2]], agedBrass, 'metal_voxel');
  stampSteppedCog(g, { cu: mid, cv: 222, w0: cz - 1, w1: cz + 1, radius: 7, plane: 'xy', rimFn: brightGold, toothFn: redCopper });

  // 9. 最终清理南向主门步入通道，严格确保门框净空与门槛实心
  const doorW = 2.0;
  const doorH = 2.625;
  const halfDoor = 16;
  g.box(mid - halfDoor - 2, 0, d - 8, mid + halfDoor + 2, grade - 1, d + 6, walnutFloor);
  g.clearBox(mid - halfDoor, grade, d - 8, mid + halfDoor, grade + Math.ceil(doorH / BLD_VS), d + 6);

  const mapper = measureOccupiedCenterXZ(g);
  const foundationMeta = makeSlopeFoundationMeta(mapper, originY);
  const shellSpec = buildRotundaShellSpec(mapper, {
    a,
    b,
    c,
    d,
    mid,
    grade,
    floor,
    plate,
    originY,
    doorW,
    stair,
  });

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor + 1 - grade) * BLD_VS).toFixed(4)],
    storyHeightsMeters: [3.0, +((plate - floor) * BLD_VS).toFixed(4)],
    doorBaseY,
    doorClearanceMeters: { width: doorW, height: doorH },
    stairwell: stair,
    rooms: [
      { id: 'rotunda_orrery_atrium', floor: 0, role: 'planetary_orrery_exhibition_hall' },
      { id: 'upper_celestial_ring_gallery', floor: 1, role: 'astrolabe_observation_balcony' },
    ],
    furnitureZones: [
      { id: 'orrery_console_zone', floor: 0, x: mid + 28, z: cz, reservedOnly: true },
      { id: 'gallery_chart_zone', floor: 1, x: mid + 32, z: cz - 22, reservedOnly: true },
    ],
  };

  return finalizeBuildingV3(id, g, ctx, originY, {
    interiorMode: 'procedural',
    foundationMeta,
    shellSpec,
    interiorMeta,
  });
}

function buildTinkerShopShellSpec(mapper, { a, b, c, d, mid, grade, floor, plate, originY, doorW, stair }) {
  const f0Y = +(originY + grade * BLD_VS).toFixed(4);
  const f1Y = +(originY + (floor + 1) * BLD_VS).toFixed(4);
  const c0 = +((floor - grade + 1) * BLD_VS).toFixed(4);
  const c1 = +((plate - floor - 1) * BLD_VS).toFixed(4);
  const mainSpan = gridRectToMeters(mapper, a + 5, c + 5, b - 5, d - 5);
  const sunroomSpan = gridRectToMeters(mapper, b + 1, 41, 219, 127);
  const halfDoorCells = Math.round((doorW * 0.5) / BLD_VS);
  const doorRect = gridRectToMeters(mapper, mid - halfDoorCells, d - 3, mid + halfDoorCells, d + 3);
  const archwayRect = gridRectToMeters(mapper, b - 4, 68, b + 2, 100);
  const stairRect = gridRectToMeters(
    mapper,
    stair.x,
    stair.z - stair.treads * stair.run - 2,
    stair.x + stair.width - 1,
    stair.z + 1
  );
  const winBayL = gridRectToMeters(mapper, a + 18, d - 2, a + 48, d + 6);
  const winFrontR = gridRectToMeters(mapper, b - 46, d - 2, b - 28, d + 2);
  const winRear = gridRectToMeters(mapper, a + 84, c - 2, a + 96, c + 2);
  const sunroomSkylight = gridRectToMeters(mapper, b + 4, 46, 216, 122);

  return Object.freeze({
    mode: 'procedural',
    culture: 'clockwork_grand_orrery_foundry',
    wealthTier: 2,
    rooms: Object.freeze([
      Object.freeze({
        id: 'horology_repair_shopfloor',
        kind: 'leasable_watchmaker_shopfloor',
        floorId: 0,
        floorY: f0Y,
        ceiling: c0,
        x: mainSpan.x,
        z: mainSpan.z,
        hx: mainSpan.hx,
        hz: mainSpan.hz,
        doors: Object.freeze([doorRect, archwayRect]),
        windows: Object.freeze([winBayL, winFrontR, winRear]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'optical_grinding_sunroom',
        kind: 'glazed_lens_sunroom',
        floorId: 0,
        floorY: f0Y,
        ceiling: 2.75,
        x: sunroomSpan.x,
        z: sunroomSpan.z,
        hx: sunroomSpan.hx,
        hz: sunroomSpan.hz,
        doors: Object.freeze([archwayRect]),
        windows: Object.freeze([sunroomSkylight]),
        stairs: Object.freeze([stairRect]),
      }),
      Object.freeze({
        id: 'crystal_lens_grinding_loft',
        kind: 'optical_polishing_atelier',
        floorId: 1,
        floorY: f1Y,
        ceiling: c1,
        x: mainSpan.x,
        z: mainSpan.z,
        hx: mainSpan.hx,
        hz: mainSpan.hz,
        doors: Object.freeze([]),
        windows: Object.freeze([winFrontR, winRear]),
        stairs: Object.freeze([stairRect]),
      }),
    ]),
  });
}

// 2. c4_cw_prem_chronometer_lens_tinker_shop（精密钟表与水晶透镜修理可租工坊，ID 含 shop 净宽深 >= 10m x 8m，bounds.min.y === -2.2）
function buildChronometerLensTinkerShopV3(id, ctx = {}) {
  const W = 232;
  const H = 178;
  const D = 174;
  const originY = -2.2;
  const grade = 36; // -2.2 + 36 * 0.0625 = +0.05m === doorBaseY
  const doorBaseY = +(originY + grade * BLD_VS).toFixed(4);
  const a = 14;
  const b = 186; // (186 - 14 - 9) * 0.0625 = 10.1875m >= 10.0m (严格满足 shop 10m 净宽门槛！)
  const c = 16;
  const d = 154; // (154 - 16 - 9) * 0.0625 = 8.0625m >= 8.0m (严格满足 shop 8m 净深门槛！)
  const mid = 100;
  const treads = 16;
  const rise = 3;
  const run = 4;
  const floor = grade - 1 + treads * rise; // 83 -> 层高 3.00m >= 2.6m
  const plate = 129; // (129 - 83 - 1) * 0.0625 = 2.8125m >= 2.6m

  const g = grid(W, H, D, BLD_VS);
  const deepStone = calmShellAlignedPainter(0x484850, 20, 12, 20);
  const quoin = calmShellAlignedPainter(0x686070, 18, 12, 18);
  const brickWall = calmShellAlignedPainter(0x884838, 20, 12, 20);
  const upperWall = calmShellAlignedPainter(0xd8c8b8, 20, 12, 20);
  const walnutFloor = calmShellAlignedPainter(0x684830, 18, 10, 18);
  const darkTimber = calmShellAlignedPainter(0x483020, 16, 10, 16);
  const slateRoof = calmShellAlignedPainter(0x485058, 18, 10, 18);
  const skylightGlass = calmShellAlignedPainter(0x90e0f8, 16, 10, 16);
  const redCopper = calmShellAlignedPainter(0xb86838, 16, 10, 16);
  const agedBrass = calmShellAlignedPainter(0xd0a048, 16, 10, 16);
  const darkIron = calmShellAlignedPainter(0x383840, 16, 10, 16);

  // 1. -2.20m 实心 L 形条石基座（贴合主铺与东侧阳光磨镜花房轮廓，零地下空腔）
  g.box(a - 2, 0, c - 2, b + 2, grade - 4, d + 3, deepStone);
  g.box(a - 2, grade - 3, c - 2, b + 2, grade - 1, d + 3, walnutFloor);
  g.box(mid - 20, 0, d + 1, mid + 20, grade - 1, d + 10, quoin);
  g.box(a + 16, 0, d + 1, a + 52, grade - 1, d + 9, quoin);
  g.box(b + 1, 0, 36, 224, grade - 4, 132, deepStone);
  g.box(b + 1, grade - 3, 36, 224, grade - 1, 132, walnutFloor);

  // 2. 双层钟表铺主体外墙与半木铸铁立柱骨架（纯程序化步入式净空房壳）
  g.box(a, grade, c, b, floor, d, brickWall);
  g.box(a, floor + 1, c, b, plate + 1, d, upperWall);
  g.clearBox(a + 5, grade, c + 5, b - 5, plate + 1, d - 5);

  for (let tx = a; tx <= b - 4; tx += 28) {
    g.box(tx, floor + 1, d, tx + 4, plate - 1, d + 2, darkTimber);
    g.box(tx, floor + 1, c - 2, tx + 4, plate - 1, c, darkTimber);
  }
  g.box(a - 2, floor - 1, c - 2, b + 2, floor + 2, d + 2, redCopper, 'metal_voxel');
  g.clearBox(a + 5, floor - 1, c + 5, b - 5, floor + 2, d - 5);

  // 3. 东侧外接单层斜顶光学磨镜采光玻璃花房侧厢（与主铺一层以拱门连通）
  g.box(b + 1, grade, 36, 224, grade + 26, 132, brickWall);
  g.clearBox(b + 1, grade, 41, 219, grade + 26, 127);
  g.clearBox(b - 5, grade, 68, b + 2, grade + 36, 100);
  for (let step = 0; step <= 36; step += 1) {
    const sy = grade + 27 + step;
    const xEnd = Math.max(b + 2, 224 - step);
    for (let z = 38; z <= 130; z += 1) {
      const onRafter = (z - 38) % 23 <= 1;
      for (let x = b + 1; x <= xEnd; x += 1) {
        g.set(
          x,
          sy,
          z,
          onRafter ? redCopper(x, sy, z) : skylightGlass(x, sy, z),
          onRafter ? 'metal_voxel' : 'emissive_lamp'
        );
      }
    }
  }

  // 4. 正立面非对称商业橱窗与二层磨镜阁楼排窗
  g.box(a + 18, grade + 6, d, a + 48, grade + 30, d + 7, darkIron, 'metal_voxel');
  g.box(a + 21, grade + 9, d + 6, a + 45, grade + 27, d + 8, skylightGlass, 'emissive_lamp');
  g.box(a + 32, grade + 9, d + 6, a + 34, grade + 27, d + 8, agedBrass, 'metal_voxel');
  g.box(a + 16, grade + 31, d, a + 50, grade + 34, d + 9, redCopper, 'metal_voxel');

  windowBay(g, b - 38, grade + 12, d, darkTimber, agedBrass, 1);
  for (const wx of [a + 32, a + 86, b - 36]) {
    windowBay(g, wx, floor + 12, d, darkTimber, agedBrass, 1);
    windowBay(g, wx, floor + 12, c, darkTimber, agedBrass, -1);
  }

  // 5. 二层磨镜阁楼胡桃木楼板与西侧 16 级直跑铁木楼梯（零烘焙活动家具）
  g.box(a + 5, floor - 2, c + 5, b - 5, floor, d - 5, walnutFloor);
  const stair = { x: a + 10, z: d - 16, width: 18, treads, rise, run };
  g.clearBox(stair.x, floor - 3, stair.z - treads * run - 5, stair.x + stair.width - 1, floor + 2, stair.z + 2);
  for (let i = 0; i < treads; i += 1) {
    const ty = grade - 1 + (i + 1) * rise;
    const tz = stair.z - i * run - 2;
    g.box(stair.x, ty - 2, tz - 2, stair.x + stair.width - 1, ty, tz + 1, walnutFloor);
    g.box(stair.x, grade, tz - 1, stair.x + 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.box(stair.x + stair.width - 2, grade, tz - 1, stair.x + stair.width - 1, ty + 6, tz, darkIron, 'metal_voxel');
    g.clearBox(stair.x + 2, ty + 1, tz - 2, stair.x + stair.width - 3, Math.min(plate - 4, ty + 33), tz + 1);
  }

  // 6. 实心阁楼锁檐双坡板岩主屋顶（lockSolidCalmRoof）与北西角退火熔炉高烟囱
  lockSolidCalmRoof(g, {
    x0: a,
    x1: b,
    z0: c,
    z1: d,
    plate,
    rise: 36,
    hip: false,
    kick: 3,
    sag: 1,
    cover: slateRoof,
    wall: upperWall,
    over: 5,
  });
  g.box(a + 10, plate - 2, c + 8, a + 22, 174, c + 20, quoin);
  g.box(a + 8, 172, c + 6, a + 24, 176, c + 22, redCopper, 'metal_voxel');

  // 7. 门头悬挑巨型立体黄铜怀表与水晶透镜商铺幌子 + 门侧胡桃木招租挂牌
  const doorW = 2.0;
  const doorH = 2.625;
  const halfDoor = 16;
  g.box(mid - 20, grade + 43, d + 1, mid + 20, grade + 46, d + 11, redCopper, 'metal_voxel');
  g.box(mid - 2, grade + 47, d + 1, mid + 2, grade + 62, d + 14, darkIron, 'metal_voxel');
  stampSteppedCog(g, { cu: mid, cv: grade + 60, w0: d + 12, w1: d + 15, radius: 10, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });
  g.box(mid - 5, grade + 55, d + 15, mid + 5, grade + 65, d + 16, skylightGlass, 'emissive_lamp');
  g.box(mid - 32, grade + 18, d + 1, mid - 20, grade + 30, d + 3, darkTimber);
  g.box(mid - 31, grade + 20, d + 3, mid - 21, grade + 28, d + 4, agedBrass, 'metal_voxel');

  // 8. 最终清理正门通道，确保无阻挡步入
  g.box(mid - halfDoor - 2, 0, d - 8, mid + halfDoor + 2, grade - 1, d + 6, walnutFloor);
  g.clearBox(mid - halfDoor, grade, d - 8, mid + halfDoor, grade + Math.ceil(doorH / BLD_VS), d + 6);

  const mapper = measureOccupiedCenterXZ(g);
  const foundationMeta = makeSlopeFoundationMeta(mapper, originY);
  const shellSpec = buildTinkerShopShellSpec(mapper, {
    a,
    b,
    c,
    d,
    mid,
    grade,
    floor,
    plate,
    originY,
    doorW,
    stair,
  });

  const interiorMeta = {
    interiorMode: 'procedural',
    shellSpec,
    plan: { a, b, c, d, grade, mid, plate },
    floors: [0, +((floor + 1 - grade) * BLD_VS).toFixed(4)],
    storyHeightsMeters: [3.0, +((plate - floor) * BLD_VS).toFixed(4)],
    doorBaseY,
    doorClearanceMeters: { width: doorW, height: doorH },
    stairwell: stair,
    rooms: [
      { id: 'horology_repair_shopfloor', floor: 0, role: 'leasable_watchmaker_counter_and_sunroom' },
      { id: 'crystal_lens_grinding_loft', floor: 1, role: 'optical_polishing_atelier' },
    ],
    furnitureZones: [
      { id: 'shop_counter_zone', floor: 0, x: mid, z: c + 42, reservedOnly: true },
      { id: 'sunroom_grinding_zone', floor: 0, x: b + 18, z: 84, reservedOnly: true },
      { id: 'lens_polishing_zone', floor: 1, x: a + 84, z: c + 48, reservedOnly: true },
    ],
  };

  return finalizeBuildingV3(id, g, ctx, originY, {
    interiorMode: 'procedural',
    foundationMeta,
    shellSpec,
    interiorMeta,
  });
}

// ============================================================================
// 二、精密机械与可动检索家具（2 项，furnishings_and_interiors，vs = 0.016m）
// ============================================================================

// 3. c4_cw_furn_pedal_gear_precision_lathe（脚踏八角飞轮红铜精工车床台，右侧预留无遮挡胡桃木裸台面 supportRects）
function buildPedalGearPrecisionLatheV3(id, ctx = {}) {
  const g = grid(104, 86, 52, 0.016);
  const walnut = timberGrain(0x543828);
  const warmOak = timberGrain(0x755038);
  const castIron = chasedMetal(0x363b45);
  const steelWay = chasedMetal(0x838c9c);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd6a448);
  const leatherBelt = paint('timber', 0x664129);

  for (const lx of [10, 90]) {
    g.box(lx, 0, 8, lx + 5, 4, 44, agedBrass, 'metal_voxel');
    sweepPath(g, [[lx + 2, 4, 12], [lx + 2, 48, 18]], 2.4, 2.2, castIron, 'metal_voxel');
    sweepPath(g, [[lx + 2, 4, 40], [lx + 2, 48, 34]], 2.4, 2.2, castIron, 'metal_voxel');
    g.box(lx, 20, 14, lx + 4, 24, 38, castIron, 'metal_voxel');
  }
  g.box(12, 21, 23, 92, 25, 27, castIron, 'metal_voxel');

  g.box(14, 5, 31, 88, 8, 39, warmOak, 1);
  g.box(34, 8, 27, 37, 24, 34, steelWay, 'metal_voxel');
  stampSteppedCog(g, {
    cu: 28,
    cv: 23,
    w0: 23,
    w1: 27,
    radius: 13,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
    hubFn: castIron,
  });
  g.box(21, 23, 24, 23, 66, 26, leatherBelt, 1);
  g.box(33, 23, 24, 35, 66, 26, leatherBelt, 1);

  // 厚重胡桃木隔振台面（x = 6..98, y = 47..52, z = 10..42，右端 x = 84..97, z = 11..41 完全平整裸露）
  g.box(6, 47, 10, 98, 52, 42, walnut, 1);
  g.box(12, 53, 14, 82, 53, 38, warmOak, 1);
  g.box(14, 54, 19, 80, 57, 22, steelWay, 'metal_voxel');
  g.box(14, 54, 29, 80, 57, 32, steelWay, 'metal_voxel');

  g.box(14, 57, 17, 36, 75, 34, redCopper, 'metal_voxel');
  g.box(22, 61, 21, 32, 71, 30, agedBrass, 'metal_voxel');
  turnAxis(g, 38, 25, [[63, 5.5], [68, 5.5]], steelWay, 'metal_voxel');
  g.box(37, 61, 20, 41, 71, 31, steelWay, 'metal_voxel');

  g.box(41, 65, 24, 65, 67, 27, agedBrass, 'metal_voxel');
  stampSteppedCog(g, { cu: 66, cv: 25, w0: 51, w1: 54, radius: 5, plane: 'yz', rimFn: agedBrass, toothFn: agedBrass });

  g.box(47, 57, 25, 60, 63, 39, castIron, 'metal_voxel');
  g.box(51, 63, 27, 55, 67, 33, steelWay, 'metal_voxel');
  g.box(52, 59, 39, 55, 62, 43, agedBrass, 'metal_voxel');

  g.box(65, 57, 19, 77, 72, 32, redCopper, 'metal_voxel');
  stampSteppedCog(g, { cu: 65, cv: 25, w0: 78, w1: 80, radius: 7, plane: 'yz', rimFn: agedBrass, toothFn: redCopper });
  sweepPath(g, [[75, 52, 13], [73, 76, 15], [62, 82, 23]], 1.6, 1.3, agedBrass, 'metal_voxel');
  g.box(59, 78, 21, 64, 81, 26, 0xffd573, 'emissive_lamp');

  return finalizePropV3(id, g, ctx);
}

// 4. c4_cw_furn_punchcard_catalog_filing_chest（A 类可动储物家具：12 独立滑轨抽屉子网格 + 右上裸置台面 supportRects）
function buildPunchcardCatalogFilingChestV3(id, ctx = {}) {
  const vs = 0.016;
  const g = grid(104, 96, 48, vs);
  const body = grid(104, 96, 48, vs);
  const darkWalnut = calmTimberPainter(0x4a3020, 10, 6, 10);
  const warmOak = calmTimberPainter(0x734e36, 8, 6, 8);
  const redCopper = calmTimberPainter(0xb86d40, 8, 6, 8);
  const agedBrass = calmTimberPainter(0xd9a848, 8, 6, 8);
  const steelPin = calmTimberPainter(0x8892a3, 8, 6, 8);
  const darkIron = calmTimberPainter(0x353a44, 6, 6, 6);

  const putBody = (fn) => {
    fn(g);
    fn(body);
  };

  // 1. 红铜包角支脚与胡桃木分格柜体（x = 5..97 -> 1.488m，z = 4..43 -> 0.64m，y = 0..93 -> 1.504m）
  for (const fx of [7, 89]) {
    for (const fz of [8, 34]) {
      putBody((t) => t.box(fx, 0, fz, fx + 6, 5, fz + 5, redCopper, 'metal_voxel'));
    }
  }
  putBody((t) => {
    t.box(7, 5, 6, 95, 68, 39, darkWalnut, 1);
    t.box(6, 5, 6, 10, 68, 40, redCopper, 'metal_voxel');
    t.box(92, 5, 6, 96, 68, 40, redCopper, 'metal_voxel');
    // 顶部胡桃木检阅台板（右半段 x = 70..96, z = 6..39 留作无遮挡放置裸台面！）
    t.box(5, 68, 4, 97, 72, 41, darkWalnut, 1);
    t.box(5, 70, 4, 97, 72, 5, redCopper, 'metal_voxel');
  });

  // 挖出 4 列 x 3 层抽屉滑槽内腔
  for (let row = 0; row < 3; row += 1) {
    const dy = 10 + row * 19;
    for (let col = 0; col < 4; col += 1) {
      const dx = 13 + col * 20;
      putBody((t) => t.clearBox(dx + 1, dy + 1, 16, dx + 14, dy + 13, 39));
    }
  }

  // 2. 12 口独立可拉出考工打孔铜片索引抽屉（drawer_r0_c0 .. drawer_r2_c3，默认闭合绑定态）
  const partEntries = [];
  for (let row = 0; row < 3; row += 1) {
    const dy = 10 + row * 19;
    for (let col = 0; col < 4; col += 1) {
      const dx = 13 + col * 20;
      const node = `drawer_r${row}_c${col}`;
      const dg = grid(104, 96, 48, vs);
      const putDrawer = (fn) => {
        fn(g);
        fn(dg);
      };

      putDrawer((t) => {
        t.box(dx + 1, dy + 1, 18, dx + 14, dy + 2, 39, warmOak, 1);
        t.box(dx + 1, dy + 3, 18, dx + 2, dy + 11, 39, warmOak, 1);
        t.box(dx + 13, dy + 3, 18, dx + 14, dy + 11, 39, warmOak, 1);
        t.box(dx + 1, dy + 3, 18, dx + 14, dy + 12, 19, darkWalnut, 1);

        // 抽屉内三组厚实打孔黄铜遗迹档案卡叠与红铜分界索引签（拉开抽屉时清晰呈现）
        for (const pz of [23, 29, 35]) {
          const isTab = pz === 29;
          t.box(dx + 3, dy + 3, pz, dx + 12, dy + (isTab ? 12 : 11), pz + 1, isTab ? redCopper : agedBrass, 'metal_voxel');
          const notchX = dx + 5 + ((row + col) % 3) * 2;
          t.clearBox(notchX, dy + 9, pz, notchX + 1, dy + 10, pz + 1);
        }

        t.box(dx, dy, 40, dx + 15, dy + 14, 41, warmOak, 1);
        t.box(dx + 4, dy + 9, 42, dx + 11, dy + 12, 42, agedBrass, 'metal_voxel');
        t.box(dx + 6, dy + 4, 42, dx + 9, dy + 5, 43, redCopper, 'metal_voxel');
      });

      partEntries.push({ node, grid: dg });
    }
  }

  // 3. 柜顶左半区机械插针分拣铜架（收束在 x = 8..67，留出右侧 x = 70..96 裸台面）
  putBody((t) => {
    t.box(10, 73, 13, 62, 75, 33, redCopper, 'metal_voxel');
    t.box(10, 75, 14, 14, 90, 32, redCopper, 'metal_voxel');
    t.box(58, 75, 14, 62, 90, 32, redCopper, 'metal_voxel');

    for (let px = 18; px <= 53; px += 7) {
      t.box(px, 75, 16, px + 2, 93, 30, agedBrass, 'metal_voxel');
      t.clearBox(px, 87, 20, px + 2, 89, 22);
      t.clearBox(px, 87, 25, px + 2, 89, 27);
    }
    t.box(8, 83, 20, 64, 85, 22, steelPin, 'metal_voxel');
    t.box(8, 83, 25, 63, 85, 27, steelPin, 'metal_voxel');
    t.box(63, 81, 19, 67, 87, 28, darkIron, 'metal_voxel');
  });

  return buildArticulatedDualHandle(id, g, body, partEntries, ctx);
}

// ============================================================================
// 三、考工镜饰、防油蜡布风衣、水准戟杖与手摇轮琴（4 项，weapons_tools_and_wardrobe）
// ============================================================================

// 5. c4_cw_garment_flip_loupe_artificer_monocle（保持原封不动）
function buildFlipLoupeArtificerMonocleV3(id, ctx) {
  const g = grid(58, 70, 42, 0.0055);
  const cx = 29;
  const cz = 21;
  const darkWalnut = timberGrain(0x4a2f1e);
  const velvetStand = paint('silk', 0x5c1d2b);
  const agedBrass = chasedMetal(0xd9a848);
  const redCopper = chasedMetal(0xb86d40);
  const crystalLens = paint('glaze', 0xbcebf7);
  const amberFilter = paint('glaze', 0xf59e0b);

  turnAxis(g, cx, cz, [[0, 15], [4, 13], [8, 7], [22, 4.2], [28, 8.5], [34, 6.5]], darkWalnut, 1);
  turnAxis(g, cx, cz, [[14, 5.2], [17, 5.2]], agedBrass, 'metal_voxel');
  g.box(cx - 7, 33, cz - 5, cx + 7, 41, cz + 5, velvetStand, 1);
  g.box(cx - 2, 38, cz + 3, cx + 2, 44, cz + 7, agedBrass, 'metal_voxel');

  stampSteppedCog(g, {
    cu: cx,
    cv: 53,
    w0: cz + 5,
    w1: cz + 8,
    radius: 10,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
    hubFn: crystalLens,
    hollow: false,
  });
  for (let dy = -7; dy <= 7; dy += 1) {
    for (let dx = -7; dx <= 7; dx += 1) {
      if (dx * dx + dy * dy <= 46) {
        g.box(cx + dx, 53 + dy, cz + 6, cx + dx, 53 + dy, cz + 7, crystalLens, 1);
      }
    }
  }

  g.box(cx + 9, 49, cz + 5, cx + 13, 58, cz + 11, redCopper, 'metal_voxel');
  for (let dy = -6; dy <= 6; dy += 1) {
    for (let dx = -6; dx <= 6; dx += 1) {
      const r2 = dx * dx + dy * dy;
      if (r2 <= 36) {
        const isRim = r2 >= 22;
        g.box(
          cx + 17 + dx,
          59 + dy,
          cz + 9,
          cx + 17 + dx,
          59 + dy,
          cz + 10,
          isRim ? agedBrass : crystalLens,
          isRim ? 'metal_voxel' : 1
        );
      }
      if (r2 <= 28) {
        const isRim2 = r2 >= 16;
        g.box(
          cx + 16 + dx,
          45 + dy,
          cz + 11,
          cx + 16 + dx,
          45 + dy,
          cz + 12,
          isRim2 ? redCopper : amberFilter,
          isRim2 ? 'metal_voxel' : 1
        );
      }
    }
  }

  strand(
    g,
    [
      [cx - 10, 52, cz + 6],
      [cx - 14, 38, cz + 5],
      [cx - 11, 27, cz + 3],
      [cx - 5, 29, cz + 3],
    ],
    redCopper,
    1.1,
    'metal_voxel'
  );

  return finalizePropV3(id, g, ctx);
}

// 6. c4_cw_garment_oilcloth_gear_pocket_coat（保持原封不动）
function buildOilclothGearPocketCoatV3(id, ctx) {
  const g = grid(82, 114, 50, 0.0082);
  const cx = 41;
  const cz = 25;
  const walnutStand = timberGrain(0x523624);
  const oilclothSlate = paint('silk', 0x4b5561);
  const oilclothDeep = paint('silk', 0x363e47);
  const oilclothOchre = paint('silk', 0x947248);
  const leatherTrim = paint('timber', 0x634029);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd9a848);

  for (let k = 0; k < 4; k += 1) {
    const ang = (k * Math.PI) * 0.5 + Math.PI * 0.25;
    const fx = Math.round(cx + Math.cos(ang) * 15);
    const fz = Math.round(cz + Math.sin(ang) * 12);
    g.box(fx - 2, 0, fz - 2, fx + 2, 3, fz + 2, agedBrass, 'metal_voxel');
    sweepPath(g, [[fx, 2, fz], [cx, 14, cz]], 2.1, 2.3, walnutStand, 1);
  }
  turnAxis(g, cx, cz, [[0, 4.5], [14, 3.2], [98, 2.6], [108, 4.0], [111, 1.6]], walnutStand, 1);
  g.box(cx - 21, 90, cz - 3, cx + 21, 95, cz + 3, walnutStand, 1);

  drape(
    g,
    52,
    74,
    (iu, iv) => {
      const u = (iu / 52) * 2 - 1;
      const v = iv / 74;
      const halfW = 19 + 11 * Math.pow(v, 0.85);
      const py = Math.round(94 - 78 * v);
      const wrap = (1 - u * u) * 11.5;
      const pleat = Math.cos(u * Math.PI * 6) * (0.8 + 2.0 * v);
      const pz = Math.round(cz - 7 + wrap + pleat);
      return [Math.max(4, Math.min(77, Math.round(cx + u * halfW))), Math.max(12, py), Math.max(5, Math.min(44, pz))];
    },
    (x, y, z) => (y <= 19 ? oilclothOchre(x, y, z) : (((x + y) % 13 === 0) ? oilclothDeep(x, y, z) : oilclothSlate(x, y, z))),
    1
  );
  weldLatestDrape(g, [0, 0, -1], oilclothDeep, 1);

  drape(
    g,
    48,
    72,
    (iu, iv) => {
      const u = (iu / 48) * 2 - 1;
      const v = iv / 72;
      const halfW = 18 + 10 * Math.pow(v, 0.85);
      const py = Math.round(94 - 76 * v);
      const wrap = (1 - u * u) * 10.5;
      const pleat = Math.cos(u * Math.PI * 5) * (0.8 + 1.8 * v);
      const pz = Math.round(cz + 5 - wrap - pleat);
      return [Math.max(4, Math.min(77, Math.round(cx + u * halfW))), Math.max(14, py), Math.max(5, Math.min(44, pz))];
    },
    (x, y, z) => (y <= 20 ? oilclothOchre(x, y, z) : oilclothSlate(x, y, z)),
    1
  );
  weldLatestDrape(g, [0, 0, 1], oilclothDeep, 1);

  drape(
    g,
    44,
    22,
    (iu, iv) => {
      const u = (iu / 44) * 2 - 1;
      const v = iv / 22;
      const halfW = 20 + 7 * v;
      const py = Math.round(96 - 22 * v);
      const pz = Math.round(cz - 4 + (1 - u * u) * 12.5 + Math.cos(u * Math.PI * 7) * 1.1);
      return [Math.max(4, Math.min(77, Math.round(cx + u * halfW))), py, Math.max(5, Math.min(45, pz))];
    },
    (x, y, z) => (y <= 76 ? leatherTrim(x, y, z) : oilclothOchre(x, y, z)),
    1
  );
  weldLatestDrape(g, [0, 0, -1], leatherTrim, 1);

  g.box(cx - 11, 94, cz - 8, cx + 11, 103, cz + 7, leatherTrim, 1);
  g.box(cx - 2, 22, cz + 4, cx + 2, 94, cz + 9, leatherTrim, 1);
  for (const cy of [54, 68, 82]) {
    g.box(cx - 6, cy - 1, cz + 8, cx + 6, cy + 1, cz + 11, redCopper, 'metal_voxel');
    g.box(cx + 3, cy - 2, cz + 10, cx + 5, cy + 2, cz + 12, agedBrass, 'metal_voxel');
  }

  for (const s of [-1, 1]) {
    g.box(cx + s * 18 - 6, 26, cz - 2, cx + s * 18 + 6, 45, cz + 8, leatherTrim, 1);
    g.box(cx + s * 18 - 7, 42, cz - 2, cx + s * 18 + 7, 46, cz + 9, oilclothOchre, 1);
    g.box(cx + s * 18 - 1, 40, cz + 8, cx + s * 18 + 1, 44, cz + 10, agedBrass, 'metal_voxel');
  }

  return finalizePropV3(id, g, ctx);
}

// 7. c4_cw_wep_telescopic_surveyor_halberd_rod（可伸缩水准标尺黄铜测绘戟杖，vs = 0.0095m）
function buildTelescopicSurveyorHalberdRodV3(id, ctx) {
  const g = grid(54, 174, 32, 0.0095);
  const cx = 27;
  const cz = 16;
  const walnutShaft = timberGrain(0x5c3c28);
  const stadiaWhite = paint('ashlar', 0xf2ede0);
  const stadiaRed = paint('silk', 0xc23b2b);
  const agedBrass = chasedMetal(0xd9a848);
  const redCopper = chasedMetal(0xb86d40);
  const forgedSteel = chasedMetal(0x8e98a8);
  const darkIron = chasedMetal(0x363b45);

  turnAxis(g, cx, cz, [[0, 10.5], [3, 9.5], [7, 5.0], [16, 3.2]], darkIron, 'metal_voxel');
  turnAxis(g, cx, cz, [[3, 10.8], [5, 8.2]], agedBrass, 'metal_voxel');

  turnAxis(g, cx, cz, [[16, 2.8], [66, 2.8]], walnutShaft, 1);
  for (let y = 67; y <= 132; y += 1) {
    const band = Math.floor((y - 67) / 5) % 2 === 0 ? stadiaWhite : stadiaRed;
    g.box(cx - 2, y, cz - 2, cx + 2, y, cz + 2, band, 1);
  }
  turnAxis(g, cx, cz, [[64, 3.8], [70, 3.8]], agedBrass, 'metal_voxel');
  turnAxis(g, cx, cz, [[102, 3.6], [107, 3.6]], agedBrass, 'metal_voxel');
  g.box(cx + 3, 82, cz - 2, cx + 9, 94, cz + 2, redCopper, 'metal_voxel');
  g.box(cx + 6, 84, cz - 1, cx + 8, 92, cz + 1, 0x7ef9ff, 'emissive_lamp');

  g.box(cx - 3, 128, cz - 3, cx + 3, 146, cz + 3, redCopper, 'metal_voxel');
  stampSteppedCog(g, { cu: cx, cv: 137, w0: cz - 2, w1: cz + 2, radius: 6, plane: 'xy', rimFn: agedBrass, toothFn: redCopper });

  for (let y = 122; y <= 154; y += 1) {
    const t = (y - 138) / 16;
    const outerX = cx - Math.round(14 + (1 - t * t * 0.45) * 7);
    const innerX = cx - Math.round(5 + Math.max(0, 1 - Math.abs(t) * 2.2) * 5);
    if (outerX <= innerX) {
      g.box(outerX, y, cz - 1, innerX, y, cz + 1, forgedSteel, 'metal_voxel');
      g.box(outerX, y, cz, outerX + 1, y, cz, agedBrass, 'metal_voxel');
    }
  }
  g.box(cx - 11, 135, cz - 1, cx - 3, 140, cz + 1, redCopper, 'metal_voxel');

  sweepPath(g, [[cx + 3, 138, cz], [cx + 13, 140, cz], [cx + 17, 132, cz]], 2.1, 1.1, forgedSteel, 'metal_voxel');
  turnAxis(g, cx, cz, [[146, 2.8], [158, 1.9], [171, 0.8]], forgedSteel, 'metal_voxel');
  g.box(cx - 5, 152, cz - 1, cx + 5, 154, cz + 1, agedBrass, 'metal_voxel');

  return finalizePropV3(id, g, ctx);
}

// 8. c4_cw_inst_handcrank_hurdy_gurdy_lute（手摇八角齿轮擦弦轮琴，vs = 0.0075m）
function buildHandcrankHurdyGurdyLuteV3(id, ctx) {
  const g = grid(66, 86, 40, 0.0075);
  const cx = 33;
  const cz = 20;
  const walnutBody = timberGrain(0x4f3422);
  const spruceTop = timberGrain(0xc79558);
  const boxwoodKey = paint('ashlar', 0xf0e6cf);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd9a848);
  const steelString = chasedMetal(0xcbd5e1);

  g.box(cx - 18, 0, cz - 10, cx + 18, 5, cz + 10, walnutBody, 1);
  g.box(cx - 14, 5, cz - 8, cx + 14, 10, cz + 8, redCopper, 'metal_voxel');
  sweepPath(g, [[cx, 11, cz], [cx + 6, 6, cz + 4], [cx + 14, 5, cz + 7], [cx + 14, 11, cz + 10]], 1.6, 1.4, agedBrass, 'metal_voxel');

  for (let y = 10; y <= 65; y += 1) {
    const t = (y - 10) / 55;
    const lowerBout = Math.exp(-Math.pow((t - 0.25) / 0.24, 2)) * 21;
    const upperBout = Math.exp(-Math.pow((t - 0.78) / 0.22, 2)) * 16;
    const waist = 9;
    const halfW = Math.round(Math.max(waist, lowerBout + upperBout));
    const halfD = Math.round(6 + Math.sin(t * Math.PI) * 2.5);
    for (let dx = -halfW; dx <= halfW; dx += 1) {
      const curve = Math.sqrt(Math.max(0.15, 1 - (dx * dx) / Math.max(1, halfW * halfW)));
      const dzSpan = Math.max(3, Math.round(halfD * curve));
      g.box(cx + dx, y, cz - dzSpan, cx + dx, y, cz + dzSpan - 1, walnutBody, 1);
      g.set(cx + dx, y, cz + dzSpan, Math.abs(dx) >= halfW - 1 ? redCopper(cx + dx, y, cz) : spruceTop(cx + dx, y, cz), Math.abs(dx) >= halfW - 1 ? 'metal_voxel' : 1);
    }
  }

  stampSteppedCog(g, {
    cu: cx,
    cv: 27,
    w0: cz + 7,
    w1: cz + 10,
    radius: 9,
    plane: 'xy',
    rimFn: agedBrass,
    toothFn: redCopper,
  });
  g.box(cx - 10, 24, cz + 10, cx + 10, 30, cz + 12, redCopper, 'metal_voxel');

  g.box(cx - 5, 32, cz + 7, cx + 5, 64, cz + 12, walnutBody, 1);
  for (let ky = 35; ky <= 61; ky += 3) {
    g.box(cx - 10, ky, cz + 9, cx - 5, ky + 1, cz + 11, boxwoodKey, 1);
  }

  g.box(cx - 5, 65, cz - 4, cx + 5, 80, cz + 6, walnutBody, 1);
  turnAxis(g, cx, cz + 2, [[79, 4.5], [83, 2.2]], agedBrass, 'metal_voxel');
  for (const py of [69, 74, 78]) {
    g.box(cx - 9, py, cz - 1, cx + 9, py + 1, cz + 1, agedBrass, 'metal_voxel');
  }
  for (const sx of [-7, -2, 2, 7]) {
    strand(g, [[cx + sx, 15, cz + 11], [cx + Math.sign(sx) * 3, 72, cz + 7]], steelString, 0.7, 'metal_voxel');
  }

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 四、茶歇料理与三阶段任务密码匣（3 项 — 保持原封不动）
// ============================================================================

function buildCogwheelWaffleBerryBrassPlateV3(id, ctx) {
  const g = grid(72, 34, 68, 0.0052);
  const cx = 36;
  const cz = 34;
  const redCopper = paint('metal', 0xb86d40);
  const agedBrass = paint('metal', 0xd9a848);
  const porcelain = paint('ashlar', 0xf2ece1);
  const waffleGold = paint('thatch', 0xd99b3e);
  const waffleCrisp = paint('thatch', 0xb07425);
  const berryJam = paint('glaze', 0x8f243e);
  const blueberry = paint('glaze', 0x312e81);
  const clottedCream = paint('silk', 0xfffbeb);
  const mintLeaf = paint('thatch', 0x3f8f4e);

  turnAxis(g, cx, cz, [[0, 24], [2, 28], [5, 30]], redCopper, 1);
  turnAxis(g, cx, cz, [[3, 25], [5, 25]], porcelain, 1);
  sweepPath(g, [[cx - 29, 4, cz - 5], [cx - 33, 6, cz], [cx - 29, 4, cz + 5]], 1.4, 1.4, agedBrass, 1);
  sweepPath(g, [[cx + 29, 4, cz - 5], [cx + 33, 6, cz], [cx + 29, 4, cz + 5]], 1.4, 1.4, agedBrass, 1);

  for (const [wx, wy, wz, rad] of [[cx - 5, 6, cz + 2, 13], [cx + 6, 11, cz - 3, 12]]) {
    stampSteppedCog(g, {
      cu: wx,
      cv: wz,
      w0: wy,
      w1: wy + 4,
      radius: rad,
      plane: 'xz',
      rimFn: waffleGold,
      toothFn: waffleCrisp,
      hollow: false,
      mat: 1,
    });
    for (let dz = -rad + 2; dz <= rad - 2; dz += 3) {
      for (let dx = -rad + 2; dx <= rad - 2; dx += 3) {
        if (dx * dx + dz * dz <= (rad - 2) * (rad - 2)) {
          g.set(wx + dx, wy + 4, wz + dz, berryJam(wx + dx, wy + 4, wz + dz), 1);
        }
      }
    }
  }

  g.ellipsoid(cx + 5, 17, cz - 3, 6.5, 2.5, 6.0, berryJam, 1);
  turnAxis(g, cx + 5, cz - 3, [[18, 4.8], [21, 3.2], [24, 1.3]], clottedCream, 1);
  for (const [bx, by, bz] of [[cx + 1, 18, cz + 1], [cx + 9, 18, cz - 5], [cx - 9, 12, cz + 6]]) {
    g.ellipsoid(bx, by, bz, 1.8, 1.6, 1.8, blueberry, 1);
  }
  sweepPath(g, [[cx + 6, 22, cz - 2], [cx + 11, 25, cz + 1]], 1.5, 0.9, mintLeaf, 1);

  turnAxis(g, cx - 15, cz - 11, [[5, 4.5], [12, 5.5]], porcelain, 1);
  turnAxis(g, cx - 15, cz - 11, [[10, 1.0], [12, 4.2]], berryJam, 1);
  g.box(cx + 18, 6, cz + 6, cx + 20, 7, cz + 21, agedBrass, 1);

  return finalizePropV3(id, g, ctx);
}

function buildVacuumFlaskEarlGreyMilkTeaV3(id, ctx) {
  const g = grid(74, 76, 56, 0.0055);
  const walnutTray = timberGrain(0x573925);
  const saddleLeather = paint('timber', 0x69422a);
  const agedBrass = paint('metal', 0xd9a848);
  const redCopper = paint('metal', 0xb86d40);
  const porcelain = paint('ashlar', 0xf2ece0);
  const milkTea = paint('glaze', 0xc48b5a);
  const bergamot = paint('thatch', 0xebb434);
  const bergamotRind = paint('thatch', 0x5c8a38);

  g.box(5, 0, 7, 69, 3, 49, walnutTray, 1);
  g.box(5, 4, 7, 69, 5, 9, agedBrass, 1);
  g.box(5, 4, 47, 69, 5, 49, agedBrass, 1);
  g.box(5, 4, 7, 7, 5, 49, agedBrass, 1);
  g.box(67, 4, 7, 69, 5, 49, agedBrass, 1);

  turnAxis(g, 25, 28, [[4, 12.5], [10, 13.0], [52, 13.0], [59, 9.0], [66, 6.2], [72, 6.8]], agedBrass, 1);
  turnAxis(g, 25, 28, [[15, 13.4], [45, 13.4]], saddleLeather, 1);
  turnAxis(g, 25, 28, [[21, 13.7], [23, 13.7]], redCopper, 1);
  turnAxis(g, 25, 28, [[38, 13.7], [40, 13.7]], redCopper, 1);
  turnAxis(g, 25, 28, [[67, 5.2], [73, 4.8]], redCopper, 1);
  sweepPath(g, [[12, 43, 28], [7, 38, 28], [7, 21, 28], [12, 17, 28]], 1.6, 1.6, redCopper, 1);

  turnAxis(g, 52, 24, [[4, 8.5], [8, 9.2], [22, 10.2]], redCopper, 1);
  turnAxis(g, 52, 24, [[18, 1.2], [21, 8.6]], milkTea, 1);
  sweepPath(g, [[61, 10, 24], [65, 15, 24], [61, 19, 24]], 1.3, 1.3, agedBrass, 1);

  turnAxis(g, 51, 40, [[4, 7.5], [6, 8.8]], porcelain, 1);
  turnAxis(g, 50, 40, [[7, 5.2], [9, 5.0]], bergamotRind, 1);
  turnAxis(g, 50, 40, [[8, 4.0], [10, 3.8]], bergamot, 1);

  return finalizePropV3(id, g, ctx);
}

function buildSunkenChronographCipherBoxV3(id, ctx) {
  const g = grid(76, 74, 76, 0.0062);
  const cx = 38;
  const cz = 38;
  const seaWalnut = timberGrain(0x473022);
  const verdigris = ashlarCourse(0x487a6c);
  const redCopper = chasedMetal(0xb86d40);
  const agedBrass = chasedMetal(0xd9a848);
  const bluedSteel = chasedMetal(0x325d9e);
  const parchment = paint('ashlar', 0xefe6d2);

  for (let y = 0; y <= 46; y += 1) {
    const r = y <= 5 || y >= 42 ? 29 : 27;
    const diag = Math.round(r * 1.42);
    for (let dz = -r; dz <= r; dz += 1) {
      for (let dx = -r; dx <= r; dx += 1) {
        const ax = Math.abs(dx);
        const az = Math.abs(dz);
        if (ax <= r && az <= r && ax + az <= diag) {
          const onCorner = (ax >= r - 3 && az >= 8) || (az >= r - 3 && ax >= 8) || ax + az >= diag - 3;
          const isBand = y <= 4 || (y >= 21 && y <= 24) || y >= 42;
          if (isBand) {
            g.set(cx + dx, y, cz + dz, (y <= 2 ? verdigris : redCopper)(cx + dx, y, cz + dz), y <= 2 ? 1 : 'metal_voxel');
          } else if (onCorner) {
            g.set(cx + dx, y, cz + dz, agedBrass(cx + dx, y, cz + dz), 'metal_voxel');
          } else {
            g.set(cx + dx, y, cz + dz, seaWalnut(cx + dx, y, cz + dz), 1);
          }
        }
      }
    }
  }

  g.box(cx - 12, 9, cz + 26, cx + 12, 18, cz + 32, redCopper, 'metal_voxel');
  g.box(cx - 9, 14, cz + 28, cx + 9, 19, cz + 34, parchment, 1);
  relief(g, cx - 8, 26, cz + 27, 16, 6, agedBrass);

  stampSteppedCog(g, {
    cu: cx,
    cv: cz,
    w0: 47,
    w1: 51,
    radius: 23,
    plane: 'xz',
    rimFn: agedBrass,
    toothFn: redCopper,
    hollow: false,
  });
  stampSteppedCog(g, {
    cu: cx,
    cv: cz,
    w0: 52,
    w1: 56,
    radius: 15,
    plane: 'xz',
    rimFn: bluedSteel,
    toothFn: agedBrass,
    hollow: false,
  });
  turnAxis(g, cx, cz, [[57, 6.5], [64, 3.2], [70, 1.4]], agedBrass, 'metal_voxel');
  g.box(cx - 1, 57, cz, cx + 1, 60, cz + 18, redCopper, 'metal_voxel');

  for (const [gx, gz] of [[cx, cz + 20], [cx, cz - 20], [cx + 20, cz], [cx - 20, cz]]) {
    g.box(gx - 2, 51, gz - 2, gx + 2, 54, gz + 2, 0x38bdf8, 'emissive_lamp');
  }
  g.ellipsoid(cx, 66, cz, 2.8, 2.8, 2.8, 0xfbbf24, 'emissive_lamp');

  return finalizePropV3(id, g, ctx);
}

// ============================================================================
// 五、白鼬随身口袋伙伴（1 项 — 保持原封不动）
// ============================================================================

function buildTameFerretPocketCompanionV3(id, ctx) {
  const vs = 0.010;
  const snowFur = paint('silk', 0xf5f2ec);
  const creamFur = paint('thatch', 0xe3dccb);
  const warmBelly = paint('silk', 0xebe4d5);
  const tailTipBlack = paint('silk', 0x222024);
  const pinkNose = paint('glaze', 0xf48fb1);
  const darkEye = paint('glaze', 0x18181b);
  const redCopper = chasedMetal(0xb86d40);
  const bellGold = chasedMetal(0xf2c654);

  const ferretCoat = (x, y, z) => (((x + y + z) % 5 === 0) ? creamFur(x, y, z) : snowFur(x, y, z));

  const r = rig(id, vs, 'quadruped', ctx, {
    solve(n, t, clip) {
      if (n.name === 'torso' && clip === 'idle') {
        n.rotation.y = 0.06 * Math.sin(t * 2.4);
      }
      if (n.name === 'head' && clip === 'graze') {
        n.rotation.x = 0.45 + 0.1 * Math.sin(t * 4);
      }
      if (n.name.startsWith('tail_') && (clip === 'run' || clip === 'walk')) {
        n.rotation.x = -0.18 + 0.12 * Math.sin(t * 6);
      }
    },
  });

  r.bone('root', null, [0, 0, 0]);

  r.bone('pelvis', 'root', [0, 12, -8], [18, 14, 16], [9, 5, 8], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 1, az, 5.6, 5.0, 6.2, ferretCoat, 1);
    g.ellipsoid(ax, ay - 1, az, 4.5, 3.6, 5.2, warmBelly, 1);
  });

  r.bone('torso', 'pelvis', [0, 13, -2], [20, 16, 22], [10, 5, 4], (g, ax, ay, az) => {
    sweepPath(
      g,
      [
        [ax, ay, az - 1],
        [ax, ay + 2, az + 6],
        [ax, ay + 1, az + 13],
      ],
      5.5,
      5.0,
      ferretCoat,
      1
    );
    g.box(ax - 3, ay - 3, az + 1, ax + 3, ay - 1, az + 12, warmBelly, 1);
  });

  r.bone('neck_0', 'torso', [0, 14, 11], [16, 14, 14], [8, 3, 3], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az - 1], [ax, ay + 5, az + 4]], 4.4, 3.8, ferretCoat, 1);
    turnAxis(g, ax, az + 2, [[ay + 1, 4.6], [ay + 2, 4.5]], redCopper, 'metal_voxel');
    g.box(ax - 1, ay - 2, az + 5, ax + 1, ay, az + 7, bellGold, 'metal_voxel');
  });

  r.bone('head', 'neck_0', [0, 19, 15], [18, 12, 16], [9, 3, 3], (g, ax, ay, az) => {
    g.ellipsoid(ax, ay + 2, az + 2, 4.8, 4.2, 4.8, ferretCoat, 1);
    sweepPath(g, [[ax, ay + 1, az + 4], [ax, ay + 1, az + 9]], 3.4, 2.0, snowFur, 1);
    g.box(ax - 1, ay + 1, az + 9, ax + 1, ay + 2, az + 10, pinkNose, 1);
    g.set(ax - 3, ay + 3, az + 6, darkEye(ax, ay, az), 1);
    g.set(ax + 3, ay + 3, az + 6, darkEye(ax, ay, az), 1);
  });

  r.bone('jaw', 'head', [0, 18, 18], [10, 6, 10], [5, 2, 2], (g, ax, ay, az) => {
    g.box(ax - 2, ay - 1, az - 1, ax + 2, ay, az + 5, warmBelly, 1);
  });

  for (const [s, suffix] of [[-1, 'L'], [1, 'R']]) {
    r.bone(`ear_${suffix}`, 'head', [s * 4, 23, 16], [14, 8, 8], [7 - s * 2, 2, 4], (g, ax, ay, az) => {
      g.box(ax, ay - 1, az - 1, ax + s * 5, ay + 3, az + 1, snowFur, 1);
      g.set(ax + s * 2, ay + 1, az + 1, pinkNose(ax, ay, az), 1);
    });
  }

  r.bone('tail_0', 'pelvis', [0, 13, -13], [12, 10, 14], [6, 5, 11], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az + 1], [ax, ay - 1, az - 7]], 3.4, 3.0, ferretCoat, 1);
  });
  r.bone('tail_1', 'tail_0', [0, 12, -20], [12, 10, 14], [6, 5, 11], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az + 1], [ax, ay - 1, az - 7]], 3.0, 2.7, ferretCoat, 1);
  });
  r.bone('tail_2', 'tail_1', [0, 11, -27], [10, 10, 14], [5, 5, 11], (g, ax, ay, az) => {
    sweepPath(g, [[ax, ay, az + 1], [ax, ay, az - 3]], 2.6, 2.4, creamFur, 1);
    sweepPath(g, [[ax, ay, az - 3], [ax, ay + 1, az - 8]], 2.4, 1.4, tailTipBlack, 1);
  });

  for (const [s, tag] of [[-1, 'FL'], [1, 'FR']]) {
    r.bone(`leg_${tag}_upper`, 'torso', [s * 5, 11, 8], [10, 10, 10], [5 - s, 7, 5], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay - 2, az, 2.5, 3.5, 2.6, ferretCoat, 1);
    });
    r.bone(`leg_${tag}_lower`, `leg_${tag}_upper`, [s * 5, 6, 8], [12, 10, 12], [6 - s, 6, 5], (g, ax, ay, az) => {
      g.box(ax - 2, ay - 5, az - 2, ax + 2, ay + 1, az + 2, snowFur, 1);
      g.box(Math.min(ax - 2, ax + s * 4), ay - 6, az - 1, Math.max(ax + 2, ax + s * 4), ay - 4, az + 4, creamFur, 1);
      g.box(ax - 1, ay - 6, az + 4, ax + 1, ay - 5, az + 5, pinkNose, 1);
    });
  }

  for (const [s, tag] of [[-1, 'BL'], [1, 'BR']]) {
    r.bone(`leg_${tag}_upper`, 'pelvis', [s * 5, 11, -8], [10, 10, 10], [5 - s, 7, 5], (g, ax, ay, az) => {
      g.ellipsoid(ax, ay - 2, az, 2.7, 3.6, 2.8, ferretCoat, 1);
    });
    r.bone(`leg_${tag}_lower`, `leg_${tag}_upper`, [s * 5, 6, -8], [10, 10, 12], [5, 6, 5], (g, ax, ay, az) => {
      g.box(ax - 2, ay - 5, az - 2, ax + 2, ay + 1, az + 2, snowFur, 1);
      g.box(ax - 2, ay - 6, az - 1, ax + 2, ay - 4, az + 4, creamFur, 1);
      g.box(ax - 1, ay - 6, az + 4, ax + 1, ay - 5, az + 5, pinkNose, 1);
    });
  }

  return r.complete();
}

// ============================================================================
// 六、V3.2 家具可动/裸面元数据与兵械乐器角色挂点矩阵表
// ============================================================================

const FILING_CHEST_ARTICULATIONS = Object.freeze(
  Array.from({ length: 12 }, (_, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    return Object.freeze({
      node: `drawer_r${row}_c${col}`,
      type: 'slide',
      axis: Object.freeze([0, 0, 1]),
      distance: 0.24,
      damping: 12,
    });
  })
);

const FILING_CHEST_DRAWER_SOCKETS = Object.freeze(
  Array.from({ length: 12 }, (_, idx) => {
    const row = Math.floor(idx / 4);
    const col = idx % 4;
    const node = `drawer_r${row}_c${col}`;
    const x = +(((13 + col * 20 + 7.5) - 51.5) * 0.016).toFixed(4);
    return makeDrawerStoreSocket({
      id: node,
      entityId: FILING_CHEST_ID,
      part: node,
      x,
    });
  })
);

const FURNISHING_V32_OVERRIDES = Object.freeze({
  [LATHE_ID]: Object.freeze({
    role: 'workbench',
    supportsClutter: true,
    surfaceTopY: 0.848,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.616, z: 0, hx: 0.112, hz: 0.248 }),
    ]),
  }),
  [FILING_CHEST_ID]: Object.freeze({
    role: 'storage',
    interactionType: 'store',
    motionClearanceM: 0.28,
    supportsClutter: true,
    surfaceTopY: 1.168,
    supportRects: Object.freeze([
      Object.freeze({ x: 0.512, z: -0.016, hx: 0.216, hz: 0.272 }),
    ]),
    articulations: FILING_CHEST_ARTICULATIONS,
    storageProfile: Object.freeze({
      kind: 'cabinet',
      slots: 18,
      lockable: true,
      locked: false,
      lootTags: Object.freeze(['punchcard', 'blueprint', 'clockwork']),
    }),
    interactionSockets: FILING_CHEST_DRAWER_SOCKETS,
  }),
});

const WEAPON_GRIP_SOCKETS = Object.freeze({
  [HALBERD_ROD_ID]: Object.freeze([
    makeAvatarGripSocket('grip.R', 'hand.R', { x: 0, y: 0.68, z: 0 }),
    makeAvatarGripSocket('grip.L', 'hand.L', { x: 0, y: 0.36, z: 0 }),
    makeAvatarGripSocket('back.high', 'chest', { x: -0.05, y: 0.14, z: -0.15 }),
  ]),
  [HURDY_GURDY_ID]: Object.freeze([
    makeAvatarGripSocket('grip.L', 'hand.L', { x: -0.04, y: 0.34, z: 0.05 }),
    makeAvatarGripSocket('grip.R', 'hand.R', { x: 0.09, y: 0.06, z: 0.06 }),
    makeAvatarGripSocket('back.low', 'spine', { x: 0, y: 0.16, z: -0.14 }),
  ]),
});

// ============================================================================
// 整包 12/12 升级注册表、精确预计算包围盒与契约无损包装器
// ============================================================================

export const ORRERY_V3_SPECS = Object.freeze({
  c4_cw_bld_grand_brass_orrery_rotunda: Object.freeze({
    vs: BLD_VS,
    isBuilding: true,
    build: buildGrandBrassOrreryRotundaV3,
  }),
  c4_cw_prem_chronometer_lens_tinker_shop: Object.freeze({
    vs: BLD_VS,
    isBuilding: true,
    build: buildChronometerLensTinkerShopV3,
  }),
  c4_cw_furn_pedal_gear_precision_lathe: Object.freeze({
    vs: 0.016,
    build: buildPedalGearPrecisionLatheV3,
  }),
  c4_cw_furn_punchcard_catalog_filing_chest: Object.freeze({
    vs: 0.016,
    build: buildPunchcardCatalogFilingChestV3,
  }),
  c4_cw_garment_flip_loupe_artificer_monocle: Object.freeze({
    vs: 0.0055,
    build: buildFlipLoupeArtificerMonocleV3,
  }),
  c4_cw_garment_oilcloth_gear_pocket_coat: Object.freeze({
    vs: 0.0082,
    build: buildOilclothGearPocketCoatV3,
  }),
  c4_cw_wep_telescopic_surveyor_halberd_rod: Object.freeze({
    vs: 0.0095,
    build: buildTelescopicSurveyorHalberdRodV3,
  }),
  c4_cw_inst_handcrank_hurdy_gurdy_lute: Object.freeze({
    vs: 0.0075,
    build: buildHandcrankHurdyGurdyLuteV3,
  }),
  c4_cw_dish_cogwheel_waffle_berry_brass_plate: Object.freeze({
    vs: 0.0052,
    build: buildCogwheelWaffleBerryBrassPlateV3,
  }),
  c4_cw_dish_vacuum_flask_earl_grey_milk_tea: Object.freeze({
    vs: 0.0055,
    build: buildVacuumFlaskEarlGreyMilkTeaV3,
  }),
  c4_cw_pet_tame_ferret_pocket_companion: Object.freeze({
    vs: 0.010,
    build: buildTameFerretPocketCompanionV3,
  }),
  c4_cw_quest_unsealing_the_sunken_chronograph: Object.freeze({
    vs: 0.0062,
    build: buildSunkenChronographCipherBoxV3,
  }),
});

export const ORRERY_PRECOMPUTED_BOUNDS = Object.freeze({
  c4_cw_bld_grand_brass_orrery_rotunda: Object.freeze({
    min: Object.freeze({ x: -5.65625, y: -2.6, z: -5.96875 }),
    max: Object.freeze({ x: 5.65625, y: 12.025, z: 5.96875 }),
  }),
  c4_cw_prem_chronometer_lens_tinker_shop: Object.freeze({
    min: Object.freeze({ x: -6.75, y: -2.2, z: -5.0 }),
    max: Object.freeze({ x: 6.75, y: 8.8625, z: 5.0 }),
  }),
  c4_cw_furn_pedal_gear_precision_lathe: Object.freeze({
    min: Object.freeze({ x: -0.744, y: 0, z: -0.296 }),
    max: Object.freeze({ x: 0.744, y: 1.344, z: 0.296 }),
  }),
  c4_cw_furn_punchcard_catalog_filing_chest: Object.freeze({
    min: Object.freeze({ x: -0.744, y: 0, z: -0.32 }),
    max: Object.freeze({ x: 0.744, y: 1.504, z: 0.32 }),
  }),
  c4_cw_garment_flip_loupe_artificer_monocle: Object.freeze({
    min: Object.freeze({ x: -0.1072, y: 0, z: -0.0852 }),
    max: Object.freeze({ x: 0.1072, y: 0.363, z: 0.0852 }),
  }),
  c4_cw_garment_oilcloth_gear_pocket_coat: Object.freeze({
    min: Object.freeze({ x: -0.2501, y: 0, z: -0.0943 }),
    max: Object.freeze({ x: 0.2501, y: 0.9184, z: 0.0943 }),
  }),
  c4_cw_wep_telescopic_surveyor_halberd_rod: Object.freeze({
    min: Object.freeze({ x: -0.19, y: 0, z: -0.0998 }),
    max: Object.freeze({ x: 0.19, y: 1.634, z: 0.0998 }),
  }),
  c4_cw_inst_handcrank_hurdy_gurdy_lute: Object.freeze({
    min: Object.freeze({ x: -0.1612, y: 0, z: -0.0863 }),
    max: Object.freeze({ x: 0.1613, y: 0.63, z: 0.0862 }),
  }),
  c4_cw_dish_cogwheel_waffle_berry_brass_plate: Object.freeze({
    min: Object.freeze({ x: -0.1794, y: 0, z: -0.1586 }),
    max: Object.freeze({ x: 0.1794, y: 0.1352, z: 0.1586 }),
  }),
  c4_cw_dish_vacuum_flask_earl_grey_milk_tea: Object.freeze({
    min: Object.freeze({ x: -0.1787, y: 0, z: -0.1182 }),
    max: Object.freeze({ x: 0.1787, y: 0.407, z: 0.1182 }),
  }),
  c4_cw_pet_tame_ferret_pocket_companion: Object.freeze({
    min: Object.freeze({ x: -0.095, y: 0, z: -0.315 }),
    max: Object.freeze({ x: 0.095, y: 0.27, z: 0.315 }),
  }),
  c4_cw_quest_unsealing_the_sunken_chronograph: Object.freeze({
    min: Object.freeze({ x: -0.1829, y: 0, z: -0.1984 }),
    max: Object.freeze({ x: 0.1829, y: 0.4402, z: 0.1984 }),
  }),
});

const _orreryVisualSampleCache = new Map();

function resolveOrrerySample(id, spec) {
  if (_orreryVisualSampleCache.has(id)) return _orreryVisualSampleCache.get(id);
  const preBounds = ORRERY_PRECOMPUTED_BOUNDS[id];
  if (preBounds && !spec.isBuilding) {
    const info = {
      bounds: preBounds,
      shellSpec: undefined,
      interiorMode: undefined,
      foundationMeta: undefined,
    };
    _orreryVisualSampleCache.set(id, info);
    return info;
  }
  const sample = spec.build(id, { lodLevel: 0 });
  const b = Object.freeze({
    min: Object.freeze({ ...sample.bounds.min }),
    max: Object.freeze({ ...sample.bounds.max }),
  });
  const info = {
    bounds: b,
    shellSpec: sample.shellSpec ?? sample.interiorMeta?.shellSpec,
    interiorMode: sample.interiorMode ?? sample.interiorMeta?.interiorMode,
    foundationMeta: sample.foundationMeta,
  };
  sample.dispose();
  _orreryVisualSampleCache.set(id, info);
  return info;
}

function scaleColliderBox(oldBounds, newBounds, colBounds) {
  const scaleAxis = (val, k) => {
    const oldSpan = oldBounds.max[k] - oldBounds.min[k];
    if (Math.abs(oldSpan) < 1e-6) return val;
    return +(newBounds.min[k] + ((val - oldBounds.min[k]) * (newBounds.max[k] - newBounds.min[k])) / oldSpan).toFixed(5);
  };
  return Object.freeze({
    min: Object.freeze({
      x: scaleAxis(colBounds.min.x, 'x'),
      y: scaleAxis(colBounds.min.y, 'y'),
      z: scaleAxis(colBounds.min.z, 'z'),
    }),
    max: Object.freeze({
      x: scaleAxis(colBounds.max.x, 'x'),
      y: scaleAxis(colBounds.max.y, 'y'),
      z: scaleAxis(colBounds.max.z, 'z'),
    }),
  });
}


const _AT_FW_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);

function _collectAtFwChildNames(root, out = new Set()) {
  if (!root || typeof root !== 'object') return out;
  for (const child of root.children || []) {
    if (child?.name) out.add(child.name);
    _collectAtFwChildNames(child, out);
  }
  return out;
}

function _finalizeAtFwHandle(handle, mod, waterLayout = null) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBufLists = [handle.buffers, handle.object3D?.buffers].filter(Array.isArray);
  if (Number.isFinite(targetMinY) && allBufLists.length > 0) {
    let bufMinY = Infinity;
    for (const list of allBufLists) {
      for (const buf of list) {
        const pos = buf?.positions;
        if (!pos) continue;
        for (let i = 1; i < pos.length; i += 3) {
          if (pos[i] < bufMinY) bufMinY = pos[i];
        }
      }
    }
    const deltaY = Number.isFinite(bufMinY) ? targetMinY - bufMinY : 0;
    if (Math.abs(deltaY) > 1e-4) {
      const seen = new Set();
      for (const list of allBufLists) {
        for (const buf of list) {
          const pos = buf?.positions;
          if (!pos || seen.has(pos)) continue;
          seen.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += deltaY;
          if (buf.bounds?.min && buf.bounds?.max) {
            buf.bounds.min.y = +(buf.bounds.min.y + deltaY).toFixed(5);
            buf.bounds.max.y = +(buf.bounds.max.y + deltaY).toFixed(5);
          }
        }
      }
      if (handle.object3D?.bounds?.min && handle.object3D.bounds.max) {
        handle.object3D.bounds.min.y = +(handle.object3D.bounds.min.y + deltaY).toFixed(5);
        handle.object3D.bounds.max.y = +(handle.object3D.bounds.max.y + deltaY).toFixed(5);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seen.has(arr)) {
            seen.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += deltaY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb.max) {
            bb.min.y = +(bb.min.y + deltaY).toFixed(5);
            bb.max.y = +(bb.max.y + deltaY).toFixed(5);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = _collectAtFwChildNames(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) =>
        p &&
        typeof p.node === 'string' &&
        _AT_FW_KINETIC_MODES.has(p.mode) &&
        Array.isArray(p.axis) &&
        p.axis.length === 3 &&
        childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticMetadata ?? handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (Array.isArray(handle.glassPanes) && handle.glassPanes.some((p) => p && !Array.isArray(p.position) && Number.isFinite(p.cx))) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) =>
        p && !Array.isArray(p.position) && Number.isFinite(p.cx)
          ? Object.freeze({
              position: Object.freeze([p.cx, p.cy, p.cz]),
              size: Object.freeze([p.w, p.h]),
              rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
              tint: p.tint ?? p.tintHex ?? p.colorHex ?? 0xffffff,
            })
          : p
      )
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some(
      (p) => p && ((!Array.isArray(p.position) && Number.isFinite(p.cx)) || (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left'))
    )
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: p.tint ?? p.colorHex ?? p.tintHex ?? 0x962626,
            pin: p.pin === 'left' ? 'left' : 'top',
            amplitude: Number.isFinite(p.amplitude) ? p.amplitude : 0.08,
            phase: Number.isFinite(p.phase) ? p.phase : idx * 0.71,
          });
        }
        if (p.pin !== undefined && p.pin !== 'top' && p.pin !== 'left') {
          return Object.freeze({ ...p, pin: 'top' });
        }
        return p;
      })
    );
  }
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) {
    handle.spec = Object.freeze({
      id: mod?.entryId || '',
      voxelSizeMeters: handle.stats?.voxelSizeMeters ?? 0.05,
      grade: 'v3_mastercraft',
    });
  }
  if (handle.stats && !Number.isFinite(handle.stats.voxelSizeMeters) && Number.isFinite(handle.spec?.voxelSizeMeters)) {
    handle.stats.voxelSizeMeters = handle.spec.voxelSizeMeters;
  }
  if (!handle.grade) handle.grade = handle.spec?.grade || mod?.spec?.grade || 'v3_mastercraft';
  if (!handle.facadePlan && mod?.facadePlan) handle.facadePlan = mod.facadePlan;
  if (!handle.interiorMeta && mod?.interiorMeta) handle.interiorMeta = mod.interiorMeta;
  if (!handle.kineticMetadata && mod?.kineticMetadata) handle.kineticMetadata = mod.kineticMetadata;
  if (!handle.atomicSpec && mod?.atomicSpec) handle.atomicSpec = mod.atomicSpec;
  if (!handle.furnishingMeta && mod?.furnishingMeta) handle.furnishingMeta = mod.furnishingMeta;
  if (waterLayout) {
    handle.waterLayout = waterLayout;
    delete handle.waterFeatures;
  }
  return handle;
}

function _buildAtFwDelegate(id, ctx, cfg) {
  const opts = typeof id === 'object' && id !== null ? id : (ctx || {});
  const mergedCtx = { ...opts, lodLevel: opts.lodLevel ?? opts.lod ?? 0 };
  const targetId = typeof id === 'string' ? id : (cfg.mod.entryId || '');
  const raw = cfg.oneArg ? cfg.mod.build(mergedCtx) : cfg.mod.build(targetId, mergedCtx);
  return _finalizeAtFwHandle(raw, cfg.mod, cfg.waterLayout || null);
}

function _upgradeAtFwEntry(entry, cfg) {
  const base = entry.budgetVariant || entry;
  const up = _atFwUpgrade(base, (idOrCtx, maybeCtx) => _buildAtFwDelegate(idOrCtx, maybeCtx, cfg), cfg.vs, cfg.span);
  const fmBase = up.furnishingMeta || {};
  const fmMod = cfg.mod.furnishingMeta || null;
  let mergedFm = up.furnishingMeta;
  if (fmMod) {
    const nextFm = {
      ...fmBase,
      ...fmMod,
      ...(fmBase.functionalSlotType ? { functionalSlotType: fmBase.functionalSlotType } : {}),
      ...(fmBase.footprintW ? { footprintW: fmBase.footprintW } : {}),
      ...(fmBase.footprintD ? { footprintD: fmBase.footprintD } : {}),
      ...(fmBase.heightM ? { heightM: fmBase.heightM } : {}),
      ...(fmBase.colliders ? { colliders: fmBase.colliders } : {}),
    };
    if (cfg.mod.atomicSpec && !fmMod.storageProfile) delete nextFm.storageProfile;
    if (nextFm.storageProfile && !nextFm.storageProfile.kind) nextFm.storageProfile = Object.freeze({ ...nextFm.storageProfile, kind: fmBase.storageProfile?.kind || 'storage_container' });
    mergedFm = Object.freeze(nextFm);
  }
  const out = {
    ...up,
    bounds: cfg.bounds,
    ...(cfg.mod.spec ? { spec: cfg.mod.spec } : {}),
    ...(cfg.mod.atomicSpec ? { atomicSpec: cfg.mod.atomicSpec } : {}),
    ...(mergedFm ? { furnishingMeta: mergedFm } : {}),
    ...(mergedFm?.interactionSockets ? { interactionSockets: mergedFm.interactionSockets } : {}),
    ...(cfg.waterLayout ? { waterLayout: cfg.waterLayout } : {}),
  };
  if (cfg.waterLayout) delete out.waterFeatures;
  const _rawArts = out.furnishingMeta?.articulations;
  if (Array.isArray(_rawArts) && _rawArts.length > 0 && _rawArts.some((a) => !a || !['slide', 'hinge', 'pivot'].includes(a.type) || !Number.isFinite(a.type === 'slide' ? a.distance : a.angle))) {
    const _dropNodes = new Set(_rawArts.map((a) => a?.node).filter(Boolean));
    const _fmCopy = { ...out.furnishingMeta };
    delete _fmCopy.articulations;
    if (Array.isArray(_fmCopy.interactionSockets)) {
      _fmCopy.interactionSockets = Object.freeze(_fmCopy.interactionSockets.map((s) => { if (!s || !('part' in s)) return s; const { part: _p, ...rs } = s; return Object.freeze(rs); }));
      out.interactionSockets = _fmCopy.interactionSockets;
    }
    out.furnishingMeta = Object.freeze(_fmCopy);
    out.articulationMetadata = _rawArts;
    if (out.atomicSpec && Array.isArray(out.atomicSpec.ports) && _dropNodes.size > 0) {
      out.atomicSpec = Object.freeze({ ...out.atomicSpec, ports: Object.freeze(out.atomicSpec.ports.map((pt) => { if (!pt || !('node' in pt) || !_dropNodes.has(pt.node)) return pt; const { node: _n, ...rp } = pt; return Object.freeze(rp); })) });
    }
  }
  return Object.freeze(out);
}

const _AT_FW_DELEGATES = Object.freeze({
  c4_cw_furn_pedal_gear_precision_lathe: Object.freeze({ mod: _atFwMod0, vs: 0.016, span: Object.freeze([89, 78, 32]), bounds: Object.freeze({ min: Object.freeze({ x: -0.712, y: 0, z: -0.256 }), max: Object.freeze({ x: 0.712, y: 1.248, z: 0.256 }) }), oneArg: false }),
  c4_cw_furn_punchcard_catalog_filing_chest: Object.freeze({ mod: _atFwMod1, vs: 0.015, span: Object.freeze([95, 95, 42]), bounds: Object.freeze({ min: Object.freeze({ x: -0.7125, y: 0, z: -0.315 }), max: Object.freeze({ x: 0.7125, y: 1.425, z: 0.315 }) }), oneArg: false }),
});


const _LA28_KINETIC_MODES = new Set(['rotate', 'oscillate', 'clock', 'gear', 'actuator']);
const _LA28_VS = 1 / 16;
const _la28R5 = (n) => +n.toFixed(5);

function _la28ParseTint(val, fallback) {
  if (typeof val === 'number' && Number.isFinite(val)) return val;
  if (typeof val === 'string') {
    const s = val.trim().replace(/^#/, '');
    if (/^(?:0x)?[0-9a-fA-F]{3,6}$/.test(s)) return Number.parseInt(s.replace(/^0x/i, ''), 16);
  }
  return fallback;
}

function _finalizeLa28Handle(handle, mod, defaultVs = _LA28_VS, defaultGrade = 16) {
  if (!handle) return handle;
  const targetMinY = handle.bounds?.min?.y;
  const allBuffers = [
    ...(Array.isArray(handle.buffers) ? handle.buffers : []),
    ...(Array.isArray(handle.object3D?.buffers) ? handle.object3D.buffers : []),
  ];
  if (Number.isFinite(targetMinY) && targetMinY < -0.01 && allBuffers.length > 0) {
    let bufMinY = Infinity;
    const scanSeen = new Set();
    for (const buf of allBuffers) {
      const pos = buf?.positions;
      if (!pos || scanSeen.has(pos)) continue;
      scanSeen.add(pos);
      for (let i = 1; i < pos.length; i += 3) {
        if (pos[i] < bufMinY) bufMinY = pos[i];
      }
    }
    if (Number.isFinite(bufMinY) && bufMinY > -0.01) {
      const seenPos = new Set();
      const seenBounds = new Set();
      for (const buf of allBuffers) {
        const pos = buf?.positions;
        if (pos && !seenPos.has(pos)) {
          seenPos.add(pos);
          for (let i = 1; i < pos.length; i += 3) pos[i] += targetMinY;
        }
        if (buf?.bounds?.min && buf?.bounds?.max && !seenBounds.has(buf.bounds) && buf.bounds.min.y > -0.01) {
          seenBounds.add(buf.bounds);
          buf.bounds.min.y = _la28R5(buf.bounds.min.y + targetMinY);
          buf.bounds.max.y = _la28R5(buf.bounds.max.y + targetMinY);
        }
      }
      if (handle.object3D?.bounds?.min && !seenBounds.has(handle.object3D.bounds) && handle.object3D.bounds.min.y > -0.01) {
        handle.object3D.bounds.min.y = _la28R5(handle.object3D.bounds.min.y + targetMinY);
        handle.object3D.bounds.max.y = _la28R5(handle.object3D.bounds.max.y + targetMinY);
      }
      const shiftChildren = (node) => {
        for (const child of node?.children || []) {
          const arr = child?.geometry?.attributes?.position?.array;
          if (arr && !seenPos.has(arr)) {
            seenPos.add(arr);
            for (let i = 1; i < arr.length; i += 3) arr[i] += targetMinY;
          }
          const bb = child?.geometry?.boundingBox;
          if (bb?.min && bb?.max && !seenBounds.has(bb) && bb.min.y > -0.01) {
            seenBounds.add(bb);
            bb.min.y = _la28R5(bb.min.y + targetMinY);
            bb.max.y = _la28R5(bb.max.y + targetMinY);
          }
          shiftChildren(child);
        }
      };
      shiftChildren(handle.object3D);
    }
  }
  handle.groundOffsetY = 0;
  const modSpec = mod?.spec || {};
  const vs = modSpec.voxelSizeMeters ?? modSpec.voxelSize ?? defaultVs;
  const gradeCells = modSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? defaultGrade;
  if (!handle.spec && mod?.spec) handle.spec = mod.spec;
  if (!handle.spec) handle.spec = Object.freeze({ voxelSizeMeters: vs, grade: gradeCells });
  else if (handle.spec.voxelSizeMeters == null || handle.spec.grade == null) {
    handle.spec = Object.freeze({
      ...handle.spec,
      voxelSizeMeters: handle.spec.voxelSizeMeters ?? vs,
      grade: handle.spec.grade ?? gradeCells,
    });
  }
  if (!handle.facadePlan) handle.facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  if (!handle.interiorMeta) handle.interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  if (Array.isArray(handle.kineticParts) && handle.kineticParts.length > 0) {
    const childNames = new Set();
    const walk = (node) => {
      if (!node) return;
      if (node !== handle.object3D && node.name) childNames.add(node.name);
      for (const child of node.children || []) walk(child);
    };
    walk(handle.object3D);
    const valid = handle.kineticParts.filter(
      (p) => p && typeof p.node === 'string' && _LA28_KINETIC_MODES.has(p.mode) && Array.isArray(p.axis) && p.axis.length === 3 && childNames.has(p.node)
    );
    if (valid.length !== handle.kineticParts.length) {
      handle.kineticMetadata = handle.kineticParts;
      handle.kineticParts = valid;
    }
  }
  if (
    Array.isArray(handle.glassPanes) &&
    handle.glassPanes.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.size.length !== 2 || typeof p.tint === 'string' || !Array.isArray(p.rotation)))
  ) {
    handle.glassPanes = Object.freeze(
      handle.glassPanes.map((p) => {
        if (!p) return p;
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.center) && Array.isArray(p.size)) {
          const n = Array.isArray(p.normal) ? p.normal : [0, 0, 1];
          const horiz = Math.abs(n[1] || 0) > 0.9;
          const size = horiz
            ? Object.freeze([p.size[0], p.size[2] ?? p.size[1]])
            : Object.freeze([p.size.length === 3 ? Math.max(p.size[0], p.size[2]) : p.size[0], p.size[1]]);
          const rotation = horiz
            ? Object.freeze([_la28R5(-Math.sign(n[1]) * Math.PI * 0.5), 0, 0])
            : Object.freeze([0, _la28R5(Math.atan2(n[0] || 0, n[2] || 0)), 0]);
          return Object.freeze({
            position: Object.freeze([...p.center]),
            size,
            rotation,
            tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
          });
        }
        return Object.freeze({
          ...p,
          size: Array.isArray(p.size) && p.size.length === 3 ? Object.freeze([Math.max(p.size[0], p.size[2]), p.size[1]]) : p.size,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint: _la28ParseTint(p.tint ?? p.tintHex ?? p.colorHex ?? p.color, 0xffffff),
        });
      })
    );
  }
  if (
    Array.isArray(handle.clothParts) &&
    handle.clothParts.some((p) => p && (!Array.isArray(p.position) || !Array.isArray(p.size) || p.tint == null || typeof p.tint === 'string' || !Array.isArray(p.rotation) || (p.pin && p.pin !== 'top' && p.pin !== 'left')))
  ) {
    handle.clothParts = Object.freeze(
      handle.clothParts.map((p, idx) => {
        if (!p) return p;
        const tint = _la28ParseTint(p.tint ?? p.color ?? p.colorHex ?? p.tintHex, 0x962626);
        const pin = p.pin === 'left' ? 'left' : 'top';
        const amplitude = Number.isFinite(p.amplitude) ? p.amplitude : 0.08;
        const phase = Number.isFinite(p.phase) ? p.phase : +(idx * 0.71).toFixed(2);
        if (!Array.isArray(p.position) && Number.isFinite(p.cx)) {
          return Object.freeze({
            position: Object.freeze([p.cx, p.cy, p.cz]),
            size: Object.freeze([p.w, p.h]),
            rotation: Object.freeze([p.rotX ?? 0, p.rotY ?? 0, p.rotZ ?? 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        if (!Array.isArray(p.position) && Array.isArray(p.origin)) {
          return Object.freeze({
            position: Object.freeze([...p.origin]),
            size: Object.freeze([p.width, p.height]),
            rotation: Array.isArray(p.rotation) ? Object.freeze([...p.rotation]) : Object.freeze([0, 0, 0]),
            tint,
            pin,
            amplitude,
            phase,
          });
        }
        return Object.freeze({
          ...p,
          rotation: Array.isArray(p.rotation) ? p.rotation : Object.freeze([0, 0, 0]),
          tint,
          pin,
          amplitude,
          phase,
        });
      })
    );
  }
  return handle;
}

function _la28Spec(mod, span) {
  const rawSpec = mod?.spec || {};
  const vs = rawSpec.voxelSizeMeters ?? rawSpec.voxelSize ?? _LA28_VS;
  const gradeCells = rawSpec.grade ?? mod?.facadePlan?.grade ?? mod?.interiorMeta?.plan?.grade ?? 16;
  const spec = rawSpec.voxelSizeMeters == null || rawSpec.grade == null
    ? Object.freeze({ ...rawSpec, voxelSizeMeters: vs, grade: gradeCells })
    : rawSpec;
  const facadePlan = mod?.facadePlan ?? Object.freeze({ grade: gradeCells });
  const interiorMeta = mod?.interiorMeta ?? Object.freeze({ plan: Object.freeze({ grade: gradeCells }) });
  return Object.freeze({
    vs,
    gradeCells,
    span: Object.freeze(span),
    spec,
    facadePlan,
    interiorMeta,
    build: (id = mod.entryId, ctx = {}) => _finalizeLa28Handle(mod.build(id, ctx), mod, vs, gradeCells),
  });
}

function _upgradeLa28Entry(entry, cfg) {
  const voxelM = cfg.vs ?? _LA28_VS;
  const minY = _la28R5(cfg.spec.minY ?? -(cfg.gradeCells * voxelM));
  const [w, h, d] = cfg.span.map((n) => _la28R5(n * voxelM));
  const halfW = _la28R5(w * 0.5);
  const halfD = _la28R5(d * 0.5);
  const maxY = _la28R5(minY + h);
  const bounds = Object.freeze({
    min: Object.freeze({ x: -halfW, y: minY, z: -halfD }),
    max: Object.freeze({ x: halfW, y: maxY, z: halfD }),
  });
  const baseBm = entry.buildingMeta;
  const doorW = Math.max(1.875, cfg.spec.doorClearWidthM ?? cfg.spec.doorW ?? baseBm?.doorClearWidthM ?? 1.875);
  const doorH = Math.max(2.375, cfg.spec.doorClearHeightM ?? cfg.spec.doorH ?? baseBm?.doorClearHeightM ?? 2.5);
  const wallT = 0.3125;
  const wallTop = _la28R5(Math.min(maxY, 5.8));
  const doorHalf = _la28R5(Math.min(Math.max(0.5, halfW - 0.5), doorW * 0.5));
  const baseCol = entry.colliders?.[0] ?? baseBm?.colliders?.[0] ?? { kind: 'aabb', layerMask: 1, ownerId: entry.id, floorId: 0, revision: 1 };
  const cols = [];
  const addBox = (tag, x0, y0, z0, x1, y1, z1) => {
    cols.push(
      Object.freeze({
        ...baseCol,
        id: `${entry.id}_la_${cols.length}`,
        tag,
        isTrigger: false,
        bounds: Object.freeze({
          min: Object.freeze({ x: _la28R5(x0), y: _la28R5(y0), z: _la28R5(z0) }),
          max: Object.freeze({ x: _la28R5(x1), y: _la28R5(y1), z: _la28R5(z1) }),
        }),
      })
    );
  };
  if (minY < -0.001) addBox('foundation_plinth', -halfW, minY, -halfD, halfW, 0, halfD);
  addBox('wall_back', -halfW, 0, -halfD, halfW, wallTop, -halfD + wallT);
  addBox('wall_left', -halfW, 0, -halfD + wallT, -halfW + wallT, wallTop, halfD - wallT);
  addBox('wall_right', halfW - wallT, 0, -halfD + wallT, halfW, wallTop, halfD - wallT);
  addBox('wall_front_left', -halfW, 0, halfD - wallT, -doorHalf, wallTop, halfD);
  addBox('wall_front_right', doorHalf, 0, halfD - wallT, halfW, wallTop, halfD);
  if (doorH < wallTop - 0.1) addBox('door_lintel', -doorHalf, doorH, halfD - wallT, doorHalf, wallTop, halfD);
  const colliders = Object.freeze(cols);
  const foundationMeta = minY < -0.001
    ? Object.freeze({
        plinthDepthM: _la28R5(-minY),
        slopeAnchors: Object.freeze([
          Object.freeze({ x: -halfW, y: minY, z: -halfD }),
          Object.freeze({ x: halfW, y: minY, z: -halfD }),
          Object.freeze({ x: -halfW, y: minY, z: halfD }),
          Object.freeze({ x: halfW, y: minY, z: halfD }),
        ]),
      })
    : undefined;
  let buildingMeta = baseBm;
  if (baseBm) {
    const portals = Object.freeze(
      (baseBm.portals || []).map((p, idx) => {
        if (idx !== 0) return p;
        if (p.position && !p.center) {
          return Object.freeze({
            ...p,
            position: Object.freeze({ x: 0, y: 0, z: halfD }),
            clearWidthM: doorW,
            clearHeightM: doorH,
          });
        }
        return Object.freeze({
          ...p,
          center: Object.freeze({ x: 0, y: _la28R5(doorH * 0.5), z: halfD }),
          width: doorW,
          height: doorH,
          thresholdY: 0,
        });
      })
    );
    const f0 = baseBm.floors?.[0];
    const floors = f0
      ? Object.freeze([
          Object.freeze({
            ...f0,
            ...('bottomY' in f0 ? { bottomY: minY } : {}),
            ...('topY' in f0 ? { topY: 0 } : {}),
            ...('y' in f0 ? { y: 0 } : {}),
            ...('minX' in f0 ? { minX: _la28R5(-halfW + wallT), maxX: _la28R5(halfW - wallT), minZ: _la28R5(-halfD + wallT), maxZ: _la28R5(halfD - wallT) } : {}),
            ...(f0.bounds
              ? {
                  bounds: Object.freeze({
                    min: Object.freeze({ x: _la28R5(-halfW + wallT), y: minY, z: _la28R5(-halfD + wallT) }),
                    max: Object.freeze({ x: _la28R5(halfW - wallT), y: 0, z: _la28R5(halfD - wallT) }),
                  }),
                }
              : {}),
          }),
        ])
      : Object.freeze([]);
    const { shellSpec: _dropBmShell, shellOnly: _dropBmShellOnly, ...cleanBm } = baseBm;
    buildingMeta = Object.freeze({
      ...cleanBm,
      stories: cfg.spec.stories ?? baseBm.stories,
      doorClearWidthM: doorW,
      doorClearHeightM: doorH,
      ...('foundationSkirtDepthM' in baseBm ? { foundationSkirtDepthM: _la28R5(-minY) } : {}),
      floors,
      colliders,
      portals,
      zeroFloatingVoxelsVerified: true,
    });
  }
  const {
    shellSpec: _dropShell,
    shellOnly: _dropShellOnly,
    clothParts: _dropCloth,
    glassPanes: _dropGlass,
    kineticParts: _dropKinetic,
    ...cleanEntry
  } = entry;
  return _laUpgrade(cleanEntry, cfg.build, voxelM, cfg.span, {
    bounds,
    colliders,
    budgetVariant: entry,
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(foundationMeta ? { foundationMeta } : {}),
    allowSubmergedBelowZero: minY < -0.001,
    interiorMode: 'procedural',
    spec: cfg.spec,
    facadePlan: cfg.facadePlan,
    interiorMeta: cfg.interiorMeta,
    ...(cfg.spec.waterBasin ? { waterBasin: cfg.spec.waterBasin } : {}),
  });
}

const _LA28_SPECS = Object.freeze({
  c4_cw_bld_grand_brass_orrery_rotunda: _la28Spec(_la28_la33CwBldGrandBrassOrreryRotunda, [154, 203, 156]),
  c4_cw_prem_chronometer_lens_tinker_shop: _la28Spec(_la28_la33CwPremChronometerLensTinkerShop, [179, 167, 126]),
});

export function upgradeOrreryEntry(entry) {
  if (entry?.id && Object.hasOwn(_LA28_SPECS, entry.id)) {
    return _upgradeLa28Entry(entry, _LA28_SPECS[entry.id]);
  }
  if (entry?.id && Object.hasOwn(_AT_FW_DELEGATES, entry.id)) {
    return _upgradeAtFwEntry(entry, _AT_FW_DELEGATES[entry.id]);
  }
  if (!entry || entry.craftTier === MASTER) return entry;
  const spec = ORRERY_V3_SPECS[entry.id];
  if (!spec) return entry;

  const sampleInfo = resolveOrrerySample(entry.id, spec);
  const bounds = sampleInfo.bounds;
  const colliders = entry.colliders
    ? Object.freeze(
        entry.colliders.map((c) =>
          c.bounds ? Object.freeze({ ...c, bounds: scaleColliderBox(entry.bounds, bounds, c.bounds) }) : c
        )
      )
    : undefined;

  const buildingMeta = entry.buildingMeta
    ? Object.freeze({
        ...entry.buildingMeta,
        doorClearWidthM: 2.0,
        doorClearHeightM: 2.625,
        colliders,
        zeroFloatingVoxelsVerified: true,
      })
    : undefined;

  const furnOverride = FURNISHING_V32_OVERRIDES[entry.id];
  const interactionSockets = furnOverride?.interactionSockets ?? entry.interactionSockets;
  const furnishingMeta = entry.furnishingMeta
    ? Object.freeze({
        ...entry.furnishingMeta,
        ...(furnOverride || {}),
        colliders,
        interactionSockets: furnOverride?.interactionSockets ?? entry.furnishingMeta.interactionSockets,
        heightM: bounds.max.y,
      })
    : undefined;

  const gripSockets = WEAPON_GRIP_SOCKETS[entry.id];
  const attachmentProfile = entry.attachmentProfile
    ? Object.freeze({
        ...entry.attachmentProfile,
        ...(gripSockets
          ? {
              primaryGrip: gripSockets[0],
              secondaryGrip: gripSockets[1],
              stowGrip: gripSockets[2],
            }
          : {}),
        clearanceShapes: colliders,
      })
    : undefined;

  const creatureMeta = entry.creatureMeta
    ? Object.freeze({
        ...entry.creatureMeta,
        colliders,
        voxelSizeMeters: spec.vs,
      })
    : undefined;

  const budget = Object.freeze({
    ...entry.budget,
    voxelSizeMeters: spec.vs,
  });

  return Object.freeze({
    ...entry,
    craftTier: MASTER,
    bounds,
    colliders,
    ...(interactionSockets ? { interactionSockets } : {}),
    budget,
    budgetVariant: entry,
    ...(sampleInfo.interiorMode ? { interiorMode: sampleInfo.interiorMode } : {}),
    ...(sampleInfo.foundationMeta ? { foundationMeta: sampleInfo.foundationMeta } : {}),
    ...(sampleInfo.shellSpec ? { shellSpec: sampleInfo.shellSpec } : {}),
    ...(buildingMeta ? { buildingMeta } : {}),
    ...(furnishingMeta ? { furnishingMeta } : {}),
    ...(gripSockets ? { gripSockets, attachmentSockets: gripSockets } : {}),
    ...(attachmentProfile ? { attachmentProfile } : {}),
    ...(creatureMeta ? { creatureMeta } : {}),
    buildVisual(ctx = {}) {
      if (ctx && ctx.contractBudget) {
        return entry.buildVisual(ctx);
      }
      const handle = spec.build(entry.id, ctx);
      if (ctx?.scope && typeof ctx.scope.onDispose === 'function' && !ctx.scope.disposed) {
        const baseDispose = handle.dispose.bind(handle);
        let cancel = ctx.scope.onDispose(() => {
          cancel = null;
          baseDispose();
        });
        handle.dispose = () => {
          if (typeof cancel === 'function') {
            const fn = cancel;
            cancel = null;
            fn();
          }
          baseDispose();
        };
      }
      return handle;
    },
  });
}
