<template>
	<view v-if="visible" class="root">
		<view class="mask" />
		<view class="dialog">
			<view class="title">服务协议与隐私政策</view>
			<view class="body">
				请您阅读并同意
				<text class="link" @tap.stop="openUser">《用户协议》</text>
				与
				<text class="link" @tap.stop="openPrivacy">《隐私政策》</text>
				后使用{{ appName }}服务。
			</view>
			<view class="btn-row">
				<view class="btn ghost" @tap="onDisagree">不同意</view>
				<view class="btn primary" @tap="onAgree">同意并继续</view>
			</view>
		</view>
	</view>
</template>

<script>
	import appConfig from '@/config/app'
	import { ROUTES } from '@/router/routes'
	import { router } from '@/router'
	import { getStorage, setStorage } from '@/utils/storage'

	const KEY = 'PRIVACY_AGREED_V1'

	export function hasPrivacyAgreed() {
		return getStorage(KEY, '') === '1'
	}

	export function setPrivacyAgreed() {
		setStorage(KEY, '1')
	}

	export default {
		data() {
			return {
				visible: false,
				appName: appConfig.appName
			}
		},
		mounted() {
			if (!hasPrivacyAgreed()) {
				this.visible = true
			}
		},
		methods: {
			openUser() {
				router.navigateTo(ROUTES.legalUser).catch(() => {})
			},
			openPrivacy() {
				router.navigateTo(ROUTES.legalPrivacy).catch(() => {})
			},
			onAgree() {
				setPrivacyAgreed()
				this.visible = false
				this.$emit('agreed')
			},
			onDisagree() {
				uni.showModal({
					title: '提示',
					content: '需同意协议后方可使用本小程序',
					showCancel: false
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.root {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 10000;
	}

	.mask {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.55);
	}

	.dialog {
		position: absolute;
		left: 48rpx;
		right: 48rpx;
		top: 50%;
		transform: translateY(-50%);
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-lg;
	}

	.title {
		font-size: 34rpx;
		font-weight: 600;
		text-align: center;
		margin-bottom: $spacing-md;
	}

	.body {
		font-size: 28rpx;
		line-height: 1.6;
		color: $color-text-secondary;
	}

	.link {
		color: $color-primary;
	}

	.btn-row {
		display: flex;
		gap: $spacing-md;
		margin-top: $spacing-lg;
	}

	.btn {
		flex: 1;
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		border-radius: $radius-btn;
		font-size: 28rpx;
	}

	.ghost {
		background: $color-bg;
		color: $color-text-secondary;
	}

	.primary {
		background: $color-primary;
		color: #fff;
	}
</style>
