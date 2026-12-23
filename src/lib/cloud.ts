import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import type { Changes, Synced } from "./changes";
import type { DiaryEntry, Profile } from "./types";

// Next.js chép hai giá trị này vào code lúc build, nên phải có sẵn khi chạy "npm run build".
const URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

if (KEY.startsWith("sb_secret_")) throw new Error("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY đang là khóa bí mật. Hãy dùng khóa sb_publishable_...");

/** false khi chưa cấu hình Supabase, lúc đó dữ liệu chỉ lưu trong trình duyệt. */
export const cloudEnabled = Boolean(URL && KEY);

export interface CloudUser {
  id: string;
  name: string;
  email: string;
}

let client: SupabaseClient | undefined;
/** Chỉ gọi trong trình duyệt. */
export const db = () => (client ??= createClient(URL, KEY));

export const toCloudUser = (u: User): CloudUser => ({
  id: u.id,
  email: u.email ?? "",
  name: String(u.user_metadata?.name || u.email?.split("@")[0] || "Bạn"),
});

const MESSAGES: Record<string, string> = {
  invalid_credentials: "Email hoặc mật khẩu chưa đúng.",
  email_not_confirmed: "Email chưa được xác nhận. Hãy mở thư xác nhận rồi đăng nhập lại.",
  user_already_exists: "Email này đã được đăng ký.",
  email_exists: "Email này đã được đăng ký.",
  weak_password: "Mật khẩu quá yếu, hãy thêm chữ hoa, số hoặc ký tự đặc biệt.",
  email_address_invalid: "Địa chỉ email này không dùng được.",
  email_address_not_authorized: "Máy chủ chưa gửi được thư xác nhận tới email này.",
  over_email_send_rate_limit: "Đã gửi quá nhiều thư xác nhận. Hãy thử lại sau một giờ.",
  over_request_rate_limit: "Bạn thử quá nhiều lần. Hãy đợi vài phút.",
  signup_disabled: "Máy chủ đang tắt đăng ký mới.",
};

export function authMessage(error: { code?: string; status?: number }) {
  if (error.code && MESSAGES[error.code]) return MESSAGES[error.code];
  return error.status ? "Máy chủ gặp lỗi, hãy thử lại sau." : "Không kết nối được máy chủ. Hãy kiểm tra mạng.";
}

const PAGE = 1000;

async function fetchEntries(userId: string) {
  const all: DiaryEntry[] = [];
  // Supabase trả tối đa 1000 dòng mỗi lần.
  for (let from = 0; ; from += PAGE) {
    const { data } = await db().from("diary_entries").select("id, food_id, date, meal, grams")
      .eq("user_id", userId).order("created_at").order("id").range(from, from + PAGE - 1).throwOnError();
    all.push(...data.map((r) => ({ id: r.id, foodId: r.food_id, date: r.date, meal: r.meal, grams: Number(r.grams) }) as DiaryEntry));
    if (data.length < PAGE) return all;
  }
}

export async function pull(userId: string): Promise<Synced> {
  const [profile, entries, water, favorites] = await Promise.all([
    db().from("profiles").select().eq("user_id", userId).maybeSingle().throwOnError(),
    fetchEntries(userId),
    db().from("water_logs").select("date, ml").eq("user_id", userId).order("date", { ascending: false }).limit(PAGE).throwOnError(),
    db().from("favorites").select("food_id").eq("user_id", userId).throwOnError(),
  ]);
  const p = profile.data;
  return {
    profile: p && ({
      sex: p.sex, age: Number(p.age), height: Number(p.height), weight: Number(p.weight), activity: p.activity, goal: p.goal,
      waterGoal: Number(p.water_goal), customKcal: p.custom_kcal === null ? null : Number(p.custom_kcal),
    } as Profile),
    entries,
    water: Object.fromEntries(water.data.map((r) => [r.date, Number(r.ml)])),
    favorites: favorites.data.map((r) => r.food_id),
  };
}

const chunks = <T,>(list: T[], size: number) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

/** Gửi thay đổi lên. Mọi lệnh đều chạy lại được, nên lỗi giữa chừng chỉ cần gửi lại. */
export async function push(userId: string, c: Changes) {
  const p = c.profile;
  if (p) {
    await db().from("profiles").upsert({
      user_id: userId, sex: p.sex, age: p.age, height: p.height, weight: p.weight, activity: p.activity, goal: p.goal,
      water_goal: p.waterGoal, custom_kcal: p.customKcal,
    }).throwOnError();
  }
  for (const part of chunks(c.entries, 500)) {
    await db().from("diary_entries")
      .upsert(part.map((e) => ({ user_id: userId, id: e.id, food_id: e.foodId, date: e.date, meal: e.meal, grams: e.grams })))
      .throwOnError();
  }
  // Danh sách id nằm trong địa chỉ URL nên chia nhỏ.
  for (const ids of chunks(c.removedEntries, 100)) await db().from("diary_entries").delete().eq("user_id", userId).in("id", ids).throwOnError();
  const water = Object.entries(c.water).map(([date, ml]) => ({ user_id: userId, date, ml }));
  if (water.length) await db().from("water_logs").upsert(water).throwOnError();
  for (const days of chunks(c.removedWater, 100)) await db().from("water_logs").delete().eq("user_id", userId).in("date", days).throwOnError();
  if (c.favorites.length) await db().from("favorites").upsert(c.favorites.map((f) => ({ user_id: userId, food_id: f }))).throwOnError();
  if (c.removedFavorites.length) await db().from("favorites").delete().eq("user_id", userId).in("food_id", c.removedFavorites).throwOnError();
}
