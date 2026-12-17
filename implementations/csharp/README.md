# PublicProjects.MauritiusNationalIdentityCardNumber

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) — in C#.

- No runtime dependencies.
- One function to check a value, one type to carry a checked value.
- Every error names the rule that failed.
- Rules and worked examples are written down in a [specification](spec/index.md).
- The C# twin of the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust): same rules, same results.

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
dotnet add package PublicProjects.MauritiusNationalIdentityCardNumber
```

The package targets .NET 8 or later. Everything is in the `PublicProjects` namespace, under names unique to this identifier, so it can be used alongside the other identifier packages of this family.

## Quick start

```csharp
using PublicProjects;

// A well-formed value passes.
MauritiusNationalIdentityCardNumber.Validate("J0101801234565"); // null
MauritiusNationalIdentityCardNumber.IsValid("J0101801234565"); // true

// A malformed value fails with the rule it broke.
MauritiusNationalIdentityCardNumber.Validate("\u00a70101801234565"); // MauritiusNationalIdentityCardNumberError.Characters
```

## Tutorial

### 1. Validate what the user typed

```csharp
using PublicProjects;
using Xunit;

var typed = "J0101801234565";
if (MauritiusNationalIdentityCardNumber.Validate(typed) is null)
{
    // Accept the value.
}
Assert.True(MauritiusNationalIdentityCardNumber.IsValid(typed));
```

### 2. Tell the user what is wrong

```csharp
using PublicProjects;
using Xunit;

static string Message(MauritiusNationalIdentityCardNumberError error) => error switch
{
        MauritiusNationalIdentityCardNumberError.Characters => "This number contains characters that are not allowed.",
        MauritiusNationalIdentityCardNumberError.Length => "This number has the wrong number of characters.",
        MauritiusNationalIdentityCardNumberError.Checksum => "This number looks mistyped: its check digit does not match.",
        MauritiusNationalIdentityCardNumberError.Date => "The date of birth in this number is not a real date.",
        MauritiusNationalIdentityCardNumberError.Structure => "This number does not follow the issuing rules.",
    _ => "This number is not valid.",
};

var error = MauritiusNationalIdentityCardNumber.Validate("\u00a70101801234565");
Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
```

### 3. Keep the validated value

```csharp
using PublicProjects;
using Xunit;

static string Record(MauritiusNationalIdentityCardNumber id) => $"stored {id.Value.Length} characters";

var id = MauritiusNationalIdentityCardNumber.Parse("J0101801234565");
Assert.Equal("J0101801234565", id.Value);
Assert.Equal("stored 14 characters", Record(id));
```

### 4. Normalize before storing

```csharp
using PublicProjects;
using Xunit;

Assert.Equal("J0101801234565", MauritiusNationalIdentityCardNumber.Compact("J0101801234565"));
```

### 5. Check many values at once

```csharp
using PublicProjects;
using Xunit;

string[] inputs = ["J0101801234565", "\u00a70101801234565", ""];
var accepted = inputs.Where(MauritiusNationalIdentityCardNumber.IsValid).ToArray();
Assert.Equal(new[] { "J0101801234565" }, accepted);

var problems = inputs.Select(MauritiusNationalIdentityCardNumber.Validate).Where(error => error is not null).ToArray();
Assert.Equal(2, problems.Length);
```

### 6. Catch an invalid value

```csharp
using PublicProjects;
using Xunit;

var thrown = Assert.Throws<MauritiusNationalIdentityCardNumberException>(() => MauritiusNationalIdentityCardNumber.Parse("\u00a70101801234565"));
Assert.Equal(MauritiusNationalIdentityCardNumberError.Characters, thrown.Error);
Assert.False(MauritiusNationalIdentityCardNumber.TryParse("\u00a70101801234565", out _));
```

## Examples

Every row below is a test in this package.

| Input | Result |
|---|---|
| `J0101801234565` | `null` |
| `J0101801234566` | `MauritiusNationalIdentityCardNumberError.Checksum` |
| `J3201801234565` | `MauritiusNationalIdentityCardNumberError.Date` |
| `J010180123456` | `MauritiusNationalIdentityCardNumberError.Length` |
| `00101801234565` | `MauritiusNationalIdentityCardNumberError.Structure` |
| `§0101801234565` | `MauritiusNationalIdentityCardNumberError.Characters` |

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Validation rules

Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The rules run in order, and the first one broken is reported:

| Kind | Meaning for this identifier | Example input |
|---|---|---|
| `MauritiusNationalIdentityCardNumberError.Characters` | a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol | `§0101801234565` |
| `MauritiusNationalIdentityCardNumberError.Length` | too few or too many characters once separators are removed | `J010180123456` |
| `MauritiusNationalIdentityCardNumberError.Structure` | a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued | `00101801234565` |
| `MauritiusNationalIdentityCardNumberError.Date` | the embedded date of birth is not a real calendar date | `J3201801234565` |
| `MauritiusNationalIdentityCardNumberError.Checksum` | the check digit or check letter does not match the rest of the number, which usually means a typing mistake | `J0101801234566` |

Nothing is repaired: a value is never trimmed, padded, re-cased or guessed. A value that breaks a
rule is reported, so the person who typed it can correct it.

## API

| Item | Purpose |
|---|---|
| `MauritiusNationalIdentityCardNumber.Validate(string) : MauritiusNationalIdentityCardNumberError?` | Check a value; on failure, name the rule it broke. |
| `MauritiusNationalIdentityCardNumber.IsValid(string?) : bool` | Check a value when only yes or no matters. |
| `MauritiusNationalIdentityCardNumber.Compact(string) : string` | The normalized form that is validated and stored. |
| `MauritiusNationalIdentityCardNumber` | A validated value: `Parse` (throws), `TryParse`, `Value`, `ToString`, equality; implements `IParsable`. |
| `MauritiusNationalIdentityCardNumberError` | `Characters`, `Length`, `Checksum`, `Date`, `Structure`. |
| `MauritiusNationalIdentityCardNumber.Describe(MauritiusNationalIdentityCardNumberError) : string` | A fixed description of each error kind. |
| `MauritiusNationalIdentityCardNumberException` | Thrown by `Parse`; `Error` names the rule. Extends `FormatException`. |

A null string is a programming error, not invalid data: `Validate`, `Compact` and `Parse` throw `ArgumentNullException`, while `IsValid` and `TryParse` return false. Full documentation is in the XML documentation comments.

## Design

- **Specification first.** [spec/index.md](spec/index.md) is the contract. A change to a rule
  changes the spec, the code, the XML documentation and the tests together.
- **Report, never repair.** Invalid input is reported, not corrected.
- **Total.** Validation returns for every string, including empty strings and any Unicode. A
  test feeds it multi-byte characters at every position.
- **Standalone.** No runtime dependencies, and no code shared with the other identifier
  packages in its family: it carries its own copy of every helper it uses.
- **Strict.** Nullable reference types, warnings as errors, and the recommended .NET analyzers; trimming- and AOT-compatible.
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
dotnet test     # unit tests, worked examples and the README examples
dotnet pack -c Release
```

## References

- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
- [Specification](spec/index.md)
- Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
  and validator this package follows.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](LICENSE.md).
