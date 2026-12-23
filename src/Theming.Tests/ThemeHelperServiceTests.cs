using Dragonfly.UmbracoTheming;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.FileProviders;
using Microsoft.Extensions.Logging.Abstractions;

namespace Theming.Tests;

/// <summary>Theme lookup and fallback, against a throwaway site folder on disk. No running Umbraco needed.</summary>
public sealed class ThemeHelperServiceTests : IDisposable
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

	[Fact]
	public void PartialConfig_KeepsTheOtherDefaults()
	{
		var service = Service(("ThemePickerPropertyAlias", "siteTheme"));

		Assert.Equal("siteTheme", service.ThemePropertyAlias());
		Assert.Equal("SiteCss", service.CssPropertyAlias());
		Assert.Equal("Themes", service.ThemingConfigOptions().ThemesRootFolderName);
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
