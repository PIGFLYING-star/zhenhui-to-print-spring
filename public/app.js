(() => {
    'use strict';

    const THEMES = [
        { key: 'chunshui', name: '春水', en: 'SPRING WATER', bg: 'assets/bg-chunshui.webp', thumb: 'assets/bg-chunshui-thumb.webp' },
        { key: 'taoyao', name: '桃夭', en: 'PEACH BLOSSOM', bg: 'assets/bg-taoyao.webp', thumb: 'assets/bg-taoyao-thumb.webp' },
        { key: 'chushan', name: '初山', en: 'FIRST HILL', bg: 'assets/bg-chushan.webp', thumb: 'assets/bg-chushan-thumb.webp' },
        { key: 'yanyu', name: '烟雨', en: 'MIST & RAIN', bg: 'assets/bg-yanyu.webp', thumb: 'assets/bg-yanyu-thumb.webp' }
    ];

    const QUOTES = [
        { id: 1, text: '这时候，春天来了。这是一个爽朗可爱的春天，旣没有风雪，也不是变幻莫测。\n\n—— 列夫·托尔斯泰《安娜卡列尼娜》' },
        { id: 2, text: 'Depart dans l\'affection et le bruit neufs!\n「 出发，到新的爱与新的喧嚣中去！」\n\n—— 阿蒂尔·兰波《出发》' },
        { id: 3, text: '春天从我身体里穿过，杜撰一个新的我，我们席地而坐，背后冒出新芽。\n\n—— 一只古《春日之四》' },
        { id: 4, text: 'I have a figurehead quality... I shall be free. I shall be aloof.\n「 是的，我值得一个美好的春天，我不亏欠任何人。」\n\n—— 弗吉尼亚·伍尔夫' },
        { id: 5, text: '春雨绵绵，有什么难言之隐。春朝把芸苔煮了，晾在竹竿上，为夏天的粥。\n\n—— 木心《散文一集·春夏秋冬》' },
        { id: 6, text: '我会从山中为你带来幸福的花冠、蓝色的吊钟、黑色的榛子，以及许多篮朴素的吻。我想对你做，春天在樱桃树上做的事。\n\n—— 聂鲁达《二十首情诗和一支绝望的歌》' },
        { id: 7, text: '他们说在春天，一个年轻人的幻想会变成爱的念头。\n\n—— 理查德·布劳提根《在西瓜糖里》' },
        { id: 8, text: '春天没有方向，春天只顾开花。\n\n—— 树才' },
        { id: 9, text: '整个春天，直至夏天，都是生命力独享风流的季节。长风沛雨，艳阳明月，那时田野被喜悦铺满。\n你要记得，春天的美丽也正在于此，在于纯真和勇敢，在于未通世故。\n\n—— 史铁生《比如摇滚比如写作》' },
        { id: 10, text: '清新的风儿吹走了心灰意懒的疑虑、虚妄的幻想和忧郁的迷惑；温暖的春日阳光带来了各种抱负、温柔的希望和幸福的思想。\n\n—— 路易莎·梅·奥尔科特《小妇人》' }
    ];

    const $ = (id) => document.getElementById(id);
    const els = {
        soundToggle: $('soundToggle'),
        themeGrid: $('themeGrid'),
        themeName: $('themeName'),
        quoteNo: $('quoteNo'),
        quoteText: $('quoteText'),
        quoteBtn: $('quoteBtn'),
        nameInput: $('nameInput'),
        previewBg: $('previewBg'),
        previewQuote: $('previewQuote'),
        previewName: $('previewName'),
        previewDate: $('previewDate'),
        proofFrame: $('proofFrame'),
        pressStatus: $('pressStatus'),
        statusText: $('statusText'),
        printBtn: $('printBtn'),
        resultModal: $('resultModal'),
        resultImage: $('resultImage'),
        resultClose: $('resultClose'),
        downloadBtn: $('downloadBtn'),
        shareBtn: $('shareBtn'),
        againBtn: $('againBtn'),
        toast: $('toast')
    };

    const state = {
        themeKey: 'chunshui',
        quoteId: 5,
        name: '司司',
        busy: false,
        sound: true,
        resultBlob: null,
        resultUrl: null
    };

    const imageCache = new Map();
    let toastTimer = 0;

    // ---------- tiny, local-only sound kit ----------
    let audioCtx = null;
    function soundAllowed() {
        return state.sound;
    }
    function initAudio() {
        if (!state.sound) return null;
        if (audioCtx) {
            if (audioCtx.state === 'suspended') audioCtx.resume().catch(() => {});
            return audioCtx;
        }
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        try {
            audioCtx = new AC();
            return audioCtx;
        } catch (error) {
            return null;
        }
    }
    function tone(frequency, duration, type, gainValue, delay) {
        if (!soundAllowed()) return;
        const ctx = initAudio();
        if (!ctx) return;
        const start = ctx.currentTime + (delay || 0);
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type || 'sine';
        osc.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0.0001, start);
        gain.gain.exponentialRampToValueAtTime(gainValue || 0.025, start + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.02);
    }
    function playClick() {
        tone(760, 0.045, 'triangle', 0.018);
    }
    function playTheme() {
        tone(420, 0.06, 'sine', 0.016);
        tone(620, 0.08, 'sine', 0.012, 0.04);
    }
    function playPrint() {
        tone(170, 0.09, 'square', 0.012);
        tone(250, 0.09, 'square', 0.01, 0.12);
        tone(330, 0.11, 'square', 0.009, 0.25);
    }
    function playDone() {
        tone(520, 0.08, 'sine', 0.02);
        tone(660, 0.12, 'sine', 0.02, 0.07);
        tone(880, 0.18, 'sine', 0.016, 0.15);
    }

    // ---------- data helpers ----------
    function currentTheme() {
        return THEMES.find((theme) => theme.key === state.themeKey) || THEMES[0];
    }
    function currentQuote() {
        return QUOTES.find((quote) => quote.id === state.quoteId) || QUOTES[0];
    }
    function quoteImage(id) {
        return `assets/quote-${id}.webp`;
    }
    function pad2(value) {
        return String(value).padStart(2, '0');
    }
    function formatDate(date) {
        return `${date.getFullYear()}.${pad2(date.getMonth() + 1)}.${pad2(date.getDate())}`;
    }
    function formatStamp(date) {
        return `${formatDate(date)}  ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
    }
    function safeName() {
        return state.name.trim() || '未署名';
    }
    function updateDate() {
        els.previewDate.textContent = formatDate(new Date());
    }

    function setStatus(text, tone) {
        els.statusText.textContent = text;
        els.pressStatus.innerHTML = `<i></i> ${tone || 'READY'}`;
    }

    function showToast(message) {
        window.clearTimeout(toastTimer);
        els.toast.textContent = message;
        els.toast.classList.add('show');
        toastTimer = window.setTimeout(() => els.toast.classList.remove('show'), 2600);
    }

    function loadImage(src) {
        if (imageCache.has(src)) return imageCache.get(src);
        const promise = new Promise((resolve, reject) => {
            const img = new Image();
            img.decoding = 'async';
            img.onload = () => resolve(img);
            img.onerror = () => reject(new Error('图片加载失败'));
            img.src = src;
        });
        imageCache.set(src, promise);
        return promise;
    }

    // ---------- theme / quote / name ----------
    function buildThemeCards() {
        els.themeGrid.innerHTML = '';
        THEMES.forEach((theme) => {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'theme-card';
            button.dataset.theme = theme.key;
            button.setAttribute('aria-pressed', String(theme.key === state.themeKey));
            button.setAttribute('aria-label', `选择${theme.name}纸张`);
            button.innerHTML = `
                <span class="theme-thumb" style="background-image:url('${theme.thumb}')" aria-hidden="true"></span>
                <span class="theme-name">${theme.name}</span>
                <span class="theme-en">${theme.en}</span>
            `;
            button.addEventListener('click', () => {
                playTheme();
                setTheme(theme.key);
            });
            els.themeGrid.appendChild(button);
        });
    }

    function setTheme(key) {
        const theme = THEMES.find((item) => item.key === key) || THEMES[0];
        state.themeKey = theme.key;
        els.themeName.textContent = theme.name;
        els.previewBg.src = theme.bg;
        els.previewBg.alt = `${theme.name}纸张背景`;
        document.body.dataset.theme = theme.key;
        els.themeGrid.querySelectorAll('.theme-card').forEach((button) => {
            const active = button.dataset.theme === theme.key;
            button.classList.toggle('is-active', active);
            button.setAttribute('aria-pressed', String(active));
        });
        loadImage(theme.bg).catch(() => showToast('纸张背景加载失败，请刷新重试'));
    }

    function setQuote(id) {
        const quote = QUOTES.find((item) => item.id === Number(id)) || QUOTES[0];
        state.quoteId = quote.id;
        els.quoteNo.textContent = pad2(QUOTES.indexOf(quote) + 1);
        els.quoteText.textContent = quote.text;
        els.previewQuote.src = quoteImage(quote.id);
        els.previewQuote.alt = `春日诗句：${quote.text.split('\n')[0]}`;
        loadImage(quoteImage(quote.id)).catch(() => showToast('诗句图片加载失败，请刷新重试'));
    }

    function pickRandomQuote() {
        if (QUOTES.length < 2) return;
        let next = state.quoteId;
        while (next === state.quoteId) {
            next = QUOTES[Math.floor(Math.random() * QUOTES.length)].id;
        }
        setQuote(next);
    }

    function syncName() {
        state.name = els.nameInput.value.trim().slice(0, 8);
        els.previewName.textContent = `春日 · ${safeName()} · 这一刻`;
        try { localStorage.setItem('spring_print_name', state.name); } catch (error) {}
    }

    // ---------- canvas export ----------
    async function renderWallpaper() {
        const theme = currentTheme();
        const quote = currentQuote();
        const [background, quoteImageElement] = await Promise.all([
            loadImage(theme.bg),
            loadImage(quoteImage(quote.id))
        ]);

        const width = 1080;
        const height = 2365;
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        // Cover the 9:19.7 canvas with the selected paper.
        const bgScale = Math.max(width / background.naturalWidth, height / background.naturalHeight);
        const bgW = background.naturalWidth * bgScale;
        const bgH = background.naturalHeight * bgScale;
        ctx.drawImage(background, (width - bgW) / 2, (height - bgH) / 2, bgW, bgH);

        // The transparent quote artwork is made for exactly this aspect ratio.
        ctx.drawImage(quoteImageElement, 0, 0, width, height);

        // Paper footer: keeps the name readable without covering the poem.
        const footer = ctx.createLinearGradient(0, height - 530, 0, height);
        footer.addColorStop(0, 'rgba(246,239,227,0)');
        footer.addColorStop(0.36, 'rgba(246,239,227,0.55)');
        footer.addColorStop(0.7, 'rgba(246,239,227,0.9)');
        footer.addColorStop(1, 'rgba(246,239,227,0.96)');
        ctx.fillStyle = footer;
        ctx.fillRect(0, height - 530, width, 530);

        ctx.strokeStyle = 'rgba(166,77,59,0.34)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(width * 0.35, height - 445);
        ctx.lineTo(width * 0.65, height - 445);
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = '#2e332b';
        ctx.font = '500 47px "Songti SC", "Noto Serif SC", "STSong", Georgia, serif';
        ctx.fillText(`春日 · ${safeName()} · 这一刻`, width / 2, height - 345);

        ctx.fillStyle = 'rgba(46,51,43,0.58)';
        ctx.font = '400 25px "SFMono-Regular", "Cascadia Mono", "Courier New", monospace';
        ctx.fillText(formatStamp(new Date()), width / 2, height - 286);

        ctx.fillStyle = 'rgba(46,51,43,0.34)';
        ctx.font = '400 17px "SFMono-Regular", "Cascadia Mono", "Courier New", monospace';
        ctx.fillText('SPRING PRINT STUDIO / ZHENHUI CLASS · 2026', width / 2, height - 82);

        ctx.strokeStyle = 'rgba(46,51,43,0.14)';
        ctx.lineWidth = 1;
        ctx.strokeRect(24, 24, width - 48, height - 48);

        // A tiny red edition mark, printed in the lower right corner.
        ctx.save();
        ctx.translate(width - 92, height - 160);
        ctx.rotate(-0.08);
        ctx.strokeStyle = 'rgba(166,77,59,0.62)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, 33, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(166,77,59,0.68)';
        ctx.font = '500 9px "SFMono-Regular", "Cascadia Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('SPRING', 0, 0);
        ctx.fillText('PRESS', 0, 12);
        ctx.restore();

        return new Promise((resolve, reject) => {
            canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('图片生成失败'))), 'image/png');
        });
    }

    function filename() {
        const time = new Date();
        const stamp = `${time.getFullYear()}${pad2(time.getMonth() + 1)}${pad2(time.getDate())}-${pad2(time.getHours())}${pad2(time.getMinutes())}`;
        const clean = safeName().replace(/[\\/:*?"<>|]/g, '');
        return `春日壁纸_${clean}_${stamp}.png`;
    }

    function revokeResult() {
        if (state.resultUrl) {
            URL.revokeObjectURL(state.resultUrl);
            state.resultUrl = null;
        }
        state.resultBlob = null;
    }

    function openResult(blob) {
        revokeResult();
        state.resultBlob = blob;
        state.resultUrl = URL.createObjectURL(blob);
        els.resultImage.src = state.resultUrl;
        els.resultModal.hidden = false;
        els.resultModal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
        requestAnimationFrame(() => els.resultClose.focus({ preventScroll: true }));
    }

    function closeResult() {
        if (els.resultModal.hidden) return;
        els.resultModal.hidden = true;
        els.resultModal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        revokeResult();
    }

    function downloadResult() {
        if (!state.resultBlob) return;
        const url = state.resultUrl || URL.createObjectURL(state.resultBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename();
        document.body.appendChild(link);
        link.click();
        link.remove();
        if (!state.resultUrl) setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast('图片已保存');
        playDone();
    }

    async function shareResult() {
        if (!state.resultBlob) return;
        const file = new File([state.resultBlob], filename(), { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            try {
                await navigator.share({ files: [file], title: '春日壁纸', text: '把春天，印成一张壁纸。' });
                return;
            } catch (error) {
                if (error && error.name === 'AbortError') return;
            }
        }
        showToast('当前浏览器不支持分享，已为你下载');
        downloadResult();
    }

    async function handlePrint() {
        if (state.busy) return;
        state.busy = true;
        els.printBtn.disabled = true;
        els.proofFrame.classList.add('is-printing');
        setStatus('正在排版 · 等待纸张…', 'WORKING');
        playPrint();

        try {
            await Promise.all([
                loadImage(currentTheme().bg),
                loadImage(quoteImage(currentQuote().id))
            ]);
            if (document.fonts && document.fonts.ready) {
                await Promise.race([document.fonts.ready, new Promise((resolve) => setTimeout(resolve, 700))]);
            }

            const blob = await renderWallpaper();
            await new Promise((resolve) => setTimeout(resolve, 650));
            openResult(blob);
            setStatus('已输出 · 可以保存了', 'READY');
            playDone();
        } catch (error) {
            console.error(error);
            setStatus('输出失败 · 请再试一次', 'ERROR');
            showToast(error.message || '生成失败，请稍后再试');
        } finally {
            state.busy = false;
            els.printBtn.disabled = false;
            els.proofFrame.classList.remove('is-printing');
        }
    }

    // ---------- events ----------
    els.quoteBtn.addEventListener('click', () => {
        playClick();
        pickRandomQuote();
    });

    els.nameInput.addEventListener('input', syncName);

    els.printBtn.addEventListener('click', handlePrint);

    els.downloadBtn.addEventListener('click', downloadResult);
    els.shareBtn.addEventListener('click', shareResult);
    els.againBtn.addEventListener('click', () => {
        closeResult();
        els.printBtn.focus({ preventScroll: true });
    });
    els.resultClose.addEventListener('click', closeResult);
    els.resultModal.querySelector('[data-result-close]').addEventListener('click', closeResult);

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && !els.resultModal.hidden) {
            closeResult();
            event.preventDefault();
        }
    });

    els.soundToggle.addEventListener('click', () => {
        state.sound = !state.sound;
        els.soundToggle.classList.toggle('muted', !state.sound);
        els.soundToggle.setAttribute('aria-pressed', String(state.sound));
        els.soundToggle.setAttribute('aria-label', state.sound ? '关闭音效' : '开启音效');
        if (state.sound) {
            initAudio();
            playClick();
        }
    });

    // ---------- boot ----------
    function boot() {
        try {
            const savedName = localStorage.getItem('spring_print_name');
            if (savedName) state.name = savedName.slice(0, 8);
        } catch (error) {}
        els.nameInput.value = state.name;

        buildThemeCards();
        setTheme(state.themeKey);
        setQuote(state.quoteId);
        syncName();
        updateDate();

        if (!state.sound) {
            els.soundToggle.classList.add('muted');
            els.soundToggle.setAttribute('aria-pressed', 'false');
            els.soundToggle.setAttribute('aria-label', '开启音效');
        }

        window.setInterval(updateDate, 30000);
    }

    boot();
})();
