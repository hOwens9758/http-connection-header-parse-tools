const HOP_BY_HOP = new Set([
  'connection',
  'keep-alive',
  'proxy-authenticate',
  'proxy-authorization',
  'te',
  'trailer',
  'transfer-encoding',
  'upgrade',
]);

const CLOSE_DIRECTIVES = new Set(['close', 'keep-alive']);

/**
 * Parse an HTTP Connection header value into a list of hop-by-hop tokens and
 * close/keep-alive directives.
 *
 * The Connection header is a comma-separated list of tokens. Some tokens name
 * hop-by-hop headers (e.g. `transfer-encoding`), while `close` and `keep-alive`
 * are directives about connection persistence. We normalise tokens to lower
 * case because header field names are case-insensitive (RFC 7230 section 3.2.2)
 * and the Connection header specifically names other fields.
 *
 * We do not treat the standard hop-by-hop set as implicitly present: the
 * function reports only what the header explicitly names. Callers that need
 * the full hop-by-hop set should union the result with the standard set.
 *
 * @param {string} value - the raw Connection header value, or an empty string.
 * @returns {{ hopByHop: string[], close: boolean, keepAlive: boolean }}
 *   `hopByHop` contains the lower-cased tokens that are not close/keep-alive
 *   directives, in the order they appeared, with duplicates removed.
 *   `close` is true if a `close` token was present.
 *   `keepAlive` is true if a `keep-alive` token was present.
 */
export function parseConnectionHeader(value) {
  if (typeof value !== 'string') {
    throw new TypeError('Connection header value must be a string');
  }

  const hopByHop = [];
  const seen = new Set();
  let close = false;
  let keepAlive = false;

  for (const rawToken of value.split(',')) {
    const token = rawToken.trim().toLowerCase();
    if (token === '') {
      continue;
    }

    if (token === 'close') {
      close = true;
      continue;
    }
    if (token === 'keep-alive') {
      keepAlive = true;
      continue;
    }

    if (!seen.has(token)) {
      seen.add(token);
      hopByHop.push(token);
    }
  }

  return { hopByHop, close, keepAlive };
}

export { HOP_BY_HOP, CLOSE_DIRECTIVES };
