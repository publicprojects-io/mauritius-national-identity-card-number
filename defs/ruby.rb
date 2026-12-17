# ==== mauritius-national-identity-card-number
def validate_compact(s)
  # The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
  # Only the first 17 entries (0-9, A-G) can appear as a check character.
  alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  # Only digits and upper-case letters may appear.
  return :characters unless is_upper_alnum(s)
  # Letter + DDMMYY + six-digit serial + check character = 14.
  return :length if s.length != 14
  # Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
  # digits. Anything else is a Structure error.
  return :structure unless is_upper(s[0]) && is_digits(s[1...13])
  # Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
  # month-day pair is checked (29 February always allowed); else a Date error.
  return :date unless is_month_day(field(s[3...5]), field(s[1...3]))

  # Value of a character: its index in the alphabet (always found, since s is upper alnum).
  value = ->(c) { alphabet.index(c) || 0 }
  # Weighted sum of positions 0-12 with weights 14 down to 2.
  sum = s[0...13].each_char.each_with_index.sum { |c, i| value.call(c) * (14 - i) }
  # The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
  index = (17 - (sum % 17)) % 17
  # The last character (position 13) must be the alphabet's character at that index, else a
  # Checksum error.
  alphabet[index] == s[13] ? nil : :checksum
end
# TESTS
def test_checks_date_and_check_character
  # A wrong check character is rejected.
  assert_kind "J0101801234566", :checksum
  # Day 32 is not a real day of the month.
  assert_kind "J3201801234565", :date
end

def test_covers_worked_cases
  assert_kind "J010180123456", :length
  assert_kind "00101801234565", :structure
end
