import { reactive } from 'vue'
import { userStore } from './user'
import { ROUTES } from '@/router/routes'
import { navigateAfterAuth } from '@/router/index'
import { restoreSession } from '@/utils/silentLogin'

const state = reactive({
	visible: false,
	/** 强制登录：不可点遮罩关闭 */
	forced: true,
	pendingRedirect: ''
})

let openingLogin = false

function isOnLoginPage() {
	const pages = getCurrentPages()
	const cur = pages[pages.length - 1]
	const route = (cur && cur.route) || ''
	return route === 'pages/auth/login' || route.endsWith('/auth/login')
}

async function showLoginSheet(options = {}) {
	state.forced = options.forced !== false
	state.pendingRedirect = options.redirect || ''
	state.visible = false

	const restored = await restoreSession()
	if (restored) {
		onLoginSuccess()
		return Promise.resolve()
	}

	if (isOnLoginPage()) {
		return Promise.resolve()
	}
	if (openingLogin) {
		return Promise.resolve()
	}

	const q = []
	if (state.pendingRedirect) {
		q.push(`redirect=${encodeURIComponent(state.pendingRedirect)}`)
	}
	if (state.forced) {
		q.push('forced=1')
	}
	let query = q.length ? `?${q.join('&')}` : ''
	if (options.mode === 'account') {
		query += query ? '&mode=account' : '?mode=account'
	}
	const loginUrl = `${ROUTES.login}${query}`

	openingLogin = true

	return new Promise((resolve, reject) => {
		const finish = () => {
			openingLogin = false
		}
		// 强制登录用 redirectTo，避免页面栈满 / 重复 navigateTo 超时
		const go =
			state.forced !== false ? uni.redirectTo.bind(uni) : uni.navigateTo.bind(uni)
		go({
			url: loginUrl,
			success: () => {
				finish()
				resolve()
			},
			fail: (err) => {
				finish()
				const msg = (err && err.errMsg) || ''
				if (msg.includes('timeout') || msg.includes('fail')) {
					// 启动阶段 redirectTo 易超时：延迟重试，勿用 reLaunch 打登录页
					setTimeout(() => {
						uni.redirectTo({
							url: loginUrl,
							fail: () => {
								uni.navigateTo({ url: loginUrl }).catch(() => {})
							}
						})
					}, 400)
					resolve()
					return
				}
				reject(err)
			}
		})
	})
}

function hideLoginSheet() {
	if (state.forced && !userStore.isLoggedIn()) {
		return
	}
	state.visible = false
	state.pendingRedirect = ''
}

function onLoginSuccess() {
	state.visible = false
	openingLogin = false
	const redirect = state.pendingRedirect
	state.pendingRedirect = ''
	if (redirect && redirect !== ROUTES.login) {
		setTimeout(() => {
			navigateAfterAuth(redirect).catch(() => {})
		}, 200)
	}
}

export const authUiStore = {
	state,
	showLoginSheet,
	hideLoginSheet,
	onLoginSuccess
}
