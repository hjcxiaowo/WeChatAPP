<template>
	<view class="page">
		<view class="brand">
			<view class="logo">
				<text class="logo-char">{{ brand.appName.charAt(0) }}</text>
			</view>
			<text class="app-name">{{ brand.appName }}</text>
			<text class="slogan">总有你要的低价</text>
		</view>

		<view class="agree-row" @tap="toggleAgree">
			<view class="checkbox" :class="{ on: agreed }">
				<text v-if="agreed" class="check">✓</text>
			</view>
			<text class="agree-txt">
				同意并遵守
				<text class="link" @tap.stop="openUser">《用户服务协议》</text>
				及
				<text class="link" @tap.stop="openPrivacy">《隐私政策》</text>
			</text>
		</view>

		<!-- #ifdef MP-WEIXIN -->
		<view v-if="viewMode !== 'account'" class="wx-block">
			<button
				class="btn-primary btn-wx"
				:disabled="loading || !agreed"
				@tap="onWxLoginTap"
			>
				微信一键登录
			</button>
			<text class="wx-hint">已注册用户授权手机号即可登录；新用户请先注册账号</text>
			<wx-two-step-login ref="wxSteps" @success="onWxLoginSuccess" />
		</view>
		<!-- #endif -->

		<!-- #ifndef MP-WEIXIN -->
		<view v-if="viewMode !== 'account'" class="wx-tip">请在微信小程序中使用微信登录</view>
		<!-- #endif -->

		<view v-if="viewMode === 'account'" class="form">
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
			<view class="field">
				<text class="field-label">密码</text>
				<input
					class="field-input"
					v-model="password"
					type="password"
					password
					placeholder="请输入密码"
					placeholder-class="ph"
				/>
			</view>
			<button
				class="btn-primary btn-account-login"
				:disabled="loading || !agreed"
				@tap="submitAccountLogin"
			>
				登录
			</button>
			<text class="reset-link center" @tap="goChangePassword">修改密码</text>
			<!-- #ifdef MP-WEIXIN -->
			<text class="switch-link" @tap="viewMode = 'wx'">使用微信一键登录</text>
			<!-- #endif -->
		</view>

		<view v-if="viewMode !== 'account'" class="alt-actions">
			<view class="btn-row">
				<button class="btn-secondary" @tap="toAccountMode">账号密码登录</button>
				<button class="btn-secondary" @tap="toRegister">注册账号</button>
			</view>
		</view>

		<view v-if="forced" class="forced-tip">完成登录后方可预订与提交订单</view>
		<text v-if="viewMode !== 'account'" class="reset-link" @tap="goChangePassword">修改密码</text>
		<view v-if="!forced" class="skip" @tap="skipLogin">暂不登录</view>
	</view>
</template>

<script>
	import { authUiStore } from '@/store'
	import { ROUTES } from '@/router/routes'
	import { router } from '@/router'
	import { hasPrivacyAgreed } from '@/components/common/privacy-agree.vue'
	import WxTwoStepLogin from '@/components/auth/wx-two-step-login.vue'
	import { restoreSession } from '@/utils/silentLogin'
	import { loginByPassword } from '@/api/modules/auth'
	import { applyAccountAuthResult } from '@/utils/authSession'
	import { validateAccount } from '@/utils/password'
	import { pickQueryParam } from '@/utils/routeQuery'
	import appConfig from '@/config/app'

	export default {
		components: { WxTwoStepLogin },
		data() {
			return {
				brand: appConfig,
				redirect: '',
				forced: true,
				agreed: false,
				loading: false,
				viewMode: 'wx',
				account: '',
				password: '',
				pendingAuthRedirect: false
			}
		},
		async onLoad(query) {
			this.redirect = pickQueryParam(query, 'redirect')
			this.forced = query && query.forced === '1'
			const restored = await restoreSession()
			if (restored) {
				this.pendingAuthRedirect = true
				return
			}
			this.agreed = hasPrivacyAgreed()
			// #ifndef MP-WEIXIN
			this.viewMode = 'account'
			// #endif
		},
		onReady() {
			if (this.pendingAuthRedirect) {
				this.pendingAuthRedirect = false
				this.afterLogin()
			}
		},
		methods: {
			toggleAgree() {
				this.agreed = !this.agreed
			},
			openUser() {
				router.navigateTo(ROUTES.legalUser).catch(() => {})
			},
			openPrivacy() {
				router.navigateTo(ROUTES.legalPrivacy).catch(() => {})
			},
			skipLogin() {
				if (this.forced) return
				router.navigateBack().catch(() => router.switchTab(ROUTES.home))
			},
			ensureAgreed() {
				if (this.agreed) return true
				uni.showToast({ title: '请先同意用户协议', icon: 'none' })
				return false
			},
			toAccountMode() {
				if (!this.ensureAgreed()) return
				this.viewMode = 'account'
			},
			toRegister() {
				if (!this.ensureAgreed()) return
				router.navigateTo(ROUTES.authRegister).catch(() => {})
			},
			goChangePassword() {
				const phone = String(this.account || '').trim()
				const url = phone
					? `${ROUTES.authChangePassword}?phone=${encodeURIComponent(phone)}`
					: ROUTES.authChangePassword
				router.navigateTo(url).catch(() => {})
			},
			async onWxLoginTap() {
				if (!this.ensureAgreed()) return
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
				this.afterLogin()
			},
			async submitAccountLogin() {
				if (!this.ensureAgreed()) return
				const acc = validateAccount(this.account)
				if (!acc.ok) {
					uni.showToast({ title: acc.message, icon: 'none' })
					return
				}
				if (!String(this.password || '').trim()) {
					uni.showToast({ title: '请输入密码', icon: 'none' })
					return
				}
				if (this.loading) return
				this.loading = true
				try {
					const res = await loginByPassword({
						account: acc.account,
						password: this.password
					})
					applyAccountAuthResult(res)
					uni.showToast({ title: '登录成功', icon: 'success' })
					this.afterLogin()
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '登录失败',
						icon: 'none'
					})
				} finally {
					this.loading = false
				}
			},
			afterLogin() {
				authUiStore.state.visible = false
				const target = this.redirect || authUiStore.state.pendingRedirect
				authUiStore.state.pendingRedirect = ''
				setTimeout(() => {
					if (target && target !== ROUTES.login) {
						router.navigateAfterAuth(target).catch(() => {
							router.switchTab(ROUTES.home).catch(() => {})
						})
						return
					}
					const pages = getCurrentPages()
					if (pages.length > 1) {
						router.navigateBack().catch(() => router.switchTab(ROUTES.home))
					} else {
						router.switchTab(ROUTES.home)
					}
				}, 300)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.page {
		min-height: 100vh;
		background: #fff;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding: 100rpx 48rpx 80rpx;
		box-sizing: border-box;
	}

	.brand {
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
		padding-bottom: 48rpx;
	}

	.logo {
		width: 160rpx;
		height: 160rpx;
		border-radius: 32rpx;
		background: linear-gradient(145deg, #3eb8c4 0%, #2aa8b8 100%);
		display: flex;
		align-items: center;
		justify-content: center;
		margin-bottom: 32rpx;
		box-shadow: 0 16rpx 48rpx rgba(46, 168, 184, 0.35);
	}

	.logo-char {
		font-size: 72rpx;
		font-weight: 700;
		color: #fff;
	}

	.app-name {
		font-size: 44rpx;
		font-weight: 700;
		color: #1a1a1a;
		margin-bottom: 12rpx;
	}

	.slogan {
		font-size: 28rpx;
		color: #9ca3af;
	}

	.agree-row {
		display: flex;
		align-items: flex-start;
		width: 100%;
		margin-bottom: 40rpx;
		gap: 12rpx;
	}

	.checkbox {
		width: 36rpx;
		height: 36rpx;
		border: 2rpx solid #3eb8c4;
		border-radius: 50%;
		flex-shrink: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		margin-top: 4rpx;
	}

	.checkbox.on {
		background: #3eb8c4;
	}

	.check {
		color: #fff;
		font-size: 22rpx;
	}

	.agree-txt {
		flex: 1;
		font-size: 24rpx;
		color: #6b7280;
		line-height: 1.5;
	}

	.link {
		color: #2aa8b8;
	}

	.form {
		width: 100%;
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
		margin-top: 16rpx;
	}

	.btn-primary[disabled] {
		opacity: 0.5;
	}

	.btn-account-login {
		height: 88rpx;
		line-height: 88rpx;
		font-size: 30rpx;
	}

	.wx-block {
		width: 100%;
	}

	.btn-wx {
		background: #07c160;
	}

	.wx-hint {
		display: block;
		text-align: center;
		font-size: 24rpx;
		color: #9ca3af;
		margin-top: 16rpx;
	}

	.alt-actions {
		width: 100%;
		margin-top: 32rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 16rpx;
	}

	.btn-row {
		display: flex;
		width: 100%;
		gap: 20rpx;
	}

	.btn-secondary {
		flex: 1;
		height: 72rpx;
		line-height: 72rpx;
		padding: 0;
		font-size: 26rpx;
		font-weight: 500;
		color: #2aa8b8;
		background: #fff;
		border: 2rpx solid #3eb8c4;
		border-radius: 36rpx;
	}

	.btn-secondary::after {
		border: none;
	}

	.switch-link {
		display: block;
		text-align: center;
		font-size: 28rpx;
		color: #2aa8b8;
		margin-top: 32rpx;
	}

	.wx-tip {
		width: 100%;
		text-align: center;
		font-size: 28rpx;
		color: #9ca3af;
		padding: 24rpx 0;
	}

	.forced-tip {
		margin-top: 24rpx;
		font-size: 24rpx;
		color: #9ca3af;
		text-align: center;
	}

	.reset-link {
		margin-top: 24rpx;
		font-size: 26rpx;
		color: #9ca3af;
	}

	.reset-link.center {
		display: block;
		width: 100%;
		text-align: center;
		margin-top: 20rpx;
	}

	.skip {
		margin-top: 32rpx;
		font-size: 28rpx;
		color: #9ca3af;
	}
</style>
