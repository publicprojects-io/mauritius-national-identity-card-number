// ==== mauritius-national-identity-card-number
private static E? ValidateCompact(string s)
{
    // The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
    // Only the first 17 entries (0-9, A-G) can appear as a check character.
    const string Alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    // Only digits and upper-case letters may appear.
    if (!IsUpperAlnum(s))
    {
        return E.Characters;
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (s.Length != 14)
    {
        return E.Length;
    }
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (s[0] is < 'A' or > 'Z' || !IsDigits(s[1..13]))
    {
        return E.Structure;
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!IsMonthDay(Field(s[3..5]), Field(s[1..3])))
    {
        return E.Date;
    }
    // Value of a character: its index in Alphabet (always found, since s is upper alnum).
    static int Value(char c) => Math.Max(Alphabet.IndexOf(c, StringComparison.Ordinal), 0);
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    var sum = 0;
    for (var i = 0; i < 13; i++)
    {
        sum += Value(s[i]) * (14 - i);
    }
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    var index = (17 - (sum % 17)) % 17;
    // The last character (position 13) must be Alphabet[index], else a Checksum error.
    return Alphabet[index] == s[13] ? null : E.Checksum;
}
// TESTS
/// <summary>Checks the date and the check character.</summary>
[Fact]
public void ChecksDateAndCheckCharacter()
{
    // A wrong check character is rejected.
    Assert.Equal(E.Checksum, Id.Validate("J0101801234566"));
    // Day 32 is not a real day of the month.
    Assert.Equal(E.Date, Id.Validate("J3201801234565"));
}

/// <summary>Covers worked cases.</summary>
[Fact]
public void CoversWorkedCases()
{
    Assert.Equal(E.Length, Id.Validate("J010180123456"));
    Assert.Equal(E.Structure, Id.Validate("00101801234565"));
}
