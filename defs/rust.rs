// ==== mauritius-national-identity-card-number
// EXAMPLE: "J0101801234565"
/// Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
/// six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen
/// characters' positions times 14 down to 2 are summed, and the check is the character at
/// (17 minus the sum) modulo 17.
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
    let value = |c: u8| u32::try_from(ALPHABET.iter().position(|&a| a == c).unwrap_or(0)).unwrap_or(0);
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    let sum: u32 = b[..13].iter().zip((2..=14).rev()).map(|(&c, w)| value(c) * w).sum();
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    let index = usize::try_from((17 - sum % 17) % 17).unwrap_or(0);
    // The last character (position 13) must be ALPHABET[index], else a Checksum error.
    if ALPHABET[index] == b[13] { Ok(()) } else { Err(E::Checksum) }
}
// TESTS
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
