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
						placeholder="搜索城市/区域"
						confirm-type="search"
						@input="onInput"
						@confirm="onPickInput"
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
			<view v-if="currentCity" class="current-block">
				<text class="sec-title">已选地区</text>
				<text class="current-city">{{ currentCity }}</text>
			</view>

			<view class="section">
				<text class="sec-title">热门城市</text>
				<view class="city-grid">
					<text
						v-for="(name, i) in hotCities"
						:key="i"
						class="city-tag"
						:class="{ on: name === currentCity }"
						@tap="pickCityName(name)"
					>{{ name }}</text>
				</view>
			</view>

			<view
				v-if="keyword && keyword.trim().length < minLen && keyword.trim().length"
				class="search-tip-inline"
			>
				<text>至少输入 {{ minLen }} 个字</text>
			</view>

			<view v-if="keyword && suggestLine" class="suggest-row" @tap="onPickInput">
				<app-icon :src="ICONS.search" :size="28" />
				<text class="suggest-txt">{{ suggestLine }}</text>
				<arrow-icon direction="right" :size="22" />
			</view>

			<view v-if="keyword && countryMatches.length" class="section">
				<text class="sec-title">目的地</text>
				<view class="result-list">
					<view
						v-for="(m, i) in countryMatches"
						:key="'area-' + (m.areaId || i)"
						class="result-item"
						@tap="pickArea(m)"
					>
						<text class="result-name">{{ m.text }}</text>
						<arrow-icon direction="right" :size="20" />
					</view>
				</view>
			</view>

			<view v-if="keyword && loadingMore" class="list-footer">加载中…</view>
		</scroll-view>
	</view>
</template>

<script>
	import { searchApi } from '@/api'
	import { HOT_CITIES } from '@/config/hotel'
	import { ICONS } from '@/config/icons'
	import { bookingDraftStore } from '@/store'
	import { getSearchCity } from '@/utils/searchParams'
	import AppIcon from '@/components/common/app-icon.vue'
	import ArrowIcon from '@/components/common/arrow-icon.vue'
	import {
		clearSearchSuggestCache,
		SEARCH_SUGGEST_MIN_LEN,
		SEARCH_SUGGEST_PAGE_SIZE
	} from '@/api/modules/search'

	export default {
		components: { AppIcon, ArrowIcon },
		data() {
			return {
				ICONS,
				minLen: SEARCH_SUGGEST_MIN_LEN,
				hotCities: HOT_CITIES,
				keyword: '',
				countryMatches: [],
				suggestLine: '',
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
			currentCity() {
				return getSearchCity(bookingDraftStore.state)
			}
		},
		methods: {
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
					this.countryMatches = []
					this.suggestLine = ''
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
				if (!kw || !this.hasMore || this.loading || this.loadingMore) return
				this.fetchSuggestions(kw, { append: true })
			},
			async fetchSuggestions(kw, { append = false } = {}) {
				if (append) {
					if (this.loadingMore || !this.hasMore) return
					this.loadingMore = true
				} else {
					if (this.loading) return
					this.loading = true
					this.page = 1
					this.hasMore = false
				}
				const seq = ++this._suggestSeq
				const reqPage = append ? this.page + 1 : 1
				try {
					const res = await searchApi.getSearchSuggestions({
						keyword: kw,
						type: 'destination',
						page: reqPage,
						pageSize: this.pageSize
					})
					if (seq !== this._suggestSeq || kw !== this.keyword.trim()) return
					const data = (res && res.data) || {}
					const countries = data.countries || []
					if (append) {
						this.countryMatches = this.mergeList(this.countryMatches, countries)
						this.page = reqPage
					} else {
						this.countryMatches = countries
						this.page = data.page || 1
					}
					this.hasMore = !!data.hasMore
					this.suggestLine = data.suggestLine || `搜索「${kw}」`
				} catch {
					if (!append) {
						this.countryMatches = []
						this.suggestLine = kw ? `搜索「${kw}」` : ''
					}
				} finally {
					if (seq === this._suggestSeq) {
						this.loading = false
						this.loadingMore = false
					}
				}
			},
			mergeList(prev, next) {
				const seen = new Set(prev.map((m) => `${m.text}|${m.areaId}`))
				const out = [...prev]
				next.forEach((m) => {
					const key = `${m.text}|${m.areaId}`
					if (!seen.has(key)) {
						seen.add(key)
						out.push(m)
					}
				})
				return out
			},
			applyCity(item) {
				const text = (item && item.text) || item || ''
				bookingDraftStore.patch({
					city: text,
					keyword: '',
					listKeyword: '',
					areaId: (item && item.areaId) || '',
					areaLevel: item && item.level != null ? item.level : '',
					countryCode: (item && item.countryCode) || '',
					hotelId: '',
					hotelName: ''
				})
			},
			pickCityName(name) {
				this.applyCity({ text: name })
				uni.navigateBack().catch(() => {})
			},
			pickArea(item) {
				this.applyCity(item)
				uni.navigateBack().catch(() => {})
			},
			onPickInput() {
				const text = this.keyword.trim()
				if (!text) {
					uni.showToast({ title: '请输入城市名', icon: 'none' })
					return
				}
				const hit = this.countryMatches.find((m) => m.text === text)
				if (hit) {
					this.pickArea(hit)
					return
				}
				this.pickCityName(text)
			},
			onCancel() {
				uni.navigateBack().catch(() => {})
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
	}

	.cancel {
		font-size: 28rpx;
		color: $color-text;
		flex-shrink: 0;
	}

	.body {
		flex: 1;
		height: 0;
		background: $color-card;
		border-radius: 24rpx 24rpx 0 0;
		padding: $spacing-md $spacing-lg 48rpx;
		box-sizing: border-box;
	}

	.current-block {
		margin-bottom: $spacing-md;
		padding: 20rpx;
		background: rgba(4, 79, 159, 0.06);
		border-radius: 12rpx;
	}

	.current-city {
		font-size: 32rpx;
		font-weight: 600;
		color: $color-primary;
	}

	.section {
		margin-bottom: $spacing-lg;
	}

	.sec-title {
		display: block;
		font-size: 28rpx;
		font-weight: 600;
		margin-bottom: 16rpx;
	}

	.city-grid {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
	}

	.city-tag {
		padding: 14rpx 28rpx;
		background: $color-bg;
		border-radius: 8rpx;
		font-size: 26rpx;
		color: $color-text;
	}

	.city-tag.on {
		background: rgba(4, 79, 159, 0.12);
		color: $color-primary;
		font-weight: 600;
	}

	.suggest-row {
		display: flex;
		align-items: center;
		gap: 12rpx;
		padding: 24rpx 0;
		border-bottom: 1rpx solid $color-border;
	}

	.suggest-txt {
		flex: 1;
		font-size: 28rpx;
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

	.result-name {
		flex: 1;
		font-size: 28rpx;
	}

	.list-footer {
		text-align: center;
		padding: 24rpx;
		font-size: 24rpx;
		color: $color-text-secondary;
	}

	.search-tip-inline {
		padding: 16rpx 0;
		font-size: 26rpx;
		color: $color-text-secondary;
	}
</style>
