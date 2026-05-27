<template>
	<view class="header">
		<view class="bar">
			<view class="city-block" @tap="goCity">
				<text class="city-name">{{ cityLabel }}</text>
				<arrow-icon direction="down" :size="18" />
			</view>
			<view class="mid" @tap="openDatePanel">
				<text class="date-line">{{ dateLine }}</text>
			</view>
			<view class="kw-wrap" @tap="goKeyword">
				<text v-if="keyword" class="kw">{{ keyword }}</text>
				<text v-else class="kw ph">位置/酒店</text>
				<text v-if="keyword" class="clear" @tap.stop="clearKw">×</text>
			</view>
		</view>

		<view v-if="datePanelVisible" class="mask" @tap="closeDatePanel" />
		<view v-if="datePanelVisible" class="date-panel">
			<view class="panel-title">选择入住日期</view>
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
					<picker
						mode="date"
						:value="draft.checkOut"
						:start="draft.checkIn"
						@change="onCheckOut"
					>
						<text class="dval">{{ checkOutLabel }}</text>
					</picker>
				</view>
			</view>
			<view class="panel-done" @tap="closeDatePanel">完成</view>
		</view>
	</view>
</template>

<script>
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import { formatDateShort, formatDateCN } from '@/utils/displayDate'
	import { normalizeStay, todayStr } from '@/utils/date'
	import { getSearchCity, getSearchKeyword } from '@/utils/searchParams'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { ArrowIcon },
		emits: ['clear', 'stay-change'],
		data() {
			return {
				minDate: todayStr(),
				datePanelVisible: false
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			keyword() {
				return getSearchKeyword(this.draft)
			},
			cityLabel() {
				return getSearchCity(this.draft) || '选择地区'
			},
			dateLine() {
				return `${formatDateShort(this.draft.checkIn)}-${formatDateShort(this.draft.checkOut)}`
			},
			nights() {
				return bookingDraftStore.getStayNights()
			},
			checkInLabel() {
				return formatDateCN(this.draft.checkIn).replace(/星期./, '')
			},
			checkOutLabel() {
				return formatDateCN(this.draft.checkOut).replace(/星期./, '')
			}
		},
		methods: {
			openDatePanel() {
				this.datePanelVisible = true
			},
			closeDatePanel() {
				this.datePanelVisible = false
			},
			emitStayChange() {
				this.$emit('stay-change')
			},
			onCheckIn(e) {
				bookingDraftStore.patch(normalizeStay(e.detail.value, this.draft.checkOut))
				this.emitStayChange()
			},
			onCheckOut(e) {
				bookingDraftStore.patch(normalizeStay(this.draft.checkIn, e.detail.value))
				this.emitStayChange()
			},
			goCity() {
				router.navigateTo(ROUTES.searchCity).catch(() => {})
			},
			goKeyword() {
				if (!getSearchCity(this.draft)) {
					uni.showToast({ title: '请先选择地区', icon: 'none' })
					this.goCity()
					return
				}
				const city = encodeURIComponent(getSearchCity(this.draft))
				const kw = encodeURIComponent(getSearchKeyword(this.draft))
				router
					.navigateTo(
						`${ROUTES.search}?mode=keyword&from=list&cityName=${city}&keyword=${kw}`
					)
					.catch(() => {})
			},
			clearKw() {
				bookingDraftStore.patch({ keyword: '', listKeyword: '' })
				this.$emit('clear')
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.header {
		position: relative;
		background: linear-gradient(180deg, #e8f4f8 0%, #f5f6f8 100%);
		padding: 12rpx $spacing-md 16rpx;
	}

	.bar {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 12rpx 16rpx;
		background: $color-card;
		border: 2rpx solid #3eb8c4;
		border-radius: 40rpx;
		box-shadow: 0 4rpx 16rpx rgba(62, 184, 196, 0.15);
	}

	.city-block {
		flex: 0 0 120rpx;
		max-width: 30%;
		display: flex;
		align-items: center;
		gap: 4rpx;
		color: #2aa8b8;
		font-weight: 600;
	}

	.city-name {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		font-size: 26rpx;
	}

	.mid {
		flex-shrink: 0;
		padding: 4rpx 8rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
	}

	.date-line {
		text-decoration: underline;
		text-underline-offset: 4rpx;
	}

	.kw-wrap {
		flex: 1;
		display: flex;
		align-items: center;
		min-width: 0;
		gap: 8rpx;
	}

	.kw {
		flex: 1;
		font-size: 26rpx;
		color: $color-text;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.kw.ph {
		color: $color-text-secondary;
	}

	.clear {
		flex-shrink: 0;
		width: 32rpx;
		height: 32rpx;
		line-height: 28rpx;
		text-align: center;
		background: $color-border;
		border-radius: 50%;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.mask {
		position: fixed;
		left: 0;
		right: 0;
		top: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.35);
		z-index: 200;
	}

	.date-panel {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 201;
		background: $color-card;
		border-radius: 24rpx 24rpx 0 0;
		padding: 32rpx $spacing-lg calc(32rpx + env(safe-area-inset-bottom));
		box-shadow: 0 -8rpx 32rpx rgba(0, 0, 0, 0.08);
	}

	.panel-title {
		font-size: 30rpx;
		font-weight: 600;
		color: $color-text;
		margin-bottom: 24rpx;
		text-align: center;
	}

	.date-row {
		display: flex;
		align-items: flex-end;
		justify-content: space-between;
		padding: 16rpx 0 24rpx;
	}

	.dcol {
		flex: 1;
	}

	.align-r {
		text-align: right;
	}

	.dlbl {
		display: block;
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-bottom: 8rpx;
	}

	.dval {
		font-size: 32rpx;
		font-weight: 600;
		color: #2aa8b8;
	}

	.night {
		flex-shrink: 0;
		padding: 0 16rpx 8rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.panel-done {
		margin-top: 8rpx;
		height: 80rpx;
		line-height: 80rpx;
		text-align: center;
		background: linear-gradient(90deg, #3eb8c4, #2aa8b8);
		color: #fff;
		font-size: 30rpx;
		font-weight: 600;
		border-radius: 40rpx;
	}
</style>
