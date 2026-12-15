// Copy the returned data into pack descriptors. Dimensions are in the mount frame.
export function hostSpec(...ports) {
  return {version:1,ports};
}

export function itemSpec(tags,...mounts) {
  return {version:1,item:{tags,mounts}};
}

export function displayPort(id,socket,at,clearanceM,accepts,kind='display') {
  return {id,kind,socket,at,clearanceM,accepts};
}

export function drawerPort(id,socket,node,at,slots,accepts) {
  return {id,kind:'storage',socket,node,at,slots,accepts};
}
