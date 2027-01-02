# EduWork PR / Issue 截图素材分支（`pr-assets`）

本分支是 `JJasonSun/EduWork` 专用的独立孤立分支，用于集中存放提交给 `ECNU/EduWork` PR、Issue 与验收报告的脱敏截图，避免污染源码分支或 `source-receipt.json`，也不再为每个 PR 新建独立分支。

## 使用约定

- **单分支按目录归档**：按 `<pr-NNN|issue-NNN|release-x.y.z>/` 建子目录追加提交到本分支，禁止再新建 `pr-assets/*` 分支。
- **不可变链接引用**：对外嵌入图片统一使用提交的固定 commit SHA raw 链接：
  `https://raw.githubusercontent.com/JJasonSun/EduWork/<commit-sha>/<dir>/<file>.png`
- **历史兼容**：首条合并提交保留了早期 7 条独立截图分支的父提交引用（`pr-284`、`pr-361`、`pr-374`、`pr-434`、`pr-546`、`pr-594`、`pr-595`），既有 PR 中的固定 SHA 图片链接全部永久可达。
- **脱敏要求**：上传前逐张核验无本机用户名、绝对路径、凭证、账号或私有配置。
