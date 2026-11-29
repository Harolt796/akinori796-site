// akinori796.com.br/cartas/* → muestra el generador de Cartas Virtuales
// El código vive en el repo Harolt796/cartas-virtuales (Cloudflare Pages: cartas-virtuales.pages.dev)
const ORIGEN = 'https://cartas-virtuales.pages.dev';

export async function onRequest({ request }) {
  const url = new URL(request.url);
  // /cartas → /cartas/ (las rutas de la página son relativas)
  if (url.pathname === '/cartas') return Response.redirect(url.origin + '/cartas/' + url.search, 301);
  const destino = ORIGEN + url.pathname.replace(/^\/cartas/, '') + url.search;
  const resp = await fetch(destino, {
    method: request.method,
    headers: { 'Accept': request.headers.get('Accept') || '*/*', 'Accept-Encoding': request.headers.get('Accept-Encoding') || '' },
    redirect: 'manual',
    cf: { cacheEverything: true, cacheTtl: 300 }
  });
  // si el origen redirige, mantener al visitante dentro de /cartas/
  if (resp.status >= 300 && resp.status < 400) {
    const loc = resp.headers.get('Location') || '/';
    const l = new URL(loc, ORIGEN);
    return Response.redirect(url.origin + '/cartas' + l.pathname + l.search, resp.status);
  }
  const h = new Headers(resp.headers);
  h.delete('Set-Cookie');
  return new Response(resp.body, { status: resp.status, headers: h });
}
