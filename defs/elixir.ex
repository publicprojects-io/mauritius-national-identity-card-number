# ==== mauritius-national-identity-card-number
defp validate_compact(s) do
  # The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
  # Only the first 17 entries (0-9, A-G) can appear as a check character.
  alphabet = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"

  cond do
    # Only digits and upper-case letters may appear.
    not is_upper_alnum(s) ->
      {:error, :characters}

    # Letter + DDMMYY + six-digit serial + check character = 14.
    byte_size(s) != 14 ->
      {:error, :length}

    # Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    # digits. Anything else is a Structure error.
    :binary.at(s, 0) not in ?A..?Z or not is_digits(binary_part(s, 1, 12)) ->
      {:error, :structure}

    # Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    # month-day pair is checked (29 February always allowed); else a Date error.
    not is_month_day(field(binary_part(s, 3, 2)), field(binary_part(s, 1, 2))) ->
      {:error, :date}

    true ->
      # Value of a character: its index in ALPHABET (always found, since s is upper alnum).
      value = fn c ->
        case :binary.match(alphabet, <<c>>) do
          {i, _} -> i
          :nomatch -> 0
        end
      end

      # Weighted sum of positions 0-12 with weights 14 down to 2.
      sum =
        binary_part(s, 0, 13)
        |> :binary.bin_to_list()
        |> Enum.zip([14, 13, 12, 11, 10, 9, 8, 7, 6, 5, 4, 3, 2])
        |> Enum.map(fn {c, w} -> value.(c) * w end)
        |> Enum.sum()

      # The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
      index = rem(17 - rem(sum, 17), 17)
      # The last character (position 13) must be ALPHABET[index], else a Checksum error.
      if :binary.at(alphabet, index) == :binary.at(s, 13), do: :ok, else: {:error, :checksum}
  end
end
# TESTS
test "checks date and check character" do
  # A wrong check character is rejected.
  expect("J0101801234566", :checksum)
  # Day 32 is not a real day of the month.
  expect("J3201801234565", :date)
end

test "covers worked cases" do
  expect("J010180123456", :length)
  expect("00101801234565", :structure)
end
