// ==== mauritius-national-identity-card-number
// The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
// Only the first 17 entries (0-9, A-G) can appear as a check character.
private const val ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
private fun validateCompact(s: String): ErrorKind? {
    // Only digits and upper-case letters may appear.
    if (!isUpperAlnum(s)) {
        return ErrorKind.CHARACTERS
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (s.length != 14) {
        return ErrorKind.LENGTH
    }
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (s[0] !in 'A'..'Z' || !isDigits(s.substring(1, 13))) {
        return ErrorKind.STRUCTURE
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!isMonthDay(field(s.substring(3, 5)), field(s.substring(1, 3)))) {
        return ErrorKind.DATE
    }
    // Value of a character: its index in ALPHABET (always found, since s is upper alnum).
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    var sum = 0
    for (i in 0 until 13) {
        sum += ALPHABET.indexOf(s[i]) * (14 - i)
    }
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    val index = (17 - sum % 17) % 17
    // The last character (position 13) must be ALPHABET[index], else a Checksum error.
    return if (ALPHABET[index] == s[13]) null else ErrorKind.CHECKSUM
}
// TESTS
@Test
fun checksDateAndCheckCharacter() {
    // A wrong check character is rejected.
    expect("J0101801234566", ErrorKind.CHECKSUM)
    // Day 32 is not a real day of the month.
    expect("J3201801234565", ErrorKind.DATE)
}

@Test
fun coversWorkedCases() {
    expect("J010180123456", ErrorKind.LENGTH)
    expect("00101801234565", ErrorKind.STRUCTURE)
}
