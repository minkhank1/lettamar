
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
            if (window.teardownPlayer) window.teardownPlayer();
            document.getElementById("playerModal").classList.add("hidden");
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
            const spinner = document.getElementById('spinner');
            const flash = document.getElementById('flash');
            const errOv = document.getElementById('error-overlay');
            const speedMenu = document.getElementById('speed-menu');
            const speedBtn = document.getElementById('speed-btn');
            const fallbackBtn = document.getElementById('fallback-iframe-btn');
            const $ = id => document.getElementById(id);

            let hls = null, hideTimeout = null, speed = 1, seeking = false, isIframe = false;

            window.loadVideo = function(url, title) {
                teardown(); 
                errOv.classList.add('hidden'); 
                errOv.classList.remove('flex');
                
                if (title) $('video-title').textContent = title;
                spinner.classList.remove('hidden');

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
                
                iframe.classList.remove('hidden');
                iframe.src = activeVideoUrl;
                spinner.classList.add('hidden');
            }

            fallbackBtn.onclick = switchToIframeFallback;

            function teardown() { 
                if (hls) { hls.destroy(); hls = null; } 
                video.pause(); 
                video.removeAttribute('src'); 
                video.load(); 
                
                isIframe = false;
                iframe.classList.add('hidden');
                iframe.src = 'about:blank';
                video.classList.remove('hidden');
                centerControls.classList.remove('hidden');
                bottomControls.classList.remove('hidden');
            }
            window.teardownPlayer = teardown;

            function showError(msg) { 
                $('error-msg').textContent = msg; 
                errOv.classList.remove('hidden'); 
                errOv.classList.add('flex'); 
            }

            /* Play / Pause */
            function togglePlay() { 
                if (isIframe) return;
                video.paused ? video.play().catch(()=>{}) : video.pause(); 
            }
            const swapIcon = (el, name) => { el.setAttribute('data-lucide', name); lucide.createIcons(); };
            
            function syncPlayUI() {
                const paused = video.paused;
                swapIcon($('center-play-icon'), paused ? 'play' : 'pause');
                swapIcon($('bottom-play-icon'), paused ? 'play' : 'pause');
                $('center-play-icon').classList.toggle('translate-x-0.5', paused);
                centerControls.classList.toggle('opacity-0', !paused);
            }

            video.addEventListener('play', () => { syncPlayUI(); scheduleHide(); });
            video.addEventListener('pause', () => { syncPlayUI(); showControls(); });
            $('center-play-btn').onclick = togglePlay;
            $('bottom-play-btn').onclick = togglePlay;
            video.addEventListener('click', togglePlay);

            /* Auto-hide controls */
            function showControls() {
                if (isIframe) return;
                centerControls.classList.remove('opacity-0');
                bottomControls.classList.remove('opacity-0');
                titleBar.classList.remove('opacity-0');
                container.classList.remove('hide-cursor');
                scheduleHide();
            }
            function scheduleHide() {
                clearTimeout(hideTimeout);
                if (!video.paused && !isIframe) hideTimeout = setTimeout(() => {
                    centerControls.classList.add('opacity-0');
                    bottomControls.classList.add('opacity-0');
                    titleBar.classList.add('opacity-0');
                    container.classList.add('hide-cursor');
                }, 3000);
            }
            container.addEventListener('mousemove', showControls);
            container.addEventListener('mouseleave', () => { 
                if (!video.paused && !isIframe) { 
                    centerControls.classList.add('opacity-0'); 
                    bottomControls.classList.add('opacity-0'); 
                    titleBar.classList.add('opacity-0'); 
                } 
            });

            /* Seek Bar & Time Display */
            const progressBar = $('progress-bar');
            function fmt(s) { 
                if (!isFinite(s)) return '0:00'; 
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
            progressBar.addEventListener('input', () => {
                seeking = true;
                progressBar.style.setProperty('--fill', (progressBar.value/10) + '%');
                if (video.duration) $('current-time').textContent = fmt(progressBar.value/1000 * video.duration);
            });
            progressBar.addEventListener('change', () => {
                if (video.duration) video.currentTime = progressBar.value/1000 * video.duration;
                seeking = false;
            });

            /* Skip & Gestures */
            function doFlash(icon) {
                flash.querySelector('i, svg').setAttribute('data-lucide', icon);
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
            $('center-rewind-btn').onclick = () => skip(-10);
            $('center-forward-btn').onclick = () => skip(10);

            /* Volume Control */
            const volumeBar = $('volume-bar');
            function syncVol() {
                const v = video.muted ? 0 : video.volume;
                swapIcon($('volume-icon'), v === 0 ? 'volume-x' : v < .5 ? 'volume-1' : 'volume-2');
                volumeBar.value = v * 100;
                volumeBar.style.setProperty('--fill', v*100 + '%');
            }
            $('mute-btn').onclick = () => { video.muted = !video.muted; syncVol(); };
            volumeBar.addEventListener('input', e => { video.volume = e.target.value/100; video.muted = e.target.value == 0; syncVol(); });
            video.addEventListener('volumechange', syncVol);
            syncVol();

            /* Playback Speed Menu */
            [0.5, 0.75, 1, 1.25, 1.5, 2].forEach(s => {
                const b = document.createElement('button');
                b.className = 'w-full text-left text-xs px-2 py-1.5 rounded-lg hover:bg-white/10' + (s === 1 ? ' text-brand-400 font-bold' : ' text-gray-300');
                b.textContent = s + '×';
                b.onclick = () => { 
                    speed = s; 
                    video.playbackRate = s; 
                    speedBtn.textContent = s + '×'; 
                    speedMenu.classList.add('hidden'); 
                };
                speedMenu.appendChild(b);
            });
            speedBtn.onclick = e => { e.stopPropagation(); speedMenu.classList.toggle('hidden'); };
            document.addEventListener('click', () => speedMenu.classList.add('hidden'));

            /* Fullscreen Handler */
            $('fullscreen-btn').onclick = toggleFs;
            function toggleFs() {
                if (document.fullscreenElement) { document.exitFullscreen().catch(()=>{}); }
                else if (container.requestFullscreen) container.requestFullscreen().catch(() => theaterFs(true));
                else theaterFs(true);
            }
            function theaterFs(on) {
                if (on) { container.dataset.old = container.style.cssText; container.style.cssText = 'position:fixed;inset:0;z-index:60;border-radius:0;aspect-ratio:auto;max-width:none;'; }
                else container.style.cssText = container.dataset.old || '';
            }
            document.addEventListener('fullscreenchange', () => {
                const fs = !!document.fullscreenElement;
                swapIcon($('fullscreen-icon'), fs ? 'minimize' : 'maximize');
                if (!fs && container.style.position === 'fixed') theaterFs(false);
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

            /* Mobile Touch Gestures */
            let lastTap = 0, tapTimer = null;
            container.addEventListener('touchend', e => {
                if (isIframe || e.target.closest('button') || e.target.closest('input') || e.target.closest('#speed-menu')) return;
                const now = Date.now();
                if (now - lastTap < 300) {
                    clearTimeout(tapTimer);
                    const r = container.getBoundingClientRect();
                    skip(e.changedTouches[0].clientX - r.left > r.width/2 ? 10 : -10);
                    lastTap = 0;
                } else {
                    lastTap = now;
                    tapTimer = setTimeout(() => {
                        const hidden = bottomControls.classList.contains('opacity-0');
                        if (hidden) {
                            showControls();
                        } else {
                            clearTimeout(hideTimeout);
                            showControls();
                        }
                    }, 310);
                }
            }, { passive: true });

            /* Keyboard Shortcuts */
            document.addEventListener('keydown', e => {
                if (document.getElementById('playerModal').classList.contains('hidden') || e.target.tagName === 'INPUT') return;
                switch (e.key.toLowerCase()) {
                    case ' ': case 'k': e.preventDefault(); togglePlay(); break;
                    case 'arrowright': skip(10); break;
                    case 'arrowleft': skip(-10); break;
                    case 'm': video.muted = !video.muted; syncVol(); break;
                    case 'f': toggleFs(); break;
                    case 'escape': closeVideoPlayer(); break;
                }
            });
        })();

        document.getElementById('playerModal').addEventListener('click', event => {
            if (event.target.id === 'playerModal') closeVideoPlayer();
        });

        // Initialize category cards and run access check on launch
        renderCategoryCards();
        checkAccess();
