const AZURACAST_URL =
    "https://broadcast.vyrixhosting.tech/api/nowplaying/vantix_radio";

const CACHE_KEY =
    "https://vantix-health-check.internal/status";

const CHECK_TIMEOUT = 5000;
const CACHE_SECONDS = 10;

async function checkBroadcast() {
    const cache = caches.default;
    const cacheRequest = new Request(CACHE_KEY);

    // Reuse a recent health check to avoid repeatedly
    // querying AzuraCast for every website visitor.
    try {
        const cached = await cache.match(cacheRequest);

        if (cached) {
            return await cached.json();
        }
    } catch (error) {
        // Continue with a fresh health check.
    }

    let result = {
        online: false,
        reason: "connection_error"
    };

    try {
        const response = await fetch(AZURACAST_URL, {
            method: "GET",
            headers: {
                "Accept": "application/json",
                "User-Agent": "Vantix-Radio-Health-Monitor"
            },
            signal: AbortSignal.timeout(CHECK_TIMEOUT),
            redirect: "error"
        });

        if (!response.ok) {
            throw new Error("AzuraCast returned HTTP " + response.status);
        }

        const data = await response.json();

        const stationOnline =
            data?.station?.is_online ??
            data?.is_online;

        if (stationOnline === true) {
            result = {
                online: true,
                reason: "operational"
            };
        } else {
            result = {
                online: false,
                reason: stationOnline === false
                    ? "station_offline"
                    : "invalid_response"
            };
        }

    } catch (error) {
        result = {
            online: false,
            reason: "connection_error"
        };
    }

    // Cache the result for 10 seconds.
    try {
        await cache.put(
            cacheRequest,
            new Response(JSON.stringify(result), {
                headers: {
                    "Content-Type": "application/json",
                    "Cache-Control": `public, max-age=${CACHE_SECONDS}`
                }
            })
        );
    } catch (error) {
        // Health checking still works without caching.
    }

    return result;
}

export async function onRequest(context) {
    const { request, env } = context;
    const url = new URL(request.url);

    // Only intercept actual HTML page visits.
    // Images, CSS, JavaScript and other assets continue normally.
    const acceptsHTML =
        request.headers.get("Accept")?.includes("text/html");

    if (!acceptsHTML || url.pathname === "/maintenance.html") {
        return context.next();
    }

    // Optional manual maintenance switch.
    const manualMaintenance =
        String(env.MAINTENANCE_MODE || "false").toLowerCase() === "true";

    if (manualMaintenance) {
        return showMaintenance(context);
    }

    // Check the actual AzuraCast broadcasting service.
    const health = await checkBroadcast();

    if (!health.online) {
        return showMaintenance(context);
    }

    // Everything is operational.
    return context.next();
}

async function showMaintenance(context) {
    const response = await context.rewrite("/maintenance.html");

    const headers = new Headers(response.headers);

    headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    headers.set("Retry-After", "10");
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("X-Vantix-Status", "broadcast-unavailable");

    return new Response(response.body, {
        status: 503,
        statusText: "Service Unavailable",
        headers
    });
}
