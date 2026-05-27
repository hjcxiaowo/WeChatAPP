import { canAccess } from './guard'
import { ROUTES, TAB_ROUTES } from './routes'
import { authUiStore } from '@/store'

function splitRoute(url = '') {
	const raw = String(url || '').trim()
	if (!raw) {
		return { path: '', query: '' }
	}
	const qIndex = raw.indexOf('?')
	if (qIndex === -1) {
		return { path: raw, query: '' }
	}
	return {
		path: raw.slice(0, qIndex),
		query: raw.slice(qIndex + 1)
	}
}

function isTabRoute(url = '') {
	const { path } = splitRoute(url)
	return TAB_ROUTES.includes(path)
}

/** 登录成功后的跳转：Tab 用 switchTab，避免 reLaunch 超时 */
export function navigateAfterAuth(url = '') {
	const raw = String(url || '').trim()
	if (!raw || raw === ROUTES.login || splitRoute(raw).path === ROUTES.login) {
		return router.switchTab(ROUTES.home)
	}
	if (isTabRoute(raw)) {
		return router.switchTab(splitRoute(raw).path)
	}
	return router.reLaunch(raw)
}

function openLoginPage(targetUrl) {
	authUiStore.showLoginSheet({
		redirect: targetUrl || '',
		forced: true
	})
}

function jump(method, url, options = {}) {
	if (!canAccess(url)) {
		openLoginPage(url)
		return Promise.resolve(null)
	}

	const { path } = splitRoute(url)
	const navigationMethod = isTabRoute(url) ? 'switchTab' : method
	const payload = {
		url: navigationMethod === 'switchTab' ? path : url,
		...options
	}

	return new Promise((resolve, reject) => {
		const fail = (err) => {
			const msg = (err && err.errMsg) || '页面跳转失败'
			uni.showToast({ title: msg, icon: 'none', duration: 2500 })
			reject(err)
		}
		const success = resolve

		// 微信小程序下 uni[method] 动态调用可能导致 navigateTo 静默失败
		if (navigationMethod === 'switchTab') {
			uni.switchTab({ ...payload, success, fail })
		} else if (navigationMethod === 'navigateTo') {
			uni.navigateTo({ ...payload, success, fail })
		} else if (navigationMethod === 'redirectTo') {
			uni.redirectTo({ ...payload, success, fail })
		} else if (navigationMethod === 'reLaunch') {
			uni.reLaunch({ ...payload, success, fail })
		} else {
			fail({ errMsg: `未知跳转方式: ${navigationMethod}` })
		}
	})
}

export const router = {
	navigateBack(delta = 1) {
		return new Promise((resolve, reject) => {
			uni.navigateBack({
				delta,
				success: resolve,
				fail: reject
			})
		})
	},
	navigateTo(url, options) {
		return jump('navigateTo', url, options)
	},
	redirectTo(url, options) {
		return jump('redirectTo', url, options)
	},
	reLaunch(url, options) {
		return jump('reLaunch', url, options)
	},
	switchTab(url, options) {
		return jump('switchTab', url, options)
	},
	navigateAfterAuth
}
