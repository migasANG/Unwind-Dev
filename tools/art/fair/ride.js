// The ponies of the fair's carousel, step 2: each with its rider, seen from the side, from the front and from behind, all in one picture (fair-riders.webp).
// node tools/art/fair/ride.js <folder with pony-*.png> out.png     (a cell is 100 x 104 units; the pole goes through its middle)
const { chromium } = require('/home/claude/ufo/pw'), fs = require('fs'), dir = process.argv[2], K = 2.6;
const P = (d, f, m = '') => `<path d="${d}" fill="${f}" ${m}/>`, C = (x, y, r, f, m = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${m}/>`, E = (x, y, a, b, f, m = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${m}/>`, line = (d, c, w) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const kids = [
  { pony: 'cream', coat: '#fde6cd', shade: '#f0c8a2', cloth: '#f23a3a', top: '#ef5a8c', dark: '#b8386a', leg: '#5b4aa8', skin: '#f6cfae', hair: '#c9772c', bow: '#ffd64d' },
  { pony: 'blue', coat: '#9cd6fc', shade: '#6cb0ea', cloth: '#ef4668', top: '#ffc83a', dark: '#d99a1f', leg: '#3d63b8', skin: '#8d5a3c', hair: '#2b1a18', cap: '#3fb8c9', peak: '#23849c', wave: 1 },
  { pony: 'lilac', coat: '#d6befa', shade: '#ac8fe0', cloth: '#40b2c8', top: '#4fb77a', dark: '#2f8a58', leg: '#46526e', skin: '#e0ac80', hair: '#3a2430', bow: '#ff7d9c' },
  { pony: 'mint', coat: '#a8e8cc', shade: '#74c8a4', cloth: '#ff8c3c', top: '#e8574a', dark: '#b03a38', leg: '#34406b', skin: '#f3c39b', hair: '#e2a23a', cap: '#7a5fd0', peak: '#5a42a8' }];
const side = g => (g.wave ? line('M-4-16L-13-21L-14-32', g.dark, 4.6) + C(-14.3, -34, 2.8, g.skin) : '') + P('M-7-1Q-8-19 0-20Q7-19 6-1Q0 2-7-1Z', g.top) + P('M-7-1Q-8-13-4-19Q-4-8 1 0Q-4 1-7-1Z', g.dark, 'opacity=".55"') +
  line('M-1-1L8 2L7 14', g.leg, 6.2) + P('M4 13H10L14 17V18.5H4Z', '#3b2436') + line('M1-16Q3-9 9-12', g.dark, 4.6) + C(9.5, -12.5, 2.7, g.skin) + line('M0-19V-22', g.skin, 4.5) +
  (g.cap ? '' : P('M-7-33Q-17-36-18-25Q-17-20-14-18Q-14-26-6-28Z', g.hair)) + C(1, -29, 8.6, g.skin) + E(6.5, -29.5, 1.1, 1.6, '#2a1a22') + line('M4-25Q6-23.3 8-25', '#9a3f3a', 1.2) + C(3.5, -26, 1.7, '#f08a7a', 'opacity=".5"') +
  (g.cap ? P('M-8-30Q-8-39 1-39Q9-39 9.5-32Q0-34-8-30Z', g.cap) + P('M7-33.5Q14-34 15-31.5Q10-31 6-32Z', g.peak) + P('M-8-30Q-5-31-4-26Q-7-24-7.5-27Z', g.hair) : P('M9-33Q6-39-1-38Q-9-37-8-27Q-6-23-4-24Q-4-30 0-33Q5-32 9-33Z', g.hair) + P('M-9-34L-13-38V-31Z', g.bow));
const legs = (g, x) => line(`M${-x} 78L${-x - 1.5} 92`, g.coat, 7.6) + line(`M${x} 78L${x + 1.5} 92`, g.coat, 7.6);
const thighs = (g, y) => line(`M-7 ${y}L-13.5 ${y + 8}L-13.5 ${y + 17}`, g.leg, 6) + line(`M7 ${y}L13.5 ${y + 8}L13.5 ${y + 17}`, g.leg, 6) + P(`M-17 ${y + 17}H-10.5V${y + 23}H-17.5Z`, '#3b2436') + P(`M17 ${y + 17}H10.5V${y + 23}H17.5Z`, '#3b2436');
// Coming towards us: chest and head of the pony, the rider looking over it.
const front = g => line('M-5 76L-5.5 88', g.shade, 6.4) + line('M5 76L5.5 88', g.shade, 6.4) + E(0, 67, 13.5, 14.5, g.coat) + P('M-13 62Q-13 52 0 52Q13 52 13 62Q12 56 0 56T-13 62Z', g.cloth) + legs(g, 7.5) +
  P('M-8 46Q-9 28 0 28Q9 28 8 46Q0 50-8 46Z', g.top) + (g.wave ? line('M-6 32L-14 26L-13 15', g.dark, 4.6) + C(-13, 13, 2.8, g.skin) : line('M-7 33L-9 42', g.dark, 4.6)) + line('M7 33L9 42', g.dark, 4.6) + thighs(g, 47) + line('M0 29V25', g.skin, 4.5) +
  (g.cap ? '' : P('M-9 17Q-12 26-9 30L-5 26ZM9 17Q12 26 9 30L5 26Z', g.hair)) + C(0, 18, 8.6, g.skin) + E(-3.2, 18, 1.1, 1.6, '#2a1a22') + E(3.2, 18, 1.1, 1.6, '#2a1a22') + line('M-2.4 22.3Q0 24.3 2.4 22.3', '#9a3f3a', 1.2) + C(-5.4, 21, 1.6, '#f08a7a', 'opacity=".5"') + C(5.4, 21, 1.6, '#f08a7a', 'opacity=".5"') +
  (g.cap ? P('M-9 16Q-9 8 0 8T9 16Q0 13-9 16Z', g.cap) + P('M-7.500 14.5Q0 11.500 7.500 14.5Q0 17.500-7.500 14.5Z', g.peak) : P('M-9 19Q-10 8 0 8T9 19Q7 13 1 12.500Q-6 13-9 19Z', g.hair) + P('M5 9L10 5V12Z', g.bow)) +
  P('M-7.500 64Q-8 44-5 38H5Q8 44 7.500 64Q0 70-7.500 64Z', g.coat) + P('M-6.500 36L-7.500 27.5L-2.500 33ZM6.500 36L7.500 27.5L2.500 33Z', g.coat) + P('M-7 40Q-7 32 0 32T7 40L5 54Q4.500 59 0 59T-5 54Z', g.coat) + P('M-3 31Q0 28 3 31L1.800 41Q0 44-1.800 41Z', '#ffae22') + E(0, 54.500, 4.600, 4, g.shade, 'opacity=".55"') + C(-1.700, 54, .8, '#7a4a44') + C(1.700, 54, .8, '#7a4a44') + E(-5, 42, 1.300, 2, '#2a1a2c') + E(5, 42, 1.300, 2, '#2a1a2c');
// Going away: its tail, and the rider's back.
const back = g => line('M-5 76L-5.5 88', g.shade, 6.4) + line('M5 76L5.5 88', g.shade, 6.4) + line('M-5 40Q-5 30 0 30T5 40', g.coat, 5) + P('M-6.500 31L-7 23.500L-2 29ZM6.500 31L7 23.500L2 29Z', g.coat) + legs(g, 7.5) + E(0, 64, 14, 15, g.coat) + P('M-13.700 60Q-13 50 0 50T13.700 60Q11 55 0 55T-13.700 60Z', g.cloth) +
  thighs(g, 47) + P('M-8 51Q-9 28 0 28Q9 28 8 51Q0 54-8 51Z', g.top) + P('M-8 51Q-9 34-5 30Q-5 44 0 52Q-5 53-8 51Z', g.dark, 'opacity=".4"') + (g.wave ? line('M6 32L14 26L13 15', g.dark, 4.6) + C(13, 13, 2.8, g.skin) : line('M7 33L10 42', g.dark, 4.6)) + line('M-7 33L-10 42', g.dark, 4.6) + line('M0 29V25', g.skin, 4.5) + C(0, 18, 8.6, g.hair) +
  (g.cap ? P('M-9 18Q-9.500 8 0 8T9 18Q0 21-9 18Z', g.cap) : P('M-3 14Q0 12 3 14Q5 26 0 31Q-5 26-3 14Z', g.hair) + P('M-4 12L0 15L4 12L3 17.500H-3Z', g.bow) + line('M-1.500 18Q-2 24 0 29', 'rgba(0,0,0,.14)', 1.400)) +
  P('M-2.600 55Q3 53 3.600 62Q4 72 1.500 82Q-3 84-4 79Q-2 70-3.500 62Z', g.shade) + P('M-2 56Q2 55 2.400 62Q2.800 71 .8 80Q-2 81-2.600 78Q-.8 70-2.200 62Z', g.coat);
(async () => {
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 300, height: 416 }, deviceScaleFactor: K }), uri = n => 'data:image/png;base64,' + fs.readFileSync(`${dir}/pony-${n}.png`).toString('base64'); let o = '';
  kids.forEach((g, i) => {
    o += `<svg x="0" y="${i * 104}" width="100" height="104"><g transform="translate(-1326.5 -302)"><image href="${uri(g.pony)}" x="1330" y="328" width="94" height="74" preserveAspectRatio="none"/><g transform="translate(1370 350)">${side(g)}</g></g></svg>`;
    o += `<svg x="100" y="${i * 104}" width="100" height="104"><g transform="translate(50 3)">${front(g)}</g></svg><svg x="200" y="${i * 104}" width="100" height="104"><g transform="translate(50 3)">${back(g)}</g></svg>`;
  });
  await p.setContent(`<body style="margin:0;background:transparent"><svg xmlns="http://www.w3.org/2000/svg" width="300" height="416" style="display:block">${o}</svg></body>`); await p.waitForTimeout(400); await p.screenshot({ path: process.argv[3], omitBackground: true }); await b.close();
})();
