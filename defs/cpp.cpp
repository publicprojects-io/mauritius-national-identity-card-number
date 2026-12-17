// ==== mauritius-national-identity-card-number
inline std::optional<error_kind> validate_compact(std::string_view s) {
    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    static constexpr std::string_view alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    // Only digits and upper-case letters may appear.
    if (!is_upper_alnum(s)) {
        return error_kind::characters;
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (s.size() != 14) {
        return error_kind::length;
    }
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (!is_ascii_upper(s[0]) || !is_digits(s.substr(1, 12))) {
        return error_kind::structure;
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!is_month_day(field(s.substr(3, 2)), field(s.substr(1, 2)))) {
        return error_kind::date;
    }
    // Value of a character: its index in the alphabet (always found, since s is upper alnum).
    const auto value = [](char c) -> long long {
        const std::size_t i = alphabet.find(c);
        return i == std::string_view::npos ? 0 : static_cast<long long>(i);
    };
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    long long sum = 0;
    for (std::size_t i = 0; i < 13; ++i) {
        sum += value(s[i]) * static_cast<long long>(14 - i);
    }
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    const auto index = static_cast<std::size_t>((17 - sum % 17) % 17);
    // The last character (position 13) must be the alphabet entry at index, else a Checksum
    // error.
    if (alphabet[index] == s[13]) {
        return std::nullopt;
    }
    return error_kind::checksum;
}
// TESTS
void test_checks_date_and_check_character() {
    // A wrong check character is rejected.
    expect("J0101801234566", error_kind::checksum);
    // Day 32 is not a real day of the month.
    expect("J3201801234565", error_kind::date);
}

void test_covers_worked_cases() {
    expect("J010180123456", error_kind::length);
    expect("00101801234565", error_kind::structure);
}
