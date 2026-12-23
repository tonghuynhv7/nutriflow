import type { DiaryEntry, Profile, UserData } from "./types";

/** Bản dữ liệu đã có trên máy chủ. Tài khoản mới chưa có hồ sơ. */
export type Synced = Omit<UserData, "profile"> & { profile: Profile | null };

export interface Changes {
  profile: Profile | null;
  entries: DiaryEntry[];
  removedEntries: string[];
  water: Record<string, number>;
  removedWater: string[];
  favorites: string[];
  removedFavorites: string[];
}

const same = <T extends object>(a: T, b: T) => (Object.keys(b) as (keyof T)[]).every((k) => a[k] === b[k]);

/** Những gì đã đổi trên máy so với bản trên máy chủ. */
export function diff(base: Synced, next: UserData): Changes {
  const before = new Map(base.entries.map((e) => [e.id, e]));
  const after = new Set(next.entries.map((e) => e.id));
  return {
    profile: base.profile && same(base.profile, next.profile) ? null : next.profile,
    entries: next.entries.filter((e) => {
      const old = before.get(e.id);
      return !old || !same(old, e);
    }),
    removedEntries: base.entries.filter((e) => !after.has(e.id)).map((e) => e.id),
    water: Object.fromEntries(Object.entries(next.water).filter(([d, ml]) => base.water[d] !== ml)),
    removedWater: Object.keys(base.water).filter((d) => !(d in next.water)),
    favorites: next.favorites.filter((f) => !base.favorites.includes(f)),
    removedFavorites: base.favorites.filter((f) => !next.favorites.includes(f)),
  };
}

export const isEmpty = (c: Changes) =>
  !c.profile && !c.entries.length && !c.removedEntries.length && !Object.keys(c.water).length &&
  !c.removedWater.length && !c.favorites.length && !c.removedFavorites.length;

/** Đặt các thay đổi chưa gửi lên trên bản mới nhất của máy chủ. */
export function apply(base: Synced, c: Changes, fallback: Profile): UserData {
  const changed = new Map(c.entries.map((e) => [e.id, e]));
  const known = new Set(base.entries.map((e) => e.id));
  const removed = new Set(c.removedEntries);
  return {
    profile: c.profile ?? base.profile ?? fallback,
    entries: [
      ...base.entries.filter((e) => !removed.has(e.id)).map((e) => changed.get(e.id) ?? e),
      ...c.entries.filter((e) => !known.has(e.id)),
    ],
    water: { ...Object.fromEntries(Object.entries(base.water).filter(([d]) => !c.removedWater.includes(d))), ...c.water },
    favorites: [...new Set([...base.favorites.filter((f) => !c.removedFavorites.includes(f)), ...c.favorites])],
  };
}
