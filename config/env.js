import devSettings from './appsettings.dev'
import prodSettings from './appsettings.prod'

/**
 * 环境配置
 *
 * APP_ENV: 'dev' | 'prod'
 * - dev/prod 基础配置放在 appsettings.*.js
 * - 本机私密覆盖放 appsettings.local.js（已 git ignore）
 */
/** @type {'dev'|'prod'} */
const APP_ENV = 'dev'

const PRESETS = {
	dev: devSettings,
	prod: prodSettings
}

function loadLocalSettings() {
	// 通过安全 require 读取可选文件，文件不存在时静默回退。
	// 注意：使用函数变量避免打包器把它当成强依赖。
	const safeRequire = typeof require === 'function' ? require : null
	if (!safeRequire) return {}
	try {
		const mod = safeRequire('./appsettings.local.js')
		return (mod && (mod.default || mod)) || {}
	} catch (e) {
		return {}
	}
}

const preset = PRESETS[APP_ENV] || PRESETS.dev
const localSettings = loadLocalSettings()
const merged = {
	...preset,
	...localSettings
}

/** 非 /api/app/ 的路径不再请求环星，使用本地 Mock */
export function shouldUseMockForUrl(url = '') {
	if (merged.useMock === true) {
		return true
	}
	const path = String(url).split('?')[0]
	return !path.startsWith(merged.apiPrefix || '/api/app/')
}

export default {
	mode: APP_ENV,
	...merged,
	useMock: merged.useMock === true,
	apiMode: APP_ENV,
	shouldUseMockForUrl,
	/** @deprecated 与 baseURL 相同，保留兼容 */
	appBaseURL: merged.baseURL
}
