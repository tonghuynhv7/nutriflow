const int = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const dec = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

export const fmt = (n: number) => int.format(n);
export const fmt1 = (n: number) => dec.format(n);

/** Bỏ dấu để tìm "pho bo" vẫn ra "Phở bò". */
export function normalize(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim();
}

export function matches(text: string, query: string): boolean {
  const hay = normalize(text);
  return normalize(query)
    .split(/\s+/)
    .every((word) => hay.includes(word));
}
