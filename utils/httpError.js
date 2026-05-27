/** 将 uni.request / 网络错误转为用户可读文案 */
export function formatHttpError(error) {
	if (!error) return '网络异常，请稍后重试'

	const msg = String(error.errMsg || error.message || error)

	if (msg.includes('timeout') || msg.includes('超时')) {
		return '请求超时，请检查网络或稍后重试'
	}
	if (msg.includes('fail') && msg.includes('url not in domain')) {
		return '未配置合法域名，请在微信后台添加 request 域名'
	}
	if (msg.includes('CONNECTION_REFUSED') || msg.includes('localhost')) {
		return '无法连接服务器，请确认 API 地址与 useMock 配置'
	}
	if (msg.includes('request:fail')) {
		return '网络请求失败，请检查网络连接'
	}

	return msg.length > 80 ? '请求失败，请稍后重试' : msg
}
