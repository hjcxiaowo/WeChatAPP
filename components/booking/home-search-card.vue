<template>
	<view class="card">
		<view class="loc-row">
			<view class="city-col" @tap="goCityPage">
				<text class="loc-lbl">地区</text>
				<view class="loc-val-row">
					<text class="city-val" :class="{ ph: !cityLabel }">{{ cityLabel }}</text>
					<arrow-icon direction="down" :size="22" />
				</view>
			</view>
			<view class="loc-divider" />
			<view class="kw-col" @tap="goKeywordPage">
				<text class="loc-lbl">位置/酒店</text>
				<view class="loc-val-row">
					<text class="kw-val" :class="{ ph: !keywordLabel }">{{ keywordLabel }}</text>
					<text
						v-if="keywordLabel"
						class="kw-clear"
						@tap.stop="clearKeyword"
					>×</text>
				</view>
			</view>
		</view>

		<view class="date-row">
			<view class="dcol">
				<text class="dlbl">入住</text>
				<picker mode="date" :value="draft.checkIn" :start="minDate" @change="onCheckIn">
					<text class="dval">{{ checkInLabel }}</text>
				</picker>
			</view>
			<view class="night">{{ nights }}晚</view>
			<view class="dcol align-r">
				<text class="dlbl">离店</text>
				<picker mode="date" :value="draft.checkOut" :start="draft.checkIn" @change="onCheckOut">
					<text class="dval">{{ checkOutLabel }}</text>
				</picker>
			</view>
		</view>

		<view class="guest-block" hover-class="guest-block-hover" @tap.stop="openGuestPanel">
			<text class="dest-lbl">房间 / 人数</text>
			<view class="dest-val-row">
				<text class="dest-val">{{ guestRoomText }}</text>
				<arrow-icon direction="right" :size="22" />
			</view>
		</view>

		<view class="btn-go" @tap="emitSearch">搜索酒店</view>

		<view v-if="guestPanelVisible" class="mask" @tap="closeGuestPanel" />
		<view v-if="guestPanelVisible" class="guest-panel">
			<view class="panel-title">房间与入住人数</view>
			<view class="counter-row">
				<text>房间</text>
				<view class="counter">
					<view class="cbtn" @tap.stop="changeRooms(-1)">−</view>
					<text class="num">{{ localRooms }}</text>
					<view class="cbtn" @tap.stop="changeRooms(1)">+</view>
				</view>
			</view>
			<view class="counter-row">
				<text>成人</text>
				<view class="counter">
					<view class="cbtn" @tap.stop="changeAdults(-1)">−</view>
					<text class="num">{{ localAdults }}</text>
					<view class="cbtn" @tap.stop="changeAdults(1)">+</view>
				</view>
			</view>
			<view class="counter-row">
				<text>儿童</text>
				<view class="counter">
					<view class="cbtn" @tap.stop="changeChildren(-1)">−</view>
					<text class="num">{{ localChildren }}</text>
					<view class="cbtn" @tap.stop="changeChildren(1)">+</view>
				</view>
			</view>
			<view class="panel-done" @tap="confirmGuests">完成</view>
		</view>
	</view>
</template>

<script>
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import { formatDateCN } from '@/utils/displayDate'
	import { normalizeStay, todayStr } from '@/utils/date'
	import { getSearchCity, getSearchKeyword } from '@/utils/searchParams'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { ArrowIcon },
		emits: ['search'],
		data() {
			return {
				minDate: todayStr(),
				guestPanelVisible: false,
				localRooms: 1,
				localAdults: 2,
				localChildren: 0
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			nights() {
				return bookingDraftStore.getStayNights()
			},
			checkInLabel() {
				return formatDateCN(this.draft.checkIn).replace(/星期./, '')
			},
			checkOutLabel() {
				return formatDateCN(this.draft.checkOut).replace(/星期./, '')
			},
			cityLabel() {
				return getSearchCity(this.draft) || '选择地区'
			},
			keywordLabel() {
				return getSearchKeyword(this.draft) || ''
			},
			guestRoomText() {
				return bookingDraftStore.getGuestRoomText()
			}
		},
		methods: {
			onCheckIn(e) {
				bookingDraftStore.patch(normalizeStay(e.detail.value, this.draft.checkOut))
			},
			onCheckOut(e) {
				bookingDraftStore.patch(normalizeStay(this.draft.checkIn, e.detail.value))
			},
			goCityPage() {
				router.navigateTo(ROUTES.searchCity).catch(() => {})
			},
			goKeywordPage() {
				if (!getSearchCity(this.draft)) {
					uni.showToast({ title: '请先选择地区', icon: 'none' })
					this.goCityPage()
					return
				}
				const city = encodeURIComponent(getSearchCity(this.draft))
				const kw = encodeURIComponent(getSearchKeyword(this.draft))
				router
					.navigateTo(`${ROUTES.search}?mode=keyword&cityName=${city}&keyword=${kw}`)
					.catch(() => {})
			},
			clearKeyword() {
				bookingDraftStore.patch({ keyword: '', listKeyword: '' })
			},
			openGuestPanel() {
				this.localRooms = this.draft.rooms || 1
				this.localAdults = this.draft.adults || 2
				this.localChildren = this.draft.children || 0
				this.guestPanelVisible = true
			},
			closeGuestPanel() {
				this.guestPanelVisible = false
			},
			changeRooms(d) {
				this.localRooms = Math.min(5, Math.max(1, this.localRooms + d))
			},
			changeAdults(d) {
				this.localAdults = Math.min(6, Math.max(1, this.localAdults + d))
			},
			changeChildren(d) {
				this.localChildren = Math.min(4, Math.max(0, this.localChildren + d))
			},
			confirmGuests() {
				bookingDraftStore.patch({
					rooms: this.localRooms,
					adults: this.localAdults,
					children: this.localChildren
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

	.card {
		position: relative;
		background: $color-card;
		border-radius: 20rpx;
		padding: $spacing-md $spacing-lg $spacing-lg;
		box-shadow: 0 12rpx 48rpx rgba(26, 58, 82, 0.12);
	}

	.loc-row {
		display: flex;
		align-items: stretch;
		margin-bottom: $spacing-md;
		padding: 16rpx 12rpx;
		background: $color-bg;
		border-radius: 12rpx;
	}

	.city-col {
		flex: 0 0 168rpx;
		max-width: 34%;
		min-width: 0;
		padding: 0 8rpx 0 4rpx;
	}

	.kw-col {
		flex: 1;
		min-width: 0;
		padding: 0 4rpx 0 8rpx;
	}

	.loc-divider {
		width: 1rpx;
		background: $color-border;
		margin: 8rpx 0;
	}

	.loc-lbl {
		display: block;
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-bottom: 8rpx;
	}

	.loc-val-row {
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.city-val {
		flex: 1;
		font-size: 28rpx;
		font-weight: 600;
		color: $color-text;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.kw-val {
		flex: 1;
		font-size: 30rpx;
		font-weight: 600;
		color: $color-text;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.city-val.ph,
	.kw-val.ph {
		font-weight: 400;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.kw-clear {
		width: 36rpx;
		height: 36rpx;
		line-height: 32rpx;
		text-align: center;
		background: $color-border;
		border-radius: 50%;
		color: $color-text-secondary;
		font-size: 28rpx;
		flex-shrink: 0;
	}

	.date-row {
		display: flex;
		align-items: flex-end;
		margin-bottom: $spacing-md;
	}

	.dcol {
		flex: 1;
	}

	.align-r {
		text-align: right;
	}

	.dlbl {
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.dval {
		display: block;
		margin-top: 6rpx;
		font-size: 28rpx;
		font-weight: 600;
	}

	.night {
		padding: 0 12rpx 8rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.guest-block {
		margin-bottom: $spacing-md;
		padding: 16rpx 20rpx;
		background: $color-bg;
		border-radius: 12rpx;
	}

	.dest-lbl {
		display: block;
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-bottom: 8rpx;
	}

	.dest-val-row {
		display: flex;
		align-items: center;
		gap: 8rpx;
	}

	.dest-val {
		flex: 1;
		font-size: 28rpx;
		font-weight: 600;
		color: $color-text;
	}

	.mask {
		position: fixed;
		inset: 0;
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
		border-bottom: 1rpx solid $color-border;
		font-size: 30rpx;
	}

	.counter {
		display: flex;
		align-items: center;
		gap: 24rpx;
	}

	.cbtn {
		width: 56rpx;
		height: 56rpx;
		line-height: 52rpx;
		text-align: center;
		border: 1rpx solid $color-border;
		border-radius: 50%;
		color: $color-primary;
		font-size: 32rpx;
	}

	.num {
		min-width: 40rpx;
		text-align: center;
	}

	.panel-done {
		margin-top: $spacing-lg;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: $color-primary;
		color: #fff;
		border-radius: 44rpx;
		font-size: 30rpx;
	}

	.btn-go {
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: linear-gradient(90deg, #3f7fff 0%, #044f9f 100%);
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
		border-radius: 44rpx;
		box-shadow: 0 8rpx 24rpx rgba(4, 79, 159, 0.25);
	}
</style>
