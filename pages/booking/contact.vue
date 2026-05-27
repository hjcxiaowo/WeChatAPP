<template>
	<view class="page">
		<view class="card">
			<phone-field v-model:country-code="countryCode" v-model:phone="phone" />
			<view class="field">
				<input v-model="email" class="input" placeholder="请输入邮箱" />
			</view>
			<view class="field">
				<input v-model="membership" class="input" placeholder="雅高心悦界(选填)" />
			</view>
			<view class="check-row" @tap="saveContact = !saveContact">
				<image
					class="box-img"
					:src="saveContact ? ICONS.checkboxOn : ICONS.checkboxOff"
					mode="aspectFit"
				/>
				<text>保存为常用联系人</text>
			</view>
		</view>

		<view class="card">
			<view class="section-title">特殊要求</view>
			<textarea
				v-model="specialRequest"
				class="textarea"
				placeholder="请输入您的特殊要求（选填）"
				maxlength="500"
			/>
			<view class="hint">我们会将您的要求转达给酒店，但无法保证一定能够满足。</view>
		</view>

		<view class="bar-placeholder" />
		<luxury-price-bar
			:price="payAmount"
			:currency="draft.currency"
			button-text="下一步"
			:show-expand="false"
			@action="goNext"
		/>
		<login-sheet />
	</view>
</template>

<script>
	import { bookingApi } from '@/api'
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import PhoneField from '@/components/form/phone-field.vue'
	import LuxuryPriceBar from '@/components/booking/luxury-price-bar.vue'
	import LoginSheet from '@/components/auth/login-sheet.vue'
	import { ICONS } from '@/config/icons'

	export default {
		components: { PhoneField, LuxuryPriceBar, LoginSheet },
		data() {
			const c = bookingDraftStore.state.contact
			return {
				ICONS,
				countryCode: c.countryCode || '+86',
				phone: c.phone || '',
				email: c.email || '',
				membership: c.membership || '',
				saveContact: c.saveContact !== false,
				specialRequest: bookingDraftStore.state.specialRequest || ''
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			payAmount() {
				return this.draft.previewTotal || this.draft.priceInclTax || 0
			}
		},
		onLoad() {
			if (!this.draft.preOrderId) {
				uni.showToast({ title: '预订单已失效', icon: 'none' })
				setTimeout(() => uni.navigateBack(), 1200)
				return
			}
			if (this.draft.hotelName) {
				uni.setNavigationBarTitle({ title: this.draft.hotelName })
			}
		},
		methods: {
			async goNext() {
				const p = String(this.phone).trim()
				if (!p) {
					uni.showToast({ title: '请填写电话号码', icon: 'none' })
					return
				}
				bookingDraftStore.patch({
					contact: {
						phone: p,
						email: String(this.email).trim(),
						countryCode: this.countryCode,
						membership: String(this.membership).trim(),
						saveContact: this.saveContact
					},
					specialRequest: String(this.specialRequest).trim()
				})
				uni.showLoading({ title: '保存中…', mask: true })
				try {
					await bookingApi.updatePreOrder(
						this.draft.preOrderId,
						bookingDraftStore.state
					)
					router.navigateTo(ROUTES.bookingPayment).catch(() => {})
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '保存失败',
						icon: 'none'
					})
				} finally {
					uni.hideLoading()
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding-bottom: 160rpx;
	}

	.card {
		margin: $spacing-md;
		padding: $spacing-lg;
		background: $color-card;
		border-radius: $radius-card;
	}

	.field {
		margin-top: $spacing-md;
	}

	.input {
		height: 88rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		padding: 0 20rpx;
		font-size: 28rpx;
		width: 100%;
		box-sizing: border-box;
	}

	.check-row {
		display: flex;
		align-items: center;
		gap: 12rpx;
		margin-top: $spacing-md;
		font-size: 26rpx;
	}

	.box-img {
		width: 36rpx;
		height: 36rpx;
		flex-shrink: 0;
	}

	.section-title {
		font-size: 36rpx;
		font-weight: 600;
		margin-bottom: $spacing-md;
	}

	.textarea {
		width: 100%;
		min-height: 200rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		padding: 20rpx;
		font-size: 28rpx;
		box-sizing: border-box;
	}

	.hint {
		margin-top: 12rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
		line-height: 1.5;
	}

	.bar-placeholder {
		height: 140rpx;
	}
</style>
