<template>
	<view class="search-bar">
		<!-- 微信/uni 原生省市区滚轮（mode=region），比 ActionSheet 在小程序里更稳定 -->
		<picker mode="region" :value="regionValue" @change="onRegionChange">
			<view class="row picker-row">
				<view class="col-flex">
					<text class="label">目的地</text>
					<text class="value">{{ displayCity }}</text>
				</view>
				<arrow-icon direction="right" :size="28" />
			</view>
		</picker>
		<view class="divider" />
		<view class="row dates">
			<view class="date-col">
				<text class="label">入住</text>
				<picker mode="date" :value="draft.checkIn" :start="minDate" @change="onCheckInChange">
					<view class="value picker-val">{{ checkInDisplay }}</view>
				</picker>
			</view>
			<view class="nights">{{ nights }}晚</view>
			<view class="date-col align-right">
				<text class="label">离店</text>
				<picker mode="date" :value="draft.checkOut" :start="draft.checkIn" @change="onCheckOutChange">
					<view class="value picker-val">{{ checkOutDisplay }}</view>
				</picker>
			</view>
		</view>
		<view class="divider" />
		<view class="row" @tap="openGuestPanel">
			<view class="col-flex">
				<text class="label">房间/人数</text>
				<text class="value">{{ guestRoomText }}</text>
			</view>
			<arrow-icon direction="right" :size="28" />
		</view>
		<view v-if="showSearchBtn" class="btn-search" @tap="emitSearch">搜索</view>

		<view v-if="guestPanelVisible" class="mask" @tap="closeGuestPanel" />
		<view v-if="guestPanelVisible" class="guest-panel">
			<view class="panel-title">入住人数与房间</view>
			<view class="counter-row">
				<text>成人</text>
				<view class="counter">
					<view class="btn" @tap.stop="changeAdults(-1)">−</view>
					<text class="num">{{ localAdults }}</text>
					<view class="btn" @tap.stop="changeAdults(1)">+</view>
				</view>
			</view>
			<view class="counter-row">
				<text>儿童</text>
				<view class="counter">
					<view class="btn" @tap.stop="changeChildren(-1)">−</view>
					<text class="num">{{ localChildren }}</text>
					<view class="btn" @tap.stop="changeChildren(1)">+</view>
				</view>
			</view>
			<view class="counter-row">
				<text>房间数</text>
				<view class="counter">
					<view class="btn" @tap.stop="changeRooms(-1)">−</view>
					<text class="num">{{ localRooms }}</text>
					<view class="btn" @tap.stop="changeRooms(1)">+</view>
				</view>
			</view>
			<view class="panel-done" @tap="confirmGuests">完成</view>
		</view>
	</view>
</template>

<script>
	import { bookingDraftStore } from '@/store'
	import { normalizeStay, todayStr } from '@/utils/date'
	import { formatDateCN } from '@/utils/displayDate'
	import { cityToRegionValue, normalizeRegionCity } from '@/utils/region'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { ArrowIcon },
		props: {
			showSearchBtn: { type: Boolean, default: true }
		},
		emits: ['search', 'city-change'],
		data() {
			return {
				minDate: todayStr(),
				guestPanelVisible: false,
				localAdults: 2,
				localChildren: 0,
				localRooms: 1
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			nights() {
				return bookingDraftStore.getStayNights()
			},
			checkInDisplay() {
				return formatDateCN(this.draft.checkIn)
			},
			checkOutDisplay() {
				return formatDateCN(this.draft.checkOut)
			},
			guestRoomText() {
				return bookingDraftStore.getGuestRoomText()
			},
			displayCity() {
				return this.draft.city || '请选择城市'
			},
			regionValue() {
				return cityToRegionValue(this.draft.city)
			}
		},
		methods: {
			onRegionChange(e) {
				const region = (e && e.detail && e.detail.value) || []
				const city = normalizeRegionCity(region)
				if (!city) return
				bookingDraftStore.patch({
					city,
					region: [...region]
				})
				this.$emit('city-change', city)
			},
			onCheckInChange(e) {
				const checkIn = e.detail.value
				let checkOut = this.draft.checkOut
				const normalized = normalizeStay(checkIn, checkOut)
				bookingDraftStore.patch(normalized)
			},
			onCheckOutChange(e) {
				const checkOut = e.detail.value
				const normalized = normalizeStay(this.draft.checkIn, checkOut)
				bookingDraftStore.patch(normalized)
			},
			openGuestPanel() {
				this.localAdults = this.draft.adults || 2
				this.localChildren = this.draft.children || 0
				this.localRooms = this.draft.rooms || 1
				this.guestPanelVisible = true
			},
			closeGuestPanel() {
				this.guestPanelVisible = false
			},
			changeAdults(delta) {
				this.localAdults = Math.min(6, Math.max(1, this.localAdults + delta))
			},
			changeChildren(delta) {
				this.localChildren = Math.min(4, Math.max(0, this.localChildren + delta))
			},
			changeRooms(delta) {
				this.localRooms = Math.min(5, Math.max(1, this.localRooms + delta))
			},
			confirmGuests() {
				bookingDraftStore.patch({
					adults: this.localAdults,
					children: this.localChildren,
					rooms: this.localRooms
				})
				this.closeGuestPanel()
			},
			emitSearch() {
				this.$emit('search', { ...bookingDraftStore.state })
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.search-bar {
		position: relative;
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-md $spacing-lg;
		box-shadow: 0 8rpx 40rpx rgba(26, 58, 82, 0.08);
	}

	.row {
		display: flex;
		align-items: center;
		padding: 18rpx 0;
	}

	.picker-row {
		width: 100%;
	}

	.col-flex {
		flex: 1;
		min-width: 0;
	}

	.dates {
		align-items: flex-end;
	}

	.date-col {
		flex: 1;
	}

	.align-right {
		text-align: right;
	}

	.nights {
		padding: 0 16rpx 8rpx;
		font-size: 24rpx;
		color: $color-accent;
		font-weight: 500;
	}

	.label {
		display: block;
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-bottom: 6rpx;
	}

	.value {
		font-size: 30rpx;
		color: $color-text;
		font-weight: 500;
	}

	.picker-val {
		display: inline-block;
	}

	.arrow {
		margin-left: auto;
		font-size: 36rpx;
		color: $color-text-secondary;
		line-height: 1;
	}

	.divider {
		height: 1rpx;
		background: $color-border;
	}

	.btn-search {
		margin-top: $spacing-md;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: #1a1a1b;
		color: #fff;
		font-size: 32rpx;
		border-radius: 8rpx;
		font-weight: 500;
	}

	.mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.45);
		z-index: 200;
	}

	.guest-panel {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 201;
		background: $color-card;
		border-radius: 24rpx 24rpx 0 0;
		padding: $spacing-lg;
		padding-bottom: calc(#{$spacing-lg} + env(safe-area-inset-bottom));
	}

	.panel-title {
		font-size: 32rpx;
		font-weight: 600;
		margin-bottom: $spacing-md;
	}

	.counter-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 24rpx 0;
		font-size: 30rpx;
		border-bottom: 1rpx solid $color-border;
	}

	.counter {
		display: flex;
		align-items: center;
		gap: 24rpx;
	}

	.btn {
		width: 56rpx;
		height: 56rpx;
		line-height: 52rpx;
		text-align: center;
		border: 1rpx solid $color-border;
		border-radius: 50%;
		font-size: 32rpx;
		color: $color-primary;
	}

	.num {
		min-width: 40rpx;
		text-align: center;
		font-size: 30rpx;
	}

	.panel-done {
		margin-top: $spacing-lg;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: $color-primary;
		color: #fff;
		border-radius: $radius-btn;
		font-size: 30rpx;
	}
</style>
