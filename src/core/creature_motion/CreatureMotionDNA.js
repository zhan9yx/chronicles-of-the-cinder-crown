/** Frequencies in cycles/s, translations in metres, angles and segment lags in radians. */
const defaults = {
  strideHz:1, sway:0.045, lateral:0.012, counter:0.04, wingAsymmetry:0.05, glideRatio:0.25,
  tailLag:0.65, crestLag:0.3, breathHz:0.35, breath:0.006, curiosity:0.14, idle:'guard', windup:0.4,
  strike:0.19, recovery:0.48, wingLag:0.54,
};

export const locomotors = Object.freeze({
  biped:{strideHz:1.2,counter:0.09},
  quadruped:{strideHz:1.42,idle:'graze',counter:0.07},
  avian_winged:{strideHz:2.4,wingAsymmetry:0.09,glideRatio:0.43,idle:'preen'},
  serpentine:{strideHz:0.8,sway:0.24,tailLag:0.57,idle:'coil'},
  crustacean_arachnid:{strideHz:1.65,lateral:0.035,idle:'forage'},
  aquatic:{strideHz:0.96,sway:0.18,tailLag:0.85,idle:'prowl'},
  floating_ethereal:{strideHz:0.38,lateral:0.05,breath:0.04,idle:'perch'},
  colossal_boss:{strideHz:0.54,lateral:0.065,breath:0.032,windup:1.15},
});
for (const preset of Object.values(locomotors)) Object.freeze(preset);

const aliases = Object.freeze({winged_drake:'avian_winged',avian:'avian_winged',serpentine_aquatic:'aquatic',
  arachnid:'crustacean_arachnid',slime_elemental:'floating_ethereal'});
const idles = ['graze','preen','prowl','perch','coil','guard','forage'];

export function motionDNA(profile,rigType) {
  const mapped = Object.hasOwn(aliases,rigType) ? aliases[rigType] : rigType;
  const type = profile.archetype??mapped;
  if (!Object.hasOwn(locomotors,type)) throw RangeError('Unknown locomotor '+type);
  if (profile.rooted!==undefined && typeof profile.rooted!=='boolean') {
    throw TypeError('Invalid motion parameter rooted');
  }
  const dna = {...defaults,...locomotors[type],...profile,archetype:type};
  for (const k of Object.keys(defaults)) {
    if (k==='idle') continue;
    if (!Number.isFinite(dna[k]) || dna[k]<0) throw RangeError('Invalid motion parameter '+k);
  }
  if (dna.rooted) dna.lateral = 0;
  if (!idles.includes(dna.idle) || !dna.strideHz || !dna.breathHz || !dna.windup || !dna.strike || !dna.recovery ||
      dna.glideRatio>1 || dna.wingAsymmetry>1) throw RangeError('Invalid gait or idle');
  return Object.freeze(dna);
}

/** Stable individual phase without consuming a world RNG stream. */
export function phaseFor(id) {
  let value=2166136261;
  for (const char of String(id)) value=Math.imul(value^char.charCodeAt(0),16777619);
  return (value>>>0)/4294967296 * Math.PI*2;
}
