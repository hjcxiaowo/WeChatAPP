<template>
	<view class="page">
		<view v-if="loading && !list.length" class="loading">加载中…</view>
		<view v-else-if="!list.length" class="empty-wrap">
			<empty-state text="暂无流水记录" hint="预订支付、冻结、解冻等会显示在此" />
		</view>
		<view v-else class="list">
			<view v-for="(item, idx) in list" :key="rowKey(item, idx)" class="row">
				<view class="row-head">
					<text class="type">{{ item.typeText || item.transactionType || '—' }}</text>
					<text
						class="amount"
						:class="item.direction === 'in' ? 'in' : 'out'"
					>
						{{ amountLine(item) }}
					</text>
				</view>
				<view v-if="item.orderNo" class="meta">订单号 {{ item.orderNo }}</view>
				<view v-if="item.remark" class="meta">{{ item.remark }}</view>
				<view class="meta foot">
					<text>{{ item.createTime || '—' }}</text>
					<text v-if="item.availableAfter > 0">
						余额 {{ balanceAfter(item.availableAfter) }}
					</text>
				</view>
			</view>
			<view class="footer-tip">
				<text v-if="loadingMore">加载中…</text>
				<text v-else-if="!hasMore">— 没有更多了 —</text>
			</view>
		</view>
	</view>
</template>

<script>
	import { walletApi } from '@/api'
	import { formatWalletAmountLine } from '@/utils/appWallet'
	import EmptyState from '@/components/common/empty-state.vue'

	export default {
		components: { EmptyState },
		data() {
			return {
				list: [],
				loading: false,
				loadingMore: false,
				page: 1,
				pageSize: 20,
				hasMore: true
			}
		},
		onLoad() {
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
			rowKey(item, idx) {
				return `${item.createTime || ''}-${item.orderNo || ''}-${item.transactionType || ''}-${idx}`
			},
			amountLine(item) {
				return formatWalletAmountLine(item)
			},
			balanceAfter(n) {
				return Number(n || 0).toLocaleString('zh-CN', {
					minimumFractionDigits: 2,
					maximumFractionDigits: 2
				})
			},
			async reload() {
				this.page = 1
				this.hasMore = true
				this.loading = true
				try {
					const res = await walletApi.getTransactions({
						page: 1,
						pageSize: this.pageSize
					})
					const data = (res && res.data) || {}
					this.list = data.list || []
					this.hasMore = !!data.hasMore
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
					this.list = []
				} finally {
					this.loading = false
				}
			},
			async loadMore() {
				this.loadingMore = true
				const next = this.page + 1
				try {
					const res = await walletApi.getTransactions({
						page: next,
						pageSize: this.pageSize
					})
					const data = (res && res.data) || {}
					const more = data.list || []
					this.list = this.list.concat(more)
					this.page = next
					this.hasMore = !!data.hasMore
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
				} finally {
					this.loadingMore = false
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

	.loading,
	.empty-wrap {
		padding: 80rpx $spacing-md;
	}

	.list {
		padding: $spacing-md;
	}

	.row {
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-lg;
		margin-bottom: $spacing-md;
	}

	.row-head {
		display: flex;
		justify-content: space-between;
		align-items: flex-start;
		gap: 16rpx;
	}

	.type {
		flex: 1;
		font-size: 30rpx;
		font-weight: 600;
		color: $color-text;
	}

	.amount {
		font-size: 32rpx;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.amount.in {
		color: #2aa8b8;
	}

	.amount.out {
		color: $color-text;
	}

	.meta {
		margin-top: 10rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
		line-height: 1.5;
	}

	.meta.foot {
		display: flex;
		justify-content: space-between;
		margin-top: 12rpx;
	}

	.footer-tip {
		padding: 24rpx;
		text-align: center;
		font-size: 24rpx;
		color: $color-text-secondary;
	}
</style>
