<script>
	import appConfig from '@/config/app'
	import { userStore, bookingDraftStore } from '@/store'
	import { restoreSession } from '@/utils/silentLogin'
	import { isWxPrivacyAuthorized, syncWxPrivacyOnLaunch } from '@/utils/wxPrivacy'

	export default {
		globalData: {
			config: appConfig,
			user: userStore.state,
			bookingDraft: bookingDraftStore.state
		},
		async onLaunch() {
			console.log('App Launch')
			userStore.init()
			bookingDraftStore.init()
			// 不阻塞首屏：隐私与 session 后台执行
			syncWxPrivacyOnLaunch().then(async (ok) => {
				const privacyOk = await isWxPrivacyAuthorized()
				console.log('[App] wx privacy authorized:', privacyOk)
			})
			restoreSession().catch(() => {})
		},
		onShow() {
			console.log('App Show')
		},
		onHide() {
			console.log('App Hide')
		}
	}
</script>

<style lang="scss">
	@import '@/styles/variables.scss';

	page {
		background-color: $color-bg;
		color: $color-text;
		font-size: $font-body;
	}
</style>
