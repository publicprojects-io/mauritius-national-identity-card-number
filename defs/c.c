// ==== mauritius-national-identity-card-number
// The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
// Only the first 17 entries (0-9, A-G) can appear as a check character.
static const char ALPHABET[] = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Value of a character: its index in ALPHABET (always found, since s is upper alnum).
static uint32_t char_value(char c) {
    for (size_t i = 0; ALPHABET[i] != '\0'; i++) {
        if (ALPHABET[i] == c) {
            return (uint32_t)i;
        }
    }
    return 0;
}
static E validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear.
    if (!is_upper_alnum(s, n)) {
        return E_CHARACTERS;
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (n != 14) {
        return E_LENGTH;
    }
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (!is_upper_letter(s[0]) || !is_digits(s + 1, 12)) {
        return E_STRUCTURE;
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!is_month_day(field(s + 3, 2), field(s + 1, 2))) {
        return E_DATE;
    }
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    uint32_t sum = 0;
    for (size_t i = 0; i < 13; i++) {
        sum += char_value(s[i]) * (uint32_t)(14 - i);
    }
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    size_t index = (size_t)((17 - sum % 17) % 17);
    // The last character (position 13) must be ALPHABET[index], else a Checksum error.
    if (ALPHABET[index] == s[13]) {
        return E_OK;
    }
    return E_CHECKSUM;
}
// TESTS
static void test_checks_date_and_check_character(void) {
    // A wrong check character is rejected.
    expect("J0101801234566", E_CHECKSUM);
    // Day 32 is not a real day of the month.
    expect("J3201801234565", E_DATE);
}

static void test_covers_worked_cases(void) {
    expect("J010180123456", E_LENGTH);
    expect("00101801234565", E_STRUCTURE);
}
