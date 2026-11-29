# http-connection-header-parse-tools

Parses the HTTP `Connection` header into a list of hop-by-hop tokens and the `close` / `keep-alive` directives.

```js
import { parseConnectionHeader } from 'http-connection-header-parse-tools';

const result = parseConnectionHeader('keep-alive, Upgrade, close');

console.log(result.hopByHop); // ['upgrade']
console.log(result.close);    // true
console.log(result.keepAlive); // true
```

The exported function is `parseConnectionHeader`. It returns an object with three properties:

- `hopByHop`: an array of lower-cased tokens that are not `close` or `keep-alive`, in first-seen order with duplicates removed.
- `close`: a boolean, true when the header names `close`.
- `keepAlive`: a boolean, true when the header names `keep-alive`.

## Why this exists

A `Connection` header does two different jobs: it names hop-by-hop header fields that must not be forwarded by proxies, and it carries persistence directives (`close`, `keep-alive`). Applications that forward or inspect messages need to separate those two jobs. The header is a comma-separated, case-insensitive list, and real traffic often contains stray whitespace, empty fields, and duplicates.

The trade-off: this library reports only the tokens the header explicitly names. It does not add the standard hop-by-hop set (`connection`, `keep-alive`, `proxy-authenticate`, `proxy-authorization`, `te`, `trailer`, `transfer-encoding`, `upgrade`) automatically. That keeps the result a faithful parse of the input, and lets the caller decide whether to union in the standard set. The standard set is exported as `HOP_BY_HOP` for that purpose.

## Edge case

An empty or whitespace-only header value is not an error. It produces `{ hopByHop: [], close: false, keepAlive: false }`, which is the correct interpretation for a header that is present but names nothing.
