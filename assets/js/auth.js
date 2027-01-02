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
