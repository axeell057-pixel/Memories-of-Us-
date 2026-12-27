/* ============================================
   PENGATURAN TANGGAL (ubah di sini kalau perlu)
   ============================================ */
const FIRST_MET = { y: 2026, m: 8,  d: 1  };   // pertama kenal: 1 Agustus 2026
const TOGETHER  = { y: 2026, m: 12, d: 10 };   // jadian: 10 Desember 2026
const BIRTHDAY  = { m: 9, d: 29 };             // ulang tahun Lisa: 29 September
const MILESTONES = [100, 150, 200, 250, 300, 365, 500, 730, 1000];

const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Selisih hari (pakai tanggal lokal biar nggak kena masalah jam/DST)
function daysBetween(from, now) {
    const a = Date.UTC(from.y, from.m - 1, from.d);
    const b = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    return Math.round((b - a) / 86400000);
}


/* ============================================
   DRAGGABLE PAPER
   ============================================ */
let currentPaperZ = 100;
const paperSfx = document.getElementById('sfx-paper');
const openSfx  = document.getElementById('sfx-open');

function playSfx(audio) {
    if (!audio) return;
    try {
        audio.currentTime = 0;
        const p = audio.play();
        if (p && p.catch) p.catch(() => {});
    } catch (e) {}
}

class DraggablePaper {
    constructor(el) {
        this.el         = el;
        this.isDragging = false;
        this.posX       = 0;
        this.posY       = 0;
        this.rotation   = Math.random() * 14 - 7; // -7 s/d +7 derajat
        this.init();
    }

    init() {
        // Kertas yang posisinya mepet kanan digeser masuk layar (penting di HP)
        if (!this.el.classList.contains('fixed-layer')) {
            const parent  = this.el.offsetParent;
            const maxLeft = (parent ? parent.clientWidth : window.innerWidth) - this.el.offsetWidth - 8;
            if (this.el.offsetLeft > maxLeft) {
                this.el.style.left = Math.max(8, maxLeft) + 'px';
            }
        }

        this.el.style.transform = `rotate(${this.rotation}deg)`;

        const onStart = (e) => {
            if (this.el.classList.contains('fixed-layer')) return;
            this.isDragging = true;

            if (this.el.classList.contains('paper-layer')) {
                this.el.style.zIndex = currentPaperZ++;
            }

            playSfx(paperSfx);

            const { clientX, clientY } = this.getCoords(e);
            this.startX = clientX - this.posX;
            this.startY = clientY - this.posY;
            this.el.style.transition = 'none';
        };

        const onMove = (e) => {
            if (!this.isDragging) return;
            const { clientX, clientY } = this.getCoords(e);
            this.posX = clientX - this.startX;
            this.posY = clientY - this.startY;
            this.el.style.transform =
                `translate(${this.posX}px, ${this.posY}px) rotate(${this.rotation}deg) scale(1.05)`;
        };

        const onEnd = () => {
            if (!this.isDragging) return;
            this.isDragging = false;
            this.el.style.transition = 'transform 0.5s cubic-bezier(0.23, 1, 0.32, 1)';
            this.el.style.transform =
                `translate(${this.posX}px, ${this.posY}px) rotate(${this.rotation}deg) scale(1)`;
        };

        this.el.addEventListener('mousedown', onStart);
        window.addEventListener('mousemove', onMove);
        window.addEventListener('mouseup', onEnd);

        this.el.addEventListener('touchstart', onStart, { passive: true });
        window.addEventListener('touchmove', onMove, { passive: true });
        window.addEventListener('touchend', onEnd);
    }

    getCoords(e) {
        if (e.touches && e.touches.length > 0) {
            return { clientX: e.touches[0].clientX, clientY: e.touches[0].clientY };
        }
        return { clientX: e.clientX, clientY: e.clientY };
    }
}


/* ============================================
   TEMA LANGIT SESUAI JAM
   ============================================ */
function timeOfDay(h) {
    if (h >= 5  && h < 11) return 'pagi';
    if (h >= 11 && h < 15) return 'siang';
    if (h >= 15 && h < 18) return 'sore';
    if (h >= 18 && h < 22) return 'malam';
    return 'larut';
}

const THEMES = {
    pagi:  { sky: '#d4ecf8', orb: 'orb-sun',    ink: '#1a1a1a' },
    siang: { sky: '#bfe3f7', orb: 'orb-sun',    ink: '#1a1a1a' },
    sore:  { sky: '#f8d3b0', orb: 'orb-sunset', ink: '#1a1a1a' },
    malam: { sky: '#2f3b68', orb: 'orb-moon',   ink: '#fff6d6' },
    larut: { sky: '#222a4f', orb: 'orb-moon',   ink: '#fff6d6' }
};

function applyTimeTheme() {
    const t = THEMES[timeOfDay(new Date().getHours())];
    const root = document.documentElement;
    root.style.setProperty('--sky', t.sky);
    root.style.setProperty('--greet-ink', t.ink);
    document.getElementById('sky-orb').className = t.orb;
}
applyTimeTheme();


/* ============================================
   SAPAAN (diketik huruf per huruf)
   ============================================ */
const GREETINGS = {
    pagi:  { title: 'Selamat pagi, Lisa ☀️',      sub: 'Udah sarapan belum? Jangan lupa ya, biar semangat.' },
    siang: { title: 'Selamat siang, Lisa 🌤️',     sub: 'Jangan lupa makan siang. Jangan kerja mulu.' },
    sore:  { title: 'Selamat sore, Lisa 🌇',      sub: 'Capek ya hari ini? Istirahat bentar boleh kok.' },
    malam: { title: 'Selamat malam, Lisa 🌙',     sub: 'Hari ini ngapain aja? Sini cerita, aku dengerin.' },
    larut: { title: 'Udah malem banget, Lisa 🌙', sub: 'Jangan begadang ya. Tidur dulu, besok lanjut ngobrol.' }
};

function specialGreeting(now) {
    const d = now.getDate(), m = now.getMonth() + 1, y = now.getFullYear();

    if (m === BIRTHDAY.m && d === BIRTHDAY.d) {
        return { title: 'Happy birthday, Lisa 🎂', sub: 'Semoga semua yang kamu mau tahun ini kesampaian. Im really glad i met you.', big: true };
    }

    if (d === TOGETHER.d) {
        const months = (y - TOGETHER.y) * 12 + (m - TOGETHER.m);
        if (months > 0 && months % 12 === 0) {
            return { title: `Happy ${months / 12} year anniversary, Lisa 💛`, sub: 'Terimakasih udah bertahan sama aku sejauh ini.', big: true };
        }
        if (months > 0) {
            return { title: 'Happy monthsary, Lisa 💛', sub: `Bulan ke-${months} kita. Terimakasih udah hadir di hidupku.`, big: true };
        }
    }

    const days = daysBetween(FIRST_MET, now);
    if (MILESTONES.includes(days)) {
        return { title: `Hari ke-${days} 🎉`, sub: `${days} hari kita udah jalanin takdir bareng. Im really glad i met you.`, big: true };
    }
    return null;
}

function countVisit() {
    try {
        const n = (parseInt(localStorage.getItem('lisa-visits'), 10) || 0) + 1;
        localStorage.setItem('lisa-visits', String(n));
        return n;
    } catch (e) {
        return 1;
    }
}

function pickGreeting() {
    const now = new Date();
    const visits = countVisit();
    const special = specialGreeting(now);
    if (special) return { ...special, note: '' };

    const g = GREETINGS[timeOfDay(now.getHours())];
    if (visits > 1) {
        return { title: 'Welcome back, Lisa 🐾', sub: g.sub, note: `kunjungan ke-${visits}`, big: false };
    }
    return { title: g.title, sub: g.sub, note: '', big: false };
}

let typingTimers = [];
let greetingFinished = false;
let greetingDone = null;
let greetingHold = null;

function typeText(el, text, speed, cb) {
    const chars = Array.from(text);   // aman buat emoji
    let i = 0;
    el.textContent = '';
    const t = setInterval(() => {
        i++;
        el.textContent = chars.slice(0, i).join('');
        if (i >= chars.length) {
            clearInterval(t);
            if (cb) cb();
        }
    }, speed);
    typingTimers.push(t);
}

function showGreeting(done) {
    const g     = document.getElementById('greeting');
    const title = document.getElementById('greeting-title');
    const sub   = document.getElementById('greeting-sub');
    const note  = document.getElementById('greeting-note');
    const data  = pickGreeting();

    greetingDone = done;
    greetingFinished = false;
    sub.textContent = '';
    note.textContent = data.note || '';
    g.classList.add('show');
    window.__bigMoment = !!data.big;

    typeText(title, data.title, 55, () => {
        typeText(sub, data.sub, 26, () => {
            greetingHold = setTimeout(finishGreeting, 1800);
        });
    });
}

function finishGreeting() {
    if (greetingFinished) return;
    greetingFinished = true;
    typingTimers.forEach(clearInterval);
    typingTimers = [];
    clearTimeout(greetingHold);
    document.getElementById('greeting').classList.remove('show');
    setTimeout(() => { if (greetingDone) greetingDone(); }, 500);
}

function skipGreeting() { finishGreeting(); }


/* ============================================
   KONFETI
   ============================================ */
function confettiBurst(cx, cy, count) {
    if (prefersReduced) return;
    const icons = ['💛', '🐾', '⭐', '🌼', '🎉'];
    for (let i = 0; i < count; i++) {
        const s = document.createElement('span');
        s.className = 'confetti';
        s.textContent = icons[Math.floor(Math.random() * icons.length)];
        const a = Math.random() * Math.PI * 2;
        const dist = 120 + Math.random() * 260;
        s.style.left = cx + 'px';
        s.style.top = cy + 'px';
        s.style.fontSize = (1 + Math.random() * 1) + 'rem';
        s.style.setProperty('--dx', Math.cos(a) * dist + 'px');
        s.style.setProperty('--dy', Math.sin(a) * dist - 80 + 'px');
        s.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
        document.body.appendChild(s);
        setTimeout(() => s.remove(), 1900);
    }
}


/* ============================================
   BUKA AMPLOP → SAPAAN → KERTAS MELAYANG MASUK
   ============================================ */
let envelopeOpened = false;

function openEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;

    playSfx(openSfx);
    document.getElementById('envelope-wrapper').classList.add('open');

    setTimeout(() => showGreeting(revealPapers), 700);
}

function flyIn(el, index) {
    el.style.transition = 'none';
    el.classList.add('loaded');
    const paper = new DraggablePaper(el);
    if (prefersReduced) return;

    const finalT = el.style.transform;
    const dx = (Math.random() - 0.5) * window.innerWidth * 1.3;
    const dy = -(window.innerHeight * 0.6 + Math.random() * 250);
    const spin = paper.rotation + (Math.random() * 90 - 45);

    el.animate([
        { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg) scale(0.5)`, opacity: 0 },
        { transform: `${finalT} scale(1.08)`, opacity: 1, offset: 0.75 },
        { transform: finalT, opacity: 1 }
    ], { duration: 1000, easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)', fill: 'backwards' });
}

function revealPapers() {
    startPetals();

    const w = window.innerWidth, h = window.innerHeight;
    const big = window.__bigMoment;
    confettiBurst(w / 2, h * 0.45, big ? 60 : 36);
    setTimeout(() => confettiBurst(w * 0.2, h * 0.6, 20), 280);
    setTimeout(() => confettiBurst(w * 0.8, h * 0.6, 20), 420);

    const allItems = document.querySelectorAll('.paper');
    allItems.forEach((el, index) => {
        setTimeout(() => flyIn(el, index), index * 110);
    });

    const total = allItems.length * 110 + 500;
    setTimeout(() => document.getElementById('vault-btn').classList.add('visible'), total);
    setTimeout(() => document.getElementById('cine-btn').classList.add('visible'), total + 300);
    setTimeout(showDayCounter, 600);
    if (!prefersReduced) setTimeout(wakePup, 2500);
}


/* ============================================
   STIKER HITUNG HARI
   ============================================ */
function showDayCounter() {
    const now = new Date();
    const days = Math.max(0, daysBetween(FIRST_MET, now));
    const together = daysBetween(TOGETHER, now);

    const numEl = document.getElementById('dc-num');
    document.getElementById('dc-sub').textContent =
        together >= 0 ? `💛 ${together} hari jadian` : '';
    document.getElementById('day-counter').classList.add('visible');

    if (prefersReduced) { numEl.textContent = days; return; }

    const start = performance.now(), dur = 1400;
    function tick(t) {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        numEl.textContent = Math.round(days * eased);
        if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}


/* ============================================
   ANJING KECIL: tidur → bangun → jalan-jalan → pulang tidur
   ============================================ */
const pupEl    = document.getElementById('pup');
const homeEl   = document.getElementById('pup-home');
const bubbleEl = document.getElementById('pup-bubble');
const PUP_W    = 110;
let pupState   = 'sleeping';
let pupTimers  = [];
let bubbleT    = null;

const PUP_LINES = [
    'Guk! 🐾', 'Halo Lisa!', 'Jangan lupa istirahat ya',
    'Aku jagain webnya', 'Udah makan belum?', 'Elus dong 🥺'
];

function later(fn, ms) { pupTimers.push(setTimeout(fn, ms)); }
function clearPupTimers() { pupTimers.forEach(clearTimeout); pupTimers = []; }
function homeX() { return window.innerWidth / 2 - PUP_W / 2; }

function pupSay(text) {
    bubbleEl.textContent = text;
    bubbleEl.classList.add('show');
    clearTimeout(bubbleT);
    bubbleT = setTimeout(() => bubbleEl.classList.remove('show'), 2200);
}

function wakePup() {
    if (pupState !== 'sleeping') return;
    pupState = 'awake';
    clearPupTimers();
    homeEl.classList.remove('sleeping');

    pupEl.style.transition = 'none';
    pupEl.style.left = homeX() + 'px';
    pupEl.classList.add('show', 'hop');
    setTimeout(() => pupEl.classList.remove('hop'), 700);
    pupSay('Guk! 🐾');

    later(walkLoop, 1000);
    later(goHome, 24000);
}

function walkTo(x, cb) {
    const cur  = pupEl.getBoundingClientRect().left;
    const dist = Math.abs(x - cur);
    if (dist < 4) { if (cb) cb(); return; }

    const dur = dist / 55;
    pupEl.classList.toggle('flip', x < cur);
    pupEl.classList.add('walking');
    pupEl.style.transition = `left ${dur}s linear`;
    pupEl.style.left = x + 'px';
    later(() => { pupEl.classList.remove('walking'); if (cb) cb(); }, dur * 1000 + 40);
}

function walkLoop() {
    if (pupState !== 'awake') return;
    const max = Math.max(20, window.innerWidth - PUP_W - 10);
    walkTo(10 + Math.random() * max, () => later(walkLoop, 1200 + Math.random() * 2500));
}

function goHome() {
    if (pupState !== 'awake') return;
    pupState = 'returning';
    clearPupTimers();
    walkTo(homeX(), () => {
        pupEl.classList.remove('show', 'flip');
        homeEl.classList.add('sleeping');
        pupState = 'sleeping';
        later(wakePup, 15000);
    });
}

function petPup() {
    if (pupState !== 'awake') return;
    pupEl.classList.remove('hop');
    void pupEl.offsetWidth;          // restart animasi
    pupEl.classList.add('hop');
    setTimeout(() => pupEl.classList.remove('hop'), 700);
    pupSay(PUP_LINES[Math.floor(Math.random() * PUP_LINES.length)]);
}


/* ============================================
   MUSIC PLAYER
   ============================================ */
function togglePlay() {
    const audio  = document.getElementById('myAudio');
    const player = document.getElementById('musicPlayer');
    const btn    = document.getElementById('playBtn');

    if (audio.paused) {
        const p = audio.play();
        if (p && p.catch) p.catch(() => {});
        player.classList.add('playing');
        btn.textContent = '⏸';
    } else {
        audio.pause();
        player.classList.remove('playing');
        btn.textContent = '▶';
    }
}


/* ============================================
   LOADING SCREEN
   ============================================ */
window.addEventListener('load', () => {
    setTimeout(() => {
        document.getElementById('loading-screen').classList.add('hide');
    }, 1800);
});


/* ============================================
   KELOPAK JATUH (mulai setelah kertas muncul)
   ============================================ */
let petalsStarted = false;

function startPetals() {
    if (petalsStarted) return;
    petalsStarted = true;

    const petals = ['🐾', '🌼', '❤️', '🍂'];

    function spawnPetal() {
        const p = document.createElement('div');
        p.classList.add('petal');
        p.textContent = petals[Math.floor(Math.random() * petals.length)];
        p.style.left = Math.random() * 100 + 'vw';
        p.style.top = '-40px';
        p.style.fontSize = (0.8 + Math.random() * 0.8) + 'rem';
        const dur = 7 + Math.random() * 8;
        p.style.animationDuration = dur + 's';
        p.style.animationDelay = Math.random() * 3 + 's';
        document.body.appendChild(p);
        setTimeout(() => p.remove(), (dur + 4) * 1000);
    }

    setInterval(spawnPetal, 1000);
    for (let i = 0; i < 5; i++) spawnPetal();
}


/* ============================================
   MEMORY VAULT
   ============================================ */
const PASSWORD = "snoopy"; // GANTI dengan kode yang cuma kalian berdua tau

function openVault() {
    document.getElementById('vault-overlay').classList.add('open');
    document.getElementById('vault-password-screen').style.display = 'flex';
    document.getElementById('vault-content').classList.remove('show');
    document.getElementById('vault-input').value = '';
    document.getElementById('vault-error').textContent = '';
    document.getElementById('vault-overlay').querySelector('.vault-lock-icon').textContent = '🔒';
    setTimeout(() => document.getElementById('vault-input').focus(), 300);
}

function closeVault() {
    document.getElementById('vault-overlay').classList.remove('open');
    document.getElementById('vault-password-screen').style.display = 'flex';
    document.getElementById('vault-content').classList.remove('show');
    document.getElementById('vault-input').value = '';
    document.getElementById('vault-error').textContent = '';
    document.getElementById('vault-overlay').querySelector('.vault-lock-icon').textContent = '🔒';
}

function checkPassword() {
    const input = document.getElementById('vault-input').value;
    const error = document.getElementById('vault-error');
    if (input === PASSWORD) {
        document.getElementById('vault-password-screen').style.display = 'none';
        document.getElementById('vault-content').classList.add('show');
        document.getElementById('vault-overlay').querySelector('.vault-lock-icon').textContent = '🔓';
    } else {
        error.textContent = 'kode salah, coba lagi. 🐾';
        document.getElementById('vault-input').value = '';
        document.getElementById('vault-input').focus();
    }
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeVault();
});


/* ============================================
   PREVIEW / READ MODE
   ============================================ */
function togglePreview() {
    const body = document.body;
    const btn = document.getElementById('preview-btn');

    if (!btn) return;

    body.classList.toggle('previewing');
    btn.textContent = body.classList.contains('previewing') ? 'read' : 'preview';
}



/* ============================================
   MODE CINEMATIC — malam hujan + pesan sinkron lagu
   Lagu: 5 menit 16 detik (316 detik)
   ============================================ */
const CINE_DURATION = 316;

// Format teks: "|" = pindah baris, [[...]] = kata berwarna emas, {days} = jumlah hari sejak kenal.
// "t" = detik kapan baris mulai muncul (dibagi rata). Edit teks sesukamu.
const CINE_LINES = [
    { t: 6,   text: 'Lisa,|ini [[versi malam]] dari web kita.' },
    { t: 20,  text: 'Kadang aku mikir,|kok bisa ya kita [[ketemu]].' },
    { t: 34,  text: 'Padahal awalnya|cuma obrolan [[random]].' },
    { t: 48,  text: 'Tapi dari obrolan kecil itu,|hariku jadi lebih [[seru]].' },
    { t: 62,  text: 'Aku bingung ngomongnya,|tapi ngobrol sama kamu itu [[nyaman]].' },
    { t: 76,  text: 'With you, i can be|[[myself]].' },
    { t: 90,  text: 'Dan aku suka caramu|[[ngerespon]] hal-hal kecil.' },
    { t: 104, text: 'Hal-hal kecil yang mungkin|kamu [[nggak sadar]] lakuin.' },
    { t: 118, text: 'Kalau lagi capek,|[[istirahat]] ya.' },
    { t: 132, text: 'Kamu nggak harus selalu|[[baik-baik aja]].' },
    { t: 146, text: 'Kalau seneng, [[cerita]].|Kalau sedih, [[talk]] to me.' },
    { t: 160, text: 'Atau kalau cuma pengen ngobrol,|[[i will always listen]] to you.' },
    { t: 174, text: 'Di luar boleh [[hujan]],|asal kita [[nggak sendirian]].' },
    { t: 188, text: 'Udah [[{days} hari]]|kita jalanin takdir bareng.' },
    { t: 202, text: 'Dan 10 Desember itu,|jadi hari yang [[i will never forget]].' },
    { t: 216, text: '[[Es krim]], photobooth, nonton bareng, bahkan cosplay|semuanya jadi [[memori favoritku]].' },
    { t: 230, text: 'Makasih udah [[hadir]]|di hidupku, Lisa.' },
    { t: 244, text: 'Im really glad|[[i met you]].' },
    { t: 258, text: 'Masih banyak [[cerita]]|yang bakalan kita bikin.' },
    { t: 272, text: '[[Pelan-pelan]] aja ya.|Aku [[nggak kemana-mana]].' },
    { t: 292, text: 'Terimakasih, [[Lisa]]. 💛|— Axell ur boyfriend' }
];

// Hasil mode rekam (opsional): isi dengan array detik, contoh [6.2, 19.8, ...]
const CINE_TIMES = null;

function lineTime(i) {
    return (CINE_TIMES && CINE_TIMES[i] != null) ? CINE_TIMES[i] : CINE_LINES[i].t;
}

const CINE_REC = location.search.includes('rekam');
const cine = {
    open: false, ended: false, raf: 0, last: 0,
    fake: false, fakeStart: 0, idx: -1, recIdx: 0, recTimes: [],
    ctx: null, w: 0, h: 0, drops: [], leaves: [], stars: []
};

function cineDur() {
    const a = document.getElementById('myAudio');
    return (a && isFinite(a.duration) && a.duration > 30) ? a.duration : CINE_DURATION;
}
function cineTime() {
    return cine.fake ? (performance.now() - cine.fakeStart) / 1000
                     : document.getElementById('myAudio').currentTime;
}

function setPlayerUi(playing) {
    document.getElementById('musicPlayer').classList.toggle('playing', playing);
    document.getElementById('playBtn').textContent = playing ? '⏸' : '▶';
}

/* ---------- Latar kota ---------- */
function buildSkyline() {
    const svg = document.getElementById('cine-skyline');
    if (svg.dataset.built) return;
    svg.dataset.built = '1';
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    function layer(color, minH, maxH, winP) {
        let x = 0, out = '';
        while (x < 1000) {
            const w = 40 + rnd() * 60, hg = minH + rnd() * (maxH - minH), y = 300 - hg;
            out += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${hg.toFixed(1)}" fill="${color}"/>`;
            if (winP > 0) {
                for (let wy = y + 10; wy < 292; wy += 16) {
                    for (let wx = x + 8; wx < x + w - 10; wx += 14) {
                        if (rnd() < winP) out += `<rect x="${wx.toFixed(1)}" y="${wy.toFixed(1)}" width="6" height="8" fill="#f6c76a" opacity="${(0.4 + rnd() * 0.5).toFixed(2)}"/>`;
                    }
                }
            }
            x += w + (rnd() < 0.3 ? 10 : 0);
        }
        return out;
    }
    svg.innerHTML = layer('#151b3b', 70, 170, 0) + layer('#0a0e24', 40, 130, 0.12);
}

/* ---------- Partikel: hujan, daun, bintang ---------- */
const LEAF_COLORS = ['#d0602a', '#e08a2e', '#b8431f', '#f0b33c', '#8a3a1c'];

function resizeCine() {
    const c = document.getElementById('cine-canvas');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    cine.w = window.innerWidth; cine.h = window.innerHeight;
    c.width = cine.w * dpr; c.height = cine.h * dpr;
    cine.ctx = c.getContext('2d');
    cine.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function initParticles() {
    const small = cine.w < 600;
    const nDrops  = prefersReduced ? 40 : (small ? 110 : 220);
    const nLeaves = prefersReduced ? 8  : (small ? 20 : 42);
    cine.drops = Array.from({ length: nDrops }, () => ({
        x: Math.random() * cine.w, y: Math.random() * cine.h,
        len: 10 + Math.random() * 14, sp: 520 + Math.random() * 380, th: Math.random()
    }));
    cine.leaves = Array.from({ length: nLeaves }, () => ({
        x: Math.random() * cine.w, y: Math.random() * cine.h,
        s: 5 + Math.random() * 7, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 3,
        vy: 30 + Math.random() * 50, sw: 0.6 + Math.random() * 1.2, ph: Math.random() * 6.28,
        col: LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)], th: Math.random()
    }));
    cine.stars = Array.from({ length: small ? 45 : 80 }, () => ({
        x: Math.random() * cine.w, y: Math.random() * cine.h * 0.55,
        r: 0.6 + Math.random() * 1.2, ph: Math.random() * 6.28
    }));
}

function drawLeaf(ctx, l) {
    ctx.save();
    ctx.translate(l.x, l.y); ctx.rotate(l.rot);
    ctx.fillStyle = l.col;
    ctx.beginPath();
    ctx.moveTo(0, -l.s);
    ctx.quadraticCurveTo(l.s * 0.9, -l.s * 0.2, 0, l.s);
    ctx.quadraticCurveTo(-l.s * 0.9, -l.s * 0.2, 0, -l.s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(0, -l.s); ctx.lineTo(0, l.s); ctx.stroke();
    ctx.restore();
}

/* ---------- Teks yang muncul kata per kata ---------- */
function showLine(i) {
    const box = document.getElementById('cine-text');
    const old = box.querySelector('.cine-line:not(.out)');
    if (old) { old.classList.add('out'); setTimeout(() => old.remove(), 1100); }
    if (i < 0) return;

    const line = document.createElement('div');
    line.className = 'cine-line';
    const txt = CINE_LINES[i].text.replace('{days}', Math.max(0, daysBetween(FIRST_MET, new Date())));
    let n = 0;
    txt.split('|').forEach(row => {
        const r = document.createElement('div');
        const toks = row.trim().split(/(\[\[.*?\]\])/).filter(Boolean);
        toks.forEach((tok, ti) => {
            const hi = tok.startsWith('[[');
            const t = hi ? tok.slice(2, -2) : tok;
            const next = toks[ti + 1];
            const words = t.split(/\s+/).filter(Boolean);
            words.forEach((word, wi) => {
                const s = document.createElement('span');
                s.className = 'cw' + (hi ? ' hi' : '');
                s.style.setProperty('--i', n++);
                s.textContent = word;
                r.appendChild(s);
                const last = wi === words.length - 1;
                // spasi hanya kalau memang ada spasi di teks asli (tanda baca nempel ke kata)
                const needSpace = !last || (hi ? (next && /^\s/.test(next)) : /\s$/.test(tok));
                if (needSpace) r.appendChild(document.createTextNode(' '));
            });
        });
        line.appendChild(r);
    });
    box.appendChild(line);
}

function cineUpdateText(ct, dur) {
    let active = -1;
    for (let i = 0; i < CINE_LINES.length; i++) {
        const s = lineTime(i);
        const e = (i < CINE_LINES.length - 1) ? Math.min(lineTime(i + 1) - 1.4, s + 11) : dur + 5;
        if (ct >= s && ct < e) { active = i; break; }
    }
    if (active !== cine.idx) { cine.idx = active; showLine(active); }
}

/* ---------- Loop animasi ---------- */
function cineFrame(ts) {
    if (!cine.open) return;
    const dt = Math.min(0.05, (ts - cine.last) / 1000 || 0.016);
    cine.last = ts;

    const dur = cineDur();
    const ct = cine.ended ? dur : cineTime();
    const p = Math.min(1, ct / dur);

    // hujan mereda di paruh akhir lagu, langit jadi cerah
    const rain = cine.ended ? 0 : Math.max(0, Math.min(1, 1 - (p - 0.55) / 0.25));
    const leaf = Math.min(1, p / 0.18 + 0.15);
    document.getElementById('cine').style.setProperty('--clear', (1 - rain).toFixed(3));
    document.getElementById('cine-bar').style.width = (p * 100) + '%';

    if (!cine.ended && !CINE_REC) cineUpdateText(ct, dur);
    if (!cine.ended && ct >= dur - 0.2) cineEnd();

    const ctx = cine.ctx;
    ctx.clearRect(0, 0, cine.w, cine.h);

    // bintang
    const sa = 1 - rain;
    if (sa > 0.02) {
        for (const s of cine.stars) {
            ctx.globalAlpha = sa * (0.45 + 0.55 * Math.sin(ts / 700 + s.ph));
            ctx.fillStyle = '#fff6d6';
            ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.28); ctx.fill();
        }
        ctx.globalAlpha = 1;
    }

    // hujan
    if (rain > 0.02) {
        ctx.strokeStyle = 'rgba(190, 205, 255, 0.38)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        for (const d of cine.drops) {
            d.y += d.sp * dt; d.x -= d.sp * dt * 0.18;
            if (d.y > cine.h) { d.y = -d.len; d.x = Math.random() * (cine.w + 120); }
            if (d.th < rain) { ctx.moveTo(d.x, d.y); ctx.lineTo(d.x - d.len * 0.18, d.y + d.len); }
        }
        ctx.stroke();
    }

    // daun
    for (const l of cine.leaves) {
        l.y += l.vy * dt;
        l.x += (Math.sin(ts / 1000 * l.sw + l.ph) * 34 - 14) * dt;
        l.rot += l.vr * dt;
        if (l.y > cine.h + 20) { l.y = -20; l.x = Math.random() * cine.w; }
        if (l.x < -20) l.x = cine.w + 10;
        if (l.th < leaf) drawLeaf(ctx, l);
    }

    cine.raf = requestAnimationFrame(cineFrame);
}

/* ---------- Mulai / selesai / tutup ---------- */
function startCine() {
    const audio = document.getElementById('myAudio');
    cine.ended = false; cine.idx = -1; cine.recIdx = 0; cine.recTimes = [];
    document.getElementById('cine-end').classList.remove('show');
    document.getElementById('cine-rec-box').classList.toggle('show', CINE_REC);
    document.getElementById('cine-rec').value = '';
    document.getElementById('cine-rec-next').textContent = CINE_REC ? 'Baris 1: ' + CINE_LINES[0].text.replace(/\[\[|\]\]/g, '').replace('|', ' / ') : '';
    showLine(-1);
    document.getElementById('cine-text').innerHTML = '';

    cine.fake = false;
    cine.fakeStart = performance.now();
    try { audio.currentTime = 0; } catch (e) {}
    const pr = audio.play();
    if (pr && pr.catch) pr.catch(() => { cine.fake = true; cine.fakeStart = performance.now(); });
    setPlayerUi(true);

    cancelAnimationFrame(cine.raf);
    cine.last = performance.now();
    cine.raf = requestAnimationFrame(cineFrame);
}

function openCine() {
    if (cine.open) return;
    cine.open = true;
    const el = document.getElementById('cine');
    el.classList.add('open');
    el.setAttribute('aria-hidden', 'false');
    buildSkyline();
    resizeCine();
    initParticles();
    startCine();
}

function cineEnd() {
    if (cine.ended) return;
    cine.ended = true;
    document.getElementById('cine-end').classList.add('show');
    setPlayerUi(false);
}

function closeCine() {
    if (!cine.open) return;
    cine.open = false;
    cancelAnimationFrame(cine.raf);
    const el = document.getElementById('cine');
    el.classList.remove('open');
    el.setAttribute('aria-hidden', 'true');
    document.getElementById('myAudio').pause();
    setPlayerUi(false);
    document.getElementById('cine-text').innerHTML = '';
    document.getElementById('cine-end').classList.remove('show');
}

// Mode rekam: tekan tombol/spasi tiap baris mau muncul → waktunya tercatat
function cineMark() {
    if (!CINE_REC || !cine.open || cine.recIdx >= CINE_LINES.length) return;
    const i = cine.recIdx++;
    cine.recTimes[i] = +cineTime().toFixed(1);
    cine.idx = i;
    showLine(i);
    document.getElementById('cine-rec').value = JSON.stringify(cine.recTimes);
    const nx = CINE_LINES[i + 1];
    document.getElementById('cine-rec-next').textContent =
        nx ? `Baris ${i + 2}: ` + nx.text.replace(/\[\[|\]\]/g, '').replace('|', ' / ') : 'Selesai. Salin angka di bawah ke CINE_TIMES.';
}

document.getElementById('myAudio').addEventListener('ended', () => {
    if (cine.open) cineEnd(); else setPlayerUi(false);
});
window.addEventListener('resize', () => { if (cine.open) { resizeCine(); initParticles(); } });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeCine();
    if (e.key === ' ' && CINE_REC && cine.open) { e.preventDefault(); cineMark(); }
});
