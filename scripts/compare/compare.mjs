// Screenshots two builds, lists what differs, and checks the new one still behaves.
// Run through compare.sh, which makes the builds.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';
import pixelmatch from 'pixelmatch';
import { PNG } from 'pngjs';

const [before, after, work] = process.argv.slice(2);
const report = path.join(work, 'report');

// One page per layout, plus the two posts with images and with long code, and enough
// Portuguese to catch a string or a menu that differs by language.
const PAGES = [
    '/', '/posts/', '/tags/', '/tags/books/', '/404.html',
    '/how-do-we-manage-our-github-organization-at-lyko/',
    '/5-ways-to-keep-coding-being-an-engineering-manager/',
    '/recommended-reading/', '/speaking/', '/speaking/kit/',
    '/episodes/shipping-more-not-faster/', '/apps/', '/about/', '/impressum/',
    '/pt-br/', '/pt-br/do-job-titles-matter/',
];
const WIDTHS = [1440, 390];
const SCHEMES = ['light', 'dark'];
const WORKERS = 5; // each has two pages open, the old and the new
const BLANK = Buffer.from('R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64');

const TYPES = {
    '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml',
    '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.woff2': 'font/woff2',
};

function serve(root) {
    const server = http.createServer((request, response) => {
        let file = path.join(root, decodeURIComponent(new URL(request.url, 'http://localhost').pathname));
        if (file.endsWith('/')) file += 'index.html';
        fs.readFile(file, (error, body) => {
            response.writeHead(error ? 404 : 200, { 'content-type': TYPES[path.extname(file)] ?? 'text/plain' });
            response.end(body);
        });
    });
    return new Promise((resolve) => {
        server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}` }));
    });
}

function findChrome() {
    if (process.env.CHROME) return process.env.CHROME;
    const cache = path.join(process.env.HOME, '.cache/ms-playwright');
    const installed = fs.existsSync(cache) ? fs.readdirSync(cache) : [];
    const builds = installed.filter((name) => /^chromium-\d+$/.test(name))
        .sort((a, b) => b.split('-')[1] - a.split('-')[1]);
    for (const build of builds) {
        for (const folder of ['chrome-linux64', 'chrome-linux']) {
            const binary = path.join(cache, build, folder, 'chrome');
            if (fs.existsSync(binary)) return binary;
        }
    }
    throw new Error('No Chromium found: set CHROME, or run `npx playwright install chromium`.');
}

async function open(browser, url, options) {
    const context = await browser.newContext({ reducedMotion: 'reduce', ...options });
    const page = await context.newPage();
    // Only this build: no analytics, and a blank for a picture from another site. A
    // blank, not a refusal, which leaves LoveIt's loading spinner turning in the shot.
    await page.route((u) => u.hostname !== '127.0.0.1' || u.pathname.startsWith('/_vercel/'), (route) => (
        route.request().resourceType() === 'image'
            ? route.fulfill({ contentType: 'image/gif', body: BLANK })
            : route.abort()
    ));
    await page.goto(url);
    return page;
}

async function shoot(browser, url, width, colorScheme) {
    const page = await open(browser, url, { viewport: { width, height: 900 }, colorScheme });
    // Links ease every property they have, their size included, so a shot taken while the
    // stylesheet was still settling had the text after each link a fraction out of place.
    await page.addStyleTag({ content: '*, ::before, ::after { transition: none !important; animation: none !important; }' });
    // Bring each image into view until it has loaded and been decoded. Scrolling past
    // for a fixed time instead reported the same page as changed on a busy machine.
    const stuck = await page.evaluate(async () => {
        const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
        const waiting = (image) => !image.complete || image.matches('.lazyload, .lazyloading');
        let late = 0;
        for (const image of document.images) {
            if (!image.getClientRects().length) continue; // the other header's logo
            // Not scrollIntoView, which also scrolls the cropped screen in an App panel.
            scrollTo({ top: scrollY + image.getBoundingClientRect().top - 300, behavior: 'instant' });
            const end = Date.now() + 3000;
            while (waiting(image) && Date.now() < end) await frame();
            if (waiting(image)) late += 1;
            await image.decode().catch(() => {});
        }
        scrollTo({ top: 0, behavior: 'instant' });
        return late;
    });
    if (stuck) console.log(`  note  ${stuck} image(s) never loaded on ${url} at ${width}, ${colorScheme}`);
    await page.waitForTimeout(250); // the header and the Contents box follow the scroll
    const image = await page.screenshot({ fullPage: true });
    await page.context().close();
    return image;
}

// The number of pixels that differ. Pages of different heights are compared over the
// taller one, so everything below the shorter one's end counts.
function difference(a, b, name) {
    if (a.equals(b)) return 0;
    const images = [PNG.sync.read(a), PNG.sync.read(b)];
    const width = Math.max(...images.map((i) => i.width));
    const height = Math.max(...images.map((i) => i.height));
    const [x, y] = images.map((image) => {
        const canvas = new PNG({ width, height });
        PNG.bitblt(image, canvas, 0, 0, image.width, image.height, 0, 0);
        return canvas;
    });
    const out = new PNG({ width, height });
    const pixels = pixelmatch(x.data, y.data, out.data, width, height, { threshold: 0.05 });
    if (pixels) {
        fs.writeFileSync(path.join(report, `${name}.before.png`), a);
        fs.writeFileSync(path.join(report, `${name}.after.png`), b);
        fs.writeFileSync(path.join(report, `${name}.diff.png`), PNG.sync.write(out));
    }
    return pixels;
}

const DESKTOP = { viewport: { width: 1440, height: 900 } };
const PHONE = { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true };
const CODE = '/how-do-we-manage-our-github-organization-at-lyko/';

const CHECKS = {
    'the phone menu opens, and Escape closes it': [PHONE, '/', async (page) => {
        const link = page.locator('#menu-mobile a[href="/posts/"]');
        const shut = !(await link.isVisible());
        await page.click('#menu-toggle-mobile');
        await link.waitFor({ state: 'visible' });
        await page.keyboard.press('Escape');
        await link.waitFor({ state: 'hidden' });
        return shut;
    }],
    'the phone header leaves on the way down and returns on the way up': [PHONE, CODE, async (page) => {
        const shown = (selector) => page.locator(selector).evaluate((el) => (
            getComputedStyle(el).opacity === '1' && el.getBoundingClientRect().bottom > 0 && el.checkVisibility({ visibilityProperty: true })
        ));
        const scroll = async (y) => {
            await page.evaluate((top) => scrollTo(0, top), y);
            await page.waitForTimeout(250);
            return [await shown('#header-mobile'), await shown('#back-to-top')].join();
        };
        await page.waitForTimeout(200);
        return [await scroll(1500), await scroll(1200), await scroll(0)].join(' ') === 'false,false true,true true,false';
    }],
    'the theme switch changes the theme, and it lasts': [DESKTOP, '/', async (page) => {
        const theme = () => page.evaluate(() => document.body.getAttribute('theme'));
        const first = await theme();
        await page.click('#header-desktop .theme-switch');
        const second = await theme();
        await page.reload();
        return first !== second && (await theme()) === second;
    }],
    'the Contents box stays on screen and marks a section': [DESKTOP, CODE, async (page) => {
        await page.waitForTimeout(200);
        await page.evaluate(() => scrollTo(0, 2500));
        await page.waitForTimeout(200);
        const box = await page.locator('#toc-auto').boundingBox();
        return box.y >= 0 && box.y < 900 && (await page.locator('#toc-auto a.active').count()) === 1;
    }],
    'a long code block opens': [DESKTOP, CODE, async (page) => {
        const block = page.locator('.code-block').first();
        const height = async () => (await block.boundingBox()).height;
        const shut = await height();
        await block.locator('.code-title').click();
        await page.waitForTimeout(400);
        return (await height()) > shut;
    }],
    'the copy button copies the code': [{ ...DESKTOP, permissions: ['clipboard-read', 'clipboard-write'] }, CODE, async (page) => {
        const block = page.locator('.code-block').first();
        await block.locator('.code-title').click(); // the button shows on an open block
        await block.locator('.copy').click();
        const [copied, code] = await page.evaluate(async () => [
            await navigator.clipboard.readText(),
            document.querySelector('.code-block code:has(.cl)').textContent,
        ]);
        const words = (text) => text.replace(/\s+/g, ' ').trim();
        return copied !== '' && words(copied) === words(code);
    }],
};

fs.rmSync(report, { recursive: true, force: true });
fs.mkdirSync(report, { recursive: true });
const [old, now] = await Promise.all([serve(before), serve(after)]);
const launch = () => chromium.launch({ executablePath: findChrome(), args: ['--no-sandbox'] });

const jobs = PAGES.flatMap((page) => WIDTHS.flatMap((width) => SCHEMES.map((scheme) => ({ page, width, scheme }))));
const total = jobs.length;
const started = Date.now();
const changed = [];
// A browser for each worker: pages of different widths open in one browser took each
// other's breakpoints now and then, in the middle of a capture.
const shots = Array.from({ length: WORKERS }, async () => {
    const browser = await launch();
    for (let job = jobs.shift(); job; job = jobs.shift()) {
        const { page, width, scheme } = job;
        const [a, b] = await Promise.all([old, now].map(({ url }) => shoot(browser, url + page, width, scheme)));
        const name = `${page.replace(/^\/|\/$/g, '').replace(/\//g, '_') || 'home'}-${width}-${scheme}`;
        const pixels = difference(a, b, name);
        if (pixels) changed.push({ name, pixels });
    }
    await browser.close();
});
await Promise.all(shots);
if (process.env.TIMING) console.log(`  shots ${(Date.now() - started) / 1000}s`);

let broken = 0;
const browser = await launch();
await Promise.all(Object.entries(CHECKS).map(async ([name, [options, url, check]]) => {
    const page = await open(browser, now.url + url, options);
    page.setDefaultTimeout(3000);
    const result = await check(page).catch((error) => error.message.split('\n')[0]);
    if (result !== true) broken += 1;
    console.log(result === true ? `  ok    ${name}` : `  FAIL  ${name}${result ? `: ${result}` : ''}`);
}));

await browser.close();
old.server.close();
now.server.close();

changed.sort((a, b) => b.pixels - a.pixels);
for (const { name, pixels } of changed) console.log(`  diff  ${name}  ${pixels} pixels`);
console.log(`${total - changed.length} of ${total} screenshots identical${changed.length ? `; see ${report}/` : ''}`);
process.exit(changed.length || broken ? 1 : 0);
