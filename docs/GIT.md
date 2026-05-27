# Git 仓库说明

远程：[hjcxiaowo/WeChatAPP](https://github.com/hjcxiaowo/WeChatAPP)

## 克隆后

```bash
npm install
```

复制本机环境（可选）：

```bash
copy config\env.local.example.js config\env.local.js
```

在 HBuilderX 或 CLI 中编译到 **微信小程序**；开发者工具勾选「不校验合法域名」以便 `localhost` 联调。

## 勿提交

- `config/env.local.js`、`.env*`
- `unpackage/`、`node_modules/`
- 含真实密码、Token、代理 `user:pass@` 的配置

工具方法索引见 [UTILS.md](./UTILS.md)。
