---
title: "Test vectors: National Identity Card Number (Mauritius)"
identifier: mauritius-national-identity-card-number
version: 0.1.0
status: accepted
---

# Test vectors: National Identity Card Number (Mauritius)

Every row is a test that an implementation MUST pass ([REQ-30](requirements.md#req-30),
[REQ-31](requirements.md#req-31)). The same vectors are in
[test-vectors.json](../test-vectors.json). Each comes from the reference implementation's
documentation and tests and is checked against it. Inputs are shown in backticks;
"(empty string)" is the empty string, and `\|` stands for a vertical bar.

## Worked examples

`Expected` is `Ok` (valid) or the error kind `validate(input)` reports. `Compact form` is
`compact(input)`.

| ID | Input | Expected | Compact form |
|---|---|---|---|
| <a id="tv-1"></a>TV-1 | `J0101801234565` | `Ok` | `J0101801234565` |
| <a id="tv-2"></a>TV-2 | `J0101801234566` | `Checksum` | `J0101801234566` |
| <a id="tv-3"></a>TV-3 | `J3201801234565` | `Date` | `J3201801234565` |
| <a id="tv-4"></a>TV-4 | `J010180123456` | `Length` | `J010180123456` |
| <a id="tv-5"></a>TV-5 | `00101801234565` | `Structure` | `00101801234565` |
| <a id="tv-6"></a>TV-6 | `§0101801234565` | `Characters` | `§0101801234565` |

## Compact examples

| ID | Input | `compact(input)` |
|---|---|---|
| <a id="cv-1"></a>CV-1 | `J0101801234565` | `J0101801234565` |
