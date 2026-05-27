<template>
	<view class="card" @tap.stop="onTap">
		<view class="cover-wrap">
			<image v-if="item.cover" class="cover" :src="item.cover" mode="aspectFill" lazy-load />
		</view>
		<view class="meta">
			<view v-if="category" class="cat">{{ category }}</view>
			<view class="title">{{ item.title }}</view>
			<view class="summary">{{ item.summary }}</view>
			<view class="date">{{ item.publishedAt }}</view>
		</view>
	</view>
</template>

<script>
	export default {
		props: {
			item: { type: Object, required: true },
			category: { type: String, default: '' }
		},
		methods: {
			onTap() {
				this.$emit('click', this.item)
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.card {
		display: flex;
		margin: 0 $spacing-md $spacing-md;
		background: $color-card;
		border-radius: $radius-card;
		overflow: hidden;
		box-shadow: 0 4rpx 20rpx rgba(26, 58, 82, 0.06);
	}

	.cover-wrap {
		width: 220rpx;
		height: 200rpx;
		flex-shrink: 0;
		background: linear-gradient(145deg, #e8eaed 0%, #d5d9de 100%);
	}

	.cover {
		width: 100%;
		height: 100%;
	}

	.meta {
		flex: 1;
		padding: 20rpx;
		min-width: 0;
	}

	.cat {
		display: inline-block;
		font-size: 22rpx;
		color: $color-primary;
		background: rgba(26, 58, 82, 0.08);
		padding: 4rpx 12rpx;
		border-radius: 6rpx;
		margin-bottom: 8rpx;
	}

	.title {
		font-size: 30rpx;
		font-weight: 600;
		color: $color-text;
		line-height: 1.35;
	}

	.summary {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-top: 10rpx;
		line-height: 1.45;
		display: -webkit-box;
		-webkit-line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}

	.date {
		font-size: 22rpx;
		color: $color-text-secondary;
		margin-top: 12rpx;
	}
</style>
