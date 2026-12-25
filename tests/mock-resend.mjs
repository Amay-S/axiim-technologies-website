// Stands in for the Resend API. Records what would have been sent; fails on request.
import { createServer } from "node:http";
const sent = [];
createServer((req, res) => {
  res.setHeader("content-type", "application/json");
  if (req.method === "GET") return res.end(JSON.stringify(sent));
  let body = "";
  req.on("data", (d) => (body += d));
  req.on("end", () => {
    const mail = JSON.parse(body);
    if (body.includes("PLEASE-FAIL")) {
      res.statusCode = 500;
      return res.end(JSON.stringify({ name: "application_error", message: "Mock failure", statusCode: 500 }));
    }
    sent.push(mail);
    res.end(JSON.stringify({ id: String(sent.length) }));
  });
}).listen(4312);
