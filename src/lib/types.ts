export type MealId = "sang" | "trua" | "toi" | "phu";
export type Region = "Bắc" | "Trung" | "Nam";
export type FoodKind = "mon-viet" | "thuc-pham";

export interface Nutrients {
  kcal: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Food {
  id: string;
  name: string;
  kind: FoodKind;
  category: string;
  region?: Region;
  description: string;
  ingredients?: string[];
  /** Khẩu phần thông dụng, ví dụ "1 tô" nặng 500 g. */
  serving: { label: string; grams: number };
  /** Giá trị dinh dưỡng trên 100 g phần ăn được. */
  per100: Nutrients;
}

export interface DiaryEntry {
  id: string;
  foodId: string;
  /** Ngày địa phương dạng YYYY-MM-DD. */
  date: string;
  meal: MealId;
  grams: number;
}

export type Sex = "nam" | "nu";
export type Activity = "it" | "nhe" | "vua" | "nhieu";
export type Goal = "giam" | "giu" | "tang";

export interface Profile {
  sex: Sex;
  age: number;
  height: number;
  weight: number;
  activity: Activity;
  goal: Goal;
  waterGoal: number;
  /** Khi có giá trị, dùng thay cho mục tiêu tính tự động. */
  customKcal: number | null;
}

export interface UserData {
  profile: Profile;
  entries: DiaryEntry[];
  /** Lượng nước (ml) theo ngày. */
  water: Record<string, number>;
  favorites: string[];
}

export interface Account {
  id: string;
  name: string;
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}
