<template>
	<view v-if="active" class="wx-steps-root">
		<view v-if="step === 'wxPrivacy'" class="wx-steps-mask" @tap.stop>
			<view class="wx-steps-dialog" @tap.stop>
				<view class="wx-steps-title">用户隐私保护指引</view>
				<view class="wx-steps-desc">
					根据微信规定，需先同意《用户隐私保护指引》后，才能弹出手机号授权窗口。
				</view>
				<view class="wx-steps-actions">
					<button class="wx-steps-btn ghost" @tap="onPhoneDecline">取消</button>
					<button
						class="wx-steps-btn primary"
						plain
						hover-class="none"
						open-type="agreePrivacyAuthorization"
						@agreeprivacyauthorization="onWxPrivacyAgree"
					>
						同意隐私协议
					</button>
				</view>
			</view>
		</view>

		<view v-else-if="step === 'phone'" class="wx-steps-mask" @tap.stop>
			<view class="wx-steps-dialog" @tap.stop>
				<view class="wx-steps-title">授权手机号</view>
				<view class="wx-steps-desc">
					仅已注册用户可使用微信登录。未注册请先点击「注册账号」完成账密注册。
				</view>
				<view class="wx-steps-actions">
					<button class="wx-steps-btn ghost" :disabled="loading" @tap="onPhoneDecline">
						不同意
					</button>
					<button
						v-if="privacyReady"
						class="wx-steps-btn primary"
						plain
						hover-class="none"
						open-type="getPhoneNumber"
						:loading="loading"
						:disabled="loading"
						@getphonenumber="onPhoneAgree"
					>
						同意并授权手机号
					</button>
					<button
						v-else
						class="wx-steps-btn primary"
						plain
						hover-class="none"
						open-type="agreePrivacyAuthorization"
						@agreeprivacyauthorization="onWxPrivacyAgree"
					>
						请先同意隐私指引
					</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	import { ROUTES } from '@/router/routes'
	import { router } from '@/router'
	import { runWxOneTapLogin, isWxLoginNeedRegisterError } from '@/utils/wxOneTapLoginFlow'
	import {
		ensureWxPrivacyBeforePhone,
		isWxPrivacyAuthorized,
		mapPhoneAuthError
	} from '@/utils/wxPrivacy'

	export default {
		name: 'WxTwoStepLogin',
		emits: ['success', 'fail', 'cancel', 'needRegister'],
		data() {
			return {
				active: false,
				step: 'wxPrivacy',
				privacyReady: false,
				phoneCode: '',
				loading: false
			}
		},
		methods: {
			async refreshPrivacyReady() {
				this.privacyReady = await isWxPrivacyAuthorized()
			},
			async gotoPhoneStepIfAllowed() {
				await this.refreshPrivacyReady()
				if (!this.privacyReady) {
					this.step = 'wxPrivacy'
					return false
				}
				this.step = 'phone'
				return true
			},
			async open() {
				this.phoneCode = ''
				this.loading = false
				this.active = true
				this.step = 'wxPrivacy'
				this.privacyReady = false
				const ok = await ensureWxPrivacyBeforePhone()
				await this.refreshPrivacyReady()
				if (ok && this.privacyReady) {
					this.step = 'phone'
					return
				}
				this.step = 'wxPrivacy'
			},
			async onWxPrivacyAgree(e) {
				const errMsg = (e && e.detail && e.detail.errMsg) || ''
				const btnOk =
					errMsg === 'agreePrivacyAuthorization:ok' ||
					errMsg === 'agreePrivacyAuthorization:success'
				if (!btnOk) {
					uni.showToast({
						title: '需同意微信隐私保护指引后才能继续',
						icon: 'none'
					})
					return
				}
				await this.refreshPrivacyReady()
				if (!(await this.gotoPhoneStepIfAllowed())) {
					try {
						await ensureWxPrivacyBeforePhone()
					} catch (err) {
						console.warn('[wx-login] privacy after button:', err)
					}
					await this.gotoPhoneStepIfAllowed()
				}
			},
			close() {
				this.active = false
				this.loading = false
			},
			onPhoneDecline() {
				this.close()
				this.$emit('cancel', { reason: 'phone_declined' })
			},
			promptRegister() {
				this.close()
				this.$emit('needRegister')
				uni.showModal({
					title: '请先注册',
					content: '请使用「注册账号」完成注册后，再使用微信一键登录。',
					confirmText: '去注册',
					cancelText: '知道了',
					success: (res) => {
						if (res.confirm) {
							router.navigateTo(ROUTES.authRegister).catch(() => {})
						}
					}
				})
			},
			async onPhoneAgree(e) {
				if (!(await isWxPrivacyAuthorized())) {
					this.privacyReady = false
					this.step = 'wxPrivacy'
					uni.showToast({
						title: '请先完成微信隐私授权，再授权手机号',
						icon: 'none'
					})
					return
				}
				const detail = (e && e.detail) || {}
				const errMsg = detail.errMsg || ''
				if (!e || !detail || errMsg !== 'getPhoneNumber:ok') {
					console.warn('[wx-login] getPhoneNumber fail:', errMsg, detail)
					uni.showToast({
						title: mapPhoneAuthError(errMsg, detail),
						icon: 'none',
						duration: 3200
					})
					if (String(errMsg).includes('privacy permission')) {
						this.privacyReady = false
						this.step = 'wxPrivacy'
					}
					return
				}
				this.phoneCode = e.detail.code
				if (this.loading) return
				this.loading = true
				try {
					const out = await runWxOneTapLogin({ phoneCode: this.phoneCode })
					if (out.needPhoneAuth) {
						uni.showToast({ title: '请重新授权手机号', icon: 'none' })
						this.step = 'phone'
						return
					}
					this.finishSuccess(out)
				} catch (err) {
					if (isWxLoginNeedRegisterError(err)) {
						this.promptRegister()
						return
					}
					uni.showToast({ title: (err && err.message) || '登录失败', icon: 'none' })
					this.$emit('fail', err)
				} finally {
					this.loading = false
				}
			},
			finishSuccess(out) {
				this.close()
				this.$emit('success', out)
			}
		}
	}
</script>

<style lang="scss" scoped>
	.wx-steps-root {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		z-index: 10050;
	}

	.wx-steps-mask {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.55);
		display: flex;
		align-items: center;
		justify-content: center;
		padding: 48rpx;
		box-sizing: border-box;
	}

	.wx-steps-dialog {
		width: 100%;
		max-width: 620rpx;
		background: #fff;
		border-radius: 24rpx;
		padding: 40rpx 36rpx 32rpx;
		box-sizing: border-box;
	}

	.wx-steps-title {
		font-size: 34rpx;
		font-weight: 600;
		color: #1a1a1a;
		text-align: center;
		margin-bottom: 20rpx;
	}

	.wx-steps-desc {
		font-size: 28rpx;
		color: #6b7280;
		line-height: 1.55;
		text-align: center;
		margin-bottom: 36rpx;
	}

	.wx-steps-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 20rpx;
	}

	.wx-steps-btn {
		flex: 1;
		height: 80rpx;
		line-height: 80rpx;
		font-size: 28rpx;
		border-radius: 40rpx;
		margin: 0;
		padding: 0;
	}

	.wx-steps-btn::after {
		border: none;
	}

	.wx-steps-btn.ghost {
		background: #f3f4f6;
		color: #4b5563;
	}

	.wx-steps-btn.primary {
		background: #07c160;
		color: #fff;
	}
</style>
