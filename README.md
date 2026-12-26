# Shortcuts

## Overview

Use Shortcuts in Aides to review one shortcut on a Mac you choose and
request a single run. You approve each run individually.

## Features

- Select Shortcuts in chat to open the native View. The card shows no
  shortcut details, input or output. Opening it runs no actions.
- **Review binding** shows the selected shortcut's name, purpose, input
  and output types, and Shortcuts app version without running it.
- **Request one run** lets you supply plain text, choose a text file on
  the target Mac or run without input, depending on your authorization.
- Read up to 32 KiB of UTF-8 plain text in **Returned text**. If you chose
  no output, this field stays empty.
- Use the native View in English or Simplified Chinese. Opening the View,
  switching languages and typing in the text field start no requests.

## Getting started

1. After installing Shortcuts, add it to an Area and open that Area's
   component settings.
2. Choose the target Mac and one shortcut in the Aides authorization
   window. Inspect its steps in Shortcuts. Describe the intended use and
   choose the allowed actions, input and output. Each Area needs its own
   binding.
3. In the Shortcuts View, select **Review binding**. Check the Mac,
   shortcut, purpose and input and output modes.
4. Prepare the input as described below. Select **Request one run**.
   Check the approval details and any system prompts on the target Mac.
   Cancel if you are unsure about the target, steps or risks.

## Examples

- **Text input**. Bind a shortcut that changes text to uppercase and
  returns the result. Enter `Sample` in **Text input** and approve one
  run. Look for `SAMPLE` in **Returned text**. Text input must be nonempty
  UTF-8 plain text up to 4 KiB.
- **File input**. To count words in a sample document with a shortcut
  that accepts files, leave the field blank. On the target Mac, choose one
  nonempty UTF-8 `.txt` file up to 128 KiB. The shortcut receives a
  temporary copy.
- **No input**. For a shortcut that returns the current date, leave the
  field blank and use text output.

## Requirements

Shortcuts 1.1.0 requires Aides 0.8.3 or later with Apple v1 and chat
summary v1 support on both the client and server. The target Mac must
have Shortcuts and the intended shortcut.
If the Mac is unavailable, reconnect and unlock it. The component needs no
separate account. Official installation requires the signed Aides catalog.

## Permissions

Only the native View can request a review or a run. Chat agents, scripts,
widgets, rules and background refresh cannot invoke either action. Aides
keeps the list and identifier on the target Mac. The component can read
only the selected shortcut's details. Removing the component leaves the
original shortcut on its Mac.

Aides cannot verify the steps. They can change while the identifier stays
the same. A shortcut may send data elsewhere, change files or trigger
other actions. Inspect the steps and destinations in Shortcuts before
each approval. After a rename, replacement, deletion or Shortcuts update,
select the intended shortcut again and reauthorize access.

Completion means Shortcuts finished. Verify external changes at their
destination. If a dialog blocks progress, a run is interrupted or the
output is invalid or too large, check the Mac and any destinations before
trying again. Cancellation may leave changes in place. Aides never retries
automatically.

## Development

Use Node.js 24.12 or later and shared tools supporting chat entries.
While the workflow pin predates this feature, set `AIDES_TOOLS` to an
absolute path to a reviewed checkout with chat support. The commands
below use the workflow pin when no path is set.

~~~sh
if [ -z "${AIDES_TOOLS:-}" ]; then
  git clone https://github.com/Aides-Project/components.git .aides-tools
  git -C .aides-tools checkout --detach "$(awk -F@ '/uses: Aides-Project/{print $2}' .github/workflows/check.yml)"
  AIDES_TOOLS="$PWD/.aides-tools"
fi
export AIDES_COMPONENT_CLI="$AIDES_TOOLS/cli/index.mts"
for step in inspect validate locales test; do node "$AIDES_COMPONENT_CLI" "$step"; done
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test 'test/**/*.test.{js,mjs,cjs,ts,mts,cts}'
node "$AIDES_COMPONENT_CLI" package
node "$AIDES_COMPONENT_CLI" verify dist/*.zip dist/*.sha256
~~~

Use only a disposable debug workspace to check the verified archive. With a compatible debug build, set AIDES_DEBUG_SERVER to its absolute server executable path and run the following for an installation and removal check.

~~~sh
node "$AIDES_TOOLS/cli/isolated.mts" dist/shortcuts-1.1.0.zip
~~~

These checks use synthetic data and never run an installed shortcut. The component contains no credentials, scripts or stored records. Removing the component leaves the original shortcut on its Mac.

Only files under `component/` enter the ZIP. The archive is for isolated
testing. Official GitHub Releases document changes and do not distribute
installable packages.

## Contributing

Read the [contribution guide](CONTRIBUTING.md) and the
[development checklist](AGENTS.md). Include a synthetic regression case
with each change. Update the [changelog](CHANGELOG.md) before release.

## License

[MIT](LICENSE). Retain the copyright and permission notice in copies.
