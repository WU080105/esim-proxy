const TARGET = 'https://esim.redteago.com';
export const config = { api: { bodyParser: false, responseLimit: false } };

export default async function handler(req, res) {
  const url = new URL(req.url, 'http://localhost');
  let path = url.pathname.replace(/^\/api\/proxy/, '') || '/';
  path += url.search;
  const targetUrl = TARGET + path;

  const headers = new Headers();
  headers.set('Host', 'esim.redteago.com');
  headers.set('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36');
  headers.set('Accept', req.headers['accept'] || '*/*');
  if (req.headers['cookie']) headers.set('Cookie', req.headers['cookie']);

  try {
    const resp = await fetch(targetUrl, { method: req.method, headers, redirect: 'manual' });
    const ct = resp.headers.get('content-type') || '';

    const loc = resp.headers.get('location');
    if (loc) {
      try {
        const locUrl = new URL(loc, TARGET);
        if (locUrl.hostname === 'esim.redteago.com') {
          res.setHeader('Location', '/api/proxy' + locUrl.pathname + locUrl.search + locUrl.hash);
        } else { res.setHeader('Location', loc); }
      } catch (_) { res.setHeader('Location', loc); }
    }

    for (const [k, v] of resp.headers) {
      if (!['content-encoding','transfer-encoding','content-security-policy','x-frame-options'].includes(k.toLowerCase())) {
        res.setHeader(k, v);
      }
    }
    res.status(resp.status);

    if (ct.includes('text/html')) {
      let html = await resp.text();
      html = html.replace(/https?:\/\/esim\.redteago\.com/g, '');
      html = html.replace(/(href|src|action)=(["'])\//g, '$1=$2/api/proxy/');
      html = html.replace(/<head(\s*)>/i, `<head$1><base href="/api/proxy/"><script>document.addEventListener('click',function(e){var a=e.target.closest('a');if(a){var h=a.getAttribute('href');if(h&&!h.startsWith('http')&&!h.startsWith('/api/proxy'))a.setAttribute('href','/api/proxy'+(h.startsWith('/')?'':'/')+h);}});</script>`);
      res.send(html);
    } else {
      res.send(Buffer.from(await resp.arrayBuffer()));
    }
  } catch (err) {
    res.status(502).send(`<h1>Proxy Error</h1><p>${err.message}</p><p>Target: ${targetUrl}</p>`);
  }
}
