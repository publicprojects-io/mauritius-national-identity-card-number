//! # National Identity Card Number — Mauritius
//!
//! Validate the National Identity Card Number of Mauritius.
//!
//! Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a
//! six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum
//! each of the first thirteen characters' positions in that alphabet times the weights 14 down to
//! 2, and take the character at (17 - sum) modulo 17.
//!
//! **Where to find it:** Printed on the National Identity Card, and given at birth registration.
//!
//! |  |  |
//! |---|---|
//! | Country | Mauritius (Maurice / Mauritius), ISO 3166 code `MU` |
//! | Identifier | National Identity Card Number |
//! | Native name | National Identity Card Number |
//! | Check digit | yes, verified by this crate |
//! | Errors this crate can report | [`Error::Characters`], [`Error::Length`], [`Error::Structure`], [`Error::Date`], [`Error::Checksum`] |
//!
//! ## Format
//!
//! Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a
//! six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum
//! each of the first thirteen characters' positions in that alphabet times the weights 14 down to
//! 2, and take the character at (17 - sum) modulo 17.
//!
//! ## Validation rules
//!
//! Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
//! six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
//! positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
//! modulo 17.
//!
//! The rules are tried in order and the first one broken is reported:
//!
//! - [`Error::Characters`]: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
//! - [`Error::Length`]: too few or too many characters once separators are removed.
//! - [`Error::Structure`]: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
//! - [`Error::Date`]: the embedded date of birth is not a real calendar date.
//! - [`Error::Checksum`]: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
//!
//! A string that breaks a rule is invalid data, so it is reported, never repaired: nothing is
//! trimmed to length, padded, re-cased or guessed. A value that passes is well formed; it does not
//! prove that the identifier was issued, or that it belongs to the person presenting it.
//!
//! ## Normalization
//!
//! The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
//! See [`compact`].
//!
//! ## Quick start
//!
//! ```
//! use mauritius_national_identity_card_number::{is_valid, validate, Error};
//!
//! assert_eq!(validate("J0101801234565"), Ok(()));
//! assert!(is_valid("J0101801234565"));
//! assert_eq!(validate("§0101801234565"), Err(Error::Characters));
//! ```
//!
//! ## Handling errors
//!
//! Every [`Error`] variant names the rule that failed, so a form can say exactly what is wrong.
//!
//! ```
//! use mauritius_national_identity_card_number::{validate, Error};
//!
//! match validate("J0101801234565") {
//!     Ok(()) => println!("valid"),
//!     Err(Error::Characters) => println!("characters: {error_text}", error_text = Error::Characters),
//!     Err(Error::Length) => println!("length: {error_text}", error_text = Error::Length),
//!     Err(Error::Structure) => println!("structure: {error_text}", error_text = Error::Structure),
//!     Err(Error::Date) => println!("date: {error_text}", error_text = Error::Date),
//!     Err(Error::Checksum) => println!("checksum: {error_text}", error_text = Error::Checksum),
//!     Err(other) => println!("invalid: {other}"),
//! }
//! ```
//!
//! ## Keeping a validated value
//!
//! [`MauritiusNationalIdentityCardNumber`] holds an identifier that has passed [`validate`], in its
//! [`compact`] form, so code that
//! receives one never needs to validate it again.
//!
//! ```
//! use mauritius_national_identity_card_number::MauritiusNationalIdentityCardNumber;
//!
//! let id: MauritiusNationalIdentityCardNumber = "J0101801234565".parse()?;
//! assert_eq!(id.as_str(), "J0101801234565");
//! # Ok::<(), mauritius_national_identity_card_number::Error>(())
//! ```
//!
//! ## Worked examples
//!
//! ```
//! use mauritius_national_identity_card_number::{validate, Error};
//!
//! assert_eq!(validate("J0101801234565"), Ok(()));
//! assert_eq!(validate("J0101801234566"), Err(Error::Checksum));
//! assert_eq!(validate("J3201801234565"), Err(Error::Date));
//! assert_eq!(validate("J010180123456"), Err(Error::Length));
//! assert_eq!(validate("00101801234565"), Err(Error::Structure));
//! assert_eq!(validate("§0101801234565"), Err(Error::Characters));
//! ```
//!
//! ## Privacy
//!
//! A national identifier is personal data. Validate it where it is entered, store it only where
//! it is needed, and keep it out of logs, URLs and error messages. This crate never logs, stores or
//! transmits anything; [`Error`] values carry no part of the input.
//!
//! ## Specification
//!
//! The contract this crate implements, with every rule and worked example, is in `spec/index.md`
//! in the crate's source. The spec is the source of truth: a change to a rule changes the spec,
//! the code, this documentation and the tests together.
//!
//! ## References
//!
//! - [python-stdnum: stdnum.mu.nid](https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid)
//! - Lily Design System `mauritius-national-identity-card-number-input` and `mauritius-national-identity-card-number-view` components, whose documented format
//!   and validator this crate follows.
//!
#![forbid(unsafe_code)]
#![deny(missing_docs)]
#![deny(clippy::pedantic)]

use core::fmt;
use core::str::FromStr;

/// Why an identifier failed validation: which rule it broke.
///
/// [`validate`] reports the first rule broken. The variants are the same in every identifier
/// crate of this family, so code that handles several identifiers can treat their errors alike.
/// An `Error` carries no part of the rejected input, so it is safe to log.
///
/// # Examples
///
/// ```
/// use mauritius_national_identity_card_number::{validate, Error};
///
/// let error = validate("§0101801234565").unwrap_err();
/// assert_eq!(error, Error::Characters);
/// assert_eq!(error.to_string(), "characters that cannot appear in this identifier");
/// ```
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub enum Error {
    /// Characters that cannot appear in this identifier. This crate reports it for a character
    /// outside the identifier's alphabet, such as a letter where only digits belong, a lower-case
    /// letter, or a symbol.
    ///
    /// ```
    /// assert_eq!(mauritius_national_identity_card_number::validate("§0101801234565"), Err(mauritius_national_identity_card_number::Error::Characters));
    /// ```
    Characters,

    /// The wrong number of characters. This crate reports it for too few or too many characters
    /// once separators are removed.
    ///
    /// ```
    /// assert_eq!(mauritius_national_identity_card_number::validate("J010180123456"), Err(mauritius_national_identity_card_number::Error::Length));
    /// ```
    Length,

    /// The check digit or check letter does not match. This crate reports it for the check digit or
    /// check letter does not match the rest of the number, which usually means a typing mistake.
    ///
    /// ```
    /// assert_eq!(mauritius_national_identity_card_number::validate("J0101801234566"), Err(mauritius_national_identity_card_number::Error::Checksum));
    /// ```
    Checksum,

    /// An embedded date of birth that is not a real calendar date. This crate reports it for the
    /// embedded date of birth is not a real calendar date.
    ///
    /// ```
    /// assert_eq!(mauritius_national_identity_card_number::validate("J3201801234565"), Err(mauritius_national_identity_card_number::Error::Date));
    /// ```
    Date,

    /// Another structural rule of the scheme (an unassigned prefix, a reserved block, an impossible
    /// serial). This crate reports it for a rule of the scheme is broken, such as an unassigned
    /// prefix, a reserved block, a region code that does not exist, or a serial that is never
    /// issued.
    ///
    /// ```
    /// assert_eq!(mauritius_national_identity_card_number::validate("00101801234565"), Err(mauritius_national_identity_card_number::Error::Structure));
    /// ```
    Structure,
}

/// Writes a short lower-case description of the rule that failed, suitable for a log line or
/// as the basis of a user-facing message.
impl fmt::Display for Error {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(match self {
            Self::Characters => "characters that cannot appear in this identifier",
            Self::Length => "the wrong number of characters",
            Self::Checksum => "the check digit or check letter does not match",
            Self::Date => "an embedded date that is not a real calendar date",
            Self::Structure => "a structural rule of the scheme is broken",
        })
    }
}

/// `Error` is a standard error, so it works with `?`, `Box<dyn std::error::Error>` and error
/// reporting crates.
impl std::error::Error for Error {}

/// Short alias used by the validator below, so that each rule reads `Err(E::Checksum)`.
type E = Error;

/// Validates a National Identity Card Number (Mauritius).
///
/// Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
/// six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
/// positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
/// modulo 17.
///
/// The value is first reduced to its [`compact`] form; the rules then run in order and the
/// first one broken is returned.
///
/// # Arguments
///
/// * `value` — the identifier as typed or stored, with or without separators.
///
/// # Returns
///
/// `Ok(())` when every rule passes. A passing value is well formed; it is not proof that the
/// identifier was issued.
///
/// # Errors
///
/// - [`Error::Characters`]: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
/// - [`Error::Length`]: too few or too many characters once separators are removed.
/// - [`Error::Structure`]: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
/// - [`Error::Date`]: the embedded date of birth is not a real calendar date.
/// - [`Error::Checksum`]: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.
///
/// # Examples
///
/// ```
/// use mauritius_national_identity_card_number::{validate, Error};
///
/// assert_eq!(validate("J0101801234565"), Ok(()));
/// assert_eq!(validate("§0101801234565"), Err(Error::Characters));
/// ```
pub fn validate(value: &str) -> Result<(), Error> {
    // Separators are removed first, then the identifier's own rules run on what remains.
    validate_compact(&compact(value))
}

/// True when [`validate`] accepts the identifier.
///
/// Use it where only a yes or no is needed, such as filtering a list; use [`validate`] when the
/// reason for a rejection matters.
///
/// # Examples
///
/// ```
/// use mauritius_national_identity_card_number::is_valid;
///
/// assert!(is_valid("J0101801234565"));
/// assert!(!is_valid(""));
/// ```
#[must_use]
pub fn is_valid(value: &str) -> bool {
    validate(value).is_ok()
}

/// A National Identity Card Number (Mauritius) that has passed [`validate`], held in its
/// [`compact`] form.
///
/// The only ways to make one are [`MauritiusNationalIdentityCardNumber::parse`], [`str::parse`] and [`TryFrom<&str>`], and each
/// validates first, so holding a `MauritiusNationalIdentityCardNumber` proves the value is well formed. Equality, ordering
/// and hashing use the compact form, so two spellings of the same identifier compare equal.
///
/// # Examples
///
/// ```
/// use mauritius_national_identity_card_number::MauritiusNationalIdentityCardNumber;
///
/// let id: MauritiusNationalIdentityCardNumber = "J0101801234565".parse()?;
/// assert_eq!(id.as_str(), "J0101801234565");
/// assert_eq!(id.to_string(), "J0101801234565");
/// # Ok::<(), mauritius_national_identity_card_number::Error>(())
/// ```
#[derive(Debug, Clone, PartialEq, Eq, Hash, PartialOrd, Ord)]
pub struct MauritiusNationalIdentityCardNumber(String);

impl MauritiusNationalIdentityCardNumber {
    /// Validates the identifier and keeps its [`compact`] form.
    ///
    /// # Errors
    ///
    /// The first rule the identifier breaks, as an [`Error`]; see [`validate`].
    ///
    /// # Examples
    ///
    /// ```
    /// use mauritius_national_identity_card_number::{MauritiusNationalIdentityCardNumber, Error};
    ///
    /// assert!(MauritiusNationalIdentityCardNumber::parse("J0101801234565").is_ok());
    /// assert_eq!(MauritiusNationalIdentityCardNumber::parse("§0101801234565"), Err(Error::Characters));
    /// ```
    pub fn parse(value: &str) -> Result<Self, Error> {
        let normalized = compact(value);
        validate_compact(&normalized)?;
        Ok(Self(normalized))
    }

    /// The identifier in its [`compact`] form.
    ///
    /// # Examples
    ///
    /// ```
    /// let id = mauritius_national_identity_card_number::MauritiusNationalIdentityCardNumber::parse("J0101801234565").unwrap();
    /// assert_eq!(id.as_str(), "J0101801234565");
    /// ```
    #[must_use]
    pub fn as_str(&self) -> &str {
        &self.0
    }

    /// The identifier in its [`compact`] form, as an owned string.
    ///
    /// # Examples
    ///
    /// ```
    /// let id = mauritius_national_identity_card_number::MauritiusNationalIdentityCardNumber::parse("J0101801234565").unwrap();
    /// assert_eq!(id.into_string(), "J0101801234565");
    /// ```
    #[must_use]
    pub fn into_string(self) -> String {
        self.0
    }
}

/// Parses with [`MauritiusNationalIdentityCardNumber::parse`], so `"...".parse::<MauritiusNationalIdentityCardNumber>()` validates.
impl FromStr for MauritiusNationalIdentityCardNumber {
    type Err = Error;

    fn from_str(value: &str) -> Result<Self, Error> {
        Self::parse(value)
    }
}

/// Converts with [`MauritiusNationalIdentityCardNumber::parse`], so `MauritiusNationalIdentityCardNumber::try_from("...")` validates.
impl TryFrom<&str> for MauritiusNationalIdentityCardNumber {
    type Error = Error;

    fn try_from(value: &str) -> Result<Self, Error> {
        Self::parse(value)
    }
}

/// Writes the [`compact`] form, without separators.
impl fmt::Display for MauritiusNationalIdentityCardNumber {
    fn fmt(&self, f: &mut fmt::Formatter<'_>) -> fmt::Result {
        f.write_str(&self.0)
    }
}

/// Borrows the [`compact`] form.
impl AsRef<str> for MauritiusNationalIdentityCardNumber {
    fn as_ref(&self) -> &str {
        &self.0
    }
}

/// The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
///
/// [`validate`] calls this first, and [`MauritiusNationalIdentityCardNumber`] stores its result. It never fails and never
/// panics: validation, not normalization, decides whether the value is acceptable. Applying it
/// twice gives the same result as applying it once.
///
/// # Examples
///
/// ```
/// assert_eq!(mauritius_national_identity_card_number::compact("J0101801234565"), "J0101801234565");
/// ```
#[must_use]
pub fn compact(value: &str) -> String {
    strip_separators(value)
}

// ---------------------------------------------------------------------------------------------
// The validator. It receives the compact form and applies the scheme's rules in order,
// returning the first rule broken. Every slice it takes is preceded by a character or
// length check, so slicing never splits a multi-byte character and never panics.

fn validate_compact(s: &str) -> Result<(), E> {
    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    const ALPHABET: &[u8] = b"0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    // Only digits and upper-case letters may appear.
    if !is_upper_alnum(s) {
        return Err(E::Characters);
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if s.len() != 14 {
        return Err(E::Length);
    }
    let b = s.as_bytes();
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if !b[0].is_ascii_uppercase() || !is_digits(&s[1..13]) {
        return Err(E::Structure);
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if !is_month_day(field(&s[3..5]), field(&s[1..3])) {
        return Err(E::Date);
    }
    // Value of a character: its index in ALPHABET (always found, since s is upper alnum).
    let value =
        |c: u8| u32::try_from(ALPHABET.iter().position(|&a| a == c).unwrap_or(0)).unwrap_or(0);
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    let sum: u32 = b[..13]
        .iter()
        .zip((2..=14).rev())
        .map(|(&c, w)| value(c) * w)
        .sum();
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    let index = usize::try_from((17 - sum % 17) % 17).unwrap_or(0);
    // The last character (position 13) must be ALPHABET[index], else a Checksum error.
    if ALPHABET[index] == b[13] {
        Ok(())
    } else {
        Err(E::Checksum)
    }
}

// ---------------------------------------------------------------------------------------------
// Private helpers. Each identifier crate carries its own copy of the helpers it uses, so the
// crates share no code and have no dependencies.

/// The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
fn strip_separators(value: &str) -> String {
    value
        .chars()
        .filter(|c| !matches!(c, ' ' | '.' | '-' | '/'))
        .collect()
}

/// True when `s` is non-empty and every character is an ASCII digit.
fn is_digits(s: &str) -> bool {
    !s.is_empty() && s.bytes().all(|b| b.is_ascii_digit())
}

/// True when `s` is non-empty and every character is an ASCII digit or upper-case letter.
fn is_upper_alnum(s: &str) -> bool {
    !s.is_empty()
        && s.bytes()
            .all(|b| b.is_ascii_digit() || b.is_ascii_uppercase())
}

/// The decimal value of an all-digit string; long input saturates.
fn number(s: &str) -> u64 {
    s.bytes().fold(0u64, |n, b| {
        n.saturating_mul(10)
            .saturating_add(u64::from(b.wrapping_sub(b'0')))
    })
}

/// The decimal value of a short all-digit field (a day, a month, a year).
fn field(s: &str) -> u32 {
    u32::try_from(number(s)).unwrap_or(u32::MAX)
}

/// True when year, month (1 to 12) and day name a real calendar day; the year is a full year.
fn is_calendar_date(year: u32, month: u32, day: u32) -> bool {
    let leap = (year.is_multiple_of(4) && !year.is_multiple_of(100)) || year.is_multiple_of(400);
    let last = match month {
        1 | 3 | 5 | 7 | 8 | 10 | 12 => 31,
        4 | 6 | 9 | 11 => 30,
        2 if leap => 29,
        2 => 28,
        _ => return false,
    };
    (1..=last).contains(&day)
}

/// True when month and day could be a real day in some year: February allows 29, because the
/// century of a two-digit year is not always known.
fn is_month_day(month: u32, day: u32) -> bool {
    is_calendar_date(2000, month, day)
}

/// The README's code examples, compiled and run as doctests so that the README cannot drift
/// from the code.
#[cfg(doctest)]
#[doc = include_str!("../README.md")]
pub struct ReadmeDoctests;

#[cfg(test)]
mod tests {
    use super::*;

    /// The documented example is valid, and every constructor agrees with `validate`.
    #[test]
    fn example_is_valid() {
        assert_eq!(validate("J0101801234565"), Ok(()));
        assert!(is_valid("J0101801234565"));
        let id = MauritiusNationalIdentityCardNumber::parse("J0101801234565").unwrap();
        assert_eq!(id.as_str(), compact("J0101801234565"));
        assert_eq!(id.as_str(), "J0101801234565");
        assert_eq!(id.to_string(), id.as_ref());
        assert_eq!(
            MauritiusNationalIdentityCardNumber::try_from("J0101801234565"),
            Ok(id.clone())
        );
        assert_eq!(
            "J0101801234565".parse::<MauritiusNationalIdentityCardNumber>(),
            Ok(id.clone())
        );
        assert_eq!(id.into_string(), compact("J0101801234565"));
    }

    /// Every worked example in the spec gives the documented result.
    #[test]
    fn worked_examples() {
        assert_eq!(validate("J0101801234565"), Ok(()));
        assert_eq!(validate("J0101801234566"), Err(E::Checksum));
        assert_eq!(validate("J3201801234565"), Err(E::Date));
        assert_eq!(validate("J010180123456"), Err(E::Length));
        assert_eq!(validate("00101801234565"), Err(E::Structure));
        assert_eq!(validate("§0101801234565"), Err(E::Characters));
    }

    /// Invariant: `compact` is idempotent, and validating a value or its compact form agrees.
    #[test]
    fn compact_is_idempotent() {
        for (value, _) in WORKED {
            let once = compact(value);
            assert_eq!(compact(&once), once);
            assert_eq!(validate(value), validate(&once));
        }
    }

    /// Invariant: validation is total. No input panics, including multi-byte characters at
    /// every position and strings of every length up to well past the identifier's.
    #[test]
    fn never_panics() {
        let example: Vec<char> = "J0101801234565".chars().collect();
        for i in 0..example.len() {
            for replacement in ['é', '€', '𝟘', '\u{0}', 'a', 'Z', '-', ' '] {
                let mut chars = example.clone();
                chars[i] = replacement;
                let value: String = chars.iter().collect();
                let _ = validate(&value);
                let _ = compact(&value);
            }
        }
        // A two-byte character in place of two one-byte characters keeps the byte length the
        // same, which catches a validator that checks the length in bytes and then slices.
        for i in 0..example.len().saturating_sub(1) {
            for replacement in ['é', 'ß', 'Ñ'] {
                let mut chars = example.clone();
                chars[i] = replacement;
                chars.remove(i + 1);
                let _ = validate(&chars.iter().collect::<String>());
            }
        }
        for n in 0..40 {
            for c in ['0', '9', 'A', 'é', '€', '§'] {
                let _ = validate(&c.to_string().repeat(n));
            }
        }
    }

    /// Invariant: an `Error` displays as a fixed description and never echoes the input.
    #[test]
    fn errors_do_not_echo_input() {
        let error = validate("§0101801234565").unwrap_err();
        assert_eq!(error, E::Characters);
        assert!(!error.to_string().contains('§'));
        assert_eq!(
            E::Checksum.to_string(),
            "the check digit or check letter does not match"
        );
    }

    /// The worked examples, shared by the tests above.
    const WORKED: &[(&str, Result<(), Error>)] = &[
        ("J0101801234565", Ok(())),
        ("J0101801234566", Err(Error::Checksum)),
        ("J3201801234565", Err(Error::Date)),
        ("J010180123456", Err(Error::Length)),
        ("00101801234565", Err(Error::Structure)),
        ("§0101801234565", Err(Error::Characters)),
    ];

    /// The `WORKED` table and the assertions in `worked_examples` agree.
    #[test]
    fn worked_table() {
        for (value, expected) in WORKED {
            assert_eq!(validate(value), *expected, "{value}");
        }
    }

    #[test]
    fn checks_date_and_check_character() {
        // A wrong check character is rejected.
        assert_eq!(validate("J0101801234566"), Err(E::Checksum));
        // Day 32 is not a real day of the month.
        assert_eq!(validate("J3201801234565"), Err(E::Date));
    }

    #[test]
    fn covers_worked_cases() {
        assert_eq!(validate("J010180123456"), Err(E::Length));
        assert_eq!(validate("00101801234565"), Err(E::Structure));
    }
}
