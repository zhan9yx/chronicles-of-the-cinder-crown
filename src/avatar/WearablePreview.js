import { VoxelCraftGrid } from '../core/VoxelCraftKernel.js';
import { paint } from '../core/VoxelV3SurfaceCraft.js';
import { inspectWearableDescriptor, sortBodyGaps } from '../core/creature_motion/BodyBindings.js';
import { createPlayableAvatar } from './PlayableAvatarRig.js';
import { sampleAvatarPose } from './AvatarActions.js';
import { WearableMounts } from './WearableMounts.js';
import { buildHeroModel } from './hero/HeroModel.js';

const minerHelm = 'c3_ca_garment_miner_lantern_brass_helm';
const minerPack = 'pack_c3_culture_commonwealth_copperanvil';

// Only this specific revision of the copperanvil sculpture has the following
// pedestal, pole and brow coordinates. Never infer a cut plane from a slot.
function minerHelmDescriptor(entry, source, lodLevel, crownY) {
  if (!Number.isFinite(crownY) || entry.id !== minerHelm || entry.garmentMeta?.slot !== 'headwear_hat' ||
      source?.dimX !== 58 || source.dimY !== 86 || source.dimZ !== 60 ||
      source.voxelSizeMeters !== 0.008 || !source.isSolid(29, 0, 28) ||
      !source.isSolid(29, 40, 28) || !source.isSolid(29, 46, 47)) return null;
  const walnut = paint('timber', 0x42281b);
  const shell = new VoxelCraftGrid(58, 86, 60, source);
  // Keep the aventail from y=28, including its two sides. The post touches
  // the crest inside the dome: remove only surviving walnut cells there.
  for (let y = 28; y <= 83; y++) for (let z = 0; z < 60; z++) for (let x = 0; x < 58; x++) {
    const cell = source.get(x, y, z);
    if (!cell) continue;
    const radius = Math.hypot(x - 29, z - 28);
    if (radius <= 8 && (y < 66 || (cell & 0xffffff) === walnut(x, y, z))) continue;
    shell.set(x, y, z, cell & 0xffffff, cell >>> 24);
  }
  const { buffers } = shell.meshWithBakedAO({ lodStep: lodLevel > 0 ? 2 : 1 });
  if (!buffers.some(b => b.materialKey === 'emissive_lamp')) return null;
  for (const buffer of buffers) {
    buffer.materialKey = buffer.materialKey === 'emissive_lamp' ? 'emissive_rune' : 'metallic_forged';
    // The lamp extends 8 cells beyond the back. Recover the brow axis,
    // then fit the rigid rim around the 34 x 34 x 36 portrait. Blend back
    // to the original dome above the hair instead of widening the crest.
    const p = buffer.positions;
    for (let i = 0; i < p.length; i += 3) {
      const x = p[i], z = p[i + 2] + 0.032;
      const y = 0.085 + p[i + 1];
      const radial = Math.hypot(x, z);
      const rim = (0.185 + (radial - 0.09) * 0.8) / Math.max(Math.abs(x), Math.abs(z), 0.001);
      const blend = Math.min(1, Math.max(0, (0.41 - y) / 0.07));
      p[i] = x * (1.28 + (rim - 1.28) * blend);
      p[i + 1] = y - crownY;
      p[i + 2] = z * (1.28 + (rim * 1.05 - 1.28) * blend);
    }
  }
  return {
    rigSchema: 'voxel_v3_wearable', lodLevel, wearableParts: { 'head.crown': buffers },
    garmentMeta: { ...entry.garmentMeta, id: entry.id, bodyMask: [],
      preserveMask: ['HEAD', 'NECK', 'HAND_L', 'HAND_R'] },
  };
}

// Body-cage garments use absolute bind cells. They cannot be reinterpreted as
// the socket-local triangle buffers consumed by the earlier WearableMounts.
function heroPreview(entry, outfit, descriptor, ctx = {}) {
  if (descriptor && (!entry.id || descriptor.id !== entry.id)) {
    throw Object.assign(new Error('穿戴部件与所选展品不符'), {
      code: 'WEARABLE_ID_MISMATCH', target: entry.id, reason: 'wearable_id_mismatch',
    });
  }
  const model = buildHeroModel(outfit, descriptor ? {
    body: ctx.body,
    appearance: { ears: ctx.ears ?? entry.previewEars ?? 'human' },
    garments: [descriptor],
  } : {});
  const passed = model.fitted.report.passed;
  const reason = passed ? undefined : 'garment_fit_failed';
  let disposed = false;
  return {
    wearableGap: !passed,
    reason,
    gaps: passed ? [] : [{ scope: 'wearable', target: entry.id, reason, detail: '穿戴净空检查未通过' }],
    note: !passed ? '试穿存在干涉，待适配。' : model.garments.length
      ? '服饰已穿在角色身上，可切换动作检查贴合。' : '未穿戴外装的角色素体。',
    handle: {
      assetId: entry.id, nativePreview: true, ephemeralPreview: true,
      craftTier: entry.craftTier, group: model.group, heroModel: model,
      get disposed() { return disposed; },
      dispose() {
        if (disposed) return;
        disposed = true;
        model.dispose();
      },
    },
  };
}

// The gallery owns an isolated rig. WearableMounts copies and fits the local
// buffers, so the source handle can be released without touching the actor.
export function buildWearablePreview({ entry, packId, heroOutfit } = {}, ctx = {}) {
  if (heroOutfit && packId === 'hero_wardrobe' && entry?.id === 'hero_wardrobe_' + heroOutfit) {
    return heroPreview(entry, heroOutfit);
  }
  if (typeof entry?.buildVisual !== 'function') {
    if (entry?.rigSchema === 'voxel_v3_wearable' && Array.isArray(entry.wearableParts)) {
      return heroPreview(entry, 'base', entry, ctx);
    }
    const id = typeof entry?.id === 'string' ? entry.id : null;
    throw Object.assign(new Error('缺少可构建的穿戴入口'), {
      code: 'MISSING_BUILD_VISUAL', reason: 'missing_build_visual', target: id, detail: 'entry.buildVisual missing',
    });
  }
  let grid;
  const adapt = packId === minerPack && entry.id === minerHelm;
  const source = entry.buildVisual({ ...ctx, mode: 'wearable',
    inspectGrid(g, key = 'root') {
      if (adapt && key === 'root') grid = g;
      ctx.inspectGrid?.(g, key);
    },
  });
  let avatar, mounts, keepSource = false;
  try {
    const ready = source?.rigSchema === 'voxel_v3_wearable';
    if (ready && Array.isArray(source.wearableParts)) {
      // The factory owns the release callback. Only its data crosses the
      // strict wearable schema boundary, including any unknown fields.
      const { dispose: _dispose, ...descriptor } = source;
      return heroPreview(entry, 'base', descriptor, ctx);
    }
    const headSockets = ctx.headSockets ?? true;
    if (ready || adapt) {
      avatar = createPlayableAvatar({
        actorId: ctx.actorId ?? ('gallery/' + entry.id),
        raceId: ctx.raceId,
        heightScale: ctx.heightScale,
        bodyBuildId: ctx.bodyBuildId,
        channels: ctx.channels,
        headSockets,
      });
    }
    const descriptor = ready ? source :
      adapt && minerHelmDescriptor(entry, grid, ctx.lodLevel ?? 0, avatar.sockets['head.crown']?.position.y);
    if (!descriptor) {
      avatar?.dispose();
      keepSource = true;
      const inspected = inspectWearableDescriptor(source ?? entry, { garmentLike: true });
      const reason = inspected.staticLegacy ? 'static_legacy_garment' : (inspected.gaps[0]?.reason ?? 'static_legacy_garment');
      const rawGaps = inspected.gaps.length
        ? inspected.gaps.map(g => (g.target === null && entry.id ? { ...g, target: entry.id } : g))
        : [{ scope: 'wearable', target: entry.id ?? null, reason, detail: 'missing voxel_v3_wearable descriptor' }];
      return {
        handle: source, wearableGap: true, reason, gaps: sortBodyGaps(rawGaps),
        note: '旧单壳 | 待云端分骨升级，当前仅展示原件。',
      };
    }
    mounts = new WearableMounts({ avatar, fitResolver: ctx.fitResolver, channels: ctx.channels });
    const result = mounts.applyAppearance({ actorId: avatar.actorId, equippedIds: [entry.id] }, () => descriptor);
    if (!result.ok) {
      throw Object.assign(new Error(result.reasonZh), {
        code: result.code, reason: result.reason, target: result.target ?? null, detail: result.detail ?? null,
      });
    }
    let last = 0, disposed = false;
    return {
      note: adapt && source !== descriptor ? '可穿戴实装 | 已拆除矿灯盔的底座和木杆。' : '可穿戴实装 | 使用独立穿戴部件。',
      wearableGap: false,
      gaps: sortBodyGaps([]),
      handle: {
        assetId: entry.id, nativePreview: true, craftTier: entry.craftTier,
        group: avatar.root, avatar, mounts,
        animate(t, clip = 'idle', params = {}) {
          if (disposed) return;
          sampleAvatarPose(avatar, { clip, elapsedMs: (params.actionElapsed ?? t) * 1000 });
          mounts.update(Math.max(0, t - last), params.distanceM);
          if (!ctx.channels) avatar.channels.update(t, params.hour);
          last = t;
        },
        dispose() {
          if (disposed) return;
          disposed = true;
          mounts.dispose();
          avatar.dispose();
        },
      },
    };
  } catch (error) {
    mounts?.dispose();
    avatar?.dispose();
    throw error;
  } finally {
    if (!keepSource) source?.dispose?.();
  }
}
