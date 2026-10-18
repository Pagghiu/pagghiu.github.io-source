import fs from "node:fs";
import path from "node:path";

// Vite serves exact public filenames, but Astro does not resolve public directory
// indexes in dev mode. Keep the published directory URLs working in both modes.
export function serveTalkDirectoriesInDev(publicDirectory) {
  return {
    name: "serve-talk-directories-in-dev",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (!request.url) return next();
        const url = new URL(request.url, "http://localhost");
        const match = url.pathname.match(/^\/SaneCppLibraries\/talks\/([a-z0-9-]+)(\/?)$/i);
        if (!match) return next();
        const index = path.join(publicDirectory, "SaneCppLibraries", "talks", match[1], "index.html");
        if (!fs.existsSync(index) || !fs.statSync(index).isFile()) return next();
        if (!match[2]) {
          response.statusCode = 308;
          response.setHeader("Location", url.pathname + "/" + url.search);
          response.end();
          return;
        }
        request.url = url.pathname + "index.html" + url.search;
        next();
      });
    }
  };
}
