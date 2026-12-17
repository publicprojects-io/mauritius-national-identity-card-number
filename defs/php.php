// ==== mauritius-national-identity-card-number
private static function validateCompact(string $s): ?ErrorKind
{
    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    $alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
    // Only digits and upper-case letters may appear.
    if (!self::isUpperAlnum($s)) {
        return ErrorKind::Characters;
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (strlen($s) !== 14) {
        return ErrorKind::Length;
    }
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (!self::isUpper($s[0]) || !self::isDigits(substr($s, 1, 12))) {
        return ErrorKind::Structure;
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!self::isMonthDay(self::field(substr($s, 3, 2)), self::field(substr($s, 1, 2)))) {
        return ErrorKind::Date;
    }
    // Value of a character: its index in the alphabet (always found, since s is upper alnum).
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    $sum = 0;
    for ($i = 0; $i < 13; $i++) {
        $position = strpos($alphabet, $s[$i]);
        $sum += ($position === false ? 0 : $position) * (14 - $i);
    }
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    $index = (17 - $sum % 17) % 17;
    // The last character (position 13) must be the alphabet's character at index, else a
    // Checksum error.
    return $alphabet[$index] === $s[13] ? null : ErrorKind::Checksum;
}
// TESTS
public function testChecksDateAndCheckCharacter(): void
{
    // A wrong check character is rejected.
    $this->expect('J0101801234566', ErrorKind::Checksum);
    // Day 32 is not a real day of the month.
    $this->expect('J3201801234565', ErrorKind::Date);
}

public function testCoversWorkedCases(): void
{
    $this->expect('J010180123456', ErrorKind::Length);
    $this->expect('00101801234565', ErrorKind::Structure);
}
