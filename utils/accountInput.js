/** 登录/注册请求体中的账号字段归一化 */

export function normalizeAccountInput(data = {}) {
	return String(data.account || data.phone || data.username || '').trim()
}
