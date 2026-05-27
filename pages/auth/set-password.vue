<template>
	<view class="page">
		<text class="account-tip">账号：{{ account }}</text>
		<view class="field">
			<text class="field-label">设置密码</text>
			<input
				class="field-input"
				v-model="password"
				type="password"
				password
				placeholder="至少 6 位密码"
				placeholder-class="ph"
			/>
		</view>
		<view class="field">
			<text class="field-label">确认密码</text>
			<input
				class="field-input"
				v-model="passwordConfirm"
				type="password"
				password
				placeholder="请再次输入密码"
				placeholder-class="ph"
			/>
		</view>
		<button class="btn-primary" :disabled="loading" @tap="submitRegister">
			注册并登录
		</button>
	</view>
</template>

<script>
	import { registerAccount } from '@/api/modules/auth'
	import { applyAccountAuthResult } from '@/utils/authSession'
	import { validatePasswordPair } from '@/utils/password'
	import { ROUTES } from '@/router/routes'
	import { router } from '@/router'
	import { pickQueryParam } from '@/utils/routeQuery'

	export default {
		data() {
			return {
				account: '',
				password: '',
				passwordConfirm: '',
				loading: false
			}
		},
		onLoad(query) {
			this.account = pickQueryParam(query, 'account')
			if (!this.account) {
				uni.showToast({ title: '请先填写账号', icon: 'none' })
				setTimeout(() => {
					router.navigateBack().catch(() =>
						router.redirectTo(ROUTES.authRegister)
					)
				}, 800)
			}
		},
		methods: {
			async submitRegister() {
				const pwd = validatePasswordPair(this.password, this.passwordConfirm)
				if (!pwd.ok) {
					uni.showToast({ title: pwd.message, icon: 'none' })
					return
				}
				if (this.loading) return
				this.loading = true
				try {
					const res = await registerAccount({
						account: this.account,
						password: pwd.password
					})
					applyAccountAuthResult(res)
					uni.showToast({ title: '注册成功', icon: 'success' })
					setTimeout(() => {
						router.navigateAfterAuth(ROUTES.home).catch(() => {})
					}, 400)
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '注册失败',
						icon: 'none'
					})
				} finally {
					this.loading = false
				}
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

	.account-tip {
		display: block;
		font-size: 28rpx;
		color: #374151;
		margin-bottom: 32rpx;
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
		margin-top: 24rpx;
	}

	.btn-primary[disabled] {
		opacity: 0.5;
	}
</style>
