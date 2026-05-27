import { authApi } from '@/api'
import { userStore } from '@/store'
import { applyWxOneTapResult } from '@/utils/authSession'
import { saveWxProfileCache } from '@/utils/wxProfileCache'
import { buildDefaultWxNickname } from '@/utils/wxUserProfilePrompt'

const NOT_REGISTERED_MSG = '该账号尚未注册，请先使用「注册账号」完成注册'

/**
 * 微信一键登录（仅已注册用户；新用户请走 POST /api/app/auth/register）
 * @param {{ phoneCode: string }} extra
 */
export async function runWxOneTapLogin(extra = {}) {
	const phoneCode = String(extra.phoneCode || extra.phone || '').trim()
	if (!phoneCode) {
		throw new Error('请先授权手机号')
	}

	const loginRes = await uni.login({ provider: 'weixin' })
	if (!loginRes || !loginRes.code) {
		throw new Error('未获取到微信授权')
	}

	const res = await authApi.wxOneTapLogin({
		code: loginRes.code,
		phoneCode
	})
	const out = applyWxOneTapResult(res)

	if (out.needPhoneAuth) {
		return out
	}

	// 兼容旧版一键注册：若仍返回新用户则撤销会话并引导账密注册
	if (out.isNewUser) {
		userStore.clearSession()
		throw new Error(NOT_REGISTERED_MSG)
	}

	const profile = out.user || {}
	saveWxProfileCache({
		nickname: profile.nickname || buildDefaultWxNickname(),
		avatar: profile.avatar || '',
		phone: profile.phone || ''
	})

	return out
}

export function isWxLoginNeedRegisterError(err) {
	const msg = String((err && err.message) || '')
	return (
		msg === NOT_REGISTERED_MSG ||
		/未注册|尚未注册|请先注册|not\s*register/i.test(msg)
	)
}
