/**
 * 认证相关接口 data 映射（与 api/modules/auth.js 解耦，便于复用与单测）
 */

import { isPhoneAccount } from '@/utils/password'

export function mapAppUser(result = {}, fallback = {}) {
	return {
		id: result.userId || result.UserId || fallback.id || '',
		phone: result.phone || result.Phone || fallback.phone || '',
		openId: result.openId || result.OpenId || fallback.openId || '',
		nickname:
			result.nickname ||
			result.Nick ||
			result.nick ||
			fallback.nickname ||
			'',
		avatar: result.avatar || result.Avatar || fallback.avatar || ''
	}
}

export function mapMeData(result = {}) {
	const user = mapAppUser(result)
	return {
		userId: result.userId || result.UserId || user.id,
		phone: user.phone,
		openId: user.openId,
		user,
		orderTotalCount: Number(result.orderTotalCount ?? result.OrderTotalCount ?? 0) || 0,
		pendingPaymentCount:
			Number(result.pendingPaymentCount ?? result.PendingPaymentCount ?? 0) || 0,
		refundCount: Number(result.refundCount ?? result.RefundCount ?? 0) || 0,
		availableBalance:
			Number(result.availableBalance ?? result.AvailableBalance ?? 0) || 0,
		frozenBalance: Number(result.frozenBalance ?? result.FrozenBalance ?? 0) || 0,
		upcomingOrderCount:
			Number(result.upcomingOrderCount ?? result.UpcomingOrderCount ?? 0) || 0,
		pendingConfirmCount:
			Number(result.pendingConfirmCount ?? result.PendingConfirmCount ?? 0) || 0,
		completedOrderCount:
			Number(result.completedOrderCount ?? result.CompletedOrderCount ?? 0) || 0
	}
}

export function accountAuthFallback(account) {
	const acc = String(account || '').trim()
	return isPhoneAccount(acc) ? { phone: acc } : {}
}

export function mapAuthTokenResult(result = {}, fallback = {}) {
	const phone =
		result.phone != null || result.Phone != null
			? result.phone || result.Phone || ''
			: fallback.phone || ''
	return {
		token: result.token || result.Token || '',
		refreshToken: result.refreshToken || result.RefreshToken || '',
		userId: result.userId || result.UserId,
		phone,
		openId: result.openId || result.OpenId || fallback.openId || '',
		isNewUser: !!(result.isNewUser ?? result.IsNewUser),
		user: mapAppUser({ ...result, phone }, fallback)
	}
}

/** 发验证码成功 data（须在 succeeded.data 内） */
export function parseSmsCodeSendResult(result = {}) {
	return {
		message: result.message || result.Message || '验证码已发送',
		resendSeconds:
			Number(result.resendSeconds ?? result.ResendSeconds ?? 60) || 60,
		expireSeconds:
			Number(result.expireSeconds ?? result.ExpireSeconds ?? 600) || 600
	}
}

export function mapWxOneTapLoginResult(result = {}, extra = {}) {
	const nickname = String(extra.nickname || '').trim()
	const avatar = String(extra.avatar || '').trim()
	return {
		token: result.token || result.Token || '',
		refreshToken: result.refreshToken || result.RefreshToken || '',
		userId: result.userId || result.UserId,
		phone: result.phone || result.Phone || '',
		openId: result.openId || result.OpenId || '',
		isNewUser:
			result.isNewUser != null || result.IsNewUser != null
				? !!(result.isNewUser ?? result.IsNewUser)
				: result.isRegistered != null || result.IsRegistered != null
					? !(result.isRegistered ?? result.IsRegistered)
					: false,
		needPhoneAuth: !!(result.needPhoneAuth ?? result.NeedPhoneAuth),
		user: mapAppUser(result, { nickname, avatar })
	}
}
