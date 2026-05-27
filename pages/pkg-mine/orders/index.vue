<template>
	<view class="page">
		<scroll-view class="tabs" scroll-x :show-scrollbar="false">
			<view
				v-for="tab in tabs"
				:key="tab.key"
				class="tab"
				:class="{ active: activeTab === tab.key }"
				@tap="switchTab(tab.key)"
			>
				{{ tab.label }}
			</view>
		</scroll-view>

		<scroll-view class="time-row" scroll-x :show-scrollbar="false">
			<view
				v-for="range in timeRanges"
				:key="range.key"
				class="time-chip"
				:class="{ active: activeTimeRange === range.key }"
				@tap="switchTimeRange(range.key)"
			>
				{{ range.label }}
			</view>
		</scroll-view>
		<view class="range-tip">{{ rangeTip }}</view>

		<view v-if="loading && !list.length" class="loading">加载中…</view>
		<view v-else-if="!list.length" class="empty">
			<empty-state text="暂无订单" :hint="emptyHint" />
		</view>
		<view v-else class="list">
			<view
				v-for="item in list"
				:key="item.preOrderId || item.orderId || item.id"
				class="card"
				@tap="openDetail(item)"
			>
				<view class="card-head">
					<text class="status">{{ statusLabel(item.status, item.statusText) }}</text>
					<text class="oid">{{ displayOrderNo(item) }}</text>
				</view>
				<view class="hotel">{{ item.hotelName }}</view>
				<view v-if="item.roomName" class="room">{{ item.roomName }}</view>
				<view class="meta">
					<text v-if="item.createTime">下单 {{ item.createTime }}</text>
					<text v-else-if="item.checkIn">{{ item.checkIn }} 入住</text>
				</view>
				<view class="foot">
					<text class="price">{{ item.currency || 'CNY' }} {{ item.totalAmount ?? item.total }}</text>
					<view
						v-if="item.status === 'pending_pay'"
						class="btn-pay"
						@tap.stop="onContinuePay(item)"
					>
						去支付
					</view>
					<view
						v-else-if="item.status === 'pending_confirm'"
						class="btn-hint"
					>
						处理中
					</view>
				</view>
			</view>
			<view v-if="list.length" class="footer-tip">
				<text v-if="loadingMore">加载中…</text>
				<text v-else-if="!hasMore">— 没有更多了 —</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { appOrderApi, bookingApi } from '@/api'
	import {
		ORDER_LIST_TABS,
		resolveAppOrderStatusLabel
	} from '@/config/appOrder'
	import {
		ORDER_DEFAULT_TIME_RANGE,
		ORDER_TIME_RANGES
	} from '@/config/huanxingOrder'
	import { getOrderDateRangeByKey } from '@/utils/huanxingOrder'
	import { preOrderToDraftPatch } from '@/utils/appBooking'
	import { bookingDraftStore } from '@/store'
	import { decodeQueryParam } from '@/utils/query'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import EmptyState from '@/components/common/empty-state.vue'

	export default {
		components: { EmptyState },
		data() {
			return {
				tabs: ORDER_LIST_TABS,
				timeRanges: ORDER_TIME_RANGES,
				activeTab: '',
				activeTimeRange: ORDER_DEFAULT_TIME_RANGE,
				list: [],
				loading: false,
				loadingMore: false,
				page: 1,
				pageSize: 20,
				total: 0,
				hasMore: true
			}
		},
		computed: {
			emptyHint() {
				if (this.activeTab === 'pending_pay') return '暂无待付款订单'
				if (this.activeTab === 'pending_confirm') return '暂无处理中订单'
				if (this.activeTab === 'completed') return '暂无已完成订单'
				if (this.activeTab === 'cancelled') return '暂无已取消订单'
				return '该时间范围内暂无订单'
			},
			rangeTip() {
				const { sDate, eDate } = getOrderDateRangeByKey(this.activeTimeRange)
				return `查询范围：${sDate} 至 ${eDate}`
			},
			currentTabDef() {
				return this.tabs.find((t) => t.key === this.activeTab) || this.tabs[0]
			}
		},
		onLoad(query) {
			const tab = decodeQueryParam(query && query.tab) || ''
			const status = decodeQueryParam(query && query.status) || ''
			if (tab) {
				const normalizedTab = tab === 'upcoming' ? 'completed' : tab
				const hit = this.tabs.find((t) => t.key === normalizedTab)
				this.activeTab = hit ? hit.key : normalizedTab
			} else if (status === 'pending_payment') {
				this.activeTab = 'pending_pay'
			} else if (status === 'pending_stay') {
				this.activeTab = 'completed'
			} else if (status === 'refund') {
				this.activeTab = 'refund'
			} else if (status) {
				const hit = this.tabs.find((t) => t.status === status || t.key === status)
				this.activeTab = hit ? hit.key : ''
			}
			this.reload()
		},
		onPullDownRefresh() {
			this.reload().finally(() => uni.stopPullDownRefresh())
		},
		onReachBottom() {
			if (!this.hasMore || this.loadingMore || this.loading) return
			this.loadMore()
		},
		methods: {
			statusLabel(status, statusText = '') {
				return resolveAppOrderStatusLabel(status, statusText)
			},
			switchTab(key) {
				this.activeTab = key
				this.reload()
			},
			switchTimeRange(key) {
				this.activeTimeRange = key
				this.reload()
			},
			buildParams(page) {
				const tab = this.currentTabDef
				return {
					status: tab.status || '',
					listScene: tab.listScene || '',
					timeRange: this.activeTimeRange,
					page,
					pageSize: this.pageSize
				}
			},
			async reload() {
				this.page = 1
				this.hasMore = true
				this.loading = true
				try {
					const res = await appOrderApi.getOrderList(this.buildParams(1))
					const data = (res && res.data) || {}
					this.list = data.list || []
					this.total = data.total || 0
					this.hasMore = !!data.hasMore
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '加载失败', icon: 'none' })
					this.list = []
				} finally {
					this.loading = false
				}
			},
			async loadMore() {
				this.loadingMore = true
				const next = this.page + 1
				try {
					const res = await appOrderApi.getOrderList(this.buildParams(next))
					const data = (res && res.data) || {}
					const more = data.list || []
					this.list = this.list.concat(more)
					this.page = next
					this.total = data.total || this.total
					this.hasMore = !!data.hasMore
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '加载失败', icon: 'none' })
				} finally {
					this.loadingMore = false
				}
			},
			displayOrderNo(item) {
				if (item.status === 'pending_pay') {
					return item.preOrderId || '预订单'
				}
				return item.orderId || item.orderCode || item.preOrderId || item.id || '—'
			},
			openDetail(item) {
				if (item.status === 'pending_pay') {
					this.onContinuePay(item)
					return
				}
				const id = item.orderId || item.id
				if (!id) {
					if (item.preOrderId) {
						this.onContinuePay(item)
					}
					return
				}
				router
					.navigateTo(`${ROUTES.orderDetail}?orderId=${encodeURIComponent(id)}`)
					.catch(() => {})
			},
			async onContinuePay(item) {
				const preOrderId = item.preOrderId || item.preOrderID
				if (!preOrderId) {
					uni.showToast({ title: '请从酒店详情重新预订', icon: 'none' })
					return
				}
				uni.showLoading({ title: '加载中…', mask: true })
				try {
					const res = await bookingApi.getPreOrder(preOrderId)
					const pre = (res && res.data) || {}
					if (pre.status === 'cancelled') {
						uni.showToast({ title: '订单已超时取消', icon: 'none' })
						return
					}
					bookingDraftStore.patch(preOrderToDraftPatch(pre))
					if (pre.hotel && pre.hotel.hotelName) {
						bookingDraftStore.patch({ hotelName: pre.hotel.hotelName })
					}
					if (pre.room && pre.room.roomTypeName) {
						bookingDraftStore.patch({ roomTypeName: pre.room.roomTypeName })
					}
					if (pre.stay) {
						bookingDraftStore.patch({
							checkIn: pre.stay.checkIn || bookingDraftStore.state.checkIn,
							checkOut: pre.stay.checkOut || bookingDraftStore.state.checkOut,
							rooms: pre.stay.roomCount ?? bookingDraftStore.state.rooms,
							adults: pre.stay.roomAdults ?? bookingDraftStore.state.adults,
							children: pre.stay.roomChildrens ?? bookingDraftStore.state.children
						})
					}
					router.navigateTo(ROUTES.bookingPayment).catch(() => {})
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '加载失败',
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
	}

	.tabs {
		white-space: nowrap;
		background: $color-card;
		padding: 16rpx $spacing-md;
		border-bottom: 1rpx solid $color-border;
	}

	.tab {
		display: inline-block;
		padding: 12rpx 28rpx;
		margin-right: 12rpx;
		font-size: 28rpx;
		color: $color-text-secondary;
		border-radius: 32rpx;
	}

	.tab.active {
		background: rgba(26, 58, 82, 0.08);
		color: $color-primary;
		font-weight: 600;
	}

	.time-row {
		white-space: nowrap;
		background: $color-card;
		padding: 12rpx $spacing-md 8rpx;
		border-bottom: 1rpx solid $color-border;
	}

	.time-chip {
		display: inline-block;
		padding: 10rpx 24rpx;
		margin-right: 12rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
		background: $color-bg;
		border-radius: 28rpx;
	}

	.time-chip.active {
		background: rgba(46, 168, 184, 0.15);
		color: #2aa8b8;
		font-weight: 600;
	}

	.range-tip {
		padding: 8rpx $spacing-md 12rpx;
		font-size: 22rpx;
		color: $color-text-secondary;
		background: $color-card;
	}

	.loading {
		padding: 80rpx;
		text-align: center;
		color: $color-text-secondary;
	}

	.list {
		padding: $spacing-md;
	}

	.card {
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-lg;
		margin-bottom: $spacing-md;
	}

	.card-head {
		display: flex;
		justify-content: space-between;
		margin-bottom: 12rpx;
	}

	.status {
		font-size: 26rpx;
		color: #2aa8b8;
		font-weight: 600;
	}

	.oid {
		font-size: 22rpx;
		color: $color-text-secondary;
		max-width: 50%;
		text-align: right;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.hotel {
		font-size: 32rpx;
		font-weight: 600;
		margin-bottom: 8rpx;
	}

	.room {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-bottom: 8rpx;
	}

	.meta {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-bottom: 8rpx;
	}

	.foot {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-top: 8rpx;
	}

	.price {
		font-size: 30rpx;
		font-weight: 600;
		color: $color-text;
	}

	.btn-pay {
		padding: 10rpx 28rpx;
		background: linear-gradient(90deg, #3eb8c4, #2aa8b8);
		color: #fff;
		font-size: 26rpx;
		border-radius: 28rpx;
	}

	.btn-hint {
		padding: 10rpx 20rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.footer-tip {
		text-align: center;
		padding: 24rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}
</style>
