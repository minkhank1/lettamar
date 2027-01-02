        /* -------------------------------------------------------------
         * EMBEDDED VIDEO PLAYER CONTROLLER LOGIC
         * ------------------------------------------------------------- */
        let activeVideoUrl = "";

        function openVideoPlayerModal(index) {
            const item = filteredVideoStore[index];
            activeVideoUrl = item ? (item.url || item) : "";
            const title = `${currentCategoryName} - Video #${index + 1}`;
            
            document.getElementById("playerModal").classList.remove("hidden");
            document.body.style.overflow = "hidden";

            let playbackUrl = parseToDirectStreamUrl(activeVideoUrl);
            window.loadVideo(playbackUrl, title);
        }

        function closeVideoPlayer() {
            const modal = document.getElementById("playerModal");
            if (modal.classList.contains("hidden")) return;

            // Fullscreen ဖြစ်နေရင် အရင်ထွက်ပြီး mini player အနေအထား ပြန်ချခြင်း
            if (document.fullscreenElement) {
                document.exitFullscreen().catch(() => {});
            }
            if (window.exitTheaterFs) window.exitTheaterFs();

            // Player ကို လုံးဝ kill (teardown) လုပ်ခြင်း
            if (window.teardownPlayer) window.teardownPlayer();
            modal.classList.add("hidden");
            document.body.style.overflow = "";
        }

        // Initialize Player Script
        (() => {
            if (window.lucide) lucide.createIcons();

            const container = document.getElementById('video-container');
            const video = document.getElementById('video-element');
            const iframe = document.getElementById('iframe-element');
            const centerControls = document.getElementById('center-controls');
            const bottomControls = document.getElementById('bottom-controls');
            const titleBar = document.getElementById('title-bar');
            const closeBtn = container ? container.querySelector('button[onclick="closeVideoPlayer()"]') : null;
            const spinner = document.getElementById('spinner');
            const flash = document.getElementById('flash');
            const errOv = document.getElementById('error-overlay');
            const speedMenu = document.getElementById('speed-menu');
            const speedBtn = document.getElementById('speed-btn');
            const fallbackBtn = document.getElementById('fallback-iframe-btn');
            const progressBar = document.getElementById('progress-bar');
            const $ = id => document.getElementById(id);

            let hls = null, hideTimeout = null, speed = 1, seeking = false, isIframe = false;
            let isTheaterMode = false;
            let lastVolume = 1;
            let isAdjustingControl = false;
            let controlsShownAt = 0;

            if (closeBtn) {
                closeBtn.classList.add('transition-opacity', 'duration-300');
            }

            // Seek Bar နှင့် Time Display အားလုံးကို 0:00 သို့ Reset ချပေးခြင်း
            function resetSeekUI() {
                seeking = false;
                if (progressBar) {
                    progressBar.value = 0;
                    progressBar.style.setProperty('--fill', '0%');
                }
                const ct = $('current-time');
                const ct2 = $('current-time-2');
                const dur = $('duration');
                const dur2 = $('duration-2');
                if (ct) ct.textContent = '0:00';
                if (ct2) ct2.textContent = '0:00';
                if (dur) dur.textContent = '0:00';
                if (dur2) dur2.textContent = '0:00';
            }

            window.loadVideo = function(url, title) {
                teardown(); 
                resetSeekUI();
                errOv.classList.add('hidden'); 
                errOv.classList.remove('flex');
                
                if (title) $('video-title').textContent = title;
                spinner.classList.remove('hidden');
                showControls();

                if (/\.m3u8($|\?)/i.test(url) && window.Hls && Hls.isSupported()) {
                    hls = new Hls();
                    hls.loadSource(url);
                    hls.attachMedia(video);
                    hls.on(Hls.Events.MANIFEST_PARSED, () => { 
                        spinner.classList.add('hidden'); 
                        video.play().catch(()=>{}); 
                    });
                    hls.on(Hls.Events.ERROR, (e, d) => { 
                        if (d.fatal) { 
                            spinner.classList.add('hidden'); 
                            showError('Stream error encountered.'); 
                        } 
                    });
                } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                    video.src = url;
                    video.play().catch(()=>{});
                } else {
                    video.src = url;
                    video.play().catch(()=>{});
                }
            };

            function switchToIframeFallback() {
                teardown();
                errOv.classList.add('hidden');
                errOv.classList.remove('flex');
                
                isIframe = true;
                video.classList.add('hidden');
                centerControls.classList.add('hidden');
                bottomControls.classList.add('hidden');
                if (closeBtn) closeBtn.classList.remove('opacity-0', 'pointer-events-none');
                
                iframe.classList.remove('hidden');
                iframe.src = activeVideoUrl;
                spinner.classList.add('hidden');
            }

            fallbackBtn.onclick = switchToIframeFallback;

            function teardown() { 
                clearTimeout(hideTimeout);
                if (hls) { hls.destroy(); hls = null; } 
                video.pause(); 
                video.removeAttribute('src'); 
                video.load(); 
                resetSeekUI();
                
                isIframe = false;
                speed = 1;
                if (speedBtn) speedBtn.textContent = '1×';
                speedMenu.classList.add('hidden');
                iframe.classList.add('hidden');
                iframe.src = 'about:blank';
                video.classList.remove('hidden');
                centerControls.classList.remove('hidden');
                bottomControls.classList.remove('hidden');
                if (closeBtn) closeBtn.classList.remove('opacity-0', 'pointer-events-none');
            }
            window.teardownPlayer = teardown;

            function showError(msg) { 
                $('error-msg').textContent = msg; 
                errOv.classList.remove('hidden'); 
                errOv.classList.add('flex'); 
            }

            /* Optimized Icon Swapper */
            const swapIcon = (el, name) => { 
                if (!el) return;
                if (el.getAttribute('data-lucide') === name) return;
                el.setAttribute('data-lucide', name); 
                if (window.lucide) lucide.createIcons(); 
            };

            /* Play / Pause */
            function togglePlay() { 
                if (isIframe) return;
                video.paused ? video.play().catch(()=>{}) : video.pause(); 
            }
            
            function syncPlayUI() {
                const paused = video.paused;
                swapIcon($('center-play-icon'), paused ? 'play' : 'pause');
                swapIcon($('bottom-play-icon'), paused ? 'play' : 'pause');
                const centerIcon = $('center-play-icon');
                if (centerIcon) centerIcon.classList.toggle('translate-x-0.5', paused);
            }

            video.addEventListener('play', () => { syncPlayUI(); showControls(); });
            video.addEventListener('pause', () => { syncPlayUI(); showControls(); });
            $('center-play-btn').onclick = (e) => { e.stopPropagation(); togglePlay(); showControls(); };
            $('bottom-play-btn').onclick = (e) => { e.stopPropagation(); togglePlay(); showControls(); };

            /* Auto-hide controls (2s အတိအကျ) - Watermark မပါဘဲ close button ပါဝင်သည် */
            function isControlsHidden() {
                return bottomControls.classList.contains('opacity-0');
            }

            function hideControls(force = false) {
                if (!force && (video.paused || isIframe || seeking || isAdjustingControl || !speedMenu.classList.contains('hidden'))) return;
                // Controls ပြသပြီး 300ms အတွင်း မတော်တဆ ပျောက်သွားခြင်းကို ကာကွယ်ခြင်း
                if (!force && (Date.now() - controlsShownAt < 300)) {
                    scheduleHide();
                    return;
                }
                clearTimeout(hideTimeout);
                centerControls.classList.add('opacity-0');
                bottomControls.classList.add('opacity-0');
                titleBar.classList.add('opacity-0');
                if (closeBtn) closeBtn.classList.add('opacity-0', 'pointer-events-none');
                container.classList.add('hide-cursor');
            }

            function showControls() {
                if (isIframe) return;
                controlsShownAt = Date.now();
                centerControls.classList.remove('opacity-0');
                bottomControls.classList.remove('opacity-0');
                titleBar.classList.remove('opacity-0');
                if (closeBtn) closeBtn.classList.remove('opacity-0', 'pointer-events-none');
                container.classList.remove('hide-cursor');
                scheduleHide();
            }

            function scheduleHide() {
                clearTimeout(hideTimeout);
                if (!video.paused && !isIframe && !seeking && !isAdjustingControl) {
                    hideTimeout = setTimeout(() => hideControls(false), 2000);
                }
            }

            // Mouse move (Desktop အတွက်သာ)
            container.addEventListener('pointermove', (e) => {
                if (e.pointerType === 'mouse') {
                    showControls();
                }
            });
            container.addEventListener('mouseleave', () => {
                if (!video.paused && !isIframe) {
                    hideControls(true);
                }
            });

            /* Seek Bar & Time Display */
            function fmt(s) { 
                if (!isFinite(s) || s < 0) return '0:00'; 
                s = Math.floor(s); 
                const h = Math.floor(s/3600), m = Math.floor(s%3600/60), x = s%60; 
                return (h ? h+':'+String(m).padStart(2,'0') : m) + ':' + String(x).padStart(2,'0'); 
            }
            video.addEventListener('loadedmetadata', () => {
                $('duration').textContent = $('duration-2').textContent = fmt(video.duration);
                container.classList.toggle('is-portrait', video.videoHeight > video.videoWidth);
            });
            video.addEventListener('timeupdate', () => {
                if (seeking || !video.duration) return;
                const p = video.currentTime / video.duration * 1000;
                progressBar.value = p;
                progressBar.style.setProperty('--fill', (p/10) + '%');
                $('current-time').textContent = $('current-time-2').textContent = fmt(video.currentTime);
            });

            const startSeek = (e) => { e.stopPropagation(); seeking = true; isAdjustingControl = true; clearTimeout(hideTimeout); };
            const endSeek = () => { seeking = false; isAdjustingControl = false; scheduleHide(); };

            progressBar.addEventListener('pointerdown', startSeek);
            progressBar.addEventListener('touchstart', startSeek, { passive: true });
            progressBar.addEventListener('input', (e) => {
                e.stopPropagation();
                seeking = true;
                progressBar.style.setProperty('--fill', (progressBar.value/10) + '%');
                if (video.duration) $('current-time').textContent = fmt(progressBar.value/1000 * video.duration);
            });
            progressBar.addEventListener('change', (e) => {
                e.stopPropagation();
                if (video.duration) video.currentTime = progressBar.value/1000 * video.duration;
                endSeek();
            });
            progressBar.addEventListener('pointerup', endSeek);
            progressBar.addEventListener('touchend', endSeek);

            /* Skip & Gestures */
            function doFlash(icon) {
                const iconEl = flash.querySelector('i, svg');
                if (iconEl) iconEl.setAttribute('data-lucide', icon);
                if (window.lucide) lucide.createIcons();
                flash.style.animation = 'none'; void flash.offsetWidth;
                flash.style.animation = 'flashpop .5s ease';
            }
            function skip(sec) {
                if (!video.duration || isIframe) return;
                video.currentTime = Math.min(video.duration, Math.max(0, video.currentTime + sec));
                doFlash(sec > 0 ? 'rotate-cw' : 'rotate-ccw');
                showControls();
            }
            $('center-rewind-btn').onclick = (e) => { e.stopPropagation(); skip(-10); };
            $('center-forward-btn').onclick = (e) => { e.stopPropagation(); skip(10); };

            /* Volume Control (Mute Button + Volume Seek Bar) */
            const volumeBar = $('volume-bar');
            const muteBtn = $('mute-btn');
            if (volumeBar) {
                volumeBar.min = 0;
                volumeBar.max = 100;
                volumeBar.step = 1;
                volumeBar.classList.remove('w-0');
                if (!volumeBar.classList.contains('w-16')) volumeBar.classList.add('w-16');
            }

            function syncVol() {
                const v = video.muted ? 0 : video.volume;
                const iconName = v === 0 ? 'volume-x' : v < 0.5 ? 'volume-1' : 'volume-2';
                swapIcon($('volume-icon'), iconName);
                if (volumeBar) {
                    const percent = Math.round(v * 100);
                    volumeBar.value = percent;
                    volumeBar.style.setProperty('--fill', percent + '%');
                }
            }

            function toggleMute() {
                if (video.muted || video.volume === 0) {
                    video.muted = false;
                    video.volume = lastVolume > 0 ? lastVolume : 1;
                } else {
                    lastVolume = video.volume;
                    video.muted = true;
                }
                syncVol();
                showControls();
            }

            if (muteBtn) {
                muteBtn.onclick = (e) => {
                    e.stopPropagation();
                    toggleMute();
                };
            }

            if (volumeBar) {
                const startVol = (e) => { e.stopPropagation(); isAdjustingControl = true; clearTimeout(hideTimeout); };
                const endVol = () => { isAdjustingControl = false; scheduleHide(); };

                volumeBar.addEventListener('pointerdown', startVol);
                volumeBar.addEventListener('touchstart', startVol, { passive: true });
                volumeBar.addEventListener('input', (e) => {
                    e.stopPropagation();
                    const val = parseFloat(e.target.value) / 100;
                    video.volume = isNaN(val) ? 1 : Math.min(1, Math.max(0, val));
                    if (video.volume > 0) {
                        lastVolume = video.volume;
                        video.muted = false;
                    } else {
                        video.muted = true;
                    }
                    syncVol();
                });
                volumeBar.addEventListener('change', endVol);
                volumeBar.addEventListener('pointerup', endVol);
                volumeBar.addEventListener('touchend', endVol);
            }

            video.addEventListener('volumechange', syncVol);
            syncVol();

            /* Playback Speed Menu */
            [0.5, 0.75, 1, 1.25, 1.5, 2].forEach(s => {
                const b = document.createElement('button');
                b.className = 'w-full text-left text-xs px-2 py-1.5 rounded-lg hover:bg-white/10' + (s === 1 ? ' text-brand-400 font-bold' : ' text-gray-300');
                b.textContent = s + '×';
                b.onclick = (e) => { 
                    e.stopPropagation();
                    speed = s; 
                    video.playbackRate = s; 
                    speedBtn.textContent = s + '×'; 
                    speedMenu.classList.add('hidden'); 
                    showControls();
                };
                speedMenu.appendChild(b);
            });
            speedBtn.onclick = e => { 
                e.stopPropagation(); 
                speedMenu.classList.toggle('hidden'); 
                clearTimeout(hideTimeout);
                if (speedMenu.classList.contains('hidden')) scheduleHide();
            };
            document.addEventListener('click', () => speedMenu.classList.add('hidden'));

            /* Mini Player <-> Fullscreen Player Handler */
            $('fullscreen-btn').onclick = (e) => { e.stopPropagation(); toggleFs(); showControls(); };
            function toggleFs() {
                const isNativeFs = !!document.fullscreenElement;
                if (isNativeFs) {
                    document.exitFullscreen().catch(() => {});
                } else if (isTheaterMode) {
                    theaterFs(false);
                } else {
                    if (container.requestFullscreen) {
                        container.requestFullscreen().catch(() => theaterFs(true));
                    } else {
                        theaterFs(true);
                    }
                }
            }
            function theaterFs(on) {
                isTheaterMode = on;
                if (on) {
                    container.dataset.old = container.style.cssText;
                    container.style.cssText = 'position:fixed;inset:0;z-index:60;border-radius:0;aspect-ratio:auto;max-width:none;width:100vw;height:100vh;';
                    swapIcon($('fullscreen-icon'), 'minimize');
                    $('fullscreen-btn').title = 'Mini Player (F)';
                } else {
                    container.style.cssText = container.dataset.old || '';
                    swapIcon($('fullscreen-icon'), 'maximize');
                    $('fullscreen-btn').title = 'Fullscreen (F)';
                }
            }
            window.exitTheaterFs = () => { if (isTheaterMode) theaterFs(false); };

            document.addEventListener('fullscreenchange', () => {
                const fs = !!document.fullscreenElement;
                swapIcon($('fullscreen-icon'), fs ? 'minimize' : 'maximize');
                $('fullscreen-btn').title = fs ? 'Mini Player (F)' : 'Fullscreen (F)';
                if (!fs && isTheaterMode) theaterFs(false);
            });

            /* State Handlers & Events */
            video.addEventListener('waiting', () => spinner.classList.remove('hidden'));
            video.addEventListener('playing', () => spinner.classList.add('hidden'));
            video.addEventListener('canplay', () => spinner.classList.add('hidden'));
            video.addEventListener('error', () => { 
                if (video.currentSrc) { 
                    spinner.classList.add('hidden'); 
                    showError('Cannot load direct stream. Switch to iframe fallback mode.'); 
                } 
            });

            /* Video Click / Tap Handler (Desktop နဲ့ Mobile event မထပ်အောင် ခွဲထားသည်) */
            let lastTap = 0, tapTimer = null;
            let lastTouchTime = 0;

            video.addEventListener('click', (e) => {
                // Touch ကြောင့် ထပ်ဝင်လာတဲ့ synthetic click ကို ပယ်ဖျက်ခြင်း
                if (Date.now() - lastTouchTime < 500) return;
                if (isIframe) return;
                togglePlay();
                showControls();
            });

            container.addEventListener('touchend', e => {
                if (isIframe || isAdjustingControl || e.target.closest('button') || e.target.closest('input') || e.target.closest('#speed-menu')) return;
                lastTouchTime = Date.now();
                const now = Date.now();
                if (now - lastTap < 300) {
                    clearTimeout(tapTimer);
                    const r = container.getBoundingClientRect();
                    skip(e.changedTouches[0].clientX - r.left > r.width/2 ? 10 : -10);
                    lastTap = 0;
                } else {
                    lastTap = now;
                    tapTimer = setTimeout(() => {
                        if (isControlsHidden()) {
                            showControls();
                        } else {
                            hideControls(true);
                        }
                    }, 310);
                }
            }, { passive: true });

            /* Keyboard Shortcuts */
            document.addEventListener('keydown', e => {
                if (document.getElementById('playerModal').classList.contains('hidden') || e.target.tagName === 'INPUT') return;
                switch (e.key.toLowerCase()) {
                    case ' ': case 'k': e.preventDefault(); togglePlay(); showControls(); break;
                    case 'arrowright': skip(10); break;
                    case 'arrowleft': skip(-10); break;
                    case 'm': toggleMute(); break;
                    case 'f': toggleFs(); break;
                    case 'escape': closeVideoPlayer(); break;
                }
            });
        })();

        // .m3u8 Video Preview များကို သေချာပေါ်စေရန် HLS.js ဖြင့် ချိတ်ဆက်ပေးခြင်း
        function initM3u8Previews() {
            const previewVideos = document.querySelectorAll('.video-thumb video');
            previewVideos.forEach(vid => {
                if (vid.dataset.hlsInitialized) return;
                const src = vid.getAttribute('src') || vid.dataset.src || '';
                if (!src) return;

                vid.dataset.hlsInitialized = 'true';
                vid.muted = true;
                vid.playsInline = true;

                const markLoaded = () => {
                    vid.classList.add('is-loaded');
                    if (vid.duration && vid.duration > 2) {
                        vid.currentTime = 2;
                    }
                };

                vid.addEventListener('loadeddata', markLoaded, { once: true });
                vid.addEventListener('canplay', markLoaded, { once: true });

                if (/\.m3u8($|\?)/i.test(src) && window.Hls && Hls.isSupported()) {
                    const hlsPreview = new Hls({
                        autoStartLoad: true,
                        maxBufferLength: 3,
                        enableWorker: true
                    });
                    hlsPreview.loadSource(src);
                    hlsPreview.attachMedia(vid);
                    hlsPreview.on(Hls.Events.MANIFEST_PARSED, () => {
                        vid.classList.add('is-loaded');
                    });
                    hlsPreview.on(Hls.Events.ERROR, (e, data) => {
                        if (data.fatal) {
                            hlsPreview.destroy();
                        }
                    });
                } else if (vid.canPlayType('application/vnd.apple.mpegurl')) {
                    vid.src = src;
                }
            });
        }

        const videoListGrid = document.getElementById('videoListGrid');
        if (videoListGrid) {
            const previewObserver = new MutationObserver(() => {
                initM3u8Previews();
            });
            previewObserver.observe(videoListGrid, { childList: true, subtree: true });
            initM3u8Previews();
        }

        // Initialize category cards and run access check on launch
        renderCategoryCards();
        // checkAccess();
