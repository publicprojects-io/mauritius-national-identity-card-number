// ==== mauritius-national-identity-card-number
function validateCompact(s) {
    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    const ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    // Only digits and upper-case letters may appear.
    if (!isUpperAlnum(s)) return "Characters";
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (s.length !== 14) return "Length";
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (!isUpper(s.slice(0, 1)) || !isDigits(s.slice(1, 13))) return "Structure";
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!isMonthDay(field(s.slice(3, 5)), field(s.slice(1, 3)))) return "Date";
    // Value of a character: its index in ALPHABET (always found, since s is upper alnum).
    /** @type {(c: string) => number} */
    const value = (c) => Math.max(ALPHABET.indexOf(c), 0);
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    let sum = 0;
    for (let i = 0; i < 13; i++) sum += value(s[i] ?? "") * (14 - i);
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    const index = (17 - (sum % 17)) % 17;
    // The last character (position 13) must be ALPHABET[index], else a Checksum error.
    return ALPHABET[index] === s[13] ? null : "Checksum";
}
// TESTS
test("checks date and check character", () => {
    // A wrong check character is rejected.
    assert.deepEqual(validate("J0101801234566"), { valid: false, error: "Checksum" });
    // Day 32 is not a real day of the month.
    assert.deepEqual(validate("J3201801234565"), { valid: false, error: "Date" });
});

test("covers worked cases", () => {
    assert.deepEqual(validate("J010180123456"), { valid: false, error: "Length" });
    assert.deepEqual(validate("00101801234565"), { valid: false, error: "Structure" });
});
