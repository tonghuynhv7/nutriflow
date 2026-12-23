import type { Metadata } from "next";
import { Dashboard } from "@/components/app/dashboard";

export const metadata: Metadata = { title: "Tổng quan" };

// Nội dung chờ dữ liệu trong trình duyệt, khung chờ do AppShell hiển thị.
export const instant = false;

export default function Page() {
  return <Dashboard />;
}
