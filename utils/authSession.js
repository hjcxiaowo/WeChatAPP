import { userStore } from '@/store'

/** GET /api/app/auth/me 写入 store（含订单统计字段） */
export function applyMeProfile(res) {
	const data = (res && res.data) || res || {}
	const user = data.user || data
	if (!user || typeof user !== 'object') return

	const profile = {
		id: user.id || user.userId || data.userId || '',
		phone: user.phone || data.phone || '',
		openId: user.openId || data.openId || '',
		nickname: user.nickname || user.nick || user.Nick || '',
		avatar: user.avatar || user.Avatar || '',
		orderTotalCount: Number(data.orderTotalCount ?? 0) || 0,
		pendingPaymentCount: Number(data.pendingPaymentCount ?? 0) || 0,
		refundCount: Number(data.refundCount ?? 0) || 0,
		availableBalance: Number(data.availableBalance ?? data.AvailableBalance ?? 0) || 0,
		frozenBalance: Number(data.frozenBalance ?? data.FrozenBalance ?? 0) || 0,
		upcomingOrderCount:
			Number(data.upcomingOrderCount ?? data.UpcomingOrderCount ?? 0) || 0,
		pendingConfirmCount:
			Number(data.pendingConfirmCount ?? data.PendingConfirmCount ?? 0) || 0,
		completedOrderCount:
			Number(data.completedOrderCount ?? data.CompletedOrderCount ?? 0) || 0
	}
	if (profile.id || profile.phone || profile.nickname) {
		userStore.setProfile(profile)
	}
	return profile
}

/** @deprecated 请使用 applyMeProfile */
export function applySessionProfile(res) {
	return applyMeProfile(res)
}

/** 新后端微信一键登录 */
export function applyWxOneTapResult(res) {
	const data = res && res.data
	if (!data || typeof data !== 'object') {
		throw new Error((res && res.message) || '登录失败')
	}
	if (data.needPhoneAuth) {
		return {
			needPhoneAuth: true,
			openId: data.openId || (data.user && data.user.openId) || '',
			userId: data.userId || (data.user && data.user.id) || ''
		}
	}
	if (!data.token) {
		throw new Error('登录成功但未返回 token')
	}
	userStore.setAppSession(data.token, data.refreshToken || '')
	const profile = {
		...(data.user && typeof data.user === 'object' ? data.user : {}),
		phone: (data.user && data.user.phone) || data.phone || '',
		openId: (data.user && data.user.openId) || data.openId || ''
	}
	if (profile.id || profile.phone || profile.nickname) {
		userStore.setProfile(profile)
	}
	return {
		needPhoneAuth: false,
		isNewUser: !!data.isNewUser,
		token: data.token,
		user: data.user
	}
}

/** 账号密码登录 / 注册（与微信登录共用 token 写入逻辑） */
export function applyAccountAuthResult(res) {
	return applyWxOneTapResult(res)
}
