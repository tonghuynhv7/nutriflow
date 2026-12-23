import type { Metadata } from "next";
import { ProfilePage } from "@/components/app/profile";

export const metadata: Metadata = { title: "Hồ sơ" };

// Nội dung chờ dữ liệu trong trình duyệt, khung chờ do AppShell hiển thị.
export const instant = false;

export default function Page() {
  return <ProfilePage />;
}
