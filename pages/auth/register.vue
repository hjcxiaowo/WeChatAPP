<template>
	<view class="page">
		<view class="field">
			<text class="field-label">手机号 / 账号</text>
			<input
				class="field-input"
				v-model="account"
				type="text"
				placeholder="3-64 位账号，11 位数字可作手机号"
				placeholder-class="ph"
			/>
		</view>
		<text class="hint">下一步设置登录密码（需输入两次确认）</text>
		<button class="btn-primary" :disabled="loading" @tap="goSetPassword">下一步</button>
	</view>
</template>

<script>
	import { ROUTES } from '@/router/routes'
	import { router } from '@/router'
	import { validateAccount } from '@/utils/password'

	export default {
		data() {
			return {
				account: '',
				loading: false
			}
		},
		methods: {
			goSetPassword() {
				const acc = validateAccount(this.account)
				if (!acc.ok) {
					uni.showToast({ title: acc.message, icon: 'none' })
					return
				}
				const url =
					ROUTES.authSetPassword +
					'?account=' +
					encodeURIComponent(acc.account)
				router.navigateTo(url).catch(() => {})
			}
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		min-height: 100vh;
		background: #fff;
		padding: 48rpx;
		box-sizing: border-box;
	}

	.field {
		margin-bottom: 24rpx;
	}

	.field-label {
		display: block;
		font-size: 26rpx;
		color: #6b7280;
		margin-bottom: 12rpx;
	}

	.field-input {
		width: 100%;
		height: 96rpx;
		padding: 0 28rpx;
		background: #f5f6f8;
		border-radius: 16rpx;
		font-size: 30rpx;
		box-sizing: border-box;
	}

	.ph {
		color: #c4c8cf;
	}

	.hint {
		display: block;
		font-size: 24rpx;
		color: #9ca3af;
		margin-bottom: 40rpx;
		line-height: 1.5;
	}

	.btn-primary {
		width: 100%;
		height: 96rpx;
		line-height: 96rpx;
		background: linear-gradient(90deg, #3eb8c4 0%, #2aa8b8 100%);
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
		border-radius: 48rpx;
		border: none;
	}

	.btn-primary[disabled] {
		opacity: 0.5;
	}
</style>
