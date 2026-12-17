// ==== mauritius-national-identity-card-number
func validateCompact(s string) ErrorKind {
	// The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
	// Only the first 17 entries (0-9, A-G) can appear as a check character.
	const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
	// Only digits and upper-case letters may appear.
	if !isUpperAlnum(s) {
		return Characters
	}
	// Letter + DDMMYY + six-digit serial + check character = 14.
	if len(s) != 14 {
		return Length
	}
	// Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
	// digits. Anything else is a Structure error.
	if s[0] < 'A' || s[0] > 'Z' || !isDigits(s[1:13]) {
		return Structure
	}
	// Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
	// month-day pair is checked (29 February always allowed); else a Date error.
	if !isMonthDay(field(s[3:5]), field(s[1:3])) {
		return Date
	}
	// Value of a character: its index in the alphabet (always found, since s is upper alnum).
	value := func(c byte) int {
		for i := 0; i < len(alphabet); i++ {
			if alphabet[i] == c {
				return i
			}
		}
		return 0
	}
	// Weighted sum of positions 0-12 with weights 14 down to 2.
	sum := 0
	for i := 0; i < 13; i++ {
		sum += value(s[i]) * (14 - i)
	}
	// The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
	index := (17 - sum%17) % 17
	// The last character (position 13) must be the alphabet entry at index, else a Checksum
	// error.
	if alphabet[index] == s[13] {
		return none
	}
	return Checksum
}
// TESTS
func TestChecksDateAndCheckCharacter(t *testing.T) {
	// A wrong check character is rejected.
	expect(t, "J0101801234566", Checksum)
	// Day 32 is not a real day of the month.
	expect(t, "J3201801234565", Date)
}

func TestCoversWorkedCases(t *testing.T) {
	expect(t, "J010180123456", Length)
	expect(t, "00101801234565", Structure)
}
