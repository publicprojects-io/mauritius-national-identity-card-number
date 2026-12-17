# Spec: National Identity Card Number (Mauritius) — C#

- **Package**: `PublicProjects.MauritiusNationalIdentityCardNumber`
- **Source**: [`src/PublicProjects.MauritiusNationalIdentityCardNumber/MauritiusNationalIdentityCardNumber.cs`](../src/PublicProjects.MauritiusNationalIdentityCardNumber/MauritiusNationalIdentityCardNumber.cs)
- **Status**: implemented
- **Twin**: the Rust crate `mauritius-national-identity-card-number`, whose spec has the same rules and worked examples
- **Rules source**: Lily Design System `mauritius-national-identity-card-number` components and validator; [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)

This file is the contract for the package and the source of truth. Where the code, the
XML documentation, the README or the tests disagree with it, this file wins: fix the other file, or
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

### `MauritiusNationalIdentityCardNumber.Compact(string value) : string`

- The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
- Total over strings; throws `ArgumentNullException` only for null.
- Idempotent: `Compact(Compact(x)) == Compact(x)`.

| Input | `compact` |
|---|---|
| `J0101801234565` | `J0101801234565` |

## Contract

### `MauritiusNationalIdentityCardNumber.Validate(string value) : MauritiusNationalIdentityCardNumberError?`

- Validates the compact form; therefore validating `x` and validating `compact(x)` agree.
- Rules: Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.
- The rules are tried in this order and the first broken is returned:

1. `MauritiusNationalIdentityCardNumberError.Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `MauritiusNationalIdentityCardNumberError.Length`: too few or too many characters once separators are removed.
3. `MauritiusNationalIdentityCardNumberError.Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
4. `MauritiusNationalIdentityCardNumberError.Date`: the embedded date of birth is not a real calendar date.
5. `MauritiusNationalIdentityCardNumberError.Checksum`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

- Nothing is repaired: no trimming to length, padding, re-casing or guessing.
- `null` means well formed, not issued.
- For every string, the result is the same as the Rust crate's `validate`
  (`Ok(())` ↔ `null`, `Err(Error::K)` ↔ `MauritiusNationalIdentityCardNumberError.K`).

- `MauritiusNationalIdentityCardNumber.IsValid(x)` is true exactly when `Validate(x)` is null; it is false for null.
- `MauritiusNationalIdentityCardNumber.Parse(x)` throws `MauritiusNationalIdentityCardNumberException` with `Error == e` exactly when `Validate(x) == e`; otherwise it holds `Compact(x)`.
- `MauritiusNationalIdentityCardNumber.TryParse(x, out id)` returns false exactly when `Parse` would throw.
- `Value` and `ToString()` give the compact form; equality and hashing compare it.
- The constructor is private; `default` holds an empty string and was never validated.

### Error kinds

| Kind | Description | Reachable in this package |
|---|---|---|
| `MauritiusNationalIdentityCardNumberError.Characters` | `characters that cannot appear in this identifier` | yes |
| `MauritiusNationalIdentityCardNumberError.Length` | `the wrong number of characters` | yes |
| `MauritiusNationalIdentityCardNumberError.Checksum` | `the check digit or check letter does not match` | yes |
| `MauritiusNationalIdentityCardNumberError.Date` | `an embedded date that is not a real calendar date` | yes |
| `MauritiusNationalIdentityCardNumberError.Structure` | `a structural rule of the scheme is broken` | yes |

No error carries any part of the input.

## Worked examples

Each row is asserted by the package's tests, and by the Rust twin's.

| Input | Result |
|---|---|
| `J0101801234565` | `null` |
| `J0101801234566` | `MauritiusNationalIdentityCardNumberError.Checksum` |
| `J3201801234565` | `MauritiusNationalIdentityCardNumberError.Date` |
| `J010180123456` | `MauritiusNationalIdentityCardNumberError.Length` |
| `00101801234565` | `MauritiusNationalIdentityCardNumberError.Structure` |
| `§0101801234565` | `MauritiusNationalIdentityCardNumberError.Characters` |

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
2. the code in `src/PublicProjects.MauritiusNationalIdentityCardNumber/MauritiusNationalIdentityCardNumber.cs`, and the Rust twin's;
3. the XML documentation and the README;
4. the tests, including the worked examples table above.

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` component documentation.
