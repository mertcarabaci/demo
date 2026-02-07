export function calculateProgress(saved: number, target: number): number {
  if (target <= 0) return 0;
  const percent = (saved / target) * 100;
  return Math.min(percent, 100);
}
