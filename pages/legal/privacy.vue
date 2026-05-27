<template>
	<view class="page">
		<view class="content">
			<view class="h1">隐私政策</view>
			<view class="p">更新日期：2026年5月</view>
			<view class="p">{{ appName }}重视您的个人信息保护。本政策说明我们如何收集、使用与保护您的信息。</view>
			<view class="h2">一、收集的信息</view>
			<view class="p">为完成预订与登录，我们可能收集：微信授权标识、手机号（经您授权）、入住人姓名、联系方式、订单信息等。</view>
			<view class="h2">二、信息使用</view>
			<view class="p">用于身份验证、订单处理、客服联系、服务改进及法律法规要求的情形。</view>
			<view class="h2">三、信息共享</view>
			<view class="p">为完成预订，必要信息将提供给相关酒店及支付、短信等服务合作方，且仅用于履约目的。</view>
			<view class="h2">四、您的权利</view>
			<view class="p">您可申请查询、更正或删除相关个人信息，可通过「我的-联系客服」与我们联系。</view>
			<view class="p muted">本页为演示文案，正式上线前请由法务提供正式版本。</view>
		</view>
	</view>
</template>

<script>
	import appConfig from '@/config/app'

	export default {
		data() {
			return { appName: appConfig.appName }
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-card;
	}

	.content {
		padding: $spacing-lg;
	}

	.h1 {
		font-size: 40rpx;
		font-weight: 600;
		color: $color-text;
		margin-bottom: $spacing-md;
	}

	.h2 {
		font-size: 32rpx;
		font-weight: 600;
		color: $color-text;
		margin: $spacing-lg 0 $spacing-md;
	}

	.p {
		font-size: 28rpx;
		line-height: 1.75;
		color: $color-text-secondary;
		margin-bottom: $spacing-md;
	}

	.muted {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-top: 48rpx;
	}
</style>
