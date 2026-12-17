## Steps

The input `s` is the compact form of the value (see [Normalization](format.md#normalization)).

`ALPHABET` is `0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ`; a character's value is its index (digits
0-9, `A` 10 to `Z` 35).

1. **Characters.** `is_upper_alnum(s)` must hold (non-empty, only ASCII digits and upper-case
   letters), else report `Characters`.
2. **Length.** `len(s)` must be 14, else report `Length` (`s` is ASCII after step 1).
3. **Layout.** `s[0]` must be an upper-case letter (the surname initial) and `s[1..13]` digits
   (`is_digits`), else report `Structure`. `s[13]` may be any digit or upper-case letter.
4. **Date.** Day `field(s[1..3])`, month `field(s[3..5])`; the year has no century, so
   `is_month_day(month, day)` must hold (29 February always allowed), else report `Date`.
5. **Check character.** `sum` = the values of `s[0]` to `s[12]` times 14, 13, ..., 2. The
   character `ALPHABET[(17 - sum mod 17) mod 17]` must equal `s[13]`, else report `Checksum`.
6. Accept.

## Pseudocode

```text
function validate_compact(s):
    ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ"
    if not is_upper_alnum(s):
        report Characters                                      # Characters
    if len(s) != 14:
        report Length                                          # Length
    if s[0] not in "A".."Z" or not is_digits(s[1..13]):
        report Structure                                       # Structure
    if not is_month_day(field(s[3..5]), field(s[1..3])):
        report Date                                            # Date
    value(c) = index of c in ALPHABET
    sum = 0
    for i in 0..13:
        sum = sum + value(s[i]) * (14 - i)
    if ALPHABET[(17 - sum mod 17) mod 17] != s[13]:
        report Checksum                                        # Checksum
    accept
```

## Notes

- The check index is 0 to 16, so only `0`-`9` and `A`-`G` can be a valid check character; any
  other letter there is `Checksum` (not `Structure`).
- Examples: `J0101801234565` is valid; `J0101801234566` is `Checksum`; `J3201801234565`
  (day 32) is `Date`.
