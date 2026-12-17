# Spec: National Identity Card Number (Mauritius) — C

- **Package**: `mauritius-national-identity-card-number-with-c`
- **Source**: [`src/mauritius_national_identity_card_number.c`](../src/mauritius_national_identity_card_number.c)
- **Status**: implemented
- **Twin**: the Rust crate `mauritius-national-identity-card-number`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `mauritius-national-identity-card-number` components and validator; [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)

This file is the contract for the package and the source of truth. Where the code, the
Doxygen comments, the README or the tests disagree with it, this file wins: fix the other file, or
change this spec on purpose and bring the others, and the Rust twin, into line in the same change.

## Identifier

| | |
|---|---|
| Country | Mauritius (Maurice / Mauritius) |
| ISO 3166 code | `MU` |
| Identifier | National Identity Card Number |
| Native name | National Identity Card Number |
| Check digit | yes |

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

Where a person finds it: Printed on the National Identity Card, and given at birth registration.

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Normalization

### `size_t mauritius_national_identity_card_number_compact(const char *value, char *out, size_t out_size)`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; `NULL` compacts to the empty string; returns the full length and writes at most `out_size` bytes, NUL included.
- Idempotent: `compact(compact(x)) == compact(x)`.

| Input | `compact` |
|---|---|
| `J0101801234565` | `J0101801234565` |

## Contract

### `mauritius_national_identity_card_number_result mauritius_national_identity_card_number_validate(const char *value)`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.
- The rules are tried in this order and the first broken is returned:

1. `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH`: too few or too many characters once separators are removed.
3. `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
4. `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE`: the embedded date of birth is not a real calendar date.
5. `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK`, `Err(Error::K)` ↔ `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_K`).

- `mauritius_national_identity_card_number_validate` returns `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK` (zero) or exactly one of the five error kinds; `NULL` gives `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS`.
- `mauritius_national_identity_card_number_is_valid(x)` is true exactly when `mauritius_national_identity_card_number_validate(x)` is `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK`.
- `mauritius_national_identity_card_number_compact(x, out, size)` returns the length of the compact form and, when `out` is not `NULL` and `size` is not zero, writes as much of it as fits followed by a NUL (as `snprintf` does); `out` may be `NULL` (then nothing is written).
- `mauritius_national_identity_card_number_parse(x, &v)` returns what `mauritius_national_identity_card_number_validate(x)` returns; on `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK`, `v.compact` holds the compact form, otherwise the empty string.
- `mauritius_national_identity_card_number_describe(k)` returns the fixed description of `k`, the same text as the Rust crate's `Display`.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS` | `characters that cannot appear in this identifier` | yes |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH` | `the wrong number of characters` | yes |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM` | `the check digit or check letter does not match` | yes |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE` | `an embedded date that is not a real calendar date` | yes |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `J0101801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK` |
| `J0101801234566` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM` |
| `J3201801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE` |
| `J010180123456` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH` |
| `00101801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE` |
| `§0101801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS` |

## Invariants

- Pure: no I/O, no global state, no locale; the same input always gives the same result.
- Total: no string makes validation fail with anything other than an error kind, including empty
  strings, multi-byte characters at any position and strings of any length.
- No runtime dependencies, no code shared with other packages.
- Errors never echo the input.

## Out of scope

- Whether the identifier was issued, is current, or belongs to a particular person.
- Formatting an identifier for display with separators.
- Other identifiers issued by the same authority with a different shape.

## Change workflow

A change to a rule, a signature or an error condition updates, together and in the same change:

1. this file, and the Rust twin's spec;
2. the code in `src/mauritius_national_identity_card_number.c`, and the Rust twin's;
3. the Doxygen comments and the README;
4. the tests, including the worked examples table above.

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` component documentation.
