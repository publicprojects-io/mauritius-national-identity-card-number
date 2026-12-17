# mauritius-national-identity-card-number-with-ruby

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) — in Ruby.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Ruby twin of the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust): same rules, same results.

## Introduction

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

**Where to find it:** Printed on the National Identity Card, and given at birth registration.

| | |
|---|---|
| Country | Mauritius (Maurice / Mauritius), ISO 3166 code `MU` |
| Identifier | National Identity Card Number |
| Native name | National Identity Card Number |
| Check digit | yes, verified by this package |

People mistype identifiers. A check digit, where the scheme has one, catches most single-digit
mistakes and swapped neighbours; format and date rules catch much of the rest. Validating at
the point of entry turns a silent data-quality problem into an immediate, specific message.

Validation is not verification. A valid value is well formed; only the issuing authority can say
whether it was issued, and to whom.

## Installation

```sh
gem install publicprojects-mauritius-national-identity-card-number
```

Or in a Gemfile:

```ruby
gem "publicprojects-mauritius-national-identity-card-number"
```

The gem needs Ruby 3.0 or later and has no dependencies. Load it with `require "publicprojects/mauritius_national_identity_card_number"`; everything lives in the module `PublicProjects::MauritiusNationalIdentityCardNumber`, so gems of this family can be loaded together.

## Quick start

```ruby
require "publicprojects/mauritius_national_identity_card_number"

# A well-formed value passes.
PublicProjects::MauritiusNationalIdentityCardNumber.validate("J0101801234565") # => nil
PublicProjects::MauritiusNationalIdentityCardNumber.valid?("J0101801234565") # => true

# A malformed value fails with the rule it broke.
PublicProjects::MauritiusNationalIdentityCardNumber.validate("§0101801234565") # => :characters
```

## Tutorial

### 1. Validate what the user typed

```ruby
require "publicprojects/mauritius_national_identity_card_number"

typed = "J0101801234565"
PublicProjects::MauritiusNationalIdentityCardNumber.validate(typed) # => nil
PublicProjects::MauritiusNationalIdentityCardNumber.valid?(typed) # => true
```

### 2. Tell the user what is wrong

```ruby
require "publicprojects/mauritius_national_identity_card_number"

messages = {
  characters: "This number contains characters that are not allowed.",
  length: "This number has the wrong number of characters.",
  checksum: "This number looks mistyped: its check digit does not match.",
  date: "The date of birth in this number is not a real date.",
  structure: "This number does not follow the issuing rules."
}

error = PublicProjects::MauritiusNationalIdentityCardNumber.validate("§0101801234565")
error # => :characters
messages.fetch(error) # => "This number contains characters that are not allowed."
```

### 3. Keep the validated value

```ruby
require "publicprojects/mauritius_national_identity_card_number"

number = PublicProjects::MauritiusNationalIdentityCardNumber::Identifier.parse("J0101801234565")
number.value # => "J0101801234565"
number.to_s # => "J0101801234565"
"stored #{number.value.length} characters" # => "stored 14 characters"
```

### 4. Normalize before storing

```ruby
require "publicprojects/mauritius_national_identity_card_number"

PublicProjects::MauritiusNationalIdentityCardNumber.compact("J0101801234565") # => "J0101801234565"
```

### 5. Check many values at once

```ruby
require "publicprojects/mauritius_national_identity_card_number"

inputs = ["J0101801234565", "§0101801234565", ""]
inputs.select { |value| PublicProjects::MauritiusNationalIdentityCardNumber.valid?(value) } # => ["J0101801234565"]
inputs.count { |value| PublicProjects::MauritiusNationalIdentityCardNumber.validate(value) } # => 2
```

### 6. Catch an invalid value

```ruby
require "publicprojects/mauritius_national_identity_card_number"

error =
  begin
    PublicProjects::MauritiusNationalIdentityCardNumber::Identifier.parse("§0101801234565")
  rescue PublicProjects::MauritiusNationalIdentityCardNumber::Error => e
    e
  end
error.kind # => :characters
error.message # => "characters that cannot appear in this identifier"
PublicProjects::MauritiusNationalIdentityCardNumber.describe(:characters) # => "characters that cannot appear in this identifier"

PublicProjects::MauritiusNationalIdentityCardNumber::Identifier.try_parse("§0101801234565") # => nil
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `J0101801234565` | `nil` |
| `J0101801234566` | `:checksum` |
| `J3201801234565` | `:date` |
| `J010180123456` | `:length` |
| `00101801234565` | `:structure` |
| `§0101801234565` | `:characters` |

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Validation rules

Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `:characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§0101801234565` |
| `:length` | too few or too many characters once separators are removed | `J010180123456` |
| `:structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00101801234565` |
| `:date` | the embedded date of birth is not a real calendar date | `J3201801234565` |
| `:checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `J0101801234566` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `PublicProjects::MauritiusNationalIdentityCardNumber.validate(value) -> Symbol or nil` | Check a value; on failure, name the rule it broke. |
| `PublicProjects::MauritiusNationalIdentityCardNumber.valid?(value) -> true or false` | Check a value when only yes or no matters. |
| `PublicProjects::MauritiusNationalIdentityCardNumber.compact(value) -> String` | The normalized form that is validated and stored. |
| `PublicProjects::MauritiusNationalIdentityCardNumber.describe(kind) -> String` | A fixed description of an error kind. |
| `PublicProjects::MauritiusNationalIdentityCardNumber::Identifier` | A validated, frozen value: `.parse(value)` or `.new(value)` (raise `Error`), `.try_parse(value)` (returns `nil`), `#value`, `#to_s`; `==`, `eql?`, `hash` and `<=>` use the compact form. |
| `PublicProjects::MauritiusNationalIdentityCardNumber::Error` | Raised by `parse`; `#kind` names the rule (`:characters`, `:length`, `:checksum`, `:date`, `:structure`). Subclass of `ArgumentError`. |
| `PublicProjects::MauritiusNationalIdentityCardNumber::KINDS` | The five error kinds, in order. |

A value that is not a `String` is a programming error, not invalid data: every function raises `TypeError` for it. Input is read as UTF-8: a string in another encoding is converted, and invalid bytes never raise (they are reported as `:characters` like any other character outside the scheme). Full documentation is in the YARD comments (`yard doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the YARD documentation comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Warning-free under `ruby -w`; frozen string literals; ASCII-only character tests (explicit ranges such as `[0-9]`, never `[[:digit:]]`, which accepts other scripts), as the Rust crate's byte tests.
- **Same as Rust.** Results match the Rust crate `mauritius-national-identity-card-number` for every input.

## Privacy and security

A national identifier is personal data, and in many countries a sensitive one. Validate it where
it is entered; store it only where it is needed; keep it out of logs, URLs, analytics and error
messages. This package never logs, stores or transmits anything, and its errors carry no part
of the input.

## Limitations

- A valid value is well formed, not necessarily issued, current or belonging to the person who
  presents it. Only the issuing authority can confirm that.
- Only published rules are applied. The check digit is verified.
- Rules follow the scheme as documented in the references below; issuing practice can change.

## Development

```sh
rake test               # unit tests, worked examples and the README examples
ruby -wc lib/**/*.rb     # syntax and warnings
gem build *.gemspec
```

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- [Specification](spec/index.md)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
