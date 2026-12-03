import { createServer, request } from "node:http";

const routes = {
  "/auth/v1": process.env.ACADEMY_TEST_AUTH_ORIGIN,
  "/rest/v1": process.env.ACADEMY_TEST_REST_ORIGIN,
};

createServer((incoming, outgoing) => {
  const prefix = Object.keys(routes).find((prefix) => incoming.url.startsWith(prefix + "/"));
  if (!prefix) {
    outgoing.writeHead(404).end();
    return;
  }
  const url = new URL(incoming.url.slice(prefix.length), routes[prefix]);
  const upstream = request(url, { method: incoming.method, headers: incoming.headers }, (response) => {
    outgoing.writeHead(response.statusCode, response.headers);
    response.pipe(outgoing);
  });
  upstream.on("error", () => outgoing.writeHead(502).end());
  incoming.pipe(upstream);
}).listen(3202, "127.0.0.1");
