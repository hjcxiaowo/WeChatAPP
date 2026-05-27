/** 登录资料：默认昵称/头像（已废弃 getUserProfile，改用 chooseAvatar + nickname 输入） */



export const DEFAULT_WX_AVATAR = '/static/logo.png'



/** 未同步微信资料时的默认昵称，如 wx_k3j8f2a1 */

export function buildDefaultWxNickname() {

	const part = Date.now().toString(36) + Math.random().toString(36).slice(2, 8)

	return 'wx_' + part.slice(-12)

}



export function getDefaultLoginProfile() {

	return {

		nickname: buildDefaultWxNickname(),

		avatar: DEFAULT_WX_AVATAR,

		synced: false

	}

}


