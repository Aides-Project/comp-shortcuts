# Shortcuts

Use this component to review and run one shortcut on a Mac you select. It requires Aides 0.8.1 or later and Apple host capability v1 on the client and server. Production installation uses the signed Aides catalog.

## Access

Choose the target Mac and a single shortcut in the Aides authorization window. Inspect its steps in Shortcuts, describe the intended use and choose the allowed actions, input and output. Each Area needs its own binding. Aides keeps the list and the selected identifier on the target Mac. The component receives only the selected shortcut's details. The shortcut may change while retaining its identifier. Review the steps and their destinations before approving each run.

- **Review** reads the bound name, purpose, input and output types and Shortcuts app version. It cannot list or run shortcuts.
- **Run** asks for one approval. A shortcut may send information elsewhere, change files or trigger other actions. Approve only if you trust it. Cancel if the target, contents or risks are unclear.
- Only the native View can request these actions. No chat agent, script, widget, rule or background refresh can invoke them.

## Use the View

Select **Review binding** to check the target, purpose and input and output modes. The text field starts empty. Opening the page, changing its language or entering text does not run anything.

| Input mode | What to do |
| --- | --- |
| none | Leave the field blank. |
| text | Enter nonempty UTF-8 plain text up to 4 KiB. |
| file | Leave the field blank. On the target Mac, select one nonempty UTF-8 .txt file up to 128 KiB. The shortcut receives a temporary copy. |

Select **Request one run**. Check the approval details and any system prompts on the target Mac. The View can show up to 32 KiB of UTF-8 plain text. In no-output mode the returned text stays empty. Completion reports that Shortcuts finished. Verify any external effects at their destination.

If the Mac is unavailable, reconnect and unlock it. After a rename, replacement, deletion or Shortcuts update, select the intended shortcut again and reauthorize access. If a run is interrupted, a dialog blocks progress, or the output is invalid or too large, check the target and any destinations for changes. Never assume that cancellation undoes an action. Aides does not retry automatically.

## Development

Use Node.js 24.12 or later and the shared tools revision pinned in both workflows.

~~~sh
git clone https://github.com/Aides-Project/components.git .aides-tools
git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
export AIDES_COMPONENT_CLI="$PWD/.aides-tools/cli/index.mts"
for step in inspect validate locales test; do node "$AIDES_COMPONENT_CLI" "$step"; done
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use only a disposable debug workspace to check the verified archive. With a compatible debug build, set AIDES_DEBUG_SERVER to its absolute server executable path and run the following for an installation and removal check.

~~~sh
node .aides-tools/cli/isolated.mts dist/shortcuts-1.0.0.zip
~~~

These checks use synthetic data and never run an installed shortcut. The component contains no credentials, scripts or stored records. Removing the component leaves the original shortcut on its Mac.
