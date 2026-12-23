import { pbkdf2Async } from "@noble/hashes/pbkdf2.js";
import { sha256 } from "@noble/hashes/sha2.js";
import { bytesToHex, hexToBytes, randomBytes } from "@noble/hashes/utils.js";

// Dùng thư viện JS thay vì crypto.subtle vì subtle không có khi web chạy qua
// http://<ip>, ví dụ lúc mới triển khai lên máy chủ chưa gắn HTTPS.
const ROUNDS = 60_000;

export const newId = () => bytesToHex(randomBytes(12));

export async function hashPassword(password: string, salt = bytesToHex(randomBytes(16))) {
  const key = await pbkdf2Async(sha256, password, hexToBytes(salt), { c: ROUNDS, dkLen: 32 });
  return { salt, hash: bytesToHex(key) };
}

export async function verifyPassword(password: string, salt: string, hash: string) {
  return (await hashPassword(password, salt)).hash === hash;
}
