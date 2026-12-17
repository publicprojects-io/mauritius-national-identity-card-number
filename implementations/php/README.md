# mauritius-national-identity-card-number-with-php

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) — in PHP.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The PHP twin of the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust): same rules, same results.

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
composer require publicprojects/mauritius-national-identity-card-number-with-php
```

The package needs PHP 8.1 or later and no extension beyond the core. Its namespace is `PublicProjects\MauritiusNationalIdentityCardNumber`, so it can be used alongside the other identifier packages of this family.

## Quick start

```php
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;

// A well-formed value passes.
MauritiusNationalIdentityCardNumber::validate('J0101801234565'); // null
MauritiusNationalIdentityCardNumber::isValid('J0101801234565'); // true

// A malformed value fails with the rule it broke.
MauritiusNationalIdentityCardNumber::validate('§0101801234565'); // ErrorKind::Characters
```

## Tutorial

### 1. Validate what the user typed

```php
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;

$typed = 'J0101801234565';
if (MauritiusNationalIdentityCardNumber::validate($typed) === null) {
    // Accept the value.
    echo "accepted\n";
}

// Prints:
// accepted
```

### 2. Tell the user what is wrong

```php
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;
use PublicProjects\MauritiusNationalIdentityCardNumber\ErrorKind;

$message = fn (ErrorKind $error): string => match ($error) {
    ErrorKind::Characters => 'This number contains characters that are not allowed.',
    ErrorKind::Length => 'This number has the wrong number of characters.',
    ErrorKind::Checksum => 'This number looks mistyped: its check digit does not match.',
    ErrorKind::Date => 'The date of birth in this number is not a real date.',
    ErrorKind::Structure => 'This number does not follow the issuing rules.',
};

$error = MauritiusNationalIdentityCardNumber::validate('§0101801234565');
if ($error !== null) {
    echo $message($error), "\n";
}

// Prints:
// This number contains characters that are not allowed.
```

### 3. Keep the validated value

```php
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;

$id = MauritiusNationalIdentityCardNumber::parse('J0101801234565');
echo $id, "\n";
echo 'stored ', strlen($id->value()), " characters\n";

// Prints:
// J0101801234565
// stored 14 characters
```

### 4. Normalize before storing

```php
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;

echo MauritiusNationalIdentityCardNumber::compact('J0101801234565'), "\n";

// Prints:
// J0101801234565
```

### 5. Check many values at once

```php
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;

$inputs = ['J0101801234565', '§0101801234565', ''];
$accepted = array_values(array_filter($inputs, MauritiusNationalIdentityCardNumber::isValid(...)));
$problems = count($inputs) - count($accepted);
echo count($accepted), ' ', $problems, "\n";

// Prints:
// 1 2
```

### 6. Catch an invalid value

```php
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;
use PublicProjects\MauritiusNationalIdentityCardNumber\IdentifierException;

try {
    MauritiusNationalIdentityCardNumber::parse('§0101801234565');
} catch (IdentifierException $e) {
    echo $e->kind()->name, "\n";
    echo $e->getMessage(), "\n";
}
echo MauritiusNationalIdentityCardNumber::tryParse('§0101801234565') === null ? 'null' : 'parsed', "\n";

// Prints:
// Characters
// characters that cannot appear in this identifier
// null
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `J0101801234565` | `null` |
| `J0101801234566` | `ErrorKind::Checksum` |
| `J3201801234565` | `ErrorKind::Date` |
| `J010180123456` | `ErrorKind::Length` |
| `00101801234565` | `ErrorKind::Structure` |
| `§0101801234565` | `ErrorKind::Characters` |

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Validation rules

Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind::Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§0101801234565` |
| `ErrorKind::Length` | too few or too many characters once separators are removed | `J010180123456` |
| `ErrorKind::Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00101801234565` |
| `ErrorKind::Date` | the embedded date of birth is not a real calendar date | `J3201801234565` |
| `ErrorKind::Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `J0101801234566` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `MauritiusNationalIdentityCardNumber::validate(string $value): ?ErrorKind` | Check a value; on failure, name the rule it broke. |
| `MauritiusNationalIdentityCardNumber::isValid(string $value): bool` | Check a value when only yes or no matters. |
| `MauritiusNationalIdentityCardNumber::compact(string $value): string` | The normalized form that is validated and stored. |
| `MauritiusNationalIdentityCardNumber` | A validated value: `parse` (throws), `tryParse` (returns `null`), `value`, `__toString`, `equals`, `jsonSerialize`. |
| `ErrorKind` | A string-backed enum: `Characters`, `Length`, `Checksum`, `Date`, `Structure`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `InvalidArgumentException`. |

Every method takes a `string` under `declare(strict_types=1)`; a non-string is a `TypeError`, not invalid data. Full documentation is in the PHPDoc comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the PHPDoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** `declare(strict_types=1)` in every file; checked by PHPStan at its highest level; the class is final and immutable.
- **Bytes, like Rust.** PHP strings are bytes, as Rust's are, so the validator reads them byte by byte with ASCII-only tests; no `mbstring` needed.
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
composer install
vendor/bin/phpunit   # unit tests, worked examples and the README examples
```

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- [Specification](spec/index.md)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
