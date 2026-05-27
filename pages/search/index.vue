<template>
	<view class="page">
		<view class="top">
			<view class="search-row">
				<view class="input-wrap">
					<app-icon :src="ICONS.search" :size="32" />
					<input
						class="input"
						:focus="focusInput"
						:value="keyword"
						:placeholder="inputPlaceholder"
						confirm-type="search"
						@input="onInput"
						@confirm="confirmSearch"
					/>
					<text v-if="keyword" class="clear" @tap="clearInput">×</text>
				</view>
				<text class="cancel" @tap="onCancel">取消</text>
			</view>
		</view>

		<scroll-view
			class="body"
			scroll-y
			:lower-threshold="100"
			@scrolltolower="onScrollToLower"
		>
			<view v-if="searchCityName" class="city-bar">
				<text class="city-bar-label">地区</text>
				<text class="city-bar-val">{{ searchCityName }}</text>
				<text class="city-bar-change" @tap="goCityPage">更换</text>
			</view>

			<view v-if="!keyword.trim()" class="search-tip">
				<text>{{ emptyTip }}</text>
			</view>
			<view
				v-else-if="keyword.trim().length < minLen"
				class="search-tip"
			>
				<text>至少输入 {{ minLen }} 个字后显示联想</text>
			</view>

			<view
				v-if="keyword && suggestLine && !hasPickableResults"
				class="suggest-row"
				@tap="confirmSearch"
			>
				<app-icon :src="ICONS.search" :size="28" />
				<text class="suggest-txt">{{ suggestLine }}</text>
				<arrow-icon direction="right" :size="22" />
			</view>

			<view
				v-for="sec in displaySections"
				:key="sec.id"
				class="section"
			>
				<view class="sec-head" @tap="toggleSection(sec.id)">
					<text class="sec-icon">{{ sec.icon }}</text>
					<text class="sec-title">{{ sec.title }}</text>
					<text class="sec-more">{{ isExpanded(sec.id) ? '收起' : '展开' }}</text>
					<arrow-icon :direction="isExpanded(sec.id) ? 'up' : 'down'" :size="20" />
				</view>
				<view v-if="isExpanded(sec.id)" class="tags">
					<text
						v-for="(tag, i) in sec.tags"
						:key="i"
						class="tag"
						@tap="pickTag(tag)"
					>{{ tag.text }}</text>
				</view>
			</view>

			<view v-if="showDestinations && keyword && countryMatches.length" class="section">
				<view class="sec-head">
					<text class="sec-icon">🏙</text>
					<text class="sec-title">目的地</text>
				</view>
				<view class="result-list">
					<view
						v-for="(m, i) in countryMatches"
						:key="'area-' + (m.areaId || i)"
						class="result-item"
						@tap="pickArea(m)"
					>
						<view class="result-main">
							<text class="result-name">{{ m.text }}</text>
						</view>
						<arrow-icon direction="right" :size="20" />
					</view>
				</view>
			</view>

			<view v-if="keyword && hotelMatches.length" class="section">
				<view class="sec-head">
					<text class="sec-icon">🏨</text>
					<text class="sec-title">酒店</text>
				</view>
				<view class="result-list">
					<view
						v-for="(m, i) in hotelMatches"
						:key="m.code || i"
						class="result-item"
						@tap="pickHotel(m)"
					>
						<view class="result-main">
							<text class="result-name">{{ m.text }}</text>
							<text v-if="m.sub" class="result-sub">{{ m.sub }}</text>
						</view>
						<arrow-icon direction="right" :size="20" />
					</view>
				</view>
			</view>

			<view
				v-if="keyword && !loading && !countryMatches.length && !hotelMatches.length"
				class="empty-hint"
			>
				<text>未找到相关目的地或酒店</text>
			</view>

			<view v-if="keyword && loadingMore" class="list-footer">
				<text>加载中…</text>
			</view>
			<view
				v-else-if="keyword && hasMore && hasPickableResults"
				class="list-footer hint"
			>
				<text>上拉加载更多</text>
			</view>
			<view
				v-else-if="keyword && !hasMore && hasPickableResults && !loading"
				class="list-footer muted"
			>
				<text>没有更多了</text>
			</view>
		</scroll-view>
	</view>
</template>

<script>
	import { searchApi } from '@/api'
	import {
		clearSearchSuggestCache,
		SEARCH_SUGGEST_MIN_LEN,
		SEARCH_SUGGEST_PAGE_SIZE
	} from '@/api/modules/search'
	import { ICONS } from '@/config/icons'
	import { bookingDraftStore } from '@/store'
	import { router } from '@/router'
	import { ROUTES } from '@/router/routes'
	import { decodeQueryParam } from '@/utils/query'
	import {
		buildHotelListRouteQuery,
		getSearchCity,
		getSearchKeyword
	} from '@/utils/searchParams'
	import { isHuanxingHotelCode } from '@/utils/huanxingHotel'
	import AppIcon from '@/components/common/app-icon.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'

	export default {
		components: { AppIcon, ArrowIcon },
		data() {
			return {
				ICONS,
				keyword: '',
				mode: 'keyword',
				minLen: SEARCH_SUGGEST_MIN_LEN,
				searchCityName: '',
				from: '',
				sections: [],
				matches: [],
				hotelMatches: [],
				countryMatches: [],
				suggestLine: '',
				expanded: {},
				focusInput: true,
				loading: false,
				loadingMore: false,
				page: 1,
				pageSize: SEARCH_SUGGEST_PAGE_SIZE,
				hasMore: false,
				_suggestTimer: null,
				_suggestSeq: 0
			}
		},
		computed: {
			hasPickableResults() {
				return this.countryMatches.length > 0 || this.hotelMatches.length > 0
			},
			displaySections() {
				if (this.keyword.trim()) return []
				return this.sections.filter((s) => s.tags && s.tags.length)
			},
			showDestinations() {
				return this.mode !== 'keyword'
			},
			inputPlaceholder() {
				return this.mode === 'keyword'
					? '位置/品牌/酒店（可选）'
					: '搜索酒店名/地名/地标'
			},
			emptyTip() {
				return this.mode === 'keyword'
					? '输入地标、品牌或酒店名'
					: '输入国家、城市或酒店名称'
			}
		},
		onLoad(query) {
			this.from = (query && query.from) || ''
			this.mode = (query && query.mode) || 'keyword'
			if (this.mode === 'city') {
				router.redirectTo(ROUTES.searchCity).catch(() => {})
				return
			}
			this.searchCityName =
				decodeQueryParam(query && query.cityName) ||
				getSearchCity(bookingDraftStore.state) ||
				''
			if (!this.searchCityName && this.mode === 'keyword') {
				router.redirectTo(ROUTES.searchCity).catch(() => {})
				return
			}
			const kw =
				decodeQueryParam(query && query.keyword) ||
				getSearchKeyword(bookingDraftStore.state) ||
				''
			this.keyword = kw
			this.loadSuggestions()
		},
		methods: {
			isExpanded(id) {
				if (this.expanded[id] !== undefined) return this.expanded[id]
				const sec = this.sections.find((s) => s.id === id)
				return sec ? !!sec.expanded : true
			},
			toggleSection(id) {
				this.expanded = { ...this.expanded, [id]: !this.isExpanded(id) }
			},
			onInput(e) {
				this.keyword = (e.detail && e.detail.value) || ''
				this.loadSuggestions()
			},
			clearInput() {
				this.keyword = ''
				this.loadSuggestions()
			},
			loadSuggestions() {
				const kw = this.keyword.trim()
				if (!kw) {
					clearSearchSuggestCache()
					this.sections = []
					this.matches = []
					this.hotelMatches = []
					this.countryMatches = []
					this.suggestLine = ''
					this.page = 1
					this.hasMore = false
					return
				}
				if (this._suggestTimer) {
					clearTimeout(this._suggestTimer)
				}
				this._suggestTimer = setTimeout(() => {
					this.fetchSuggestions(kw, { append: false })
				}, 300)
			},
			onScrollToLower() {
				const kw = this.keyword.trim()
				if (!kw || !this.hasMore || this.loading || this.loadingMore) {
					return
				}
				this.fetchSuggestions(kw, { append: true })
			},
			mergeAreaList(prev = [], next = []) {
				const seen = new Set(
					prev.map((m) => `${m.text}|${m.areaId || ''}`)
				)
				const out = [...prev]
				next.forEach((m) => {
					const key = `${m.text}|${m.areaId || ''}`
					if (!seen.has(key)) {
						seen.add(key)
						out.push(m)
					}
				})
				return out
			},
			mergeHotelList(prev = [], next = []) {
				const seen = new Set(prev.map((m) => m.code || m.hotelCode || m.text))
				const out = [...prev]
				next.forEach((m) => {
					const key = m.code || m.hotelCode || m.text
					if (!seen.has(key)) {
						seen.add(key)
						out.push(m)
					}
				})
				return out
			},
			async fetchSuggestions(kw, { append = false } = {}) {
				if (append) {
					if (this.loadingMore || !this.hasMore) return
					this.loadingMore = true
				} else {
					if (this.loading) return
					this.loading = true
					clearSearchSuggestCache(kw)
					this.page = 1
					this.hasMore = false
				}

				const seq = ++this._suggestSeq
				const reqPage = append ? this.page + 1 : 1

				try {
					const res = await searchApi.getSearchSuggestions({
						keyword: kw,
						type: this.mode === 'keyword' ? 'hotel' : '',
						cityName: this.searchCityName,
						page: reqPage,
						pageSize: this.pageSize
					})
					if (seq !== this._suggestSeq || kw !== this.keyword.trim()) {
						return
					}

					const data = (res && res.data) || {}
					const countries = data.countries || []
					const hotels = data.hotels || []

					if (append) {
						this.countryMatches = this.mergeAreaList(
							this.countryMatches,
							countries
						)
						this.hotelMatches = this.mergeHotelList(
							this.hotelMatches,
							hotels
						)
						this.page = reqPage
					} else {
						this.sections = data.sections || []
						this.countryMatches = countries
						this.hotelMatches = hotels
						this.page = data.page || 1
					}

					this.matches = [...this.countryMatches, ...this.hotelMatches]
					this.hasMore = !!data.hasMore
					this.suggestLine =
						data.suggestLine ||
						(this.keyword ? `搜索「${this.keyword.trim()}」` : '')
				} catch {
					if (seq !== this._suggestSeq || kw !== this.keyword.trim()) {
						return
					}
					if (!append) {
						this.sections = []
						this.matches = []
						this.hotelMatches = []
						this.countryMatches = []
						this.suggestLine = this.keyword
							? `搜索「${this.keyword.trim()}」`
							: ''
						this.hasMore = false
					}
				} finally {
					if (seq === this._suggestSeq) {
						this.loading = false
						this.loadingMore = false
					}
				}
			},
			pickTag(tag) {
				if (tag && tag.type === 'area') {
					this.pickArea(tag)
					return
				}
				if (
					tag &&
					(tag.type === 'hotel' ||
						tag.hotelCode ||
						isHuanxingHotelCode(tag.code))
				) {
					this.pickHotel(tag)
					return
				}
				const text = typeof tag === 'string' ? tag : tag && tag.text
				if (text) {
					this.keyword = text
					this.loadSuggestions()
				}
			},
			goCityPage() {
				router.navigateTo(ROUTES.searchCity).catch(() => {})
			},
			pickArea(item) {
				const text = item.text || ''
				bookingDraftStore.patch({
					city: text,
					keyword: '',
					listKeyword: '',
					areaId: item.areaId,
					areaLevel: item.level != null ? item.level : '',
					countryCode: item.countryCode || '',
					hotelId: '',
					hotelName: ''
				})
				if (this.from === 'list') {
					router.navigateBack().catch(() => {})
					return
				}
				this.goList()
			},
			pickHotel(item) {
				const text = item.text || ''
				bookingDraftStore.patch({
					keyword: text,
					listKeyword: text,
					hotelId: '',
					hotelName: text,
					...(item.city ? { city: item.city } : {})
				})
				if (this.from === 'list') {
					router.navigateBack().catch(() => {})
					return
				}
				this.goList()
			},
			async confirmSearch() {
				const cityName = this.searchCityName || getSearchCity(bookingDraftStore.state)
				if (!cityName) {
					uni.showToast({ title: '请先选择地区', icon: 'none' })
					this.goCityPage()
					return
				}
				const text = this.keyword.trim()
				if (this.showDestinations && text) {
					const areaHit = (this.countryMatches || []).find((m) => m.text === text)
					if (areaHit) {
						this.pickArea(areaHit)
						return
					}
				}
				if (text) {
					const hotelHit = (this.hotelMatches || []).find(
						(m) => m.text === text && m.code
					)
					if (hotelHit) {
						this.pickHotel(hotelHit)
						return
					}
				}
				bookingDraftStore.patch({
					city: cityName,
					keyword: text,
					listKeyword: text,
					hotelId: '',
					hotelName: ''
				})
				this.goList()
			},
			goList() {
				const d = bookingDraftStore.state
				const q = buildHotelListRouteQuery(d, { from: this.from })
				if (!q) {
					uni.showToast({ title: '请先选择地区', icon: 'none' })
					return
				}
				router.navigateTo(`${ROUTES.hotelList}?${q}`).catch(() => {})
			},
			onCancel() {
				router.navigateBack().catch(() => {
					if (this.from === 'list') {
						router.redirectTo(ROUTES.hotelList).catch(() => {})
					} else {
						router.switchTab(ROUTES.home).catch(() => {})
					}
				})
			}
		}
	}
</script>

<style lang="scss" scoped>
	@import '@/styles/variables.scss';

	.page {
		min-height: 100vh;
		background: $color-bg;
		display: flex;
		flex-direction: column;
	}

	.top {
		background: linear-gradient(180deg, #e8f4f8 0%, #f0f6f8 100%);
		padding: 12rpx $spacing-md 20rpx;
	}

	.search-row {
		display: flex;
		align-items: center;
		gap: 16rpx;
	}

	.input-wrap {
		flex: 1;
		display: flex;
		align-items: center;
		gap: 12rpx;
		height: 72rpx;
		padding: 0 24rpx;
		background: $color-card;
		border-radius: 36rpx;
		box-shadow: 0 4rpx 16rpx rgba(26, 58, 82, 0.08);
	}

	.input {
		flex: 1;
		font-size: 28rpx;
		min-width: 0;
	}

	.clear {
		width: 36rpx;
		height: 36rpx;
		line-height: 32rpx;
		text-align: center;
		background: $color-border;
		border-radius: 50%;
		color: $color-text-secondary;
		font-size: 28rpx;
	}

	.cancel {
		font-size: 28rpx;
		color: $color-text;
		flex-shrink: 0;
	}

	.body {
		flex: 1;
		background: $color-card;
		border-radius: 24rpx 24rpx 0 0;
		margin-top: -8rpx;
		padding: $spacing-md $spacing-lg 48rpx;
		box-sizing: border-box;
		height: 0;
	}

	.suggest-row {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 24rpx 0;
		border-bottom: 1rpx solid $color-border;
		margin-bottom: $spacing-md;
	}

	.suggest-txt {
		flex: 1;
		font-size: 28rpx;
		color: $color-text;
	}

	.section {
		margin-bottom: $spacing-lg;
	}

	.sec-head {
		display: flex;
		align-items: center;
		margin-bottom: 16rpx;
	}

	.sec-icon {
		font-size: 32rpx;
		margin-right: 8rpx;
	}

	.sec-title {
		flex: 1;
		font-size: 30rpx;
		font-weight: 600;
	}

	.sec-more {
		font-size: 24rpx;
		color: $color-text-secondary;
		margin-right: 6rpx;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
	}

	.tag {
		padding: 14rpx 24rpx;
		background: $color-bg;
		border-radius: 8rpx;
		font-size: 26rpx;
		color: $color-text;
	}

	.result-list {
		display: flex;
		flex-direction: column;
	}

	.result-item {
		display: flex;
		align-items: center;
		padding: 24rpx 0;
		border-bottom: 1rpx solid $color-border;
	}

	.result-main {
		flex: 1;
		min-width: 0;
	}

	.result-name {
		display: block;
		font-size: 28rpx;
		color: $color-text;
	}

	.result-sub {
		display: block;
		margin-top: 6rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.city-bar {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 16rpx 0 8rpx;
		font-size: 26rpx;
	}

	.city-bar-label {
		color: $color-text-secondary;
	}

	.city-bar-val {
		flex: 1;
		font-weight: 600;
		color: $color-primary;
	}

	.city-bar-change {
		color: $color-primary;
	}

	.search-tip {
		padding: 32rpx 0 24rpx;
		text-align: center;
		font-size: 28rpx;
		color: $color-text-secondary;
	}

	.empty-hint {
		padding: 48rpx 0;
		text-align: center;
		font-size: 26rpx;
		color: $color-text-secondary;
	}

	.list-footer {
		padding: 24rpx 0 32rpx;
		text-align: center;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.list-footer.hint {
		color: $color-primary;
	}

	.list-footer.muted {
		opacity: 0.7;
	}
</style>
