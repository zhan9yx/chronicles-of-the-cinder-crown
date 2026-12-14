/**
 * @file src/ui/panels/EstateVisitAndTerritoryPanel.js
 * Wave 8 (W8-B6-10): Personal Territory Tier 1-3 Construction Overview,
 * Portable Building/Branch-Shop Blueprint Case (`excludesLiveAssets: true`),
 * 5-Level Visitor Permission Switches (`visit | interact | harvest | build | manage`),
 * and Friend Estate Visit Entry (`live_online` / `offline_readonly_snapshot`).
 */

import { renderGlyphSvg } from '../glyphs/index.js';

export const ESTATE_CONSTRUCTION_TIERS_3 = Object.freeze([
  Object.freeze({
    tier: 1,
    titleZh: '1级 垦荒农舍与篱院',
    footprintCellsZh: '24 x 24 局部网格（0.5m 基准）',
    unlocksZh: '开垦四季耕地畦、石砌水井、基础木工台与晾晒架',
  }),
  Object.freeze({
    tier: 2,
    titleZh: '2级 工坊酒肆与果园',
    footprintCellsZh: '36 x 36 局部网格（0.5m 基准）',
    unlocksZh: '铁艺玻璃暖房、橡木陈酿地窖、招牌菜单挂牌与珍奇畜棚',
  }),
  Object.freeze({
    tier: 3,
    titleZh: '3级 庄园领地与商驿',
    footprintCellsZh: '48 x 48 局部网格（0.5m 基准）',
    unlocksZh: '跨城商队托管货栈、传世铭刻陈列室与好友联机接待厅',
  }),
]);

export const TERRITORY_PERMISSION_LEVELS_5 = Object.freeze([
  Object.freeze({
    level: 'visit',
    labelZh: '参观',
    descZh: '允许进入领地庭院与室内漫步观赏陈设',
  }),
  Object.freeze({
    level: 'interact',
    labelZh: '互动',
    descZh: '允许落座宴席、弹奏乐器、试衣镜预览与品鉴招牌菜',
  }),
  Object.freeze({
    level: 'harvest',
    labelZh: '采收',
    descZh: '允许协助采收公开果园与共享菜畦的当季产出',
  }),
  Object.freeze({
    level: 'build',
    labelZh: '建造',
    descZh: '允许在5秒网格租约锁保护下协同摆放家具与建材',
  }),
  Object.freeze({
    level: 'manage',
    labelZh: '经营',
    descZh: '允许协助更新酒馆招牌菜单与打理分店柜台补货',
  }),
]);

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function renderEstateVisitAndTerritoryPanelHtml(input = {}) {
  const passport = input.passport || input.activePassport || null;
  const ownedPlots = Array.isArray(input.ownedPlots)
    ? input.ownedPlots
    : Array.isArray(passport?.ownedPlotRefs)
      ? passport.ownedPlotRefs
      : [];

  const currentTier = Math.max(
    1,
    Math.min(3, Number(input.estateTier ?? input.territoryTier ?? ownedPlots[0]?.tier ?? 2))
  );

  let activePermissions = ['visit', 'interact'];
  if (Array.isArray(input.activePermissions)) {
    activePermissions = input.activePermissions;
  } else if (input.visitorPermissions && typeof input.visitorPermissions === 'object') {
    activePermissions = Object.entries(input.visitorPermissions)
      .filter(([, enabled]) => Boolean(enabled))
      .map(([lvl]) => (lvl === 'operate' ? 'manage' : lvl));
  }
  const allowOfflineVisit =
    input.allowOfflineSnapshotVisit !== undefined
      ? Boolean(input.allowOfflineSnapshotVisit)
      : input.allowOfflineReadonlyVisit !== false;

  const blueprints = Array.isArray(input.packedBlueprints)
    ? input.packedBlueprints
    : Array.isArray(input.blueprints)
      ? input.blueprints
      : Array.isArray(passport?.possessions?.packedBlueprints)
        ? passport.possessions.packedBlueprints
        : [];

  const friendEstates = Array.isArray(input.friendEstates) ? input.friendEstates : [];

  const tierCardsHtml = ESTATE_CONSTRUCTION_TIERS_3.map((tSpec) => {
    const isReached = currentTier >= tSpec.tier;
    const isCurrent = currentTier === tSpec.tier;
    return `
      <div class="w8-estate-tier-card ${isCurrent ? 'is-active' : ''} ${isReached ? 'is-unlocked' : ''}" data-estate-tier="${tSpec.tier}">
        <div class="w8-card-head">
          <strong>${escapeHtml(tSpec.titleZh)}</strong>
          <span class="w8-pill-badge ${isCurrent ? 'is-gold' : ''}">${
            isCurrent ? '当前等级' : isReached ? '已建成' : '待扩建'
          }</span>
        </div>
        <div class="w8-card-meta-row">
          <span>规格：${escapeHtml(tSpec.footprintCellsZh)}</span>
        </div>
        <p class="w8-card-desc">${escapeHtml(tSpec.unlocksZh)}</p>
      </div>
    `;
  }).join('');

  const ownedPlotRowsHtml =
    ownedPlots.length === 0
      ? `<div class="w8-empty-box">当前角色尚未在任何世界认领领地地契；地契与地面实体建筑归属所在世界实例，可随时打包为随身蓝图跨界重建。</div>`
      : ownedPlots
          .map(
            (plot) => `
          <div class="w8-plot-row" data-plot-id="${escapeHtml(plot.plotId)}">
            <div>
              <strong>${escapeHtml(plot.estateName || plot.plotNameZh || '向阳河湾田园领地')}</strong>
              <span>所属世界：${escapeHtml(plot.worldName || plot.worldId)} | 区域：${escapeHtml(plot.regionId || '水车峡谷')} | 建设等级：${Math.max(1, Number(plot.tier || currentTier))}级</span>
            </div>
            <span class="w8-pill-badge">局部相对坐标 plot_local</span>
          </div>
        `
          )
          .join('');

  const blueprintsHtml =
    blueprints.length === 0
      ? `<div class="w8-empty-box">蓝图匣暂无已封存的建筑或分店蓝图。打包领地设计后可携往任意新世界或好友世界选址重建。</div>`
      : blueprints
          .map((bp) => {
            const w = Number(bp.requiredFootprintCells?.width || 24);
            const d = Number(bp.requiredFootprintCells?.depth || 24);
            const bCount = Array.isArray(bp.buildings) ? bp.buildings.length : 0;
            const fCount = Array.isArray(bp.furnishings) ? bp.furnishings.length : 0;
            return `
              <div class="w8-blueprint-card" data-blueprint-id="${escapeHtml(bp.blueprintId)}">
                <div class="w8-card-head">
                  <strong>${escapeHtml(bp.name || bp.nameZh || '田园酒肆标准蓝图')}</strong>
                  <span class="w8-pill-badge is-gold">${w} x ${d} 格（0.5m）</span>
                </div>
                <div class="w8-card-meta-row">
                  <span>建筑构件：${bCount} 处 | 家具陈设：${fCount} 件 | 坐标系：<code>${escapeHtml(bp.coordinateSpace || 'plot_local')}</code></span>
                </div>
                <div class="w8-blueprint-warning">
                  仅含建筑结构、家具摆设、材质配色与菜单招牌（不含活物、成熟作物、雇员与库存）
                </div>
              </div>
            `;
          })
          .join('');

  const permissionSwitchesHtml = TERRITORY_PERMISSION_LEVELS_5.map((perm) => {
    const enabled = activePermissions.includes(perm.level);
    return `
      <button
        type="button"
        class="w8-perm-switch ${enabled ? 'is-active' : ''}"
        role="switch"
        aria-checked="${enabled ? 'true' : 'false'}"
        data-w8-action="toggle-estate-permission"
        data-permission-level="${escapeHtml(perm.level)}"
      >
        <div class="w8-perm-head">
          <strong>${escapeHtml(perm.labelZh)}</strong>
          <span class="w8-pill-badge ${enabled ? 'is-gold' : ''}">${enabled ? '已开启' : '已关闭'}</span>
        </div>
        <span class="w8-perm-desc">${escapeHtml(perm.descZh)}</span>
      </button>
    `;
  }).join('');

  const friendEstatesHtml =
    friendEstates.length === 0
      ? `<div class="w8-empty-box">暂无好友公开领地列表；连接好友房间或导入离线快照后即可登门拜访、品尝招牌菜或协同建造。</div>`
      : friendEstates
          .map((fe) => {
            const isOnline = fe.online !== undefined ? Boolean(fe.online) : fe.onlineStatus !== 'offline_snapshot';
            const mode = isOnline ? 'live_online' : 'offline_readonly_snapshot';
            return `
              <div class="w8-friend-estate-row" data-friend-plot="${escapeHtml(fe.plotId)}">
                <div class="w8-friend-info">
                  <strong>${escapeHtml(fe.estateName || fe.estateNameZh || '好友田园庄园')}</strong>
                  <span>领主：${escapeHtml(fe.ownerName || fe.ownerNameZh || '同行旅人')} | 世界：${escapeHtml(fe.worldName || '官方精选大陆')} | 状态：${
                    isOnline ? '在线可协同' : '离线只读快照'
                  }</span>
                </div>
                <button
                  type="button"
                  class="w8-bronze-btn"
                  data-w8-action="visit-friend-estate"
                  data-plot-id="${escapeHtml(fe.plotId)}"
                  data-host-world-id="${escapeHtml(fe.hostWorldId || '')}"
                  data-visit-mode="${escapeHtml(mode)}"
                >${isOnline ? '登门实时拜访' : '参访离线快照'}</button>
              </div>
            `;
          })
          .join('');

  return `
    <div class="w8-panel-root" data-w8-panel="estate-visit-and-territory">
      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('craft.smithing', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>个人领地 1-3 级建设总览</h3>
          </div>
          <span class="w8-section-count">当前建设进度：${currentTier} / 3 级</span>
        </header>
        <div class="w8-estate-tier-grid">
          ${tierCardsHtml}
        </div>
        <div class="w8-owned-plots-list">
          ${ownedPlotRowsHtml}
        </div>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.map', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>随身建筑与分店蓝图匣（PortableBlueprint）</h3>
          </div>
          <span class="w8-rule-note">严格标注：蓝图不含活物、成熟作物、雇员、货币与库存</span>
        </header>
        <div class="w8-blueprint-grid">
          ${blueprintsHtml}
        </div>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.settings', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>五级访客权限开关（参观 / 互动 / 采收 / 建造 / 经营）</h3>
          </div>
          <button
            type="button"
            class="w8-bronze-btn is-secondary"
            data-w8-action="toggle-offline-snapshot-visit"
          >离线只读快照拜访：${allowOfflineVisit ? '允许' : '禁止'}</button>
        </header>
        <div class="w8-perm-grid" role="group" aria-label="领地五级访客权限开关">
          ${permissionSwitchesHtml}
        </div>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('polity.adventurer_guild', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>好友领地与分店拜访入口</h3>
          </div>
          <span class="w8-section-count">可拜访 ${friendEstates.length} 处</span>
        </header>
        <div class="w8-friend-estate-list">
          ${friendEstatesHtml}
        </div>
      </section>
    </div>
  `;
}

export class EstateVisitAndTerritoryPanel {
  constructor(options = {}) {
    this.activePermissions = Array.isArray(options.activePermissions)
      ? [...options.activePermissions]
      : ['visit', 'interact'];
    this.allowOfflineReadonlyVisit = options.allowOfflineReadonlyVisit !== false;
  }

  togglePermission(level) {
    if (!TERRITORY_PERMISSION_LEVELS_5.some((p) => p.level === level)) {
      return [...this.activePermissions];
    }
    const idx = this.activePermissions.indexOf(level);
    if (idx >= 0) {
      this.activePermissions.splice(idx, 1);
    } else {
      this.activePermissions.push(level);
    }
    return [...this.activePermissions];
  }

  renderHtml(input = {}) {
    return renderEstateVisitAndTerritoryPanelHtml({
      activePermissions: this.activePermissions,
      allowOfflineReadonlyVisit: this.allowOfflineReadonlyVisit,
      ...input,
    });
  }
}
