import { buildWearablePreview } from '../../avatar/WearablePreview.js';

export function buildGalleryWearable(item, context, viewer) {
  const preview = buildWearablePreview(item, context);
  if (preview.handle?.heroModel) attachHeroWardrobeStage(preview.handle, viewer);
  return preview;
}

// Drive the same bone matrices as the export poses. No second animation
// controller may write to these meshes after the fitting stage.
function attachHeroWardrobeStage(handle, viewer) {
  const model = handle.heroModel;
  const view = (yaw, pitch = 0, close = false) => {
    viewer.autoSpin = false;
    document.getElementById('btn-spin')?.classList.remove('active');
    viewer.turntableGroup.rotation.y = 0;
    viewer.yaw = yaw;
    viewer.pitch = pitch;
    viewer.target.copy(viewer.defaultView.target);
    viewer.distance = viewer.defaultView.distance;
    if (close) {
      viewer.target.y = model.body.cage.heightM - 0.17;
      viewer.distance = 0.92 * Math.max(1, 0.72 / viewer.camera.aspect);
    } else if (pitch > 1) {
      viewer.distance = 1.8 + 1.2 / Math.min(1, viewer.camera.aspect);
    }
  };
  let pose = 'neutral', elapsed = 0, suspended = false;
  const choose = key => {
    if (handle.disposed) return;
    pose = key;
    elapsed = 0;
    model.pose(key === 'walk' ? 'neutral' : key);
  };
  const garments = model.garments.map(g => g.name || g.id);
  const status = model.fitted.report.passed
    ? (garments.length ? '可穿戴实装 | 已穿戴 ' + garments.length + ' 件' : '角色素体')
    : '试穿存在干涉，待适配';
  // Re-enter the standard selection path: switching back to the base must
  // restore masked body regions, not simply hide the outer meshes.
  const switches = (viewer.filteredEntries || [])
    .filter(item => item.heroOutfit && item !== viewer.currentItem)
    .map(item => [item.title, () => {
      const index = viewer.filteredEntries.indexOf(item);
      if (index !== -1 && !handle.disposed) return viewer._selectFilteredIndex(index);
    }]);
  handle.stage = {
    choices: [
      ['站立', () => choose('neutral')],
      ['举臂', () => choose('raise')],
      ['迈步', () => choose('step')],
      ['跨步', () => choose('stride')],
      ['行走', () => choose('walk')],
    ],
    commands: [
      ...switches,
      ['正面', () => view(0)],
      ['侧面', () => view(Math.PI / 2)],
      ['背面', () => view(Math.PI)],
      ['俯视', () => view(0, Math.PI / 2 - 0.001)],
      ['头肩', () => view(0.15, 0, true)],
    ],
    status,
    get inspection() {
      return { kind: 'heroWardrobe', status, garments, pose, report: model.fitted.report };
    },
    get active() { return pose === 'walk' && !suspended && !handle.disposed; },
    reset() { choose('neutral'); },
    setSuspended(value) { suspended = Boolean(value); },
    advance(dt) {
      if (!this.active) return;
      elapsed += dt;
      model.pose({ step: Math.sin(elapsed * 2 * Math.PI / 1.2), raise: 0 });
    },
  };
}
