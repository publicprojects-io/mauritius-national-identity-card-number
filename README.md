# National Identity Card Number (Mauritius)

Validate the **National Identity Card Number** of **Mauritius** — National Identity Card Number (Maurice / Mauritius) across
15 programming languages, backed by a single language-neutral specification.

## At a glance

| | |
|---|---|
| Country | Mauritius (Maurice / Mauritius), ISO 3166 code `MU` |
| Identifier | National Identity Card Number |
| Native name | National Identity Card Number |
| Example | `J0101801234565` (compact form `J0101801234565`) |
| Check digit | yes, verified by every package |
| Error kinds reported | `Characters`, `Length`, `Structure`, `Date`, `Checksum` |

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

**Where to find it:** Printed on the National Identity Card, and given at birth registration.

## Format and validation rules

**Format:** Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

**Rules:** Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

Validation is not verification: a valid value is well formed, not proof that the identifier was
issued or belongs to a particular person.

## Specification

- [Language-neutral specification](../specifications/mauritius-national-identity-card-number-with-specifications/spec/index.md)
- [Algorithm (pseudocode)](../specifications/mauritius-national-identity-card-number-with-specifications/spec/algorithm.md)
- [Test vectors (JSON)](../specifications/mauritius-national-identity-card-number-with-specifications/test-vectors.json)
- [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)

## Implementations

Every package is standalone, has zero runtime dependencies, and agrees with the Rust reference
crate on every input:

| Language | Package | Documentation | Package spec |
|---|---|---|---|
| C | [`mauritius-national-identity-card-number-c`](mauritius-national-identity-card-number-c/) | [README](mauritius-national-identity-card-number-c/README.md) | [spec](mauritius-national-identity-card-number-c/spec/index.md) |
| C++ | [`mauritius-national-identity-card-number-cpp`](mauritius-national-identity-card-number-cpp/) | [README](mauritius-national-identity-card-number-cpp/README.md) | [spec](mauritius-national-identity-card-number-cpp/spec/index.md) |
| C# | [`mauritius-national-identity-card-number-csharp`](mauritius-national-identity-card-number-csharp/) | [README](mauritius-national-identity-card-number-csharp/README.md) | [spec](mauritius-national-identity-card-number-csharp/spec/index.md) |
| Elixir | [`mauritius-national-identity-card-number-elixir`](mauritius-national-identity-card-number-elixir/) | [README](mauritius-national-identity-card-number-elixir/README.md) | [spec](mauritius-national-identity-card-number-elixir/spec/index.md) |
| Go | [`mauritius-national-identity-card-number-go`](mauritius-national-identity-card-number-go/) | [README](mauritius-national-identity-card-number-go/README.md) | [spec](mauritius-national-identity-card-number-go/spec/index.md) |
| Java | [`mauritius-national-identity-card-number-java`](mauritius-national-identity-card-number-java/) | [README](mauritius-national-identity-card-number-java/README.md) | [spec](mauritius-national-identity-card-number-java/spec/index.md) |
| JavaScript | [`mauritius-national-identity-card-number-javascript`](mauritius-national-identity-card-number-javascript/) | [README](mauritius-national-identity-card-number-javascript/README.md) | [spec](mauritius-national-identity-card-number-javascript/spec/index.md) |
| Kotlin | [`mauritius-national-identity-card-number-kotlin`](mauritius-national-identity-card-number-kotlin/) | [README](mauritius-national-identity-card-number-kotlin/README.md) | [spec](mauritius-national-identity-card-number-kotlin/spec/index.md) |
| PHP | [`mauritius-national-identity-card-number-php`](mauritius-national-identity-card-number-php/) | [README](mauritius-national-identity-card-number-php/README.md) | [spec](mauritius-national-identity-card-number-php/spec/index.md) |
| Python | [`mauritius-national-identity-card-number-python`](mauritius-national-identity-card-number-python/) | [README](mauritius-national-identity-card-number-python/README.md) | [spec](mauritius-national-identity-card-number-python/spec/index.md) |
| Ruby | [`mauritius-national-identity-card-number-ruby`](mauritius-national-identity-card-number-ruby/) | [README](mauritius-national-identity-card-number-ruby/README.md) | [spec](mauritius-national-identity-card-number-ruby/spec/index.md) |
| Rust | [`mauritius-national-identity-card-number-rust`](mauritius-national-identity-card-number-rust/) | [README](mauritius-national-identity-card-number-rust/README.md) | [spec](mauritius-national-identity-card-number-rust/spec/index.md) |
| Swift | [`mauritius-national-identity-card-number-swift`](mauritius-national-identity-card-number-swift/) | [README](mauritius-national-identity-card-number-swift/README.md) | [spec](mauritius-national-identity-card-number-swift/spec/index.md) |
| TypeScript | [`mauritius-national-identity-card-number-typescript`](mauritius-national-identity-card-number-typescript/) | [README](mauritius-national-identity-card-number-typescript/README.md) | [spec](mauritius-national-identity-card-number-typescript/spec/index.md) |
| Zig | [`mauritius-national-identity-card-number-zig`](mauritius-national-identity-card-number-zig/) | [README](mauritius-national-identity-card-number-zig/README.md) | [spec](mauritius-national-identity-card-number-zig/spec/index.md) |

## Privacy and security

A national identifier is personal data. Validate it at the point of entry, store it only where
needed, and keep it out of logs, URLs, analytics, and error messages. None of these packages log,
store, or transmit input, and their errors carry no part of the rejected value.

## License

MIT, Apache-2.0, BSD-3-Clause, GPL-2.0-only, GPL-3.0-only, OGL-UK-3.0, CC-BY-SA-4.0; see [LICENSE.md](../LICENSE.md).
