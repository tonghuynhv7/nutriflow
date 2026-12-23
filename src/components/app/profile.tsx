"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Download, Trash2 } from "lucide-react";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { Chips } from "@/components/shared/chips";
import { MACROS } from "@/components/shared/macro-bars";
import { PageHeader, Panel, PanelHeader } from "@/components/shared/panel";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { todayKey } from "@/lib/dates";
import { download } from "@/lib/download";
import { fmt, fmt1 } from "@/lib/format";
import { ACTIVITY, autoKcal, bmi, bmiLabel, bmr, dailyTargets, GOALS, tdee } from "@/lib/nutrition";
import { cloudEnabled } from "@/lib/cloud";
import { useAccount, useStore, useUserData } from "@/lib/store";
import type { Activity, Goal, Profile, Sex } from "@/lib/types";
import { cn } from "@/lib/utils";

const LIMITS = {
  age: { label: "Tuổi", unit: "tuổi", min: 18, max: 90 },
  height: { label: "Chiều cao", unit: "cm", min: 120, max: 220 },
  weight: { label: "Cân nặng", unit: "kg", min: 30, max: 250 },
  waterGoal: { label: "Mục tiêu nước mỗi ngày", unit: "ml", min: 500, max: 5000 },
  customKcal: { label: "Mục tiêu năng lượng", unit: "kcal", min: 1200, max: 5000 },
} as const;
type NumKey = keyof typeof LIMITS;

const ACTIVITIES = Object.entries(ACTIVITY).map(([value, a]) => ({ value: value as Activity, label: a.label, hint: a.hint }));
const SEXES: { value: Sex; label: string }[] = [{ value: "nam", label: "Nam" }, { value: "nu", label: "Nữ" }];
const THEMES = [{ value: "light", label: "Sáng" }, { value: "dark", label: "Tối" }, { value: "system", label: "Theo máy" }];

/** Dựng lại biểu mẫu khi hồ sơ được cập nhật từ thiết bị khác. */
export function ProfilePage() {
  const rev = useStore((s) => s.rev);
  return <ProfileForm key={rev} />;
}

function ProfileForm() {
  const { profile, entries, water, favorites } = useUserData();
  const { name, email, isDemo } = useAccount();
  const { rename, setProfile, clearDiary, removeAccount } = useStore.getState();
  const { theme = "light", setTheme } = useTheme();
  const router = useRouter();

  const [draftName, setDraftName] = useState(name);
  const [choice, setChoice] = useState({ sex: profile.sex, activity: profile.activity, goal: profile.goal });
  const [custom, setCustom] = useState(profile.customKcal !== null);
  const [num, setNum] = useState<Record<NumKey, string>>({
    age: String(profile.age),
    height: String(profile.height),
    weight: String(profile.weight),
    waterGoal: String(profile.waterGoal),
    customKcal: String(profile.customKcal ?? autoKcal(profile)),
  });
  const [confirm, setConfirm] = useState<"diary" | "account" | null>(null);

  const bad = (k: NumKey) => {
    const n = Number(num[k]);
    return !num[k] || !Number.isFinite(n) || n < LIMITS[k].min || n > LIMITS[k].max;
  };
  const keys = (Object.keys(LIMITS) as NumKey[]).filter((k) => k !== "customKcal" || custom);
  const invalid = keys.some(bad) || (!isDemo && draftName.trim().length < 2);

  const draft: Profile = {
    ...choice,
    age: Number(num.age),
    height: Number(num.height),
    weight: Number(num.weight),
    waterGoal: Number(num.waterGoal),
    customKcal: custom ? Number(num.customKcal) : null,
  };
  const target = dailyTargets(draft);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (invalid) {
      toast.error("Kiểm tra lại các ô đang báo đỏ");
      return;
    }
    setProfile(draft);
    const problem = !isDemo && draftName.trim() !== name ? await rename(draftName) : null;
    if (problem && "error" in problem) {
      toast.error("Đã lưu số đo nhưng chưa đổi được tên", { description: problem.error });
      return;
    }
    toast.success("Đã lưu hồ sơ", { description: `Mục tiêu mới: ${fmt(target.kcal)} kcal mỗi ngày` });
  };

  const field = (k: NumKey) => {
    const l = LIMITS[k];
    const error = bad(k);
    return (
      <div>
        <Label htmlFor={k} className="mb-2">{k === "age" ? l.label : `${l.label} (${l.unit})`}</Label>
        <Input id={k} type="number" inputMode="decimal" step="any" value={num[k]} onChange={(e) => setNum({ ...num, [k]: e.target.value })} aria-invalid={error} aria-describedby={error ? `${k}-error` : undefined} />
        {error && <p id={`${k}-error`} className="mt-1.5 text-sm text-destructive">Từ {fmt(l.min)} đến {fmt(l.max)} {l.unit}</p>}
      </div>
    );
  };

  return (
    <>
      <PageHeader title="Hồ sơ" description="Số đo và mục tiêu được dùng để tính năng lượng cần mỗi ngày." />
      <form onSubmit={save} noValidate className="grid items-start gap-4 lg:grid-cols-[1fr_22rem]">
        <div className="grid gap-4">
          <Panel>
            <PanelHeader title="Thông tin cá nhân" hint={email} />
            <div className="grid gap-5 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Label htmlFor="name" className="mb-2">Tên hiển thị</Label>
                <Input id="name" value={draftName} disabled={isDemo} onChange={(e) => setDraftName(e.target.value)} aria-invalid={!isDemo && draftName.trim().length < 2} />
              </div>
              <div>
                <p className="mb-1.5 text-sm leading-none font-medium">Giới tính</p>
                <Chips label="Giới tính" options={SEXES} value={choice.sex} onChange={(sex) => setChoice({ ...choice, sex })} />
              </div>
              {field("age")}
              {field("height")}
              {field("weight")}
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Mục tiêu" />
            <div className="grid gap-6">
              <div role="group" aria-label="Mục tiêu cân nặng" className="grid gap-3 sm:grid-cols-3">
                {(Object.keys(GOALS) as Goal[]).map((g) => (
                  <button
                    key={g}
                    type="button"
                    aria-pressed={choice.goal === g}
                    onClick={() => setChoice({ ...choice, goal: g })}
                    className={cn(
                      "cursor-pointer rounded-xl border p-4 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                      choice.goal === g ? "border-brand bg-brand-soft text-brand-ink" : "hover:border-brand",
                    )}
                  >
                    <span className="block font-semibold">{GOALS[g].label}</span>
                    <span className={cn("block text-sm", choice.goal !== g && "text-muted-foreground")}>{GOALS[g].hint}</span>
                  </button>
                ))}
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <Label htmlFor="activity" className="mb-2">Mức vận động</Label>
                  <Select items={ACTIVITIES} value={choice.activity} onValueChange={(v) => v && setChoice({ ...choice, activity: v })}>
                    <SelectTrigger id="activity" className="w-full"><SelectValue /></SelectTrigger>
                    <SelectContent>{ACTIVITIES.map((a) => <SelectItem key={a.value} value={a.value}>{a.label}</SelectItem>)}</SelectContent>
                  </Select>
                  <p className="mt-1.5 text-sm text-muted-foreground">{ACTIVITY[choice.activity].hint}</p>
                </div>
                {field("waterGoal")}
              </div>
              <div className="border-t pt-5">
                <div className="flex items-center justify-between gap-4">
                  <Label htmlFor="custom" className="block">
                    Tự đặt mục tiêu năng lượng
                    <span className="mt-1.5 block font-normal text-muted-foreground">Dùng khi bạn đã có con số từ chuyên gia dinh dưỡng</span>
                  </Label>
                  <Switch id="custom" checked={custom} onCheckedChange={setCustom} />
                </div>
                {custom && <div className="mt-4 sm:max-w-60">{field("customKcal")}</div>}
              </div>
            </div>
          </Panel>

          <Panel>
            <PanelHeader title="Giao diện và dữ liệu" />
            <Chips label="Chế độ màu" options={THEMES} value={theme} onChange={setTheme} />
            <div className="mt-5 flex flex-wrap gap-2 border-t pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  download(`nutriflow-${todayKey()}.json`, JSON.stringify({ profile, entries, water, favorites }, null, 2), "application/json");
                  toast.success("Đã tải bản sao dữ liệu");
                }}
              >
                <Download /> Tải dữ liệu của tôi
              </Button>
              <Button type="button" variant="destructive" onClick={() => setConfirm("diary")}><Trash2 /> Xóa nhật ký</Button>
              {!isDemo && <Button type="button" variant="destructive" onClick={() => setConfirm("account")}><Trash2 /> Xóa tài khoản</Button>}
            </div>
          </Panel>
        </div>

        <Panel className="lg:sticky lg:top-20">
          <PanelHeader title="Mục tiêu mỗi ngày" hint="Cập nhật khi bạn chỉnh số đo" />
          {keys.some(bad) ? (
            <p className="text-muted-foreground">Nhập đủ số đo hợp lệ để xem kết quả.</p>
          ) : (
            <>
              <p className="flex items-baseline gap-1.5"><span className="text-4xl font-bold tracking-tight">{fmt(target.kcal)}</span><span className="text-muted-foreground">kcal</span></p>
              <dl className="mt-4 grid grid-cols-3 gap-3 border-b pb-5 text-sm">
                {MACROS.map((m) => (
                  <div key={m.key}>
                    <dt className="flex items-center gap-1.5 text-xs text-muted-foreground"><span className={cn("size-2 rounded-full", m.color)} />{m.label}</dt>
                    <dd className="mt-0.5 font-semibold">{fmt(target[m.key])} g</dd>
                  </div>
                ))}
              </dl>
              <dl className="space-y-3 py-5 text-sm">
                {[
                  ["Chuyển hóa cơ bản", `${fmt(bmr(draft))} kcal`],
                  ["Tiêu hao cả ngày", `${fmt(tdee(draft))} kcal`],
                  ["BMI", `${fmt1(bmi(draft))}, ${bmiLabel(bmi(draft)).toLowerCase()}`],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4"><dt className="text-muted-foreground">{k}</dt><dd className="font-semibold">{v}</dd></div>
                ))}
              </dl>
            </>
          )}
          <Button type="submit" size="lg" className="w-full">Lưu hồ sơ</Button>
          <p className="mt-4 text-xs text-muted-foreground">
            Tính theo Mifflin-St Jeor cho người trưởng thành, chỉ để tham khảo. Nếu bạn đang mang thai, có bệnh nền hoặc đang điều trị, hãy hỏi bác sĩ trước khi đổi chế độ ăn.
          </p>
        </Panel>
      </form>

      <Dialog open={confirm !== null} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{confirm === "account" ? "Xóa tài khoản này?" : "Xóa toàn bộ nhật ký?"}</DialogTitle>
            <DialogDescription>
              {confirm === "account" ? "Tài khoản, hồ sơ và nhật ký" : `${entries.length} món đã ghi và lượng nước uống`} sẽ bị xóa khỏi {cloudEnabled && !isDemo ? "máy chủ và mọi thiết bị" : "trình duyệt này"}. Không thể khôi phục.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>Giữ lại</Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (confirm === "account") {
                  const problem = await removeAccount();
                  if (problem && "error" in problem) {
                    toast.error(problem.error);
                    return;
                  }
                  router.push("/");
                  toast.success("Đã xóa tài khoản");
                } else {
                  clearDiary();
                  toast.success("Đã xóa nhật ký");
                }
                setConfirm(null);
              }}
            >
              {confirm === "account" ? "Xóa tài khoản" : "Xóa nhật ký"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
