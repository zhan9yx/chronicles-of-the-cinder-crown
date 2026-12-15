// Upper bounds for a fresh assignment, never a target. The coordinator may split further.
export function seatLimit(row) {
  if (row.error || row.complexWork || row.defects.some(d=>d.severity==='P0_BLOCKER')) return 1;
  if (row.tier==='flora') return 2;
  if (row.tier==='small_prop') {
    const moving=/(?:^|_)(?:mch|mech|trp|rack|stall|cabinet|chest|drawer|hatch|clock|sluice|stand|trap)(?:_|$)/;
    return moving.test(row.id) || row.lod0?.vertices>60000 ? 1 : 4;
  }
  return 1;
}
