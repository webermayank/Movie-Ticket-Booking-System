import { createClient, RedisClientType } from 'redis';

let redisClient: RedisClientType | null = null;
let isRedisEnabled = true;

// In-process fallback map: key → { value, expiresAt }
const memoryStore = new Map<string, { value: string; expiresAt: number }>();

export const connectRedis = async (): Promise<void> => {
  isRedisEnabled = process.env.REDIS_ENABLED !== 'false';
  if (!isRedisEnabled) {
    console.log('⚠️  Redis disabled — using in-process Map fallback');
    return;
  }

  try {
    const client = createClient({
      url: process.env.REDIS_URL || 'redis://localhost:6379',
      password: process.env.REDIS_PASSWORD || undefined,
    }) as RedisClientType;

    client.on('error', (err) => {
      console.warn('Redis error, switching to memory fallback:', err.message);
      isRedisEnabled = false;
      redisClient = null;
      client.disconnect().catch(() => {});
    });

    await client.connect();
    redisClient = client;
    console.log('✅ Redis connected');
  } catch (error) {
    console.warn('⚠️  Redis unavailable — using in-process Map fallback');
    redisClient = null;
    isRedisEnabled = false;
  }
};

// SET NX with PX (milliseconds TTL) — returns true if set, false if already exists
export const setNX = async (key: string, value: string, ttlMs: number): Promise<boolean> => {
  if (redisClient) {
    const result = await redisClient.set(key, value, { NX: true, PX: ttlMs });
    return result === 'OK';
  }
  // Memory fallback
  const existing = memoryStore.get(key);
  if (existing && existing.expiresAt > Date.now()) return false;
  memoryStore.set(key, { value, expiresAt: Date.now() + ttlMs });
  return true;
};

export const del = async (key: string): Promise<void> => {
  if (redisClient) {
    await redisClient.del(key);
    return;
  }
  memoryStore.delete(key);
};

export const get = async (key: string): Promise<string | null> => {
  if (redisClient) {
    return redisClient.get(key);
  }
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
};

/**
 * Atomically acquire locks for multiple keys via Lua script (Redis)
 * or sequential NX ops (fallback). Rolls back all on any failure.
 */
export const acquireMultiLock = async (
  keys: string[],
  value: string,
  ttlMs: number
): Promise<boolean> => {
  if (redisClient) {
    const luaScript = `
      for i, key in ipairs(KEYS) do
        if redis.call('SET', key, ARGV[1], 'NX', 'PX', ARGV[2]) == false then
          for j = 1, i - 1 do
            redis.call('DEL', KEYS[j])
          end
          return 0
        end
      end
      return 1
    `;
    const result = await redisClient.eval(luaScript, {
      keys,
      arguments: [value, String(ttlMs)],
    });
    return result === 1;
  }

  // Memory fallback: sequential with rollback
  const acquired: string[] = [];
  for (const key of keys) {
    const ok = await setNX(key, value, ttlMs);
    if (!ok) {
      // rollback
      for (const k of acquired) memoryStore.delete(k);
      return false;
    }
    acquired.push(key);
  }
  return true;
};

export const releaseMultiLock = async (keys: string[]): Promise<void> => {
  for (const key of keys) {
    await del(key);
  }
};
