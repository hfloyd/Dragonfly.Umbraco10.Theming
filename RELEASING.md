# Releasing Dragonfly.Umbraco10.Theming

Releases are published to NuGet by GitHub Actions (`.github/workflows/release.yml`) when a version tag is pushed. Building in Release on your own machine does **not** publish anything.

Two packages are always released together, with the same version:

- `Dragonfly.Umbraco10.Theming.Core` (DLL only)
- `Dragonfly.Umbraco10.Theming.Web` (full install, depends on Core)

Releases are the maintainer's decision. Agents (Claude or others) may prepare branches, release notes and pull requests, but never create or push tags, create GitHub Releases, or push packages to NuGet.

## Versioning

- The package major version matches the Umbraco major version (18.x = Umbraco 18).
- The **git tag is the version of both packages**: `18.0.0`, or `18.0.0-beta1` for a prerelease. No `v` prefix (branches already use `current/v18`).
- `VersionPrefix` in the two package `.csproj` files only affects local builds (`18.0.0-prerelease{timestamp}` in Debug). Keep it at the version you're working towards, but the tag is what gets published.

## Branches

- Each maintained Umbraco major has a `current/vNN` branch, with its own copies of the workflows.
- A release for a major is tagged on that major's branch. The release workflow stops if the tag's major doesn't match the branch, or if the tagged commit is not on that branch.
- Fixes that apply to several majors are made on one branch and cherry-picked to the others.

## Checklist

1. All changes for the release are merged into the release branch, and the **CI** check on that branch is green.
2. Update `PackageReleaseNotes` (and `VersionPrefix`, to keep local builds tidy) in both `src/Theming.Core/Dragonfly.UmbracoTheming.Core.csproj` and `src/Theming.Web/Dragonfly.UmbracoTheming.Web.csproj`. Merge that.
3. Tag the commit on the release branch and push only the tag:
   - SmartGit: Log, right-click the commit, **Add Tag**, then right-click the tag under Tags and **Push**.
   - Command line (18.x example): `git switch current/v18`, `git pull`, `git tag 18.0.0`, then `git push origin 18.0.0`.
4. Watch the **Release Package** run under the repository's Actions tab. It:
   1. checks that the tag belongs to this version branch,
   2. builds the backoffice client and fails if the committed `src/Theming.Web/wwwroot` bundle is out of date,
   3. builds and packs with the tag as the version and runs all tests, including checks on both `.nupkg` files,
   4. publishes Core, then Web, to nuget.org using Trusted Publishing,
   5. creates a GitHub Release with generated notes and both `.nupkg` files attached (marked prerelease if the tag has a `-suffix`).
5. Check that **both** packages appear on nuget.org once they have been indexed (usually within 15 minutes).

## If something fails

- **Fails before "Push to NuGet":** nothing was published. Fix the problem on the release branch, then either move the tag (`git tag -d 18.0.0`, `git push origin :refs/tags/18.0.0`, re-tag, push) or use the next patch number.
- **"Push to NuGet" fails with a 403 or authentication error:** check that the trusted publishing policy on nuget.org is active, and that the `NUGET_USER` repository secret is `HFloyd`. A new policy is only temporarily active for 7 days until its first successful publish.
- **Core was published but Web was not:** re-run the failed job. It skips the package that is already published.
- **Fails after the NuGet push (GitHub Release step):** the packages are live. Create the GitHub Release by hand from the tag; do not re-tag.
- **A bad version reached NuGet:** versions can't be deleted or replaced. Unlist both packages on nuget.org and release the next patch.

## One-time setup

- nuget.org trusted publishing policy: owner HFloyd, repository owner `hfloyd`, repository `Dragonfly.Umbraco10.Theming`, workflow file `release.yml`, no environment, packages `Dragonfly.Umbraco10.Theming.*`, scope "Push only new package versions".
- Repository secret `NUGET_USER` = `HFloyd`.
- Renaming `release.yml` or the repository requires updating the nuget.org policy.
