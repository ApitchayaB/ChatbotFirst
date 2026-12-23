/**
 * Cloudflare Worker Proxy for IT Support AI Chatbot
 *
 * วิธีติดตั้งบน Cloudflare (ฟรี):
 * 1. เข้า https://dash.cloudflare.com -> Workers & Pages -> Create -> Create Worker
 * 2. ตั้งชื่อ (เช่น it-support-proxy) แล้วกด Deploy
 * 3. กด Edit code -> วางโค้ดไฟล์นี้ทั้งหมดแทนที่ของเดิม -> กด Deploy
 * 4. ไปที่ Settings -> Variables and Secrets -> กด Add:
 *    - Type: Secret
 *    - Variable name: GEMINI_API_KEY
 *    - Value: (วาง Gemini API Key ของคุณ)
 *    - กด Save and Deploy
 * 5. คัดลอก URL ของ Worker (เช่น https://it-support-proxy.xxx.workers.dev)
 *    มาใส่ในตัวแปร PROXY_URL ในไฟล์ index.html
 */

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    if (request.method !== "POST") {
      return new Response(JSON.stringify({ error: "Method not allowed" }), {
        status: 405,
        headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      });
    }

    const apiKey = env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: "ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน Cloudflare Worker" }),
        {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }

    try {
      const body = await request.json();
      const model = body.model || "gemini-3.5-flash-lite";
      const payload = {
        system_instruction: body.system_instruction,
        contents: body.contents,
        generationConfig: body.generationConfig || { temperature: 0.4 },
      };

      const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
        model
      )}:streamGenerateContent?alt=sse&key=${encodeURIComponent(apiKey)}`;

      const geminiRes = await fetch(geminiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!geminiRes.ok) {
        const errText = await geminiRes.text();
        return new Response(errText, {
          status: geminiRes.status,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        });
      }

      return new Response(geminiRes.body, {
        status: 200,
        headers: {
          ...CORS_HEADERS,
          "Content-Type": "text/event-stream; charset=utf-8",
          "Cache-Control": "no-cache",
        },
      });
    } catch (err) {
      return new Response(
        JSON.stringify({ error: err.message || "Worker proxy error" }),
        {
          status: 500,
          headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
        }
      );
    }
  },
};
