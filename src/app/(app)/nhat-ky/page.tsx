import type { Metadata } from "next";
import { Diary } from "@/components/app/diary";

export const metadata: Metadata = { title: "Nhật ký ăn uống" };

// Nội dung chờ dữ liệu trong trình duyệt, khung chờ do AppShell hiển thị.
export const instant = false;

export default function Page() {
  return <Diary />;
}
