<template>
	<view class="page">
		<view class="card">
			<view class="label">反馈类型</view>
			<view class="types">
				<text
					v-for="t in types"
					:key="t"
					class="type"
					:class="{ on: feedbackType === t }"
					@tap="feedbackType = t"
				>{{ t }}</text>
			</view>
			<view class="label">问题描述</view>
			<textarea
				v-model="content"
				class="textarea"
				placeholder="请描述您遇到的问题或建议（10字以上）"
				maxlength="500"
			/>
			<input v-model="contact" class="input" placeholder="联系方式（手机号/微信，选填）" />
		</view>
		<view class="btn" :class="{ disabled: submitting }" @tap="submit">提交反馈</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				types: ['功能建议', '预订问题', '支付问题', '其他'],
				feedbackType: '功能建议',
				content: '',
				contact: '',
				submitting: false
			}
		},
		methods: {
			async submit() {
				const text = this.content.trim()
				if (text.length < 10) {
					uni.showToast({ title: '请至少输入10个字', icon: 'none' })
					return
				}
				uni.showToast({ title: '反馈接口已停用，等待后端新接口', icon: 'none' })
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding: $spacing-md;
	}

	.card {
		background: $color-card;
		border-radius: $radius-card;
		padding: $spacing-lg;
	}

	.label {
		font-size: 28rpx;
		font-weight: 600;
		margin-bottom: 16rpx;
	}

	.types {
		display: flex;
		flex-wrap: wrap;
		gap: 12rpx;
		margin-bottom: $spacing-md;
	}

	.type {
		padding: 12rpx 24rpx;
		background: $color-bg;
		border-radius: 8rpx;
		font-size: 26rpx;
	}

	.type.on {
		background: rgba(46, 168, 184, 0.15);
		color: #2aa8b8;
	}

	.textarea {
		width: 100%;
		min-height: 240rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		padding: 20rpx;
		font-size: 28rpx;
		box-sizing: border-box;
		margin-bottom: 16rpx;
	}

	.input {
		height: 88rpx;
		border: 1rpx solid $color-border;
		border-radius: $radius-btn;
		padding: 0 20rpx;
		font-size: 28rpx;
	}

	.btn {
		margin-top: $spacing-lg;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: linear-gradient(90deg, #3eb8c4, #2aa8b8);
		color: #fff;
		font-size: 32rpx;
		font-weight: 600;
		border-radius: 44rpx;
	}

	.btn.disabled {
		opacity: 0.6;
	}
</style>
