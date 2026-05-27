# AppSettings 分环境说明

## 文件约定

- `config/appsettings.base.js`：共享基础配置（无敏感信息）
- `config/appsettings.dev.js`：开发默认配置（无敏感信息）
- `config/appsettings.prod.js`：生产默认配置（无敏感信息）
- `config/appsettings.local.js`：本机私密覆盖（已在 `.gitignore`）
- `config/appsettings.local.example.js`：本机私密覆盖示例

## 使用方式

1. 复制示例：

```bash
copy config\appsettings.local.example.js config\appsettings.local.js
```

2. 在 `appsettings.local.js` 填本机私密值（不要提交）：

```js
export default {
	baseURL: 'https://your-private-proxy.example.com',
	timeout: 30000
}
```

3. 在 `config/env.js` 切换 `APP_ENV` 为 `dev` 或 `prod`。

## 合并优先级

`base/dev(or prod) < local`

即：`appsettings.local.js` 的字段会覆盖环境默认值。
