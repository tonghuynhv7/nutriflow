import Link from "next/link";
import { ChevronDown, Droplets, Search } from "lucide-react";
import { DemoButton, HeaderCta } from "@/components/landing/start-button";
import { PortionDemo } from "@/components/landing/portion-demo";
import { Reveal } from "@/components/landing/reveal";
import { FoodImage } from "@/components/shared/food-image";
import { Logo } from "@/components/shared/logo";
import { MacroBars } from "@/components/shared/macro-bars";
import { ProgressRing } from "@/components/shared/progress-ring";
import { ThemeToggle } from "@/components/shared/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { fmt } from "@/lib/format";
import pkg from "../../package.json";
import { cloudEnabled } from "@/lib/cloud";
import { DISHES, getFood } from "@/lib/foods";
import { nutrientsFor } from "@/lib/nutrition";
import { cn } from "@/lib/utils";

const kcal = (id: string) => {
  const f = getFood(id)!;
  return fmt(nutrientsFor(f, f.serving.grams).kcal);
};
const GALLERY = ["bun-cha", "banh-xeo", "mi-quang", "ca-kho-to", "banh-cuon", "com-tam", "bun-bo-hue", "cha-gio"].map((id) => getFood(id)!);
const WEEK = [["T2", 82], ["T3", 96], ["T4", 74], ["T5", 100], ["T6", 88], ["T7", 112], ["CN", 91]] as const;
const FAQ = [
  ["Số liệu calo lấy từ đâu?", "Món Việt được ước tính theo khẩu phần phổ biến, thực phẩm cơ bản dùng giá trị làm tròn trên 100 g. Mỗi quán nấu một khác, nên hãy xem đây là con số tham khảo."],
  ["Dữ liệu của tôi được lưu ở đâu?", cloudEnabled ? "Nhật ký lưu theo tài khoản trên Supabase, nên bạn mở được từ mọi thiết bị. Riêng dữ liệu mẫu chỉ nằm trong trình duyệt đang dùng." : "Bản demo lưu ngay trong trình duyệt bạn đang dùng. Đổi máy hoặc xóa dữ liệu trình duyệt thì nhật ký sẽ mất, bạn có thể tải bản sao ở trang Hồ sơ."],
  ["Mục tiêu mỗi ngày được tính thế nào?", "NutriFlow dùng công thức Mifflin-St Jeor với tuổi, chiều cao, cân nặng và mức vận động. Bạn cũng có thể tự đặt con số của mình."],
  ["Có thay được tư vấn dinh dưỡng không?", "Không. Nếu bạn có bệnh nền, đang mang thai hoặc đang điều trị, hãy hỏi bác sĩ hoặc chuyên gia dinh dưỡng."],
];

export default function Landing() {
  return (
    <>
      <a href="#noi-dung" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-card focus:p-3">Đến nội dung chính</a>
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
          <Logo />
          <nav aria-label="Trên trang" className="hidden gap-6 text-sm font-medium text-muted-foreground md:flex">
            {[["#tinh-nang", "Tính năng"], ["#thu-khau-phan", "Tính calo"], ["#mon-viet", "Món Việt"], ["#hoi-dap", "Hỏi đáp"]].map(([href, label]) => (
              <a key={href} href={href} className="transition-colors hover:text-foreground">{label}</a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5"><ThemeToggle /><HeaderCta /></div>
        </div>
      </header>

      <main id="noi-dung">
        <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:px-8 lg:pt-16 lg:pb-24">
          <div>
            <h1 className="text-[2.5rem] leading-[1.12] font-bold tracking-tight sm:text-5xl lg:text-[3.5rem]">Hiểu bữa ăn Việt của bạn, từng ngày một</h1>
            <p className="mt-5 max-w-[52ch] text-lg text-muted-foreground">
              Ghi tô phở buổi sáng, đĩa cơm tấm buổi trưa và xem ngay năng lượng, đạm, tinh bột, chất béo trong ngày.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/dang-ky" className={buttonVariants({ size: "lg" })}>Tạo tài khoản</Link>
              <DemoButton />
            </div>
          </div>
          <div className="relative pb-20 sm:pb-16">
            <FoodImage id="pho-bo" alt="Một tô phở bò" sizes="(min-width:1024px) 50vw, 100vw" priority className="aspect-[5/4] w-full rounded-3xl" />
            <div className="absolute inset-x-4 bottom-0 flex items-center gap-4 rounded-2xl border bg-card p-4 shadow-xl sm:right-auto sm:left-6 sm:w-96 sm:p-5">
              <div className="w-20 shrink-0"><ProgressRing value={445} max={2190} size={80} stroke={9} label="Phở bò chiếm 20% mục tiêu ngày"><span className="text-sm font-bold">20%</span></ProgressRing></div>
              <div className="min-w-0">
                <p className="font-semibold">Phở bò, 1 tô</p>
                <p className="text-sm text-muted-foreground">Bữa sáng, {kcal("pho-bo")} kcal</p>
                <p className="mt-1 text-sm">Còn 1.745 kcal cho cả ngày</p>
              </div>
            </div>
          </div>
        </section>

        <section id="tinh-nang" className="scroll-mt-16 border-y bg-card py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">Mọi thứ về bữa ăn, gọn trong một màn hình</h2>
            <Reveal className="mt-10 grid gap-4 lg:grid-cols-12">
              <article className="rounded-3xl border bg-background p-6 sm:p-8 lg:col-span-7">
                <h3 className="text-xl font-semibold">Biết ngay hôm nay còn bao nhiêu</h3>
                <p className="mt-2 max-w-[48ch] text-muted-foreground">Vòng năng lượng và ba thanh chất cập nhật ngay khi bạn thêm một món.</p>
                <div className="mt-8 grid items-center gap-8 sm:grid-cols-[11rem_1fr]">
                  <div className="mx-auto w-44">
                    <ProgressRing value={1420} max={2190} size={176} stroke={16} label="Ví dụ: đã ghi 1.420 trên 2.190 kcal">
                      <span className="text-3xl font-bold tracking-tight">1.420</span>
                      <span className="text-sm text-muted-foreground">trên 2.190 kcal</span>
                    </ProgressRing>
                  </div>
                  <MacroBars value={{ kcal: 1420, protein: 78, carbs: 176, fat: 44 }} target={{ kcal: 2190, protein: 110, carbs: 274, fat: 73 }} />
                </div>
              </article>
              <article className="flex flex-col rounded-3xl bg-brand-soft p-6 text-brand-ink sm:p-8 lg:col-span-5">
                <h3 className="text-xl font-semibold">Gõ không dấu vẫn ra món</h3>
                <p className="mt-2">Tìm theo tên hoặc nguyên liệu, rồi chỉnh theo khẩu phần hay số gram.</p>
                <div className="mt-8 rounded-2xl bg-card p-3 text-foreground shadow-card" aria-hidden>
                  <p className="flex h-11 items-center gap-3 rounded-lg border px-3.5"><Search className="size-4.5 text-muted-foreground" />thit heo</p>
                  {["bun-cha", "goi-cuon", "cha-gio"].map((id, i) => (
                    <div key={id} className={cn("mt-1 flex items-center gap-3 rounded-xl p-2", i === 0 && "bg-muted")}>
                      <FoodImage id={id} className="size-11 rounded-lg" />
                      <span className="flex-1 text-sm font-medium">{getFood(id)!.name}</span>
                      <span className="text-sm text-muted-foreground">{kcal(id)} kcal</span>
                    </div>
                  ))}
                </div>
              </article>
              <article className="rounded-3xl border bg-background p-6 sm:p-8 lg:col-span-4">
                <Droplets className="size-7 text-water" aria-hidden />
                <h3 className="mt-4 text-xl font-semibold">Đếm từng ly nước</h3>
                <p className="mt-2 text-muted-foreground">Mỗi lần chạm là một ly 250 ml.</p>
                <div className="mt-6 grid grid-cols-8 gap-1.5" aria-hidden>
                  {Array.from({ length: 8 }, (_, i) => <span key={i} className={cn("h-12 rounded-t-[3px] rounded-b-md", i < 5 ? "bg-water" : "bg-water-soft")} />)}
                </div>
              </article>
              <article className="rounded-3xl border bg-background p-6 sm:p-8 lg:col-span-8">
                <h3 className="text-xl font-semibold">Nhìn lại cả tuần, cả tháng</h3>
                <p className="mt-2 max-w-[52ch] text-muted-foreground">So từng ngày với mục tiêu, xem món ăn nhiều nhất và xuất số liệu ra CSV.</p>
                <div className="relative mt-6 flex h-36 items-end gap-3 sm:gap-5" aria-hidden>
                  <span className="absolute inset-x-0 bottom-[calc(1.5rem+80px)] border-t border-dashed border-muted-foreground" />
                  {WEEK.map(([d, v]) => (
                    <span key={d} className="flex flex-1 flex-col items-center gap-2 text-xs leading-4 text-muted-foreground">
                      <span className="w-full max-w-10 rounded-t-[4px] bg-brand" style={{ height: v * 0.8 }} />
                      {d}
                    </span>
                  ))}
                </div>
              </article>
            </Reveal>
          </div>
        </section>

        <section id="thu-khau-phan" className="mx-auto grid max-w-7xl scroll-mt-16 items-center gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:px-8 lg:py-24">
          <div>
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ăn nửa tô thì tính nửa tô</h2>
            <p className="mt-4 max-w-[50ch] text-lg text-muted-foreground">Chọn một món rồi đổi khẩu phần. Đây là máy tính thật, dùng cùng công thức với ứng dụng.</p>
          </div>
          <PortionDemo />
        </section>

        <section id="mon-viet" className="scroll-mt-16 border-y bg-card py-16 lg:py-24">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">{DISHES.length} món Việt từ ba miền</h2>
            <p className="mt-4 max-w-[55ch] text-lg text-muted-foreground">Từ bánh cuốn Hà Nội, mì Quảng miền Trung đến cơm tấm Sài Gòn, món nào cũng có khẩu phần và ba nhóm chất chính.</p>
            <Reveal className="mt-10 grid grid-cols-2 gap-x-3 gap-y-6 sm:gap-x-4 lg:grid-cols-4">
              {GALLERY.map((f) => (
                <figure key={f.id}>
                  <FoodImage id={f.id} alt={f.name} sizes="(min-width:1024px) 300px, 50vw" className="aspect-4/3 w-full rounded-2xl" />
                  <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-3">
                    <span className="font-semibold">{f.name}</span>
                    <span className="text-sm text-muted-foreground">{kcal(f.id)} kcal</span>
                  </figcaption>
                </figure>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="hoi-dap" className="mx-auto grid max-w-7xl scroll-mt-16 gap-8 px-4 py-16 sm:px-6 lg:grid-cols-[1fr_1.6fr] lg:px-8 lg:py-24">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Câu hỏi thường gặp</h2>
          <div className="divide-y border-y">
            {FAQ.map(([q, a]) => (
              <details key={q} className="group">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-5 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                  {q}<ChevronDown className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
                </summary>
                <p className="max-w-[65ch] pb-5 text-muted-foreground">{a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8 lg:pb-24">
          <div className="flex flex-col items-start gap-6 rounded-3xl bg-[#14532d] p-8 text-white sm:p-12 lg:flex-row lg:items-center lg:justify-between">
            <h2 className="max-w-xl text-3xl font-bold tracking-tight">Bữa tiếp theo là lúc tốt để bắt đầu</h2>
            <Link href="/dang-ky" className={cn(buttonVariants({ size: "lg" }), "bg-white text-[#14532d] hover:bg-[#e8f7ee]")}>Tạo tài khoản</Link>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground sm:px-6 lg:px-8">
          <Logo />
          <p>Số liệu chỉ để tham khảo, không thay thế tư vấn y tế.</p>
          <p>Phiên bản {pkg.version}</p>
          <Link href="/nguon-anh" className="font-medium underline underline-offset-4 hover:text-foreground">Nguồn ảnh</Link>
          <a href="https://github.com/tonghuynhv7/nutriflow" className="font-medium underline underline-offset-4 hover:text-foreground">Mã nguồn</a>
          <a href="/api/health" className="font-medium underline underline-offset-4 hover:text-foreground">Tình trạng hệ thống</a>
        </div>
      </footer>
    </>
  );
}
