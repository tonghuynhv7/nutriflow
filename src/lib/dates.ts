const pad = (n: number) => String(n).padStart(2, "0");

/** Dùng giờ địa phương, tránh lệch ngày khi toISOString đổi sang UTC. */
export function toKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function fromKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export const todayKey = () => toKey(new Date());

export function addDays(key: string, days: number): string {
  const d = fromKey(key);
  d.setDate(d.getDate() + days);
  return toKey(d);
}

export function lastDays(end: string, count: number): string[] {
  return Array.from({ length: count }, (_, i) => addDays(end, i - count + 1));
}

/** Tuần bắt đầu từ thứ Hai. */
export function weekOf(key: string): string[] {
  const offset = (fromKey(key).getDay() + 6) % 7;
  const start = addDays(key, -offset);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function monthOf(key: string): string[] {
  const d = fromKey(key);
  const count = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) =>
    toKey(new Date(d.getFullYear(), d.getMonth(), i + 1)),
  );
}

export function addMonths(key: string, months: number): string {
  const d = fromKey(key);
  return toKey(new Date(d.getFullYear(), d.getMonth() + months, 1));
}

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
export const weekday = (key: string) => WEEKDAYS[fromKey(key).getDay()];

export function shortDate(key: string): string {
  const d = fromKey(key);
  return `${pad(d.getDate())}/${pad(d.getMonth() + 1)}`;
}

export function longDate(key: string): string {
  const text = fromKey(key).toLocaleDateString("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function relativeDate(key: string): string {
  const today = todayKey();
  if (key === today) return "Hôm nay";
  if (key === addDays(today, -1)) return "Hôm qua";
  if (key === addDays(today, 1)) return "Ngày mai";
  return longDate(key);
}
