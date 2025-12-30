/**
 * Simple In-Memory Rate Limiter
 * IP-based rate limiting for API protection
 */

interface RateLimitEntry {
    count: number;
    resetTime: number;
}

// In-memory store (resets on server restart)
const rateLimitStore = new Map<string, RateLimitEntry>();

// Configuration
const WINDOW_MS = 60 * 1000; // 1 minute window
const MAX_REQUESTS = 10; // Max requests per window

/**
 * Cleans up expired entries from the store
 */
function cleanupExpiredEntries(): void {
    const now = Date.now();
    for (const [key, entry] of rateLimitStore.entries()) {
        if (now > entry.resetTime) {
            rateLimitStore.delete(key);
        }
    }
}

/**
 * Checks if a request should be rate limited
 * @param identifier - Unique identifier (usually IP address)
 * @returns Object with allowed status and remaining requests
 */
export function checkRateLimit(identifier: string): {
    allowed: boolean;
    remaining: number;
    resetTime: number;
} {
    // Cleanup old entries periodically
    if (Math.random() < 0.1) {
        cleanupExpiredEntries();
    }

    const now = Date.now();
    const entry = rateLimitStore.get(identifier);

    // No existing entry or expired entry
    if (!entry || now > entry.resetTime) {
        const newEntry: RateLimitEntry = {
            count: 1,
            resetTime: now + WINDOW_MS,
        };
        rateLimitStore.set(identifier, newEntry);
        return {
            allowed: true,
            remaining: MAX_REQUESTS - 1,
            resetTime: newEntry.resetTime,
        };
    }

    // Check if limit exceeded
    if (entry.count >= MAX_REQUESTS) {
        return {
            allowed: false,
            remaining: 0,
            resetTime: entry.resetTime,
        };
    }

    // Increment count
    entry.count++;
    return {
        allowed: true,
        remaining: MAX_REQUESTS - entry.count,
        resetTime: entry.resetTime,
    };
}

/**
 * Gets client IP from request headers
 * Handles various proxy configurations
 */
export function getClientIP(request: Request): string {
    // Check various headers for the real IP
    const forwardedFor = request.headers.get('x-forwarded-for');
    if (forwardedFor) {
        return forwardedFor.split(',')[0].trim();
    }

    const realIP = request.headers.get('x-real-ip');
    if (realIP) {
        return realIP;
    }

    // Fallback to a default (in production, this might need adjustment)
    return 'unknown';
}

/**
 * Rate limit middleware response
 */
export function createRateLimitResponse(resetTime: number): Response {
    const retryAfter = Math.ceil((resetTime - Date.now()) / 1000);

    return new Response(
        JSON.stringify({
            error: 'Too many requests',
            message: `Rate limit exceeded. Please try again in ${retryAfter} seconds.`,
            retryAfter,
        }),
        {
            status: 429,
            headers: {
                'Content-Type': 'application/json',
                'Retry-After': String(retryAfter),
                'X-RateLimit-Limit': String(MAX_REQUESTS),
                'X-RateLimit-Remaining': '0',
                'X-RateLimit-Reset': String(Math.ceil(resetTime / 1000)),
            },
        }
    );
}
