using Microsoft.AspNetCore.OpenApi;
using Umbraco.Cms.Api.Common.OpenApi;
using Umbraco.Cms.Api.Management.OpenApi;
using Umbraco.Cms.Core.Composing;
using Umbraco.Cms.Core.DependencyInjection;

namespace Dragonfly.UmbracoTheming.Composers
{
    public class DragonflyThemingApiComposer : IComposer
    {
        public void Compose(IUmbracoBuilder builder)
        {
            // Serves /umbraco/openapi/dragonflytheming.json, which the TypeScript client is generated from.
            builder.AddBackOfficeOpenApiDocument(Constants.ApiName, doc => doc
                .WithTitle("Dragonfly Umbraco 10 Theming Backoffice API")
                .WithBackOfficeAuthentication()
                .ConfigureOpenApiOptions(UseActionNames));
        }

        // Uses the action name as the operation ID, so the generated client gets short method names.
        private static void UseActionNames(OpenApiOptions options)
        {
            options.AddOperationTransformer((operation, context, cancellationToken) =>
            {
                if (context.Description.ActionDescriptor.RouteValues.TryGetValue("action", out var action) && action is not null)
                {
                    operation.OperationId = action;
                }

                return Task.CompletedTask;
            });
        }
    }
}
