import { getStorage, removeStorage, setStorage } from '@/utils/storage'

const CREDENTIALS_KEY = 'HUANXING_AUTO_LOGIN_V1'

/** 保存环星账号密码（用于下次静默登录） */
export function saveHuanxingCredentials(logincode, password) {
	const code = String(logincode || '').trim()
	const pwd = String(password || '')
	if (!code || !pwd) return
	setStorage(CREDENTIALS_KEY, { logincode: code, password: pwd })
}

export function getHuanxingCredentials() {
	const raw = getStorage(CREDENTIALS_KEY, null)
	if (!raw || typeof raw !== 'object') return null
	const logincode = String(raw.logincode || '').trim()
	const password = String(raw.password || '')
	if (!logincode || !password) return null
	return { logincode, password }
}

export function clearHuanxingCredentials() {
	removeStorage(CREDENTIALS_KEY)
}
