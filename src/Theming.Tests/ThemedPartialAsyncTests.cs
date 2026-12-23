using System.Reflection;
using Dragonfly.UmbracoTheming;
using Microsoft.AspNetCore.Html;
using Microsoft.AspNetCore.Mvc.ModelBinding;
using Microsoft.AspNetCore.Mvc.Rendering;
using Microsoft.AspNetCore.Mvc.ViewFeatures;

namespace Theming.Tests;

public sealed partial class ThemeHelperServiceTests
{
	[Fact]
	public async Task ThemedPartialAsync_ReturnsBeforeThePartialHasFinished()
	{
		AddFile("Themes/Blue/Views/Partials/_Header.cshtml");
		var (html, fake) = FakeHtmlHelper.Create();
		var viewData = NewViewData();

		var task = html.ThemedPartialAsync(Service(), "Blue", "_Header", "the model", viewData);

		Assert.False(task.IsCompleted);
		Assert.Equal("/Themes/Blue/Views/Partials/_Header.cshtml", fake.PartialName);
		Assert.Equal("the model", fake.Model);
		Assert.Same(viewData, fake.PassedViewData);

		var content = new HtmlString("<p>done</p>");
		fake.Rendering.SetResult(content);
		Assert.Same(content, await task);
	}

	[Fact]
	public void ThemedPartialAsync_UsesTheCurrentViewsModelAndViewData_AndFallsBackToTheMainPartials()
	{
		var (html, fake) = FakeHtmlHelper.Create();
		fake.ViewData.Model = "page model";

		_ = html.ThemedPartialAsync(Service(), "Blue", "_Header");

		Assert.Equal("~/Views/Partials/_Header.cshtml", fake.PartialName);
		Assert.Equal("page model", fake.Model);
		Assert.Same(fake.ViewData, fake.PassedViewData);
	}

	private static ViewDataDictionary NewViewData() => new(new EmptyModelMetadataProvider(), new ModelStateDictionary());

	/// <summary>An IHtmlHelper whose partial stays unfinished until the test completes <see cref="Rendering"/>.</summary>
	public class FakeHtmlHelper : DispatchProxy
	{
		public TaskCompletionSource<IHtmlContent> Rendering { get; } = new();
		public ViewDataDictionary ViewData { get; } = NewViewData();
		public string? PartialName { get; private set; }
		public object? Model { get; private set; }
		public object? PassedViewData { get; private set; }

		public static (IHtmlHelper Html, FakeHtmlHelper Fake) Create()
		{
			var html = Create<IHtmlHelper, FakeHtmlHelper>();
			return (html, (FakeHtmlHelper)(object)html);
		}

		protected override object? Invoke(MethodInfo? method, object?[]? args)
		{
			switch (method!.Name)
			{
				case "get_ViewData":
					return ViewData;
				case nameof(IHtmlHelper.PartialAsync):
					(PartialName, Model, PassedViewData) = ((string?)args![0], args[1], args[2]);
					return Rendering.Task;
				default:
					throw new NotSupportedException(method.Name);
			}
		}
	}
}
