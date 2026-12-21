/** Rounded down to one decimal, so 100% always means every word was known. */
export function percent(known: number, total: number) {
  return `${Math.floor((known / total) * 1000) / 10}%`;
}

const dateTime = new Intl.DateTimeFormat("ko-KR", {
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "numeric",
  minute: "2-digit",
});

export function formatDateTime(timestamp: number) {
  return dateTime.format(timestamp);
}
