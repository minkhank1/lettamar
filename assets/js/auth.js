        // Telegram Membership Access Backend Configuration
        const BACKEND_VERIFY_URL = "/.netlify/functions/verify-access";
        const tg = window.Telegram?.WebApp;
        let isVipVerified = false;

        // Initialize Telegram WebApp
        if (tg) {
            tg.ready();
            tg.expand();
        }

        // Check Channel Membership Access using Netlify Function
        async function checkAccess() {
            const loadingScreen = document.getElementById('loadingScreen');
            const accessDeniedModal = document.getElementById('accessDeniedModal');
            const loadingText = document.getElementById('loadingText');

            loadingScreen.classList.remove('hidden');
            accessDeniedModal.classList.add('hidden');

            // Extract User ID from Telegram WebApp
            const initData = tg?.initData || "";

            if (!initData) {
                isVipVerified = false;
                showAccessDenied("Telegram App ထဲမှတစ်ဆင့် ဖွင့်လှစ်ပေးပါ။ Telegram အတည်ပြုချက် မရရှိပါ။");
                return;
            }

            try {
                loadingText.innerText = "Backend API ဖြင့် စစ်ဆေးနေပါသည်...";

                const response = await fetch(BACKEND_VERIFY_URL, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ initData })
                });

                const data = await response.json();

                if (data.allowed) {
                    isVipVerified = true;
                    loadingScreen.classList.add('hidden');
                    const badge = document.getElementById("statusBadge");
                    badge.className = "status-badge is-verified";
                    document.getElementById("statusText").innerText = "VIP Active";
                } else {
                    isVipVerified = false;
                    showAccessDenied(data.message || "Channel Member မဟုတ်သေးပါ သို့မဟုတ် Access မရှိပါ။");
                }
            } catch (error) {
                console.error("Verification Error:", error);
                isVipVerified = false;
                showAccessDenied("Backend Server မတုံ့ပြန်နိုင်ပါ။ ခဏစောင့်ပြီး ပြန်လည်ကြိုးစားပါ။");
            }
        }

        function showAccessDenied(message) {
            document.getElementById('loadingScreen').classList.add('hidden');
            document.getElementById('accessDeniedMsg').innerText = message;
            document.getElementById('accessDeniedModal').classList.remove('hidden');
        }

        // Disable Right-Click, Shortcuts to protect source URL
        document.addEventListener('contextmenu', e => e.preventDefault());
        document.addEventListener('keydown', e => {
            if (e.key === 'F12' || 
               (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) || 
               (e.ctrlKey && e.key === 'u')) {
                e.preventDefault();
            }
        });
```[cite: 7]

---

### ၂။ `trial.js` (Copy-Paste လုပ်ရန် အပြည့်အစုံ)

```javascript
/* -------------------------------------------------------------
 * ADULT MMSUB MOVIES & TG VIP SECTION SWITCHER + API LOGIC
 * ------------------------------------------------------------- */
let trialAllVideos = [];
let trialFilteredVideos = [];
let trialCurrentPage = 1;
const trialItemsPerPage = 12;
let trialInitialized = false;

function switchAppSection(section) {
    const trialPage = document.getElementById('trialPage');
    const categoryPage = document.getElementById('categoryPage');
    const detailPage = document.getElementById('detailPage');
    const tabTrialBtn = document.getElementById('tabTrialBtn');
    const tabVipBtn = document.getElementById('tabVipBtn');

    if (section === 'trial') {
        trialPage.classList.remove('hidden');
        categoryPage.classList.add('hidden');
        detailPage.classList.add('hidden');

        // Adult MMsub Movies ဘက်ပြန်သွားရင် Access Denied modal ကို ဖျောက်ထားမည်
        const deniedModal = document.getElementById('accessDeniedModal');
        if (deniedModal) deniedModal.classList.add('hidden');

        tabTrialBtn.className = "px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-2 bg-brand-600 text-white shadow";
        tabVipBtn.className = "px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-2 text-slate-400 hover:text-white";

        if (!trialInitialized) {
            initTrialApp();
        }
    } else {
        trialPage.classList.add('hidden');
        categoryPage.classList.remove('hidden');
        detailPage.classList.add('hidden');

        tabVipBtn.className = "px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-2 bg-brand-600 text-white shadow";
        tabTrialBtn.className = "px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold transition flex items-center gap-2 text-slate-400 hover:text-white";

        // VIP Section ကို ရွေးလိုက်မှသာ checkAccess() ကို run မည်
        if (!isVipVerified && typeof checkAccess === 'function') {
            checkAccess();
        }
    }
}

function initTrialApp() {
    trialInitialized = true;
    const loading = document.getElementById('trialLoading');
    const countEl = document.getElementById('trialTotalCount');

    loading.classList.remove('hidden');
    fetch('https://video.moenatmin.uk/api_mmsub.php?t=' + new Date().getTime())
        .then(res => res.json())
        .then(videos => {
            trialAllVideos = (Array.isArray(videos) ? videos : [])
                .filter(v => v.category === 'hot_18')
                .reverse();
            trialFilteredVideos = [...trialAllVideos];
            trialCurrentPage = 1;
            loading.classList.add('hidden');
            countEl.textContent = `Showing ${trialFilteredVideos.length} Videos`;
            renderTrialVideos();
        })
        .catch(() => {
            loading.classList.add('hidden');
            countEl.textContent = "Failed to load videos.";
        });
}

function handleTrialSearch() {
    const q = (document.getElementById('trialSearchInput').value || '').trim().toLowerCase();
    trialFilteredVideos = trialAllVideos.filter(v =>
        (v.title || '').toLowerCase().includes(q) ||
        (v.description || '').toLowerCase().includes(q) ||
        (v.id || '').toLowerCase().includes(q)
    );
    trialCurrentPage = 1;
    document.getElementById('trialTotalCount').textContent = `Showing ${trialFilteredVideos.length} Videos`;
    renderTrialVideos();
}

function renderTrialVideos() {
    const grid = document.getElementById('trialVideoGrid');
    const pagination = document.getElementById('trialPagination');
    const totalPages = Math.max(1, Math.ceil(trialFilteredVideos.length / trialItemsPerPage));

    if (trialCurrentPage > totalPages) trialCurrentPage = totalPages;

    const start = (trialCurrentPage - 1) * trialItemsPerPage;
    const pageItems = trialFilteredVideos.slice(start, start + trialItemsPerPage);

    if (pageItems.length === 0) {
        grid.innerHTML = `<div class="empty-state col-span-full text-center text-slate-400 text-sm">Video မတွေ့ပါ။</div>`;
        pagination.classList.add('hidden');
        return;
    }

    grid.innerHTML = pageItems.map((v, idx) => {
        const globalIndex = start + idx;
        const safeTitle = (v.title || 'Adult MMsub Movie').replace(/"/g, '&quot;');
        const safeDesc = (v.description || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
        return `
            <button type="button" class="video-card" onclick="openTrialVideoPlayer(${globalIndex})">
                <div class="video-thumb">
                    <img src="${v.thumb}" alt="${safeTitle}" class="is-loaded" loading="lazy">
                    <span class="video-number">#${globalIndex + 1}</span>
                    <div class="play-overlay"><span><i class="fa-solid fa-play"></i></span></div>
                    <span class="quality-badge"><i class="fa-solid fa-eye mr-1"></i>${v.views ?? 0}</span>
                </div>
                <div class="video-copy">
                    <span class="video-kicker">HOT_18</span>
                    <span class="video-name">${safeTitle}</span>
                    ${safeDesc ? `<p class="text-[11px] text-slate-400 line-clamp-2 mt-1">${safeDesc}</p>` : ''}
                    <div class="video-meta">
                        <span><i class="fa-solid fa-shield-halved mr-1"></i>HLS</span>
                        <span class="watch-label">Watch now</span>
                    </div>
                </div>
            </button>
        `;
    }).join('');

    // Pagination Render
    document.getElementById('trialCurrentPageNum').textContent = trialCurrentPage;
    document.getElementById('trialTotalPagesNum').textContent = totalPages;
    const controls = document.getElementById('trialPaginationControls');
    controls.innerHTML = '';

    const prevBtn = document.createElement('button');
    prevBtn.className = 'page-button';
    prevBtn.textContent = 'Prev';
    prevBtn.disabled = trialCurrentPage <= 1;
    prevBtn.onclick = () => { trialCurrentPage--; renderTrialVideos(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    controls.appendChild(prevBtn);

    const startPage = Math.max(1, trialCurrentPage - 2);
    const endPage = Math.min(totalPages, trialCurrentPage + 2);
    for (let p = startPage; p <= endPage; p++) {
        const b = document.createElement('button');
        b.className = 'page-button' + (p === trialCurrentPage ? ' is-active' : '');
        b.textContent = p;
        b.onclick = () => { trialCurrentPage = p; renderTrialVideos(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
        controls.appendChild(b);
    }

    const nextBtn = document.createElement('button');
    nextBtn.className = 'page-button';
    nextBtn.textContent = 'Next';
    nextBtn.disabled = trialCurrentPage >= totalPages;
    nextBtn.onclick = () => { trialCurrentPage++; renderTrialVideos(); window.scrollTo({ top: 0, behavior: 'smooth' }); };
    controls.appendChild(nextBtn);

    pagination.classList.remove('hidden');
}

function openTrialVideoPlayer(index) {
    const item = trialFilteredVideos[index];
    if (!item || !item.video_url) return;

    activeVideoUrl = item.video_url;
    const title = item.title || `Adult MMsub Movie #${index + 1}`;

    document.getElementById("playerModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";

    if (window.loadVideo) {
        window.loadVideo(item.video_url, title);
    }
}

// စဖွင့်ဖွင့်ချင်း Adult MMsub Movies Section ကို default ပြသရန်
document.addEventListener('DOMContentLoaded', () => {
    switchAppSection('trial');
});
