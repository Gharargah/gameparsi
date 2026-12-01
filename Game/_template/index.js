// هر بازی باید یک default export با متد fetch داشته باشه
export default {
  async fetch(request, env, ctx, { subPath, lang, base }) {
    return new Response("Hello from template game!", {
      headers: { "content-type": "text/plain" }
    });
  }
};
