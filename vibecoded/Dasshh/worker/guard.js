// Wraps worker.js: shared rate limit and request size cap. Logs nothing.
import app from "./worker.js";
const ORIGIN = "https://dasshh.web.app";
const no = (status, error) => Response.json({ error }, { status, headers: { "Access-Control-Allow-Origin": ORIGIN } });
export default {
  async fetch(req, env, ctx) {
    if (req.method === "POST") {
      const { success } = await env.RL.limit({ key: req.headers.get("CF-Connecting-IP") || "unknown" });
      if (!success) return no(429, "Too many requests. Wait a minute.");
      if ((await req.clone().text()).length > 60000) return no(413, "Message too long.");
    }
    return app.fetch(req, env, ctx);
  }
};
