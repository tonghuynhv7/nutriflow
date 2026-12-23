import type { Metadata } from "next";
import { Lookup } from "@/components/app/lookup";

export const metadata: Metadata = { title: "Tra cứu calo" };

// Nội dung chờ dữ liệu trong trình duyệt, khung chờ do AppShell hiển thị.
export const instant = false;

export default function Page() {
  return <Lookup />;
}
