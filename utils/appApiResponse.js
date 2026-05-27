/** 解析 C# 外壳：{ statusCode, succeeded, data, errors }；也兼容 HTTP 200 直接返回业务体 */

import { extractApiErrorMessage } from '@/utils/apiError'

export function getAppApiErrorMessage(errors) {
	if (!errors) return '请求失败'
	const e = errors.errors ?? errors.Errors ?? errors
	if (typeof e === 'string') return e
	if (typeof e.message === 'string') return e.message
	try {
		return JSON.stringify(e)
	} catch {
		return '请求失败'
	}
}

function coerceJsonBody(body) {
	if (body == null) return null
	if (typeof body === 'string') {
		const s = body.trim()
		if (!s) return null
		try {
			return JSON.parse(s)
		} catch {
			return null
		}
	}
	return typeof body === 'object' ? body : null
}

/** 是否为登录业务体（扁平或 data 内） */
export function isAppLoginPayload(body) {
	if (!body || typeof body !== 'object') return false
	return !!(
		body.token ||
		body.Token ||
		body.needPhoneAuth != null ||
		body.NeedPhoneAuth != null
	)
}

/** 是否为 /auth/me 用户体 */
export function isAppMePayload(body) {
	if (!body || typeof body !== 'object') return false
	return !!(body.userId || body.UserId)
}

/** 是否为酒店列表/联想分页体 */
export function isAppPagedListPayload(body) {
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return false
	}
	const items = body.items ?? body.Items
	return (
		Array.isArray(items) &&
		(body.hasMore != null ||
			body.HasMore != null ||
			body.page != null ||
			body.Page != null ||
			body.total != null ||
			body.Total != null)
	)
}

/** @deprecated 使用 isAppPagedListPayload */
export function isAppSearchSuggestPayload(body) {
	return isAppPagedListPayload(body)
}

/** 预订单体（compare-price / GET|PUT pre-order / cancel） */
export function isAppPreOrderPayload(body) {
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return false
	}
	const id = body.preOrderId ?? body.PreOrderId
	return !!String(id || '').trim()
}

/** 正式订单体（confirm-order / GET order） */
export function isAppOrderPayload(body) {
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return false
	}
	const id = body.orderId ?? body.OrderId
	return !!String(id || '').trim()
}

/** PUT 预订单等仅返回成功标记 */
export function isAppMutationAckPayload(body) {
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return false
	}
	return (
		body.updated === true ||
		body.Updated === true ||
		body.cancelled === true ||
		body.Cancelled === true
	)
}

/** 是否为酒店明细+查价业务体（含 rates 为空数组） */
export function isAppHotelDetailPayload(body) {
	if (!body || typeof body !== 'object' || Array.isArray(body)) {
		return false
	}
	const code = body.hotelCode ?? body.HotelCode
	const id = body.hotelId ?? body.HotelId
	const name = body.hotelName ?? body.HotelName ?? body.hotelNameEn ?? body.HotelNameEn
	const rates = body.rates ?? body.Rates
	return !!(code || id) && (name != null || Array.isArray(rates))
}

export function isAppApiEnvelope(body) {
	if (!body || typeof body !== 'object') return false
	const s = body.succeeded ?? body.Succeeded
	return s === true || s === false
}

export function parseAppApiBody(body) {
	const raw = coerceJsonBody(body)
	if (Array.isArray(raw)) {
		return raw
	}
	if (!raw || typeof raw !== 'object') {
		throw new Error('响应格式异常')
	}

	const envelopeMsg = extractApiErrorMessage(raw)
	if (raw.error || raw.Error) {
		throw new Error(envelopeMsg || '请求失败')
	}

	const succeeded = raw.succeeded ?? raw.Succeeded
	const errors = raw.errors ?? raw.Errors
	const inner = raw.data ?? raw.Data

	if (succeeded === false) {
		throw new Error(envelopeMsg || getAppApiErrorMessage(errors))
	}

	if (succeeded === true) {
		if (Array.isArray(inner)) {
			return inner
		}
		if (inner != null && typeof inner === 'object') {
			return inner
		}
		if (isAppPreOrderPayload(raw) || isAppOrderPayload(raw)) {
			return raw
		}
		return {}
	}

	// 后端直接返回 { token, userId, ... }（无 succeeded 外壳）
	if (isAppLoginPayload(raw)) {
		return raw
	}

	const sc = raw.statusCode ?? raw.StatusCode
	if ((sc === 200 || sc === '200') && inner && typeof inner === 'object') {
		return inner
	}

	if (inner && (isAppLoginPayload(inner) || isAppMePayload(inner))) {
		return inner
	}

	if (isAppMePayload(raw)) {
		return raw
	}

	if (isAppPagedListPayload(raw)) {
		return raw
	}

	if (isAppHotelDetailPayload(raw)) {
		return raw
	}

	if (isAppPreOrderPayload(raw)) {
		return raw
	}

	if (isAppOrderPayload(raw)) {
		return raw
	}

	if (isAppMutationAckPayload(raw)) {
		return raw
	}

	throw new Error('响应格式异常')
}
