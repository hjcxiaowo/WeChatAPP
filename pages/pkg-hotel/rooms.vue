<template>
	<view class="page">
		<stay-picker-bar @guest-tap="showToast" />
		<room-type-card
			v-for="room in roomList"
			:key="room.roomTypeId"
			:room="room"
			:currency="draft.currency"
			:selected-plan-id="draft.ratePlanId"
			@book="onBook"
		/>
		<empty-state v-if="!loading && !roomList.length" text="暂无房型" />
	</view>
</template>

<script>
	import { hotelApi } from '@/api'
	import { isHuanxingHotelCode } from '@/utils/huanxingHotel'
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import StayPickerBar from '@/components/booking/stay-picker-bar.vue'
	import RoomTypeCard from '@/components/hotel/room-type-card.vue'
	import EmptyState from '@/components/common/empty-state.vue'

	export default {
		components: { StayPickerBar, RoomTypeCard, EmptyState },
		data() {
			return { loading: false, roomList: [] }
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			}
		},
		onLoad() {
			const id = this.draft.hotelId || 'h1'
			if (this.draft.hotelName) {
				uni.setNavigationBarTitle({ title: this.draft.hotelName })
			}
			this.load(id)
		},
		methods: {
			showToast() {
				uni.showToast({ title: '请返回详情页修改', icon: 'none' })
			},
			async load(hotelId) {
				if (!isHuanxingHotelCode(hotelId)) {
					uni.showToast({ title: '请从酒店详情进入', icon: 'none' })
					return
				}
				this.loading = true
				const d = this.draft
				try {
					const res = await hotelApi.queryHotelPrice({
						hotelCode: hotelId,
						checkIn: d.checkIn,
						checkOut: d.checkOut,
						rooms: d.rooms,
						adults: d.adults,
						children: d.children
					})
					this.roomList = (res && res.data && res.data.list) || []
				} catch (e) {
					uni.showToast({ title: (e && e.message) || '加载失败', icon: 'none' })
				} finally {
					this.loading = false
				}
			},
			onBook({ room, plan }) {
				bookingDraftStore.setRoomSelection({
					roomTypeId: room.roomTypeId,
					roomTypeName: room.name,
					ratePlanId: plan.ratePlanId,
					ratePlanTitle: plan.title,
					priceInclTax: plan.priceInclTax,
					currency: plan.currency,
					searchCode: plan.searchCode || plan.ratePlanId || ''
				})
				router.navigateTo(ROUTES.bookingGuest).catch(() => {})
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		padding-bottom: 32rpx;
	}
</style>
