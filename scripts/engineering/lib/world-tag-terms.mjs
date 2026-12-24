import dictionary from '../../../data/asset_standards/world_tag_dictionary.v1.json' with { type: 'json' };

export { dictionary };

export function showcaseGroupFor({ category, world }) {
  const role = world?.role;
  if (!Object.hasOwn(dictionary.categories, category) ||
      !dictionary.categories[category].roles.includes(role)) return null;
  return `${category}/${role}`;
}
