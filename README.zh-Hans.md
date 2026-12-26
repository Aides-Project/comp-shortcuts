# 快捷指令

## 概览 {#overview}

在 Aides 中查看所选 Mac 上的一条快捷指令，并请求运行一次。每次运行都需要你单独批准。

## 功能 {#features}

- 在聊天中选择“快捷指令”，即可从卡片打开原生视图。卡片不显示指令详情或输入输出，打开时不会发起任何操作。
- 点击“查看绑定”即可核对所选快捷指令的名称、用途、输入和输出类型，以及“快捷指令”应用版本。查看时不会运行指令。
- 点击“请求运行一次”时，根据授权，你可以提供纯文本、在目标 Mac 上选择一个文本文件，或不提供输入。
- “返回文本”最多显示 32 KiB 的 UTF-8 纯文本。选择无输出时，此字段留空。
- 原生视图支持英文和简体中文。打开视图、切换语言或输入文字都不会发起请求。

## 使用入门 {#getting-started}

1. 安装后，将“快捷指令”添加到一个领域，再打开该领域的组件设置。
2. 在 Aides 授权窗口中选择目标 Mac 和一条快捷指令。在“快捷指令”应用里检查其步骤，填写用途，选择允许的操作、输入和输出。每个领域都需要单独绑定。
3. 在组件视图中点击“查看绑定”，核对 Mac、指令、用途和输入输出方式。
4. 按下方示例准备输入，点击“请求运行一次”。核对审批详情和目标 Mac 上的系统提示。对目标、步骤或风险拿不准时，请取消。

## 示例 {#examples}

- **文本输入。** 绑定一条将字母转为大写并返回结果的指令。在“输入文本”中填写 `Sample`，批准运行一次，在“返回文本”中查看 `SAMPLE`。输入必须为非空的 UTF-8 纯文本，最多 4 KiB。
- **文件输入。** 要用接受文件的指令统计示例文档的词数，请将文本框留空。在目标 Mac 上选择一个非空的 UTF-8 `.txt` 文件，最多 128 KiB。快捷指令收到的是临时副本。
- **无输入。** 使用返回当前日期的指令时，将文本框留空并选择文本输出。

## 使用要求 {#requirements}

“快捷指令”1.1.0 需要 Aides 0.8.3 或更高版本，客户端和工作区服务器都需支持 Apple 宿主能力 v1 和聊天摘要 v1。目标 Mac 上须有“快捷指令”应用和要使用的指令。如果 Mac 不可用，请重新连接并解锁。组件本身无须额外账户。正式安装须通过 Aides 签名目录。

## 权限与数据 {#permissions}

只有原生视图能请求查看或运行。聊天智能体、脚本、小组件、规则和后台刷新都不能发起这两种操作。快捷指令列表和标识留在目标 Mac 上。组件只能读取所选指令的详情。移除组件不会删除 Mac 上的原指令。

Aides 无法核实指令内部步骤。即使标识相同，步骤也可能已经改变。指令可能向外发送数据、修改文件或触发其他操作。每次批准前，请在“快捷指令”应用中检查步骤和发送目标。指令改名、替换、删除或应用更新后，请重新选择并授权。

运行结束只表示“快捷指令”已完成运行。请在目标位置核实外部更改。若对话框阻塞执行、运行中断、输出无效或过大，请先检查目标 Mac 和接收方的实际结果，再决定是否重试。取消操作可能保留已经发生的更改。Aides 不会自动重试。

## 开发 {#development}

使用 Node.js 24.12 或更高版本，以及支持聊天入口的共享工具。工作流固定的版本尚未支持此功能时，请将 `AIDES_TOOLS` 设为已审查且支持聊天入口的工具检出目录绝对路径。未设置时，以下命令默认使用工作流固定的版本。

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

请只在一次性调试工作区中检查已验证的归档。使用兼容的调试版本，将 `AIDES_DEBUG_SERVER` 设为服务器可执行文件的绝对路径，再运行以下命令测试安装和卸载。

~~~sh
node "$AIDES_TOOLS/cli/isolated.mts" dist/shortcuts-1.1.0.zip
~~~

这些检查使用合成数据，不会运行已安装的快捷指令。组件不含凭据、脚本或已存记录。移除组件不会删除 Mac 上的原指令。

只有 `component/` 下的文件进入 ZIP。归档用于隔离测试。官方 GitHub Release 记录变更，不提供安装包。

## 参与贡献 {#contributing}

请阅读[贡献指南](CONTRIBUTING.md)和[开发清单](AGENTS.md)。每次变更请附上合成回归用例，发布前更新[更新日志](CHANGELOG.zh-Hans.md)。

## 许可 {#license}

采用 [MIT 许可证](LICENSE)。复制时请保留版权及许可声明。
