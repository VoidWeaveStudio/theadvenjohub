import { randomBytes } from "crypto";
import { Redis } from "@upstash/redis";

export const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60;
export const ABSOLUTE_SESSION_TTL_SECONDS = 30 * 24 * 60 * 60;

export const ROTATION_GRACE_MS = 60_000;

export interface SessionRecord {
  sid: string;
  jti: string;
  prevJti?: string;
  rotatedAt?: number;
  createdAt: number;
  lastSeenAt: number;
  device: string;
}

let redis: Redis | null = null;

function getRedis(): Redis {
  if (redis) return redis;

  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new SessionUnavailable();

  redis = new Redis({ url, token });
  return redis;
}

function sessionKey(userId: string, sid: string): string {
  return `auth:session:${userId}:${sid}`;
}

function indexKey(userId: string): string {
  return `auth:sessions:${userId}`;
}

export function newSessionId(): string {
  return randomBytes(16).toString("hex");
}

export function newTokenId(): string {
  return randomBytes(16).toString("hex");
}

export function describeDevice(userAgent: string | null): string {
  if (!userAgent) return "Unknown device";

  const ua = userAgent.slice(0, 400);
  const platform =
    /Android/i.test(ua) ? "Android" :
    /iPhone|iPad|iPod/i.test(ua) ? "iOS" :
    /Windows/i.test(ua) ? "Windows" :
    /Macintosh|Mac OS/i.test(ua) ? "macOS" :
    /Linux/i.test(ua) ? "Linux" :
    "Unknown";

  const browser =
    /Tauri|tanjo/i.test(ua) ? "TANJO Client" :
    /Edg\//i.test(ua) ? "Edge" :
    /OPR\//i.test(ua) ? "Opera" :
    /Firefox/i.test(ua) ? "Firefox" :
    /Chrome/i.test(ua) ? "Chrome" :
    /Safari/i.test(ua) ? "Safari" :
    "Browser";

  return `${browser} · ${platform}`;
}

export class SessionUnavailable extends Error {
  constructor() { super("session_unavailable"); }
}

async function required<T>(fn: (client: Redis) => Promise<T>): Promise<T> {
  try { return await fn(getRedis()); }
  catch { throw new SessionUnavailable(); }
}

export async function registerSession(
  userId: string,
  record: Omit<SessionRecord, "lastSeenAt"> & { lastSeenAt?: number }
): Promise<void> {
  const row = { ...record, lastSeenAt: record.lastSeenAt ?? Date.now() };
  await required(client => client.eval(`
    redis.call("set", KEYS[1], ARGV[1], "EX", ARGV[2])
    redis.call("sadd", KEYS[2], ARGV[3])
    redis.call("expire", KEYS[2], ARGV[4])
    return 1
  `, [sessionKey(userId, row.sid), indexKey(userId)], [
    JSON.stringify(row), REFRESH_TTL_SECONDS, row.sid, ABSOLUTE_SESSION_TTL_SECONDS
  ]));
}

export async function readSession(userId: string, sid: string): Promise<SessionRecord | null> {
  if (!/^[a-f0-9]{32}$/.test(sid)) return null;
  const row = await required(client => client.get<SessionRecord>(sessionKey(userId, sid)));
  if (row && (row.sid !== sid || !Number.isSafeInteger(row.createdAt) || row.createdAt > Date.now()+30000)) throw new SessionUnavailable();
  return row && !isBeyondAbsoluteLifetime(row.createdAt) ? row : null;
}

export async function rotateSession(userId: string, sid: string, jti: string): Promise<string | null> {
  if (!/^[a-f0-9]{32}$/.test(sid) || !/^[a-f0-9]{32}$/.test(jti)) return null;
  const token = await required(client => client.eval<string[], string | null>(`
    local raw = redis.call("get", KEYS[1])
    if not raw then return nil end
    local row = cjson.decode(raw)
    local now = tonumber(ARGV[3])
    local age = now - tonumber(row.createdAt)
    local left = tonumber(ARGV[4]) - age
    if left <= 0 or age < -30000 or row.sid ~= ARGV[1] then return nil end
    if row.jti ~= ARGV[2] then
      local elapsed = now - tonumber(row.rotatedAt or 0)
      if row.prevJti == ARGV[2] and elapsed >= 0 and elapsed <= tonumber(ARGV[5]) then return row.jti end
      return nil
    end
    row.prevJti = row.jti
    row.jti = ARGV[6]
    row.rotatedAt = now
    row.lastSeenAt = now
    redis.call("set", KEYS[1], cjson.encode(row), "PX", math.min(left, tonumber(ARGV[7])))
    return row.jti
  `,[sessionKey(userId,sid)],[sid,jti,String(Date.now()),String(ABSOLUTE_SESSION_TTL_SECONDS*1000),String(ROTATION_GRACE_MS),newTokenId(),String(REFRESH_TTL_SECONDS*1000)]));
  return token && /^[a-f0-9]{32}$/.test(token) ? token : null;
}

export async function revokeSession(userId: string, sid: string): Promise<void> {
  await required(client => client.eval(`
    redis.call("del", KEYS[1])
    redis.call("srem", KEYS[2], ARGV[1])
    return 1
  `, [sessionKey(userId,sid),indexKey(userId)], [sid]));
}

export async function listSessions(userId: string): Promise<SessionRecord[]> {
  const ids = await required(client => client.smembers(indexKey(userId)));
  const rows = await Promise.all(ids.map(sid => readSession(userId,sid)));
  const alive = rows.filter((row): row is SessionRecord => row !== null);
  const stale = ids.filter(sid => !alive.some(row => row.sid === sid));
  if (stale.length) await required(client => client.srem(indexKey(userId),...stale));
  return alive.sort((a,b) => b.lastSeenAt-a.lastSeenAt);
}

export function isBeyondAbsoluteLifetime(createdAt: number): boolean {
  return Date.now()-createdAt >= ABSOLUTE_SESSION_TTL_SECONDS*1000;
}
