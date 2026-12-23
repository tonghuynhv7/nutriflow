import { connection } from "next/server";
import pkg from "../../../../package.json";

/** Pipeline gọi địa chỉ này sau khi triển khai để biết bản nào đang chạy. */
export async function GET() {
  // Luôn chạy lúc có yêu cầu, không dùng kết quả từ lúc build.
  await connection();
  return Response.json(
    { status: "ok", version: pkg.version, commit: process.env.GIT_SHA ?? "local", time: new Date().toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  );
}
