// The README's code examples, run as tests so that the README cannot drift from the code.
// Generated from the same snippets as the README.
using System.Linq;
using Xunit;

namespace PublicProjects.Tests;

public class MauritiusNationalIdentityCardNumberReadmeTests
{
    /// <summary>README: 1. Validate what the user typed</summary>
    [Fact]
    public void Tutorial1()
    {
        var typed = "J0101801234565";
        if (MauritiusNationalIdentityCardNumber.Validate(typed) is null)
        {
            // Accept the value.
        }
        Assert.True(MauritiusNationalIdentityCardNumber.IsValid(typed));
    }

    /// <summary>README: 2. Tell the user what is wrong</summary>
    [Fact]
    public void Tutorial2()
    {
        static string Message(MauritiusNationalIdentityCardNumberError error) => error switch
        {
                MauritiusNationalIdentityCardNumberError.Characters => "This number contains characters that are not allowed.",
                MauritiusNationalIdentityCardNumberError.Length => "This number has the wrong number of characters.",
                MauritiusNationalIdentityCardNumberError.Checksum => "This number looks mistyped: its check digit does not match.",
                MauritiusNationalIdentityCardNumberError.Date => "The date of birth in this number is not a real date.",
                MauritiusNationalIdentityCardNumberError.Structure => "This number does not follow the issuing rules.",
            _ => "This number is not valid.",
        };

        var error = MauritiusNationalIdentityCardNumber.Validate("\u00a70101801234565");
        Assert.Equal("This number contains characters that are not allowed.", error is { } e ? Message(e) : "");
    }

    /// <summary>README: 3. Keep the validated value</summary>
    [Fact]
    public void Tutorial3()
    {
        static string Record(MauritiusNationalIdentityCardNumber id) => $"stored {id.Value.Length} characters";

        var id = MauritiusNationalIdentityCardNumber.Parse("J0101801234565");
        Assert.Equal("J0101801234565", id.Value);
        Assert.Equal("stored 14 characters", Record(id));
    }

    /// <summary>README: 4. Normalize before storing</summary>
    [Fact]
    public void Tutorial4()
    {
        Assert.Equal("J0101801234565", MauritiusNationalIdentityCardNumber.Compact("J0101801234565"));
    }

    /// <summary>README: 5. Check many values at once</summary>
    [Fact]
    public void Tutorial5()
    {
        string[] inputs = ["J0101801234565", "\u00a70101801234565", ""];
        var accepted = inputs.Where(MauritiusNationalIdentityCardNumber.IsValid).ToArray();
        Assert.Equal(new[] { "J0101801234565" }, accepted);

        var problems = inputs.Select(MauritiusNationalIdentityCardNumber.Validate).Where(error => error is not null).ToArray();
        Assert.Equal(2, problems.Length);
    }

    /// <summary>README: 6. Catch an invalid value</summary>
    [Fact]
    public void Tutorial6()
    {
        var thrown = Assert.Throws<MauritiusNationalIdentityCardNumberException>(() => MauritiusNationalIdentityCardNumber.Parse("\u00a70101801234565"));
        Assert.Equal(MauritiusNationalIdentityCardNumberError.Characters, thrown.Error);
        Assert.False(MauritiusNationalIdentityCardNumber.TryParse("\u00a70101801234565", out _));
    }
}
