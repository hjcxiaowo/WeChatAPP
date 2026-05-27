import { request } from '@/utils/request'
import { parseAppApiBody } from '@/utils/appApiResponse'
import {
	AUTH_CHANGE_PASSWORD_PATH,
	AUTH_CHANGE_PASSWORD_SEND_CODE_PATH,
	AUTH_LOGIN_PATH,
	AUTH_ME_PATH,
	AUTH_REGISTER_PATH,
	WX_ONE_TAP_LOGIN_PATH
} from '@/config/appApi'
import { normalizeAccountInput } from '@/utils/accountInput'
import {
	accountAuthFallback,
	mapAuthTokenResult,
	mapMeData,
	mapWxOneTapLoginResult,
	parseSmsCodeSendResult
} from '@/utils/authApiMap'
import { validateChangePasswordForm, validatePhone } from '@/utils/password'

/** 当前用户 GET /api/app/auth/me */
export function getMe() {
	return request({
		url: AUTH_ME_PATH,
		method: 'GET'
	}).then((envelope) => {
		const result = parseAppApiBody(envelope)
		return {
			code: 0,
			message: 'ok',
			data: mapMeData(result)
		}
	})
}

/** @deprecated 请使用 getMe */
export function getSession() {
	return getMe()
}

/** 账号密码登录 POST /api/app/auth/login */
export function loginByPassword(data = {}) {
	const account = normalizeAccountInput(data)
	const password = String(data.password || '').trim()
	if (!account || !password) {
		return Promise.reject(new Error('请输入账号和密码'))
	}
	return request({
		url: AUTH_LOGIN_PATH,
		method: 'POST',
		data: { account, password }
	}).then((envelope) => {
		const result = parseAppApiBody(envelope)
		return {
			code: 0,
			message: 'ok',
			data: mapAuthTokenResult(result, accountAuthFallback(account))
		}
	})
}

/** 注册 POST /api/app/auth/register */
export function registerAccount(data = {}) {
	const account = normalizeAccountInput(data)
	const password = String(data.password || '').trim()
	if (!account || !password) {
		return Promise.reject(new Error('请填写账号与密码'))
	}
	return request({
		url: AUTH_REGISTER_PATH,
		method: 'POST',
		data: { account, password }
	}).then((envelope) => {
		const result = parseAppApiBody(envelope)
		return {
			code: 0,
			message: 'ok',
			data: mapAuthTokenResult(result, accountAuthFallback(account))
		}
	})
}

/** 修改密码 · 发送验证码 POST /api/app/auth/change-password/send-code */
export function sendChangePasswordCode(data = {}) {
	const phone = String(data.phone || '').trim()
	const v = validatePhone(phone)
	if (!v.ok) {
		return Promise.reject(new Error(v.message))
	}
	return request({
		url: AUTH_CHANGE_PASSWORD_SEND_CODE_PATH,
		method: 'POST',
		data: { phone: v.phone }
	}).then((envelope) => {
		const result = parseAppApiBody(envelope)
		const parsed = parseSmsCodeSendResult(result)
		return {
			code: 0,
			message: parsed.message,
			data: {
				phone: v.phone,
				...parsed
			}
		}
	})
}

/** 修改密码 POST /api/app/auth/change-password */
export function changePassword(data = {}) {
	const v = validateChangePasswordForm(
		data.phone,
		data.code,
		data.password || data.newPassword,
		data.confirmPassword || data.passwordConfirm
	)
	if (!v.ok) {
		return Promise.reject(new Error(v.message))
	}
	return request({
		url: AUTH_CHANGE_PASSWORD_PATH,
		method: 'POST',
		data: {
			phone: v.phone,
			code: v.code,
			password: v.password,
			confirmPassword: String(
				data.confirmPassword || data.passwordConfirm || v.password
			).trim()
		}
	}).then((envelope) => {
		parseAppApiBody(envelope)
		return {
			code: 0,
			message: 'ok',
			data: { phone: v.phone, changed: true }
		}
	})
}

/** 微信一键登录（仅登录，注册走 auth/register）POST /api/app/wx-mini/one-tap-login */
export function wxOneTapLogin(data = {}) {
	const code = String(data.code || '').trim()
	if (!code) {
		return Promise.reject(new Error('code 不能为空'))
	}
	const phoneCode = String(data.phoneCode || data.phone || '').trim()
	const nickname = String(data.nickname || '').trim()
	const avatar = String(data.avatar || '').trim()
	const body = { code }
	if (phoneCode) body.phoneCode = phoneCode
	if (nickname) body.nickname = nickname
	if (avatar) body.avatar = avatar

	return request({
		url: WX_ONE_TAP_LOGIN_PATH,
		method: 'POST',
		data: body
	}).then((envelope) => {
		const result = parseAppApiBody(envelope)
		return {
			code: 0,
			message: 'ok',
			data: mapWxOneTapLoginResult(result, { nickname, avatar })
		}
	})
}
