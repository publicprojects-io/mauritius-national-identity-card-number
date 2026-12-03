// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
package io.publicprojects.mauritius_national_identity_card_number;

import static org.junit.jupiter.api.Assertions.*;

import java.util.List;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class MauritiusNationalIdentityCardNumberReadmeTest {
    /** README: 1. Validate what the user typed */
    @Test
    void tutorial1() {
        String typed = "J0101801234565";
        if (MauritiusNationalIdentityCardNumber.validate(typed).isEmpty()) {
            // Accept the value.
        }
        assertTrue(MauritiusNationalIdentityCardNumber.isValid(typed));
    }

    /** README: 2. Tell the user what is wrong */
    @Test
    void tutorial2() {
        java.util.function.Function<ErrorKind, String> message = error -> switch (error) {
                case CHARACTERS -> "This number contains characters that are not allowed.";
                case LENGTH -> "This number has the wrong number of characters.";
                case CHECKSUM -> "This number looks mistyped: its check digit does not match.";
                case DATE -> "The date of birth in this number is not a real date.";
                case STRUCTURE -> "This number does not follow the issuing rules.";
        };

        Optional<ErrorKind> error = MauritiusNationalIdentityCardNumber.validate("\u00a70101801234565");
        assertEquals("This number contains characters that are not allowed.", error.map(message).orElse(""));
    }

    /** README: 3. Keep the validated value */
    @Test
    void tutorial3() {
        MauritiusNationalIdentityCardNumber id = MauritiusNationalIdentityCardNumber.parse("J0101801234565");
        assertEquals("J0101801234565", id.value());
        assertEquals("stored 14 characters", "stored " + id.value().length() + " characters");
    }

    /** README: 4. Normalize before storing */
    @Test
    void tutorial4() {
        assertEquals("J0101801234565", MauritiusNationalIdentityCardNumber.compact("J0101801234565"));
    }

    /** README: 5. Check many values at once */
    @Test
    void tutorial5() {
        List<String> inputs = List.of("J0101801234565", "\u00a70101801234565", "");
        List<String> accepted = inputs.stream().filter(MauritiusNationalIdentityCardNumber::isValid).toList();
        assertEquals(List.of("J0101801234565"), accepted);

        long problems = inputs.stream().map(MauritiusNationalIdentityCardNumber::validate).filter(Optional::isPresent).count();
        assertEquals(2, problems);
    }

    /** README: 6. Catch an invalid value */
    @Test
    void tutorial6() {
        IdentifierException thrown = assertThrows(IdentifierException.class, () -> MauritiusNationalIdentityCardNumber.parse("\u00a70101801234565"));
        assertEquals(ErrorKind.CHARACTERS, thrown.kind());
        assertTrue(MauritiusNationalIdentityCardNumber.tryParse("\u00a70101801234565").isEmpty());
    }
}
