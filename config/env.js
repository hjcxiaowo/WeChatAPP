/**
 * 环境配置
 *
 * API_MODE: 'mock' | 'dev' | 'prod'
 * - 仅请求新 C 端 baseURL（/api/app/* 走真实接口）
 * - 酒店/订单等旧路径在 dev/prod 下走本地 Mock，直至新后端接口就绪
 */

/** @type {'mock'|'dev'|'prod'} */
const API_MODE = 'dev'

const APP_API_PREFIX = '/api/app/'

const PRESETS = {
	mock: {
		baseURL: 'http://localhost:19001',
		timeout: 15000,
		useMock: true
	},
	dev: {
		/** 本地联调：/api/app/* → {baseURL}/api/app/* */
		baseURL: 'http://localhost:19001',
		timeout: 20000,
		useMock: false
	},
	prod: {
		baseURL: 'https://saas.whmall.net',
		timeout: 20000,
		useMock: false
	}
}

const preset = PRESETS[API_MODE] || PRESETS.mock

/** 非 /api/app/ 的路径不再请求环星，使用本地 Mock */
export function shouldUseMockForUrl(url = '') {
	if (preset.useMock === true) {
		return true
	}
	const path = String(url).split('?')[0]
	return !path.startsWith(APP_API_PREFIX)
}

export default {
	mode: API_MODE,
	...preset,
	useMock: preset.useMock === true,
	apiMode: API_MODE,
	shouldUseMockForUrl,
	/** @deprecated 与 baseURL 相同，保留兼容 */
	appBaseURL: preset.baseURL
}
