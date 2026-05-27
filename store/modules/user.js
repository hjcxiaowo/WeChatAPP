import appConfig from '@/config/app'
import { getStorage, removeStorage, setStorage } from '@/utils/storage'
import { isJwtToken } from '@/utils/tokenUtil'

const state = {
	token: '',
	refreshToken: '',
	profile: null
}

function loadProfile() {
	try {
		const raw = uni.getStorageSync(appConfig.profileKey)
		if (raw && typeof raw === 'object') return raw
		if (typeof raw === 'string' && raw) return JSON.parse(raw)
	} catch {
		// ignore
	}
	return null
}

function persist() {
	setStorage(appConfig.tokenKey, state.token)
	setStorage(appConfig.refreshTokenKey, state.refreshToken)
	if (state.profile) {
		setStorage(appConfig.profileKey, state.profile)
	}
}

function init() {
	state.token = getStorage(appConfig.tokenKey, '')
	state.refreshToken = getStorage(appConfig.refreshTokenKey, '')
	state.profile = loadProfile()
	// 清理旧版环星 token（非 JWT）
	if (state.token && !isJwtToken(state.token)) {
		state.token = ''
		state.refreshToken = ''
		persist()
	}
	removeStorage(appConfig.huanxingTokenKey || 'HUANXING_TOKEN')
	removeStorage(appConfig.cookieJarKey || 'HUANXING_COOKIE_JAR')
}

function setAppSession(token, refreshToken = '') {
	state.token = token || ''
	state.refreshToken = refreshToken || ''
	persist()
}

/** @deprecated 请使用 setAppSession */
function setToken(token, refreshToken = '') {
	setAppSession(token, refreshToken)
}

function setProfile(profile) {
	state.profile = profile || null
}

function clearSession() {
	state.token = ''
	state.refreshToken = ''
	state.profile = null
	removeStorage(appConfig.tokenKey)
	removeStorage(appConfig.refreshTokenKey)
	removeStorage(appConfig.profileKey)
}

function isLoggedIn() {
	return Boolean(state.token)
}

function hasAppSession() {
	return isLoggedIn()
}

export const userStore = {
	state,
	init,
	setAppSession,
	setToken,
	setProfile,
	clearSession,
	isLoggedIn,
	hasAppSession
}
