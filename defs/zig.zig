// ==== mauritius-national-identity-card-number
/// The longest compact form a valid value can have.
const max_compact_length: usize = 14;

// The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
// Only the first 17 entries (0-9, A-G) can appear as a check character.
const alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";

/// Value of a character: its index in the alphabet (always found, since s is upper alnum).
fn charValue(c: u8) i64 {
    return @intCast(std.mem.indexOfScalar(u8, alphabet, c) orelse 0);
}

fn validateCompact(s: []const u8) ?ErrorKind {
    // Only digits and upper-case letters may appear.
    if (!isUpperAlnum(s)) return .characters;
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (s.len != 14) return .length;
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (!isAsciiUpper(s[0]) or !isDigits(s[1..13])) return .structure;
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!isMonthDay(field(s[3..5]), field(s[1..3]))) return .date;
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    var sum: i64 = 0;
    for (s[0..13], 0..) |c, i| sum += charValue(c) * (14 - @as(i64, @intCast(i)));
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    const index: usize = @intCast(@mod(17 - @mod(sum, 17), 17));
    // The last character (position 13) must be the alphabet entry at index, else a Checksum
    // error.
    if (alphabet[index] == s[13]) return null;
    return .checksum;
}
// TESTS
test "checks_date_and_check_character" {
    // A wrong check character is rejected.
    try expect("J0101801234566", .checksum);
    // Day 32 is not a real day of the month.
    try expect("J3201801234565", .date);
}

test "covers_worked_cases" {
    try expect("J010180123456", .length);
    try expect("00101801234565", .structure);
}
