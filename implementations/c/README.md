# mauritius-national-identity-card-number-with-c

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) — in C.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C twin of the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust): same rules, same results.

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

Copy `include/mauritius_national_identity_card_number.h` and `src/mauritius_national_identity_card_number.c` into your project, or build the static library:

```sh
make            # build/libmauritius_national_identity_card_number.a
make test       # unit tests, worked examples, README examples, and a sanitizer run
```

or with CMake:

```sh
cmake -S . -B build/cmake && cmake --build build/cmake && ctest --test-dir build/cmake
```

The library needs a C11 compiler and nothing else: no allocation in the common case, no global state, no locale. Include it as `#include "mauritius_national_identity_card_number.h"`.

## Quick start

```c
#include "mauritius_national_identity_card_number.h"

/* A well-formed value passes. */
mauritius_national_identity_card_number_validate("J0101801234565"); /* MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK */
mauritius_national_identity_card_number_is_valid("J0101801234565"); /* true */

/* A malformed value fails with the rule it broke. */
mauritius_national_identity_card_number_validate("§0101801234565"); /* MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS */
```

## Tutorial

### 1. Validate what the user typed

```c
#include <assert.h>
#include "mauritius_national_identity_card_number.h"

void example_validate(void) {
    const char *typed = "J0101801234565";
    if (mauritius_national_identity_card_number_validate(typed) == MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK) {
        /* Accept the value. */
    }
    assert(mauritius_national_identity_card_number_is_valid(typed));
}
```

### 2. Tell the user what is wrong

```c
#include <assert.h>
#include <string.h>
#include "mauritius_national_identity_card_number.h"

static const char *message(mauritius_national_identity_card_number_result result) {
    switch (result) {
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK:
        return "";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS:
        return "This number contains characters that are not allowed.";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH:
        return "This number has the wrong number of characters.";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM:
        return "This number looks mistyped: its check digit does not match.";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE:
        return "The date of birth in this number is not a real date.";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE:
        return "This number does not follow the issuing rules.";
    }
    return "This number is not valid.";
}

void example_message(void) {
    assert(strcmp(message(mauritius_national_identity_card_number_validate("§0101801234565")), "This number contains characters that are not allowed.") == 0);
}
```

### 3. Keep the validated value

```c
#include <assert.h>
#include <string.h>
#include "mauritius_national_identity_card_number.h"

void example_parse(void) {
    mauritius_national_identity_card_number_value id;
    if (mauritius_national_identity_card_number_parse("J0101801234565", &id) == MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK) {
        /* id.compact holds the compact form, ready to store. */
        assert(strcmp(id.compact, "J0101801234565") == 0);
    }
}
```

### 4. Normalize before storing

```c
#include <assert.h>
#include <string.h>
#include "mauritius_national_identity_card_number.h"

void example_compact(void) {
    char out[64];
    /* Returns the length the compact form needs, like snprintf. */
    size_t needed = mauritius_national_identity_card_number_compact("J0101801234565", out, sizeof out);
    assert(needed < sizeof out);
    assert(strcmp(out, "J0101801234565") == 0);
}
```

### 5. Check many values at once

```c
#include <assert.h>
#include "mauritius_national_identity_card_number.h"

void example_many(void) {
    const char *inputs[] = {"J0101801234565", "§0101801234565", ""};
    size_t accepted = 0;
    size_t problems = 0;
    for (size_t i = 0; i < sizeof inputs / sizeof inputs[0]; i++) {
        if (mauritius_national_identity_card_number_is_valid(inputs[i])) {
            accepted++;
        } else {
            problems++;
        }
    }
    assert(accepted == 1 && problems == 2);
}
```

### 6. Describe an invalid value

```c
#include <assert.h>
#include <string.h>
#include "mauritius_national_identity_card_number.h"

void example_describe(void) {
    mauritius_national_identity_card_number_result result = mauritius_national_identity_card_number_validate("§0101801234565");
    assert(result == MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS);
    /* The description names the rule; it never contains any part of the input. */
    assert(strcmp(mauritius_national_identity_card_number_describe(result), "characters that cannot appear in this identifier") == 0);
}
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `J0101801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK` |
| `J0101801234566` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM` |
| `J3201801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE` |
| `J010180123456` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH` |
| `00101801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE` |
| `§0101801234565` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS` |

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Validation rules

Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§0101801234565` |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH` | too few or too many characters once separators are removed | `J010180123456` |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00101801234565` |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE` | the embedded date of birth is not a real calendar date | `J3201801234565` |
| `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `J0101801234566` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `mauritius_national_identity_card_number_result mauritius_national_identity_card_number_validate(const char *value)` | Check a value: `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK`, or the kind of the first rule it broke. |
| `bool mauritius_national_identity_card_number_is_valid(const char *value)` | Check a value when only yes or no matters. |
| `size_t mauritius_national_identity_card_number_compact(const char *value, char *out, size_t out_size)` | Write the normalized form that is validated and stored; returns the length it needs, like `snprintf`. |
| `mauritius_national_identity_card_number_validate_n`, `mauritius_national_identity_card_number_is_valid_n`, `mauritius_national_identity_card_number_compact_n` | The same, for a string given by pointer and length (which may hold NUL bytes). |
| `mauritius_national_identity_card_number_result mauritius_national_identity_card_number_parse(const char *value, mauritius_national_identity_card_number_value *out)` | Validate and keep the compact form in a `mauritius_national_identity_card_number_value`. |
| `const char *mauritius_national_identity_card_number_describe(mauritius_national_identity_card_number_result result)` | A short description of the rule, which never contains any part of the input. |
| `mauritius_national_identity_card_number_result` | `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK` (0), `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS`, `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH`, `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM`, `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE`, `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE`. |

Every function is total over NUL-terminated strings, of any length and any bytes, and never reads or writes out of bounds. A `NULL` value is rejected as `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS` (and compacts to the empty string). Every public symbol starts with `mauritius_national_identity_card_number_` or `MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_`, so this library links together with the other libraries of its family. Full documentation is in the Doxygen comments of `include/mauritius_national_identity_card_number.h`.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Doxygen comments and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Built with `-std=c11 -Wall -Wextra -Wpedantic -Werror -Wconversion -Wsign-conversion`, and tested under AddressSanitizer and UndefinedBehaviorSanitizer; byte-level ASCII tests, as the Rust crate's.
- **No allocation in the common case.** The compact form is built in a 256-byte stack buffer; only a compact form longer than that (far beyond any identifier) is built on the heap, so even a very long string gets exactly the Rust crate's answer.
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
make test    # unit tests, worked examples, README examples, sanitizer run
make clean
```

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- [Specification](spec/index.md)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
