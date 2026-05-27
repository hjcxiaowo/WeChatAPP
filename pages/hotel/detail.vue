<template>
	<view class="page-wrap">
		<view v-if="loading" class="loading-page">加载中…</view>
		<template v-else-if="detail">
			<view class="hero">
				<swiper
					class="swiper"
					indicator-dots
					circular
					:current="imgIndex"
					@change="onSwiperChange"
				>
					<swiper-item v-for="(img, idx) in displayImages" :key="idx">
						<view class="slide" :style="{ background: slideBg }">
							<image v-if="img" class="slide-img" :src="img" mode="aspectFill" />
						</view>
					</swiper-item>
				</swiper>
				<app-icon v-if="detail.hasVideo" class="play" :src="ICONS.play" :size="80" />
				<image
					v-if="detail.brandLogo"
					class="brand-img"
					:src="detail.brandLogo"
					mode="aspectFit"
				/>
				<view v-else-if="detail.brand" class="brand-text">{{ detail.brand }}</view>
				<text class="counter">{{ imgIndex + 1 }}/{{ imageTotal }}</text>
			</view>

			<view class="block main">
				<view class="name-row">
					<view class="name">{{ detail.name }}</view>
					<text v-if="detail.starLevel" class="star-tag">{{ detail.starLevel }}星</text>
					<arrow-icon direction="right" :size="28" />
				</view>
				<view v-if="detail.nameEn" class="name-en">{{ detail.nameEn }}</view>
				<view v-if="detail.roomTag" class="room-tag">{{ detail.roomTag }}</view>
				<view class="addr-row" @tap="openMap">
					<app-icon :src="ICONS.location" :size="32" />
					<text class="addr">{{ detail.address }}</text>
					<text class="map-link">查看地图</text>
				</view>
				<view v-if="detail.phone" class="phone-row" @tap="call">
					<app-icon :src="ICONS.phone" :size="32" />
					<text class="phone">{{ detail.phone }}</text>
				</view>
			</view>

			<view v-if="detail.announcement" class="announce-bar">
				<text class="ann-tag">公告</text>
				<text class="ann-text">{{ detail.announcement }}</text>
			</view>

			<view v-if="detail.promoTags && detail.promoTags.length" class="promo-row">
				<text
					v-for="(t, i) in detail.promoTags"
					:key="i"
					class="ptag"
					:class="{ dark: i === 0 }"
				>{{ t }}</text>
			</view>

			<member-benefits v-if="detail.memberBenefits" :list="detail.memberBenefits" />

			<stay-picker-bar @guest-tap="openGuestPanel" @stay-change="onStayChange" />

			<view class="filter-row">
				<text
					v-for="f in roomFilters"
					:key="f.value"
					class="fchip"
					:class="{ on: roomFilter === f.value }"
					@tap="roomFilter = f.value"
				>{{ f.label }}</text>
				<view class="sort">
					<text>礼遇优先</text>
					<arrow-icon direction="down" :size="22" />
				</view>
			</view>

			<view id="rooms" class="rooms-section">
				<template v-if="isHuanxing">
					<huanxing-room-group
						v-for="room in filteredRooms"
						:key="room.roomTypeId"
						:room="room"
						:currency="draft.currency"
						:selected-plan-id="draft.ratePlanId"
						@book="onBook"
					/>
				</template>
				<template v-else>
					<room-type-card
						v-for="room in filteredRooms"
						:key="room.roomTypeId"
						:room="room"
						:currency="draft.currency"
						:selected-plan-id="draft.ratePlanId"
						@book="onBook"
					/>
				</template>
				<view v-if="roomsLoading" class="rooms-loading">正在查询房型价格…</view>
				<empty-state
					v-if="!roomsLoading && !filteredRooms.length"
					text="当前没有可预订房间"
					hint="可尝试更换入住日期或入住人数"
				/>
			</view>

			<view class="bar-placeholder" />
		</template>

		<view v-else-if="!loading" class="load-fail">
			<text class="load-fail-text">酒店信息加载失败</text>
			<view class="load-fail-btn" @tap="loadDetailAndPrice">重新加载</view>
		</view>

		<view v-if="guestPanelVisible" class="mask" @tap="guestPanelVisible = false" />
		<view v-if="guestPanelVisible" class="guest-panel">
			<view class="panel-title">房间/人数</view>
			<view class="counter-row">
				<text>房间</text>
				<view class="counter">
					<view class="cbtn" @tap="changeRooms(-1)">−</view>
					<text>{{ localRooms }}</text>
					<view class="cbtn" @tap="changeRooms(1)">+</view>
				</view>
			</view>
			<view class="counter-row">
				<text>成人</text>
				<view class="counter">
					<view class="cbtn" @tap="changeAdults(-1)">−</view>
					<text>{{ localAdults }}</text>
					<view class="cbtn" @tap="changeAdults(1)">+</view>
				</view>
			</view>
			<view class="counter-row">
				<text>儿童</text>
				<view class="counter">
					<view class="cbtn" @tap="changeChildren(-1)">−</view>
					<text>{{ localChildren }}</text>
					<view class="cbtn" @tap="changeChildren(1)">+</view>
				</view>
			</view>
			<view class="panel-done" @tap="confirmGuests">完成</view>
		</view>
	</view>
</template>

<script>
	import { ROOM_FILTERS } from '@/config/hotel'
	import { hotelCoverGradient } from '@/config/assets'
	import { bookingApi, hotelApi } from '@/api'
	import { preOrderToDraftPatch } from '@/utils/appBooking'
	import { isLoggedIn } from '@/utils/auth'
	import { authUiStore } from '@/store'
	import { isHuanxingHotelCode } from '@/utils/huanxingHotel'
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import StayPickerBar from '@/components/booking/stay-picker-bar.vue'
	import MemberBenefits from '@/components/booking/member-benefits.vue'
	import RoomTypeCard from '@/components/hotel/room-type-card.vue'
	import HuanxingRoomGroup from '@/components/hotel/huanxing-room-group.vue'
	import EmptyState from '@/components/common/empty-state.vue'
	import AppIcon from '@/components/common/app-icon.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'
	import { ICONS } from '@/config/icons'

	export default {
		components: {
			StayPickerBar,
			MemberBenefits,
			RoomTypeCard,
			HuanxingRoomGroup,
			EmptyState,
			AppIcon,
			ArrowIcon
		},
		data() {
			return {
				ICONS,
				loading: true,
				roomsLoading: false,
				detail: null,
				roomList: [],
				hotelId: '',
				imgIndex: 0,
				roomFilters: ROOM_FILTERS,
				roomFilter: '',
				guestPanelVisible: false,
				localRooms: 1,
				localAdults: 2,
				localChildren: 0,
				_roomQueryKey: ''
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			},
			displayImages() {
				const imgs = (this.detail && this.detail.images) || ['']
				return imgs.length ? imgs : ['']
			},
			imageTotal() {
				return (this.detail && this.detail.imageCount) || this.displayImages.length
			},
			slideBg() {
				return hotelCoverGradient(this.hotelId)
			},
			isHuanxing() {
				return isHuanxingHotelCode(this.hotelId)
			},
			filteredRooms() {
				let list = this.roomList
				if (this.roomFilter === 'breakfast') {
					list = list.filter((r) =>
						(r.ratePlans || []).some((p) => (p.breakfast || '').includes('早'))
					)
				}
				if (this.roomFilter === 'king') {
					list = list.filter((r) => (r.bed || '').includes('大'))
				}
				if (this.roomFilter === 'benefit') {
					list = list.filter((r) =>
						(r.ratePlans || []).some((p) => p.isBenefit)
					)
				}
				return list
			}
		},
		onLoad(query) {
			this.hotelId =
				(query && query.id) ||
				bookingDraftStore.state.hotelId ||
				'h1'
			uni.setNavigationBarTitle({
				title: bookingDraftStore.state.hotelName || '酒店详情'
			})
			if (!isHuanxingHotelCode(this.hotelId)) {
				uni.showToast({ title: '酒店信息无效', icon: 'none' })
				setTimeout(() => router.navigateBack().catch(() => {}), 800)
				return
			}
			this.loadDetailAndPrice()
		},
		onShow() {
			if (!isHuanxingHotelCode(this.hotelId) || this.loading) return
			const key = [
				this.draft.checkIn,
				this.draft.checkOut,
				this.draft.rooms,
				this.draft.adults,
				this.draft.children
			].join('|')
			if (key && key !== this._roomQueryKey) {
				this.loadDetailAndPrice({ roomsOnly: true })
			}
		},
		methods: {
			onSwiperChange(e) {
				this.imgIndex = (e.detail && e.detail.current) || 0
			},
			buildFallbackDetail(draft = {}) {
				return {
					id: this.hotelId,
					name: draft.hotelName || '酒店详情',
					nameEn: '',
					address: draft.city || '',
					phone: '',
					images: [''],
					imageCount: 1,
					latitude: 0,
					longitude: 0
				}
			},
			async loadDetailAndPrice({ roomsOnly = false } = {}) {
				if (!roomsOnly) {
					this.loading = true
				}
				this.roomsLoading = true
				const d = bookingDraftStore.state
				try {
					const res = await hotelApi.getHotelDetailPrice({
						hotelCode: this.hotelId,
						checkIn: d.checkIn,
						checkOut: d.checkOut,
						rooms: d.rooms,
						adults: d.adults,
						children: d.children
					})
					const payload = (res && res.data) || {}
					const detail = payload.detail || {}
					this.detail = {
						...detail,
						id: detail.id || this.hotelId
					}
					this.roomList = payload.rooms || []
					bookingDraftStore.setHotel({
						id: this.hotelId,
						name: this.detail.name || d.hotelName || '酒店详情',
						currency: 'CNY'
					})
					if (!roomsOnly) {
						bookingDraftStore.clearRoomSelection()
					}
					uni.setNavigationBarTitle({
						title: this.detail.name || d.hotelName || '酒店详情'
					})
					this._roomQueryKey = [
						d.checkIn,
						d.checkOut,
						d.rooms,
						d.adults,
						d.children
					].join('|')
				} catch (e) {
					this.roomList = []
					if (!roomsOnly && !this.detail) {
						this.detail = this.buildFallbackDetail(d)
					}
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
				} finally {
					this.loading = false
					this.roomsLoading = false
				}
			},
			async onBook({ room, plan }) {
				if (!isLoggedIn()) {
					authUiStore.showLoginSheet({ forced: true }).catch(() => {})
					return
				}
				const parent = room.parentName || room.name || ''
				const child = plan.title || ''
				const roomLabel =
					parent && child && parent !== child ? `${parent} · ${child}` : child || parent
				bookingDraftStore.setRoomSelection({
					roomTypeId: room.roomTypeId,
					roomTypeName: roomLabel,
					ratePlanId: plan.ratePlanId,
					ratePlanTitle: plan.title,
					priceInclTax: plan.priceInclTax,
					currency: plan.currency,
					searchCode: plan.searchCode || plan.ratePlanId
				})
				// 新一笔预订：清空上一笔预订单/订单号，避免草稿与当前房型不一致
				bookingDraftStore.patch({
					preOrderId: '',
					preOrderStatus: '',
					expireAt: '',
					expireSeconds: 0,
					orderId: '',
					orderStatus: ''
				})
				uni.showLoading({ title: '确认价格…', mask: true })
				try {
					const res = await bookingApi.comparePriceFromSelection(
						bookingDraftStore.state,
						plan
					)
					const pre = (res && res.data) || {}
					if (!pre.preOrderId) {
						throw new Error('预订单创建失败')
					}
					bookingDraftStore.patch(preOrderToDraftPatch(pre))
					router.navigateTo(ROUTES.bookingGuest).catch(() => {})
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '预订失败，请重试',
						icon: 'none'
					})
				} finally {
					uni.hideLoading()
				}
			},
			onStayChange() {
				if (!this.isHuanxing || this.loading) return
				this.loadDetailAndPrice({ roomsOnly: true })
			},
			openMap() {
				if (!this.detail || !this.detail.latitude) return
				uni.openLocation({
					latitude: this.detail.latitude,
					longitude: this.detail.longitude,
					name: this.detail.name,
					address: this.detail.address
				})
			},
			call() {
				if (!this.detail || !this.detail.phone) return
				uni.makePhoneCall({ phoneNumber: this.detail.phone.replace(/[^\d+]/g, '') })
			},
			openGuestPanel() {
				this.localRooms = this.draft.rooms || 1
				this.localAdults = this.draft.adults || 2
				this.localChildren = this.draft.children || 0
				this.guestPanelVisible = true
			},
			changeRooms(d) {
				this.localRooms = Math.min(5, Math.max(1, this.localRooms + d))
			},
			changeAdults(d) {
				this.localAdults = Math.min(6, Math.max(1, this.localAdults + d))
			},
			changeChildren(d) {
				this.localChildren = Math.min(4, Math.max(0, this.localChildren + d))
			},
			confirmGuests() {
				bookingDraftStore.patch({
					rooms: this.localRooms,
					adults: this.localAdults,
					children: this.localChildren
				})
				this.guestPanelVisible = false
				if (this.isHuanxing) {
					this.loadDetailAndPrice({ roomsOnly: true })
				}
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page-wrap {
		min-height: 100vh;
		background: $color-bg;
		padding-bottom: 32rpx;
	}

	.loading-page {
		padding: 120rpx;
		text-align: center;
		color: $color-text-secondary;
	}

	.load-fail {
		padding: 120rpx $spacing-lg;
		text-align: center;
	}

	.load-fail-text {
		font-size: $font-body;
		color: $color-text-secondary;
	}

	.load-fail-btn {
		display: inline-block;
		margin-top: $spacing-md;
		padding: 16rpx 48rpx;
		font-size: 28rpx;
		color: $color-primary;
		border: 1rpx solid $color-primary;
		border-radius: 999rpx;
	}

	.hero {
		position: relative;
	}

	.swiper {
		height: 480rpx;
	}

	.slide {
		height: 100%;
	}

	.slide-img {
		width: 100%;
		height: 100%;
	}

	.play {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		pointer-events: none;
	}

	.brand-img {
		position: absolute;
		left: 24rpx;
		bottom: 48rpx;
		width: 220rpx;
		height: 60rpx;
	}

	.brand-text {
		position: absolute;
		left: 24rpx;
		bottom: 48rpx;
		color: #fff;
		font-size: 40rpx;
		font-weight: 300;
	}

	.counter {
		position: absolute;
		right: 24rpx;
		bottom: 24rpx;
		color: #fff;
		font-size: 24rpx;
		background: rgba(0, 0, 0, 0.4);
		padding: 6rpx 14rpx;
		border-radius: 8rpx;
	}

	.block.main {
		background: $color-card;
		padding: $spacing-lg;
	}

	.name-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.name {
		font-size: 36rpx;
		font-weight: 600;
		flex: 1;
	}

	.star-tag {
		margin-left: 12rpx;
		font-size: 22rpx;
		color: $color-primary;
		background: rgba(4, 79, 159, 0.08);
		padding: 4rpx 12rpx;
		border-radius: 8rpx;
		flex-shrink: 0;
	}

	.name-en {
		margin-top: 8rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.room-tag {
		display: inline-block;
		margin-top: 12rpx;
		font-size: 22rpx;
		padding: 4rpx 12rpx;
		background: $color-bg;
		color: $color-text-secondary;
		border-radius: 6rpx;
	}

	.addr-row,
	.phone-row {
		display: flex;
		align-items: center;
		margin-top: 16rpx;
		font-size: 26rpx;
	}

	.addr {
		flex: 1;
		color: $color-text-secondary;
	}

	.map-link {
		color: $color-primary;
		margin-left: 12rpx;
	}

	.phone {
		color: $color-primary;
		text-decoration: underline;
	}

	.announce-bar {
		display: flex;
		align-items: center;
		margin: $spacing-md;
		padding: 16rpx;
		background: $color-card;
		border-radius: 8rpx;
		font-size: 24rpx;
	}

	.ann-tag {
		background: #c4a574;
		color: #fff;
		padding: 4rpx 12rpx;
		border-radius: 4rpx;
		margin-right: 12rpx;
		flex-shrink: 0;
	}

	.ann-text {
		flex: 1;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
		color: $color-text-secondary;
	}

	.promo-row {
		display: flex;
		flex-wrap: wrap;
		gap: 8rpx;
		padding: 0 $spacing-md $spacing-md;
	}

	.ptag {
		font-size: 22rpx;
		padding: 6rpx 14rpx;
		background: $color-card;
		border: 1rpx solid $color-border;
		border-radius: 6rpx;
	}

	.ptag.dark {
		background: #4a3c30;
		color: #fff;
		border: none;
	}

	.filter-row {
		display: flex;
		align-items: center;
		padding: 12rpx $spacing-md;
		background: $color-card;
		gap: 12rpx;
		flex-wrap: wrap;
	}

	.fchip {
		font-size: 24rpx;
		padding: 8rpx 20rpx;
		border: 1rpx solid $color-border;
		border-radius: 6rpx;
		color: $color-text-secondary;
	}

	.fchip.on {
		border-color: $color-primary;
		color: $color-primary;
	}

	.sort {
		margin-left: auto;
		display: flex;
		align-items: center;
		gap: 6rpx;
		font-size: 24rpx;
		color: $color-text;
	}

	.rooms-loading {
		padding: 48rpx;
		text-align: center;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.bar-placeholder {
		height: 40rpx;
	}

	.mask {
		position: fixed;
		inset: 0;
		background: rgba(0, 0, 0, 0.45);
		z-index: 200;
	}

	.guest-panel {
		position: fixed;
		left: 0;
		right: 0;
		bottom: 0;
		z-index: 201;
		background: $color-card;
		border-radius: 24rpx 24rpx 0 0;
		padding: $spacing-lg;
		padding-bottom: calc(#{$spacing-lg} + env(safe-area-inset-bottom));
	}

	.panel-title {
		font-size: 32rpx;
		font-weight: 600;
		margin-bottom: $spacing-md;
	}

	.counter-row {
		display: flex;
		justify-content: space-between;
		padding: 24rpx 0;
		border-bottom: 1rpx solid $color-border;
	}

	.counter {
		display: flex;
		align-items: center;
		gap: 24rpx;
	}

	.cbtn {
		width: 56rpx;
		height: 56rpx;
		line-height: 52rpx;
		text-align: center;
		border: 1rpx solid $color-border;
		border-radius: 50%;
	}

	.panel-done {
		margin-top: $spacing-lg;
		height: 88rpx;
		line-height: 88rpx;
		text-align: center;
		background: #1a1a1b;
		color: #fff;
		border-radius: 8rpx;
	}
</style>
