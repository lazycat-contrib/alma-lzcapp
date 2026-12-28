# Alma (LazyCat LPK)

[Alma](https://github.com/yetone/alma) 的懒猫微服打包：以 `ghcr.io/yetone/alma-server`
镜像运行 Alma 的无头服务端（AI 智能体底座 / herdr 的 GUI 客户端），在微服内运行
Claude Code、Codex 等各类 Agent，并通过浏览器或配对的手机随时与它们对话。

- 包名：`community.lazycat.app.alma`
- 版本跟随上游镜像 tag（`0.4.XXXX`），由 Action 每日检查并自动更新
- 镜像交付：**CNB 模式**（复制到 CNB 制品仓库并钉住 digest），不提交官方商店
  （官方商店已有同应用上架）
- 需要懒猫系统 1.6.0+。应用使用容器网络，懒猫网关经 `alma:23002` 访问
  容器内的 TCP 代理，再转发到 Alma 的 `127.0.0.1:23001`，无需映射宿主机端口。

## 文件

| 文件 | 说明 |
| --- | --- |
| `package.yml` | 包元数据（名称、版本、权限声明） |
| `lzc-manifest.yml` | 运行结构：启动命令、upstreams、健康检查、数据目录 |
| `content/` | 启动脚本和 TCP 代理，使用镜像自带的 Bash 和 Node.js |
| `lzc-build.yml` | 构建配置 |
| `lzc-deploy-params.yml` | 部署设置向导（工具审批模式必选，自动更新可选） |
| `icon.png` | 应用图标（512×512） |
| `.github/lazycat-action.yml` | Action 配置（镜像版本源、CNB 交付、商店策略） |
| `.github/workflows/lazycat.yml` | 定时检查上游镜像并发布到喵喵商店的 workflow |

## 数据目录

线程、设置、提供商密钥与 Agent 配置都在容器内 `/home/alma`，映射到
`/lzcapp/var/alma`，随应用生命周期管理，升级不丢失，备份时整目录拷走即可。

## GitHub 配置

### Variables（Settings → Secrets and variables → Actions → Variables）

| 变量 | 说明 |
| --- | --- |
| `CNB_REPO_SLUG_LOWERCASE` | **必填**。CNB 制品仓库路径，如 `team/alma`；镜像将复制为 `docker.cnb.cool/team/alma/alma:<tag>@sha256:…` |

### Secrets（Settings → Secrets and variables → Actions → Secrets）

| Secret | 说明 |
| --- | --- |
| `CNB_TOKEN` | **必填**。CNB 访问令牌，需具备制品仓库的推送与拉取权限 |
| `APPSTORE_URL` | **必填**。喵喵（社区）商店地址 |
| `APPSTORE_TOKEN` | **必填**。喵喵商店令牌 |
| `APP_ID` | 喵喵商店的应用 ID（已有应用时填写；缺失时按 `stores.private.name` 精确匹配） |
| `PRIVATE_STORE_GROUP_CODES` | 可选。私有分组码，逗号分隔 |
| `GH_REPO_TOKEN` | 可选。仓库 Website 同步（目标仓库 Administration: write） |

> 无需 `LZC_API_TOKEN`：本仓库不启用官方商店，镜像交付为 CNB 模式，不走懒猫镜像源。

## 本地构建

```bash
# 需要 lzc-cli v2.0.0+（npm install -g @lazycatcloud/lzc-cli@2.0.0）
lzc-cli project release -o dist/alma.lpk
lzc-cli lpk info dist/alma.lpk
```

> 首次在仓库中运行 Action 后，`lzc-manifest.yml` 的 `image` 会被改写为 CNB 的
> digest 钉住引用（`docker.cnb.cool/<repo>/alma:<tag>@sha256:…`）。提交的初始值
> 为上游源镜像，便于本地直接构建。

## 注意事项

- 上游服务默认每 30 分钟检查并自动更新自身；可通过设置向导的「自动更新」参数改为
  仅下载或关闭。
- Web 入口要求懒猫登录，`ALMA_ALLOWED_ORIGINS` 只校验浏览器来源，不提供认证。
  能访问服务的人可执行 shell 命令，请只授权可信用户，不要公开代理端口。
- 容器网络下手机局域网直连可能不可用，需使用中继；`23019` 不是 Web 端口。
