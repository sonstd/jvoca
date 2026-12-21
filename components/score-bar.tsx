/** Known and unknown words as shares of the whole test. */
export function ScoreBar({
  known,
  unknown,
  total,
}: {
  known: number;
  unknown: number;
  total: number;
}) {
  return (
    <div className="flex h-2 overflow-hidden rounded-full bg-line" aria-hidden>
      <div className="bg-ai" style={{ width: `${(known / total) * 100}%` }} />
      <div className="bg-shu" style={{ width: `${(unknown / total) * 100}%` }} />
    </div>
  );
}

export function ScoreCounts({
  known,
  unknown,
}: {
  known: number;
  unknown: number;
}) {
  return (
    <span className="tabular-nums">
      <span className="text-ai">알고 있음 {known}</span>{" "}
      <span className="ml-3 text-shu">몰랐음 {unknown}</span>
    </span>
  );
}
