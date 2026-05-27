<template>
	<view class="page">
		<list-search-header @clear="onKeywordClear" @stay-change="onStayChange" />

		<view class="filter-row">
			<view
				v-for="f in listFilters"
				:key="f.value"
				class="filter-dd"
				@tap="onFilterTap(f)"
			>
				<text>{{ f.label }}</text>
				<arrow-icon direction="down" :size="20" />
			</view>
		</view>

		<skeleton-hotel-list v-if="loading && !list.length" />
		<template v-else>
			<hotel-list-card v-for="item in list" :key="item.id" :item="item" @click="openDetail" />
			<empty-state v-if="!loading && !list.length" text="未找到酒店" hint="试试更换目的地或关键词" />
			<view v-if="list.length" class="footer-tip">
				<text v-if="loadingMore">加载中…</text>
				<text v-else-if="!hasMore">— 没有更多了 —</text>
			</view>
		</template>
	</view>
</template>

<script>
	import { LIST_FILTERS } from '@/config/hotel'
	import { hotelApi } from '@/api'
	import { HOTEL_LIST_PAGE_SIZE, clearHotelListCache } from '@/api/modules/hotel'
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import { decodeQueryParam } from '@/utils/query'
	import { getSearchCity, getSearchKeyword } from '@/utils/searchParams'
	import ListSearchHeader from '@/components/hotel/list-search-header.vue'
	import HotelListCard from '@/components/hotel/hotel-list-card.vue'
	import EmptyState from '@/components/common/empty-state.vue'
	import SkeletonHotelList from '@/components/common/skeleton-hotel-list.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { ListSearchHeader, HotelListCard, EmptyState, SkeletonHotelList, ArrowIcon },
		data() {
			return {
				loading: false,
				loadingMore: false,
				list: [],
				keyword: '',
				_lastSearchKey: '',
				page: 1,
				pageSize: HOTEL_LIST_PAGE_SIZE,
				hasMore: true,
				listFilters: LIST_FILTERS,
				_listSeq: 0
			}
		},
		computed: {
			draft() {
				return bookingDraftStore.state
			}
		},
		onLoad(query) {
			if (query && Object.keys(query).length) {
				const cityName =
					decodeQueryParam(query.cityName) ||
					decodeQueryParam(query.city) ||
					bookingDraftStore.state.city
				const keyword = decodeQueryParam(query.keyword) || ''
				bookingDraftStore.patch({
					city: cityName,
					keyword,
					listKeyword: keyword,
					checkIn: query.checkIn || bookingDraftStore.state.checkIn,
					checkOut: query.checkOut || bookingDraftStore.state.checkOut,
					rooms: query.roomCount
						? Number(query.roomCount)
						: bookingDraftStore.state.rooms,
					adults: query.roomAdults
						? Number(query.roomAdults)
						: query.adults
							? Number(query.adults)
							: bookingDraftStore.state.adults,
					children: query.roomChildrens
						? Number(query.roomChildrens)
						: bookingDraftStore.state.children,
					areaId: query.areaId ? Number(query.areaId) : bookingDraftStore.state.areaId,
					countryCode:
						decodeQueryParam(query.countryCode) || bookingDraftStore.state.countryCode
				})
			}
			this.syncKeyword()
			this.updateTitle()
			this.reload()
		},
		onShow() {
			this.syncKeyword()
			const key = this.buildSearchKey()
			if (key !== this._lastSearchKey) {
				this.reload()
			}
		},
		onPullDownRefresh() {
			this.reload().finally(() => uni.stopPullDownRefresh())
		},
		onReachBottom() {
			if (!this.hasMore || this.loadingMore || this.loading) return
			this.loadMore()
		},
		methods: {
			syncKeyword() {
				this.keyword = getSearchKeyword(bookingDraftStore.state)
			},
			buildSearchKey() {
				const d = bookingDraftStore.state
				return [
					getSearchCity(d),
					getSearchKeyword(d),
					d.checkIn,
					d.checkOut,
					d.rooms,
					d.adults,
					d.children
				].join('|')
			},
			updateTitle() {
				const d = bookingDraftStore.state
				uni.setNavigationBarTitle({
					title: getSearchCity(d) || '酒店列表'
				})
			},
			onKeywordClear() {
				this.syncKeyword()
				this.reload()
			},
			onStayChange() {
				this.reload()
			},
			onFilterTap(f) {
				uni.showToast({ title: `${f.label}筛选即将接入`, icon: 'none' })
			},
			mergeList(prev = [], next = []) {
				const seen = new Set(prev.map((item) => item.id || item.name))
				const out = [...prev]
				next.forEach((item) => {
					const key = item.id || item.name
					if (!seen.has(key)) {
						seen.add(key)
						out.push(item)
					}
				})
				return out
			},
			buildListParams(page) {
				const d = bookingDraftStore.state
				return {
					cityName: getSearchCity(d),
					keyword: getSearchKeyword(d),
					areaId: d.areaId,
					checkIn: d.checkIn,
					checkOut: d.checkOut,
					roomCount: d.rooms ?? 1,
					roomAdults: d.adults ?? 2,
					roomChildrens: d.children ?? 0,
					nationaltyCode: 'CN',
					page,
					pageSize: this.pageSize
				}
			},
			async reload() {
				this.page = 1
				this.hasMore = true
				this.loading = true
				const seq = ++this._listSeq
				const key = this.buildSearchKey()
				this._lastSearchKey = key

				try {
					const params = this.buildListParams(1)
					if (!params.cityName) {
						this.list = []
						this.hasMore = false
						return
					}
					clearHotelListCache(
						`${params.cityName}|${params.keyword}`
					)
					const res = await hotelApi.searchHotelList(params)
					if (seq !== this._listSeq) return

					const data = (res && res.data) || {}
					this.list = data.list || []
					this.page = data.page || 1
					this.hasMore = !!data.hasMore
					this.updateTitle()
				} catch (e) {
					if (seq !== this._listSeq) return
					this.list = []
					this.hasMore = false
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
				} finally {
					if (seq === this._listSeq) {
						this.loading = false
					}
				}
			},
			async loadMore() {
				if (!this.hasMore || this.loadingMore) return
				this.loadingMore = true
				const seq = this._listSeq
				const nextPage = this.page + 1

				try {
					const res = await hotelApi.searchHotelList(
						this.buildListParams(nextPage)
					)
					if (seq !== this._listSeq) return

					const data = (res && res.data) || {}
					const chunk = data.list || []
					this.list = this.mergeList(this.list, chunk)
					this.page = data.page || nextPage
					this.hasMore = !!data.hasMore
				} catch (e) {
					uni.showToast({
						title: (e && e.message) || '加载失败',
						icon: 'none'
					})
				} finally {
					if (seq === this._listSeq) {
						this.loadingMore = false
					}
				}
			},
			openDetail(item) {
				const d = bookingDraftStore.state
				const hotelCode = item.hotelCode || item.id || ''
				bookingDraftStore.setHotel({
					id: hotelCode,
					name: item.name,
					currency: item.currency || 'CNY'
				})
				if (item.areaId) {
					bookingDraftStore.patch({ areaId: item.areaId })
				}
				bookingDraftStore.clearRoomSelection()
				const q = [
					`id=${encodeURIComponent(hotelCode)}`,
					item.hotelId ? `hotelId=${item.hotelId}` : '',
					d.checkIn ? `checkIn=${d.checkIn}` : '',
					d.checkOut ? `checkOut=${d.checkOut}` : '',
					`roomCount=${d.rooms ?? 1}`,
					`roomAdults=${d.adults ?? 2}`,
					`roomChildrens=${d.children ?? 0}`,
					`nationaltyCode=CN`
				]
					.filter(Boolean)
					.join('&')
				router.navigateTo(`${ROUTES.hotelDetail}?${q}`).catch(() => {})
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

	.filter-row {
		display: flex;
		background: $color-card;
		padding: 12rpx $spacing-lg 16rpx;
		gap: 32rpx;
	}

	.filter-dd {
		display: inline-flex;
		align-items: center;
		gap: 6rpx;
		font-size: 26rpx;
		color: $color-text;
	}

	.footer-tip {
		text-align: center;
		padding: 24rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}
</style>
