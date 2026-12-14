/**
 * @file src/ui/hud/CreatorWizardView.js
 * Unified 4-Step Character Creation Wizard View connected directly to `CampaignDraft` (WP-04-03).
 *
 * Step flow:
 *   1. 种族与体格 (raceId, subraceId, bodyProfile, heightScale, skinToneId, lineage sliders)
 *   2. 面容与发色 (faceShapeId, hairstyleId, hairColorId, eyeStyleId, facialMarkId)
 *   3. 职业与六维购点 (classId, subclassId, bounded 27-point-buy abilities, startingSkills)
 *   4. 身世阵营与命名 (originId, allegianceFactionId, name) + 可折叠高级世界设置抽屉 (difficultyId, worldPresetId, seed)
 *
 * Layout & Contract Guarantees:
 * - Turntable control bar uses compact horizontal icon + 2-char buttons (`flex-wrap: nowrap; white-space: nowrap`)
 *   so 1280x800 viewports NEVER squeeze Chinese labels into single-character vertical columns.
 * - Right panel uses a viewport-locked 3-row CSS grid (`52px minmax(0, 1fr) 58px`) with independent
 *   scrolling on `.v19-wiz-body-host` so `.v19-wiz-footer` (`返回标题 / 上一步 / 下一步 / 开启战役`)
 *   stays 100% inside `[0, 800]` at `1280x800` with zero bottom clipping.
 * - Submission emits a validated flat `CampaignDraft` snapshot directly (no nested `characterRecord`
 *   bypass and no `originId = raceId` overwrite).
 *
 * Hygiene: Zero Unicode emoji, zero spaced middle-dots, opaque brass and charcoal surfaces without GPU glass filters.
 */

import { CampaignDraft } from '../../app/CampaignDraft.js';
import { validateCampaignDraft } from '../../app/CampaignFactory.js';
import { EXPANDED_PLAYABLE_RACES } from '../../rules/expansions/PlayableRacesAndMorphs.js';
import { EXPANDED_CLASSES } from '../../rules/expansions/ClassesSubclassesAndFeats.js';
import {
  ABILITY_KEYS_6,
  ABILITY_LABELS_ZH,
  BODY_BUILDS_3,
  CLASS_CARD_PRESENTATION,
  EYE_STYLES_AND_COLORS_12,
  FACE_JAW_SHAPES_12,
  FACIAL_MARKS_AND_BEARDS_12,
  HAIR_COLORS_16,
  HAIRSTYLES_20,
  HEIGHT_SCALE_MAX,
  HEIGHT_SCALE_MIN,
  ORIGIN_BACKGROUNDS_8,
  POINT_BUY_BUDGET_27,
  RACE_CARD_PRESENTATION,
  SKIN_TONES_10,
  STARTING_ALLEGIANCE_FACTIONS_6,
  computeAbilityModifier,
  toCanonicalBodyBuildId,
} from '../../systems/CharacterCreationAndFaceMorph3D.js';

export const CREATOR_STEPS_4 = Object.freeze([
  Object.freeze({ step: 1, id: 'race_and_body', labelZh: '种族与体格' }),
  Object.freeze({ step: 2, id: 'face_and_hair', labelZh: '面容与发色' }),
  Object.freeze({ step: 3, id: 'class_and_abilities', labelZh: '职业与六维购点' }),
  Object.freeze({ step: 4, id: 'origin_and_identity', labelZh: '身世阵营与命名' }),
]);

export const DIFFICULTY_OPTIONS_4 = Object.freeze([
  Object.freeze({ id: 'story', labelZh: '故事' }),
  Object.freeze({ id: 'balanced', labelZh: '标准' }),
  Object.freeze({ id: 'tactical', labelZh: '战术' }),
  Object.freeze({ id: 'honor', labelZh: '荣耀' }),
]);

function escapeHtml(raw) {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderTurntableGlyphSvg(kind) {
  const map = {
    rot_left: '<path d="M9 7 4 12l5 5"/><path d="M4 12h11a5 5 0 0 1 5 5"/>',
    rot_right: '<path d="m15 7 5 5-5 5"/><path d="M20 12H9a5 5 0 0 0-5 5"/>',
    bust: '<circle cx="12" cy="8" r="3.5"/><path d="M5.5 19a6.5 6.5 0 0 1 13 0"/>',
    full: '<circle cx="12" cy="5.5" r="2.5"/><path d="M8 11h8m-4 0v5m-3 4 3-4 3 4"/>',
    random: '<rect x="4" y="4" width="16" height="16" rx="2.5"/><circle cx="9" cy="9" r="1.2" fill="currentColor"/><circle cx="15" cy="15" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
  };
  return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${map[kind] || map.full}</svg>`;
}

/**
 * Synchronizes `CampaignDraft` with `CharacterCreationRuleBuilder` and `ccMorphState`
 * so 3D sculptor previews and 27-point-buy rules remain 100% consistent with `CampaignDraft`.
 */
export function syncCampaignDraftFromCreatorState(draft, ruleBuilder, morphState = {}) {
  const targetDraft = draft instanceof CampaignDraft ? draft : new CampaignDraft(draft || {});
  if (!ruleBuilder) return targetDraft;

  const canonicalBuildId = toCanonicalBodyBuildId(
    morphState.bodyBuildId ?? morphState.bodyBuild ?? 'balanced',
    { strict: false }
  );

  targetDraft.updateStep1RaceAndBody({
    raceId: ruleBuilder.raceId,
    subraceId: ruleBuilder.subraceId || null,
    bodyBuildId: canonicalBuildId,
    heightScale: morphState.heightScale,
    racialFeatures: morphState.racialFeatures,
  });

  targetDraft.updateStep2Appearance({
    faceShapeId: morphState.faceShapeId,
    hairstyleId: morphState.hairstyleId,
    hairColorId: morphState.hairColorId,
    eyeStyleId: morphState.eyeStyleId,
    facialMarkId: morphState.facialMarkId,
    skinToneId: morphState.skinToneId,
    bodyBuildId: canonicalBuildId,
    heightScale: morphState.heightScale,
    racialFeatures: morphState.racialFeatures,
  });

  const finalAbilities = ruleBuilder.getFinalAbilities();
  targetDraft.updateStep3ClassAndAbilities({
    classId: ruleBuilder.classId,
    subclassId: ruleBuilder.subclassId || null,
    abilities: finalAbilities,
    startingSkills: ruleBuilder.startingSkills,
  });

  targetDraft.updateStep4OriginAndIdentity({
    originId: ruleBuilder.originId,
    allegianceFactionId: ruleBuilder.factionId,
    name: ruleBuilder.characterName,
  });

  return targetDraft;
}

/**
 * Builds and validates the canonical flat `CampaignDraft` submission payload.
 * Throws structured validation error if any required field is invalid or missing.
 */
export function buildCanonicalCreatorSubmission(campaignDraft) {
  const snapshot =
    typeof campaignDraft?.getSnapshot === 'function'
      ? campaignDraft.getSnapshot()
      : campaignDraft;

  const check = validateCampaignDraft(snapshot);
  if (!check.ok) {
    const msg = check.errors.map((e) => `${e.path}[${e.code}]`).join('; ');
    const err = new Error(`Creator CampaignDraft validation failed: ${msg}`);
    err.code = 'CAMPAIGN_DRAFT_INVALID';
    err.errors = check.errors;
    throw err;
  }
  return snapshot;
}

/**
 * Renders the unified 4-Step Creator Wizard HTML backed by `CampaignDraft`.
 */
export function renderCreatorWizardHtml({
  draft,
  ruleBuilder,
  normMorph,
  cameraMode = 'full_body',
  renderVoxelIcon,
} = {}) {
  const activeDraft = draft instanceof CampaignDraft ? draft : new CampaignDraft(draft || {});
  const step = activeDraft.currentStep;
  const voxelImg =
    typeof renderVoxelIcon === 'function'
      ? renderVoxelIcon
      : (iconId) => `<span class="v20-icon-placeholder" data-icon-id="${escapeHtml(iconId)}"></span>`;

  const stepNavHtml = CREATOR_STEPS_4.map(
    (st) => `
      <button
        type="button"
        class="v19-wiz-step-pill ${st.step === step ? 'is-active' : ''}"
        data-cc-wiz-step="${st.step}"
        role="tab"
        aria-selected="${st.step === step ? 'true' : 'false'}"
      >
        <span class="tabular-nums">${st.step}.</span><span>${escapeHtml(st.labelZh)}</span>
      </button>`
  ).join('');

  const c = activeDraft.character;
  let rightPanelBodyHtml = '';

  if (step === 1) {
    const raceIds = Object.keys(RACE_CARD_PRESENTATION);
    const raceGridHtml = raceIds
      .map((rid) => {
        const pres = RACE_CARD_PRESENTATION[rid];
        const isSel = c.raceId === rid;
        return `
          <button
            type="button"
            class="v19-wiz-badge-chip ${isSel ? 'is-selected' : ''}"
            data-wiz-card="race"
            data-cc-wiz-race="${escapeHtml(rid)}"
            data-wiz-tip-title="${escapeHtml(pres.titleZh)}"
            data-wiz-tip-sub="可玩种族血脉"
            data-wiz-tip-desc="${escapeHtml(pres.cardDescZh)}"
            data-wiz-tip-icon="${escapeHtml(pres.iconId)}"
          >
            ${voxelImg(pres.iconId, 26, 'v19-wiz-voxel-sm')}
            <span class="v19-wiz-short-lbl">${escapeHtml(pres.titleZh)}</span>
          </button>`;
      })
      .join('');

    const curRaceDef = EXPANDED_PLAYABLE_RACES[c.raceId];
    const subraces = Array.isArray(curRaceDef?.subraces) ? curRaceDef.subraces : [];
    const subraceHtml =
      subraces.length > 0
        ? `<div class="v19-wiz-sec-lbl">血脉支系</div>
           <div class="v19-wiz-chip-wrap">${subraces
             .map(
               (sr) => `
             <button
               type="button"
               class="v19-wiz-tag-chip ${c.subraceId === sr.id ? 'is-selected' : ''}"
               data-cc-wiz-subrace="${escapeHtml(sr.id)}"
             >${escapeHtml(sr.nameZh || sr.name)}</button>`
             )
             .join('')}</div>`
        : '';

    const activeCanonicalBuild = c.appearanceMorph.bodyBuildId || 'balanced';
    const buildHtml = BODY_BUILDS_3.map((b) => {
      const canonicalId = toCanonicalBodyBuildId(b.id, { strict: false });
      const isSel = activeCanonicalBuild === canonicalId;
      return `<button type="button" class="v19-wiz-tag-chip ${isSel ? 'is-selected' : ''}" data-cc-wiz-build="${escapeHtml(canonicalId)}">${escapeHtml(b.titleZh)}</button>`;
    }).join('');

    const skinHtml = SKIN_TONES_10.map(
      (sk) => `
        <button
          type="button"
          class="v19-wiz-color-swatch ${c.appearanceMorph.skinToneId === sk.id ? 'is-selected' : ''}"
          style="background:${sk.hex};"
          data-cc-wiz-skin="${escapeHtml(sk.id)}"
          title="${escapeHtml(sk.nameZh)}"
          aria-label="${escapeHtml(sk.nameZh)}"
        ></button>`
    ).join('');

    const heightVal = Number(c.appearanceMorph.heightScale ?? 1.0);
    const lineage = normMorph?.lineageKind || RACE_CARD_PRESENTATION[c.raceId]?.lineageKind || 'humanoid';
    const rf = normMorph?.racialFeatures || c.appearanceMorph.racialFeatures || {};
    let lineageSliderHtml = '';
    if (lineage === 'elven' || lineage === 'smallfolk_fey') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>长耳倾角</span><input type="range" min="0" max="1" step="0.05" value="${Number(rf.elfEarAngle ?? 0.72)}" data-cc-wiz-rf="elfEarAngle" /></label>`;
    } else if (lineage === 'beastkin_wolf' || lineage === 'beastkin_cat') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>兽耳毛簇</span><input type="range" min="0.2" max="1" step="0.05" value="${Number(rf.beastEarTuft ?? 0.75)}" data-cc-wiz-rf="beastEarTuft" /></label>`;
    } else if (lineage === 'dwarven') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>编胡铜环</span><input type="range" min="0" max="3" step="1" value="${Number(rf.dwarfBeardRings ?? 2)}" data-cc-wiz-rf="dwarfBeardRings" /></label>`;
    } else if (lineage === 'horned_tailed' || lineage === 'draconic') {
      lineageSliderHtml += `<label class="v19-wiz-slider-bar"><span>角冠形态</span><input type="range" min="0" max="3" step="1" value="${Number(rf.hornCrownStyle ?? 2)}" data-cc-wiz-rf="hornCrownStyle" /></label>`;
    }

    rightPanelBodyHtml = `
      <div class="v19-wiz-step-pane" data-wiz-pane="step1">
        <div class="v19-wiz-sec-lbl">选择种族</div>
        <div class="v19-wiz-race-grid">${raceGridHtml}</div>
        ${subraceHtml}
        <div class="v19-wiz-sec-lbl">体格与身高（${c.bodyProfile.stature.toFixed(2)}m）</div>
        <div class="v19-wiz-chip-wrap">${buildHtml}</div>
        <label class="v19-wiz-slider-bar" style="margin-top:8px;">
          <span>身高倍率 <strong class="tabular-nums">${heightVal.toFixed(2)}x</strong></span>
          <input type="range" min="${HEIGHT_SCALE_MIN}" max="${HEIGHT_SCALE_MAX}" step="0.01" value="${heightVal}" data-cc-wiz-height="1" />
        </label>
        <div class="v19-wiz-sec-lbl">肤色</div>
        <div class="v19-wiz-swatch-strip">${skinHtml}</div>
        ${lineageSliderHtml ? `<div class="v19-wiz-sec-lbl">血脉体征微调</div>${lineageSliderHtml}` : ''}
      </div>`;
  } else if (step === 2) {
    const faceHtml = FACE_JAW_SHAPES_12.map(
      (f) =>
        `<button type="button" class="v19-wiz-tag-chip ${c.appearanceMorph.faceShapeId === f.id ? 'is-selected' : ''}" data-cc-wiz-face="${escapeHtml(f.id)}">${escapeHtml(f.titleZh)}</button>`
    ).join('');

    const hairHtml = HAIRSTYLES_20.map(
      (h) =>
        `<button type="button" class="v19-wiz-tag-chip ${c.appearanceMorph.hairstyleId === h.id ? 'is-selected' : ''}" data-cc-wiz-hair="${escapeHtml(h.id)}">${escapeHtml(h.titleZh)}</button>`
    ).join('');

    const hairColHtml = HAIR_COLORS_16.map(
      (hc) =>
        `<button type="button" class="v19-wiz-color-swatch ${c.appearanceMorph.hairColorId === hc.id ? 'is-selected' : ''}" style="background:${hc.hex};" data-cc-wiz-haircol="${escapeHtml(hc.id)}" title="${escapeHtml(hc.nameZh)}" aria-label="${escapeHtml(hc.nameZh)}"></button>`
    ).join('');

    const eyeHtml = EYE_STYLES_AND_COLORS_12.map(
      (ey) => `
        <button type="button" class="v19-wiz-eye-chip ${c.appearanceMorph.eyeStyleId === ey.id ? 'is-selected' : ''}" data-cc-wiz-eye="${escapeHtml(ey.id)}">
          <span class="v19-wiz-iris-pip" style="background:${ey.hex};"></span>
          <span>${escapeHtml(ey.titleZh)}</span>
        </button>`
    ).join('');

    const markHtml = FACIAL_MARKS_AND_BEARDS_12.map(
      (mk) =>
        `<button type="button" class="v19-wiz-tag-chip ${c.appearanceMorph.facialMarkId === mk.id ? 'is-selected' : ''}" data-cc-wiz-mark="${escapeHtml(mk.id)}">${escapeHtml(mk.titleZh)}</button>`
    ).join('');

    rightPanelBodyHtml = `
      <div class="v19-wiz-step-pane" data-wiz-pane="step2">
        <div class="v19-wiz-sec-lbl">脸型与颌骨轮廓</div>
        <div class="v19-wiz-chip-wrap">${faceHtml}</div>
        <div class="v19-wiz-sec-lbl">立体微体素发型</div>
        <div class="v19-wiz-chip-wrap">${hairHtml}</div>
        <div class="v19-wiz-sec-lbl">发色</div>
        <div class="v19-wiz-swatch-strip">${hairColHtml}</div>
        <div class="v19-wiz-sec-lbl">瞳色与眼型</div>
        <div class="v19-wiz-eye-grid">${eyeHtml}</div>
        <div class="v19-wiz-sec-lbl">胡须与面饰</div>
        <div class="v19-wiz-chip-wrap">${markHtml}</div>
      </div>`;
  } else if (step === 3) {
    const classIds = Object.keys(CLASS_CARD_PRESENTATION);
    const classGridHtml = classIds
      .map((cid) => {
        const pres = CLASS_CARD_PRESENTATION[cid];
        const isSel = c.classId === cid;
        return `
          <button
            type="button"
            class="v19-wiz-class-chip ${isSel ? 'is-selected' : ''}"
            data-cc-wiz-class="${escapeHtml(cid)}"
          >
            ${voxelImg(pres.iconId, 28)}
            <span class="v19-wiz-class-copy">
              <strong>${escapeHtml(pres.titleZh)}</strong>
              <small>${escapeHtml(pres.cardDescZh)}</small>
            </span>
          </button>`;
      })
      .join('');

    const clsDef = EXPANDED_CLASSES[c.classId];
    const subclasses = Array.isArray(clsDef?.subclasses) ? clsDef.subclasses : [];
    const subclassHtml =
      subclasses.length > 0
        ? `<div class="v19-wiz-sec-lbl">道途专精</div>
           <div class="v19-wiz-chip-wrap">${subclasses
             .map(
               (sc) => `
             <button
               type="button"
               class="v19-wiz-tag-chip ${c.subclassId === sc.id ? 'is-selected' : ''}"
               data-cc-wiz-subclass="${escapeHtml(sc.id)}"
             >${escapeHtml(sc.shortName || sc.nameZh || sc.name)}</button>`
             )
             .join('')}</div>`
        : '';

    const bonuses = ruleBuilder ? ruleBuilder.getRacialAbilityBonuses() : {};
    const finals = ruleBuilder ? ruleBuilder.getFinalAbilities() : c.abilities;
    const remPts = ruleBuilder ? ruleBuilder.getRemainingPoints() : 0;
    const abMode = ruleBuilder ? ruleBuilder.abilityMode : 'point_buy_27';

    const abilityRowsHtml = ABILITY_KEYS_6.map((k) => {
      const base = ruleBuilder ? ruleBuilder.baseAbilities[k] : finals[k];
      const bonus = bonuses[k] || 0;
      const finalVal = finals[k];
      const mod = computeAbilityModifier(finalVal);
      const modStr = mod >= 0 ? `+${mod}` : `${mod}`;
      const bonusStr = bonus > 0 ? `+${bonus}` : '';
      const canDec = ruleBuilder ? ruleBuilder.canAdjustAbility(k, -1) : false;
      const canInc = ruleBuilder ? ruleBuilder.canAdjustAbility(k, 1) : false;

      return `
        <div class="v19-wiz-ability-capsule" data-wiz-ability="${k}">
          <span class="v19-wiz-ab-meta">
            <strong>${ABILITY_LABELS_ZH[k]}</strong>
            <small class="tabular-nums">基础 ${base}${bonusStr} | 调整 ${modStr}</small>
          </span>
          <span class="v19-wiz-ab-stepper tabular-nums">
            <button type="button" class="v19-wiz-pm-btn" data-cc-wiz-ab-dec="${k}" ${canDec ? '' : 'disabled'}>-</button>
            <strong>${finalVal}</strong>
            <button type="button" class="v19-wiz-pm-btn" data-cc-wiz-ab-inc="${k}" ${canInc ? '' : 'disabled'}>+</button>
          </span>
        </div>`;
    }).join('');

    rightPanelBodyHtml = `
      <div class="v19-wiz-step-pane" data-wiz-pane="step3">
        <div class="v19-wiz-sec-lbl">选择职业</div>
        <div class="v19-wiz-class-grid">${classGridHtml}</div>
        ${subclassHtml}
        <div class="v19-wiz-sec-lbl">六维购点（剩余 <span class="tabular-nums">${remPts} / ${POINT_BUY_BUDGET_27}</span>，上限 17）</div>
        <div class="v19-wiz-chip-wrap" style="margin-bottom:6px;">
          <button type="button" class="v19-wiz-tag-chip ${abMode === 'point_buy_27' ? 'is-selected' : ''}" data-cc-wiz-ab-mode="point_buy_27">27点购点</button>
          <button type="button" class="v19-wiz-tag-chip ${abMode === 'standard_array' ? 'is-selected' : ''}" data-cc-wiz-ab-mode="standard_array">标准数组</button>
          <button type="button" class="v19-wiz-tag-chip" data-cc-wiz-ab-rec="1">职业推荐配点</button>
        </div>
        ${abilityRowsHtml}
      </div>`;
  } else {
    const originCardsHtml = ORIGIN_BACKGROUNDS_8.map((org) => {
      const isSel = c.originId === org.id;
      return `
        <div class="v19-wiz-origin-card ${isSel ? 'is-selected' : ''}" data-wiz-card="origin">
          <button type="button" class="v19-wiz-origin-pick" data-cc-wiz-origin="${escapeHtml(org.id)}">
            <span class="v19-wiz-origin-icon">${voxelImg(org.iconId, 32)}</span>
            <span class="v19-wiz-origin-main">
              <span class="v19-wiz-origin-top">
                <strong>${escapeHtml(org.titleZh)}</strong>
                <small class="tabular-nums">${org.startingGoldGp} GP</small>
              </span>
              <span class="v19-wiz-card-tagline">${escapeHtml(org.cardDescZh)}</span>
            </span>
          </button>
        </div>`;
    }).join('');

    const factionCardsHtml = STARTING_ALLEGIANCE_FACTIONS_6.map((fac) => {
      const isSel = c.allegianceFactionId === fac.id;
      return `
        <div class="v19-wiz-origin-card ${isSel ? 'is-selected' : ''}" data-wiz-card="faction">
          <button type="button" class="v19-wiz-origin-pick" data-cc-wiz-faction="${escapeHtml(fac.id)}">
            <span class="v19-wiz-origin-icon">${voxelImg(fac.iconId, 32)}</span>
            <span class="v19-wiz-origin-main">
              <strong>${escapeHtml(fac.titleZh)}</strong>
              <span class="v19-wiz-card-tagline">${escapeHtml(fac.startingSettlementZh)}</span>
            </span>
          </button>
        </div>`;
    }).join('');

    const diffButtonsHtml = DIFFICULTY_OPTIONS_4.map(
      (d) =>
        `<button type="button" class="v19-wiz-tag-chip ${activeDraft.difficultyId === d.id ? 'is-selected' : ''}" data-cc-wiz-difficulty="${d.id}">${escapeHtml(d.labelZh)}</button>`
    ).join('');

    const advOpen = activeDraft.advancedWorldSettingsOpen;

    rightPanelBodyHtml = `
      <div class="v19-wiz-step-pane" data-wiz-pane="step4">
        <div class="v19-wiz-sec-lbl">尘世身世</div>
        <div class="v19-wiz-origin-grid">${originCardsHtml}</div>
        <div class="v19-wiz-sec-lbl">初始效忠阵营与启程地</div>
        <div class="v19-wiz-origin-grid">${factionCardsHtml}</div>
        <div class="v19-wiz-depart-box">
          <label class="v19-wiz-name-field" for="v19-cc-wizard-name-input">
            <span>旅人名讳</span>
            <input
              id="v19-cc-wizard-name-input"
              type="text"
              class="v19-wiz-name-input"
              maxlength="16"
              value="${escapeHtml(c.name)}"
              data-cc-wiz-name="1"
            />
          </label>
          <button type="button" class="v19-wiz-tag-chip" data-cc-wiz-randname="1">随机名讳</button>
        </div>

        <div class="v20-wiz-advanced-world-drawer" data-cc-wiz-advanced-drawer="1">
          <button
            type="button"
            class="v20-wiz-adv-toggle"
            data-cc-wiz-toggle-adv="1"
            aria-expanded="${advOpen ? 'true' : 'false'}"
          >
            <span>高级世界设置（难度与世界种子）</span>
            <span>${advOpen ? '收起' : '展开'}</span>
          </button>
          <div class="v20-wiz-adv-body ${advOpen ? '' : 'is-hidden'}" data-cc-wiz-adv-body="1">
            <div class="v19-wiz-sec-lbl">战役难度</div>
            <div class="v19-wiz-chip-wrap">${diffButtonsHtml}</div>
            <div class="v19-wiz-sec-lbl">世界种子（仅更新战役草稿，不提前建图）</div>
            <div class="v20-wiz-seed-row">
              <input
                type="text"
                class="v19-wiz-name-input tabular-nums"
                maxlength="32"
                value="${escapeHtml(activeDraft.seed)}"
                data-cc-wiz-seed-input="1"
                aria-label="世界种子"
              />
              <button type="button" class="v19-wiz-tag-chip" data-cc-wiz-reroll-seed="1">重新生成</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  const activeRacePres = RACE_CARD_PRESENTATION[c.raceId] || RACE_CARD_PRESENTATION.human;
  const activeClsPres = CLASS_CARD_PRESENTATION[c.classId] || CLASS_CARD_PRESENTATION.fighter;

  return `
    <div class="v19-cc-wizard-backdrop v20-cc-wizard-viewport-safe" data-cc-wizard-root="1" data-current-step="${step}" data-camera-mode="${escapeHtml(cameraMode)}">
      <div class="v19-cc-wizard-split">
        <section class="v19-cc-left-3d-stage" data-cc-wizard-3d-stage="1" aria-label="三维角色360度预览舞台">
          <div class="v19-cc-stage-badge">
            ${voxelImg(activeRacePres.iconId, 22)}
            <span>${escapeHtml(activeRacePres.titleZh)}</span>
            <span>/</span>
            <span>${escapeHtml(activeClsPres.titleZh)}</span>
          </div>
          <div class="v19-cc-stage-canvas-mount" data-cc-wizard-viewport="1"></div>
          <div class="v19-cc-stage-orbit-bar v20-horizontal-turntable-bar" data-cc-turntable-bar="1">
            <button type="button" class="v19-wiz-stage-btn" data-cc-wiz-rot="-28" aria-label="向左旋转">${renderTurntableGlyphSvg('rot_left')}<span>左旋</span></button>
            <button type="button" class="v19-wiz-stage-btn ${cameraMode === 'bust_closeup' ? 'is-active' : ''}" data-cc-wiz-cam="bust_closeup" aria-label="半身特写">${renderTurntableGlyphSvg('bust')}<span>半身</span></button>
            <button type="button" class="v19-wiz-stage-btn ${cameraMode === 'full_body' ? 'is-active' : ''}" data-cc-wiz-cam="full_body" aria-label="全身总览">${renderTurntableGlyphSvg('full')}<span>全身</span></button>
            <button type="button" class="v19-wiz-stage-btn" data-cc-wiz-rot="28" aria-label="向右旋转">${renderTurntableGlyphSvg('rot_right')}<span>右旋</span></button>
            <button type="button" class="v19-wiz-stage-btn" data-cc-wiz-rand="1" aria-label="随机形貌">${renderTurntableGlyphSvg('random')}<span>随机</span></button>
          </div>
        </section>

        <aside class="v19-cc-right-control-panel brass-etched-frame" data-cc-right-panel="1">
          <header class="v19-wiz-header">
            <nav class="v19-wiz-steps-nav" role="tablist">${stepNavHtml}</nav>
            <button type="button" class="v19-wiz-close-btn" data-cc-wiz-close="1" aria-label="返回标题">${renderTurntableGlyphSvg('close')}</button>
          </header>

          <div class="v19-wiz-body-host" data-cc-body-scroll="1">${rightPanelBodyHtml}</div>

          <footer class="v19-wiz-footer v20-wiz-pinned-footer" data-cc-pinned-footer="1">
            <div class="v20-wiz-footer-left">
              <button type="button" class="crpg-brass-btn" data-cc-wiz-cancel="1">返回标题</button>
              ${step > 1 ? '<button type="button" class="crpg-brass-btn" data-cc-wiz-prev="1">上一步</button>' : ''}
            </div>
            <div class="v20-wiz-footer-right">
              ${
                step < 4
                  ? '<button type="button" class="crpg-brass-btn btn-crimson" data-cc-wiz-next="1">下一步</button>'
                  : `<button type="button" class="crpg-brass-btn btn-crimson" data-cc-wiz-confirm="1">${voxelImg('hud_crown_sovereign', 18)}<span>开启战役</span></button>`
              }
            </div>
          </footer>
        </aside>
      </div>
    </div>
  `;
}

export function getCreatorWizardStylesCss() {
  return `
    .v20-cc-wizard-viewport-safe {
      position: fixed;
      inset: 0;
      width: 100vw;
      height: 100vh;
      max-height: 100vh;
      overflow: hidden;
      box-sizing: border-box;
      z-index: 400;
    }
    .v20-cc-wizard-viewport-safe .v19-cc-wizard-split {
      display: grid;
      grid-template-columns: minmax(360px, 1fr) minmax(410px, 500px);
      width: 100%;
      height: 100%;
      max-height: 100vh;
      box-sizing: border-box;
    }
    .v20-cc-wizard-viewport-safe .v19-cc-left-3d-stage {
      height: 100%;
      max-height: 100vh;
      padding: 16px 20px;
      box-sizing: border-box;
      overflow: hidden;
    }
    .v20-horizontal-turntable-bar {
      display: inline-flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 6px 12px;
      white-space: nowrap;
      writing-mode: horizontal-tb;
      box-sizing: border-box;
    }
    .v20-horizontal-turntable-bar .v19-wiz-stage-btn {
      display: inline-flex !important;
      flex-direction: row !important;
      flex-wrap: nowrap !important;
      align-items: center;
      justify-content: center;
      min-width: 68px;
      height: 32px;
      padding: 0 10px;
      white-space: nowrap !important;
      writing-mode: horizontal-tb !important;
      box-sizing: border-box;
    }
    .v20-cc-wizard-viewport-safe .v19-cc-right-control-panel {
      display: grid;
      grid-template-rows: 52px minmax(0, 1fr) 58px;
      height: 100%;
      max-height: 100vh;
      padding: 0 16px;
      box-sizing: border-box;
      overflow: hidden;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-header {
      height: 52px;
      padding: 0;
      box-sizing: border-box;
      flex-wrap: nowrap;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-steps-nav {
      display: flex;
      flex-wrap: nowrap;
      gap: 4px;
      overflow-x: auto;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-step-pill {
      white-space: nowrap;
      padding: 4px 8px;
      font-size: 12px;
    }
    .v20-cc-wizard-viewport-safe .v19-wiz-body-host {
      min-height: 0;
      overflow-y: auto;
      padding: 10px 2px;
      box-sizing: border-box;
    }
    .v20-wiz-pinned-footer {
      height: 58px;
      padding: 0;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      border-top: 1px solid rgba(150, 115, 75, 0.45);
      background: #181411;
      box-sizing: border-box;
    }
    .v20-wiz-footer-left,
    .v20-wiz-footer-right {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }
    .v20-wiz-advanced-world-drawer {
      margin-top: 10px;
      border: 1px solid #6b5331;
      border-radius: 6px;
      background: #15120e;
    }
    .v20-wiz-adv-toggle {
      width: 100%;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 7px 10px;
      background: transparent;
      border: none;
      color: #E2B86C;
      font-size: 12px;
      font-weight: 700;
      cursor: pointer;
    }
    .v20-wiz-adv-body {
      padding: 0 10px 10px;
      border-top: 1px solid rgba(150, 115, 75, 0.25);
    }
    .v20-wiz-seed-row {
      display: flex;
      align-items: center;
      gap: 8px;
    }
  `;
}

export default {
  CREATOR_STEPS_4,
  DIFFICULTY_OPTIONS_4,
  syncCampaignDraftFromCreatorState,
  buildCanonicalCreatorSubmission,
  renderCreatorWizardHtml,
  getCreatorWizardStylesCss,
};
