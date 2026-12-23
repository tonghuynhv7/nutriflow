import { describe, expect, it } from "vitest";
import { apply, diff, isEmpty, type Synced } from "./changes";
import { authMessage } from "./cloud";
import type { DiaryEntry, Profile, UserData } from "./types";

const profile: Profile = { sex: "nam", age: 21, height: 170, weight: 63, activity: "nhe", goal: "giu", waterGoal: 2000, customKcal: null };
const entry = (id: string, grams = 100): DiaryEntry => ({ id, foodId: "pho-bo", date: "2026-12-23", meal: "sang", grams });
const data = (over: Partial<UserData> = {}): UserData => ({ profile, entries: [entry("a"), entry("b")], water: { "2026-12-22": 500, "2026-12-23": 250 }, favorites: ["pho-bo"], ...over });

describe("so sánh thay đổi", () => {
  it("không có gì để gửi khi hai bản giống nhau", () => {
    expect(isEmpty(diff(data(), data()))).toBe(true);
  });
  it("tài khoản mới gửi hồ sơ đầu tiên", () => {
    expect(diff({ ...data(), profile: null }, data()).profile).toEqual(profile);
  });
  it("tìm đúng phần thêm, sửa, xóa", () => {
    const c = diff(data(), data({ entries: [entry("b", 300), entry("c")], water: { "2026-12-23": 500 }, favorites: ["com-tam"] }));
    expect(c).toEqual({
      profile: null, entries: [entry("b", 300), entry("c")], removedEntries: ["a"],
      water: { "2026-12-23": 500 }, removedWater: ["2026-12-22"], favorites: ["com-tam"], removedFavorites: ["pho-bo"],
    });
  });
});

describe("ghép thay đổi lên bản máy chủ", () => {
  it("cho lại đúng bản trên máy khi máy chủ không đổi", () => {
    const next = data({ entries: [entry("b", 300), entry("c")], water: { "2026-12-23": 500 }, favorites: ["com-tam"] });
    expect(apply(data(), diff(data(), next), profile)).toEqual(next);
  });
  it("giữ món thêm từ thiết bị khác cùng món chưa gửi trên máy này", () => {
    const remote: Synced = data({ entries: [entry("a"), entry("b"), entry("tu-dien-thoai")] });
    const local = data({ entries: [entry("a"), entry("b"), entry("tren-laptop")] });
    const merged = apply(remote, diff(data(), local), profile);
    expect(merged.entries.map((e) => e.id)).toEqual(["a", "b", "tu-dien-thoai", "tren-laptop"]);
  });
  it("món đã xóa ở thiết bị khác không quay lại", () => {
    const remote: Synced = data({ entries: [entry("b")] });
    expect(apply(remote, diff(data(), data()), profile).entries.map((e) => e.id)).toEqual(["b"]);
  });
  it("dùng hồ sơ mặc định khi máy chủ chưa có", () => {
    expect(apply({ ...data(), profile: null }, diff(data(), data()), profile).profile).toEqual(profile);
  });
});

describe("thông báo lỗi đăng nhập", () => {
  it("dịch mã lỗi quen thuộc", () => expect(authMessage({ code: "invalid_credentials", status: 400 })).toMatch("chưa đúng"));
  it("phân biệt lỗi mạng và lỗi máy chủ", () => {
    expect(authMessage({})).toMatch("mạng");
    expect(authMessage({ code: "la", status: 500 })).toMatch("Máy chủ");
  });
});
