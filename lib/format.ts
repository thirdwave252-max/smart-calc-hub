export function won(n: number): string {
  return `${Math.round(n).toLocaleString("ko-KR")}원`;
}

export function num(n: number): string {
  return Math.round(n).toLocaleString("ko-KR");
}
