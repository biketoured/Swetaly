/** The ship as a small line drawing (the tile, "the ship is here", the lesson's end). */
export function ShipMark() {
  return (
    <svg className="shipmark" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 2.5v12M12 4c4 2 6.5 5.5 7 9H12M10 6.5c-2.6 1.8-4 4-4.5 6.5H10" /><path d="M4 16h16l-2 3.5H6z" />
    </svg>
  );
}
