/**
 * @file src/input/KeyBindingMap.js
 * Rebindable semantic action binding map with conflict detection, Astra V20 frozen
 * 5-state PC keymap preset, and i18n-ready display metadata.
 *
 * Production redline compliance:
 * - Zero default bindings for debug telemetry (F3 in legacy preset), weather cycling
 *   (W / Shift+W), encounter debug trigger (E), or forced day/night cycling (N / Shift+T).
 * - W/A/S/D are strictly locomotion / tactical camera pan; Q/E and Right-Drag are strictly
 *   camera orbit; F and Left-Click are strictly contextual interaction / click-navigation.
 * - Toggle and discrete actions declare ignoreRepeat: true so keydown.repeat never
 *   rapid-toggles panels, pause states, or ends consecutive combat turns.
 * - Backward compatibility: `new KeyBindingMap()` / `createKeyBindingMap()` preserves
 *   WP-02-01 defaults, while `createFiveStateKeyBindingMap()` or
 *   `createKeyBindingMap({ preset: KEY_BINDING_PRESETS.V20_FIVE_STATE })` activates
 *   Astra's frozen V20 5-state PC keyboard/mouse layout.
 */

export const KEY_BINDING_SCHEMA_VERSION = 1;

export const KEY_BINDING_PRESETS = Object.freeze({
  LEGACY_WP02: 'legacy_wp02',
  V20_FIVE_STATE: 'v20_five_state',
  V20_CLASSIC_SPACE_END_TURN: 'v20_classic_space_end_turn',
});

export const INPUT_ACTIONS = Object.freeze({
  // Movement & locomotion
  MOVE_FORWARD: 'move_forward',
  MOVE_BACKWARD: 'move_backward',
  MOVE_LEFT: 'move_left',
  MOVE_RIGHT: 'move_right',
  MOVE_SPRINT: 'move_sprint',
  MOVE_AXIS: 'move_axis',

  // Camera
  CAMERA_ORBIT_LEFT: 'camera_orbit_left',
  CAMERA_ORBIT_RIGHT: 'camera_orbit_right',
  CAMERA_ORBIT_DRAG: 'camera_orbit_drag',
  CAMERA_PAN_DRAG: 'camera_pan_drag',
  CAMERA_ZOOM: 'camera_zoom',
  CAMERA_RESET: 'camera_reset',
  CAMERA_TACTICAL_TOGGLE: 'camera_tactical_toggle',
  CAMERA_ORBIT_AXIS: 'camera_orbit_axis',

  // World interaction & pointer
  INTERACT: 'interact',
  PRIMARY_CLICK: 'primary_click',
  CONTEXT_ACTION: 'context_action',
  POINTER_HOVER: 'pointer_hover',
  HIGHLIGHT_INTERACTABLES: 'highlight_interactables',

  // Core flow / pause / combat turn / modal
  PAUSE_TOGGLE: 'pause_toggle',
  PLANNING_PAUSE: 'planning_pause',
  PAUSE_MENU: 'pause_menu',
  END_TURN: 'end_turn',
  CANCEL_OR_MENU: 'cancel_or_menu',
  CONFIRM: 'confirm',

  // Stealth / Jump / Flight / Party / Mount / Rest
  STEALTH_TOGGLE: 'stealth_toggle',
  JUMP_OR_ASCEND: 'jump_or_ascend',
  PARTY_FOLLOW_OR_DESCEND: 'party_follow_or_descend',
  MOUNT_TOGGLE: 'mount_toggle',
  QUICK_REST: 'quick_rest',
  SHIP_ANCHOR: 'ship_anchor',

  // Placement & Farm controls
  PLACEMENT_ROTATE: 'placement_rotate',
  PLACEMENT_DELETE: 'placement_delete',
  PLACEMENT_UNDO: 'placement_undo',

  // Panels
  PANEL_INVENTORY: 'panel_inventory',
  PANEL_CHARACTER: 'panel_character',
  PANEL_MAP: 'panel_map',
  PANEL_JOURNAL: 'panel_journal',
  PANEL_PARTY_OVERVIEW: 'panel_party_overview',
  COMBAT_LOG_TOGGLE: 'combat_log_toggle',

  // Target & UI Focus Cycling
  TARGET_CYCLE_NEXT: 'target_cycle_next',
  TARGET_CYCLE_PREV: 'target_cycle_prev',
  UI_FOCUS_NEXT: 'ui_focus_next',
  UI_FOCUS_PREV: 'ui_focus_prev',

  // Party selection F1..F4 & cycling
  PARTY_SELECT_1: 'party_select_1',
  PARTY_SELECT_2: 'party_select_2',
  PARTY_SELECT_3: 'party_select_3',
  PARTY_SELECT_4: 'party_select_4',
  PARTY_CYCLE_PREV: 'party_cycle_prev',
  PARTY_CYCLE_NEXT: 'party_cycle_next',
  ACTION_PRIMARY: 'action_primary',
  RADIAL_MENU: 'radial_menu',

  // Action bar 1..9
  ACTION_BAR_1: 'action_bar_1',
  ACTION_BAR_2: 'action_bar_2',
  ACTION_BAR_3: 'action_bar_3',
  ACTION_BAR_4: 'action_bar_4',
  ACTION_BAR_5: 'action_bar_5',
  ACTION_BAR_6: 'action_bar_6',
  ACTION_BAR_7: 'action_bar_7',
  ACTION_BAR_8: 'action_bar_8',
  ACTION_BAR_9: 'action_bar_9',

  // Quick Save / Quick Load
  QUICK_SAVE: 'quick_save',
  QUICK_LOAD: 'quick_load',

  // D-Pad navigation
  DPAD_UP: 'dpad_up',
  DPAD_DOWN: 'dpad_down',
  DPAD_LEFT: 'dpad_left',
  DPAD_RIGHT: 'dpad_right',
});

/**
 * Clean i18n-ready display metadata (zero raw internal IDs in player-facing labels).
 * Supports per-state (`stateOverrides`) and per-submode (`subModeOverrides`) contextual labels.
 */
export const ACTION_DISPLAY_METADATA = Object.freeze({
  [INPUT_ACTIONS.MOVE_FORWARD]: Object.freeze({
    i18nKey: 'input.action.moveForward',
    label: '向前移动',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.panUp', label: '镜头前移' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.panUp', label: '镜头前移' }),
    }),
    subModeOverrides: Object.freeze({
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.throttleUp', label: '升帆加速' }),
    }),
  }),
  [INPUT_ACTIONS.MOVE_BACKWARD]: Object.freeze({
    i18nKey: 'input.action.moveBackward',
    label: '向后移动',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.panDown', label: '镜头后移' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.panDown', label: '镜头后移' }),
    }),
    subModeOverrides: Object.freeze({
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.throttleDown', label: '降帆减速' }),
    }),
  }),
  [INPUT_ACTIONS.MOVE_LEFT]: Object.freeze({
    i18nKey: 'input.action.moveLeft',
    label: '向左移动',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.panLeft', label: '镜头左移' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.panLeft', label: '镜头左移' }),
    }),
    subModeOverrides: Object.freeze({
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.rudderLeft', label: '左满舵' }),
    }),
  }),
  [INPUT_ACTIONS.MOVE_RIGHT]: Object.freeze({
    i18nKey: 'input.action.moveRight',
    label: '向右移动',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.panRight', label: '镜头右移' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.panRight', label: '镜头右移' }),
    }),
    subModeOverrides: Object.freeze({
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.rudderRight', label: '右满舵' }),
    }),
  }),
  [INPUT_ACTIONS.MOVE_SPRINT]: Object.freeze({
    i18nKey: 'input.action.moveSprint',
    label: '冲刺',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.previewRoute', label: '显示完整行动路线' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.finePlace', label: '精细对齐摆放' }),
    }),
    subModeOverrides: Object.freeze({
      mounted: Object.freeze({ i18nKey: 'input.hint.mounted.gallop', label: '坐骑疾驰' }),
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.boost', label: '顺风加速' }),
    }),
  }),
  [INPUT_ACTIONS.MOVE_AXIS]: Object.freeze({
    i18nKey: 'input.action.moveAxis',
    label: '摇杆移动',
  }),
  [INPUT_ACTIONS.CAMERA_ORBIT_LEFT]: Object.freeze({
    i18nKey: 'input.action.cameraOrbitLeft',
    label: '镜头左转',
  }),
  [INPUT_ACTIONS.CAMERA_ORBIT_RIGHT]: Object.freeze({
    i18nKey: 'input.action.cameraOrbitRight',
    label: '镜头右转',
  }),
  [INPUT_ACTIONS.CAMERA_ORBIT_DRAG]: Object.freeze({
    i18nKey: 'input.action.cameraOrbitDrag',
    label: '右键拖动旋转镜头',
  }),
  [INPUT_ACTIONS.CAMERA_PAN_DRAG]: Object.freeze({
    i18nKey: 'input.action.cameraPanDrag',
    label: '中键拖动平移镜头',
  }),
  [INPUT_ACTIONS.CAMERA_ZOOM]: Object.freeze({
    i18nKey: 'input.action.cameraZoom',
    label: '缩放镜头',
    stateOverrides: Object.freeze({
      DIALOGUE: Object.freeze({ i18nKey: 'input.hint.dialogue.scroll', label: '滚动对话记录' }),
      MODAL_UI: Object.freeze({ i18nKey: 'input.hint.modal.scroll', label: '滚动面板内容' }),
    }),
  }),
  [INPUT_ACTIONS.CAMERA_RESET]: Object.freeze({
    i18nKey: 'input.action.cameraReset',
    label: '镜头回中',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.focusActive', label: '聚焦当前行动者' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.focusSelected', label: '聚焦选中物体' }),
    }),
  }),
  [INPUT_ACTIONS.CAMERA_TACTICAL_TOGGLE]: Object.freeze({
    i18nKey: 'input.action.cameraTacticalToggle',
    label: '战术俯视切换',
  }),
  [INPUT_ACTIONS.CAMERA_ORBIT_AXIS]: Object.freeze({
    i18nKey: 'input.action.cameraOrbitAxis',
    label: '右摇杆旋转镜头',
  }),
  [INPUT_ACTIONS.INTERACT]: Object.freeze({
    i18nKey: 'input.action.interact',
    label: '焦点交互',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.envInteract', label: '环境交互' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.editSelected', label: '编辑选中家具' }),
    }),
    subModeOverrides: Object.freeze({
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.helmOrDock', label: '掌舵/靠岸交互' }),
      mounted: Object.freeze({ i18nKey: 'input.hint.mounted.interact', label: '骑乘焦点交互' }),
    }),
  }),
  [INPUT_ACTIONS.PRIMARY_CLICK]: Object.freeze({
    i18nKey: 'input.action.primaryClick',
    label: '移动/交互/选择',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.primaryClick', label: '移动/选目标/确认动作' }),
      DIALOGUE: Object.freeze({ i18nKey: 'input.hint.dialogue.select', label: '选择对话选项' }),
      MODAL_UI: Object.freeze({ i18nKey: 'input.hint.modal.select', label: '选择/确认' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.place', label: '选择/放置物体' }),
    }),
  }),
  [INPUT_ACTIONS.CONTEXT_ACTION]: Object.freeze({
    i18nKey: 'input.action.contextAction',
    label: '上下文菜单',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.cancelOrInspect', label: '取消瞄准/目标检视' }),
      DIALOGUE: Object.freeze({ i18nKey: 'input.hint.dialogue.back', label: '返回上层' }),
      MODAL_UI: Object.freeze({ i18nKey: 'input.hint.modal.back', label: '返回/右键菜单' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.cancelPlace', label: '取消放置' }),
    }),
  }),
  [INPUT_ACTIONS.POINTER_HOVER]: Object.freeze({
    i18nKey: 'input.action.pointerHover',
    label: '指针悬停',
  }),
  [INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES]: Object.freeze({
    i18nKey: 'input.action.highlightInteractables',
    label: '交互高亮',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.tacticalHighlight', label: '战术地形与掩体高亮' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.snapHighlight', label: '显示对齐点与占地' }),
    }),
  }),
  [INPUT_ACTIONS.PAUSE_TOGGLE]: Object.freeze({
    i18nKey: 'input.action.pauseToggle',
    label: '暂停切换',
  }),
  [INPUT_ACTIONS.PLANNING_PAUSE]: Object.freeze({
    i18nKey: 'input.action.planningPause',
    label: '战术计划暂停',
    stateOverrides: Object.freeze({
      EXPLORATION: Object.freeze({ i18nKey: 'input.hint.exploration.planningPause', label: '计划暂停' }),
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.tacticalAnalysis', label: '战术分析视图' }),
      DIALOGUE: Object.freeze({ i18nKey: 'input.hint.dialogue.advance', label: '推进当前台词' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.preview', label: '切换摆放预览' }),
    }),
  }),
  [INPUT_ACTIONS.PAUSE_MENU]: Object.freeze({
    i18nKey: 'input.action.pauseMenu',
    label: '暂停菜单',
  }),
  [INPUT_ACTIONS.END_TURN]: Object.freeze({
    i18nKey: 'input.action.endTurn',
    label: '结束当前回合',
  }),
  [INPUT_ACTIONS.CANCEL_OR_MENU]: Object.freeze({
    i18nKey: 'input.action.cancelOrMenu',
    label: '取消/暂停菜单',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.cancelOrMenu', label: '取消瞄准/暂停菜单' }),
      DIALOGUE: Object.freeze({ i18nKey: 'input.hint.dialogue.cancel', label: '返回上层' }),
      MODAL_UI: Object.freeze({ i18nKey: 'input.hint.modal.close', label: '关闭当前弹窗' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.exit', label: '取消/退出建造' }),
    }),
  }),
  [INPUT_ACTIONS.CONFIRM]: Object.freeze({
    i18nKey: 'input.action.confirm',
    label: '确认',
    stateOverrides: Object.freeze({
      EXPLORATION: Object.freeze({ i18nKey: 'input.hint.exploration.confirm', label: '确认焦点操作' }),
      DIALOGUE: Object.freeze({ i18nKey: 'input.hint.dialogue.confirm', label: '确认当前选项' }),
      MODAL_UI: Object.freeze({ i18nKey: 'input.hint.modal.confirm', label: '确认当前焦点' }),
      PLACEMENT_OR_FARM: Object.freeze({ i18nKey: 'input.hint.placement.confirm', label: '确认摆放' }),
    }),
  }),
  [INPUT_ACTIONS.STEALTH_TOGGLE]: Object.freeze({
    i18nKey: 'input.action.stealthToggle',
    label: '潜行切换',
    stateOverrides: Object.freeze({
      COMBAT_TURN: Object.freeze({ i18nKey: 'input.hint.combat.hide', label: '隐蔽动作' }),
    }),
  }),
  [INPUT_ACTIONS.JUMP_OR_ASCEND]: Object.freeze({
    i18nKey: 'input.action.jumpOrAscend',
    label: '跳跃选点',
    subModeOverrides: Object.freeze({
      aerial_flight: Object.freeze({ i18nKey: 'input.hint.flight.ascend', label: '飞行上升/起飞' }),
      mounted: Object.freeze({ i18nKey: 'input.hint.mounted.jumpOrAscend', label: '坐骑跳跃/起飞' }),
    }),
  }),
  [INPUT_ACTIONS.PARTY_FOLLOW_OR_DESCEND]: Object.freeze({
    i18nKey: 'input.action.partyFollowOrDescend',
    label: '队伍跟随切换',
    subModeOverrides: Object.freeze({
      aerial_flight: Object.freeze({ i18nKey: 'input.hint.flight.descend', label: '飞行下降' }),
      mounted: Object.freeze({ i18nKey: 'input.hint.mounted.descend', label: '队伍跟随/降落' }),
    }),
  }),
  [INPUT_ACTIONS.MOUNT_TOGGLE]: Object.freeze({
    i18nKey: 'input.action.mountToggle',
    label: '召唤/解除坐骑',
  }),
  [INPUT_ACTIONS.QUICK_REST]: Object.freeze({
    i18nKey: 'input.action.quickRest',
    label: '打开休整选择',
    subModeOverrides: Object.freeze({
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.anchor', label: '下锚/起锚' }),
    }),
  }),
  [INPUT_ACTIONS.SHIP_ANCHOR]: Object.freeze({
    i18nKey: 'input.action.shipAnchor',
    label: '下锚/起锚',
  }),
  [INPUT_ACTIONS.PLACEMENT_ROTATE]: Object.freeze({
    i18nKey: 'input.action.placementRotate',
    label: '旋转摆放物体',
  }),
  [INPUT_ACTIONS.PLACEMENT_DELETE]: Object.freeze({
    i18nKey: 'input.action.placementDelete',
    label: '收纳选中家具',
  }),
  [INPUT_ACTIONS.PLACEMENT_UNDO]: Object.freeze({
    i18nKey: 'input.action.placementUndo',
    label: '撤销摆放',
  }),
  [INPUT_ACTIONS.PANEL_INVENTORY]: Object.freeze({
    i18nKey: 'input.action.panelInventory',
    label: '背包',
  }),
  [INPUT_ACTIONS.PANEL_CHARACTER]: Object.freeze({
    i18nKey: 'input.action.panelCharacter',
    label: '角色与属性',
  }),
  [INPUT_ACTIONS.PANEL_MAP]: Object.freeze({
    i18nKey: 'input.action.panelMap',
    label: '世界地图',
    subModeOverrides: Object.freeze({
      vehicle_ship: Object.freeze({ i18nKey: 'input.hint.ship.seaChart', label: '航海海图' }),
    }),
  }),
  [INPUT_ACTIONS.PANEL_JOURNAL]: Object.freeze({
    i18nKey: 'input.action.panelJournal',
    label: '任务日志',
  }),
  [INPUT_ACTIONS.PANEL_PARTY_OVERVIEW]: Object.freeze({
    i18nKey: 'input.action.panelPartyOverview',
    label: '队伍总览',
  }),
  [INPUT_ACTIONS.COMBAT_LOG_TOGGLE]: Object.freeze({
    i18nKey: 'input.action.combatLogToggle',
    label: '战斗日志',
  }),
  [INPUT_ACTIONS.TARGET_CYCLE_NEXT]: Object.freeze({
    i18nKey: 'input.action.targetCycleNext',
    label: '切换下一目标',
  }),
  [INPUT_ACTIONS.TARGET_CYCLE_PREV]: Object.freeze({
    i18nKey: 'input.action.targetCyclePrev',
    label: '切换上一目标',
  }),
  [INPUT_ACTIONS.UI_FOCUS_NEXT]: Object.freeze({
    i18nKey: 'input.action.uiFocusNext',
    label: '下一界面焦点',
  }),
  [INPUT_ACTIONS.UI_FOCUS_PREV]: Object.freeze({
    i18nKey: 'input.action.uiFocusPrev',
    label: '上一界面焦点',
  }),
  [INPUT_ACTIONS.PARTY_SELECT_1]: Object.freeze({
    i18nKey: 'input.action.partySelect1',
    label: '选择队员 1',
  }),
  [INPUT_ACTIONS.PARTY_SELECT_2]: Object.freeze({
    i18nKey: 'input.action.partySelect2',
    label: '选择队员 2',
  }),
  [INPUT_ACTIONS.PARTY_SELECT_3]: Object.freeze({
    i18nKey: 'input.action.partySelect3',
    label: '选择队员 3',
  }),
  [INPUT_ACTIONS.PARTY_SELECT_4]: Object.freeze({
    i18nKey: 'input.action.partySelect4',
    label: '选择队员 4',
  }),
  [INPUT_ACTIONS.PARTY_CYCLE_PREV]: Object.freeze({
    i18nKey: 'input.action.partyCyclePrev',
    label: '上一名队员/目标',
  }),
  [INPUT_ACTIONS.PARTY_CYCLE_NEXT]: Object.freeze({
    i18nKey: 'input.action.partyCycleNext',
    label: '下一名队员/目标',
  }),
  [INPUT_ACTIONS.ACTION_PRIMARY]: Object.freeze({
    i18nKey: 'input.action.actionPrimary',
    label: '主技能动作',
  }),
  [INPUT_ACTIONS.RADIAL_MENU]: Object.freeze({
    i18nKey: 'input.action.radialMenu',
    label: '技能径向菜单',
  }),
  ...Object.fromEntries(
    Array.from({ length: 9 }, (_, i) => {
      const slot = i + 1;
      return [
        `action_bar_${slot}`,
        Object.freeze({
          i18nKey: `input.action.actionBar${slot}`,
          label: `快捷栏 ${slot}`,
          stateOverrides: Object.freeze({
            DIALOGUE: Object.freeze({
              i18nKey: `input.hint.dialogue.option${slot}`,
              label: `对话选项 ${slot}`,
            }),
          }),
        }),
      ];
    })
  ),
  [INPUT_ACTIONS.QUICK_SAVE]: Object.freeze({
    i18nKey: 'input.action.quickSave',
    label: '快速保存',
  }),
  [INPUT_ACTIONS.QUICK_LOAD]: Object.freeze({
    i18nKey: 'input.action.quickLoad',
    label: '快速读取',
  }),
  [INPUT_ACTIONS.DPAD_UP]: Object.freeze({
    i18nKey: 'input.action.dpadUp',
    label: '方向键上',
  }),
  [INPUT_ACTIONS.DPAD_DOWN]: Object.freeze({
    i18nKey: 'input.action.dpadDown',
    label: '方向键下',
  }),
  [INPUT_ACTIONS.DPAD_LEFT]: Object.freeze({
    i18nKey: 'input.action.dpadLeft',
    label: '方向键左',
  }),
  [INPUT_ACTIONS.DPAD_RIGHT]: Object.freeze({
    i18nKey: 'input.action.dpadRight',
    label: '方向键右',
  }),
});

/**
 * Canonical Wave-2 WP-02-01 default CRPG / ARPG action specifications (100% conflict-free).
 * Preserved as the default constructor profile for full backward compatibility.
 */
export const DEFAULT_ACTION_SPECS = Object.freeze([
  // Movement (WASD + Arrows + Shift sprint)
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_FORWARD,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyW', 'ArrowUp']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_BACKWARD,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyS', 'ArrowDown']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_LEFT,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyA', 'ArrowLeft']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_RIGHT,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['KeyD', 'ArrowRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_SPRINT,
    category: 'movement',
    scope: 'world',
    bindings: Object.freeze(['ShiftLeft', 'ShiftRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),

  // Camera (Q/E orbit, Right-Drag orbit, Middle-Drag pan, Wheel zoom, O tactical, Home reset)
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_LEFT,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['KeyQ']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_RIGHT,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['KeyE']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_DRAG,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['MouseRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_PAN_DRAG,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['MouseMiddle']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ZOOM,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['WheelY']),
    continuous: false,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_TACTICAL_TOGGLE,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['KeyO']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_RESET,
    category: 'camera',
    scope: 'world',
    bindings: Object.freeze(['Home']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Interaction (F / Left-Click / Alt highlight)
  Object.freeze({
    id: INPUT_ACTIONS.INTERACT,
    category: 'interaction',
    scope: 'world',
    bindings: Object.freeze(['KeyF']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PRIMARY_CLICK,
    category: 'interaction',
    scope: 'world',
    bindings: Object.freeze(['MouseLeft']),
    continuous: false,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES,
    category: 'interaction',
    scope: 'world',
    bindings: Object.freeze(['AltLeft', 'AltRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),

  // Pause / Cancel / Confirm
  Object.freeze({
    id: INPUT_ACTIONS.PAUSE_TOGGLE,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['Space', 'KeyP']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CANCEL_OR_MENU,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['Escape']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CONFIRM,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['Enter', 'NumpadEnter']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: false,
  }),

  // Panels (I / C / M / J / Tab / L)
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_INVENTORY,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyI']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_CHARACTER,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyC']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_MAP,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyM']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_JOURNAL,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyJ']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_PARTY_OVERVIEW,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['Tab']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.COMBAT_LOG_TOGGLE,
    category: 'ui',
    scope: 'global',
    bindings: Object.freeze(['KeyL']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Action bar 1-9
  ...Array.from({ length: 9 }, (_, i) => {
    const slot = i + 1;
    return Object.freeze({
      id: `action_bar_${slot}`,
      category: 'combat',
      scope: 'world',
      bindings: Object.freeze([`Digit${slot}`]),
      continuous: false,
      toggle: false,
      ignoreRepeat: true,
      allowModifierFallback: false,
      preventDefault: true,
    });
  }),

  // Quick Save / Quick Load
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_SAVE,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['F5']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_LOAD,
    category: 'system',
    scope: 'global',
    bindings: Object.freeze(['F9']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Travel & Rest
  Object.freeze({
    id: INPUT_ACTIONS.MOUNT_TOGGLE,
    category: 'world',
    scope: 'world',
    bindings: Object.freeze(['KeyV']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_REST,
    category: 'world',
    scope: 'world',
    bindings: Object.freeze(['KeyR']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
]);

const WORLD_ACTIVE_STATES = Object.freeze(['EXPLORATION', 'COMBAT_TURN', 'PLACEMENT_OR_FARM']);
const EXPLORE_AND_COMBAT = Object.freeze(['EXPLORATION', 'COMBAT_TURN']);
const NON_COMBAT_STATES = Object.freeze(['EXPLORATION', 'DIALOGUE', 'MODAL_UI', 'PLACEMENT_OR_FARM']);
const PANEL_STATES = Object.freeze(['EXPLORATION', 'COMBAT_TURN', 'MODAL_UI', 'PLACEMENT_OR_FARM']);
const DIALOGUE_AND_MODAL = Object.freeze(['DIALOGUE', 'MODAL_UI']);
const ALL_FIVE_STATES = Object.freeze([
  'EXPLORATION',
  'COMBAT_TURN',
  'DIALOGUE',
  'MODAL_UI',
  'PLACEMENT_OR_FARM',
]);

/**
 * Astra Frozen V20 5-State PC Keyboard + Mouse Action Specs (100% conflict-free).
 * Resolves all 10 audited key conflicts:
 * - Space: PLANNING_PAUSE (never Pause Menu, never Flight Ascend, never accidental End Turn)
 * - P: PAUSE_MENU (cleanly separated from Space)
 * - Escape: CANCEL_OR_MENU (layered context cancel / close modal / pause menu)
 * - Enter: END_TURN in COMBAT_TURN (with CombatEndTurnGuard); CONFIRM in other states
 * - C: STEALTH_TOGGLE (never mount descend or character sheet)
 * - K: PANEL_CHARACTER (cleanly separated from C stealth)
 * - Z: JUMP_OR_ASCEND; X: PARTY_FOLLOW_OR_DESCEND
 * - V: MOUNT_TOGGLE (single canonical mount summon/dismount)
 * - R: QUICK_REST (EXPLORATION / ship anchor) vs PLACEMENT_ROTATE (PLACEMENT_OR_FARM)
 * - O: CAMERA_TACTICAL_TOGGLE (EXPLORATION / COMBAT_TURN / PLACEMENT_OR_FARM)
 * - F: INTERACT (unified contextual focus/interact, never leaking through dialogue/modal)
 * - Q/E + RMB drag (>5px): camera orbit; RMB short click (<5px): CONTEXT_ACTION
 * - MMB drag: CAMERA_PAN_DRAG (consumed, no browser scroll leak)
 * - Alt: HIGHLIGHT_INTERACTABLES (isolated from dialogue/modal); Tab: state-isolated
 */
export const V20_FIVE_STATE_ACTION_SPECS = Object.freeze([
  // Movement / Tactical & Placement WASD Camera Pan
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_FORWARD,
    category: 'movement',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyW', 'ArrowUp']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_BACKWARD,
    category: 'movement',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyS', 'ArrowDown']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_LEFT,
    category: 'movement',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyA', 'ArrowLeft']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_RIGHT,
    category: 'movement',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyD', 'ArrowRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOVE_SPRINT,
    category: 'movement',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['ShiftLeft', 'ShiftRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),

  // Camera controls
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_LEFT,
    category: 'camera',
    scope: 'camera',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyQ']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_RIGHT,
    category: 'camera',
    scope: 'camera',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyE']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ORBIT_DRAG,
    category: 'camera',
    scope: 'pointer_rmb',
    states: ALL_FIVE_STATES,
    bindings: Object.freeze(['MouseRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_PAN_DRAG,
    category: 'camera',
    scope: 'camera',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['MouseMiddle']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_ZOOM,
    category: 'camera',
    scope: 'camera',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['WheelY']),
    continuous: false,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_TACTICAL_TOGGLE,
    category: 'camera',
    scope: 'camera',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyO']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CAMERA_RESET,
    category: 'camera',
    scope: 'camera',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['Home']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Interaction & Highlight
  Object.freeze({
    id: INPUT_ACTIONS.INTERACT,
    category: 'interaction',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['KeyF']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PRIMARY_CLICK,
    category: 'interaction',
    scope: 'global',
    states: ALL_FIVE_STATES,
    bindings: Object.freeze(['MouseLeft']),
    continuous: false,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.HIGHLIGHT_INTERACTABLES,
    category: 'interaction',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['AltLeft', 'AltRight']),
    continuous: true,
    toggle: false,
    ignoreRepeat: false,
    allowModifierFallback: true,
    preventDefault: false,
  }),

  // Space (Planning Pause) / P (Pause Menu) / Escape (Cancel or Menu) / Enter (End Turn vs Confirm)
  Object.freeze({
    id: INPUT_ACTIONS.PLANNING_PAUSE,
    category: 'system',
    scope: 'planning',
    states: Object.freeze(['EXPLORATION', 'COMBAT_TURN', 'DIALOGUE', 'PLACEMENT_OR_FARM']),
    bindings: Object.freeze(['Space']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PAUSE_MENU,
    category: 'system',
    scope: 'global',
    states: ALL_FIVE_STATES,
    bindings: Object.freeze(['KeyP']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CANCEL_OR_MENU,
    category: 'system',
    scope: 'global',
    states: ALL_FIVE_STATES,
    bindings: Object.freeze(['Escape']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.END_TURN,
    category: 'combat',
    scope: 'combat_turn',
    states: Object.freeze(['COMBAT_TURN']),
    bindings: Object.freeze(['Enter', 'NumpadEnter']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.CONFIRM,
    category: 'system',
    scope: 'non_combat',
    states: NON_COMBAT_STATES,
    bindings: Object.freeze(['Enter', 'NumpadEnter']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: false,
  }),

  // Stealth (C), Character Sheet (K), Jump/Flight Ascend (Z), Party Follow/Flight Descend (X), Mount (V)
  Object.freeze({
    id: INPUT_ACTIONS.STEALTH_TOGGLE,
    category: 'movement',
    scope: 'combat_explore',
    states: EXPLORE_AND_COMBAT,
    bindings: Object.freeze(['KeyC']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_CHARACTER,
    category: 'ui',
    scope: 'panel',
    states: PANEL_STATES,
    bindings: Object.freeze(['KeyK']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.JUMP_OR_ASCEND,
    category: 'movement',
    scope: 'combat_explore',
    states: EXPLORE_AND_COMBAT,
    bindings: Object.freeze(['KeyZ']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PARTY_FOLLOW_OR_DESCEND,
    category: 'movement',
    scope: 'combat_explore',
    states: EXPLORE_AND_COMBAT,
    bindings: Object.freeze(['KeyX']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.MOUNT_TOGGLE,
    category: 'world',
    scope: 'exploration',
    states: Object.freeze(['EXPLORATION']),
    bindings: Object.freeze(['KeyV']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Context-sensitive R: Rest/Ship Anchor (EXPLORATION) vs Placement Rotate (PLACEMENT_OR_FARM)
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_REST,
    category: 'world',
    scope: 'exploration',
    states: Object.freeze(['EXPLORATION']),
    bindings: Object.freeze(['KeyR']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PLACEMENT_ROTATE,
    category: 'placement',
    scope: 'placement_or_farm',
    states: Object.freeze(['PLACEMENT_OR_FARM']),
    bindings: Object.freeze(['KeyR']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PLACEMENT_DELETE,
    category: 'placement',
    scope: 'placement_or_farm',
    states: Object.freeze(['PLACEMENT_OR_FARM']),
    bindings: Object.freeze(['Delete']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PLACEMENT_UNDO,
    category: 'placement',
    scope: 'placement_or_farm',
    states: Object.freeze(['PLACEMENT_OR_FARM']),
    bindings: Object.freeze(['Ctrl+KeyZ', 'Meta+KeyZ']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Panels (I / M / J / L; isolated from Dialogue)
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_INVENTORY,
    category: 'ui',
    scope: 'panel',
    states: PANEL_STATES,
    bindings: Object.freeze(['KeyI']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_MAP,
    category: 'ui',
    scope: 'panel',
    states: PANEL_STATES,
    bindings: Object.freeze(['KeyM']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_JOURNAL,
    category: 'ui',
    scope: 'panel',
    states: PANEL_STATES,
    bindings: Object.freeze(['KeyJ']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.COMBAT_LOG_TOGGLE,
    category: 'ui',
    scope: 'panel',
    states: PANEL_STATES,
    bindings: Object.freeze(['KeyL']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Tab cleanly isolated per state: Party Overview (EXPLORATION) / Target Cycle (COMBAT_TURN) / UI Focus (MODAL_UI & DIALOGUE)
  Object.freeze({
    id: INPUT_ACTIONS.PANEL_PARTY_OVERVIEW,
    category: 'ui',
    scope: 'exploration',
    states: Object.freeze(['EXPLORATION']),
    bindings: Object.freeze(['Tab']),
    continuous: false,
    toggle: true,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.TARGET_CYCLE_NEXT,
    category: 'combat',
    scope: 'combat_turn',
    states: Object.freeze(['COMBAT_TURN']),
    bindings: Object.freeze(['Tab']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.TARGET_CYCLE_PREV,
    category: 'combat',
    scope: 'combat_turn',
    states: Object.freeze(['COMBAT_TURN']),
    bindings: Object.freeze(['Shift+Tab']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.UI_FOCUS_NEXT,
    category: 'ui',
    scope: 'modal_dialogue',
    states: DIALOGUE_AND_MODAL,
    bindings: Object.freeze(['Tab']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.UI_FOCUS_PREV,
    category: 'ui',
    scope: 'modal_dialogue',
    states: DIALOGUE_AND_MODAL,
    bindings: Object.freeze(['Shift+Tab']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),

  // Action bar 1..9 (also dialogue choice selection 1..9)
  ...Array.from({ length: 9 }, (_, i) => {
    const slot = i + 1;
    return Object.freeze({
      id: `action_bar_${slot}`,
      category: 'combat',
      scope: 'action_bar',
      states: Object.freeze(['EXPLORATION', 'COMBAT_TURN', 'DIALOGUE', 'PLACEMENT_OR_FARM']),
      bindings: Object.freeze([`Digit${slot}`]),
      continuous: false,
      toggle: false,
      ignoreRepeat: true,
      allowModifierFallback: false,
      preventDefault: true,
    });
  }),

  // Party selection F1..F4
  ...Array.from({ length: 4 }, (_, i) => {
    const idx = i + 1;
    return Object.freeze({
      id: `party_select_${idx}`,
      category: 'party',
      scope: 'combat_explore',
      states: EXPLORE_AND_COMBAT,
      bindings: Object.freeze([`F${idx}`]),
      continuous: false,
      toggle: false,
      ignoreRepeat: true,
      allowModifierFallback: false,
      preventDefault: true,
    });
  }),

  // Quick Save / Quick Load
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_SAVE,
    category: 'system',
    scope: 'world_pan',
    states: WORLD_ACTIVE_STATES,
    bindings: Object.freeze(['F5']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
  Object.freeze({
    id: INPUT_ACTIONS.QUICK_LOAD,
    category: 'system',
    scope: 'panel',
    states: PANEL_STATES,
    bindings: Object.freeze(['F9']),
    continuous: false,
    toggle: false,
    ignoreRepeat: true,
    allowModifierFallback: false,
    preventDefault: true,
  }),
]);

/**
 * Optional Astra §6.5.3 veteran preset: Space independently bound to END_TURN in COMBAT_TURN,
 * strictly separated from PAUSE_MENU (KeyP).
 */
export const V20_CLASSIC_SPACE_END_TURN_SPECS = Object.freeze(
  V20_FIVE_STATE_ACTION_SPECS.map((spec) => {
    if (spec.id === INPUT_ACTIONS.PLANNING_PAUSE) {
      return Object.freeze({
        ...spec,
        states: Object.freeze(['EXPLORATION', 'DIALOGUE', 'PLACEMENT_OR_FARM']),
      });
    }
    if (spec.id === INPUT_ACTIONS.END_TURN) {
      return Object.freeze({
        ...spec,
        bindings: Object.freeze(['Space', 'Enter', 'NumpadEnter']),
      });
    }
    return spec;
  })
);

function getPresetSpecs(presetName) {
  if (presetName === KEY_BINDING_PRESETS.V20_FIVE_STATE) {
    return V20_FIVE_STATE_ACTION_SPECS;
  }
  if (presetName === KEY_BINDING_PRESETS.V20_CLASSIC_SPACE_END_TURN) {
    return V20_CLASSIC_SPACE_END_TURN_SPECS;
  }
  return DEFAULT_ACTION_SPECS;
}

const MODIFIER_CANONICAL_ORDER = Object.freeze(['Ctrl', 'Alt', 'Shift', 'Meta']);

const MODIFIER_ALIASES = Object.freeze({
  ctrl: 'Ctrl',
  control: 'Ctrl',
  alt: 'Alt',
  option: 'Alt',
  shift: 'Shift',
  meta: 'Meta',
  cmd: 'Meta',
  command: 'Meta',
  super: 'Meta',
});

const KEY_CODE_ALIASES = Object.freeze({
  ' ': 'Space',
  space: 'Space',
  spacebar: 'Space',
  esc: 'Escape',
  escape: 'Escape',
  enter: 'Enter',
  return: 'Enter',
  tab: 'Tab',
  backspace: 'Backspace',
  delete: 'Delete',
  del: 'Delete',
  home: 'Home',
  end: 'End',
  pageup: 'PageUp',
  pagedown: 'PageDown',
  arrowup: 'ArrowUp',
  up: 'ArrowUp',
  arrowdown: 'ArrowDown',
  down: 'ArrowDown',
  arrowleft: 'ArrowLeft',
  left: 'ArrowLeft',
  arrowright: 'ArrowRight',
  right: 'ArrowRight',
  mouse0: 'MouseLeft',
  mouseleft: 'MouseLeft',
  lmb: 'MouseLeft',
  mouse1: 'MouseMiddle',
  mousemiddle: 'MouseMiddle',
  mmb: 'MouseMiddle',
  mouse2: 'MouseRight',
  mouseright: 'MouseRight',
  rmb: 'MouseRight',
  wheel: 'WheelY',
  wheely: 'WheelY',
  shiftleft: 'ShiftLeft',
  shiftright: 'ShiftRight',
  altleft: 'AltLeft',
  altright: 'AltRight',
  controlleft: 'ControlLeft',
  controlright: 'ControlRight',
  metaleft: 'MetaLeft',
  metaright: 'MetaRight',
});

const DISPLAY_TOKEN_MAP_ZH = Object.freeze({
  Space: '空格',
  Escape: 'Esc',
  Enter: 'Enter',
  NumpadEnter: '小键盘 Enter',
  Tab: 'Tab',
  Backspace: '退格',
  Delete: 'Delete',
  Home: 'Home',
  End: 'End',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  ArrowUp: '上方向键',
  ArrowDown: '下方向键',
  ArrowLeft: '左方向键',
  ArrowRight: '右方向键',
  MouseLeft: '左键',
  MouseMiddle: '中键',
  MouseRight: '右键',
  WheelY: '滚轮',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  AltLeft: 'Alt',
  AltRight: 'Alt',
  ControlLeft: 'Ctrl',
  ControlRight: 'Ctrl',
  MetaLeft: 'Cmd',
  MetaRight: 'Cmd',
});

const DISPLAY_TOKEN_MAP_EN = Object.freeze({
  Space: 'Space',
  Escape: 'Esc',
  Enter: 'Enter',
  NumpadEnter: 'Num Enter',
  Tab: 'Tab',
  Backspace: 'Backspace',
  Delete: 'Del',
  Home: 'Home',
  End: 'End',
  PageUp: 'PgUp',
  PageDown: 'PgDn',
  ArrowUp: 'Up',
  ArrowDown: 'Down',
  ArrowLeft: 'Left',
  ArrowRight: 'Right',
  MouseLeft: 'LMB',
  MouseMiddle: 'MMB',
  MouseRight: 'RMB',
  WheelY: 'Wheel',
  ShiftLeft: 'Shift',
  ShiftRight: 'Shift',
  AltLeft: 'Alt',
  AltRight: 'Alt',
  ControlLeft: 'Ctrl',
  ControlRight: 'Ctrl',
  MetaLeft: 'Cmd',
  MetaRight: 'Cmd',
});

/**
 * Format a canonical binding string (e.g. "KeyF", "MouseMiddle", "Ctrl+KeyZ", "Space")
 * into a player-facing keycap string with zero raw internal DOM tokens.
 *
 * @param {string} binding
 * @param {string} [locale='zh-CN']
 * @returns {string}
 */
export function formatBindingForDisplay(binding, locale = 'zh-CN') {
  const normalized = normalizeBinding(binding);
  if (!normalized) return '';
  const isEn = typeof locale === 'string' && locale.toLowerCase().startsWith('en');
  const map = isEn ? DISPLAY_TOKEN_MAP_EN : DISPLAY_TOKEN_MAP_ZH;

  const parts = normalized.split('+');
  const formatted = parts.map((part) => {
    if (part === 'Meta') return 'Cmd';
    if (part === 'Ctrl' || part === 'Alt' || part === 'Shift') return part;
    if (map[part]) return map[part];
    if (/^Key([A-Z])$/.test(part)) return part.slice(3);
    if (/^Digit([0-9])$/.test(part)) return part.slice(5);
    if (/^F([1-9]|1[0-9]|2[0-4])$/.test(part)) return part;
    if (/^Mouse([0-9]+)$/.test(part)) return isEn ? `Mouse ${part.slice(5)}` : `鼠标键 ${part.slice(5)}`;
    return part;
  });

  return formatted.join('+');
}

/**
 * Normalize a raw key/code token into a canonical W3C KeyboardEvent.code / pointer code.
 *
 * @param {string} rawCode
 * @returns {string | null}
 */
export function normalizeCodeToken(rawCode) {
  if (typeof rawCode !== 'string') return null;
  const trimmed = rawCode === ' ' ? ' ' : rawCode.trim();
  if (!trimmed) return null;

  const lower = trimmed.toLowerCase();
  if (KEY_CODE_ALIASES[lower]) {
    return KEY_CODE_ALIASES[lower];
  }

  // Single ASCII letter -> KeyX
  if (/^[a-zA-Z]$/.test(trimmed)) {
    return `Key${trimmed.toUpperCase()}`;
  }

  // Single ASCII digit -> DigitN
  if (/^[0-9]$/.test(trimmed)) {
    return `Digit${trimmed}`;
  }

  // Function keys f1..f24
  if (/^f([1-9]|1[0-9]|2[0-4])$/i.test(trimmed)) {
    return `F${trimmed.slice(1)}`;
  }

  // Already canonical forms like KeyW, Digit1, NumpadEnter, Mouse3, BracketLeft
  if (/^key[a-z]$/i.test(trimmed)) {
    return `Key${trimmed.slice(3).toUpperCase()}`;
  }
  if (/^digit[0-9]$/i.test(trimmed)) {
    return `Digit${trimmed.slice(5)}`;
  }

  return trimmed;
}

/**
 * Normalize a binding descriptor (string like "Shift+KeyF" or "w", or object
 * { code, ctrlKey, altKey, shiftKey, metaKey }) into canonical form.
 *
 * @param {string | { code?: string, key?: string, ctrlKey?: boolean, altKey?: boolean, shiftKey?: boolean, metaKey?: boolean }} binding
 * @returns {string | null}
 */
export function normalizeBinding(binding) {
  if (binding === null || binding === undefined) return null;

  const mods = new Set();
  let codeToken = null;

  if (typeof binding === 'string') {
    const str = binding === ' ' ? 'Space' : binding.trim();
    if (!str) return null;

    if (str.includes('+')) {
      const parts = str.split('+').map((p) => p.trim()).filter(Boolean);
      if (parts.length === 0) return null;
      for (let i = 0; i < parts.length - 1; i += 1) {
        const mod = MODIFIER_ALIASES[parts[i].toLowerCase()];
        if (!mod) return null;
        mods.add(mod);
      }
      codeToken = normalizeCodeToken(parts[parts.length - 1]);
    } else {
      codeToken = normalizeCodeToken(str);
    }
  } else if (typeof binding === 'object') {
    if (binding.ctrlKey) mods.add('Ctrl');
    if (binding.altKey) mods.add('Alt');
    if (binding.shiftKey) mods.add('Shift');
    if (binding.metaKey) mods.add('Meta');
    codeToken = normalizeCodeToken(binding.code || binding.key || '');
  } else {
    return null;
  }

  if (!codeToken) return null;

  // Do not prefix a standalone modifier key with itself (e.g. Shift+ShiftLeft -> ShiftLeft)
  if (codeToken === 'ShiftLeft' || codeToken === 'ShiftRight') mods.delete('Shift');
  if (codeToken === 'AltLeft' || codeToken === 'AltRight') mods.delete('Alt');
  if (codeToken === 'ControlLeft' || codeToken === 'ControlRight') mods.delete('Ctrl');
  if (codeToken === 'MetaLeft' || codeToken === 'MetaRight') mods.delete('Meta');

  const orderedMods = MODIFIER_CANONICAL_ORDER.filter((m) => mods.has(m));
  return orderedMods.length > 0 ? `${orderedMods.join('+')}+${codeToken}` : codeToken;
}

/**
 * Normalize a DOM KeyboardEvent's physical code (preferring event.code over event.key).
 */
export function normalizeKeyboardEventCode(event) {
  if (!event || typeof event !== 'object') return null;
  if (typeof event.code === 'string' && event.code.trim().length > 0) {
    return normalizeCodeToken(event.code);
  }
  if (typeof event.key === 'string' && event.key.length > 0) {
    return normalizeCodeToken(event.key);
  }
  return null;
}

/**
 * Convert a DOM MouseEvent/PointerEvent button index into a canonical binding code.
 */
export function pointerButtonToCode(button) {
  if (button === 0) return 'MouseLeft';
  if (button === 1) return 'MouseMiddle';
  if (button === 2) return 'MouseRight';
  if (Number.isInteger(button) && button >= 3) return `Mouse${button}`;
  return null;
}

function scopesConflict(scopeA = 'global', scopeB = 'global', statesA = null, statesB = null) {
  const hasStatesA = Array.isArray(statesA) && statesA.length > 0;
  const hasStatesB = Array.isArray(statesB) && statesB.length > 0;

  if (hasStatesA && hasStatesB) {
    for (const s of statesA) {
      if (statesB.includes(s)) return true;
    }
    return false;
  }

  if (scopeA === 'global' || scopeB === 'global') return true;
  return scopeA === scopeB;
}

function specMatchesState(spec, state) {
  if (!state) return true;
  if (!Array.isArray(spec?.states) || spec.states.length === 0) return true;
  return spec.states.includes(state);
}

export class KeyBindingMap {
  /**
   * @param {object} [options]
   * @param {string} [options.preset='legacy_wp02']
   * @param {Array<object>} [options.actionSpecs]
   * @param {Record<string, string[]>} [options.overrides]
   */
  constructor(options = {}) {
    this._preset =
      typeof options.preset === 'string' && Object.values(KEY_BINDING_PRESETS).includes(options.preset)
        ? options.preset
        : KEY_BINDING_PRESETS.LEGACY_WP02;

    const initialSpecs = Array.isArray(options.actionSpecs)
      ? options.actionSpecs
      : getPresetSpecs(this._preset);

    /** @type {Map<string, object>} actionId -> immutable metadata spec */
    this._specs = new Map();
    /** @type {Map<string, string[]>} actionId -> default normalized bindings */
    this._defaultBindings = new Map();
    /** @type {Map<string, string[]>} actionId -> active normalized bindings */
    this._bindings = new Map();
    /** @type {Map<string, string[]>} normalizedBinding -> actionIds[] */
    this._reverseIndex = new Map();

    for (const rawSpec of initialSpecs) {
      this.registerAction(rawSpec, { allowConflict: false, skipRebuild: true });
    }
    this._rebuildReverseIndex();

    if (options.overrides && typeof options.overrides === 'object') {
      this.deserialize({ schemaVersion: KEY_BINDING_SCHEMA_VERSION, bindings: options.overrides });
    }
  }

  getPreset() {
    return this._preset;
  }

  /**
   * Switch to a named canonical keybinding preset (`legacy_wp02`, `v20_five_state`,
   * or `v20_classic_space_end_turn`) cleanly with zero leftover stale bindings.
   */
  applyPreset(presetName) {
    const resolvedPreset = Object.values(KEY_BINDING_PRESETS).includes(presetName)
      ? presetName
      : KEY_BINDING_PRESETS.V20_FIVE_STATE;
    this._preset = resolvedPreset;
    this._specs.clear();
    this._defaultBindings.clear();
    this._bindings.clear();
    for (const rawSpec of getPresetSpecs(resolvedPreset)) {
      this.registerAction(rawSpec, { allowConflict: false, skipRebuild: true });
    }
    this._rebuildReverseIndex();
    return this._preset;
  }

  /**
   * Register a semantic action definition and its default bindings.
   */
  registerAction(spec, options = {}) {
    if (!spec || typeof spec !== 'object' || typeof spec.id !== 'string' || !spec.id.trim()) {
      throw new TypeError('KeyBindingMap.registerAction requires a spec with non-empty string id');
    }

    const id = spec.id.trim();
    const rawBindings = Array.isArray(spec.bindings) ? spec.bindings : [];
    const normalized = [];
    for (const b of rawBindings) {
      const nb = normalizeBinding(b);
      if (nb && !normalized.includes(nb)) {
        normalized.push(nb);
      }
    }

    const displayMeta = ACTION_DISPLAY_METADATA[id] || null;
    const normalizedStates =
      Array.isArray(spec.states) && spec.states.length > 0
        ? Object.freeze(spec.states.map((s) => String(s).trim()).filter(Boolean))
        : null;

    const frozenSpec = Object.freeze({
      id,
      category: typeof spec.category === 'string' ? spec.category : 'general',
      scope: typeof spec.scope === 'string' ? spec.scope : 'global',
      states: normalizedStates,
      i18nKey:
        typeof spec.i18nKey === 'string' && spec.i18nKey.trim()
          ? spec.i18nKey.trim()
          : displayMeta?.i18nKey || `input.action.${id}`,
      label:
        typeof spec.label === 'string' && spec.label.trim()
          ? spec.label.trim()
          : displayMeta?.label || '未命名操作',
      continuous: Boolean(spec.continuous),
      toggle: Boolean(spec.toggle),
      ignoreRepeat: spec.ignoreRepeat !== undefined ? Boolean(spec.ignoreRepeat) : !spec.continuous,
      allowModifierFallback: Boolean(spec.allowModifierFallback),
      preventDefault: Boolean(spec.preventDefault),
    });

    if (!options.allowConflict && !options.skipRebuild) {
      const conflicts = this.detectConflicts(id, normalized, {
        scope: frozenSpec.scope,
        states: frozenSpec.states,
      });
      if (conflicts.length > 0) {
        return { ok: false, actionId: id, conflicts };
      }
    }

    this._specs.set(id, frozenSpec);
    this._defaultBindings.set(id, normalized.slice());
    this._bindings.set(id, normalized.slice());

    if (!options.skipRebuild) {
      this._rebuildReverseIndex();
    }

    return { ok: true, actionId: id, bindings: normalized.slice(), conflicts: [] };
  }

  _rebuildReverseIndex() {
    this._reverseIndex.clear();
    for (const [actionId, bindings] of this._bindings.entries()) {
      for (const b of bindings) {
        let list = this._reverseIndex.get(b);
        if (!list) {
          list = [];
          this._reverseIndex.set(b, list);
        }
        if (!list.includes(actionId)) {
          list.push(actionId);
        }
      }
    }
  }

  /**
   * Detect conflicts if `actionId` were assigned `candidateBindings`.
   *
   * @param {string} actionId
   * @param {string[] | string} candidateBindings
   * @param {{ scope?: string, states?: readonly string[] | null }} [options]
   * @returns {Array<{ binding: string, conflictingActionId: string, scope: string }>}
   */
  detectConflicts(actionId, candidateBindings, options = {}) {
    const list = Array.isArray(candidateBindings) ? candidateBindings : [candidateBindings];
    const targetSpec = this._specs.get(actionId);
    const targetScope = options.scope || targetSpec?.scope || 'global';
    const targetStates = options.states !== undefined ? options.states : targetSpec?.states || null;
    const conflicts = [];

    for (const raw of list) {
      const nb = normalizeBinding(raw);
      if (!nb) continue;
      for (const [otherActionId, otherBindings] of this._bindings.entries()) {
        if (otherActionId === actionId) continue;
        if (!otherBindings.includes(nb)) continue;
        const otherSpec = this._specs.get(otherActionId);
        const otherScope = otherSpec?.scope || 'global';
        const otherStates = otherSpec?.states || null;
        if (scopesConflict(targetScope, otherScope, targetStates, otherStates)) {
          conflicts.push({
            binding: nb,
            conflictingActionId: otherActionId,
            scope: otherScope,
          });
        }
      }
    }

    return conflicts;
  }

  /**
   * Rebind an existing action to new bindings with strict conflict detection.
   *
   * @param {string} actionId
   * @param {string | string[]} newBindings
   * @param {object} [options]
   * @param {boolean} [options.allowConflict=false]
   * @param {boolean} [options.unbindConflicts=false]
   * @param {boolean} [options.swap=false]
   * @returns {{ ok: boolean, actionId: string, bindings: string[], conflicts: Array<object>, unboundFrom?: Array<object>, swappedWith?: Array<object>, error?: string }}
   */
  rebind(actionId, newBindings, options = {}) {
    if (!this._specs.has(actionId)) {
      return {
        ok: false,
        actionId,
        bindings: [],
        conflicts: [],
        error: `Unknown action "${actionId}"`,
      };
    }

    const rawList = Array.isArray(newBindings) ? newBindings : [newBindings];
    const normalized = [];
    for (const raw of rawList) {
      if (raw === null || raw === undefined || raw === '') continue;
      const nb = normalizeBinding(raw);
      if (!nb) {
        return {
          ok: false,
          actionId,
          bindings: this.getBindingsForAction(actionId),
          conflicts: [],
          error: `Invalid binding descriptor: ${JSON.stringify(raw)}`,
        };
      }
      if (!normalized.includes(nb)) {
        normalized.push(nb);
      }
    }

    const conflicts = this.detectConflicts(actionId, normalized);
    if (conflicts.length > 0 && !options.allowConflict && !options.unbindConflicts && !options.swap) {
      return {
        ok: false,
        actionId,
        bindings: this.getBindingsForAction(actionId),
        conflicts,
        error: `Binding conflict detected for "${actionId}": ${conflicts
          .map((c) => `${c.binding} already bound to ${c.conflictingActionId}`)
          .join(', ')}`,
      };
    }

    const prevBindings = this.getBindingsForAction(actionId);
    const unboundFrom = [];
    const swappedWith = [];

    if (conflicts.length > 0 && (options.unbindConflicts || options.swap)) {
      for (const c of conflicts) {
        const otherCurrent = this._bindings.get(c.conflictingActionId) || [];
        const filtered = otherCurrent.filter((b) => b !== c.binding);
        if (options.swap) {
          const replacement = prevBindings.find(
            (pb) => !normalized.includes(pb) && !filtered.includes(pb)
          );
          if (replacement) {
            filtered.push(replacement);
            swappedWith.push({
              actionId: c.conflictingActionId,
              removed: c.binding,
              assigned: replacement,
            });
          } else {
            unboundFrom.push({ actionId: c.conflictingActionId, removed: c.binding });
          }
        } else {
          unboundFrom.push({ actionId: c.conflictingActionId, removed: c.binding });
        }
        this._bindings.set(c.conflictingActionId, filtered);
      }
    }

    this._bindings.set(actionId, normalized);
    this._rebuildReverseIndex();

    return {
      ok: true,
      actionId,
      bindings: normalized.slice(),
      conflicts,
      unboundFrom,
      swappedWith,
    };
  }

  /**
   * Add a single binding to an action without removing its existing bindings.
   */
  addBinding(actionId, binding, options = {}) {
    if (!this._specs.has(actionId)) {
      return { ok: false, actionId, bindings: [], conflicts: [], error: `Unknown action "${actionId}"` };
    }
    const nb = normalizeBinding(binding);
    if (!nb) {
      return {
        ok: false,
        actionId,
        bindings: this.getBindingsForAction(actionId),
        conflicts: [],
        error: `Invalid binding descriptor: ${JSON.stringify(binding)}`,
      };
    }
    const current = this.getBindingsForAction(actionId);
    if (current.includes(nb)) {
      return { ok: true, actionId, bindings: current, conflicts: [] };
    }
    return this.rebind(actionId, [...current, nb], options);
  }

  /**
   * Remove a single binding from an action.
   */
  removeBinding(actionId, binding) {
    if (!this._specs.has(actionId)) return false;
    const nb = normalizeBinding(binding);
    if (!nb) return false;
    const current = this._bindings.get(actionId) || [];
    const next = current.filter((b) => b !== nb);
    if (next.length === current.length) return false;
    this._bindings.set(actionId, next);
    this._rebuildReverseIndex();
    return true;
  }

  /**
   * Reset one action back to its default bindings (clearing conflicts if requested).
   */
  resetAction(actionId, options = { unbindConflicts: true }) {
    const defaults = this._defaultBindings.get(actionId);
    if (!defaults) return { ok: false, actionId, bindings: [], conflicts: [] };
    return this.rebind(actionId, defaults.slice(), options);
  }

  /**
   * Reset all actions to their canonical default bindings.
   */
  resetAll() {
    for (const [actionId, defaults] of this._defaultBindings.entries()) {
      this._bindings.set(actionId, defaults.slice());
    }
    this._rebuildReverseIndex();
  }

  /**
   * Validate the entire binding map for zero conflicts across overlapping scopes/states.
   */
  validateAllConflicts() {
    const seen = new Set();
    const conflicts = [];
    for (const [actionId, bindings] of this._bindings.entries()) {
      const actionConflicts = this.detectConflicts(actionId, bindings);
      for (const c of actionConflicts) {
        const pairKey = [actionId, c.conflictingActionId].sort().join('|') + ':' + c.binding;
        if (!seen.has(pairKey)) {
          seen.add(pairKey);
          conflicts.push({
            binding: c.binding,
            actionA: actionId,
            actionB: c.conflictingActionId,
          });
        }
      }
    }
    return {
      ok: conflicts.length === 0,
      conflicts,
    };
  }

  getActionSpec(actionId) {
    return this._specs.get(actionId) || null;
  }

  getBindingsForAction(actionId) {
    const list = this._bindings.get(actionId);
    return list ? list.slice() : [];
  }

  getActionForBinding(binding, options = {}) {
    const nb = normalizeBinding(binding);
    if (!nb) return null;
    const list = this._reverseIndex.get(nb);
    if (!list || list.length === 0) return null;
    const state = options?.state || null;
    if (state) {
      for (const actionId of list) {
        const spec = this._specs.get(actionId);
        if (specMatchesState(spec, state)) {
          return actionId;
        }
      }
      return null;
    }
    return list[0];
  }

  getAllActions() {
    return Array.from(this._specs.keys());
  }

  /**
   * Retrieve clean player-facing i18n display metadata for an action in a given PC state/subMode.
   * Zero raw internal action IDs or DOM codes are returned in `label` or `keyLabel`.
   */
  getActionDisplayInfo(actionId, options = {}) {
    const state = options?.state || null;
    const subMode = typeof options?.subMode === 'string' ? options.subMode.trim().toLowerCase() : null;
    const locale = options?.locale || 'zh-CN';
    const spec = this._specs.get(actionId) || null;
    const meta = ACTION_DISPLAY_METADATA[actionId] || null;

    let i18nKey = spec?.i18nKey || meta?.i18nKey || 'input.action.unknown';
    let label = spec?.label || meta?.label || '未定义操作';

    if (state && meta?.stateOverrides?.[state]) {
      i18nKey = meta.stateOverrides[state].i18nKey;
      label = meta.stateOverrides[state].label;
    }
    if (subMode && meta?.subModeOverrides?.[subMode]) {
      i18nKey = meta.subModeOverrides[subMode].i18nKey;
      label = meta.subModeOverrides[subMode].label;
    }

    let rawBindings = this.getBindingsForAction(actionId);
    if (rawBindings.length === 0 && actionId === INPUT_ACTIONS.CONTEXT_ACTION) {
      rawBindings = ['MouseRight'];
    }

    const keys = [];
    for (const b of rawBindings) {
      const formatted = formatBindingForDisplay(b, locale);
      if (formatted && !keys.includes(formatted)) {
        keys.push(formatted);
      }
    }

    return {
      actionId,
      i18nKey,
      label,
      category: spec?.category || 'general',
      keys,
      keyLabel: keys.join(' / '),
      state,
      subMode,
    };
  }

  /**
   * Generate dynamic, i18n-ready keybinding hints for the active PC state and subMode.
   * Always derived live from the active binding table (respects custom rebinds).
   */
  getHintsForState(state = 'EXPLORATION', options = {}) {
    const subMode = typeof options?.subMode === 'string' ? options.subMode.trim().toLowerCase() : null;
    const locale = options?.locale || 'zh-CN';
    const includeMouse = options?.includeMouse !== false;
    const categories = Array.isArray(options?.categories) ? new Set(options.categories) : null;

    const hints = [];
    const seen = new Set();

    for (const [actionId, spec] of this._specs.entries()) {
      if (!specMatchesState(spec, state)) continue;
      if (categories && !categories.has(spec.category)) continue;
      const bindings = this.getBindingsForAction(actionId);
      if (bindings.length === 0) continue;
      const isMouseOnly = bindings.every((b) => b.startsWith('Mouse') || b === 'WheelY');
      if (!includeMouse && isMouseOnly) continue;

      const info = this.getActionDisplayInfo(actionId, { state, subMode, locale });
      hints.push(info);
      seen.add(actionId);
    }

    // Include synthetic RMB short-click CONTEXT_ACTION hint cleanly when mouse hints are requested
    if (includeMouse && !seen.has(INPUT_ACTIONS.CONTEXT_ACTION)) {
      const ctxInfo = this.getActionDisplayInfo(INPUT_ACTIONS.CONTEXT_ACTION, {
        state,
        subMode,
        locale,
      });
      const isEn = typeof locale === 'string' && locale.toLowerCase().startsWith('en');
      ctxInfo.keys = [isEn ? 'RMB Click' : '右键短按'];
      ctxInfo.keyLabel = ctxInfo.keys[0];
      hints.push(ctxInfo);
    }

    return hints;
  }

  /**
   * Resolve a DOM KeyboardEvent to its bound semantic action.
   * Exact modifier chords take precedence; bare code fallback applies cleanly for
   * continuous actions with Shift/Alt (e.g. Shift+W sprints while moving forward)
   * while blocking accidental Ctrl/Meta browser shortcuts from leaking.
   *
   * When `options.state` is provided (one of the 5 PC input states), actions whose
   * `states` filter excludes `options.state` are skipped cleanly.
   */
  resolveKeyboardEvent(event, options = {}) {
    const code = normalizeKeyboardEventCode(event);
    if (!code) return null;

    const state = options?.state || null;
    const hasCtrl = Boolean(event.ctrlKey);
    const hasMeta = Boolean(event.metaKey);
    const hasAlt = Boolean(event.altKey);
    const hasShift = Boolean(event.shiftKey);

    // 1. Exact chord lookup (e.g. Shift+Tab, Ctrl+KeyZ, Shift+KeyW)
    const exactBinding = normalizeBinding({
      code,
      ctrlKey: hasCtrl,
      altKey: hasAlt,
      shiftKey: hasShift,
      metaKey: hasMeta,
    });

    if (exactBinding) {
      const exactMatches = this._reverseIndex.get(exactBinding);
      if (exactMatches && exactMatches.length > 0) {
        for (const actionId of exactMatches) {
          const spec = this._specs.get(actionId);
          if (!spec) continue;
          if (!specMatchesState(spec, state)) continue;
          return {
            actionId,
            code,
            binding: exactBinding,
            spec,
          };
        }
      }
    }

    // 2. If Ctrl or Meta is pressed with no explicit chord match, do not fall back to bare key
    if (hasCtrl || hasMeta) {
      return null;
    }

    // 3. Bare code fallback (allows Shift+WASD sprinting, Alt+WASD highlighting, etc.)
    const bareMatches = this._reverseIndex.get(code);
    if (!bareMatches || bareMatches.length === 0) {
      return null;
    }

    for (const actionId of bareMatches) {
      const spec = this._specs.get(actionId);
      if (!spec) continue;
      if (!specMatchesState(spec, state)) continue;
      if (!hasAlt && !hasShift) {
        return { actionId, code, binding: code, spec };
      }
      if (spec.allowModifierFallback) {
        return { actionId, code, binding: code, spec };
      }
    }

    return null;
  }

  /**
   * Resolve a DOM pointer button event to its bound semantic action.
   */
  resolvePointerButton(button, event = {}, options = {}) {
    const code = pointerButtonToCode(button);
    if (!code) return null;
    const state = options?.state || null;

    const exactBinding = normalizeBinding({
      code,
      ctrlKey: Boolean(event.ctrlKey),
      altKey: Boolean(event.altKey),
      shiftKey: Boolean(event.shiftKey),
      metaKey: Boolean(event.metaKey),
    });

    if (exactBinding) {
      const exactMatches = this._reverseIndex.get(exactBinding);
      if (exactMatches && exactMatches.length > 0) {
        for (const actionId of exactMatches) {
          const spec = this._specs.get(actionId);
          if (!spec || !specMatchesState(spec, state)) continue;
          return { actionId, code, binding: exactBinding, spec };
        }
      }
    }

    const bareMatches = this._reverseIndex.get(code);
    if (bareMatches && bareMatches.length > 0) {
      for (const actionId of bareMatches) {
        const spec = this._specs.get(actionId);
        if (!spec || !specMatchesState(spec, state)) continue;
        return { actionId, code, binding: code, spec };
      }
    }

    return null;
  }

  /**
   * Resolve wheel event to camera zoom action.
   */
  resolveWheel(options = {}) {
    const state = options?.state || null;
    const matches = this._reverseIndex.get('WheelY');
    if (!matches || matches.length === 0) return null;
    for (const actionId of matches) {
      const spec = this._specs.get(actionId);
      if (!spec || !specMatchesState(spec, state)) continue;
      return { actionId, code: 'WheelY', binding: 'WheelY', spec };
    }
    return null;
  }

  /**
   * Serialize current bindings into a JSON-safe snapshot.
   */
  serialize() {
    const bindings = {};
    for (const [actionId, list] of this._bindings.entries()) {
      bindings[actionId] = list.slice();
    }
    return {
      schemaVersion: KEY_BINDING_SCHEMA_VERSION,
      preset: this._preset,
      bindings,
    };
  }

  /**
   * Hydrate bindings from a serialized snapshot with conflict checking.
   */
  deserialize(payload, options = {}) {
    if (!payload || typeof payload !== 'object' || typeof payload.bindings !== 'object') {
      return { ok: false, appliedCount: 0, conflicts: [], errors: ['Invalid binding payload'] };
    }

    const errors = [];
    const conflicts = [];
    let appliedCount = 0;

    if (
      options.applyPayloadPreset &&
      typeof payload.preset === 'string' &&
      Object.values(KEY_BINDING_PRESETS).includes(payload.preset)
    ) {
      this.applyPreset(payload.preset);
    }

    const entries = Object.entries(payload.bindings);
    if (options.resetBeforeApply) {
      this.resetAll();
    }

    for (const [actionId, bindingList] of entries) {
      if (!this._specs.has(actionId)) {
        if (options.strict) {
          errors.push(`Unknown action "${actionId}"`);
        }
        continue;
      }
      const res = this.rebind(actionId, bindingList, {
        unbindConflicts: options.unbindConflicts === true,
        allowConflict: options.allowConflict === true,
      });
      if (res.ok) {
        appliedCount += 1;
      } else {
        if (res.conflicts?.length) conflicts.push(...res.conflicts);
        if (res.error) errors.push(res.error);
      }
    }

    return {
      ok: errors.length === 0 && conflicts.length === 0,
      appliedCount,
      conflicts,
      errors,
    };
  }
}

export function createKeyBindingMap(options = {}) {
  return new KeyBindingMap(options);
}

/**
 * Create a KeyBindingMap pre-loaded with Astra's frozen V20 5-state PC keyboard/mouse layout.
 */
export function createFiveStateKeyBindingMap(options = {}) {
  return new KeyBindingMap({
    ...options,
    preset: options.preset || KEY_BINDING_PRESETS.V20_FIVE_STATE,
  });
}
