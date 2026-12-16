/** First role is the focal point. Repetitions represent distinct seats or beds. */
export const roomGrammar = {
  tavern:['bar','hearth','table','table','storage','light'],
  smithy:['forge','anvil','storage','shelf','light'],
  tailor:['tailor','counter','shelf','storage','light'],
  shop:['counter','shelf','shelf','storage','light'],
  guild:['counter','books','table','storage','light'],
  library:['books','desk','books','storage','light'],
  alchemy:['alchemy','shelf','counter','storage','light'],
  manor:['bed','desk','table','books','light'],
  cottage:['bed','hearth','table','storage','light'],
  barracks:['bed','bed','storage','table','light'],
};

// Match the site plan's functional names before falling back to a domestic layout.
const roomLabels = [
  [/tailor|cloth|silk|couture|裁|绣/, 'tailor'],
  [/smith|forge|armor|workshop|锻/, 'smithy'],
  [/alchemy|apothec|herb|botanical|药/, 'alchemy'],
  [/tavern|(?:^|_)inn(?:_|$)|bakery|brewhouse|culinary|tea_pavilion|酒/, 'tavern'],
  [/guard|barrack|knights_keep|drill_hall|营房/, 'barracks'],
  [/scholar|archiv|book|library|gallery|书/, 'library'],
  [/auction|guild|bounty|chancery|magistrate|customs|council|hunters_hall|公会|竞拍/, 'guild'],
  [/noble|manor|贵/, 'manor'],
  [/shop|store|vault|luthier|exchange|arcade|market|铺/, 'shop'],
];

export function roomKind(label='',fallback='cottage') {
  const name=String(label).toLowerCase();
  if (Object.hasOwn(roomGrammar,name)) return name;
  return roomLabels.find(([pattern])=>pattern.test(name))?.[1] || fallback;
}
