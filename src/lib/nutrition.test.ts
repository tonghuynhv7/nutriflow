import { describe, expect, it } from "vitest";
import { addDays, lastDays, monthOf, weekOf } from "./dates";
import { averageLogged, dailyTotals, topFoods } from "./diary";
import { FOODS, getFood, searchFoods } from "./foods";
import { autoKcal, bmi, bmr, dailyTargets, nutrientsFor } from "./nutrition";
import { hashPassword, verifyPassword } from "./password";
import type { DiaryEntry, Profile } from "./types";

const profile: Profile = { sex: "nam", age: 21, height: 170, weight: 63, activity: "nhe", goal: "giu", waterGoal: 2000, customKcal: null };

describe("tính calo theo khẩu phần", () => {
  const pho = getFood("pho-bo")!;
  it("một tô phở 500 g là 445 kcal", () => expect(nutrientsFor(pho, 500).kcal).toBeCloseTo(445));
  it("nửa tô bằng một nửa năng lượng", () => expect(nutrientsFor(pho, 250).kcal).toBeCloseTo(222.5));
  it("khối lượng âm được coi là 0", () => expect(nutrientsFor(pho, -10).kcal).toBe(0));
});

describe("mục tiêu năng lượng", () => {
  it("BMR theo Mifflin-St Jeor", () => expect(bmr(profile)).toBeCloseTo(1592.5));
  it("giảm cân không xuống dưới mức sàn", () =>
    expect(autoKcal({ ...profile, sex: "nu", age: 60, height: 145, weight: 40, activity: "it", goal: "giam" })).toBe(1200));
  it("mục tiêu tự đặt được ưu tiên", () => expect(dailyTargets({ ...profile, customKcal: 1800 }).kcal).toBe(1800));
  it("BMI", () => expect(bmi(profile)).toBeCloseTo(21.8, 1));
});

describe("dữ liệu món ăn", () => {
  it("mã món không trùng", () => expect(new Set(FOODS.map((f) => f.id)).size).toBe(FOODS.length));
  it.each(FOODS)("$name: kcal khớp với macro", ({ per100: n }) => {
    const fromMacros = n.protein * 4 + n.carbs * 4 + n.fat * 9;
    expect(Math.abs(fromMacros - n.kcal) / n.kcal).toBeLessThan(0.22);
  });
  it("tìm không dấu", () => expect(searchFoods("pho bo").map((f) => f.id)).toContain("pho-bo"));
  it("tìm chữ đ", () => expect(searchFoods("dau hu").map((f) => f.id)).toContain("dau-hu"));
});

describe("nhật ký", () => {
  const e = (id: string, date: string, foodId: string): DiaryEntry => ({ id, date, foodId, meal: "sang", grams: 100 });
  const entries = [e("1", "2026-12-21", "chuoi"), e("2", "2026-12-23", "chuoi"), e("3", "2026-12-23", "tao")];
  const totals = dailyTotals(entries, weekOf("2026-12-23"));
  it("trung bình bỏ qua ngày trống", () => {
    expect(averageLogged(totals).logged).toBe(2);
    expect(averageLogged(totals).kcal).toBeCloseTo((89 + 89 + 52) / 2);
  });
  it("món ăn nhiều nhất", () => expect(topFoods(entries)[0]).toMatchObject({ foodId: "chuoi", count: 2 }));
});

describe("ngày tháng", () => {
  it("qua năm mới", () => expect(addDays("2026-12-31", 1)).toBe("2027-01-01"));
  it("tuần bắt đầu thứ Hai", () => expect(weekOf("2026-12-27")[0]).toBe("2026-12-21"));
  it("tháng 2 có 28 ngày", () => expect(monthOf("2027-02-10")).toHaveLength(28));
  it("7 ngày gần nhất", () => expect(lastDays("2027-01-02", 7)[0]).toBe("2026-12-27"));
});

it("mật khẩu được băm và kiểm tra đúng", async () => {
  const { salt, hash } = await hashPassword("matkhau-thu");
  expect(hash).not.toContain("matkhau");
  expect(await verifyPassword("matkhau-thu", salt, hash)).toBe(true);
  expect(await verifyPassword("sai", salt, hash)).toBe(false);
});
