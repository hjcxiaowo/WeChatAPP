<template>
	<view class="empty">
		<image v-if="isImageIcon" class="icon-img" :src="icon" mode="aspectFit" />
		<view v-else class="icon">{{ icon }}</view>
		<view class="text">{{ text }}</view>
		<view v-if="hint" class="hint">{{ hint }}</view>
	</view>
</template>

<script>
	import { ICONS } from '@/config/icons'

	export default {
		props: {
			text: { type: String, default: '暂无数据' },
			hint: { type: String, default: '' },
			icon: { type: String, default: ICONS.emptyHotel }
		},
		computed: {
			isImageIcon() {
				return String(this.icon).startsWith('/')
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.empty {
		text-align: center;
		padding: 120rpx $spacing-lg;
	}

	.icon-img {
		width: 96rpx;
		height: 96rpx;
		margin: 0 auto $spacing-md;
		opacity: 0.5;
	}

	.icon {
		font-size: 48rpx;
		color: $color-border;
		margin-bottom: $spacing-md;
	}

	.text {
		font-size: $font-body;
		color: $color-text-secondary;
	}

	.hint {
		margin-top: $spacing-sm;
		font-size: 24rpx;
		color: $color-text-secondary;
	}
</style>
