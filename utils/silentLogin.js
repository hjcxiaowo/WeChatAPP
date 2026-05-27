import { authApi } from '@/api'
import { userStore } from '@/store'
import { applyMeProfile } from '@/utils/authSession'
import { isSessionAuthFailure } from '@/utils/apiError'

let restorePromise = null

function isAuthError(err) {
	return isSessionAuthFailure({ message: (err && err.message) || '' })
}

function isNetworkError(err) {
	const msg = String((err && err.message) || err || '')
	return /timeout|超时|网络|ECONNREFUSED|connect|request:fail/i.test(msg)
}

/**
 * 静默恢复登录：本地有 JWT → 请求后端校验 → 成功则无需再授权手机号
 */
export async function restoreSession() {
	userStore.init()
	if (!userStore.hasAppSession()) {
		return false
	}
	if (restorePromise) {
		return restorePromise
	}

	restorePromise = (async () => {
		try {
			const res = await authApi.getMe()
			applyMeProfile(res)
			return true
		} catch (err) {
			if (isAuthError(err)) {
				userStore.clearSession()
				return false
			}
			if (isNetworkError(err)) {
				// 网络不可达时不视为已登录，避免登录页误判后 reLaunch 超时
				return false
			}
			return userStore.hasAppSession()
		}
	})().finally(() => {
		restorePromise = null
	})

	return restorePromise
}

/** @deprecated 请使用 restoreSession */
export function trySilentLogin() {
	return restoreSession()
}
