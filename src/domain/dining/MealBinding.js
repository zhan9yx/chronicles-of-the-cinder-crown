const fields = new Set(['version','foodItemId','recipeId','returnItemId','portions']);

export function isMealId(value) {
  return typeof value === 'string' && value.length > 0 && value.trim() === value;
}

export function plainMealData(value,keys) {
  return value != null && Object.getPrototypeOf(value) === Object.prototype &&
    Reflect.ownKeys(value).every(k => keys.has(k) && Object.hasOwn(Object.getOwnPropertyDescriptor(value,k),'value'));
}

export function readMealBinding(spec,catalog = {}) {
  if (!plainMealData(spec,fields) || spec.version !== 1) throw TypeError('Invalid servingSpec');
  const {recipeId,foodItemId,portions,returnItemId} = spec;
  if (!Number.isSafeInteger(portions) || portions < 1) throw RangeError('Invalid portion count');
  if (!isMealId(recipeId) || !isMealId(foodItemId) || catalog.hasRecipe?.(recipeId) !== true ||
      catalog.hasItem?.(foodItemId) !== true) throw TypeError('Unregistered meal source');
  const binding = {version:1,recipeId,foodItemId,portions};
  if (Object.hasOwn(spec,'returnItemId')) {
    if (!isMealId(returnItemId) || returnItemId === foodItemId || catalog.hasItem(returnItemId) !== true)
      throw TypeError('Invalid return vessel');
    binding.returnItemId = returnItemId;
  }
  return Object.freeze(binding);
}
