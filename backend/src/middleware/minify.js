const fs = require("fs");
const path = require("path");
const esbuild = require("esbuild");

// filePath -> { mtimeMs, content, contentType }. Re-minifies only when the
// source file's mtime changes — an edit shows up on the very next request,
// no build step to remember, no "forgot to rebuild" staleness risk. This
// is what "light-touch minification" means here: real Lighthouse wins
// (smaller JS/CSS payloads) without a manual build command or any change
// to how pages reference their scripts/stylesheets.
const cache = new Map();

const LOADER_BY_EXT = { ".js": "js", ".css": "css" };
const CONTENT_TYPE_BY_EXT = {
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
};

/**
 * Minifies self-hosted .js/.css on the fly. Mount before express.static —
 * anything not .js/.css, or any file that fails to minify for any reason,
 * falls through to next() so express.static serves it unchanged.
 */
function minifyMiddleware(frontendRoot) {
  return async function (req, res, next) {
    const ext = path.extname(req.path);
    const loader = LOADER_BY_EXT[ext];
    if (!loader || req.method !== "GET") return next();

    const filePath = path.join(frontendRoot, decodeURIComponent(req.path));
    if (!filePath.startsWith(frontendRoot)) return next(); // path traversal guard

    let stat;
    try {
      stat = await fs.promises.stat(filePath);
    } catch {
      return next(); // let express.static handle the 404 normally
    }
    if (!stat.isFile()) return next();

    const cached = cache.get(filePath);
    if (cached && cached.mtimeMs === stat.mtimeMs) {
      res.set("Content-Type", cached.contentType).set("Cache-Control", "public, max-age=3600").send(cached.content);
      return;
    }

    try {
      const source = await fs.promises.readFile(filePath, "utf8");
      const result = await esbuild.transform(source, { loader, minify: true, target: "es2018" });
      const contentType = CONTENT_TYPE_BY_EXT[ext];
      cache.set(filePath, { mtimeMs: stat.mtimeMs, content: result.code, contentType });
      res.set("Content-Type", contentType).set("Cache-Control", "public, max-age=3600").send(result.code);
    } catch (err) {
      next(); // minification failed — serve the original file untouched rather than break the page
    }
  };
}

module.exports = minifyMiddleware;
