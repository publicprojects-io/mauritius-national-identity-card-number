---
title: "Identifier: National Identity Card Number (Mauritius)"
identifier: mauritius-national-identity-card-number
version: 0.1.0
status: accepted
---

# Identifier: National Identity Card Number (Mauritius)

| | |
|---|---|
| Country | Mauritius |
| Country (native) | Maurice / Mauritius |
| ISO 3166 code | `MU` |
| Identifier | National Identity Card Number |
| Native name | National Identity Card Number |
| Check digit | yes, verified by `validate` |
| Error kinds reported | `Characters`, `Length`, `Structure`, `Date`, `Checksum` |

## Description

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Where it is found

Printed on the National Identity Card, and given at birth registration.

## Validation is not verification

A value that passes `validate` is well formed. Only the issuing authority can say whether it was
issued, whether it is current, and to whom it belongs.

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator the family follows.
- The reference implementation, the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust).
