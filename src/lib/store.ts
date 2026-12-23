"use client";

import type { User } from "@supabase/supabase-js";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Synced } from "./changes";
import { authMessage, cloudEnabled, db, toCloudUser, type CloudUser } from "./cloud";
import { hashPassword, newId, verifyPassword } from "./password";
import { sampleData } from "./sample";
import { todayKey } from "./dates";
import { enter, forget, leave } from "./sync";
import type { Account, DiaryEntry, Profile, UserData } from "./types";

export const DEMO_ID = "demo";

export const DEFAULT_PROFILE: Profile = {
  sex: "nam",
  age: 21,
  height: 168,
  weight: 60,
  activity: "nhe",
  goal: "giu",
  waterGoal: 2000,
  customKcal: null,
};

const emptyData = (): UserData => ({ profile: DEFAULT_PROFILE, entries: [], water: {}, favorites: [] });
// Tham chiếu cố định để selector không gây render lặp.
const EMPTY_DATA = emptyData();

/** Lỗi cần hiện ra, hoặc lời nhắn khi còn một bước nữa mới xong. null là thành công. */
export type AuthResult = { error: string } | { notice: string } | null;

interface State {
  accounts: Account[];
  data: Record<string, UserData>;
  userId: string | null;
  /** Người dùng Supabase đang đăng nhập. */
  cloud: CloudUser | null;
  /** Bản gần nhất đã có trên máy chủ, theo tài khoản. */
  synced: Record<string, Synced>;
  /** Tăng khi dữ liệu được thay bằng bản từ máy chủ. */
  rev: number;
  register: (name: string, email: string, password: string) => Promise<AuthResult>;
  login: (email: string, password: string) => Promise<AuthResult>;
  loginDemo: () => void;
  /** false khi còn thay đổi chưa gửi được lên máy chủ. */
  logout: () => Promise<boolean>;
  rename: (name: string) => Promise<AuthResult>;
  removeAccount: () => Promise<AuthResult>;
  addEntry: (entry: Omit<DiaryEntry, "id">) => string;
  updateEntry: (id: string, patch: Partial<Omit<DiaryEntry, "id">>) => void;
  removeEntry: (id: string) => void;
  restoreEntry: (entry: DiaryEntry) => void;
  copyDay: (from: string, to: string) => number;
  setWater: (date: string, ml: number) => void;
  toggleFavorite: (foodId: string) => void;
  setProfile: (profile: Profile) => void;
  clearDiary: () => void;
}

const cleanEmail = (email: string) => email.trim().toLowerCase();

/** Tải dữ liệu rồi mở tài khoản vừa đăng nhập. */
async function open(user: User): Promise<AuthResult> {
  try {
    await enter(toCloudUser(user));
    return null;
  } catch {
    await db().auth.signOut({ scope: "local" });
    return { error: "Đăng nhập được nhưng chưa tải được dữ liệu. Hãy thử lại." };
  }
}

export const useStore = create<State>()(
  persist(
    (set, get) => {
      const patch = (fn: (d: UserData) => Partial<UserData>) =>
        set((s) => {
          if (!s.userId) return s;
          const cur = s.data[s.userId] ?? emptyData();
          return { data: { ...s.data, [s.userId]: { ...cur, ...fn(cur) } } };
        });

      return {
        accounts: [],
        data: {},
        userId: null,
        cloud: null,
        synced: {},
        rev: 0,

        register: async (name, email, password) => {
          const mail = cleanEmail(email);
          if (cloudEnabled) {
            const { data, error } = await db().auth.signUp({
              email: mail,
              password,
              options: { data: { name: name.trim() }, emailRedirectTo: `${location.origin}/dang-nhap` },
            });
            if (error) return { error: authMessage(error) };
            // Khi bật xác nhận email, Supabase trả về người dùng rỗng nếu email đã có tài khoản.
            if (data.user && !data.user.identities?.length) return { error: "Email này đã được đăng ký." };
            if (!data.session) return { notice: `Đã gửi thư xác nhận tới ${mail}. Mở liên kết trong thư để hoàn tất.` };
            return open(data.session.user);
          }
          if (get().accounts.some((a) => a.email === mail)) return { error: "Email này đã được đăng ký." };
          const { salt, hash } = await hashPassword(password);
          const account: Account = { id: newId(), name: name.trim(), email: mail, salt, hash, createdAt: new Date().toISOString() };
          set((s) => ({
            accounts: [...s.accounts, account],
            data: { ...s.data, [account.id]: emptyData() },
            userId: account.id,
          }));
          return null;
        },
        login: async (email, password) => {
          if (cloudEnabled) {
            const { data, error } = await db().auth.signInWithPassword({ email: cleanEmail(email), password });
            return error ? { error: authMessage(error) } : open(data.user);
          }
          const account = get().accounts.find((a) => a.email === cleanEmail(email));
          const ok = account && (await verifyPassword(password, account.salt, account.hash));
          if (!ok) return { error: "Email hoặc mật khẩu chưa đúng." };
          set({ userId: account.id });
          return null;
        },
        loginDemo: () => set((s) => ({ userId: DEMO_ID, data: { ...s.data, [DEMO_ID]: sampleData(todayKey()) } })),
        logout: async () => {
          const { cloud, userId } = get();
          if (cloud && cloud.id === userId) return leave(cloud.id);
          set({ userId: null });
          return true;
        },
        rename: async (name) => {
          const { cloud, userId } = get();
          if (cloud && cloud.id === userId) {
            const { error } = await db().auth.updateUser({ data: { name: name.trim() } });
            if (error) return { error: authMessage(error) };
            set({ cloud: { ...cloud, name: name.trim() } });
            return null;
          }
          set((s) => ({ accounts: s.accounts.map((a) => (a.id === s.userId ? { ...a, name: name.trim() } : a)) }));
          return null;
        },
        removeAccount: async () => {
          const { cloud, userId } = get();
          if (cloud && cloud.id === userId) {
            const { error } = await db().rpc("delete_my_account");
            if (error) return { error: "Chưa xóa được tài khoản. Hãy kiểm tra mạng rồi thử lại." };
            await db().auth.signOut({ scope: "local" });
            set((s) => ({ userId: null, cloud: null, ...forget(s, cloud.id) }));
            return null;
          }
          set((s) => ({
            accounts: s.accounts.filter((a) => a.id !== s.userId),
            data: Object.fromEntries(Object.entries(s.data).filter(([id]) => id !== s.userId)),
            userId: null,
          }));
          return null;
        },

        addEntry: (entry) => {
          const id = newId();
          patch((d) => ({ entries: [...d.entries, { ...entry, id }] }));
          return id;
        },
        updateEntry: (id, change) => patch((d) => ({ entries: d.entries.map((e) => (e.id === id ? { ...e, ...change } : e)) })),
        removeEntry: (id) => patch((d) => ({ entries: d.entries.filter((e) => e.id !== id) })),
        restoreEntry: (entry) => patch((d) => (d.entries.some((e) => e.id === entry.id) ? {} : { entries: [...d.entries, entry] })),
        copyDay: (from, to) => {
          const uid = get().userId;
          const source = (uid && get().data[uid]?.entries.filter((e) => e.date === from)) || [];
          patch((d) => ({ entries: [...d.entries, ...source.map((e) => ({ ...e, id: newId(), date: to }))] }));
          return source.length;
        },
        setWater: (date, ml) => patch((d) => ({ water: { ...d.water, [date]: Math.min(6000, Math.max(0, ml)) } })),
        toggleFavorite: (foodId) =>
          patch((d) => ({ favorites: d.favorites.includes(foodId) ? d.favorites.filter((f) => f !== foodId) : [...d.favorites, foodId] })),
        setProfile: (profile) => patch(() => ({ profile })),
        clearDiary: () => patch(() => ({ entries: [], water: {} })),
      };
    },
    {
      name: "nutriflow",
      version: 1,
      // Chỉ đọc localStorage sau khi trang đã gắn, tránh lệch HTML máy chủ.
      skipHydration: true,
      partialize: ({ accounts, data, userId, cloud, synced }) => ({ accounts, data, userId, cloud, synced }),
    },
  ),
);

export const useUserData = () => useStore((s) => (s.userId && s.data[s.userId]) || EMPTY_DATA);

export function useAccount() {
  const userId = useStore((s) => s.userId);
  const account = useStore((s) => (s.cloud && s.cloud.id === s.userId ? s.cloud : s.accounts.find((a) => a.id === s.userId)));
  const isDemo = userId === DEMO_ID;
  return {
    signedIn: isDemo || Boolean(account),
    isDemo,
    name: account?.name ?? "Khách dùng thử",
    email: account?.email ?? "Dữ liệu mẫu",
  };
}
