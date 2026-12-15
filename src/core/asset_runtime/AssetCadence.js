export function distanceLevel(m) {
  return m < 35 ? 0 : m < 95 ? 1 : m <= 240 ? 2 : 3;
}

/** Seconds between samples. An absolute clock avoids slow-motion when samples are skipped. */
export function animationDue(distance, time, last) {
  return distance < 95 && (distance < 35 || time < last || time-last >= 1/12);
}

export function wantsInterior(distance, loaded, enter=8, leave=13) {
  return distance <= (loaded ? leave : enter);
}
