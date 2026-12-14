/**
 * @file src/ui/panels/EstateVisitAndTerritoryPanel.js
 * Local Wave 9 (`L9-3`): Embossed Leather Territory Tier Plaques, Compact Visual
 * Blueprint Cards, 5 Mechanical Brass Visitor Permission Switches, and Friend Visits.
 */

import { renderGlyphSvg } from '../glyphs/index.js';

export const ESTATE_CONSTRUCTION_TIERS_3 = Object.freeze([
  Object.freeze({
    tier: 1,
    titleZh: '一阶·农舍',
    footprintCellsZh: '24x24 (0.5m)',
    unlocksZh: '耕地·水井·木工台',
  }),
  Object.freeze({
    tier: 2,
    titleZh: '二阶·工坊',
    footprintCellsZh: '36x36 (0.5m)',
    unlocksZh: '暖房·酒窖·招牌菜',
  }),
  Object.freeze({
    tier: 3,
    titleZh: '三阶·庄园',
    footprintCellsZh: '48x48 (0.5m)',
    unlocksZh: '商驿·陈列室·会客厅',
  }),
]);

export const TERRITORY_PERMISSION_LEVELS_5 = Object.freeze([
  Object.freeze({
    level: 'visit',
    labelZh: '参观',
    glyphId: 'ui.map',
  }),
  Object.freeze({
    level: 'interact',
    labelZh: '互动',
    glyphId: 'craft.music',
  }),
  Object.freeze({
    level: 'harvest',
    labelZh: '采收',
    glyphId: 'craft.farming',
  }),
  Object.freeze({
    level: 'build',
    labelZh: '建造',
    glyphId: 'craft.carpentry',
  }),
  Object.freeze({
    level: 'manage',
    labelZh: '经营',
    glyphId: 'craft.shopkeeping',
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
        <span class="w8-perm-label">
          <span class="w8-glyph-wrap">${renderGlyphSvg(perm.glyphId, { size: 15, className: 'w8-inline-glyph' })}</span>
          <span>${escapeHtml(perm.labelZh)}</span>
        </span>
        <span class="w8-brass-toggle" aria-hidden="true"><span class="w8-brass-toggle-thumb"></span></span>
      </button>
    `;
  }).join('');

  const tierCardsHtml = ESTATE_CONSTRUCTION_TIERS_3.map((tSpec) => {
    const isReached = currentTier >= tSpec.tier;
    const isCurrent = currentTier === tSpec.tier;
    return `
      <div class="w8-estate-tier-card ${isCurrent ? 'is-active' : ''} ${isReached ? 'is-unlocked' : ''}" data-estate-tier="${tSpec.tier}">
        <div class="w8-card-head">
          <strong>${escapeHtml(tSpec.titleZh)}</strong>
          <span class="w8-pill-badge ${isCurrent ? 'is-gold' : ''}">${
            isCurrent ? '当前' : isReached ? '已成' : '待筑'
          }</span>
        </div>
        <div class="w8-card-meta-row">
          <span class="w8-craft-chip">${escapeHtml(tSpec.footprintCellsZh)}</span>
          <span class="w8-section-count">${escapeHtml(tSpec.unlocksZh)}</span>
        </div>
      </div>
    `;
  }).join('');

  const ownedPlotRowsHtml =
    ownedPlots.length === 0
      ? '<div class="w8-empty-box">尚未认领地契。</div>'
      : ownedPlots
          .map(
            (plot) => `
          <div class="w8-plot-row" data-plot-id="${escapeHtml(plot.plotId)}">
            <div class="w8-plot-info">
              <span class="w8-glyph-wrap">${renderGlyphSvg('ui.map', { size: 15, className: 'w8-inline-glyph' })}</span>
              <strong>${escapeHtml(plot.estateName || plot.nameZh || plot.plotNameZh || '河湾领地')}</strong>
              <span class="w8-pill-badge is-gold">${Math.max(1, Number(plot.tier || currentTier))}阶</span>
            </div>
            <span class="w8-pill-badge" data-coordinates="plot_local">本地地契</span>
          </div>
        `
          )
          .join('');

  const blueprintsHtml =
    blueprints.length === 0
      ? '<div class="w8-empty-box">蓝图匣尚空。</div>'
      : blueprints
          .map((bp) => {
            const w = Number(bp.requiredFootprintCells?.width || 24);
            const d = Number(bp.requiredFootprintCells?.depth || 24);
            return `
              <div class="w8-blueprint-card" data-blueprint-id="${escapeHtml(bp.blueprintId)}">
                <div class="w8-card-head">
                  <div class="w8-card-title-group">
                    <span class="w8-crest-medallion">${renderGlyphSvg('craft.carpentry', { size: 16, className: 'w8-inline-glyph' })}</span>
                    <strong>${escapeHtml(bp.name || bp.nameZh || '工坊蓝图')}</strong>
                  </div>
                  <span class="w8-pill-badge is-gold">${w}x${d} 0.5m</span>
                </div>
                <div class="w8-blueprint-warning">仅建筑与家具（不含活物）</div>
              </div>
            `;
          })
          .join('');

  const friendEstatesHtml =
    friendEstates.length === 0
      ? '<div class="w8-empty-box">暂无好友领地。</div>'
      : friendEstates
          .map((fe) => {
            const isOnline = fe.online !== undefined ? Boolean(fe.online) : fe.onlineStatus !== 'offline_snapshot';
            const mode = isOnline ? 'live_online' : 'offline_readonly_snapshot';
            return `
              <div class="w8-friend-estate-row" data-friend-plot="${escapeHtml(fe.plotId)}">
                <div class="w8-friend-info">
                  <span class="w8-glyph-wrap">${renderGlyphSvg(isOnline ? 'net.online' : 'net.offline', { size: 15, className: 'w8-inline-glyph' })}</span>
                  <strong>${escapeHtml(fe.estateName || fe.estateNameZh || '好友庄园')}</strong>
                  <span class="w8-pill-badge">${escapeHtml(fe.ownerName || fe.ownerNameZh || '同行者')}</span>
                </div>
                <button
                  type="button"
                  class="w8-bronze-btn ${isOnline ? '' : 'is-secondary'}"
                  data-w8-action="visit-friend-estate"
                  data-plot-id="${escapeHtml(fe.plotId)}"
                  data-host-world-id="${escapeHtml(fe.hostWorldId || '')}"
                  data-visit-mode="${escapeHtml(mode)}"
                >${isOnline ? '实时拜访' : '离线参访'}</button>
              </div>
            `;
          })
          .join('');

  return `
    <div class="w8-panel-root" data-w8-panel="estate-visit-and-territory">
      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('ui.settings', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>访客权限</h3>
          </div>
          <button
            type="button"
            class="w8-bronze-btn is-secondary"
            data-w8-action="toggle-offline-snapshot-visit"
          >离线参访·${allowOfflineVisit ? '开' : '关'}</button>
        </header>
        <div class="w8-perm-grid" role="group" aria-label="访客权限">
          ${permissionSwitchesHtml}
        </div>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('craft.smithing', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>领地营造</h3>
          </div>
          <span class="w8-pill-badge is-gold">${currentTier}阶领地</span>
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
            <h3>随身蓝图</h3>
          </div>
          <span class="w8-pill-badge">仅建筑与家具（不含活物）</span>
        </header>
        <div class="w8-blueprint-grid">
          ${blueprintsHtml}
        </div>
      </section>

      <section class="w8-panel-section">
        <header class="w8-section-header">
          <div class="w8-section-title">
            <span class="w8-glyph-wrap">${renderGlyphSvg('polity.adventurer_guild', { size: 18, className: 'w8-inline-glyph' })}</span>
            <h3>好友拜访</h3>
          </div>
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
