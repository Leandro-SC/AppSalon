import path from 'path'
import fs from 'fs'
import { glob } from 'glob'
import { src, dest, watch, series } from 'gulp'
import * as dartSass from 'sass'
import gulpSass from 'gulp-sass'
import terser from 'gulp-terser'
import sharp from 'sharp'
import plumber from 'gulp-plumber'

const sass = gulpSass(dartSass)

const paths = {
    scss: 'src/scss/**/*.scss',
    js: 'src/js/**/*.js',
    img: 'src/img/**/*.{png,jpg,jpeg,svg}'
}

/* ================= CSS ================= */
export function css() {
    return src(paths.scss, { sourcemaps: true })
        .pipe(plumber({
            errorHandler(err) {
                console.error('❌ SCSS Error:', err.message)
                this.emit('end')
            }
        }))
        .pipe(sass({ outputStyle: 'compressed' }))
        .pipe(dest('public/build/css', { sourcemaps: '.' }))
}

/* ================= JS ================= */
export function js() {
    return src(paths.js)
        .pipe(plumber({
            errorHandler(err) {
                console.error('❌ JS Error:', err.message)
                this.emit('end')
            }
        }))
        .pipe(terser())
        .pipe(dest('public/build/js'))
}

/* ================= IMÁGENES ================= */
export async function imagenes() {
    try {
        const srcDir = 'src/img'
        const buildDir = 'public/build/img'
        const images = await glob(`${srcDir}/**/*`)

        for (const file of images) {
            const relativePath = path.relative(srcDir, path.dirname(file))
            const outputSubDir = path.join(buildDir, relativePath)
            await procesarImagen(file, outputSubDir)
        }
    } catch (error) {
        console.error('❌ Imagen Error:', error.message)
    }
}

async function procesarImagen(file, outputSubDir) {
    if (!fs.existsSync(outputSubDir)) {
        fs.mkdirSync(outputSubDir, { recursive: true })
    }

    const baseName = path.basename(file, path.extname(file))
    const extName = path.extname(file).toLowerCase()

    if (extName === '.svg') {
        fs.copyFileSync(file, path.join(outputSubDir, `${baseName}${extName}`))
        return
    }

    const options = { quality: 80 }

    await sharp(file).jpeg(options).toFile(path.join(outputSubDir, `${baseName}.jpg`))
    await sharp(file).webp(options).toFile(path.join(outputSubDir, `${baseName}.webp`))
    await sharp(file).avif().toFile(path.join(outputSubDir, `${baseName}.avif`))
}

/* ================= WATCH ================= */
export function dev() {
    watch(paths.scss, css)
    watch(paths.js, js)
    watch(paths.img, imagenes)
}

export default series(js, css, imagenes, dev)
