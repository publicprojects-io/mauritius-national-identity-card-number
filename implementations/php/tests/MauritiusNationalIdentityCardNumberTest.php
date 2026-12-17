<?php

declare(strict_types=1);

namespace PublicProjects\MauritiusNationalIdentityCardNumber\Tests;

use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use PublicProjects\MauritiusNationalIdentityCardNumber\ErrorKind;
use PublicProjects\MauritiusNationalIdentityCardNumber\IdentifierException;
use PublicProjects\MauritiusNationalIdentityCardNumber\MauritiusNationalIdentityCardNumber;

final class MauritiusNationalIdentityCardNumberTest extends TestCase
{
    /**
     * Every worked example in spec/index.md, with its documented result (null when valid).
     *
     * @return list<array{string, ?ErrorKind}>
     */
    public static function worked(): array
    {
        return [
            ['J0101801234565', null],
            ['J0101801234566', ErrorKind::Checksum],
            ['J3201801234565', ErrorKind::Date],
            ['J010180123456', ErrorKind::Length],
            ['00101801234565', ErrorKind::Structure],
            ['§0101801234565', ErrorKind::Characters],
        ];
    }

    /**
     * Asserts the result of validate for one value; a null expected kind means valid.
     */
    private function expect(string $value, ?ErrorKind $expected): void
    {
        self::assertSame($expected, MauritiusNationalIdentityCardNumber::validate($value), $value);
    }

    public function testExampleIsValidAndEveryConstructorAgrees(): void
    {
        $this->expect('J0101801234565', null);
        self::assertTrue(MauritiusNationalIdentityCardNumber::isValid('J0101801234565'));
        $id = MauritiusNationalIdentityCardNumber::parse('J0101801234565');
        self::assertSame(MauritiusNationalIdentityCardNumber::compact('J0101801234565'), $id->value());
        self::assertSame('J0101801234565', $id->value());
        self::assertSame($id->value(), (string) $id);
        $again = MauritiusNationalIdentityCardNumber::tryParse('J0101801234565');
        self::assertNotNull($again);
        self::assertTrue($id->equals($again));
        self::assertTrue($id->equals(MauritiusNationalIdentityCardNumber::parse(MauritiusNationalIdentityCardNumber::compact('J0101801234565'))));
        self::assertFalse($id->equals($id->value()));
        self::assertSame('"J0101801234565"', json_encode($id, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES));
    }

    #[DataProvider('worked')]
    public function testWorkedExamples(string $value, ?ErrorKind $expected): void
    {
        $this->expect($value, $expected);
        self::assertSame($expected === null, MauritiusNationalIdentityCardNumber::isValid($value));
        if ($expected === null) {
            self::assertSame(MauritiusNationalIdentityCardNumber::compact($value), MauritiusNationalIdentityCardNumber::parse($value)->value());
        } else {
            try {
                MauritiusNationalIdentityCardNumber::parse($value);
                self::fail('parse accepted an invalid value');
            } catch (IdentifierException $e) {
                self::assertSame($expected, $e->kind());
            }
            self::assertNull(MauritiusNationalIdentityCardNumber::tryParse($value));
        }
    }

    #[DataProvider('worked')]
    public function testCompactIsIdempotent(string $value, ?ErrorKind $expected): void
    {
        $once = MauritiusNationalIdentityCardNumber::compact($value);
        self::assertSame($once, MauritiusNationalIdentityCardNumber::compact($once));
        $this->expect($once, $expected);
    }

    public function testValidationIsTotal(): void
    {
        $chars = preg_split('//u', 'J0101801234565', -1, PREG_SPLIT_NO_EMPTY);
        self::assertIsArray($chars);
        $n = count($chars);
        $values = [];
        for ($i = 0; $i < $n; $i++) {
            foreach (['é', '€', '𝟘', "\0", 'a', 'Z', '-', ' '] as $replacement) {
                $copy = $chars;
                $copy[$i] = $replacement;
                $values[] = implode('', $copy);
            }
        }
        for ($i = 0; $i + 1 < $n; $i++) {
            foreach (['é', 'ß', 'Ñ', '𝟘'] as $replacement) {
                $values[] = implode('', array_slice($chars, 0, $i)) . $replacement . implode('', array_slice($chars, $i + 2));
            }
        }
        for ($k = 0; $k < 40; $k++) {
            foreach (['0', '9', 'A', 'é', '€', '§'] as $c) {
                $values[] = str_repeat($c, $k);
            }
        }
        // Invalid UTF-8 is a PHP string too.
        $values[] = "\xff\xfe";
        foreach ($values as $value) {
            $result = MauritiusNationalIdentityCardNumber::validate($value);
            self::assertSame($result === null, MauritiusNationalIdentityCardNumber::isValid($value));
            $once = MauritiusNationalIdentityCardNumber::compact($value);
            self::assertSame($once, MauritiusNationalIdentityCardNumber::compact($once));
            self::assertSame($result, MauritiusNationalIdentityCardNumber::validate($once));
        }
    }

    public function testErrorsNameTheRuleAndNeverEchoTheInput(): void
    {
        $this->expect('§0101801234565', ErrorKind::Characters);
        try {
            MauritiusNationalIdentityCardNumber::parse('§0101801234565');
            self::fail('parse accepted an invalid value');
        } catch (IdentifierException $e) {
            self::assertSame(ErrorKind::Characters, $e->kind());
            self::assertSame(ErrorKind::Characters->description(), $e->getMessage());
            self::assertStringNotContainsString('§', $e->getMessage());
        }
        self::assertSame('the check digit or check letter does not match', ErrorKind::Checksum->description());
        self::assertSame(
            [ErrorKind::Characters, ErrorKind::Length, ErrorKind::Checksum, ErrorKind::Date, ErrorKind::Structure],
            ErrorKind::cases(),
        );
        foreach (ErrorKind::cases() as $kind) {
            self::assertSame($kind->name, $kind->value);
        }
    }

    // Scheme-specific cases, ported from the Rust crate's tests.

    public function testChecksDateAndCheckCharacter(): void
    {
        // A wrong check character is rejected.
        $this->expect('J0101801234566', ErrorKind::Checksum);
        // Day 32 is not a real day of the month.
        $this->expect('J3201801234565', ErrorKind::Date);
    }

    public function testCoversWorkedCases(): void
    {
        $this->expect('J010180123456', ErrorKind::Length);
        $this->expect('00101801234565', ErrorKind::Structure);
    }
}
