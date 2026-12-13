import type { AppEnv } from "./model";

async function sha256(value: string): Promise<ArrayBuffer> {
  return crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
}

/** Compare secrets without leaking the expected value through timing or length. */
export async function tokenMatches(provided: string, expected: string): Promise<boolean> {
  const [left, right] = await Promise.all([sha256(provided), sha256(expected)]);
  return crypto.subtle.timingSafeEqual(left, right);
}

export async function adminAccess(
  request: Request,
  env: AppEnv,
): Promise<"ok" | "unconfigured" | "denied"> {
  const expected = env.ADMIN_TOKEN?.trim() ?? "";
  if (!expected) return "unconfigured";
  const header = request.headers.get("Authorization") ?? "";
  const match = /^Bearer\s+(\S+)$/i.exec(header.trim());
  if (!match) return "denied";
  return (await tokenMatches(match[1], expected)) ? "ok" : "denied";
}
