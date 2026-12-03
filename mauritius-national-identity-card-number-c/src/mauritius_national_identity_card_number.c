/*
 * mauritius_national_identity_card_number.c: the National Identity Card Number (Mauritius)
 * validator.
 *
 * The C twin of the Rust crate mauritius-national-identity-card-number; the public API is
 * documented in include/mauritius_national_identity_card_number.h and
 * the contract in spec/index.md. Every helper here is static: the only visible symbols are the
 * mauritius_national_identity_card_number_ functions declared in the header.
 */
#include "mauritius_national_identity_card_number.h"

#include <stdint.h>
#include <stdlib.h>
#include <string.h>

/* The size of the stack buffer validation compacts into. A longer compact form (far longer
 * than any identifier) is built on the heap, so that the answer is the Rust crate's for every
 * input, however long. */
#define COMPACT_STACK_BUFFER 256

/* ---------------------------------------------------------------------------------------------
 * Private helpers. Each identifier library carries its own copy of the helpers it uses, so the
 * libraries share no code and have no dependencies. */

/* Writes byte c at position at of a compact form being built in out (out_size bytes), when it
 * fits with room left for the terminating NUL; otherwise does nothing. Every compact function
 * writes through emit, so a short buffer is never overrun, and returns the full length. */
static void emit(char *out, size_t out_size, size_t at, char c) {
    if (out != NULL && at + 1 < out_size) {
        out[at] = c;
    }
}

/* The identifier (length bytes) with its separators (space, dot, dash, slash) removed; nothing
 * else is touched. Writes what fits into out (see emit) and returns the full length. */
static size_t strip_separators(const char *value, size_t length, char *out, size_t out_size) {
    size_t len = 0;
    for (size_t i = 0; i < length; i++) {
        char c = value[i];
        if (c != ' ' && c != '.' && c != '-' && c != '/') {
            emit(out, out_size, len++, c);
        }
    }
    return len;
}

/* True when byte c is an ASCII digit. */
static bool is_digit(char c) {
    return c >= '0' && c <= '9';
}

/* True when byte c is an ASCII upper-case letter. */
static bool is_upper_letter(char c) {
    return c >= 'A' && c <= 'Z';
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit. */
static bool is_digits(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i])) {
            return false;
        }
    }
    return true;
}

/* True when s (n bytes) is non-empty and every byte is an ASCII digit or upper-case letter. */
static bool is_upper_alnum(const char *s, size_t n) {
    if (n == 0) {
        return false;
    }
    for (size_t i = 0; i < n; i++) {
        if (!is_digit(s[i]) && !is_upper_letter(s[i])) {
            return false;
        }
    }
    return true;
}

/* The decimal value of an all-digit string s (n bytes); long input saturates. */
static uint64_t number(const char *s, size_t n) {
    uint64_t value = 0;
    for (size_t i = 0; i < n; i++) {
        uint64_t d = (uint64_t)(unsigned char)((unsigned char)s[i] - '0');
        if (value > (UINT64_MAX - d) / 10) {
            value = UINT64_MAX;
        } else {
            value = value * 10 + d;
        }
    }
    return value;
}

/* The decimal value of a short all-digit field (a day, a month, a year); saturates at
 * UINT32_MAX. */
static uint32_t field(const char *s, size_t n) {
    uint64_t value = number(s, n);
    return value > UINT32_MAX ? UINT32_MAX : (uint32_t)value;
}

/* True when year, month (1 to 12) and day name a real calendar day; the year is a full year. */
static bool is_calendar_date(uint32_t year, uint32_t month, uint32_t day) {
    bool leap = (year % 4 == 0 && year % 100 != 0) || year % 400 == 0;
    uint32_t last;
    switch (month) {
    case 1: case 3: case 5: case 7: case 8: case 10: case 12:
        last = 31;
        break;
    case 4: case 6: case 9: case 11:
        last = 30;
        break;
    case 2:
        last = leap ? 29 : 28;
        break;
    default:
        return false;
    }
    return day >= 1 && day <= last;
}

/* True when month and day could be a real day in some year: February allows 29, because the
 * century of a two-digit year is not always known. */
static bool is_month_day(uint32_t month, uint32_t day) {
    return is_calendar_date(2000, month, day);
}

/* ---------------------------------------------------------------------------------------------
 * The compact form, built into a caller's buffer. */

static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size);

/* The compact form of value (length bytes) as a NUL-terminated string of *len bytes: in buf
 * (buf_size bytes) when it fits, otherwise in a new heap block that the caller frees. NULL only
 * when that heap allocation fails. */
static char *compact_view(const char *value, size_t length, char *buf, size_t buf_size, size_t *len) {
    size_t n = compact_unchecked(value, length, buf, buf_size);
    *len = n;
    if (n < buf_size) {
        buf[n] = '\0';
        return buf;
    }
    char *heap = malloc(n + 1);
    if (heap == NULL) {
        return NULL;
    }
    (void)compact_unchecked(value, length, heap, n + 1);
    heap[n] = '\0';
    return heap;
}

/* ---------------------------------------------------------------------------------------------
 * The validator. It receives the compact form (s, n bytes; s[n] is NUL) and applies the
 * scheme's rules in order, returning the first rule broken, or
 * MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK when every rule passes. It
 * returns exactly what the Rust crate's validator returns for the same input. */

// The checksum alphabet: a character's value is its index here (0-9 then A=10 to Z=35).
// Only the first 17 entries (0-9, A-G) can appear as a check character.
static const char ALPHABET[] = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
// Value of a character: its index in ALPHABET (always found, since s is upper alnum).
static uint32_t char_value(char c) {
    for (size_t i = 0; ALPHABET[i] != '\0'; i++) {
        if (ALPHABET[i] == c) {
            return (uint32_t)i;
        }
    }
    return 0;
}
static mauritius_national_identity_card_number_result validate_compact(const char *s, size_t n) {
    // Only digits and upper-case letters may appear.
    if (!is_upper_alnum(s, n)) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS;
    }
    // Letter + DDMMYY + six-digit serial + check character = 14.
    if (n != 14) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH;
    }
    // Position 0 is the surname initial (a letter); positions 1-12 (date and serial) are
    // digits. Anything else is a Structure error.
    if (!is_upper_letter(s[0]) || !is_digits(s + 1, 12)) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE;
    }
    // Positions 1-2 are the day and 3-4 the month. The century of YY is unknown, so only the
    // month-day pair is checked (29 February always allowed); else a Date error.
    if (!is_month_day(field(s + 3, 2), field(s + 1, 2))) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE;
    }
    // Weighted sum of positions 0-12 with weights 14 down to 2.
    uint32_t sum = 0;
    for (size_t i = 0; i < 13; i++) {
        sum += char_value(s[i]) * (uint32_t)(14 - i);
    }
    // The check index is (17 - sum mod 17) mod 17, so a sum divisible by 17 gives 0, not 17.
    size_t index = (size_t)((17 - sum % 17) % 17);
    // The last character (position 13) must be ALPHABET[index], else a Checksum error.
    if (ALPHABET[index] == s[13]) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK;
    }
    return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM;
}

/* Removes separators; see the public compact function. */
static size_t compact_unchecked(const char *value, size_t length, char *out, size_t out_size) {
    return strip_separators(value, length, out, out_size);
}

/* ---------------------------------------------------------------------------------------------
 * The public API. */

mauritius_national_identity_card_number_result mauritius_national_identity_card_number_validate(const char *value) {
    if (value == NULL) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS;
    }
    return mauritius_national_identity_card_number_validate_n(value, strlen(value));
}

mauritius_national_identity_card_number_result mauritius_national_identity_card_number_validate_n(const char *value, size_t length) {
    if (value == NULL) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS;
    }
    /* Separators are removed first, then the identifier's own rules run on what remains. */
    char buf[COMPACT_STACK_BUFFER];
    size_t n;
    char *s = compact_view(value, length, buf, sizeof buf, &n);
    if (s == NULL) {
        /* Only a compact form of COMPACT_STACK_BUFFER bytes or more reaches the heap, and no
         * identifier is that long. */
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH;
    }
    mauritius_national_identity_card_number_result result = validate_compact(s, n);
    if (s != buf) {
        free(s);
    }
    return result;
}

bool mauritius_national_identity_card_number_is_valid(const char *value) {
    return mauritius_national_identity_card_number_validate(value) == MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK;
}

bool mauritius_national_identity_card_number_is_valid_n(const char *value, size_t length) {
    return mauritius_national_identity_card_number_validate_n(value, length) == MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK;
}

size_t mauritius_national_identity_card_number_compact(const char *value, char *out, size_t out_size) {
    return mauritius_national_identity_card_number_compact_n(value, value == NULL ? 0 : strlen(value), out, out_size);
}

size_t mauritius_national_identity_card_number_compact_n(const char *value, size_t length, char *out, size_t out_size) {
    if (out == NULL) {
        out_size = 0;
    }
    size_t n = value == NULL ? 0 : compact_unchecked(value, length, out, out_size);
    if (out_size > 0) {
        out[n < out_size ? n : out_size - 1] = '\0';
    }
    return n;
}

mauritius_national_identity_card_number_result mauritius_national_identity_card_number_parse(const char *value, mauritius_national_identity_card_number_value *out) {
    if (out == NULL) {
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS;
    }
    out->compact[0] = '\0';
    mauritius_national_identity_card_number_result result = mauritius_national_identity_card_number_validate(value);
    if (result != MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK) {
        return result;
    }
    if (mauritius_national_identity_card_number_compact(value, out->compact, sizeof out->compact) >= sizeof out->compact) {
        /* Unreachable: no valid compact form is that long. */
        out->compact[0] = '\0';
        return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH;
    }
    return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK;
}

const char *mauritius_national_identity_card_number_describe(mauritius_national_identity_card_number_result result) {
    switch (result) {
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK:
        return "valid";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS:
        return "characters that cannot appear in this identifier";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH:
        return "the wrong number of characters";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM:
        return "the check digit or check letter does not match";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE:
        return "an embedded date that is not a real calendar date";
    case MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE:
        return "a structural rule of the scheme is broken";
    }
    return "unknown result";
}
