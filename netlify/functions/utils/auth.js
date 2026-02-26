import { createHmac, scryptSync, randomBytes, timingSafeEqual } from "crypto";

const SECRET = process.env.SECRET_KEY || "dev-secret-change-in-production";
const COOKIE_NAME = "session";

export function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const hashBuf = Buffer.from(hash, "hex");
  const supplied = scryptSync(password, salt, 64);
  return timingSafeEqual(hashBuf, supplied);
}

function sign(value) {
  return createHmac("sha256", SECRET).update(value).digest("hex");
}

export function createSessionCookie(userId) {
  const val = String(userId);
  const sig = sign(val);
  return `${COOKIE_NAME}=${val}.${sig}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800`;
}

export function getUserIdFromCookie(cookieHeader) {
  if (!cookieHeader) return null;
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`));
  if (!match) return null;
  const parts = match[1].split(".");
  if (parts.length < 2) return null;
  const val = parts[0];
  const sig = parts[1];
  const expected = sign(val);
  if (sig !== expected) return null;
  return val;
}

export function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export const JSON_HEADERS = { "Content-Type": "application/json" };
