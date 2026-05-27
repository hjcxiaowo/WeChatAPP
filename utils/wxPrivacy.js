/**
 * 微信小程序隐私合规：必须先完成官方隐私授权，再允许 getPhoneNumber
 * @see https://developers.weixin.qq.com/miniprogram/dev/framework/user-privacy/
 */

function wxApi() {
	// #ifdef MP-WEIXIN
	return typeof wx !== 'undefined' ? wx : null
	// #endif
	return null
}

/** 是否已完成微信官方隐私授权（未授权则不得调 getPhoneNumber） */
export function isWxPrivacyAuthorized() {
	return new Promise((resolve) => {
		const api = wxApi()
		if (!api || !api.getPrivacySetting) {
			resolve(true)
			return
		}
		api.getPrivacySetting({
			success: (res) => resolve(!res.needAuthorization),
			// 查询失败时按「未授权」处理，避免直接弹出手机号导致 104
			fail: () => resolve(false)
		})
	})
}

/** 主动唤起微信官方隐私授权弹窗 */
export function requireWxPrivacyAuthorize() {
	return new Promise((resolve, reject) => {
		const api = wxApi()
		if (!api) {
			resolve()
			return
		}
		const after = () => {
			isWxPrivacyAuthorized().then((ok) => {
				if (ok) resolve()
				else reject(new Error('PRIVACY_DENIED'))
			})
		}
		if (api.requirePrivacyAuthorize) {
			api.requirePrivacyAuthorize({
				success: after,
				fail: (err) => reject(err || new Error('PRIVACY_DENIED'))
			})
			return
		}
		if (api.openPrivacyAuthorization) {
			api.openPrivacyAuthorization({
				success: after,
				fail: (err) => reject(err || new Error('PRIVACY_DENIED')),
				complete: () => {}
			})
			return
		}
		reject(new Error('PRIVACY_API_UNAVAILABLE'))
	})
}

/**
 * 登录前门禁：已授权则通过；未授权则弹官方隐私窗
 * @returns {Promise<boolean>}
 */
export async function ensureWxPrivacyBeforePhone() {
	if (await isWxPrivacyAuthorized()) {
		return true
	}
	try {
		await requireWxPrivacyAuthorize()
		return await isWxPrivacyAuthorized()
	} catch (e) {
		console.warn('[wxPrivacy] requirePrivacyAuthorize fail:', e)
		return false
	}
}

/** App 启动：未授权则先弹官方隐私（不阻塞太久，失败交给登录页二次引导） */
export function syncWxPrivacyOnLaunch() {
	return ensureWxPrivacyBeforePhone().catch(() => false)
}

/** @deprecated 使用 isWxPrivacyAuthorized */
export function checkWxPrivacyNeed() {
	return isWxPrivacyAuthorized().then((ok) => !ok)
}

/** 将 getPhoneNumber 失败原因转为可展示的提示 */
export function mapPhoneAuthError(errMsg = '', detail = {}) {
	const msg = String(errMsg || '').trim()
	const errno = detail && detail.errno != null ? String(detail.errno) : ''

	// errno 112：后台隐私指引未声明「手机号」收集项
	if (
		errno === '112' ||
		msg.includes('not declared in the privacy agreement') ||
		msg.includes('api scope is not declared')
	) {
		return '请管理员在微信公众平台「用户隐私保护指引」中勾选并发布「手机号」'
	}
	if (!msg) {
		return '未获取到手机号授权结果，请重试'
	}
	if (msg.includes('user deny') || msg.includes('cancel') || msg.includes('拒绝')) {
		return '您已拒绝授权手机号，无法登录'
	}
	if (
		msg.includes('privacy permission') ||
		msg.includes('errno:104') ||
		errno === '104'
	) {
		return '请先同意微信《用户隐私保护指引》'
	}
	if (msg.includes('no permission')) {
		return '小程序未开通手机号能力，请在微信公众平台配置'
	}
	if (msg.includes('fail')) {
		return '手机号授权失败，请稍后重试或使用真机预览'
	}
	return '需授权手机号才能登录'
}
