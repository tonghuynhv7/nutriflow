"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CircleAlert, Eye, EyeOff, LoaderCircle, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useHydrated } from "@/hooks/use-hydrated";
import { cloudEnabled } from "@/lib/cloud";
import { useAccount, useStore } from "@/lib/store";

type Errors = Partial<Record<"name" | "email" | "password" | "form", string>>;

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const router = useRouter();
  const hydrated = useHydrated();
  const { signedIn, isDemo } = useAccount();
  const { login, register, loginDemo } = useStore.getState();
  const [errors, setErrors] = useState<Errors>({});
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [visible, setVisible] = useState(false);

  // Người đang dùng thử vẫn được mở trang này để tạo tài khoản.
  useEffect(() => {
    if (hydrated && signedIn && !isDemo) router.replace("/tong-quan");
  }, [hydrated, signedIn, isDemo, router]);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const get = (k: string) => String(form.get(k) ?? "");
    const next: Errors = {};
    if (isRegister && get("name").trim().length < 2) next.name = "Nhập tên có ít nhất 2 ký tự.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(get("email").trim())) next.email = "Email chưa đúng, ví dụ: ban@email.com.";
    if (isRegister ? get("password").length < 8 : !get("password")) next.password = isRegister ? "Mật khẩu cần ít nhất 8 ký tự." : "Nhập mật khẩu của bạn.";
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      event.currentTarget.querySelector<HTMLInputElement>(`[name=${first}]`)?.focus();
      return;
    }
    setNotice("");
    setBusy(true);
    const problem = isRegister ? await register(get("name"), get("email"), get("password")) : await login(get("email"), get("password"));
    setBusy(false);
    if (problem && "error" in problem) return setErrors({ form: problem.error });
    if (problem) return setNotice(problem.notice);
    toast.success(isRegister ? "Đã tạo tài khoản" : "Đăng nhập thành công");
    router.push(isRegister ? "/ho-so" : "/tong-quan");
  };

  const field = (name: "name" | "email", label: string, props: React.ComponentProps<"input">) => (
    <div>
      <Label htmlFor={name} className="mb-2">{label}</Label>
      <Input id={name} name={name} aria-invalid={Boolean(errors[name])} aria-describedby={errors[name] ? `${name}-error` : undefined} {...props} />
      {errors[name] && <p id={`${name}-error`} className="mt-1.5 text-sm text-destructive">{errors[name]}</p>}
    </div>
  );

  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight">{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h1>
      <p className="mt-2 text-muted-foreground">
        {isRegister ? "Bắt đầu ghi bữa ăn đầu tiên của bạn." : "Tiếp tục nhật ký ăn uống của bạn."}
      </p>
      <form onSubmit={submit} noValidate className="mt-8 grid gap-5">
        {errors.form && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
            <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden /> {errors.form}
          </p>
        )}
        {notice && (
          <p role="status" className="flex items-start gap-2 rounded-lg bg-brand-soft p-3 text-sm text-brand-ink">
            <MailCheck className="mt-0.5 size-4 shrink-0" aria-hidden /> {notice}
          </p>
        )}
        {isRegister && field("name", "Họ và tên", { autoComplete: "name" })}
        {field("email", "Email", { type: "email", autoComplete: "email", inputMode: "email" })}
        <div>
          <Label htmlFor="password" className="mb-2">Mật khẩu</Label>
          <div className="relative">
            <Input
              id="password"
              name="password"
              type={visible ? "text" : "password"}
              autoComplete={isRegister ? "new-password" : "current-password"}
              aria-invalid={Boolean(errors.password)}
              aria-describedby="password-hint"
              className="pr-12"
            />
            <Button type="button" variant="ghost" size="icon" className="absolute top-0.5 right-0.5 pointer-coarse:top-0 pointer-coarse:right-0" aria-label={visible ? "Ẩn mật khẩu" : "Hiện mật khẩu"} onClick={() => setVisible(!visible)}>
              {visible ? <EyeOff /> : <Eye />}
            </Button>
          </div>
          <p id="password-hint" className={errors.password ? "mt-1.5 text-sm text-destructive" : "mt-1.5 text-sm text-muted-foreground"}>
            {errors.password ?? (isRegister ? "Ít nhất 8 ký tự." : "")}
          </p>
        </div>
        <Button type="submit" size="lg" disabled={busy || !hydrated}>
          {busy && <LoaderCircle className="animate-spin" />}
          {isRegister ? "Tạo tài khoản" : "Đăng nhập"}
        </Button>
        <Button type="button" variant="outline" size="lg" disabled={!hydrated} onClick={() => { loginDemo(); router.push("/tong-quan"); }}>
          Dùng thử với dữ liệu mẫu
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {isRegister ? "Đã có tài khoản? " : "Chưa có tài khoản? "}
        <Link href={isRegister ? "/dang-nhap" : "/dang-ky"} className="font-semibold text-brand-ink underline-offset-4 hover:underline">
          {isRegister ? "Đăng nhập" : "Đăng ký"}
        </Link>
      </p>
      <p className="mt-8 text-center text-xs text-muted-foreground">
        {cloudEnabled
          ? "Tài khoản và nhật ký được lưu trên Supabase, người dùng khác không xem được. Đừng dùng mật khẩu của dịch vụ khác."
          : "Bản demo lưu tài khoản và nhật ký ngay trong trình duyệt này, không gửi lên máy chủ. Đừng dùng mật khẩu của dịch vụ khác."}
      </p>
    </>
  );
}
