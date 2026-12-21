export function Loading({ label = "불러오는 중…" }: { label?: string }) {
  return (
    <p role="status" className="py-24 text-center text-muted">
      {label}
    </p>
  );
}

export function LoadError({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div role="alert" className="py-24 text-center">
      <p>{message}</p>
      <button className="btn mt-4" onClick={onRetry}>
        다시 불러오기
      </button>
    </div>
  );
}
