<template>

	<view v-if="visible" class="login-sheet-root">

		<view class="mask" @tap="onMaskTap" />

		<view class="sheet" @tap.stop>

			<view class="handle" />

			<view class="title">登录后继续</view>

			<view class="desc">已注册用户授权手机号即可登录；新用户请先注册账号</view>



			<!-- #ifdef MP-WEIXIN -->

			<button
				class="btn-primary"
				:disabled="loading"
				@tap="onWxLoginTap"
			>

				微信一键登录

			</button>

			<wx-two-step-login ref="wxSteps" @success="onWxLoginSuccess" />

			<!-- #endif -->



			<!-- #ifndef MP-WEIXIN -->

			<view class="wx-tip">请在微信小程序中使用一键登录</view>

			<!-- #endif -->



			<view v-if="!forced" class="skip" @tap="close">暂不登录</view>

			<view v-else class="forced-tip">完成登录后方可继续</view>

		</view>

	</view>

</template>



<script>

	import { authUiStore } from '@/store'

	import WxTwoStepLogin from '@/components/auth/wx-two-step-login.vue'



	export default {

		components: { WxTwoStepLogin },

		data() {

			return {

				loading: false
			}

		},

		computed: {

			visible() {

				return authUiStore.state.visible

			},

			forced() {

				return authUiStore.state.forced

			}

		},

		methods: {

			onMaskTap() {

				authUiStore.hideLoginSheet()

			},

			close() {

				authUiStore.hideLoginSheet()

			},

			async onWxLoginTap() {
				if (this.loading) return
				const steps = this.$refs.wxSteps
				if (!steps || !steps.open) return
				this.loading = true
				try {
					await steps.open()
				} finally {
					this.loading = false
				}
			},

			onWxLoginSuccess() {
				uni.showToast({ title: '登录成功', icon: 'success' })
				authUiStore.onLoginSuccess()
			}

		}

	}

</script>



<style lang="scss" scoped>

	@import '@/styles/variables.scss';



	.login-sheet-root {

		position: fixed;

		left: 0;

		right: 0;

		top: 0;

		bottom: 0;

		z-index: 9999;

	}



	.mask {

		position: absolute;

		left: 0;

		right: 0;

		top: 0;

		bottom: 0;

		background: rgba(0, 0, 0, 0.5);

	}



	.sheet {

		position: absolute;

		left: 0;

		right: 0;

		bottom: 0;

		padding: 24rpx $spacing-lg calc(#{$spacing-lg} + env(safe-area-inset-bottom));

		background: $color-card;

		border-radius: 24rpx 24rpx 0 0;

	}



	.handle {

		width: 64rpx;

		height: 8rpx;

		margin: 0 auto 24rpx;

		background: $color-border;

		border-radius: 4rpx;

	}



	.title {

		font-size: 36rpx;

		font-weight: 600;

		text-align: center;

	}



	.desc {

		margin: 16rpx 0 32rpx;

		font-size: 26rpx;

		color: $color-text-secondary;

		text-align: center;

		line-height: 1.5;

	}



	.btn-primary {

		height: 88rpx;

		line-height: 88rpx;

		background: #07c160;

		color: #fff;

		font-size: 32rpx;

		border-radius: $radius-btn;

		margin-bottom: 16rpx;

	}



	.btn-link-account {

		height: 72rpx;

		line-height: 72rpx;

		background: transparent;

		color: $color-primary;

		font-size: 28rpx;

	}



	.btn-link-account::after {

		border: none;

	}



	.wx-tip {

		font-size: 26rpx;

		color: $color-text-secondary;

		text-align: center;

		margin-bottom: 24rpx;

	}



	.skip,

	.forced-tip {

		text-align: center;

		font-size: 26rpx;

		color: $color-text-secondary;

		padding: 16rpx;

	}



	.forced-tip {

		color: $color-accent;

	}

</style>

