/**
 * 秒级倒计时（验证码重发、按钮冷却等）
 * 用于 Vue2 Options API：在组件 data 上挂 stateKey / timerKey，在 onUnload 里 clear。
 */

export function clearSecondCountdown(ctx, timerKey = '_secondCountdownTimer') {
	if (!ctx || !ctx[timerKey]) return
	clearInterval(ctx[timerKey])
	ctx[timerKey] = null
}

/**
 * @param {object} ctx 组件实例 this
 * @param {{ seconds?: number, stateKey?: string, timerKey?: string, onDone?: Function }} options
 * @returns {number} 起始秒数
 */
export function startSecondCountdown(ctx, options = {}) {
	const {
		seconds = 60,
		stateKey = 'countdownSeconds',
		timerKey = '_secondCountdownTimer',
		onDone
	} = options

	clearSecondCountdown(ctx, timerKey)
	const total = Math.max(1, Math.floor(Number(seconds) || 60))
	ctx[stateKey] = total

	ctx[timerKey] = setInterval(() => {
		if (ctx[stateKey] <= 1) {
			ctx[stateKey] = 0
			clearSecondCountdown(ctx, timerKey)
			if (typeof onDone === 'function') {
				onDone()
			}
			return
		}
		ctx[stateKey] -= 1
	}, 1000)

	return total
}
