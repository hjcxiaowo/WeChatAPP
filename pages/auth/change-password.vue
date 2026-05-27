<template>
	<view class="page">
		<text class="desc">
			验证手机号后修改登录密码。验证码暂不发短信，请点击「获取验证码」后在数据库中查询。
		</text>

		<view class="field">
			<text class="field-label">手机号</text>
			<input
				class="field-input"
				v-model="phone"
				type="number"
				maxlength="11"
				placeholder="请输入 11 位手机号"
				placeholder-class="ph"
			/>
		</view>

		<view class="field">
			<text class="field-label">验证码</text>
			<view class="code-row">
				<input
					class="field-input code-input"
					v-model="code"
					type="number"
					maxlength="8"
					placeholder="请输入验证码"
					placeholder-class="ph"
				/>
				<button
					class="btn-code"
					:disabled="codeSending || codeCountdown > 0"
					@tap="sendCode"
				>
					{{ codeBtnText }}
				</button>
			</view>
		</view>

		<view class="field">
			<text class="field-label">新密码</text>
			<input
				class="field-input"
				v-model="password"
				type="password"
				password
				placeholder="至少 6 位"
				placeholder-class="ph"
			/>
		</view>

		<view class="field">
			<text class="field-label">确认新密码</text>
			<input
				class="field-input"
				v-model="confirmPassword"
				type="password"
				password
				placeholder="请再次输入新密码"
				placeholder-class="ph"
			/>
		</view>

		<button class="btn-primary" :disabled="submitting" @tap="submit">确认修改</button>
	</view>
</template>

<script>
	import {
		changePassword,
		sendChangePasswordCode
	} from '@/api/modules/auth'
	import {
		clearSecondCountdown,
		startSecondCountdown
	} from '@/utils/countdown'
	import { validateChangePasswordForm, validatePhone } from '@/utils/password'
	import { pickQueryParam } from '@/utils/routeQuery'
	import { toastError, toastInfo } from '@/utils/ui'

	const DEFAULT_RESEND_SECONDS = 60

	export default {
		data() {
			return {
				phone: '',
				code: '',
				password: '',
				confirmPassword: '',
				codeSending: false,
				submitting: false,
				codeCountdown: 0,
				codeTimer: null
			}
		},
		computed: {
			codeBtnText() {
				if (this.codeCountdown > 0) {
					return `${this.codeCountdown}s`
				}
				return '获取验证码'
			}
		},
		onLoad(query) {
			this.phone = pickQueryParam(query, 'phone')
		},
		onUnload() {
			clearSecondCountdown(this, 'codeTimer')
		},
		methods: {
			async sendCode() {
				const v = validatePhone(this.phone)
				if (!v.ok) {
					toastInfo(v.message)
					return
				}
				if (this.codeSending || this.codeCountdown > 0) return
				this.codeSending = true
				try {
					const res = await sendChangePasswordCode({ phone: v.phone })
					const payload = (res && res.data) || {}
					const seconds =
						Number(payload.resendSeconds) || DEFAULT_RESEND_SECONDS
					startSecondCountdown(this, {
						seconds,
						stateKey: 'codeCountdown',
						timerKey: 'codeTimer'
					})
					toastInfo(res.message || payload.message || '验证码已发送')
				} catch (e) {
					toastError(e, '发送失败')
				} finally {
					this.codeSending = false
				}
			},
			async submit() {
				const v = validateChangePasswordForm(
					this.phone,
					this.code,
					this.password,
					this.confirmPassword
				)
				if (!v.ok) {
					toastInfo(v.message)
					return
				}
				if (this.submitting) return
				this.submitting = true
				try {
					await changePassword({
						phone: v.phone,
						code: v.code,
						password: v.password,
						confirmPassword: v.password
					})
					uni.showModal({
						title: '修改成功',
						content: '密码已更新，请使用新密码登录',
						showCancel: false,
						success: () => {
							uni.navigateBack()
						}
					})
				} catch (e) {
					toastError(e, '修改失败')
				} finally {
					this.submitting = false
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

	.desc {
		display: block;
		font-size: 26rpx;
		color: #6b7280;
		line-height: 1.6;
		margin-bottom: 40rpx;
	}

	.field {
		margin-bottom: 28rpx;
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

	.code-row {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.code-input {
		flex: 1;
		min-width: 0;
	}

	.btn-code {
		flex-shrink: 0;
		height: 96rpx;
		line-height: 96rpx;
		padding: 0 24rpx;
		font-size: 26rpx;
		color: #2aa8b8;
		background: #fff;
		border: 2rpx solid #3eb8c4;
		border-radius: 16rpx;
		white-space: nowrap;
	}

	.btn-code::after {
		border: none;
	}

	.btn-code[disabled] {
		opacity: 0.55;
		color: #9ca3af;
		border-color: #d1d5db;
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
</style>
