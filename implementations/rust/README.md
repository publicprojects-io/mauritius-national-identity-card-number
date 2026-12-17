# mauritius-national-identity-card-number

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) — in Rust.

- No dependencies, no `unsafe`, no panics, no allocation beyond the compact string.
- One function to check a value, one newtype to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).

## Introduction

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

**Where to find it:** Printed on the National Identity Card, and given at birth registration.

| | |
|---|---|
| Country | Mauritius (Maurice / Mauritius), ISO 3166 code `MU` |
| Identifier | National Identity Card Number |
| Native name | National Identity Card Number |
| Check digit | yes, verified by this crate |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

```toml
[dependencies]
mauritius-national-identity-card-number = "0.1.1"
```

The minimum supported Rust version is 1.100.

## Quick start

```rust
use mauritius_national_identity_card_number::{is_valid, validate, Error};

// A well-formed value passes.
assert_eq!(validate("J0101801234565"), Ok(()));
assert!(is_valid("J0101801234565"));

// A malformed value fails with the rule it broke.
assert_eq!(validate("§0101801234565"), Err(Error::Characters));
```

## Tutorial

### 1. Validate what the user typed

`validate` accepts the value as typed and checks its `compact` form: the identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

```rust
use mauritius_national_identity_card_number::validate;

let typed = "J0101801234565";
if validate(typed).is_ok() {
    // Accept the value.
}
```

### 2. Tell the user what is wrong

Each `Error` variant names one rule, so a form can show a specific message. Match on it to
write messages in your own words and language.

```rust
use mauritius_national_identity_card_number::{validate, Error};

fn message(error: Error) -> &'static str {
    match error {
        Error::Characters => "This number contains characters that are not allowed.",
        Error::Length => "This number has the wrong number of characters.",
        Error::Checksum => "This number looks mistyped: its check digit does not match.",
        Error::Date => "The date of birth in this number is not a real date.",
        Error::Structure => "This number does not follow the issuing rules.",
    }
}

let error = validate("§0101801234565").unwrap_err();
assert_eq!(message(error), "This number contains characters that are not allowed.");
```

`Error` also implements `Display` and `std::error::Error`, so it works with `?` and with error
reporting crates. It never contains any part of the input, so it is safe to log.

### 3. Keep the validated value

`MauritiusNationalIdentityCardNumber` holds a value that has passed `validate`, in compact form. Pass it around instead
of a `String`, and the type system remembers that the value was checked.

```rust
use mauritius_national_identity_card_number::MauritiusNationalIdentityCardNumber;

fn record(id: &MauritiusNationalIdentityCardNumber) -> String {
    format!("stored {} characters", id.as_str().len())
}

let id: MauritiusNationalIdentityCardNumber = "J0101801234565".parse().unwrap();
assert_eq!(id.as_str(), "J0101801234565");
println!("{}", record(&id));
```

`MauritiusNationalIdentityCardNumber` implements `FromStr`, `TryFrom<&str>`, `Display`, `AsRef<str>`, `Clone`, `Eq`,
`Ord` and `Hash`. Equality uses the compact form, so different spellings of one identifier
compare equal.

### 4. Normalize before storing

`compact` gives the form to store and compare: the identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.

```rust
use mauritius_national_identity_card_number::compact;

assert_eq!(compact("J0101801234565"), "J0101801234565");
```

### 5. Check many values at once

```rust
use mauritius_national_identity_card_number::{is_valid, validate};

let inputs = ["J0101801234565", "§0101801234565", ""];
let accepted: Vec<&str> = inputs.into_iter().filter(|value| is_valid(value)).collect();
assert_eq!(accepted, ["J0101801234565"]);

let problems: Vec<String> = inputs
    .into_iter()
    .filter_map(|value| validate(value).err())
    .map(|error| error.to_string())
    .collect();
assert_eq!(problems.len(), 2);
```

## Examples

Every row below is a test in this crate.

| Input | Result |
|---|---|
| `J0101801234565` | `Ok(())` |
| `J0101801234566` | `Err(Error::Checksum)` |
| `J3201801234565` | `Err(Error::Date)` |
| `J010180123456` | `Err(Error::Length)` |
| `00101801234565` | `Err(Error::Structure)` |
| `§0101801234565` | `Err(Error::Characters)` |

```rust
use mauritius_national_identity_card_number::{validate, Error};

assert_eq!(validate("J0101801234565"), Ok(()));
assert_eq!(validate("J0101801234566"), Err(Error::Checksum));
assert_eq!(validate("J3201801234565"), Err(Error::Date));
assert_eq!(validate("J010180123456"), Err(Error::Length));
assert_eq!(validate("00101801234565"), Err(Error::Structure));
assert_eq!(validate("§0101801234565"), Err(Error::Characters));
```

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Validation rules

Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The rules run in order, and the first one broken is reported:

| Variant | Meaning for this identifier | Example input |
|---|---|---|
| `Error::Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§0101801234565` |
| `Error::Length` | too few or too many characters once separators are removed | `J010180123456` |
| `Error::Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00101801234565` |
| `Error::Date` | the embedded date of birth is not a real calendar date | `J3201801234565` |
| `Error::Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `J0101801234566` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `validate(&str) -> Result<(), Error>` | Check a value; on failure, name the rule it broke. |
| `is_valid(&str) -> bool` | Check a value when only yes or no matters. |
| `compact(&str) -> String` | The normalized form that is validated and stored. |
| `MauritiusNationalIdentityCardNumber` | A validated value: `parse`, `as_str`, `into_string`, `FromStr`, `TryFrom<&str>`, `Display`, `AsRef<str>`. |
| `Error` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`; `Display` and `std::error::Error`. |

Full documentation is in the rustdoc: `cargo doc --open`.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the rustdoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** `validate` returns for every `&str`, including empty strings and any Unicode; it
  never panics. A test feeds it multi-byte characters at every position.
- **Standalone.** The crate has no dependencies and shares no code with the other identifier
  crates in its family: it carries its own copy of every helper it uses.
- **Strict lints.** `unsafe` is forbidden; missing documentation and every Clippy pedantic lint
  are errors.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This crate never logs, stores or transmits anything, and its errors carry no part of
the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. The check digit is verified.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
cargo test                        # unit tests, doctests and the README examples
cargo clippy --all-targets        # pedantic lints are denied
cargo doc --no-deps --open
```

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- [Specification](spec/index.md)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator this crate follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
