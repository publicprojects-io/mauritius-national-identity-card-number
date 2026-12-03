defmodule PublicProjects.MauritiusNationalIdentityCardNumber do
  @moduledoc ~S"""
  Validates the National Identity Card Number of Mauritius (National Identity Card Number).

  Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a
  six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum
  each of the first thirteen characters' positions in that alphabet times the weights 14 down to
  2, and take the character at (17 - sum) modulo 17.

  Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
  six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
  positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
  modulo 17.

  The rules are tried in order and the first one broken is reported:

  * `:characters`: a character outside the identifier's alphabet, such as a letter where only
    digits belong, a lower-case letter, or a symbol.
  * `:length`: too few or too many characters once separators are removed.
  * `:structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block,
    a region code that does not exist, or a serial that is never issued.
  * `:date`: the embedded date of birth is not a real calendar date.
  * `:checksum`: the check digit or check letter does not match the rest of the number, which
    usually means a typing mistake.

  Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
  that passes is well formed; it does not prove that the identifier was issued.

  ## Examples

      iex> PublicProjects.MauritiusNationalIdentityCardNumber.validate("J0101801234565")
      :ok
      iex> PublicProjects.MauritiusNationalIdentityCardNumber.validate("§0101801234565")
      {:error, :characters}
      iex> PublicProjects.MauritiusNationalIdentityCardNumber.compact("J0101801234565")
      "J0101801234565"

  This module is the Elixir twin of the Rust crate `mauritius-national-identity-card-number`: same
  rules, same error kinds, same worked examples. The contract is in `spec/index.md`.
  """

  @enforce_keys [:value]
  defstruct [:value]

  @typedoc """
  A National Identity Card Number (Mauritius) that has passed `validate/1`, held in its compact
  form. Make one with `parse/1` or `parse!/1`; two spellings of one identifier give equal structs.
  """
  @type t :: %__MODULE__{value: String.t()}

  @typedoc """
  Why an identifier failed validation: which rule it broke. The kinds are the same in every
  identifier package of this family, and match the Rust crates' `Error` variants:

  * `:characters`: Characters that cannot appear in this identifier. For this identifier: a
    character outside the identifier's alphabet, such as a letter where only digits belong, a
    lower-case letter, or a symbol.
  * `:length`: The wrong number of characters. For this identifier: too few or too many characters
    once separators are removed.
  * `:checksum`: The check digit or check letter does not match. For this identifier: the check
    digit or check letter does not match the rest of the number, which usually means a typing
    mistake.
  * `:date`: An embedded date of birth that is not a real calendar date. For this identifier: the
    embedded date of birth is not a real calendar date.
  * `:structure`: Another structural rule of the scheme (an unassigned prefix, a reserved block,
    an impossible serial). For this identifier: a rule of the scheme is broken, such as an
    unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
    never issued.
  """
  @type kind :: :characters | :length | :checksum | :date | :structure

  defmodule Error do
    @moduledoc """
    Raised by `PublicProjects.MauritiusNationalIdentityCardNumber.parse!/1` when a value fails
    validation. The `:kind` field is the rule broken; the message is
    `PublicProjects.MauritiusNationalIdentityCardNumber.describe(kind)` and never contains any
    part of the input, so it is safe to log.
    """
    defexception [:kind]

    @type t :: %__MODULE__{kind: PublicProjects.MauritiusNationalIdentityCardNumber.kind()}

    @impl true
    def message(%__MODULE__{kind: kind}),
      do: PublicProjects.MauritiusNationalIdentityCardNumber.describe(kind)
  end

  @doc ~S"""
  Validates a National Identity Card Number (Mauritius). The value is first reduced to its compact
  form; the rules then run in order and the first one broken is returned as `{:error, kind}`.
  Returns `:ok` when every rule passes. A passing value is well formed; it is not proof that the
  identifier was issued.

  ## Examples

      iex> PublicProjects.MauritiusNationalIdentityCardNumber.validate("J0101801234565")
      :ok
      iex> PublicProjects.MauritiusNationalIdentityCardNumber.validate("§0101801234565")
      {:error, :characters}
  """
  @spec validate(String.t()) :: :ok | {:error, kind()}
  def validate(value) when is_binary(value) do
    # Separators are removed first, then the identifier's own rules run on what remains.
    validate_compact(compact_unchecked(value))
  end

  @doc ~S"""
  Returns `true` when `validate/1` accepts the identifier.

  ## Examples

      iex> PublicProjects.MauritiusNationalIdentityCardNumber.valid?("J0101801234565")
      true
      iex> PublicProjects.MauritiusNationalIdentityCardNumber.valid?("")
      false
  """
  @spec valid?(String.t()) :: boolean()
  def valid?(value) when is_binary(value), do: validate(value) == :ok

  @doc ~S"""
  Returns the form that is validated and stored. The identifier with its separators (space, dot,
  dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
  decides whether a value is acceptable. Applying it twice gives the same result as applying it
  once.

  ## Examples

      iex> PublicProjects.MauritiusNationalIdentityCardNumber.compact("J0101801234565")
      "J0101801234565"
  """
  @spec compact(String.t()) :: String.t()
  def compact(value) when is_binary(value), do: compact_unchecked(value)

  @doc ~S"""
  Returns the fixed, lower-case description of an error kind, the same text as the Rust crate's
  `Display`. It never contains any part of the input.

  ## Examples

      iex> PublicProjects.MauritiusNationalIdentityCardNumber.describe(:checksum)
      "the check digit or check letter does not match"
  """
  @spec describe(kind()) :: String.t()
  def describe(:characters), do: "characters that cannot appear in this identifier"

  def describe(:length), do: "the wrong number of characters"

  def describe(:checksum), do: "the check digit or check letter does not match"

  def describe(:date), do: "an embedded date that is not a real calendar date"

  def describe(:structure), do: "a structural rule of the scheme is broken"

  @doc ~S"""
  Validates the identifier and keeps its compact form in a `PublicProjects.MauritiusNationalIdentityCardNumber` struct.

  ## Examples

      iex> PublicProjects.MauritiusNationalIdentityCardNumber.parse("J0101801234565")
      {:ok, %PublicProjects.MauritiusNationalIdentityCardNumber{value: "J0101801234565"}}
      iex> PublicProjects.MauritiusNationalIdentityCardNumber.parse("§0101801234565")
      {:error, :characters}
  """
  @spec parse(String.t()) :: {:ok, t()} | {:error, kind()}
  def parse(value) when is_binary(value) do
    case validate(value) do
      :ok -> {:ok, %__MODULE__{value: compact_unchecked(value)}}
      {:error, kind} -> {:error, kind}
    end
  end

  @doc ~S"""
  Like `parse/1`, but returns the struct itself and raises `PublicProjects.MauritiusNationalIdentityCardNumber.Error` when the value
  is not valid.

  ## Examples

      iex> to_string(PublicProjects.MauritiusNationalIdentityCardNumber.parse!("J0101801234565"))
      "J0101801234565"
      iex> PublicProjects.MauritiusNationalIdentityCardNumber.parse!("§0101801234565")
      ** (PublicProjects.MauritiusNationalIdentityCardNumber.Error) characters that cannot appear in this identifier
  """
  @spec parse!(String.t()) :: t()
  def parse!(value) when is_binary(value) do
    case parse(value) do
      {:ok, id} -> id
      {:error, kind} -> raise Error, kind: kind
    end
  end

  defimpl String.Chars do
    def to_string(%{value: value}), do: value
  end

  # -------------------------------------------------------------------------------------------
  # The validator. It receives the compact form and applies the scheme's rules in order,
  # returning the first rule broken as {:error, kind}, or :ok when every rule passes. It
  # returns exactly what the Rust crate's validator returns for the same input.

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

  # Removes separators; see compact/1.
  defp compact_unchecked(value) do
    strip_separators(value)
  end

  # -------------------------------------------------------------------------------------------
  # Private helpers. Each identifier package carries its own copy of the helpers it uses, so
  # the packages share no code and have no dependencies.

  # The identifier with its separators (space, dot, dash, slash) removed; nothing else is touched.
  # The separators are ASCII, so working on bytes leaves every multi-byte character intact.
  defp strip_separators(value) do
    for <<b <- value>>, b not in [?\s, ?., ?-, ?/], into: "", do: <<b>>
  end

  # True when `s` is non-empty and every byte is an ASCII digit.
  defp is_digits(s) do
    s != "" and Enum.all?(:binary.bin_to_list(s), &(&1 in ?0..?9))
  end

  # True when `s` is non-empty and every byte is an ASCII digit or upper-case letter.
  defp is_upper_alnum(s) do
    s != "" and Enum.all?(:binary.bin_to_list(s), &(&1 in ?0..?9 or &1 in ?A..?Z))
  end

  # The decimal value of an all-digit string; long input saturates at 2^64 - 1, as Rust's u64.
  defp number(s) do
    for <<b <- s>>, reduce: 0 do
      n -> min(n * 10 + rem(b + 208, 256), 18_446_744_073_709_551_615)
    end
  end

  # The decimal value of a short all-digit field (a day, a month, a year); saturates at 2^32 - 1.
  defp field(s) do
    min(number(s), 4_294_967_295)
  end

  # True when year, month (1 to 12) and day name a real calendar day; the year is a full year.
  defp is_calendar_date(year, month, day) do
    leap = (rem(year, 4) == 0 and rem(year, 100) != 0) or rem(year, 400) == 0

    last =
      case month do
        m when m in [1, 3, 5, 7, 8, 10, 12] -> 31
        m when m in [4, 6, 9, 11] -> 30
        2 -> if leap, do: 29, else: 28
        _ -> 0
      end

    day >= 1 and day <= last
  end

  # True when month and day could be a real day in some year: February allows 29, because the
  # century of a two-digit year is not always known.
  defp is_month_day(month, day) do
    is_calendar_date(2000, month, day)
  end
end
