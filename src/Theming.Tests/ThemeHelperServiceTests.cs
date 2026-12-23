using Dragonfly.UmbracoTheming;
using Dragonfly.UmbracoTheming.Controllers;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Logging.Abstractions;

namespace Theming.Tests;

/// <summary>Theme lookup and fallback, against a throwaway site folder on disk. No running Umbraco needed.</summary>
public sealed partial class ThemeHelperServiceTests : IDisposable
{
	private readonly string _site = Directory.CreateTempSubdirectory("theming-tests-").FullName;

	public void Dispose() => Directory.Delete(_site, recursive: true);

	private void AddFile(string relativePath)
	{
		var path = Path.Combine(_site, relativePath);
		Directory.CreateDirectory(Path.GetDirectoryName(path)!);
		File.WriteAllText(path, "");
	}

	private ThemeHelperService Service(params (string Key, string Value)[] settings)
	{
		Directory.CreateDirectory(Path.Combine(_site, "wwwroot"));
		var config = new ConfigurationBuilder()
			.AddInMemoryCollection(settings.ToDictionary(s => $"DragonflyTheming:{s.Key}", s => (string?)s.Value))
			.Build();
		return new ThemeHelperService(NullLogger<ThemeHelperService>.Instance, config, new FakeHost(_site));
	}

	[Fact]
	public void View_UsesTheThemesOwnFile_WhenItExists()
	{
		AddFile("Themes/Blue/Views/Home.cshtml");
		Assert.Equal("/Themes/Blue/Views/Home.cshtml", Service().GetThemeViewPath("Blue", "Home"));
	}

	[Fact]
	public void View_FallsBackToTheMainViewsFolder()
	{
		Assert.Equal("~/Views/Home.cshtml", Service().GetThemeViewPath("Blue", "Home"));
	}

	[Fact]
	public void View_IsReadFromWwwroot_WhenConfigured()
	{
		AddFile("wwwroot/Themes/Blue/Views/Home.cshtml");
		Assert.Equal("/Themes/Blue/Views/Home.cshtml",
			Service(("ThemeViewsAreInWwwRoot", "true")).GetThemeViewPath("Blue", "Home"));
	}

	[Fact]
	public void FormsThemeFile_IsFound_InTheThemesViews()
	{
		AddFile("Themes/Blue/Views/Partials/Forms/Themes/default/Form.cshtml");
		AddFile("Themes/Blue/Views/Partials/Forms/Themes/default/Fieldtypes/FieldType.Text.cshtml");
		var service = Service();

		Assert.True(service.HasUmbracoFormsThemeFile("Blue", "Form.cshtml"));
		Assert.True(service.HasUmbracoFormsThemeFile("Blue", "Fieldtypes/FieldType.Text.cshtml"));
	}

	[Fact]
	public void FormsThemeFile_IsNotFound_WhenOnlyTheMainViewsHaveIt()
	{
		AddFile("Views/Partials/Forms/Themes/default/Form.cshtml");
		Assert.False(Service().HasUmbracoFormsThemeFile("Blue", "Form.cshtml"));
	}

	[Fact]
	public void FormsThemeFile_IsReadFromWwwroot_WhenConfigured()
	{
		AddFile("wwwroot/Themes/Blue/Views/Partials/Forms/Themes/default/Form.cshtml");
		Assert.True(Service(("ThemeViewsAreInWwwRoot", "true")).HasUmbracoFormsThemeFile("Blue", "Form.cshtml"));
	}

	[Fact]
	public void PartialView_FallsBackToTheMainPartialsFolder()
	{
		Assert.Equal("~/Views/Partials/_Header.cshtml", Service().GetThemePartialViewPath("Blue", "_Header"));
	}

	[Fact]
	public void Config_FallsBackToDefaultConfigs()
	{
		Assert.Equal("/Themes/~DefaultConfigs/x.json", Service().GetThemeConfigsFolderPath("Blue", "x.json"));
	}

	[Fact]
	public void CssFile_UsesTheme_ThenFallback()
	{
		AddFile("wwwroot/Themes/Blue/Assets/css/site.css");
		var service = Service(("ThemedAssetsCssFolder", "css"));

		Assert.Equal("/Themes/Blue/Assets/css/site.css", service.GetThemedCssFile("Blue", "site"));
		Assert.Equal("/css/other.css", service.GetThemedCssFile("Blue", "other"));
	}

	[Theory]
	[InlineData("Themes")]
	[InlineData("/Themes")]
	[InlineData("/Themes/")]
	public void CssOverride_HasOneLeadingSlash_HoweverTheFolderIsConfigured(string themesRootFolderName)
	{
		var service = Service(("ThemesRootFolderName", themesRootFolderName));
		Assert.Equal("/Themes/~CssOverrides/a.css", service.GetCssOverridePath("a"));
	}

	[Theory]
	[InlineData("Themes")]
	[InlineData("/Themes")]
	[InlineData("/Themes/")]
	public void Pickers_ListOptions_HoweverTheFolderIsConfigured(string themesRootFolderName)
	{
		AddFile("Themes/Blue/Views/Home.cshtml");
		AddFile("wwwroot/Themes/~CssOverrides/a.css");
		var config = new ConfigurationBuilder()
			.AddInMemoryCollection([new("DragonflyTheming:ThemesRootFolderName", themesRootFolderName)])
			.Build();
		var controller = new DragonflyThemingApiController(new FakeHost(_site), config);

		Assert.Equal(["Blue"], controller.GetThemes());
		Assert.Equal(["a.css"], controller.GetCssOverrides());
	}

	[Fact]
	public void PartialConfig_KeepsTheOtherDefaults()
	{
		var service = Service(("ThemePickerPropertyAlias", "siteTheme"));

		Assert.Equal("siteTheme", service.ThemePropertyAlias());
		Assert.Equal("SiteCss", service.CssPropertyAlias());
		Assert.Equal("Themes", service.ThemingConfigOptions().ThemesRootFolderName);
	}

	[Fact]
	public void ThemeConfig_IsReadFromTheTheme_WhenItHasNoViewsFolder()
	{
		AddFile("wwwroot/Themes/Blue/Theme.config");
		File.WriteAllText(Path.Combine(_site, "wwwroot/Themes/Blue/Theme.config"),
			"<ThemeSettings><Author>Blue Author</Author></ThemeSettings>");

		Assert.Equal("Blue Author", Service().GetThemeConfig("Blue")!.Author);
		Assert.False(File.Exists(Path.Combine(_site, "wwwroot/Theme.config")));
	}

	[Fact]
	public void ThemeConfig_IsCreatedInTheTheme_WhenItHasNoStaticFiles()
	{
		AddFile("Themes/Blue/Views/Home.cshtml");

		Assert.Equal("Blue", Service().GetThemeConfig("Blue")!.ThemeName);
		Assert.True(File.Exists(Path.Combine(_site, "wwwroot/Themes/Blue/Theme.config")));
	}

	private sealed class FakeHost(string root) : IWebHostEnvironment
	{
		public string ContentRootPath { get; set; } = root;
		public string WebRootPath { get; set; } = Path.Combine(root, "wwwroot");
		public string ApplicationName { get; set; } = "Tests";
		public string EnvironmentName { get; set; } = "Test";
		public IFileProvider ContentRootFileProvider { get; set; } = new NullFileProvider();
		public IFileProvider WebRootFileProvider { get; set; } = new NullFileProvider();
	}
}
