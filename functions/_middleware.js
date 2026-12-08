const AZURACAST_URL =
    "https://broadcast.vyrixhosting.tech/api/nowplaying/vantix_radio";

const CACHE_KEY = "https://vantix-health-check.internal/status";
const CHECK_TIMEOUT = 5000;
const CACHE_SECONDS = 10;

async function checkBroadcast() {
    const cache = caches.default;
    const cacheRequest = new Request(CACHE_KEY);

    // Reuse a recent check to avoid querying AzuraCast for every visitor.
    try {
        const cached = await cache.match(cacheRequest);
        if (cached) return await cached.json();
    } catch {
        // Continue with a fresh check if edge caching is unavailable.
    }

    let result = {
        online: false,
        reason: "connection_error"
    };

    try {
        const response = await fetch(AZURACAST_URL, {
            method: "GET",
            headers: { "Accept": "application/json" },
            signal: AbortSignal.timeout(CHECK_TIMEOUT),
            redirect: "error"
        });

        if (!response.ok) {
            throw new Error(`AzuraCast returned HTTP ${response.status}`);
        }

        const data = await response.json();
        const stationOnline = data?.station?.is_online ?? data?.is_online;

        result = stationOnline === true
            ? { online: true, reason: "operational" }
            : {
                online: false,
                reason: stationOnline === false
                    ? "station_offline"
                    : "invalid_response"
            };
    } catch {
        result = {
            online: false,
            reason: "connection_error"
        };
    }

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
    } catch {
        // The site can still operate without the short-lived cache.
    }

    return result;
}

export async function onRequest(context) {
    const { request, env } = context;
    const url = new URL(request.url);

    // Only intercept browser page requests. Let assets and API requests pass.
    const acceptsHTML =
        request.method === "GET" &&
        request.headers.get("Accept")?.includes("text/html");

    if (!acceptsHTML || url.pathname === "/maintenance.html") {
        return context.next();
    }

    // Optional manual override in Cloudflare Pages environment variables.
    if (String(env.MAINTENANCE_MODE || "false").toLowerCase() === "true") {
        return showMaintenance(context);
    }

    const health = await checkBroadcast();

    if (!health.online) {
        return showMaintenance(context);
    }

    return context.next();
}

async function showMaintenance(context) {
    const maintenanceURL = new URL("/maintenance.html", context.request.url);

    // Serve the existing root-level maintenance.html through Pages' asset
    // binding. This avoids context.rewrite(), which is not a Pages API.
    const assetResponse = await context.env.ASSETS.fetch(
        new Request(maintenanceURL, context.request)
    );

    const headers = new Headers(assetResponse.headers);
    headers.set("Cache-Control", "no-store, no-cache, must-revalidate");
    headers.set("Retry-After", "10");
    headers.set("X-Robots-Tag", "noindex, nofollow");
    headers.set("X-Vantix-Status", "broadcast-unavailable");

    return new Response(assetResponse.body, {
        status: 503,
        statusText: "Service Unavailable",
        headers
    });
}
