using System.IO.Compression;
using System.Text.Json;
using System.Xml.Linq;

namespace Theming.Tests;

/// <summary>
/// Checks the two .nupkg files that consumers install. Building this test project builds and packs both
/// package projects (GeneratePackageOnBuild), so the newest .nupkg in each bin/{Configuration}/ is from this build.
/// </summary>
public class PackageContentsTests
{
	private const string CoreId = "Dragonfly.Umbraco10.Theming.Core";
	private const string WebId = "Dragonfly.Umbraco10.Theming.Web";

	// The first two change per version branch.
	private const string TargetFramework = "net10.0";
	private const string UmbracoRange = "[17.0.0, 18.0.0)";
	private const string AppPlugins = "staticwebassets/App_Plugins/DragonflyUmbracoTheming/";

	private static string PackagePath(string id)
	{
#if DEBUG
		const string configuration = "Debug";
#else
		const string configuration = "Release";
#endif
		var project = id == CoreId ? "Theming.Core" : "Theming.Web";
		var binDir = Path.Combine(RepoPaths.SrcDirectory, project, "bin", configuration);
		var package = Directory.Exists(binDir)
			? new DirectoryInfo(binDir).GetFiles($"{id}.*.nupkg")
				.Where(f => !f.Name.EndsWith(".symbols.nupkg", StringComparison.OrdinalIgnoreCase))
				.OrderByDescending(f => f.LastWriteTimeUtc)
				.FirstOrDefault()
			: null;

		return package?.FullName
			?? throw new InvalidOperationException($"No {id} .nupkg found in {binDir}. Build the solution first.");
	}

	private static List<string> Entries(string id)
	{
		using var zip = ZipFile.OpenRead(PackagePath(id));
		return zip.Entries.Select(e => Uri.UnescapeDataString(e.FullName)).ToList();
	}

	private static string ReadEntry(string id, string name)
	{
		using var zip = ZipFile.OpenRead(PackagePath(id));
		var entry = zip.GetEntry(name) ?? throw new InvalidOperationException($"{name} not in package");
		using var reader = new StreamReader(entry.Open());
		return reader.ReadToEnd();
	}

	private static XElement Metadata(string id)
	{
		var root = XDocument.Parse(ReadEntry(id, $"{id}.nuspec")).Root!;
		return root.Element(root.Name.Namespace + "metadata")!;
	}

	private static string Value(XElement metadata, string name) =>
		metadata.Element(metadata.Name.Namespace + name)!.Value;

	private static Dictionary<string, string> Dependencies(XElement metadata) =>
		metadata.Descendants(metadata.Name.Namespace + "dependency")
			.ToDictionary(d => d.Attribute("id")!.Value, d => d.Attribute("version")!.Value);

	[Theory]
	[InlineData(CoreId, "Dragonfly.UmbracoTheming.Core.dll")]
	[InlineData(WebId, "Dragonfly.UmbracoTheming.Web.dll")]
	public void ContainsOnlyThisBranchsFramework(string id, string dll)
	{
		var libs = Entries(id).Where(e => e.StartsWith("lib/")).ToList();
		Assert.Equal([$"lib/{TargetFramework}/{dll}"], libs);
	}

	[Theory]
	[InlineData(CoreId)]
	[InlineData(WebId)]
	public void DependsOnThisBranchsUmbracoMajorOnly(string id)
	{
		// NuGet uses this range to keep a package out of a site on another Umbraco major.
		Assert.Equal(UmbracoRange, Dependencies(Metadata(id))["Umbraco.Cms.Core"]);
	}

#if !DEBUG
	// Debug versions carry a timestamp that each project works out for itself, so they can differ by a minute.
	[Fact]
	public void WebDependsOnCoreOfTheSameVersion()
	{
		var web = Metadata(WebId);
		Assert.Equal(Value(web, "version"), Dependencies(web)[CoreId]);
		Assert.Equal(Value(web, "version"), Value(Metadata(CoreId), "version"));
	}
#endif

	[Theory]
	[InlineData(CoreId)]
	[InlineData(WebId)]
	public void VersionMatchesExpected_WhenSetByReleaseWorkflow(string id)
	{
		// release.yml sets EXPECTED_PACKAGE_VERSION to the git tag. Locally this only checks the id.
		var metadata = Metadata(id);
		Assert.Equal(id, Value(metadata, "id"));

		var expected = Environment.GetEnvironmentVariable("EXPECTED_PACKAGE_VERSION");
		if (!string.IsNullOrEmpty(expected))
		{
			Assert.Equal(expected, Value(metadata, "version"));
		}
	}

	[Theory]
	[InlineData(CoreId)]
	[InlineData(WebId)]
	public void HasIconReadmeAndLicense(string id)
	{
		var metadata = Metadata(id);
		var entries = Entries(id);
		Assert.Contains(Value(metadata, "icon"), entries);
		Assert.Contains(Value(metadata, "readme"), entries);
		Assert.Contains(Value(metadata, "license"), entries);
	}

	[Fact]
	public void WebHasBuildTransitiveTargets()
	{
		// NuGet only imports a targets file whose name matches the package id.
		Assert.Contains($"buildTransitive/{WebId}.targets", Entries(WebId));
	}

	[Fact]
	public void EveryScaffoldingFileIsPackaged()
	{
		var root = Path.Combine(RepoPaths.SrcDirectory, "Theming.Web", "Scaffolding");
		var files = Directory.GetFiles(root, "*", SearchOption.AllDirectories);
		var entries = Entries(WebId);

		Assert.NotEmpty(files);
		foreach (var file in files)
		{
			Assert.Contains("scaffolding/" + Path.GetRelativePath(root, file).Replace('\\', '/'), entries);
		}
	}

	[Fact]
	public void ScaffoldingIsNotAStaticWebAsset()
	{
		// 17.2.0 moved the scaffolding out of static web assets, so that sites get editable files.
		Assert.All(Entries(WebId).Where(e => e.StartsWith("staticwebassets/")),
			e => Assert.StartsWith(AppPlugins, e));
	}

	[Fact]
	public void EveryScriptInUmbracoPackageJsonIsPackaged()
	{
		using var json = JsonDocument.Parse(ReadEntry(WebId, AppPlugins + "umbraco-package.json"));
		var scripts = json.RootElement.GetProperty("extensions").EnumerateArray()
			.Where(e => e.TryGetProperty("js", out _))
			.Select(e => e.GetProperty("js").GetString()!)
			.ToList();

		Assert.NotEmpty(scripts);
		Assert.All(scripts, js => Assert.Contains("staticwebassets" + js, Entries(WebId)));
	}
}
