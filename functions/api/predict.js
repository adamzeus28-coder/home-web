export async function onRequestGet(context) {
  const { searchParams } = new URL(context.request.url);
  const game = (searchParams.get("game") || "").toLowerCase();
  const table = (searchParams.get("table") || "tx").toLowerCase();

  // Cấu hình URL thật trong Cloudflare Pages -> Settings -> Environment Variables
  const envMap = {
    "betvip_tx": context.env.BETVIP_TX_URL,
    "betvip_md5": context.env.BETVIP_MD5_URL,
    "lc79_tx": context.env.LC79_TX_URL,
    "lc79_md5": context.env.LC79_MD5_URL,
  };

  const targetUrl = envMap[`${game}_${table}`];
  if (!targetUrl) {
    return new Response(JSON.stringify({ error: "Invalid endpoint" }), {
      status: 400,
      headers: { "Content-Type": "application/json" }
    });
  }

  try {
    const upstream = await fetch(`${targetUrl}${targetUrl.includes("?") ? "&" : "?"}_t=${Date.now()}`, {
      headers: { "Accept": "application/json" }
    });
    const data = await upstream.text();
    return new Response(data, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store"
      }
    });
  } catch (e) {
    return new Response(JSON.stringify({ error: "Upstream unavailable" }), {
      status: 502,
      headers: { "Content-Type": "application/json" }
    });
  }
}
