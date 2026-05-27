import { getStorage, setStorage } from '@/utils/storage'
import { userStore } from '@/store'

const WX_PROFILE_CACHE_KEY = 'WX_PROFILE_CACHE_V1'

/** 登录页预填：优先当前 profile，其次本地上次微信资料 */
export function loadWxProfileForLogin() {
	const cached = getStorage(WX_PROFILE_CACHE_KEY, null) || {}
	const p = userStore.state.profile || {}
	return {
		nickname: String(p.nickname || cached.nickname || '').trim(),
		avatar: String(p.avatar || cached.avatar || '').trim()
	}
}

export function saveWxProfileCache({ nickname = '', avatar = '' } = {}) {
	const next = {
		nickname: String(nickname || '').trim(),
		avatar: String(avatar || '').trim()
	}
	if (!next.nickname && !next.avatar) return
	setStorage(WX_PROFILE_CACHE_KEY, next)
}
