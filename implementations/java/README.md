# mauritius-national-identity-card-number-with-java

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) — in Java.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The Java twin of the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust): same rules, same results.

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

Maven:

```xml
<dependency>
  <groupId>io.publicprojects</groupId>
  <artifactId>mauritius-national-identity-card-number-with-java</artifactId>
  <version>0.1.1</version>
</dependency>
```

Gradle:

```kotlin
implementation("io.publicprojects:mauritius-national-identity-card-number-with-java:0.1.1")
```

The package needs Java 17 or later. Its Java package is `io.publicprojects.mauritius_national_identity_card_number` (the JPMS module has the same name), so it can be used alongside the other identifier packages of this family.

## Quick start

```java
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber;

// A well-formed value passes.
MauritiusNationalIdentityCardNumber.validate("J0101801234565"); // Optional.empty
MauritiusNationalIdentityCardNumber.isValid("J0101801234565"); // true

// A malformed value fails with the rule it broke.
MauritiusNationalIdentityCardNumber.validate("\u00a70101801234565"); // Optional[CHARACTERS]
```

## Tutorial

### 1. Validate what the user typed

```java
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber;
import io.publicprojects.mauritius_national_identity_card_number.ErrorKind;
import io.publicprojects.mauritius_national_identity_card_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

String typed = "J0101801234565";
if (MauritiusNationalIdentityCardNumber.validate(typed).isEmpty()) {
    // Accept the value.
}
assertTrue(MauritiusNationalIdentityCardNumber.isValid(typed));
```

### 2. Tell the user what is wrong

```java
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber;
import io.publicprojects.mauritius_national_identity_card_number.ErrorKind;
import io.publicprojects.mauritius_national_identity_card_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
        case CHARACTERS -> "This number contains characters that are not allowed.";
        case LENGTH -> "This number has the wrong number of characters.";
        case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
        case DATE -> "The date of birth in this number is not a real date.";
        case STRUCTURE -> "This number does not follow the issuing rules.";
};

Optional<ErrorKind> error = MauritiusNationalIdentityCardNumber.validate("\u00a70101801234565");
assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
```

### 3. Keep the validated value

```java
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber;
import io.publicprojects.mauritius_national_identity_card_number.ErrorKind;
import io.publicprojects.mauritius_national_identity_card_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

MauritiusNationalIdentityCardNumber id = MauritiusNationalIdentityCardNumber.parse("J0101801234565");
assertEquals("J0101801234565", id.value());
assertEquals("stored 14 characters", "stored " + id.value().length() + " characters");
```

### 4. Normalize before storing

```java
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber;
import io.publicprojects.mauritius_national_identity_card_number.ErrorKind;
import io.publicprojects.mauritius_national_identity_card_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

assertEquals("J0101801234565", MauritiusNationalIdentityCardNumber.compact("J0101801234565"));
```

### 5. Check many values at once

```java
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber;
import io.publicprojects.mauritius_national_identity_card_number.ErrorKind;
import io.publicprojects.mauritius_national_identity_card_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

List<String> inputs = List.of("J0101801234565", "\u00a70101801234565", "");
List<String> accepted = inputs.stream().filter(MauritiusNationalIdentityCardNumber::isValid).toList();
assertEquals(List.of("J0101801234565"), accepted);

long problems = inputs.stream().map(MauritiusNationalIdentityCardNumber::validate).filter(Optional::isPresent).count();
assertEquals(2, problems);
```

### 6. Catch an invalid value

```java
import io.publicprojects.mauritius_national_identity_card_number.MauritiusNationalIdentityCardNumber;
import io.publicprojects.mauritius_national_identity_card_number.ErrorKind;
import io.publicprojects.mauritius_national_identity_card_number.IdentifierException;
import java.util.List;
import java.util.Optional;
import static org.junit.jupiter.api.Assertions.*;

IdentifierException thrown = assertThrows(IdentifierException.class, () -> MauritiusNationalIdentityCardNumber.parse("\u00a70101801234565"));
assertEquals(ErrorKind.CHARACTERS, thrown.kind());
assertTrue(MauritiusNationalIdentityCardNumber.tryParse("\u00a70101801234565").isEmpty());
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `J0101801234565` | `Optional.empty()` |
| `J0101801234566` | `Optional.of(ErrorKind.CHECKSUM)` |
| `J3201801234565` | `Optional.of(ErrorKind.DATE)` |
| `J010180123456` | `Optional.of(ErrorKind.LENGTH)` |
| `00101801234565` | `Optional.of(ErrorKind.STRUCTURE)` |
| `§0101801234565` | `Optional.of(ErrorKind.CHARACTERS)` |

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Validation rules

Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `ErrorKind.CHARACTERS` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§0101801234565` |
| `ErrorKind.LENGTH` | too few or too many characters once separators are removed | `J010180123456` |
| `ErrorKind.STRUCTURE` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00101801234565` |
| `ErrorKind.DATE` | the embedded date of birth is not a real calendar date | `J3201801234565` |
| `ErrorKind.CHECKSUM` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `J0101801234566` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `MauritiusNationalIdentityCardNumber.validate(String) : Optional<ErrorKind>` | Check a value; on failure, name the rule it broke. |
| `MauritiusNationalIdentityCardNumber.isValid(String) : boolean` | Check a value when only yes or no matters. |
| `MauritiusNationalIdentityCardNumber.compact(String) : String` | The normalized form that is validated and stored. |
| `MauritiusNationalIdentityCardNumber` | A validated value: `parse` (throws), `tryParse` (returns `Optional`), `value`, `toString`, `equals`, `hashCode`, `compareTo`. |
| `ErrorKind` | `CHARACTERS`, `LENGTH`, `CHECKSUM`, `DATE`, `STRUCTURE`; `description()` gives a fixed description. |
| `IdentifierException` | Thrown by `parse`; `kind()` names the rule. Extends `IllegalArgumentException`. |

A null string is a programming error, not invalid data: every method throws `NullPointerException` for it. Full documentation is in the Javadoc.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the Javadoc and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Compiled with `-Xlint:all -Werror`; the class is final and immutable.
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
mvn verify        # compile with all lint warnings as errors, then run the tests
mvn javadoc:javadoc
```

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- [Specification](spec/index.md)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
