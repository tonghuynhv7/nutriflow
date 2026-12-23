import { matches } from "./format";
import type { Food, FoodKind, MealId, Region } from "./types";

type Macro = [kcal: number, protein: number, carbs: number, fat: number];

/** Món Việt: số liệu nhập theo cả khẩu phần, quy về 100 g. */
function dish(
  id: string,
  name: string,
  category: string,
  region: Region,
  label: string,
  grams: number,
  m: Macro,
  description: string,
  ingredients: string[],
): Food {
  const k = 100 / grams;
  return {
    id,
    name,
    kind: "mon-viet",
    category,
    region,
    description,
    ingredients,
    serving: { label, grams },
    per100: { kcal: m[0] * k, protein: m[1] * k, carbs: m[2] * k, fat: m[3] * k },
  };
}

function basic(
  id: string,
  name: string,
  category: string,
  label: string,
  grams: number,
  m: Macro,
  description: string,
): Food {
  return {
    id,
    name,
    kind: "thuc-pham",
    category,
    description,
    serving: { label, grams },
    per100: { kcal: m[0], protein: m[1], carbs: m[2], fat: m[3] },
  };
}

/**
 * Số liệu món Việt là ước tính cho khẩu phần phổ biến; thực phẩm cơ bản là
 * giá trị làm tròn thường gặp trên 100 g. Chỉ dùng để tham khảo.
 */
export const FOODS: Food[] = [
  dish("pho-bo", "Phở bò", "Món nước", "Bắc", "1 tô", 500, [445, 26, 58, 12], "Bánh phở mềm trong nước dùng xương bò ninh với quế, hồi và gừng nướng.", ["Bánh phở", "Thịt bò", "Nước dùng xương", "Hành lá", "Quế, hồi"]),
  dish("bun-bo-hue", "Bún bò Huế", "Món nước", "Trung", "1 tô", 550, [530, 30, 62, 18], "Tô bún sợi to với nước dùng đậm mùi sả và mắm ruốc, cay nhẹ.", ["Bún sợi to", "Bắp bò", "Giò heo", "Sả", "Mắm ruốc"]),
  dish("bun-cha", "Bún chả", "Món khô", "Bắc", "1 suất", 450, [555, 28, 66, 20], "Chả viên và thịt ba chỉ nướng than, ăn cùng bún và nước mắm chua ngọt.", ["Bún", "Thịt heo nướng", "Nước mắm pha", "Đu đủ xanh", "Rau sống"]),
  dish("com-tam", "Cơm tấm sườn", "Cơm", "Nam", "1 đĩa", 400, [635, 32, 82, 20], "Cơm nấu từ gạo tấm, sườn cốt lết nướng mật ong và mỡ hành.", ["Gạo tấm", "Sườn heo", "Mỡ hành", "Đồ chua", "Nước mắm"]),
  dish("banh-mi", "Bánh mì thịt", "Bánh", "Nam", "1 ổ", 200, [425, 18, 52, 16], "Ổ bánh giòn kẹp thịt nguội, pa-tê, đồ chua, dưa leo và ngò.", ["Bánh mì", "Thịt nguội", "Pa-tê", "Đồ chua", "Ngò rí"]),
  dish("goi-cuon", "Gỏi cuốn", "Món cuốn", "Nam", "2 cuốn", 160, [180, 10, 28, 3], "Tôm, thịt luộc, bún và rau thơm cuốn trong bánh tráng mềm.", ["Bánh tráng", "Tôm", "Thịt heo luộc", "Bún", "Rau thơm"]),
  dish("cha-gio", "Chả giò", "Món cuốn", "Nam", "3 cuốn", 120, [280, 10, 22, 17], "Nhân thịt, miến và mộc nhĩ cuốn bánh tráng rồi chiên vàng giòn.", ["Bánh tráng", "Thịt heo xay", "Miến", "Mộc nhĩ", "Cà rốt"]),
  dish("banh-xeo", "Bánh xèo", "Bánh", "Nam", "1 cái", 250, [445, 15, 42, 24], "Vỏ bột gạo nghệ đổ mỏng, giòn rìa, nhân tôm thịt và giá đỗ.", ["Bột gạo", "Nước cốt dừa", "Tôm", "Thịt ba chỉ", "Giá đỗ"]),
  dish("banh-cuon", "Bánh cuốn", "Bánh", "Bắc", "1 đĩa", 300, [380, 14, 58, 10], "Bánh tráng hơi mỏng, nhân thịt mộc nhĩ, rắc hành phi.", ["Bột gạo", "Thịt heo xay", "Mộc nhĩ", "Hành phi", "Chả lụa"]),
  dish("bun-rieu", "Bún riêu cua", "Món nước", "Bắc", "1 tô", 500, [430, 22, 56, 13], "Riêu cua đồng nổi trên nước dùng cà chua thanh chua.", ["Bún", "Cua đồng", "Cà chua", "Đậu hũ", "Hành lá"]),
  dish("hu-tieu", "Hủ tiếu", "Món nước", "Nam", "1 tô", 500, [435, 24, 60, 11], "Sợi hủ tiếu dai, nước dùng ngọt xương, ăn cùng tôm và thịt.", ["Hủ tiếu", "Thịt heo", "Tôm", "Giá, hẹ", "Tỏi phi"]),
  dish("mi-quang", "Mì Quảng", "Món nước", "Trung", "1 tô", 400, [510, 27, 62, 17], "Sợi mì bản to, ít nước dùng, rắc đậu phộng và bánh tráng nướng.", ["Mì Quảng", "Tôm", "Thịt heo", "Đậu phộng", "Bánh tráng"]),
  dish("cao-lau", "Cao lầu", "Món khô", "Trung", "1 tô", 350, [460, 24, 60, 14], "Đặc sản Hội An với sợi mì dai, thịt xíu và tóp mỡ giòn.", ["Sợi cao lầu", "Thịt xíu", "Rau sống", "Tóp mỡ", "Giá đỗ"]),
  dish("com-ga", "Cơm gà", "Cơm", "Trung", "1 đĩa", 400, [590, 33, 78, 16], "Cơm nấu nước luộc gà, thịt gà xé trộn hành tây và rau răm.", ["Gạo", "Thịt gà", "Hành tây", "Rau răm", "Nghệ"]),
  dish("canh-chua", "Canh chua cá", "Món canh", "Nam", "1 tô", 350, [175, 18, 14, 5], "Canh cá nấu me với cà chua, thơm, bạc hà và đậu bắp.", ["Cá", "Me", "Cà chua", "Thơm", "Đậu bắp"]),
  dish("ca-kho-to", "Cá kho tộ", "Món mặn", "Nam", "1 phần", 150, [250, 26, 9, 12], "Cá kho nước màu trong tộ đất, vị mặn ngọt và thơm tiêu.", ["Cá", "Nước mắm", "Đường thắng", "Tiêu", "Hành lá"]),
  dish("thit-kho", "Thịt kho trứng", "Món mặn", "Nam", "1 phần", 200, [400, 24, 8, 30], "Thịt ba chỉ và trứng kho mềm với nước dừa.", ["Thịt ba chỉ", "Trứng", "Nước dừa", "Nước mắm", "Hành tím"]),
  dish("rau-muong", "Rau muống xào tỏi", "Rau", "Bắc", "1 đĩa", 150, [115, 4, 7, 8], "Rau muống xào lửa lớn với tỏi, giữ màu xanh và độ giòn.", ["Rau muống", "Tỏi", "Dầu ăn", "Nước mắm"]),
  dish("xoi", "Xôi gấc", "Xôi, cháo", "Bắc", "1 phần", 200, [405, 8, 78, 7], "Xôi nếp dẻo nhuộm màu đỏ tự nhiên từ thịt quả gấc.", ["Gạo nếp", "Gấc", "Nước cốt dừa", "Đường"]),
  dish("chao-ga", "Cháo gà", "Xôi, cháo", "Bắc", "1 tô", 400, [280, 18, 36, 7], "Cháo gạo ninh nhừ với gà xé, hành lá và tiêu.", ["Gạo", "Thịt gà", "Hành lá", "Gừng", "Tiêu"]),
  dish("bo-kho", "Bò kho", "Món mặn", "Nam", "1 tô", 350, [360, 30, 20, 18], "Bò hầm mềm với cà rốt, sả và ngũ vị hương.", ["Nạm bò", "Cà rốt", "Sả", "Ngũ vị hương", "Cà chua"]),
  dish("che-ba-mau", "Chè ba màu", "Tráng miệng", "Nam", "1 ly", 250, [330, 6, 56, 9], "Đậu đỏ, đậu xanh và thạch lá dứa phủ nước cốt dừa.", ["Đậu đỏ", "Đậu xanh", "Thạch lá dứa", "Nước cốt dừa", "Đá bào"]),
  dish("banh-chung", "Bánh chưng", "Bánh", "Bắc", "1 miếng", 150, [320, 9, 48, 10], "Bánh nếp gói lá dong, nhân đậu xanh và thịt mỡ của ngày Tết.", ["Gạo nếp", "Đậu xanh", "Thịt ba chỉ", "Lá dong", "Tiêu"]),
  dish("ca-phe-sua-da", "Cà phê sữa đá", "Đồ uống", "Nam", "1 ly", 200, [135, 3, 22, 4], "Cà phê phin đậm pha sữa đặc và đá viên.", ["Cà phê robusta", "Sữa đặc", "Đá"]),

  basic("com-trang", "Cơm trắng", "Tinh bột", "1 chén", 150, [130, 2.7, 28.2, 0.3], "Cơm gạo trắng đã nấu chín."),
  basic("khoai-lang", "Khoai lang luộc", "Tinh bột", "1 củ vừa", 150, [76, 1.4, 17.7, 0.1], "Khoai lang luộc bỏ vỏ."),
  basic("yen-mach", "Cháo yến mạch", "Tinh bột", "1 chén", 240, [71, 2.5, 12, 1.5], "Yến mạch nấu với nước, không đường."),
  basic("uc-ga", "Ức gà nướng", "Đạm", "1 miếng", 120, [165, 31, 0, 3.6], "Ức gà bỏ da, nướng chín."),
  basic("trung-luoc", "Trứng gà luộc", "Đạm", "1 quả", 50, [155, 12.6, 1.1, 10.6], "Trứng gà luộc chín."),
  basic("ca-hoi", "Cá hồi áp chảo", "Đạm", "1 miếng", 120, [206, 22, 0, 12.4], "Phi lê cá hồi nấu chín."),
  basic("dau-hu", "Đậu hũ", "Đạm", "1 miếng", 100, [76, 8.1, 1.9, 4.8], "Đậu hũ trắng chưa chiên."),
  basic("bong-cai", "Bông cải xanh", "Rau củ", "1 chén", 100, [35, 2.4, 7.2, 0.4], "Bông cải xanh hấp hoặc luộc."),
  basic("chuoi", "Chuối", "Trái cây", "1 quả", 110, [89, 1.1, 22.8, 0.3], "Chuối chín bỏ vỏ."),
  basic("tao", "Táo", "Trái cây", "1 quả", 180, [52, 0.3, 13.8, 0.2], "Táo tươi cả vỏ."),
  basic("cam", "Cam", "Trái cây", "1 quả", 150, [47, 0.9, 11.8, 0.1], "Cam tươi bỏ vỏ."),
  basic("thanh-long", "Thanh long", "Trái cây", "Nửa quả", 200, [57, 0.4, 15.2, 0.1], "Thanh long bỏ vỏ."),
  basic("bo", "Bơ", "Trái cây", "Nửa quả", 100, [160, 2, 8.5, 14.7], "Bơ chín bỏ vỏ và hạt."),
  basic("sua-chua", "Sữa chua không đường", "Sữa, hạt", "1 hũ", 100, [61, 3.5, 4.7, 3.3], "Sữa chua nguyên kem không đường."),
  basic("sua-tuoi", "Sữa tươi", "Sữa, hạt", "1 ly", 240, [61, 3.2, 4.8, 3.3], "Sữa tươi nguyên kem không đường."),
  basic("hanh-nhan", "Hạnh nhân", "Sữa, hạt", "1 nắm", 30, [579, 21.2, 21.6, 49.9], "Hạnh nhân nguyên hạt không muối."),
];

const byId = new Map(FOODS.map((f) => [f.id, f]));
export const getFood = (id: string) => byId.get(id);
export const foodImage = (id: string) => `/foods/${id}.jpg`;
export const DISHES = FOODS.filter((f) => f.kind === "mon-viet");

export function categoriesOf(kind?: FoodKind): string[] {
  return [...new Set(FOODS.filter((f) => !kind || f.kind === kind).map((f) => f.category))];
}

export function searchFoods(query: string, list: Food[] = FOODS): Food[] {
  if (!query.trim()) return list;
  return list.filter((f) => matches(`${f.name} ${f.category} ${f.ingredients?.join(" ") ?? ""}`, query));
}

export const MEALS: { id: MealId; label: string; share: number; suggestions: string[] }[] = [
  { id: "sang", label: "Bữa sáng", share: 0.25, suggestions: ["pho-bo", "banh-mi", "yen-mach", "xoi"] },
  { id: "trua", label: "Bữa trưa", share: 0.35, suggestions: ["com-tam", "bun-cha", "com-ga", "goi-cuon"] },
  { id: "toi", label: "Bữa tối", share: 0.3, suggestions: ["ca-kho-to", "canh-chua", "com-trang", "rau-muong"] },
  { id: "phu", label: "Bữa phụ", share: 0.1, suggestions: ["chuoi", "sua-chua", "hanh-nhan", "ca-phe-sua-da"] },
];

export const mealLabel = (id: MealId) => MEALS.find((m) => m.id === id)!.label;

/** Đoán bữa ăn theo giờ hiện tại để form thêm món chọn sẵn. */
export function mealNow(hour = new Date().getHours()): MealId {
  if (hour >= 4 && hour < 10) return "sang";
  if (hour >= 10 && hour < 14) return "trua";
  if (hour >= 17 && hour < 21) return "toi";
  return "phu";
}
