const prisma = require("../config/prisma");
const logger = require("./logger");

/**
 * Writes one AuditLog row. Always fire-and-forget from the caller's
 * perspective (never awaited, errors are swallowed after logging) — an
 * audit-log write failing must never block or fail the actual mutation it's
 * describing, the same fire-and-forget convention crudFactory.js already
 * uses for `cleanupImageFields`.
 *
 * Takes a plain `{ ip, userAgent, actor }` context rather than a full
 * Express `req`, so it works equally from route-handler code (crudFactory.js,
 * which has `req`) and from the pure service layer (auth.service.js, which
 * only ever receives a `{ ip, userAgent }` meta object, never `req` itself).
 *
 * @param {{ip?: string, userAgent?: string, actor?: {id: string, email: string}}} context
 * @param {"CREATE"|"UPDATE"|"DELETE"|"RESTORE"|"BULK_DELETE"|"LOGIN_SUCCESS"|"LOGIN_FAILED"|"LOGOUT"|"PASSWORD_RESET_REQUESTED"|"PASSWORD_RESET_COMPLETED"|"PASSWORD_CHANGED"} action
 * @param {string} resource - human-readable resource name (e.g. "Blog", "Gallery image", "Admin")
 * @param {object} [options]
 * @param {string} [options.resourceId]
 * @param {string} [options.summary]
 * @param {object} [options.metadata]
 */
function writeAuditLog(context, action, resource, options = {}) {
  const { ip = null, userAgent = null, actor = null } = context || {};
  prisma.auditLog
    .create({
      data: {
        action,
        resource,
        resourceId: options.resourceId || null,
        summary: options.summary || null,
        metadata: options.metadata || undefined,
        ipAddress: ip,
        userAgent,
        adminId: actor?.id || null,
        adminEmail: actor?.email || null,
      },
    })
    .catch((err) => {
      logger.error(`Audit log write failed (${action} ${resource}):`, err.message);
    });
}

/** Builds the context object from an Express `req` — the common case for crudFactory.js's route handlers. */
function contextFromRequest(req) {
  return { ip: req.ip || null, userAgent: req.headers["user-agent"] || null, actor: req.admin || null };
}

module.exports = { writeAuditLog, contextFromRequest };
