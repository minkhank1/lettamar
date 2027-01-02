/* -------------------------------------------------------------
 * ADULT MMSUB MOVIES & TG VIP SECTION SWITCHER + API LOGIC
 * ------------------------------------------------------------- */
let trialAllVideos = [];
let trialFilteredVideos = [];
let trialCurrentPage = 1;
const trialItemsPerPage = 12;
let trialInitialized = false;
let selectedTrialVideo = null;

function switchAppSection(section) {
    const trialPage = document.getElementById('trialPage');
    const categoryPage = document.getElementById('categoryPage');
    const detailPage = document.getElementById('detailPage');
    const tabTrialBtn = document.getElementById('tabTrialBtn');
    const tabVipBtn = document.getElementById('tabVipBtn');

    closeTrialDetailModal();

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
            <button type="button" class="video-card" onclick="openTrialDetailModal(${globalIndex})">
                <div class="video-thumb">
                    <img src="${v.thumb}" alt="${safeTitle}" class="is-loaded" loading="lazy">
                    <span class="video-number">#${globalIndex + 1}</span>
                    <div class="play-overlay"><span><i class="fa-solid fa-eye"></i></span></div>
                    <span class="quality-badge"><i class="fa-solid fa-eye mr-1"></i>${v.views ?? 0}</span>
                </div>
                <div class="video-copy">
                    <span class="video-kicker">${v.category || 'HOT_18'}</span>
                    <span class="video-name">${safeTitle}</span>
                    ${safeDesc ? `<p class="text-[11px] text-slate-400 line-clamp-2 mt-1">${safeDesc}</p>` : ''}
                    <div class="video-meta">
                        <span><i class="fa-solid fa-shield-halved mr-1"></i>HLS</span>
                        <span class="watch-label">View details</span>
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

// Content ကိုနှိပ်လိုက်ရင် Details (Title, Image, Description) အရင်ပြမည်
function openTrialDetailModal(index) {
    const item = trialFilteredVideos[index];
    if (!item) return;

    selectedTrialVideo = item;

    const modal = document.getElementById('trialDetailModal');
    if (!modal) return;

    document.getElementById('trialDetailThumb').src = item.thumb || '';
    document.getElementById('trialDetailThumb').alt = item.title || 'Adult MMsub Movie';
    document.getElementById('trialDetailTitle').textContent = item.title || `Adult MMsub Movie #${index + 1}`;
    document.getElementById('trialDetailCategory').textContent = item.category || 'HOT_18';
    document.getElementById('trialDetailViews').innerHTML = `<i class="fa-solid fa-eye mr-1"></i>${(item.views ?? 0).toLocaleString()} views`;
    document.getElementById('trialDetailDesc').textContent = (item.description || 'No description available.').trim();

    modal.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeTrialDetailModal() {
    const modal = document.getElementById('trialDetailModal');
    if (!modal) return;
    modal.classList.add('hidden');
    if (document.getElementById('playerModal')?.classList.contains('hidden')) {
        document.body.style.overflow = '';
    }
}

// Details Modal ထဲက "Video ကြည့်မည်" ကို နှိပ်မှ Player အလုပ်လုပ်မည်
function playFromTrialDetail() {
    if (!selectedTrialVideo || !selectedTrialVideo.video_url) return;

    const item = selectedTrialVideo;
    closeTrialDetailModal();

    activeVideoUrl = item.video_url;
    const title = item.title || 'Adult MMsub Movie';

    document.getElementById("playerModal").classList.remove("hidden");
    document.body.style.overflow = "hidden";

    if (window.loadVideo) {
        window.loadVideo(item.video_url, title);
    }
}

// Escape ခလုတ်နှိပ်ရင် Details Modal ပိတ်ရန်
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        const detailModal = document.getElementById('trialDetailModal');
        if (detailModal && !detailModal.classList.contains('hidden')) {
            closeTrialDetailModal();
        }
    }
});

// စဖွင့်ဖွင့်ချင်း Adult MMsub Movies Section ကို default ပြသရန်
document.addEventListener('DOMContentLoaded', () => {
    switchAppSection('trial');
});

/* -------------------------------------------------------------
 * SCROLL TO TOP BUTTON LOGIC (Trial & VIP)
 * ------------------------------------------------------------- */
function scrollToPageTop() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.documentElement.scrollTo({ top: 0, behavior: 'smooth' });
    document.body.scrollTo({ top: 0, behavior: 'smooth' });
}

function updateScrollToTopVisibility() {
    const btn = document.getElementById('scrollToTopBtn');
    if (!btn) return;

    const scrollTop = window.pageYOffset || window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    const playerOpen = !document.getElementById('playerModal')?.classList.contains('hidden');
    const detailOpen = !document.getElementById('trialDetailModal')?.classList.contains('hidden');
    const deniedOpen = !document.getElementById('accessDeniedModal')?.classList.contains('hidden');
    const shouldShow = scrollTop > 150 && !playerOpen && !detailOpen && !deniedOpen;

    if (shouldShow) {
        btn.classList.remove('opacity-0', 'pointer-events-none', 'translate-y-3');
        btn.classList.add('opacity-100', 'translate-y-0');
    } else {
        btn.classList.add('opacity-0', 'pointer-events-none', 'translate-y-3');
        btn.classList.remove('opacity-100', 'translate-y-0');
    }
}

window.addEventListener('scroll', updateScrollToTopVisibility, { passive: true });
document.addEventListener('scroll', updateScrollToTopVisibility, { passive: true, capture: true });
