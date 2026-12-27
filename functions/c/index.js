/* لينك التثبيت لكل محل: /c/?s=<الكود> لازم يوصل لنفس صفحة المحل
   اللي على /c/s/<الكود>/ — هي اللي بتطلع بالاسم واللوجو واللون بتوع المحل
   ومعاها manifest خاص بيه. هوية واحدة لكل محل، مش اتنين.
   من غير كود محل: الصفحة العامة زي ما هي. */
const SLUG = /^[a-z0-9][a-z0-9-]{2,39}$/;
export function onRequestGet(ctx) {
  const url = new URL(ctx.request.url);
  const slug = String(url.searchParams.get("s") || "").toLowerCase().trim();
  if (!slug) return ctx.next ? ctx.next() : ctx.env.ASSETS.fetch(ctx.request);
  if (!SLUG.test(slug)) return new Response("not found", { status: 404 });
  return Response.redirect(url.origin + "/c/s/" + slug + "/", 301);
}
