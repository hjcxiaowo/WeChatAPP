<template>
	<view class="page">
		<view v-if="loading" class="loading">加载中…</view>
		<template v-else-if="article">
			<view class="head">
				<view v-if="category" class="cat">{{ category }}</view>
				<view class="title">{{ article.title }}</view>
				<view class="date">发布于 {{ article.publishedAt }}</view>
			</view>
			<view class="body">
				<rich-text class="content" :nodes="article.content" />
			</view>
		</template>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				loading: true,
				article: null,
				category: ''
			}
		},
		onLoad(query) {
			this.category = (query && query.category) || ''
			this.loading = false
			this.article = null
			uni.showToast({ title: '资讯接口已停用', icon: 'none' })
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-card;
	}

	.loading {
		padding: 120rpx;
		text-align: center;
		color: $color-text-secondary;
	}

	.head {
		padding: $spacing-lg;
		border-bottom: 1rpx solid $color-border;
	}

	.cat {
		display: inline-block;
		font-size: 22rpx;
		color: $color-primary;
		background: rgba(26, 58, 82, 0.08);
		padding: 6rpx 16rpx;
		border-radius: 6rpx;
		margin-bottom: 16rpx;
	}

	.title {
		font-size: 40rpx;
		font-weight: 600;
		line-height: 1.35;
		color: $color-text;
	}

	.date {
		margin-top: 20rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.body {
		padding: $spacing-lg;
	}

	.content {
		font-size: 30rpx;
		line-height: 1.75;
		color: $color-text;
	}
</style>
