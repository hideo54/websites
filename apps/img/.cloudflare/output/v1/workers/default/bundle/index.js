var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// src/index.ts
var immutable = "public, max-age=31536000, immutable";
var resolve = /* @__PURE__ */ __name(async (bucket, key) => {
  if (key === "icons/real") {
    const { objects } = await bucket.list({ prefix: "icons/real-" });
    const latest = objects.map((object) => object.key).filter((key2) => /^icons\/real-\d{8}\.webp$/.test(key2)).sort().at(-1);
    return latest && { cacheControl: "public, max-age=3600", key: latest };
  }
  if (/^icons\/real-\d{8}$/.test(key)) {
    return { cacheControl: immutable, key: `${key}.webp` };
  }
  return { cacheControl: void 0, key };
}, "resolve");
var index_default = {
  async fetch(request, env, ctx) {
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response(null, {
        headers: { Allow: "GET, HEAD" },
        status: 405
      });
    }
    const url = new URL(request.url);
    const cacheKey = new Request(url.origin + url.pathname, {
      method: "GET"
    });
    const cache = caches.default;
    let response = await cache.match(cacheKey);
    if (!response) {
      const resolved = await resolve(
        env.IMG,
        decodeURIComponent(url.pathname.slice(1))
      );
      const object = resolved && await env.IMG.get(resolved.key);
      if (!object) return new Response("Not Found", { status: 404 });
      const headers = new Headers();
      object.writeHttpMetadata(headers);
      headers.set("ETag", object.httpEtag);
      if (resolved.cacheControl) {
        headers.set("Cache-Control", resolved.cacheControl);
      } else if (!headers.has("Cache-Control")) {
        headers.set("Cache-Control", "public, max-age=86400");
      }
      response = new Response(object.body, { headers });
      ctx.waitUntil(cache.put(cacheKey, response.clone()));
    }
    return request.method === "HEAD" ? new Response(null, response) : response;
  }
};
export {
  index_default as default
};
//# sourceMappingURL=index.js.map
