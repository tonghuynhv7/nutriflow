"use client";

import { useMemo, useState } from "react";
import { Heart, Search, SearchX } from "lucide-react";
import { Chips } from "@/components/shared/chips";
import { FoodImage } from "@/components/shared/food-image";
import { NutritionFacts } from "@/components/shared/nutrition-facts";
import { EmptyState, PageHeader } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fmt } from "@/lib/format";
import { DISHES, searchFoods } from "@/lib/foods";
import { nutrientsFor } from "@/lib/nutrition";
import { useStore, useUserData } from "@/lib/store";
import type { Food, Region } from "@/lib/types";
import { cn } from "@/lib/utils";
import { useAddFood } from "./add-food";

type Filter = "all" | "fav" | Region;
const FILTERS: { value: Filter; label: string }[] = [
  { value: "all", label: "Tất cả" },
  { value: "Bắc", label: "Miền Bắc" },
  { value: "Trung", label: "Miền Trung" },
  { value: "Nam", label: "Miền Nam" },
  { value: "fav", label: "Yêu thích" },
];
const SORTS = [
  { value: "goi-y", label: "Gợi ý" },
  { value: "it-calo", label: "Ít calo trước" },
  { value: "nhieu-dam", label: "Nhiều đạm trước" },
];
const serving = (f: Food) => nutrientsFor(f, f.serving.grams);

export function Library() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [sort, setSort] = useState("goi-y");
  const [detail, setDetail] = useState<Food | null>(null);
  const [open, setOpen] = useState(false);
  const { favorites } = useUserData();
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const openAdd = useAddFood();

  const list = useMemo(() => {
    const found = searchFoods(query, DISHES).filter((f) => filter === "all" || (filter === "fav" ? favorites.includes(f.id) : f.region === filter));
    if (sort === "it-calo") return found.toSorted((a, b) => serving(a).kcal - serving(b).kcal);
    if (sort === "nhieu-dam") return found.toSorted((a, b) => serving(b).protein - serving(a).protein);
    return found;
  }, [query, filter, sort, favorites]);

  const heart = (f: Food, className?: string) => {
    const on = favorites.includes(f.id);
    return (
      <Button variant="secondary" size="icon" aria-pressed={on} aria-label={`Yêu thích ${f.name}`} onClick={() => toggleFavorite(f.id)} className={cn("bg-card hover:bg-card", className)}>
        <Heart className={cn("transition-transform", on && "scale-110 fill-fat text-fat")} />
      </Button>
    );
  };

  return (
    <>
      <PageHeader title="Món ăn Việt Nam" description={`${DISHES.length} món quen thuộc của ba miền, kèm năng lượng ước tính cho một khẩu phần.`} />
      <div className="mb-6 flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="relative xl:w-80">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Tìm theo tên hoặc nguyên liệu" aria-label="Tìm món Việt" className="pl-11" />
        </div>
        <Chips label="Lọc món" options={FILTERS} value={filter} onChange={setFilter} className="xl:flex-1" />
        <Select items={SORTS} value={sort} onValueChange={(v) => setSort(v ?? "goi-y")}>
          <SelectTrigger aria-label="Sắp xếp" className="w-full sm:w-48"><SelectValue /></SelectTrigger>
          <SelectContent>{SORTS.map((s) => <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon={filter === "fav" && !query ? Heart : SearchX}
          title={filter === "fav" && !query ? "Chưa có món yêu thích" : "Không tìm thấy món phù hợp"}
          text={filter === "fav" && !query ? "Bấm hình trái tim trên món bạn hay ăn để lưu lại." : "Thử từ khóa khác hoặc chọn lại vùng miền."}
        >
          <Button variant="outline" onClick={() => { setQuery(""); setFilter("all"); }}>Xem tất cả món</Button>
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-4">
          {list.map((f) => (
            <li key={f.id} className="group relative overflow-hidden rounded-2xl border bg-card shadow-card transition-colors hover:border-brand">
              <button type="button" onClick={() => { setDetail(f); setOpen(true); }} className="block w-full cursor-pointer rounded-2xl text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/60 focus-visible:ring-inset">
                <FoodImage id={f.id} alt={f.name} sizes="(min-width:1536px) 300px, (min-width:1024px) 30vw, 50vw" className="aspect-4/3 w-full" imgClassName="transition-transform duration-300 group-hover:scale-[1.03]" />
                <span className="block p-3 sm:p-4">
                  <span className="block truncate font-semibold">{f.name}</span>
                  <span className="mt-0.5 block truncate text-sm text-muted-foreground">Miền {f.region}, {f.serving.label}</span>
                  <span className="mt-3 flex items-baseline justify-between gap-2 text-sm">
                    <span><span className="text-lg font-bold">{fmt(serving(f).kcal)}</span> kcal</span>
                    <span className="hidden text-muted-foreground sm:inline">Đạm {fmt(serving(f).protein)} g</span>
                  </span>
                </span>
              </button>
              {heart(f, "absolute top-2 right-2")}
            </li>
          ))}
        </ul>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent showCloseButton className="max-h-[92dvh] gap-0 overflow-y-auto p-0 sm:max-w-md sm:p-0 [&>[data-slot=dialog-close]]:bg-card">
          {detail && (
            <>
              <FoodImage id={detail.id} alt={detail.name} sizes="450px" className="aspect-16/10 w-full rounded-t-2xl" />
              <div className="grid gap-5 p-5 sm:p-6">
                <div>
                  <DialogTitle className="pr-0 text-xl font-bold">{detail.name}</DialogTitle>
                  <p className="mt-1 text-sm text-muted-foreground">Miền {detail.region}, {detail.serving.label} ({detail.serving.grams} g)</p>
                  <DialogDescription className="mt-3 text-base text-foreground">{detail.description}</DialogDescription>
                </div>
                <NutritionFacts value={serving(detail)} />
                <div>
                  <p className="text-sm font-semibold">Nguyên liệu chính</p>
                  <p className="mt-1 text-muted-foreground">{detail.ingredients?.join(", ")}</p>
                </div>
                <div className="flex gap-2">
                  {heart(detail, "border border-border")}
                  <Button className="flex-1" onClick={() => { setOpen(false); openAdd({ foodId: detail.id }); }}>Thêm vào nhật ký</Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
