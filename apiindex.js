export default function handler(req, res) {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(`<!DOCTYPE html><html><head><title>eSIM Proxy</title></head><body style="font-family:sans-serif;text-align:center;padding:50px;"><h1>✅ Proxy Running</h1><p><a href="/api/proxy">访问目标站</a></p></body></html>`);
}
