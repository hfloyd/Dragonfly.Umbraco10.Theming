# TestSite

Umbraco 17 site with the Starter Kit, uSync and a demo theme. It runs as `Development`, with the login from `appsettings.Development.json`.

## Creating the database

Each Umbraco version has its own database file, such as `umbraco/Data/Umbraco-v17.sqlite.db`. It is not in Git, so a new checkout has to create it once.

The Starter Kit installer fails without an error when its templates are already on disk. The site then stays on "Website is Under Maintenance". Move the templates out of the way for the first run:

1. Stop the site, and delete any unfinished `umbraco/Data/Umbraco-v17.sqlite.db*` files.
2. From this folder, delete the templates. Git restores them in step 4.

   ```powershell
   Get-ChildItem Views\*.cshtml -Exclude _ViewImports.cshtml | Remove-Item
   ```

3. Start the site and wait until `/umbraco` shows the login page. Umbraco creates the database and user, the Starter Kit installs, and uSync imports the published content and theme settings.
4. Stop the site and restore the files that the installer changed. This also discards your own uncommitted changes in `Views`.

   ```powershell
   git restore Views
   ```

5. Rebuild and start the site again.
