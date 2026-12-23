import type { Metadata } from "next";
import { Stats } from "@/components/app/stats";

export const metadata: Metadata = { title: "Thống kê" };

// Nội dung chờ dữ liệu trong trình duyệt, khung chờ do AppShell hiển thị.
export const instant = false;

export default function Page() {
  return <Stats />;
}
