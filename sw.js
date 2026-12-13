// Network first: the app always loads the newest version from GitHub.
// The cache is only a fallback, so saved chats still open without internet.
const CACHE = "gemini-chat";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).hostname === "generativelanguage.googleapis.com") return;
  // A page load must skip the browser cache, or a new version can take 10 minutes to show.
  // (Chrome does not allow a navigation Request to be copied with options, so fetch its URL.)
  const net = req.mode === "navigate" ? fetch(req.url, { cache: "no-cache" }) : fetch(req);
  e.respondWith(
    net
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req, { ignoreSearch: true }))
  );
});
