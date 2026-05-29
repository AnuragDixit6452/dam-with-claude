/**
 * Standard REST response envelope.
 * All REST endpoints return one of these two shapes so the client
 * can rely on a predictable top-level structure.
 */

/**
 * @param {unknown} data
 * @param {string} requestId
 * @returns {{ success: true, data: unknown, meta: object }}
 */
export function success(data, requestId) {
  return {
    success: true,
    data,
    meta: {
      requestId,
      timestamp: new Date().toISOString(),
    },
  };
}

/**
 * @param {string} code
 * @param {string} message
 * @param {string} requestId
 * @param {object} [details]
 * @returns {{ success: false, error: object, meta: object }}
 */
export function failure(code, message, requestId, details = undefined) {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details !== undefined && { details }),
    },
    meta: {
      requestId,
      timestamp: new Date().toISOString(),
    },
  };
}
