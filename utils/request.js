import env from '@/config/env'
import { API_DISABLED_MESSAGE, isAllowedApi } from '@/config/huanxingApi'
import { resolveMock } from '@/api/mock/registry'
import { authUiStore } from '@/store'
import { userStore } from '@/store'
import { formatHttpError } from '@/utils/httpError'
import {
	extractApiErrorMessage,
	isSessionAuthFailure
} from '@/utils/apiError'
import { isAppApiEnvelope, isAppLoginPayload } from '@/utils/appApiResponse'
import { toFormBody } from '@/utils/formBody'

let forcingReLogin = false

/** @deprecated 仅兼容旧 success 分支；新逻辑请用 isSessionAuthFailure */
function isAuthFailureResponse(statusCode, responseData) {
	return isSessionAuthFailure({ statusCode, body: responseData })
}

function buildURL(url) {
	if (/^https?:\/\//.test(url)) {
		return url
	}
	const base = String(env.baseURL || '').replace(/\/$/, '')
	const path = String(url).startsWith('/') ? url : `/${url}`
	return `${base}${path}`
}

function handleUnauthorized(message) {
	const msg = message || '登录已失效，请重新登录'
	userStore.clearSession()
	if (!forcingReLogin) {
		forcingReLogin = true
		uni.showToast({ title: msg, icon: 'none', duration: 2500 })
		authUiStore.showLoginSheet({ forced: true }).catch(() => {})
		setTimeout(() => {
			forcingReLogin = false
		}, 2000)
	}
	return Promise.reject(new Error(msg))
}

function normalizeBody(body) {
	if (!body || typeof body !== 'object') {
		return body
	}

	const errMsg = extractApiErrorMessage(body)
	if (body.error || body.Error) {
		return { error: true, message: errMsg || '请求失败' }
	}

	const skipCodeCheck = isAppApiEnvelope(body) || isAppLoginPayload(body)
	if (typeof body.code === 'number' && !skipCodeCheck) {
		if (body.code === 401) {
			return { unauthorized: true, message: body.message || errMsg }
		}
		if (body.code !== 0) {
			return { error: true, message: body.message || errMsg || '请求失败' }
		}
	}
	const succeeded = body.succeeded ?? body.Succeeded
	if (succeeded === false) {
		return { error: true, message: errMsg || '请求失败' }
	}
	return body
}

function rejectBusinessOrAuth(statusCode, responseData, reject) {
	const msg = extractApiErrorMessage(responseData) || `请求失败（${statusCode}）`
	if (isSessionAuthFailure({ statusCode, message: msg, body: responseData })) {
		handleUnauthorized(msg || '登录状态已失效，请重新登录').catch(reject)
		return
	}
	reject(new Error(msg))
}

export function request(options = {}) {
	const {
		url = '',
		method = 'GET',
		data = {},
		header = {},
		timeout = env.timeout,
		contentType = 'json',
		fullResponse = false
	} = options

	if (env.useMock || env.shouldUseMockForUrl(url)) {
		return resolveMock({ url, method, data }).then((body) => {
			const normalized = normalizeBody(body)
			if (normalized && normalized.unauthorized) {
				return handleUnauthorized(normalized.message)
			}
			if (normalized && normalized.error) {
				return Promise.reject(new Error(normalized.message))
			}
			return body
		})
	}

	if (!isAllowedApi(url, method)) {
		return Promise.reject(new Error(API_DISABLED_MESSAGE))
	}

	const token = userStore.state.token
	const isForm = contentType === 'form'
	const nextHeader = {
		'Content-Type': isForm
			? 'application/x-www-form-urlencoded; charset=UTF-8'
			: 'application/json; charset=UTF-8',
		Accept: 'application/json',
		...header
	}
	if (token) {
		nextHeader.Authorization = `Bearer ${token}`
	}

	const upperMethod = String(method).toUpperCase()
	const payload =
		upperMethod === 'GET'
			? data
			: isForm
				? options.formFlat && data && typeof data === 'object'
					? data
					: toFormBody(data)
				: data != null && typeof data === 'object'
					? JSON.stringify(data)
					: data

	return new Promise((resolve, reject) => {
		uni.request({
			url: buildURL(url),
			method,
			data: payload,
			header: nextHeader,
			timeout,
			success: (res) => {
				const { statusCode, data: responseData, header: resHeader, cookies } = res

				const normalized = normalizeBody(responseData)
				if (normalized && normalized.unauthorized) {
					handleUnauthorized(normalized.message).catch(reject)
					return
				}
				if (normalized && normalized.error) {
					reject(new Error(normalized.message))
					return
				}

				if (statusCode >= 200 && statusCode < 300) {
					if (fullResponse) {
						resolve({
							data: responseData,
							header: resHeader,
							cookies,
							statusCode
						})
						return
					}
					resolve(responseData)
					return
				}

				rejectBusinessOrAuth(statusCode, responseData, reject)
			},
			fail: (error) => {
				reject(new Error(formatHttpError(error)))
			}
		})
	})
}
