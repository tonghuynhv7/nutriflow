import type { Metadata } from "next";
import { Library } from "@/components/app/library";

export const metadata: Metadata = { title: "Món ăn Việt Nam" };

// Nội dung chờ dữ liệu trong trình duyệt, khung chờ do AppShell hiển thị.
export const instant = false;

export default function Page() {
  return <Library />;
}
