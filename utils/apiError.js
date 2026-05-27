/**
 * 区分「需重新登录」与「业务失败」
 * ABP / WxApp 业务异常常为 HTTP 403 + { error: { message } }，不能当 token 失效
 */

/** 从响应体提取用户可读错误文案 */
export function extractApiErrorMessage(body) {
	if (body == null) return ''
	if (typeof body === 'string') return body.trim()

	if (typeof body !== 'object') return ''

	const err = body.error ?? body.Error
	if (err && typeof err === 'object') {
		if (typeof err.message === 'string' && err.message.trim()) {
			return err.message.trim()
		}
		if (typeof err.Message === 'string' && err.Message.trim()) {
			return err.Message.trim()
		}
	}

	const errors = body.errors ?? body.Errors
	if (errors) {
		if (typeof errors === 'string') return errors.trim()
		if (typeof errors.message === 'string') return errors.message.trim()
		if (typeof errors.Message === 'string') return errors.Message.trim()
	}

	if (typeof body.message === 'string' && body.message.trim()) {
		return body.message.trim()
	}
	if (typeof body.Message === 'string' && body.Message.trim()) {
		return body.Message.trim()
	}

	return ''
}

/** 是否应清 token 并弹登录（仅明确鉴权失败） */
export function isSessionAuthFailure({ statusCode, message = '', body } = {}) {
	const msg = String(message || extractApiErrorMessage(body) || '').trim()
	const lower = msg.toLowerCase()

	if (statusCode === 401) {
		return true
	}

	// HTTP 403 在 ABP 里多为业务/UserFriendlyException，仅文案命中鉴权关键词时才登出
	if (statusCode === 403) {
		return (
			/未登录|请先登录|登录已失效|登录状态已失效|token\s*失效|token\s*过期|unauthorized|认证失败|无权限访问该资源/i.test(
				msg
			) && !/未完成的订单|请先支付或取消|余额不足|酒店不存在/i.test(msg)
		)
	}

	if (typeof body === 'object' && body && (body.code === 401 || body.Code === 401)) {
		return true
	}

	return /^(401|403)\s*$/i.test(msg) || /登录已失效|请先登录后|未授权访问/i.test(msg)
}

