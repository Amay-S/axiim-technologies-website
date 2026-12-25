// Stands in for the Resend API. Records what would have been sent; fails on request.
import { createServer } from "node:http";

export function mockResend(port) {
  const sent = [];
  const server = createServer((req, res) => {
    let body = "";
    req.on("data", (d) => (body += d));
    req.on("end", () => {
      res.setHeader("content-type", "application/json");
      if (body.includes("PLEASE-FAIL")) {
        res.statusCode = 500;
        return res.end(JSON.stringify({ message: "Mock failure" }));
      }
      sent.push({ mail: JSON.parse(body), key: req.headers.authorization });
      res.end(JSON.stringify({ id: String(sent.length) }));
    });
  });
  return new Promise((resolve) => server.listen(port, "127.0.0.1", () => resolve({ sent, server })));
}
