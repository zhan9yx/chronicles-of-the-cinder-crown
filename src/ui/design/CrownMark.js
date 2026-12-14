// Gate, crown and a falling coal. A single silhouette shared between the stage and folios.
export function crownMark() {
  return `<svg class="cc-crown" viewBox="0 0 100 84" fill="none" aria-hidden="true">
    <g stroke="currentColor" stroke-width="1.2">
      <path d="M23 60a31 31 0 1 1 54 0M20 62a35 35 0 1 1 60 0" opacity=".55"/>
      <path d="M0 43h18l10 15h44l10-15h18M10 48h8m64 0h8M31 63h38M36 68h8m12 0h8"/>
    </g>
    <path fill="currentColor" fill-rule="evenodd" d="M50 9 65 39 79 25 70 54H30l-9-29 14 14Zm0 17L39 49h22Z"/>
    <path fill="var(--cc-flame)" d="M50 34l5 11h-10Zm0 27 4 8-4 13-4-13Z"/>
  </svg>`;
}
