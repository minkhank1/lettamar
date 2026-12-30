        const itemsPerPage = 10;
        let currentCategoryName = "";

        // Render Categories Grid on Page 1
        function renderCategoryCards() {
            const grid = document.getElementById("categoryGrid");
            grid.innerHTML = "";

            Object.keys(categoryConfigs).forEach((catName, index) => {
                const conf = categoryConfigs[catName];
                const card = document.createElement("button");
                card.type = "button";
                card.className = "category-card";
                card.setAttribute("aria-label", `Open ${catName} collection`);
                card.onclick = () => loadCategory(catName);
                const typeLabel = conf.type === 'json_api' ? 'ULTRA HD' : conf.type === 'api' ? 'PREMIUM' : 'VIP STREAM';

                card.innerHTML = `
                    <span class="category-card-top">
                        <i class="fa-solid ${conf.icon || 'fa-folder'}" aria-hidden="true"></i>
                        <span class="category-index">${String(index + 1).padStart(2, '0')}</span>
                    </span>
                    <span class="category-copy">
                        <span class="category-name">${catName}</span>
                        <span class="category-type">${typeLabel}</span>
                    </span>
                    <span class="category-link">Explore collection <i class="fa-solid fa-arrow-right" aria-hidden="true"></i></span>
                `;
                grid.appendChild(card);
            });
        }

        // Load Category Data
        async function loadCategory(catName) {
            currentCategoryName = catName;
            const config = categoryConfigs[catName];
            
            const displayBadgeType = config.type === 'json_api' ? 'ULTRA HD' : config.type === 'api' ? 'PREMIUM' : 'VIP STREAM';

            document.getElementById("currentCategoryTitle").innerText = catName;
            document.getElementById("categoryTypeBadge").innerText = displayBadgeType;
            document.getElementById("searchInput").value = "";

            document.getElementById("categoryPage").classList.add("hidden");
            document.getElementById("detailPage").classList.remove("hidden");
            window.scrollTo(0, 0);
            
            document.getElementById("videoListGrid").innerHTML = "";
            document.getElementById("loadingState").classList.remove("hidden");
            document.getElementById("totalItemsCount").innerText = "Decrypting content...";

            internalVideoStore = [];

            if (config.type === "json_api") {
                try {
                    const decodedUrl = decodeApiEndpoint(config.url);
                    const response = await fetch(decodedUrl);
                    const data = await response.json();
                    
                    if (Array.isArray(data)) {
                        internalVideoStore = data.map(item => ({
                            url: item.m3u8_url || item.url || "",
                            thumbnail: item.thumbnail_url || item.thumbnail || ""
                        }));
                    }
                } catch (error) {
                    console.error("JSON API Error:", error);
                    internalVideoStore = [];
                }
            } else if (config.type === "api") {
                try {
                    const decodedUrl = decodeApiEndpoint(config.url);
                    const response = await fetch(decodedUrl);
                    const data = await response.json();
                    
                    let rawLinks = [];
                    if (Array.isArray(data)) {
                        rawLinks = data;
                    } else if (typeof data === 'object') {
                        rawLinks = Object.values(data);
                    }
                    
                    internalVideoStore = rawLinks.map(link => typeof link === 'string' ? { url: link, thumbnail: "" } : link);
                } catch (error) {
                    console.error("API Error:", error);
                    internalVideoStore = [];
                }
            } else if (config.type === "generated") {
                const links = config.generator();
                internalVideoStore = links.map(link => ({ url: link, thumbnail: "" }));
            }

            document.getElementById("loadingState").classList.add("hidden");
            filteredVideoStore = [...internalVideoStore];
            currentPage = 1;

            updateCategoryItemsView();
        }

        // Search Filter
        function handleSearch() {
            const query = document.getElementById("searchInput").value.toLowerCase().trim();
            if (!query) {
                filteredVideoStore = [...internalVideoStore];
            } else {
                filteredVideoStore = internalVideoStore.filter((item, index) => {
                    const titleStr = `${currentCategoryName} video ${index + 1}`.toLowerCase();
                    return titleStr.includes(query);
                });
            }
            currentPage = 1;
            updateCategoryItemsView();
        }

        // Render Page 2 Grid Items (10 per page)
        function updateCategoryItemsView() {
            const grid = document.getElementById("videoListGrid");
            grid.innerHTML = "";

            const total = filteredVideoStore.length;
            document.getElementById("totalItemsCount").innerText = `Total ${total.toLocaleString()} Videos Available`;

            if (total === 0) {
                grid.innerHTML = `
                    <div class="col-span-full empty-state text-center">
                        <i class="fa-solid fa-folder-open text-3xl text-slate-500 mb-4" aria-hidden="true"></i>
                        <p class="text-slate-200 font-semibold">No video streams found</p>
                        <p class="text-slate-500 text-sm mt-1">Try another collection or clear your search.</p>
                    </div>
                `;
                document.getElementById("paginationContainer").classList.add("hidden");
                return;
            }

            document.getElementById("paginationContainer").classList.remove("hidden");

            const startIndex = (currentPage - 1) * itemsPerPage;
            const pageItems = filteredVideoStore.slice(startIndex, startIndex + itemsPerPage);

            pageItems.forEach((item, i) => {
                const itemIndex = startIndex + i + 1;
                const card = document.createElement("button");
                card.type = "button";
                card.className = "video-card group";
                card.setAttribute("aria-label", `Play ${currentCategoryName} video ${itemIndex}`);
                
                card.onclick = () => openVideoPlayerModal(startIndex + i);

                let rawUrl = typeof item === 'string' ? item : (item.url || "");
                let thumbUrl = typeof item === 'object' ? (item.thumbnail || "") : "";
                
                const parsedStreamUrl = parseToDirectStreamUrl(rawUrl);

                const thumbHtml = thumbUrl ? 
                    `<span class="video-fallback" style="display:flex;"><i class="fa-solid fa-film" aria-hidden="true"></i><span class="video-number">#${itemIndex}</span></span>
                     <img src="${thumbUrl}" alt="" loading="lazy" onload="this.classList.add('is-loaded')" onerror="this.remove()" />` :
                    `<span class="video-fallback" style="display:flex;"><i class="fa-solid fa-film" aria-hidden="true"></i><span class="video-number">#${itemIndex}</span></span>
                     <video src="${parsedStreamUrl}#t=0.0" preload="metadata" muted playsinline aria-label="Video preview" onloadeddata="this.classList.add('is-loaded')" onerror="this.remove()"></video>`;

                card.innerHTML = `
                    <span class="video-thumb">
                        ${thumbHtml}
                        <span class="play-overlay"><span><i class="fa-solid fa-play ml-0.5" aria-hidden="true"></i></span></span>
                        <span class="quality-badge">HD STREAM</span>
                    </span>
                    <span class="video-copy">
                        <span class="video-kicker">Video #${itemIndex}</span>
                        <span class="video-name">${currentCategoryName} — #${itemIndex}</span>
                        <span class="video-meta">
                            <span><i class="fa-solid fa-shield-halved mr-1" aria-hidden="true"></i>Protected</span>
                            <span class="watch-label">Watch now <i class="fa-solid fa-arrow-right ml-1" aria-hidden="true"></i></span>
                        </span>
                    </span>
                `;
                grid.appendChild(card);
            });

            renderPaginationControls(total);
        }

        // Pagination Controls
        function renderPaginationControls(totalItems) {
            const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
            document.getElementById("currentPageNum").innerText = currentPage;
            document.getElementById("totalPagesNum").innerText = totalPages;

            const controls = document.getElementById("paginationControls");
            controls.innerHTML = "";

            const createBtn = (label, page, disabled = false, active = false) => {
                const btn = document.createElement("button");
                btn.disabled = disabled;
                btn.className = `page-button${active ? ' is-active' : ''}`;
                btn.setAttribute('aria-label', /^\d+$/.test(String(label)) ? `Go to page ${label}` : label === 'Prev' ? 'Previous page' : 'Next page');
                if (active) btn.setAttribute('aria-current', 'page');
                btn.innerText = label;
                btn.onclick = () => {
                    currentPage = page;
                    updateCategoryItemsView();
                };
                return btn;
            };

            controls.appendChild(createBtn("Prev", currentPage - 1, currentPage === 1));

            let startPage = Math.max(1, currentPage - 2);
            let endPage = Math.min(totalPages, startPage + 4);
            if (endPage - startPage < 4) {
                startPage = Math.max(1, endPage - 4);
            }

            for (let i = startPage; i <= endPage; i++) {
                controls.appendChild(createBtn(i.toString(), i, false, i === currentPage));
            }

            controls.appendChild(createBtn("Next", currentPage + 1, currentPage === totalPages));
        }

        function showCategoryPage() {
            document.getElementById("detailPage").classList.add("hidden");
            document.getElementById("categoryPage").classList.remove("hidden");
            window.scrollTo(0, 0);
        }
