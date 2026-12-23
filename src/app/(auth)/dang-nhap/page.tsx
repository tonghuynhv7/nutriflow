import type { Metadata } from "next";
import { AuthForm } from "@/components/app/auth-form";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function Page() {
  return <AuthForm mode="login" />;
}
