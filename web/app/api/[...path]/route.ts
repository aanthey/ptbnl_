import type { NextRequest } from "next/server";

const expressRoutes = /^\/api\/(?:health|trade-targets(?:\/[^/]+)?|mlb\/players(?:\/[^/]+)?)$/;

async function forward(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (!expressRoutes.test(pathname)) {
    return Response.json({ error: "Route not found" }, { status: 404 });
  }

  const origin = process.env.EXPRESS_ORIGIN || "http://127.0.0.1:3000";
  const destination = new URL(pathname, origin);
  destination.search = search;

  const headers = new Headers({ accept: "application/json" });
  const contentType = request.headers.get("content-type");
  if (contentType) headers.set("content-type", contentType);

  try {
    const upstream = await fetch(destination, {
      method: request.method,
      headers,
      body: request.body ? await request.text() : undefined,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(15000),
    });

    return new Response(upstream.body, {
      status: upstream.status,
      headers: {
        "content-type": upstream.headers.get("content-type") ?? "application/json",
        "cache-control": "no-store",
      },
    });
  } catch {
    return Response.json({ error: "The trade board API is unavailable." }, { status: 502 });
  }
}

export { forward as GET, forward as POST, forward as PATCH, forward as DELETE };
