/**
 * @file mauritius_national_identity_card_number.h
 * @brief Validate the National Identity Card Number of Mauritius (National Identity Card Number).
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a
 * six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum
 * each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2,
 * and take the character at (17 - sum) modulo 17.
 *
 * Fourteen characters: the first letter of the surname at birth, the date of birth DDMMYY, a
 * six-digit serial and a check character. Over the alphabet 0-9A-Z, the first thirteen characters'
 * positions times 14 down to 2 are summed, and the check is the character at (17 minus the sum)
 * modulo 17.
 *
 * The rules are tried in order and the first one broken is reported:
 *
 * - MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS: a character outside the identifier's
 *   alphabet, such as a letter where only digits belong, a lower-case letter, or a symbol.
 * - MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH: too few or too many characters once separators
 *   are removed.
 * - MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE: a rule of the scheme is broken, such as an
 *   unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
 *   never issued.
 * - MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE: the embedded date of birth is not a real calendar
 *   date.
 * - MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM: the check digit or check letter does not
 *   match the rest of the number, which usually means a typing mistake.
 *
 * Nothing is repaired: a value is never trimmed to length, padded, re-cased or guessed. A value
 * that passes is well formed; it does not prove that the identifier was issued.
 *
 * Strings are NUL-terminated and read as bytes (UTF-8), exactly as the Rust crate reads its
 * &str. Every function is total: it returns for any string of any length and any bytes, never
 * reads or writes out of bounds, and keeps no state, so it is safe to call from any thread.
 *
 * This library is the C twin of the Rust crate mauritius-national-identity-card-number: same rules,
 * same error kinds, same worked examples. The contract is in spec/index.md.
 */
#ifndef MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_H
#define MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_H

#include <stdbool.h>
#include <stddef.h>

#ifdef __cplusplus
extern "C" {
#endif

/**
 * The result of validation: MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK, or why the identifier
 * failed (which rule it broke).
 *
 * The error kinds are the same in every identifier library of this family, and match the Rust
 * crates' Error variants. Describe one with mauritius_national_identity_card_number_describe(); the
 * description never contains any part of the input, so it is safe to log.
 */
typedef enum mauritius_national_identity_card_number_result {
    /** Every rule passes: the value is well formed. */
    MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK = 0,
    /**
     * Characters: Characters that cannot appear in this identifier. For this identifier: a
     * character outside the identifier's alphabet, such as a letter where only digits belong, a
     * lower-case letter, or a symbol.
     */
    MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS = 1,
    /**
     * Length: The wrong number of characters. For this identifier: too few or too many characters
     * once separators are removed.
     */
    MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_LENGTH = 2,
    /**
     * Checksum: The check digit or check letter does not match. For this identifier: the check
     * digit or check letter does not match the rest of the number, which usually means a typing
     * mistake.
     */
    MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHECKSUM = 3,
    /**
     * Date: An embedded date of birth that is not a real calendar date. For this identifier: the
     * embedded date of birth is not a real calendar date.
     */
    MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_DATE = 4,
    /**
     * Structure: Another structural rule of the scheme (an unassigned prefix, a reserved block, an
     * impossible serial). For this identifier: a rule of the scheme is broken, such as an
     * unassigned prefix, a reserved block, a region code that does not exist, or a serial that is
     * never issued.
     */
    MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_STRUCTURE = 5,
} mauritius_national_identity_card_number_result;

/**
 * The size of mauritius_national_identity_card_number_value::compact: longer than the compact form
 * of any valid value.
 */
#define MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_VALUE_CAPACITY 64

/**
 * A National Identity Card Number (Mauritius) that has passed
 * mauritius_national_identity_card_number_validate(), held in its compact form. Make one with
 * mauritius_national_identity_card_number_parse(); two spellings of one identifier give equal
 * compact strings (compare them with strcmp).
 */
typedef struct mauritius_national_identity_card_number_value {
    /** The compact form, NUL-terminated. */
    char compact[MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_VALUE_CAPACITY];
} mauritius_national_identity_card_number_value;

/**
 * Validates a National Identity Card Number (Mauritius). The value is first reduced to its compact
 * form (see mauritius_national_identity_card_number_compact()); the rules then run in order and the
 * first one broken is returned. A passing value is well formed; it is not proof that the identifier
 * was issued.
 *
 * @param value A NUL-terminated string, read as UTF-8 bytes. NULL is rejected as
 *              MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS.
 * @return MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK when every rule passes, otherwise the kind of
 *     the first rule broken.
 */
mauritius_national_identity_card_number_result mauritius_national_identity_card_number_validate(const char *value);

/**
 * True when mauritius_national_identity_card_number_validate() returns
 * MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK.
 *
 * @param value A NUL-terminated string, or NULL (which is not valid).
 */
bool mauritius_national_identity_card_number_is_valid(const char *value);

/**
 * As mauritius_national_identity_card_number_validate(), for a string given by its bytes and length
 * rather than NUL-terminated, so
 * it may contain NUL bytes (which no identifier allows).
 *
 * @param value  The bytes of the string; NULL is rejected as
 *               MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS.
 * @param length The number of bytes.
 */
mauritius_national_identity_card_number_result mauritius_national_identity_card_number_validate_n(const char *value, size_t length);

/**
 * True when mauritius_national_identity_card_number_validate_n() returns
 * MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK.
 *
 * @param value  The bytes of the string, or NULL (which is not valid).
 * @param length The number of bytes.
 */
bool mauritius_national_identity_card_number_is_valid_n(const char *value, size_t length);

/**
 * Writes the form that is validated and stored. The identifier with its separators (space, dot,
 * dash, slash) removed; nothing else is touched. It never fails: validation, not normalization,
 * decides whether a value is acceptable. Applying it twice gives the same result as applying it
 * once.
 *
 * It behaves like snprintf: it returns the length of the whole compact form (without the NUL)
 * and, when out_size is not zero, writes as much of it as fits in out_size - 1 bytes followed by
 * a NUL. The result was cut short exactly when the return value is out_size or more; a cut may
 * fall inside a multi-byte character. Nothing is written when out_size is zero.
 *
 * @param value    A NUL-terminated string; NULL compacts to the empty string.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t mauritius_national_identity_card_number_compact(const char *value, char *out, size_t out_size);

/**
 * As mauritius_national_identity_card_number_compact(), for a string given by its bytes and length
 * rather than NUL-terminated. A NUL
 * byte in the value is kept in the compact form like any other non-separator byte, so use the
 * returned length rather than strlen on the result.
 *
 * @param value    The bytes of the string; NULL compacts to the empty string.
 * @param length   The number of bytes.
 * @param out      The buffer to write to; may be NULL (nothing is written).
 * @param out_size The size of out in bytes.
 * @return The length of the compact form, which may be more than out_size - 1.
 */
size_t mauritius_national_identity_card_number_compact_n(const char *value, size_t length, char *out, size_t out_size);

/**
 * Validates the value as mauritius_national_identity_card_number_validate() does and, when it is
 * valid, keeps its compact form.
 *
 * @param value A NUL-terminated string, or NULL (rejected as
 *              MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS).
 * @param out   Receives the compact form when the result is
 *              MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK, and the empty string
 *              otherwise; NULL is rejected as MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_CHARACTERS.
 * @return The same result as mauritius_national_identity_card_number_validate().
 */
mauritius_national_identity_card_number_result mauritius_national_identity_card_number_parse(const char *value, mauritius_national_identity_card_number_value *out);

/**
 * A short lower-case description of a result, the same text as the Rust crate's Display for
 * the matching Error (and "valid" for MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_OK). It never
 * contains any part of the input.
 *
 * @param result A mauritius_national_identity_card_number_result value.
 * @return A static string; "unknown result" for a value outside the enum.
 */
const char *mauritius_national_identity_card_number_describe(mauritius_national_identity_card_number_result result);

#ifdef __cplusplus
}
#endif

#endif /* MAURITIUS_NATIONAL_IDENTITY_CARD_NUMBER_H */
