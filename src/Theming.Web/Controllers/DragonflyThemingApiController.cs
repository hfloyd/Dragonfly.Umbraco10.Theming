using Asp.Versioning;
using Dragonfly.UmbracoTheming;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;

namespace Dragonfly.UmbracoTheming.Controllers
{
    [ApiVersion("1.0")]
    [ApiExplorerSettings(GroupName = "DragonflyUmbracoTheming")]
    public class DragonflyThemingApiController : DragonflyThemingApiControllerBase
    {
        private readonly IWebHostEnvironment _hostEnvironment;
        private readonly DragonflyThemingConfig _themingConfig;

        public DragonflyThemingApiController(
            IWebHostEnvironment hostEnvironment,
            IConfiguration configuration)
        {
            _hostEnvironment = hostEnvironment;
            _themingConfig = new DragonflyThemingConfig();
            configuration.GetSection(DragonflyThemingConfig.DragonflyTheming).Bind(_themingConfig);
        }

        [HttpGet("themes")]
        [ProducesResponseType<IEnumerable<string>>(StatusCodes.Status200OK)]
        public IEnumerable<string> GetThemes()
        {
            var basePath = _themingConfig.ThemeViewsAreInWwwRoot
                ? _hostEnvironment.WebRootPath
                : _hostEnvironment.ContentRootPath;

            var themesPath = Path.Combine(basePath, _themingConfig.ThemesRootFolderName.Trim('/'));

            if (!Directory.Exists(themesPath))
                return [];

            return Directory.GetDirectories(themesPath)
                .Select(Path.GetFileName)
                .Where(name => name is not null && !name.StartsWith('~'))
                .OrderBy(name => name)
                .ToList()!;
        }

        [HttpGet("css-overrides")]
        [ProducesResponseType<IEnumerable<string>>(StatusCodes.Status200OK)]
        public IEnumerable<string> GetCssOverrides()
        {
            // CSS overrides are always static files in wwwroot, regardless of ThemeViewsAreInWwwRoot
            var overridesPath = Path.Combine(
                _hostEnvironment.WebRootPath,
                _themingConfig.ThemesRootFolderName.Trim('/'),
                "~CssOverrides");

            if (!Directory.Exists(overridesPath))
                return [];

            return Directory.GetFiles(overridesPath, "*.css")
                .Select(Path.GetFileName)
                .Where(name => name is not null)
                .OrderBy(name => name)
                .ToList()!;
        }
    }
}
