<template>
	<view class="page">
		<view class="hero-bg" />
		<booking-summary-card :benefits="planBenefits" />

		<view class="form-card">
			<view class="form-head">
				<text class="form-title">基本信息</text>
				<text class="form-meta">{{ guestRoomText }}</text>
			</view>
			<view class="guest-label">
				<text>入住人</text>
				<text class="link">添加同住人</text>
			</view>
			<view class="name-row">
				<input v-model="lastName" class="input half" placeholder="姓(拼音)" />
				<input v-model="firstName" class="input half" placeholder="名(拼音)" />
			</view>
			<view class="gender-row">
				<view class="gopt" :class="{ on: gender === '男' }" @tap="gender = '男'">男</view>
				<view class="gopt" :class="{ on: gender === '女' }" @tap="gender = '女'">女</view>
			</view>
			<view class="section-label">联系信息</view>
			<phone-field v-model:country-code="countryCode" v-model:phone="phone" />
		</view>

		<view class="bar-placeholder" />
		<luxury-price-bar
			:price="payAmount"
			:currency="draft.currency"
			button-text="下一步"
			@action="goNext"
		/>
	</view>
</template>

<script>
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import BookingSummaryCard from '@/components/booking/booking-summary-card.vue'
	import PhoneField from '@/components/form/phone-field.vue'
	import LuxuryPriceBar from '@/components/booking/luxury-price-bar.vue'

	export default {
		components: { BookingSummaryCard, PhoneField, LuxuryPriceBar },
		data() {
			const g = bookingDraftStore.state.guest
			const c = bookingDraftStore.state.contact
			return {
				lastName: g.lastName || '',
				firstName: g.firstName || '',
				gender: g.gender || '',
				countryCode: c.countryCode || '+86',
				phone: c.phone || ''
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			payAmount() {
				return this.draft.previewTotal || this.draft.priceInclTax || 0
			},
			guestRoomText() {
				return bookingDraftStore.getGuestRoomText()
			},
			planBenefits() {
				return [
					'视房态升房',
					'赠送早餐',
					'100USD酒店消费抵扣',
					'提前入住',
					'延迟退房',
					'欢迎礼遇'
				]
			}
		},
		onLoad() {
			if (!bookingDraftStore.state.preOrderId) {
				uni.showToast({ title: '请先完成预订锁价', icon: 'none' })
				setTimeout(() => uni.navigateBack(), 1200)
				return
			}
			if (!bookingDraftStore.state.ratePlanId) {
				uni.showToast({ title: '请先选择价格计划', icon: 'none' })
				setTimeout(() => uni.navigateBack(), 1200)
				return
			}
			if (this.draft.hotelName) {
				uni.setNavigationBarTitle({ title: this.draft.hotelName })
			}
		},
		methods: {
			goNext() {
				if (!this.lastName.trim() || !this.firstName.trim()) {
					uni.showToast({ title: '请填写入住人拼音姓名', icon: 'none' })
					return
				}
				const name = `${this.lastName.trim()}/${this.firstName.trim()}`
				bookingDraftStore.patch({
					guest: {
						lastName: this.lastName.trim(),
						firstName: this.firstName.trim(),
						gender: this.gender,
						name
					},
					contact: {
						...this.draft.contact,
						countryCode: this.countryCode,
						phone: String(this.phone).trim()
					}
				})
				router.navigateTo(ROUTES.bookingContact).catch(() => {})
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

	.hero-bg {
		height: 120rpx;
		background: linear-gradient(180deg, $color-primary 0%, $color-bg 100%);
		margin-bottom: -80rpx;
	}

	.form-card {
		margin: $spacing-md;
		padding: $spacing-lg;
		background: $color-card;
		border-radius: $radius-card;
	}

	.form-head {
		display: flex;
		justify-content: space-between;
		align-items: center;
		margin-bottom: $spacing-md;
	}

	.form-title {
		font-size: 36rpx;
		font-weight: 600;
	}

	.form-meta {
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.guest-label {
		display: flex;
		justify-content: space-between;
		font-size: 28rpx;
		margin-bottom: 12rpx;
	}

	.link {
		color: $color-primary;
		font-size: 26rpx;
	}

	.name-row {
		display: flex;
		gap: 16rpx;
	}

	.input {
		height: 88rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		padding: 0 20rpx;
		font-size: 28rpx;
		margin-bottom: 16rpx;
	}

	.half {
		flex: 1;
	}

	.gender-row {
		display: flex;
		gap: 24rpx;
		margin-bottom: $spacing-md;
	}

	.gopt {
		padding: 12rpx 32rpx;
		border: 1rpx solid $color-border;
		border-radius: 32rpx;
		font-size: 28rpx;
	}

	.gopt.on {
		border-color: $color-primary;
		background: rgba(26, 58, 82, 0.08);
		color: $color-primary;
	}

	.section-label {
		font-size: 28rpx;
		font-weight: 600;
		margin: $spacing-md 0 12rpx;
	}

	.bar-placeholder {
		height: 140rpx;
	}
</style>
