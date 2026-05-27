/** 预订单过期时间 → 倒计时 */

export function parseExpireMs(expireAt = '', expireSeconds = 0) {
	if (expireAt) {
		const t = new Date(expireAt).getTime()
		if (!Number.isNaN(t)) return t
	}
	const sec = Number(expireSeconds) || 0
	if (sec > 0) return Date.now() + sec * 1000
	return 0
}

/**
 * @returns {number} 剩余秒数；无有效截止时间时返回 -1（视为未过期，避免误弹超时）
 */
export function getCountdownRemain(expireAt = '', expireSeconds = 0) {
	const end = parseExpireMs(expireAt, expireSeconds)
	if (!end) return -1
	return Math.max(0, Math.floor((end - Date.now()) / 1000))
}

export function formatCountdown(seconds = 0) {
	const s = Math.max(0, Math.floor(seconds))
	const m = Math.floor(s / 60)
	const r = s % 60
	return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`
}

export function isPreOrderExpired(expireAt = '', expireSeconds = 0) {
	const remain = getCountdownRemain(expireAt, expireSeconds)
	if (remain < 0) return false
	return remain <= 0
}
