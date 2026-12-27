/* الصيغة القصيرة /s/<الكود>/ بتوصل لنفس صفحة المحل /c/s/<الكود>/ */
const SLUG = /^[a-z0-9][a-z0-9-]{2,39}$/;
export function onRequestGet(ctx) {
  const url = new URL(ctx.request.url);
  const slug = String(ctx.params.slug || "").toLowerCase().trim();
  if (!SLUG.test(slug)) return new Response("not found", { status: 404 });
  return Response.redirect(url.origin + "/c/s/" + slug + "/", 301);
}
