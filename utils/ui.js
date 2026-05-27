/**
 * 统一 Toast（错误文案优先取 Error.message）
 */

export function getErrorMessage(err, fallback = '操作失败') {
	if (!err) return fallback
	if (typeof err === 'string') return err.trim() || fallback
	return String(err.message || err.Message || fallback).trim() || fallback
}

export function toastError(err, fallback = '操作失败') {
	uni.showToast({
		title: getErrorMessage(err, fallback),
		icon: 'none'
	})
}

export function toastSuccess(title, duration = 2000) {
	uni.showToast({
		title: String(title || '操作成功'),
		icon: 'success',
		duration
	})
}

export function toastInfo(title, duration = 2500) {
	uni.showToast({
		title: String(title || ''),
		icon: 'none',
		duration
	})
}
