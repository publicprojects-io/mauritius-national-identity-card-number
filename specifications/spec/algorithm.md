---
title: "Algorithm: National Identity Card Number (Mauritius)"
identifier: mauritius-national-identity-card-number
version: 0.1.0
status: accepted
---

# Algorithm: National Identity Card Number (Mauritius)

This document defines `validate` and `compact` exactly. It is written from the reference
implementation, the Rust crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust) (validator `mauritius-national-identity-card-number`), and
its comments; an implementation that follows it gives the same result as the Rust crate for every
input ([REQ-11](requirements.md#req-11)).

## Conventions

- Strings are sequences of characters (Unicode scalar values). `len(s)` is the number of
  **bytes** of the UTF-8 encoding of `s`; once a step has established that `s` is all ASCII,
  bytes and characters coincide. Where a length is measured before the ASCII check, the steps
  say so.
- Positions are 0-based. `s[i]` is the character at position `i`; `s[a..b]` is the characters
  at positions `a` to `b - 1`; `s[a..]` runs to the end.
- `report K` stops and returns the error kind `K`; `accept` stops and returns success. `x mod n`
  is the non-negative remainder. Integer arithmetic is exact unless a step says otherwise.
- `code(c)` is the code point of a character; `utf8(s)` is the sequence of bytes of the UTF-8
  encoding of `s`. Character tests are ASCII-only: a digit is `0`-`9`,
  an upper-case letter is `A`-`Z`, and no other Unicode digit or letter qualifies.
- Helpers called by name are defined in [Helpers](#helpers) at the end.

## Overview

```text
function validate(value):
    return validate_compact(compact(value))

function is_valid(value):
    return validate(value) is success
```

Normalization: `compact(value) = strip_separators(value)`: every space, full stop `.`, hyphen-minus `-` and solidus `/` is removed; nothing else is touched. See [strip_separators](#strip_separators).

Summary of the rules: Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters' positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum) modulo 17.

The error kinds this identifier can report, in the order its rules first reach them:

1. `Characters`: a character outside the identifier's alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
2. `Length`: too few or too many characters once separators are removed.
3. `Structure`: a rule of the scheme is broken, such as an unassigned prefix, a reserved block, a region code that does not exist, or a serial that is never issued.
4. `Date`: the embedded date of birth is not a real calendar date.
5. `Checksum`: the check digit or check letter does not match the rest of the number, which usually means a typing mistake.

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

## Helpers

The shared helpers this algorithm uses, with the same names and meaning as in the reference
implementation.

### strip_separators

`strip_separators(value) -> string`

The value with every space (U+0020), full stop `.`, hyphen-minus `-` and solidus `/` removed. Every
other character, including other whitespace and non-ASCII characters, is kept in order.

```text
function strip_separators(value):
    out = ""
    for each character c of value:
        if c is not one of ' ', '.', '-', '/':
            out = out + c
    return out
```

### is_digits

`is_digits(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit `0`-`9`.

```text
function is_digits(s):
    return len(s) > 0 and every character of s is in '0'..'9'
```

### is_upper_alnum

`is_upper_alnum(s) -> boolean`

True when `s` is non-empty and every character is an ASCII digit or an ASCII upper-case letter.

```text
function is_upper_alnum(s):
    return len(s) > 0 and every character of s is in '0'..'9' or 'A'..'Z'
```

### number

`number(s) -> unsigned 64-bit integer`

The decimal value of an all-digit string. The computation saturates: a value above
2^64 - 1 (18446744073709551615) gives 2^64 - 1 instead of overflowing. Each byte `b` contributes
`(b - 48) mod 256`, as in `digits_of`; for an all-digit string that is its digit value.

```text
function number(s):
    n = 0
    for each byte b of utf8(s):
        n = min(n * 10, 2^64 - 1)                     # saturating multiply
        n = min(n + (b - 48) mod 256, 2^64 - 1)       # saturating add
    return n
```

### field

`field(s) -> unsigned 32-bit integer`

The decimal value of a short all-digit field (a day, a month, a year): `number(s)`, or
2^32 - 1 (4294967295) when that does not fit in 32 bits.

```text
function field(s):
    n = number(s)
    return n if n <= 2^32 - 1 else 2^32 - 1
```

### is_calendar_date

`is_calendar_date(year, month, day) -> boolean`

True when `year` (a full year, such as 1985), `month` (1 to 12) and `day` name a real day of
the proleptic Gregorian calendar: a year is a leap year when divisible by 4 and not by 100, or
divisible by 400. A month outside 1 to 12 is false; a day of 0 is false.

```text
function is_calendar_date(year, month, day):
    leap = (year mod 4 == 0 and year mod 100 != 0) or year mod 400 == 0
    if month in {1, 3, 5, 7, 8, 10, 12}: last = 31
    else if month in {4, 6, 9, 11}: last = 30
    else if month == 2: last = 29 if leap else 28
    else: return false
    return 1 <= day <= last
```

### is_month_day

`is_month_day(month, day) -> boolean`

True when the month and day could be a real day in some year: February allows 29, because the
century of a two-digit year is not always known.

```text
function is_month_day(month, day):
    return is_calendar_date(2000, month, day)
```

## Source

The reference implementation is section `mauritius-national-identity-card-number` of `generator/defs/mauritius-national-identity-card-number/defs/rust.rs` in the Rust
generator, emitted as the crate [`mauritius-national-identity-card-number`](https://github.com/publicprojects-io/mauritius-national-identity-card-number/tree/main/implementations/rust).
