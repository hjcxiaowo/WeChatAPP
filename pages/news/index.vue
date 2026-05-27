<template>
	<view class="page">
		<view class="tabs-wrap">
			<view
				v-for="tab in tabs"
				:key="tab"
				class="tab"
				:class="{ active: tab === current }"
				@tap="switchTab(tab)"
			>
				{{ tab }}
				<view v-if="tab === current" class="tab-line" />
			</view>
		</view>

		<view v-if="loading && !list.length" class="loading">加载中…</view>
		<news-card
			v-for="item in list"
			:key="item.id"
			:item="item"
			:category="current"
			@click="openDetail"
		/>
		<empty-state v-if="!loading && !list.length" text="资讯接口已停用，等待后端新接口" />

		<login-sheet />
	</view>
</template>

<script>
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import NewsCard from '@/components/news/news-card.vue'
	import EmptyState from '@/components/common/empty-state.vue'
	import LoginSheet from '@/components/auth/login-sheet.vue'

	export default {
		components: { NewsCard, EmptyState, LoginSheet },
		data() {
			return {
				tabs: ['要闻', '活动'],
				current: '要闻',
				loading: false,
				list: []
			}
		},
		onShow() {
			this.load()
		},
		onPullDownRefresh() {
			this.load().finally(() => uni.stopPullDownRefresh())
		},
		methods: {
			switchTab(tab) {
				if (this.current === tab) return
				this.current = tab
				this.load()
			},
			async load() {
				this.loading = true
				this.list = []
				this.loading = false
			},
			openDetail(item) {
				const q = `id=${item.id}&category=${encodeURIComponent(this.current)}`
				router.navigateTo(`${ROUTES.newsDetail}?${q}`).catch(() => {})
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding-bottom: $spacing-lg;
	}

	.tabs-wrap {
		display: flex;
		background: $color-card;
		padding: 0 $spacing-lg;
		border-bottom: 1rpx solid $color-border;
	}

	.tab {
		position: relative;
		padding: 28rpx 32rpx 20rpx;
		font-size: 30rpx;
		color: $color-text-secondary;
	}

	.tab.active {
		color: $color-primary;
		font-weight: 600;
	}

	.tab-line {
		position: absolute;
		left: 32rpx;
		right: 32rpx;
		bottom: 0;
		height: 6rpx;
		background: $color-primary;
		border-radius: 3rpx;
	}

	.loading {
		text-align: center;
		padding: 80rpx;
		color: $color-text-secondary;
	}
</style>
