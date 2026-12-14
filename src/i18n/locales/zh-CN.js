/**
 * @file src/i18n/locales/zh-CN.js
 * Clean, human-sounding Simplified Chinese UI & gameplay copy (V20 baseline).
 * Strictly free of AI jargon, engine variable leaks, and external trademarked names.
 */

export const ZH_CN_MESSAGES = Object.freeze({
  'app.title': '烬冠之门',
  'app.subtitle': 'Chronicles of the Cinder Crown',
  'app.versionLabel': 'v{version}',

  // Title Menu
  'title.continue': '继续旅途',
  'title.newGame': '新的开始',
  'title.loadSave': '读取存档',
  'title.settings': '设置',
  'title.quit': '退出游戏',

  // Character Creation
  'creator.step.identity': '身份与样貌',
  'creator.step.homeland': '故乡与出身',
  'creator.step.class': '职业与专长',
  'creator.step.confirm': '出发确认',
  'creator.randomStart': '随机出身与落脚点',
  'creator.homelandLabel': '出生地',
  'creator.confirmStart': '启程',

  // HUD & Prompts
  'hud.interactPrompt': '{label} [{key}]',
  'hud.endTurn': '结束回合',
  'hud.endTurnConfirm': '还有可用动作，再按一次确认结束回合。',
  'hud.tacticalPause': '计划暂停',
  'hud.tableServed': '菜上齐了。',
  'hud.saveExported': '存档已导出。',
  'hud.observeMonsterHint': '离远些观察，别惊动它。',
  'hud.weather.snow': '正在下雪',
  'hud.weather.rain': '正在下雨',
  'hud.weather.clear': '天气晴朗',
  'hud.weather.fog': '起雾了',

  // Map Domains
  'map.domain.overworld': '四国舆图',
  'map.domain.subterranean': '地下诸层',
  'map.domain.deepwell': '深井楼层',
  'map.domain.maritime': '长湾海图',
  'map.domain.floating': '高空浮岛',

  // Common Locations & Shops
  'place.smithy': '铁匠铺',
  'place.villageSmithy': '村口铁摊',
  'place.tavern': '酒馆',
  'place.fishery': '河边渔屋',
  'place.guildHall': '冒险者公会',
  'place.tailor': '裁缝铺',
  'place.mineHoist': '下井绞盘',
  'place.assayDesk': '验货台',
  'place.village': '村庄',

  // Actions & Feedback
  'action.hireCamel': '雇一头驮驼（{price} 金镑）',
  'action.inspect': '查看',
  'action.talk': '交谈',
  'action.open': '打开',
  'action.use': '使用',
  'action.cancel': '取消',
});
