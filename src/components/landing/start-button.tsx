"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button, buttonVariants } from "@/components/ui/button";
import { useHydrated } from "@/hooks/use-hydrated";
import { useAccount, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Vào thẳng ứng dụng nếu đã đăng nhập, nếu chưa thì mở dữ liệu mẫu. */
export function DemoButton({ className }: { className?: string }) {
  const router = useRouter();
  const hydrated = useHydrated();
  const { signedIn } = useAccount();
  const loginDemo = useStore((s) => s.loginDemo);
  return (
    <Button
      size="lg"
      variant="outline"
      className={className}
      disabled={!hydrated}
      onClick={() => {
        if (!signedIn) loginDemo();
        router.push("/tong-quan");
      }}
    >
      {signedIn ? "Mở tổng quan" : "Xem thử với dữ liệu mẫu"}
    </Button>
  );
}

export function HeaderCta() {
  const { signedIn } = useAccount();
  if (signedIn) return <Link href="/tong-quan" className={buttonVariants()}>Mở ứng dụng</Link>;
  return (
    <>
      <Link href="/dang-nhap" className={cn(buttonVariants({ variant: "ghost" }), "hidden sm:inline-flex")}>Đăng nhập</Link>
      <Link href="/dang-ky" className={buttonVariants()}>Đăng ký</Link>
    </>
  );
}
