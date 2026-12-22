-- APIForge atomic Sliding Window Counter + periodic Quota check for Valkey 8
-- KEYS[1] = current rate-limit window key
-- KEYS[2] = previous rate-limit window key
-- KEYS[3] = quota counter key
-- ARGV[1] = rate limit per window
-- ARGV[2] = window duration in seconds
-- ARGV[3] = elapsed fraction of current window (0.0 .. 1.0)
-- ARGV[4] = quota max requests (0 means unlimited)
-- ARGV[5] = quota TTL in seconds

local limit = tonumber(ARGV[1])
local window_sec = tonumber(ARGV[2])
local progress = tonumber(ARGV[3])
local quota_limit = tonumber(ARGV[4])
local quota_ttl = tonumber(ARGV[5])

local prev_count = tonumber(redis.call('GET', KEYS[2]) or '0')
local curr_count = tonumber(redis.call('GET', KEYS[1]) or '0')
local effective = math.floor(prev_count * (1.0 - progress) + curr_count)

if effective >= limit then
  local reset = math.max(1, math.ceil(window_sec * (1.0 - progress)))
  return {0, limit, 0, reset, 'RATE_LIMIT_EXCEEDED'}
end

if quota_limit > 0 then
  local quota_used = tonumber(redis.call('GET', KEYS[3]) or '0')
  if quota_used >= quota_limit then
    local ttl = redis.call('TTL', KEYS[3])
    if ttl < 1 then ttl = quota_ttl end
    return {0, quota_limit, 0, ttl, 'QUOTA_EXCEEDED'}
  end
end

curr_count = redis.call('INCR', KEYS[1])
if curr_count == 1 then
  redis.call('EXPIRE', KEYS[1], window_sec * 2)
end

if quota_limit > 0 then
  local new_quota = redis.call('INCR', KEYS[3])
  if new_quota == 1 then
    redis.call('EXPIRE', KEYS[3], quota_ttl)
  end
end

local remaining = math.max(0, limit - (effective + 1))
local reset = math.max(1, math.ceil(window_sec * (1.0 - progress)))
return {1, limit, remaining, reset, 'OK'}
