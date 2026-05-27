# 前端工具方法索引（`utils/`）

> 新建仓库时可对照本表；**本次新增**见「通用层」一节。

## 通用层（本次提炼）

| 文件 | 导出 | 用途 |
|------|------|------|
| `utils/countdown.js` | `startSecondCountdown`, `clearSecondCountdown` | 验证码按钮 60s 倒计时（挂到 Vue 组件 `this`） |
| `utils/ui.js` | `getErrorMessage`, `toastError`, `toastSuccess`, `toastInfo` | 统一 Toast / 错误文案 |
| `utils/routeQuery.js` | `pickQueryParam`, `pickQueryParams` | `onLoad(query)` 单参/多参安全解码 |
| `utils/accountInput.js` | `normalizeAccountInput` | 登录/注册 `account`/`phone`/`username` 归一 |
| `utils/authApiMap.js` | `mapAppUser`, `mapMeData`, `mapAuthTokenResult`, `accountAuthFallback`, `parseSmsCodeSendResult`, `mapWxOneTapLoginResult` | 认证接口 `data` 字段映射（供 `api/modules/auth.js`） |

### 使用示例

```js
// 倒计时（改密页）
import { startSecondCountdown, clearSecondCountdown } from '@/utils/countdown'
startSecondCountdown(this, { seconds: 60, stateKey: 'codeCountdown', timerKey: 'codeTimer' })
onUnload() { clearSecondCountdown(this, 'codeTimer') }

// 路由参数
import { pickQueryParam } from '@/utils/routeQuery'
this.phone = pickQueryParam(query, 'phone')

// Toast
import { toastError } from '@/utils/ui'
catch (e) { toastError(e, '发送失败') }
```

## 网络与接口

| 文件 | 说明 |
|------|------|
| `utils/request.js` | `uni.request` 封装、baseURL、Token |
| `utils/appApiResponse.js` | `parseAppApiBody` — 统一 `{ statusCode, succeeded, data, errors }` |
| `utils/appPagedResponse.js` | 分页列表解析 |
| `utils/apiError.js` / `utils/httpError.js` | 业务/HTTP 错误处理 |
| `utils/formBody.js` | 表单编码 |

## 认证与会话

| 文件 | 说明 |
|------|------|
| `utils/authSession.js` | `applyMeProfile`, `applyAccountAuthResult` 写 store |
| `utils/silentLogin.js` | 启动恢复会话、`restoreSession` |
| `utils/password.js` | 账号/密码/手机号/改密表单校验 |
| `utils/tokenUtil.js` | Token 读写 |
| `utils/wxOneTapLoginFlow.js` | 微信一键登录流程 |
| `utils/wxPrivacy.js` | 隐私协议与 `getPhoneNumber` |
| `utils/wxProfileCache.js` / `wxUserProfilePrompt.js` | 头像昵称 |

## 业务映射（环星）

| 文件 | 说明 |
|------|------|
| `utils/huanxingHotel.js` / `appHotelList.js` / `appHotelDetail.js` | 酒店列表/详情 |
| `utils/huanxingOrder.js` / `appBooking.js` | 订单/预订 |
| `utils/appWallet.js` | 钱包 |
| `utils/searchParams.js` | 搜索 keyword / cityName |
| `utils/hotelPrice.js` | 价格展示 |
| `utils/preOrderExpire.js` / `pollOrderStatus.js` | 预下单过期、轮询状态 |

## 其它

| 文件 | 说明 |
|------|------|
| `utils/query.js` | `decodeQueryParam`（底层，`routeQuery` 依赖） |
| `utils/storage.js` | 本地存储 |
| `utils/date.js` / `displayDate.js` | 日期格式化 |
| `utils/region.js` | 地区数据 |

## API 模块约定

- 路径常量：`config/appApi.js`
- 认证实现：`api/modules/auth.js`（映射逻辑在 `utils/authApiMap.js`）
- 统一入口：`api/index.js`

## 发 Git 前建议（待你建仓后处理）

1. 增加 `.gitignore`：`unpackage/`、`node_modules/`、`.env*`
2. `config/env.local.js` 放本机 `baseURL`，仓库只保留 `env.local.example.js`
3. 去掉 `config/env.js` 注释中的内网 IP / 穿透地址
4. `manifest.json` 中 AppID 是否用占位符由你决定
