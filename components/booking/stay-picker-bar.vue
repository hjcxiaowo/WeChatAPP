<template>
	<view class="stay-bar" :class="{ compact }">
		<view class="date-block">
			<text class="lbl">{{ compact ? '入住' : '入住' }}</text>
			<picker mode="date" :value="draft.checkIn" :start="minDate" @change="onCheckIn">
				<view class="date-val">{{ checkInText }}</view>
			</picker>
		</view>
		<view class="nights-pill">{{ nights }}晚</view>
		<view class="date-block align-r">
			<text class="lbl">退房</text>
			<picker mode="date" :value="draft.checkOut" :start="draft.checkIn" @change="onCheckOut">
				<view class="date-val">{{ checkOutText }}</view>
			</picker>
		</view>
		<view
			v-if="showGuests"
			class="guest-block"
			hover-class="guest-block-hover"
			@tap.stop="openGuests"
		>
			<text class="lbl">房间/人数</text>
			<view class="date-val guest-val">
				<text>{{ guestRoomText }}</text>
				<arrow-icon direction="right" :size="24" />
			</view>
		</view>
	</view>
</template>

<script>
	import { bookingDraftStore } from '@/store'
	import { formatDateCN } from '@/utils/displayDate'
	import { normalizeStay, todayStr } from '@/utils/date'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { ArrowIcon },
		props: {
			compact: { type: Boolean, default: false },
			showGuests: { type: Boolean, default: true }
		},
		emits: ['guest-tap', 'stay-change'],
		data() {
			return { minDate: todayStr() }
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			nights() {
				return bookingDraftStore.getStayNights()
			},
			checkInText() {
				return formatDateCN(this.draft.checkIn)
			},
			checkOutText() {
				return formatDateCN(this.draft.checkOut)
			},
			guestRoomText() {
				return bookingDraftStore.getGuestRoomText()
			}
		},
		methods: {
			onCheckIn(e) {
				const normalized = normalizeStay(e.detail.value, this.draft.checkOut)
				bookingDraftStore.patch(normalized)
				this.$emit('stay-change', { ...normalized })
			},
			onCheckOut(e) {
				const normalized = normalizeStay(this.draft.checkIn, e.detail.value)
				bookingDraftStore.patch(normalized)
				this.$emit('stay-change', { ...normalized })
			},
			openGuests() {
				this.$emit('guest-tap')
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.stay-bar {
		display: flex;
		align-items: flex-end;
		flex-wrap: wrap;
		padding: $spacing-md $spacing-lg;
		background: $color-card;
		gap: 8rpx;
	}

	.date-block {
		flex: 1;
		min-width: 180rpx;
	}

	.align-r {
		text-align: right;
	}

	.lbl {
		display: block;
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-bottom: 6rpx;
	}

	.date-val {
		font-size: 28rpx;
		font-weight: 600;
		color: $color-text;
	}

	.nights-pill {
		padding: 6rpx 20rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
		background: $color-bg;
		border-radius: 24rpx;
		margin: 0 8rpx 4rpx;
	}

	.guest-block {
		width: 100%;
		margin-top: 8rpx;
		padding: 16rpx 0 4rpx;
		border-top: 1rpx solid $color-border;
	}

	.guest-block-hover {
		opacity: 0.85;
	}

	.stay-bar.compact .date-val {
		font-size: 26rpx;
	}

	.guest-val {
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: 8rpx;
	}
</style>
