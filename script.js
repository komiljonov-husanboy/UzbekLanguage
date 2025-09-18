document.addEventListener('DOMContentLoaded', () => {

    // Global App obyekti
    const App = {
        // NAVIGATSIYA PANELI
        handleNavbar() {
            const burger = document.querySelector('.burger');
            const navLinks = document.querySelector('.nav-links');
            const navLinksLi = document.querySelectorAll('.nav-links li');
            const navbar = document.getElementById('navbar');

            burger.addEventListener('click', () => {
                navLinks.classList.toggle('nav-active');
                burger.classList.toggle('toggle');
            });

            navLinksLi.forEach(link => {
                link.addEventListener('click', () => {
                    if (navLinks.classList.contains('nav-active')) {
                        navLinks.classList.remove('nav-active');
                        burger.classList.remove('toggle');
                    }
                });
            });

            window.addEventListener('scroll', () => {
                navbar.classList.toggle('scrolled', window.scrollY > 50);
            });
        },

        // MUQOBIL SO'Z TOPUVCHI
        handleWordFinder() {
            const input = document.getElementById('inputWord');
            const checkBtn = document.getElementById('checkWordBtn');
            const resultBox = document.getElementById('wordResult');
            const historyList = document.getElementById('historyList');
            const clearHistoryBtn = document.getElementById('clearHistoryBtn');
            let dictionary = {};
            let history = JSON.parse(localStorage.getItem('wordHistory')) || [];

            const loadDictionary = async () => {
                try {
                    const res = await fetch('dictionary.json');
                    if (!res.ok) throw new Error("Lug'at yuklanmadi");
                    dictionary = await res.json();
                } catch (error) {
                    resultBox.innerHTML = `<p class="error" style="color: red;">${error.message}</p>`;
                }
            };

            const renderHistory = () => {
                if (history.length === 0) {
                    historyList.innerHTML = `<li class="no-history">Tarix hozircha bo'sh.</li>`;
                    return;
                }
                historyList.innerHTML = history.map(word => `<li data-word="${word}">${word}</li>`).join('');
            };

            const addToHistory = (word) => {
                if (history.includes(word)) return;
                history.unshift(word);
                if (history.length > 7) history.pop();
                localStorage.setItem('wordHistory', JSON.stringify(history));
                renderHistory();
            };

            const findWord = (word) => {
                word = word.trim().toLowerCase();
                if (!word) return;

                const entry = dictionary[word];
                if (entry) {
                    resultBox.innerHTML = `
                        <h3>${word} &mdash; <strong>${entry.uzbek}</strong></h3>
                        <p class="info">${entry.info}</p>
                    `;
                    addToHistory(word);
                } else {
                    resultBox.innerHTML = `<p class="error" style="color: red;">"${word}" so'zi uchun muqobil topilmadi.</p>`;
                }
                input.value = '';
            };

            checkBtn.addEventListener('click', () => findWord(input.value));
            input.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') findWord(e.target.value);
            });
            clearHistoryBtn.addEventListener('click', () => {
                history = [];
                localStorage.removeItem('wordHistory');
                renderHistory();
            });
            historyList.addEventListener('click', (e) => {
                if (e.target.tagName === 'LI' && e.target.dataset.word) {
                    findWord(e.target.dataset.word);
                }
            });

            loadDictionary();
            renderHistory();
        },
        
        // KRIL-LOTIN KONVERTERI
        handleTranslit() {
            const kirillInput = document.getElementById('kirillInput');
            const lotinInput = document.getElementById('lotinInput');
            const toLatinBtn = document.getElementById('toLatinBtn');
            const toCyrillicBtn = document.getElementById('toCyrillicBtn');

            const cyrToLatMap = { 'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'yo', 'ж': 'j', 'з': 'z', 'и': 'i', 'й': 'y', 'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f', 'х': 'x', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'ъ': '’', 'э': 'e', 'ю': 'yu', 'я': 'ya', 'ў': 'o‘', 'қ': 'q', 'ғ': 'g‘', 'ҳ': 'h', 'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Е': 'E', 'Ё': 'Yo', 'Ж': 'J', 'З': 'Z', 'И': 'I', 'Й': 'Y', 'К': 'K', 'Л': 'L', 'М': 'M', 'Н': 'N', 'О': 'O', 'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'У': 'U', 'Ф': 'F', 'Х': 'X', 'Ц': 'Ts', 'Ч': 'Ch', 'Ш': 'Sh', 'Ъ': '’', 'Э': 'E', 'Ю': 'Yu', 'Я': 'Ya', 'Ў': 'O‘', 'Қ': 'Q', 'Ғ': 'G‘', 'Ҳ': 'H', 'ь': '', 'Ь': '', 'ы': 'i', 'Ы': 'I' };
            const latToCyrMap = { "g'": "ғ", "o'": "ў", ch: "ч", sh: "ш", yo: "ё", yu: "ю", ya: "я", ts: "ц", 'ʼ': 'ъ', '‘': 'ъ', '’': 'ъ', a: "а", b: "б", d: "д", e: "е", f: "ф", g: "г", h: "ҳ", i: "и", j: "ж", k: "к", l: "л", m: "м", n: "н", o: "о", p: "п", q: "қ", r: "р", s: "с", t: "т", u: "у", v: "в", x: "х", y: "й", z: "з", "G'": "Ғ", "O'": "Ў", Ch: "Ч", Sh: "Ш", Yo: "Ё", Yu: "Ю", Ya: "Я", Ts: "Ц", A: "А", B: "Б", D: "Д", E: "Е", F: "Ф", G: "Г", H: "Ҳ", I: "И", J: "Ж", K: "К", L: "Л", M: "М", N: "Н", O: "О", P: "П", Q: "Қ", R: "Р", S: "С", T: "Т", U: "У", V: "В", X: "Х", Y: "Й", Z: "З" };

            const latToCyrRegex = new RegExp(Object.keys(latToCyrMap).join('|'), 'g');
            
            toLatinBtn.addEventListener('click', () => {
                lotinInput.value = kirillInput.value.split('').map(char => cyrToLatMap[char] || char).join('');
            });
            
            toCyrillicBtn.addEventListener('click', () => {
                kirillInput.value = lotinInput.value.replace(latToCyrRegex, match => latToCyrMap[match]);
            });

            document.querySelectorAll('.copy-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    const targetId = btn.dataset.target;
                    const targetTextarea = document.getElementById(targetId);
                    navigator.clipboard.writeText(targetTextarea.value).then(() => {
                        const originalText = btn.innerHTML;
                        btn.innerHTML = `<i class="fa-solid fa-check"></i> Nusxalandi!`;
                        setTimeout(() => { btn.innerHTML = originalText; }, 2000);
                    });
                });
            });
        },

        // =========================================================================
        // VIDEO GALEREYA (YANGILANGAN VA TO'LIQ FUNKSIONAL METOD)
        // =========================================================================
        handleVideoPlayer() {
            const videoCards = document.querySelectorAll('.video-card');
            const popup = document.getElementById('video-popup');
            const closeBtn = document.querySelector('.close-btn');
            const youtubePlayer = document.getElementById('youtube-player');
            const spinner = document.querySelector('.spinner');
            const nextBtn = document.querySelector('.next-btn');
            const prevBtn = document.querySelector('.prev-btn');
        
            let currentVideoIndex = 0;
        
            // Har bir video kartasiga bosish hodisasini qo'shish
            videoCards.forEach((card, index) => {
                card.addEventListener('click', () => {
                    currentVideoIndex = index;
                    openPopupAndPlayVideo(currentVideoIndex);
                });
            });
            
            // Berilgan indeksdagi videoni ochish va ijro etish funksiyasi
            function openPopupAndPlayVideo(index) {
                // Spinnerni ko'rsatib, pleyerni yashirish
                spinner.style.display = 'block';
                youtubePlayer.style.visibility = 'hidden';
        
                const youtubeId = videoCards[index].getAttribute('data-youtube-id');
                if (youtubeId) {
                    const embedUrl = `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0`;
                    youtubePlayer.setAttribute('src', embedUrl);
                    popup.classList.add('active');
                }
            }
        
            // Pleyer to'liq yuklanib bo'lganda ishga tushadigan hodisa
            youtubePlayer.addEventListener('load', () => {
                // Spinnerni yashirib, pleyerni ko'rsatish
                spinner.style.display = 'none';
                youtubePlayer.style.visibility = 'visible';
            });
        
            // Modal oynani yopish funksiyasi
            function closePopup() {
                popup.classList.remove('active');
                // Muhim! Videoni fonda ishlab ketmasligi uchun manbasini tozalash
                youtubePlayer.setAttribute('src', '');
            }
        
            // Keyingi videoga o'tish
            nextBtn.addEventListener('click', () => {
                currentVideoIndex++;
                if (currentVideoIndex >= videoCards.length) {
                    currentVideoIndex = 0; // Ro'yxat oxiriga yetsa, boshiga qaytadi
                }
                openPopupAndPlayVideo(currentVideoIndex);
            });
        
            // Oldingi videoga o'tish
            prevBtn.addEventListener('click', () => {
                currentVideoIndex--;
                if (currentVideoIndex < 0) {
                    currentVideoIndex = videoCards.length - 1; // Boshidan o'tsa, oxiriga o'tadi
                }
                openPopupAndPlayVideo(currentVideoIndex);
            });
        
            // Yopish tugmasini bosganda
            closeBtn.addEventListener('click', closePopup);
        
            // Oynadan tashqariga bosganda yopish
            popup.addEventListener('click', e => (e.target === popup) && closePopup());

            // Klayviaturadagi strelkalar bilan boshqarish
            document.addEventListener('keydown', (e) => {
                if(popup.classList.contains('active')) {
                    if (e.key === 'ArrowRight') {
                        nextBtn.click();
                    } else if (e.key === 'ArrowLeft') {
                        prevBtn.click();
                    } else if (e.key === 'Escape') {
                        closePopup();
                    }
                }
            });
        },

        // SCROLL ANIMATSIYALARI
        handleScrollReveal() {
            const revealElements = document.querySelectorAll('.reveal');
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const delay = entry.target.dataset.revealDelay || '0s';
                        entry.target.style.transitionDelay = delay;
                        entry.target.classList.add('visible');
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });

            revealElements.forEach(el => observer.observe(el));
        },
        
        // FOOTER YILI
        handleFooter() {
            document.getElementById('year').textContent = new Date().getFullYear();
        },

        // BARCHA FUNKSIYALARNI ISHGA TUSHIRISH
        init() {
            this.handleNavbar();
            this.handleWordFinder();
            this.handleTranslit();
            this.handleVideoPlayer(); // Yangilangan metodni chaqirish
            this.handleScrollReveal();
            this.handleFooter();
        }
    };

    // Appni ishga tushirish
    App.init();
});