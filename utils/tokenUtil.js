/** 判断是否为 JWT（新 C 端 access token），避免写入环星 YueJiaToken Cookie */

export function isJwtToken(token = '') {
	const s = String(token || '').trim()
	if (!s) return false
	const parts = s.split('.')
	return parts.length === 3 && parts[0].startsWith('eyJ')
}
