/* صفحة كل محل على /c/s/<المحل>/ : نفس صفحة العملاء، بس بالاسم واللوجو بتوع المحل
   عشان الأيقونة لما تتثبت على الموبايل تطلع بهوية المحل. مفيش أي سر هنا، بيقرا البيانات العامة بس */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const SEC = { "X-Content-Type-Options": "nosniff", "X-Frame-Options": "SAMEORIGIN", "Referrer-Policy": "strict-origin-when-cross-origin",
  "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self' https:; object-src 'none'; base-uri 'self'; form-action 'self'; manifest-src 'self'; frame-ancestors 'self'" };
const asset = (ctx, p) => ctx.env.ASSETS.fetch(new URL(p, ctx.request.url));
async function brand(ctx, slug) {
  const cfg = await (await asset(ctx, "/c/config.js")).text();
  const g = (k) => (cfg.match(new RegExp(k + ':"([^"]*)"')) || [])[1] || "";
  if (!g("URL") || !g("KEY")) return null;
  const r = await fetch(g("URL").replace(/\/$/, "") + "/rest/v1/rpc/cu_brand", { method: "POST", headers: { "Content-Type": "application/json", apikey: g("KEY"), Authorization: "Bearer " + g("KEY") }, body: JSON.stringify({ p_slug: slug }) });
  return r.ok ? r.json() : null;
}
const SHOPS_ORIGIN = "https://inventory-customers.pages.dev";
export async function onRequestGet(ctx) {
  const here = new URL(ctx.request.url);
  if (here.origin !== SHOPS_ORIGIN) return Response.redirect(SHOPS_ORIGIN + here.pathname + here.search, 301);
  const slug = String(ctx.params.slug || "").toLowerCase(), path = [].concat(ctx.params.path || []).join("/"), url = new URL(ctx.request.url), root = "/c/s/" + slug + "/";
  if (!/^[a-z0-9][a-z0-9-]{2,39}$/.test(slug)) return new Response("not found", { status: 404, headers: SEC });
  if (!path && !url.pathname.endsWith("/")) return Response.redirect(url.origin + root + url.search, 301);
  let b = null; try { b = await brand(ctx, slug); } catch (e) {}
  if (path === "manifest.json") {
    if (!b) return new Response("{}", { status: 404, headers: { ...SEC, "Content-Type": "application/manifest+json" } });
    const ic = root + "icon.png?v=" + b.v;
    return new Response(JSON.stringify({ id: root, name: b.title, short_name: b.icon_name, description: b.about || b.title, lang: "ar", dir: "rtl", start_url: root, scope: root, display: "standalone", background_color: "#ffffff", theme_color: b.color,
      icons: ["any", "maskable"].map((p) => ({ src: ic, sizes: "512x512", type: "image/png", purpose: p })) }), { headers: { ...SEC, "Content-Type": "application/manifest+json; charset=utf-8", "Cache-Control": "public, max-age=300" } });
  }
  if (path === "icon.png") {
    const m = b && /^data:image\/png;base64,(.+)$/.exec(b.icon || "");
    if (!m) return asset(ctx, "/c/icon-512.png");
    return new Response(Uint8Array.from(atob(m[1]), (c) => c.charCodeAt(0)), { headers: { ...SEC, "Content-Type": "image/png", "Cache-Control": "public, max-age=3600" } });
  }
  if (path) return new Response("not found", { status: 404, headers: SEC });
  let h = await (await asset(ctx, "/c/")).text();
  h = h.replace(/(href|src)="(?!https?:|\/|#|data:)([^"]+)"/g, '$1="/c/$2"');
  if (b) {
    const t = esc(b.title), ic = root + "icon.png?v=" + b.v;
    h = h.replace(/<title>[^<]*<\/title>/, "<title>" + t + "</title>").replace(/(name="description" content=")[^"]*/, "$1" + esc(b.about || "احجز واطلب واسأل " + b.title)).replace(/(name="theme-color" content=")[^"]*/, "$1" + esc(b.color))
      .replace(/(name="apple-mobile-web-app-title" content=")[^"]*/, "$1" + esc(b.icon_name)).replace(/(rel="manifest" href=")[^"]*/, "$1" + root + "manifest.json").replace(/(rel="(?:icon|apple-touch-icon)" href=")[^"]*/g, "$1" + ic)
      .replace("</head>", '<meta property="og:title" content="' + t + '"><meta property="og:description" content="' + esc(b.about || "احجز واطلب من موبايلك") + '"><meta property="og:image" content="' + esc(url.origin + ic) + '"></head>');
  }
  return new Response(h, { headers: { ...SEC, "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache" } });
}
