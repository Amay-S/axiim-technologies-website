// Serves the finished build the way Hostinger does: Apache with public/.htaccess, and PHP for the form.
//   npm run build && npm run preview [-- --port 4320]
// Works on a copy in the temp folder (macOS keeps Apache out of Documents), laid out like the server:
// public_html, with the config one level above.
// Uses the Apache that comes with macOS. The form needs a `php` command; without one it answers "failed".
import { spawn, spawnSync } from "node:child_process";
import { copyFileSync, cpSync, existsSync, mkdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const args = process.argv.slice(2);
const port = Number(args.includes("--port") ? args[args.indexOf("--port") + 1] : 4320);
if (!existsSync("out/index.html")) {
  console.error("There is no build yet. Run: npm run build");
  process.exit(1);
}
const httpd = ["/usr/sbin/httpd", "/usr/sbin/apache2"].find(existsSync);
if (!httpd) {
  console.error("Apache was not found, so .htaccess cannot be previewed.");
  process.exit(1);
}
const php = process.env.PHP || "php";
const hasPhp = spawnSync(php, ["-v"]).status === 0;

const root = path.join(realpathSync(tmpdir()), `axiim-preview-${port}`);
const web = path.join(root, "public_html");
rmSync(root, { recursive: true, force: true });
mkdirSync(root, { recursive: true });
cpSync("out", web, { recursive: true });
// A real config for previews may be kept in the project folder. Git ignores it.
if (existsSync("axiim-config.php")) copyFileSync("axiim-config.php", path.join(root, "axiim-config.php"));

const modules = [
  "mpm_prefork",
  "authz_core",
  "unixd",
  "mime",
  "dir",
  "rewrite",
  "headers",
  "deflate",
  "filter",
  "proxy",
  "proxy_http",
];
const dir = ["/usr/libexec/apache2", "/usr/lib/apache2/modules"].find(existsSync);
writeFileSync(
  path.join(root, "httpd.conf"),
  `ServerName localhost
ServerRoot "${root}"
DefaultRuntimeDir "${root}"
Mutex "file:${root}"
PidFile "${root}/httpd.pid"
ErrorLog "${root}/error.log"
Listen 127.0.0.1:${port}
Listen [::1]:${port}
${modules
  .filter((m) => existsSync(`${dir}/mod_${m}.so`))
  .map((m) => `LoadModule ${m}_module "${dir}/mod_${m}.so"`)
  .join("\n")}
TypesConfig ${["/etc/apache2/mime.types", "/etc/mime.types"].find(existsSync)}
StartServers 8
MinSpareServers 4
DocumentRoot "${web}"
<Directory "${web}">
  AllowOverride All
  Require all granted
</Directory>
${hasPhp ? `ProxyPass "/contact.php" "http://127.0.0.1:${port + 1000}/contact.php"` : `<Location "/contact.php">\n  Require all denied\n</Location>`}
`,
);

const children = [spawn(httpd, ["-D", "FOREGROUND", "-f", path.join(root, "httpd.conf")], { stdio: "inherit" })];
if (hasPhp) children.push(spawn(php, ["-S", `127.0.0.1:${port + 1000}`, "-t", web], { stdio: "ignore" }));
const stop = () => {
  children.forEach((c) => c.kill("SIGTERM"));
  process.exit();
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
children[0].on("exit", stop);
console.log(`Preview: http://localhost:${port}${hasPhp ? "" : "  (no php command here, so the form cannot send)"}`);
