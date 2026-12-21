import { once } from "node:events";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, resolve, sep } from "node:path";

const DIR = resolve(import.meta.dirname, "../.app");
const HOST = "localhost";

/** @type {Record<string, string>} */
const MIME_TYPES = {
  ".html": "text/html",
  ".ico": "image/x-icon",
  ".js": "text/javascript",
  ".map": "application/json",
  ".png": "image/png",
  ".ts": "text/plain",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".svg": "image/svg+xml",
  ".webmanifest": "application/manifest+json",
  ".ttf": "font/ttf",
  ".wasm": "application/wasm",
  ".woff2": "font/woff2",
  // Included for future CSS output support
  ".css": "text/css",
};

/**
 * @param {import("node:http").IncomingMessage} request
 * @param {import("node:http").ServerResponse} response
 */
async function handleRequest(request, response) {
  // Only support GET and HEAD
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD" });
    return response.end();
  }

  let pathname;
  try {
    const url = new URL(request.url || "/", `http://${HOST}`);
    // Reject absolute-form request targets with an unexpected origin
    if (url.origin !== `http://${HOST}`) {
      response.writeHead(400).end("Bad Request");
      return;
    }
    pathname = decodeURIComponent(url.pathname);
  } catch (error) {
    console.error(request.url, error);
    // Reject malformed URLs and invalid percent encoding
    response.writeHead(400).end("Bad Request");
    return;
  }
  const filePath = resolve(DIR, pathname === "/" ? "index.html" : `.${pathname}`);

  // Prevent directory traversal outside .app (trailing sep avoids matching sibling dirs like ".app-secret")
  if (!filePath.startsWith(DIR + sep)) {
    response.writeHead(403);
    return response.end("Forbidden");
  }

  try {
    const content = await readFile(filePath);
    const ext = extname(filePath).toLowerCase();
    response.writeHead(200, {
      "Content-Type": MIME_TYPES[ext] || "application/octet-stream",
    });
    response.end(request.method === "HEAD" ? undefined : content);
  } catch (error) {
    const code = error instanceof Error && "code" in error ? error.code : undefined;
    const notFound = code === "ENOENT" || code === "EISDIR";
    const forbidden = code === "EACCES" || code === "EPERM";
    if (!notFound && !forbidden) {
      console.error(error);
    }
    const status = notFound ? 404 : forbidden ? 403 : 500;
    response.writeHead(status);
    response.end(notFound ? "Not Found" : forbidden ? "Forbidden" : "Server Error");
  }
}

const server = createServer((request, response) => {
  handleRequest(request, response).catch((error) => console.error(error));
});

/** @param {number} startPort */
async function listenOnAvailablePort(startPort) {
  let port = startPort;
  while (true) {
    try {
      server.listen(port, HOST);
      await once(server, "listening");
      console.log(`Serving .app at http://${HOST}:${port}`);
      break;
    } catch (error) {
      if (error instanceof Error && "code" in error && error.code === "EADDRINUSE" && port < 65535) {
        ++port;
      } else {
        throw error;
      }
    }
  }
}

await listenOnAvailablePort(8000);
