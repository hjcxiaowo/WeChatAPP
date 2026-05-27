<template>
	<view class="page">
		<view class="hero">
			<image class="hero-img" :src="assets.bannerHero" mode="aspectFill" />
			<view class="hero-mask" />
			<view class="hero-top">
				<image class="hero-logo" :src="assets.logo" mode="aspectFit" />
				<view class="value-tags">
					<text v-for="(tag, i) in valueTags" :key="i" class="value-tag">{{ tag }}</text>
				</view>
			</view>
		</view>

		<view class="search-wrap">
			<home-search-card @search="onSearch" />
		</view>

		<view class="section">
			<image class="section-title-img" :src="assets.titleDest" mode="widthFix" />
			<view class="dest-grid">
				<view class="dest-large" @tap="onDestTap(destinations[0])">
					<image class="dest-img" :src="destinations[0].image" mode="aspectFill" />
					<view class="dest-label" :style="labelBgStyle">
						<text>{{ destinations[0].name }}</text>
					</view>
				</view>
				<view class="dest-side">
					<view
						v-for="item in destinations.slice(1)"
						:key="item.id"
						class="dest-small"
						@tap="onDestTap(item)"
					>
						<image class="dest-img" :src="item.image" mode="aspectFill" />
						<view class="dest-label">
							<text>{{ item.name }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<view class="section section-hot">
			<image class="section-hot-bg" :src="assets.sectionHotBg" mode="widthFix" />
			<view class="section-hot-inner">
				<image class="section-title-img" :src="assets.titleHot" mode="widthFix" />
				<view class="hot-grid">
					<view class="hot-row">
						<view
							v-for="item in hotSpots.slice(0, 2)"
							:key="item.id"
							class="hot-card hot-half"
							@tap="onDestTap(item)"
						>
							<image class="hot-img" :src="item.image" mode="aspectFill" />
							<view class="hot-label">
								<text>{{ item.name }}</text>
							</view>
						</view>
					</view>
					<view class="hot-card hot-full" @tap="onDestTap(hotSpots[2])">
						<image class="hot-img" :src="hotSpots[2].image" mode="aspectFill" />
						<view class="hot-label hot-label-wide" :style="labelBgStyle">
							<text>{{ hotSpots[2].name }}</text>
						</view>
					</view>
				</view>
			</view>
		</view>

		<view v-if="recommended.length" class="section">
			<text class="section-title-text">精选酒店</text>
			<scroll-view class="reco-hotels" scroll-x :show-scrollbar="false">
				<view
					v-for="item in recommended"
					:key="item.id"
					class="mini-card"
					@tap="openHotel(item)"
				>
					<view class="mini-cover" :style="{ background: coverBg(item.id) }" />
					<view class="mini-name">{{ item.name }}</view>
					<view class="mini-price">{{ item.currency }} {{ item.fromPrice }} 起</view>
				</view>
			</scroll-view>
		</view>

		<privacy-agree />
	</view>
</template>

<script>
	import { HOME_BENEFIT_ICONS } from '@/config/hotel'
	import {
		BRAND_ASSETS,
		HOME_DESTINATIONS,
		HOME_HOT_SPOTS,
		HOME_RECOMMENDED_HOTELS,
		HOME_VALUE_TAGS
	} from '@/config/brand'
	import { hotelCoverGradient } from '@/config/assets'
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import HomeSearchCard from '@/components/booking/home-search-card.vue'
	import PrivacyAgree from '@/components/common/privacy-agree.vue'
	import { authUiStore } from '@/store'
	import { isLoggedIn } from '@/utils/auth'
	import { restoreSession } from '@/utils/silentLogin'
	import { buildHotelListRouteQuery } from '@/utils/searchParams'
	import appConfig from '@/config/app'

	export default {
		components: { HomeSearchCard, PrivacyAgree },
		data() {
			return {
				brand: appConfig,
				assets: BRAND_ASSETS,
				valueTags: HOME_VALUE_TAGS,
				destinations: HOME_DESTINATIONS,
				hotSpots: HOME_HOT_SPOTS,
				benefits: HOME_BENEFIT_ICONS,
				recommended: HOME_RECOMMENDED_HOTELS
			}
		},
		computed: {
			labelBgStyle() {
				return {
					backgroundImage: `url(${BRAND_ASSETS.cardLabelBg})`,
					backgroundSize: '100% 100%',
					backgroundRepeat: 'no-repeat'
				}
			}
		},
		async onShow() {
			await restoreSession()
		},
		methods: {
			coverBg(id) {
				return hotelCoverGradient(id)
			},
			onDestTap(item) {
				if (!item) return
				bookingDraftStore.patch({
					city: item.name,
					keyword: '',
					listKeyword: '',
					countryCode: item.countryCode || '',
					areaId: '',
					hotelId: '',
					hotelName: ''
				})
				this.goHotelList()
			},
			async onSearch() {
				const restored = await restoreSession()
				if (!restored && !isLoggedIn()) {
					authUiStore
						.showLoginSheet({ forced: true })
						.catch(() => {})
					return
				}

				const city = String(bookingDraftStore.state.city || '').trim()
				if (!city) {
					uni.showToast({ title: '请先选择地区', icon: 'none' })
					router.navigateTo(ROUTES.searchCity).catch(() => {})
					return
				}
				this.goHotelList()
			},
			goHotelList() {
				const q = buildHotelListRouteQuery(bookingDraftStore.state)
				if (!q) {
					uni.showToast({ title: '请先选择地区', icon: 'none' })
					return
				}
				router.navigateTo(`${ROUTES.hotelList}?${q}`).catch(() => {})
			},
			openHotel(item) {
				if (!item) return
				const city = String(
					item.city ||
						item.cityName ||
						bookingDraftStore.state.city ||
						'上海'
				).trim()
				bookingDraftStore.patch({
					city,
					countryCode:
						item.countryCode || bookingDraftStore.state.countryCode || '',
					keyword: item.name || '',
					listKeyword: item.name || '',
					hotelId: item.hotelId || item.id || '',
					hotelName: item.name || ''
				})
				bookingDraftStore.clearRoomSelection()
				this.goHotelList()
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: #f0f4f8;
		padding-bottom: 48rpx;
	}

	.hero {
		position: relative;
		height: 520rpx;
		overflow: hidden;
	}

	.hero-img {
		width: 100%;
		height: 100%;
	}

	.hero-mask {
		position: absolute;
		inset: 0;
		background: linear-gradient(
			180deg,
			rgba(4, 79, 159, 0.15) 0%,
			rgba(4, 79, 159, 0.55) 55%,
			rgba(15, 35, 60, 0.75) 100%
		);
	}

	.hero-top {
		position: absolute;
		left: 0;
		right: 0;
		top: 0;
		padding: 24rpx $spacing-lg 0;
		z-index: 2;
	}

	.hero-logo {
		width: 200rpx;
		height: 72rpx;
		display: block;
	}

	.value-tags {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
		margin-top: 20rpx;
	}

	.value-tag {
		padding: 10rpx 28rpx;
		border: 1rpx solid rgba(255, 255, 255, 0.85);
		border-radius: 40rpx;
		font-size: 24rpx;
		color: #fff;
		background: rgba(255, 255, 255, 0.12);
	}

	.search-wrap {
		margin: -100rpx $spacing-lg $spacing-lg;
		position: relative;
		z-index: 3;
	}

	.section {
		margin: 0 $spacing-lg $spacing-lg;
	}

	.section-title-img {
		width: 320rpx;
		height: auto;
		display: block;
		margin: 0 auto $spacing-md;
	}

	.section-title-text {
		display: block;
		font-size: 34rpx;
		font-weight: 600;
		color: $color-primary;
		margin-bottom: $spacing-md;
	}

	.dest-grid {
		display: flex;
		gap: 16rpx;
		height: 420rpx;
	}

	.dest-large {
		flex: 1.35;
		position: relative;
		border-radius: 16rpx;
		overflow: hidden;
	}

	.dest-side {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}

	.dest-small {
		flex: 1;
		position: relative;
		border-radius: 16rpx;
		overflow: hidden;
	}

	.dest-img,
	.hot-img {
		width: 100%;
		height: 100%;
	}

	.dest-label,
	.hot-label {
		position: absolute;
		left: 0;
		right: 0;
		bottom: 0;
		padding: 16rpx 12rpx;
		text-align: center;
		background: rgba(4, 79, 159, 0.75);
	}

	.dest-label text,
	.hot-label text {
		font-size: 28rpx;
		font-weight: 600;
		color: #fff;
	}

	.section-hot {
		position: relative;
		margin-top: 8rpx;
		padding-top: 24rpx;
	}

	.section-hot-bg {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		pointer-events: none;
		opacity: 0.35;
	}

	.section-hot-inner {
		position: relative;
		z-index: 1;
	}

	.hot-grid {
		display: flex;
		flex-direction: column;
		gap: 16rpx;
	}

	.hot-row {
		display: flex;
		gap: 16rpx;
		height: 200rpx;
	}

	.hot-card {
		position: relative;
		border-radius: 16rpx;
		overflow: hidden;
	}

	.hot-half {
		flex: 1;
		height: 100%;
	}

	.hot-full {
		height: 240rpx;
	}

	.hot-label-wide {
		background: rgba(4, 79, 159, 0.8);
	}

	.reco-hotels {
		white-space: nowrap;
	}

	.mini-card {
		display: inline-block;
		width: 260rpx;
		margin-right: 16rpx;
		background: $color-card;
		border-radius: $radius-card;
		overflow: hidden;
		box-shadow: 0 4rpx 20rpx rgba(4, 79, 159, 0.08);
	}

	.mini-cover {
		height: 160rpx;
	}

	.mini-name {
		padding: 12rpx 16rpx 4rpx;
		font-size: 26rpx;
		font-weight: 500;
		line-height: 1.35;
		height: 72rpx;
		overflow: hidden;
		white-space: normal;
	}

	.mini-price {
		padding: 0 16rpx 16rpx;
		font-size: 22rpx;
		color: $color-accent;
		font-weight: 600;
	}
</style>
