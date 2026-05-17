// ============================================================
//  NovaMind Cloudflare Worker — Anthropic API Proxy
//  Deploy ke: https://workers.cloudflare.com (gratis)
//
//  CARA DEPLOY:
//  1. Buka https://workers.cloudflare.com → Login/Daftar gratis
//  2. Klik "Create Worker"
//  3. Hapus semua kode default, paste kode ini
//  4. Klik "Save & Deploy"
//  5. Copy URL worker (misal: novamind.namalo.workers.dev)
//  6. Paste URL itu di file novamind-v5.html bagian WORKER_URL
// ============================================================

export default {
  async fetch(request, env) {

    // Handle CORS preflight
    if (request.method === 'OPTIONS') {
      return new Response(null, {
        status: 204,
        headers: corsHeaders()
      });
    }

    // Only allow POST
    if (request.method !== 'POST') {
      return json({ error: 'Method not allowed' }, 405);
    }

    try {
      // Parse incoming body
      const body = await request.json();
      const { apiKey, payload } = body;

      if (!apiKey || !apiKey.startsWith('sk-ant-')) {
        return json({ error: 'Invalid API key format' }, 400);
      }

      // Forward to Anthropic
      const upstream = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify(payload)
      });

      const data = await upstream.json();

      return new Response(JSON.stringify(data), {
        status: upstream.status,
        headers: {
          'Content-Type': 'application/json',
          ...corsHeaders()
        }
      });

    } catch (err) {
      return json({ error: err.message }, 500);
    }
  }
};

function corsHeaders() {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json', ...corsHeaders() }
  });
}
