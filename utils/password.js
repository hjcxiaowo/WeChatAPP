/** 与后端 App 账密规则一致 */
export const ACCOUNT_MIN = 3
export const ACCOUNT_MAX = 64
export const PASSWORD_MIN = 6
export const SMS_CODE_LEN = 6

export function validateAccount(account) {
	const value = String(account || '').trim()
	if (!value) {
		return { ok: false, message: `请输入账号（${ACCOUNT_MIN}-${ACCOUNT_MAX} 个字符）` }
	}
	if (value.length < ACCOUNT_MIN || value.length > ACCOUNT_MAX) {
		return { ok: false, message: `账号为 ${ACCOUNT_MIN}-${ACCOUNT_MAX} 个字符` }
	}
	return { ok: true, account: value }
}

export function isPhoneAccount(account) {
	return /^\d{11}$/.test(String(account || '').trim())
}

export function validatePhone(phone) {
	const value = String(phone || '').trim()
	if (!value) {
		return { ok: false, message: '请输入手机号' }
	}
	if (!/^\d{11}$/.test(value)) {
		return { ok: false, message: '请输入 11 位手机号' }
	}
	return { ok: true, phone: value }
}

export function validateSmsCode(code) {
	const value = String(code || '').trim()
	if (!value) {
		return { ok: false, message: '请输入验证码' }
	}
	if (!/^\d{4,8}$/.test(value)) {
		return { ok: false, message: '验证码格式不正确' }
	}
	return { ok: true, code: value }
}

export function validatePasswordPair(password, confirm) {
	const pwd = String(password || '').trim()
	const cfm = String(confirm || '').trim()
	if (!pwd) {
		return { ok: false, message: '请输入密码' }
	}
	if (pwd.length < PASSWORD_MIN) {
		return { ok: false, message: `密码至少 ${PASSWORD_MIN} 位` }
	}
	if (pwd !== cfm) {
		return { ok: false, message: '两次输入的密码不一致' }
	}
	return { ok: true, password: pwd }
}

export function validateChangePasswordForm(phone, code, password, confirm) {
	const p = validatePhone(phone)
	if (!p.ok) return p
	const c = validateSmsCode(code)
	if (!c.ok) return c
	const pwd = validatePasswordPair(password, confirm)
	if (!pwd.ok) return pwd
	return {
		ok: true,
		phone: p.phone,
		code: c.code,
		password: pwd.password
	}
}
