// ==== mauritius-national-identity-card-number
private func validateCompact(_ s: [UInt8]) -> ErrorKind? {
    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    let alphabet = Array("0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ".utf8)
    // Only digits and upper-case letters may appear.
    if !isUpperAlnum(s) {
        return .characters
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if s.count != 14 {
        return .length
    }
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if !isUpper(s[0..<1]) || !isDigits(s[1..<13]) {
        return .structure
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if !isMonthDay(field(s[3..<5]), field(s[1..<3])) {
        return .date
    }
    // Value of a character: its index in the alphabet (always found, since s is upper alnum).
    let value = { (c: UInt8) -> Int in alphabet.firstIndex(of: c) ?? 0 }
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    var sum = 0
    for i in 0..<13 {
        sum += value(s[i]) * (14 - i)
    }
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    let index = (17 - sum % 17) % 17
    // The last character (position 13) must be the alphabet entry at index, else a Checksum
    // error.
    if alphabet[index] == s[13] {
        return nil
    }
    return .checksum
}
// TESTS
func testChecksDateAndCheckCharacter() {
    // A wrong check character is rejected.
    expect("J0101801234566", .checksum)
    // Day 32 is not a real day of the month.
    expect("J3201801234565", .date)
}

func testCoversWorkedCases() {
    expect("J010180123456", .length)
    expect("00101801234565", .structure)
}
