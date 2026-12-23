import type { Metadata } from "next";
import { FoodImage } from "@/components/shared/food-image";
import { Logo } from "@/components/shared/logo";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import credits from "@/lib/image-credits.json";
import { getFood } from "@/lib/foods";

export const metadata: Metadata = { title: "Nguồn ảnh" };

export default function Credits() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-5 sm:px-6">
      <div className="flex items-center justify-between"><Logo /><ThemeToggle /></div>
      <main className="py-10">
        <h1 className="text-3xl font-bold tracking-tight">Nguồn ảnh</h1>
        <p className="mt-3 max-w-[65ch] text-muted-foreground">
          Ảnh món ăn lấy từ Wikimedia Commons theo giấy phép ghi bên dưới. Ảnh đã được thu nhỏ và cắt khung khi hiển thị.
        </p>
        <ul className="mt-8 divide-y border-y">
          {credits.map((c) => (
            <li key={c.id} className="flex items-center gap-4 py-3">
              <FoodImage id={c.id} className="size-14 rounded-lg" />
              <div className="min-w-0 text-sm">
                <p className="font-semibold">{getFood(c.id)?.name}</p>
                <p className="break-words text-muted-foreground">
                  <a href={c.page} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-foreground">{c.title}</a>
                  {", "}{c.author || "không rõ tác giả"},{" "}
                  {c.licenseUrl ? <a href={c.licenseUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4 hover:text-foreground">{c.license}</a> : c.license}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}
