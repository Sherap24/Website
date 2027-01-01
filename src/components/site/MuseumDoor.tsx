/** The museum's front door. Its leaves open when the link around it is hovered. */
export function MuseumDoor() {
  return (
    <svg viewBox="0 0 60 80" className="door" aria-hidden="true" focusable="false">
      <path className="door-light" d="M6 78V32a24 24 0 0 1 48 0V78Z" />
      <path className="door-leaf" d="M6 78V32A24 24 0 0 1 29 8.02V78Z" />
      <path className="door-leaf" d="M54 78V32A24 24 0 0 0 31 8.02V78Z" />
      <path d="M0 78.5H60" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}
