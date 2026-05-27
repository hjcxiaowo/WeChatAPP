import base from './appsettings.base'

/**
 * 开发环境默认配置（可提交）
 */
export default {
	...base,
	env: 'dev',
	baseURL: 'http://localhost:19001',
	useMock: false
}
