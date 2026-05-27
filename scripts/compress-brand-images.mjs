/**
 * 压缩 static/brand 大图，降低微信小程序主包体积
 * 用法：node scripts/compress-brand-images.mjs
 */
import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const BRAND_DIR = path.join(process.cwd(), 'static', 'brand')

/** 展示用大图：限制宽度并转 JPEG */
const JPEG_NAMES = new Set([
	'banner-hero.png',
	'dest-indonesia.png',
	'dest-thailand.png',
	'dest-malaysia.png',
	'hot-indonesia.png',
	'hot-malaysia.png',
	'hot-thailand.png',
	'section-hot-bg.png'
])

async function compressOne(fileName) {
	const src = path.join(BRAND_DIR, fileName)
	const before = fs.statSync(src).size
	const base = fileName.replace(/\.png$/i, '')

	if (JPEG_NAMES.has(fileName)) {
		const dest = path.join(BRAND_DIR, `${base}.jpg`)
		await sharp(src)
			.resize(750, null, { withoutEnlargement: true, fit: 'inside' })
			.jpeg({ quality: 78, mozjpeg: true })
			.toFile(dest)
		fs.unlinkSync(src)
		const after = fs.statSync(dest).size
		console.log(`${fileName} -> ${base}.jpg  ${Math.round(before / 1024)}KB -> ${Math.round(after / 1024)}KB`)
		return { from: fileName, to: `${base}.jpg` }
	}

	const buf = await sharp(src)
		.resize(750, 750, { fit: 'inside', withoutEnlargement: true })
		.png({ compressionLevel: 9, palette: true, effort: 10 })
		.toBuffer()
	fs.writeFileSync(src, buf)
	const after = buf.length
	console.log(`${fileName}  ${Math.round(before / 1024)}KB -> ${Math.round(after / 1024)}KB`)
	return null
}

async function main() {
	const files = fs.readdirSync(BRAND_DIR).filter((f) => /\.png$/i.test(f))
	const renames = []
	for (const f of files) {
		const r = await compressOne(f)
		if (r) renames.push(r)
	}
	if (renames.length) {
		console.log('\n请在 config/brand.js 中将以下路径改为 .jpg：')
		renames.forEach((r) => console.log(`  ${r.from} -> ${r.to}`))
	}
}

main().catch((e) => {
	console.error(e)
	process.exit(1)
})
