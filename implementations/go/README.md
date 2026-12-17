# mauritius-national-identity-card-number-with-go

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) — in Go.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Go twin of the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust): same rules, same results.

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
go get github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go
```

The module needs Go 1.22 or later. Import it as `mauritius_national_identity_card_number "github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go"`.

## Quick start

```go
// A well-formed value passes.
mauritius_national_identity_card_number.Validate("J0101801234565") // nil
mauritius_national_identity_card_number.IsValid("J0101801234565") // true

// A malformed value fails with the rule it broke.
errors.Is(mauritius_national_identity_card_number.Validate("§0101801234565"), mauritius_national_identity_card_number.Characters) // true
```

## Tutorial

### 1. Validate what the user typed

```go
package main

import (
	"fmt"

	mauritius_national_identity_card_number "github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go"
)

func main() {
	typed := "J0101801234565"
	if err := mauritius_national_identity_card_number.Validate(typed); err == nil {
		// Accept the value.
		fmt.Println("accepted")
	}
	// Output:
	// accepted
}
```

### 2. Tell the user what is wrong

```go
package main

import (
	"errors"
	"fmt"

	mauritius_national_identity_card_number "github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go"
)

func main() {
	message := func(err error) string {
		switch {
		case errors.Is(err, mauritius_national_identity_card_number.Characters):
			return "This number contains characters that are not allowed."
		case errors.Is(err, mauritius_national_identity_card_number.Length):
			return "This number has the wrong number of characters."
		case errors.Is(err, mauritius_national_identity_card_number.Checksum):
			return "This number looks mistyped: its check digit does not match."
		case errors.Is(err, mauritius_national_identity_card_number.Date):
			return "The date of birth in this number is not a real date."
		case errors.Is(err, mauritius_national_identity_card_number.Structure):
			return "This number does not follow the issuing rules."
		}
		return "This number is not valid."
	}

	fmt.Println(message(mauritius_national_identity_card_number.Validate("§0101801234565")))
	// Output:
	// This number contains characters that are not allowed.
}
```

### 3. Keep the validated value

```go
package main

import (
	"fmt"

	mauritius_national_identity_card_number "github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go"
)

func main() {
	id, err := mauritius_national_identity_card_number.Parse("J0101801234565")
	if err != nil {
		panic(err)
	}
	fmt.Println(id)
	fmt.Printf("stored %d characters\n", len(id.String()))
	// Output:
	// J0101801234565
	// stored 14 characters
}
```

### 4. Normalize before storing

```go
package main

import (
	"fmt"

	mauritius_national_identity_card_number "github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go"
)

func main() {
	fmt.Println(mauritius_national_identity_card_number.Compact("J0101801234565"))
	// Output:
	// J0101801234565
}
```

### 5. Check many values at once

```go
package main

import (
	"fmt"

	mauritius_national_identity_card_number "github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go"
)

func main() {
	inputs := []string{"J0101801234565", "§0101801234565", ""}
	var accepted []string
	problems := 0
	for _, value := range inputs {
		if mauritius_national_identity_card_number.IsValid(value) {
			accepted = append(accepted, value)
		} else {
			problems++
		}
	}
	fmt.Println(len(accepted), problems)
	// Output:
	// 1 2
}
```

### 6. Catch an invalid value

```go
package main

import (
	"errors"
	"fmt"

	mauritius_national_identity_card_number "github.com/publicprojects-io/mauritius-national-identity-card-number/implementations/go"
)

func main() {
	_, err := mauritius_national_identity_card_number.Parse("§0101801234565")
	var kind mauritius_national_identity_card_number.ErrorKind
	fmt.Println(errors.As(err, &kind), kind == mauritius_national_identity_card_number.Characters)
	fmt.Println(err)
	// Output:
	// true true
	// characters that cannot appear in this identifier
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `J0101801234565` | `nil` |
| `J0101801234566` | `mauritius_national_identity_card_number.Checksum` |
| `J3201801234565` | `mauritius_national_identity_card_number.Date` |
| `J010180123456` | `mauritius_national_identity_card_number.Length` |
| `00101801234565` | `mauritius_national_identity_card_number.Structure` |
| `§0101801234565` | `mauritius_national_identity_card_number.Characters` |

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Validation rules

Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§0101801234565` |
| `Length` | too few or too many characters once separators are removed | `J010180123456` |
| `Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00101801234565` |
| `Date` | the embedded date of birth is not a real calendar date | `J3201801234565` |
| `Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `J0101801234566` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `Validate(value string) error` | Check a value; on failure, return the `ErrorKind` of the rule it broke. |
| `IsValid(value string) bool` | Check a value when only yes or no matters. |
| `Compact(value string) string` | The normalized form that is validated and stored. |
| `MauritiusNationalIdentityCardNumber` | A validated value: `Parse` (returns an error), `String`, `MarshalText`, `UnmarshalText`; comparable with `==`. |
| `ErrorKind` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`; implements `error`, so `errors.Is` and `errors.As` work. |

Every exported function is total over strings: none panics. Full documentation is in the Go doc comments (`go doc`).

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Go doc comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `go vet` clean; byte-level ASCII tests, as the Rust crate's.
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
go test ./...   # unit tests, worked examples and the README examples
go vet ./...
```

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- [Specification](spec/index.md)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
