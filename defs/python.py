# ==== mauritius-national-identity-card-number
def _validate_compact(s: str) -> ErrorKind | None:
    # The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    # Only the first 17 entries (0-9, A-G) can appear as a check character.
    alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    # Only digits and upper-case letters may appear.
    if not _is_upper_alnum(s):
        return ErrorKind.CHARACTERS
    # Letter + DDMMYY + six-digit serial + check character = 14.
    if len(s) != 14:
        return ErrorKind.LENGTH
    # Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    # digits. Anything else is a Structure error.
    if not "A" <= s[0] <= "Z" or not _is_digits(s[1:13]):
        return ErrorKind.STRUCTURE
    # Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    # month-day pair is checked (29 February always allowed); else a Date error.
    if not _is_month_day(_field(s[3:5]), _field(s[1:3])):
        return ErrorKind.DATE
    # Value of a character: its index in the alphabet (always found, since s is upper alnum).
    # Weighted sum of positions 0-12 with weights 14 down to 2.
    total = sum(alphabet.index(c) * w for c, w in zip(s[:13], range(14, 1, -1), strict=False))
    # The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    index = (17 - total % 17) % 17
    # The last character (position 13) must be the alphabet entry at index, else a Checksum
    # error.
    return None if alphabet[index] == s[13] else ErrorKind.CHECKSUM
# TESTS
def test_checks_date_and_check_character() -> None:
    # A wrong check character is rejected.
    expect("J0101801234566", ErrorKind.CHECKSUM)
    # Day 32 is not a real day of the month.
    expect("J3201801234565", ErrorKind.DATE)


def test_covers_worked_cases() -> None:
    expect("J010180123456", ErrorKind.LENGTH)
    expect("00101801234565", ErrorKind.STRUCTURE)
