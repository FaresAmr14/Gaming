import { db as initialDb } from './data.js';

// --- i18n Translation Dictionary ---
const translations = {
    en: {
        dashboard: "Dashboard", store: "Store", my_games: "My Games", community: "Community",
        friends: "Friends", leaderboard: "Leaderboard", servers: "Servers", settings: "Settings", profile: "Profile",
        welcome: "Welcome back", total_points: "Total Points", games_owned: "Games Owned", wallet: "Wallet",
        global_rank: "Global Rank", recommended: "Recommended for You", latest_activity: "Latest Activity",
        game_store: "Game Store", search_games: "Search games by name...", add_game: "Add Game", buy_now: "Buy Now",
        purchased: "Purchased", rank_by: "Rank by:", overall_xp: "Overall XP", player: "Player", points: "Points (XP)",
        country: "Country", find_players: "Find players by username...", add_friend: "Add Friend", message: "Message",
        this_is_you: "This is You", req_sent: "Request Sent", accept_req: "Accept Request",
        my_profile: "My Profile", total_exp: "Total Experience", account_details: "Account Details", friends_list: "Friends List",
        email: "Email Address", phone: "Phone Number", member_since: "Member Since", edit_profile: "Edit Profile",
        app_settings: "Application Settings", theme: "Theme", language: "Language", danger_zone: "Danger Zone",
        logout: "Logout Current Session", reset_data: "Reset Application Data", connect: "Connect", connected: "Connected",
        delete_account: "Delete Account Permanently", switch_account: "Switch Account"
    },
    ar: {
        dashboard: "لوحة القيادة", store: "المتجر", my_games: "ألعابي", community: "المجتمع",
        friends: "الأصدقاء", leaderboard: "المتصدرين", servers: "السيرفرات", settings: "الإعدادات", profile: "الملف الشخصي",
        welcome: "مرحباً بعودتك", total_points: "إجمالي النقاط", games_owned: "الألعاب المملوكة", wallet: "المحفظة",
        global_rank: "التصنيف العالمي", recommended: "موصى به لك", latest_activity: "أحدث النشاطات",
        game_store: "متجر الألعاب", search_games: "ابحث عن الألعاب بالاسم...", add_game: "إضافة لعبة", buy_now: "شراء الآن",
        purchased: "تم الشراء", rank_by: "ترتيب حسب:", overall_xp: "إجمالي النقاط", player: "اللاعب", points: "النقاط (XP)",
        country: "الدولة", find_players: "ابحث عن اللاعبين...", add_friend: "إضافة صديق", message: "مراسلة",
        this_is_you: "هذا أنت", req_sent: "تم إرسال الطلب", accept_req: "قبول الطلب",
        my_profile: "ملفي الشخصي", total_exp: "إجمالي الخبرة", account_details: "تفاصيل الحساب", friends_list: "قائمة الأصدقاء",
        email: "البريد الإلكتروني", phone: "رقم الهاتف", member_since: "تاريخ الانضمام", edit_profile: "تعديل الحساب",
        app_settings: "إعدادات التطبيق", theme: "المظهر", language: "اللغة", danger_zone: "منطقة الخطر",
        logout: "تسجيل الخروج", reset_data: "إعادة ضبط المنصة الافتراضية", connect: "اتصال", connected: "متصل",
        delete_account: "حذف الحساب نهائياً", switch_account: "تغيير الحساب"
    }
};

function t(key) {
    const lang = state.settings?.language === 'Arabic' ? 'ar' : 'en';
    return translations[lang][key] || key;
}

function updateNavTranslations() {
    document.querySelector('[data-view="dashboard"] span').textContent = t('dashboard');
    document.querySelector('[data-view="store"] span').textContent = t('store');
    document.querySelector('[data-view="my-games"] span').textContent = t('my_games');
    document.querySelector('[data-view="players"] span').textContent = t('community');
    document.querySelector('[data-view="friends"] span').textContent = t('friends');
    document.querySelector('[data-view="leaderboard"] span').textContent = t('leaderboard');
    document.querySelector('[data-view="servers"] span').textContent = t('servers');
    document.querySelector('[data-view="settings"] span').textContent = t('settings');
    document.querySelector('[data-view="profile"] span').textContent = t('profile');
    
    if(state.settings?.language === 'Arabic') {
        document.body.setAttribute('dir', 'rtl');
        document.querySelector('.sidebar').style.borderRight = 'none';
        document.querySelector('.sidebar').style.borderLeft = '1px solid #1e3a8a';
    } else {
        document.body.setAttribute('dir', 'ltr');
        document.querySelector('.sidebar').style.borderLeft = 'none';
        document.querySelector('.sidebar').style.borderRight = '1px solid #1e3a8a';
    }
}

// --- State Management ---
const API_URL = 'https://cool-brooms-try.loca.lt/api';

async function syncState() {
    try {
        const usersRes = await fetch(`${API_URL}/users`);
        if (!usersRes.ok) throw new Error('Users fetch failed');
        const users = await usersRes.json();
        
        const requestsRes = await fetch(`${API_URL}/friend-requests`);
        if (!requestsRes.ok) throw new Error('Requests fetch failed');
        const requests = await requestsRes.json();

        const gamesRes = await fetch(`${API_URL}/games`);
        if (!gamesRes.ok) throw new Error('Games fetch failed');
        const games = await gamesRes.json();

        const msgsRes = await fetch(`${API_URL}/messages`);
        const messages = await msgsRes.json();

        state.users = users;
        state.friendRequests = requests;
        state.messages = messages;
        
        if (games.length > 0) {
            state.games = games;
        } else if (state.games.length === 0) {
            state.games = getInitialState().games;
            for (const g of state.games) {
                await fetch(`${API_URL}/games`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(g)
                });
            }
        }

        if (state.currentUser) {
            const freshMe = users.find(u => u.id === state.currentUser.id);
            if (freshMe) state.currentUser = freshMe;
        }
        
        saveState();
        updateHeader();

        // Only re-render if we are in a view that needs fresh data (Community, Friends, Leaderboard)
        const activeItem = document.querySelector('.nav-item.active');
        if (activeItem) {
            const view = activeItem.getAttribute('data-view');
            if (['players', 'friends', 'leaderboard'].includes(view)) {
                window.renderView(view);
            }
        }
        
        // If chat is open, refresh messages
        const chatHeader = document.querySelector('#modal-body h3');
        if (chatHeader && chatHeader.textContent.includes('Chat with')) {
             const fid = window.currentChatPartnerId;
             if (fid) refreshChatUI(fid);
        }

    } catch (e) {
        console.error("Failed to sync with server:", e);
    }
}

async function syncUser(user = state.currentUser) {
    if (!user) return;
    try {
        await fetch(`${API_URL}/users/${user.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(user)
        });
    } catch (e) {
        console.error("Failed to sync user:", e);
    }
}

// Initial state still uses some local structure for static data (games, etc)
// but users and community data will be pulled from server.
function getInitialState() {
    return {
        users: [], // Will be filled from server
        games: initialDb.games.map(g => ({
            ...g,
            platforms: g.platforms || ['PC', 'PS5', 'Xbox'],
            reviews: initialDb.reviews ? initialDb.reviews.filter(r => r.gameId === g.id) : [],
            achievements: initialDb.achievements ? initialDb.achievements.filter(a => a.gameId === g.id) : [],
            gameLeaderboard: initialDb.leaderboard.filter(l => l.gameId === g.id)
        })),
        developers: initialDb.developers,
        servers: initialDb.servers,
        purchases: initialDb.purchases,
        messages: [],
        friendRequests: [], // From server
        loggedInUserIds: [],
        currentUser: null,
        settings: {
            theme: 'Light Theme',
            language: 'English'
        }
    };
}

let state = JSON.parse(localStorage.getItem('gaming_platform_state')) || getInitialState();
syncState(); // Fetch latest from server on load

// Migration: Force Sync from DB on load
state.users.forEach(u => { 
    if (!u.unlockedAchievements || u.unlockedAchievements.length === 0) {
        u.unlockedAchievements = initialDb.userAchievements ? initialDb.userAchievements.filter(ua => ua.userId === u.id).map(ua => ({
            achievementId: ua.achievementId,
            gameId: initialDb.achievements.find(a => a.id === ua.achievementId)?.gameId
        })) : [];
    }

    const userLB = state.games.flatMap(g => g.gameLeaderboard || []).filter(l => l.userId === u.id);
    const dbScore = userLB.reduce((sum, l) => sum + l.score, 0);
    const achScore = state.games.flatMap(g => g.achievements).filter(a => u.unlockedAchievements?.some(ua => ua.achievementId === a.id)).reduce((sum, a) => sum + a.points, 0);
    u.totalScore = dbScore + achScore;

    if (!u.friends || u.friends.length === 0) {
        const dbFriends = initialDb.friends ? initialDb.friends.filter(f => f.userId === u.id || f.friendId === u.id).map(f => f.userId === u.id ? f.friendId : f.userId) : [];
        u.friends = [...new Set(dbFriends)];
    }

    if (!u.notifications) u.notifications = [];
    if (!u.lastActive) {
        // Mock random last active time for existing users (between now and 2 days ago)
        u.lastActive = new Date(new Date().getTime() - Math.random() * 48 * 60 * 60 * 1000).getTime();
    }
});
if (!state.messages || state.messages.length === 0) {
    state.messages = initialDb.messages ? initialDb.messages.map(m => ({ from: m.senderId, to: m.receiverId, text: m.messageText, date: m.sentDate, read: false })) : [];
} else {
    state.messages.forEach(m => { if(typeof m.read === 'undefined') m.read = true; });
}
if(!state.loggedInUserIds) state.loggedInUserIds = [];
if(state.currentUser && !state.loggedInUserIds.includes(state.currentUser.id)) {
    state.loggedInUserIds.push(state.currentUser.id);
}
if(!state.settings) state.settings = { theme: 'Light Theme', language: 'English' };
state.games.forEach(g => {
    if(!g.achievements || g.achievements.length === 0) {
        g.achievements = initialDb.achievements ? initialDb.achievements.filter(a => a.gameId === g.id) : [];
    }
});

function saveState() {
    localStorage.setItem('gaming_platform_state', JSON.stringify(state));
}

// Activity Tracker (Heartbeat)
setInterval(async () => {
    if (state.currentUser) {
        try {
            const res = await fetch(`${API_URL}/users/${state.currentUser.id}/heartbeat`, { method: 'PUT' });
            if (res.ok) {
                const data = await res.json();
                state.currentUser.lastActive = data.lastActive;
                saveState();
            }
        } catch (e) {}
    }
}, 5000); // Faster heartbeat for better status accuracy

// Periodic Sync to get messages and status updates from others
setInterval(() => {
    syncState();
}, 8000);

function timeAgo(timestamp) {
    if(!timestamp) return "Offline";
    const isAr = state.settings && state.settings.language === 'Arabic';
    const seconds = Math.floor((new Date().getTime() - timestamp) / 1000);
    
    if (seconds < 60) {
        const s = Math.max(1, seconds);
        return isAr ? `منذ ${s} ثانية` : `${s}s ago`;
    }
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return isAr ? `منذ ${minutes} دقيقة` : `${minutes}m ago`;
    
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return isAr ? `منذ ${hours} ساعة` : `${hours}h ago`;
    
    const days = Math.floor(hours / 24);
    if (days < 7) return isAr ? `منذ ${days} يوم` : `${days}d ago`;
    
    const weeks = Math.floor(days / 7);
    if (days < 30) return isAr ? `منذ ${weeks} أسبوع` : `${weeks}w ago`;
    
    const months = Math.floor(days / 30);
    if (days < 365) return isAr ? `منذ ${months} شهر` : `${months}mo ago`;
    
    const years = Math.floor(days / 365);
    return isAr ? `منذ ${years} سنة` : `${years}y ago`;
}

window.resetAppState = () => {
    if (confirm(t('reset_data') + '?')) {
        localStorage.removeItem('gaming_platform_state');
        location.reload();
    }
};

function applySettings() {
    if (state.settings.theme === 'Dark Theme' || state.settings.theme === 'الوضع الداكن') {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
    updateNavTranslations();
}

// --- UI Elements ---
const mainView = document.getElementById('main-view');
const navItems = document.querySelectorAll('.nav-item');
const authOverlay = document.getElementById('auth-overlay');
const walletBalanceEl = document.getElementById('wallet-balance');
const userNameEl = document.getElementById('user-name');
const userAvatarEl = document.getElementById('user-avatar');
const userProfileBtn = document.getElementById('user-profile-btn');
const modalOverlay = document.getElementById('modal-overlay');
const modalBody = document.getElementById('modal-body');
const logoLink = document.getElementById('logo-link');
const notificationBtn = document.getElementById('notification-btn');
const walletBtn = document.getElementById('wallet-btn');
const badgeEl = document.querySelector('.badge');

// --- Auth Logic ---
function initAuth() {
    const showSignup = document.getElementById('show-signup');
    const showLogin = document.getElementById('show-login');
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');

    if(showSignup) showSignup.onclick = () => { clearAuthInputs(); loginForm.style.display = 'none'; signupForm.style.display = 'block'; };
    if(showLogin) showLogin.onclick = () => { clearAuthInputs(); loginForm.style.display = 'block'; signupForm.style.display = 'none'; };

    const loginBtn = document.getElementById('do-login');
    if(loginBtn) loginBtn.onclick = async () => {
        const id = document.getElementById('login-identifier').value;
        const pass = document.getElementById('login-password').value;
        
        try {
            const res = await fetch(`${API_URL}/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ identifier: id, password: pass })
            });
            const user = await res.json();
            if (res.ok) login(user); else alert(user.error || 'Invalid credentials');
        } catch (e) {
            alert('Server is offline. Please start server.js');
        }
    };

    const signupBtn = document.getElementById('do-signup');
    if(signupBtn) signupBtn.onclick = async () => {
        const newUser = { 
            firstName: document.getElementById('reg-fname').value, 
            lastName: document.getElementById('reg-lname').value, 
            username: document.getElementById('reg-nick').value, 
            email: document.getElementById('reg-email').value, 
            phone: document.getElementById('reg-phone').value, 
            country: document.getElementById('reg-country').value, 
            password: document.getElementById('reg-pass').value, 
            server: document.getElementById('reg-server').value, 
            wallet: 1000, 
            friends: [], 
            purchasedGames: [], 
            unlockedAchievements: [], 
            notifications: [], 
            totalScore: 0, 
            joinDate: new Date().toISOString().split('T')[0] 
        };

        try {
            const res = await fetch(`${API_URL}/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(newUser)
            });
            const data = await res.json();
            if (res.ok) {
                await syncState();
                login(data);
            } else alert(data.error);
        } catch (e) {
            alert('Server is offline');
        }
    };
}

function clearAuthInputs() { authOverlay.querySelectorAll('input').forEach(i => i.value = ''); }

function login(user) {
    user.lastActive = new Date().getTime();
    state.currentUser = user;
    if(!state.loggedInUserIds.includes(user.id)) {
        state.loggedInUserIds.push(user.id);
    }
    saveState();
    authOverlay.classList.remove('active');
    updateHeader();
    applySettings();
    window.renderView('dashboard');
}

function updateHeader() {
    if (state.currentUser) {
        walletBalanceEl.textContent = `$${state.currentUser.wallet.toFixed(2)}`;
        userNameEl.textContent = state.currentUser.username;
        userAvatarEl.textContent = state.currentUser.username.substring(0, 2).toUpperCase();
        
        const unreadCount = state.currentUser.notifications.filter(n => !n.read).length;
        badgeEl.textContent = unreadCount > 0 ? unreadCount : '';
        badgeEl.style.display = unreadCount > 0 ? 'flex' : 'none';

        // Set initial lastSeenRank if missing
        if(!state.currentUser.lastSeenRank) {
            state.currentUser.lastSeenRank = getRank();
            saveState();
        }
        updateSidebarBadges();
    }
}

function updateSidebarBadges() {
    if (!state.currentUser) return;
    
    // 1. Friends Badge (Unread messages)
    const unreadMsgs = state.messages.filter(m => m.to === state.currentUser.id && !m.read);
    const friendsItem = document.querySelector('[data-view="friends"]');
    if (friendsItem) updateNavBadge(friendsItem, unreadMsgs.length > 0);

    // 2. Community Badge (Pending requests or new friend acceptance)
    const pendingReqs = state.friendRequests.filter(r => r.to === state.currentUser.id).length > 0;
    const commNotifs = state.currentUser.notifications.some(n => !n.read && n.type === 'community');
    const commItem = document.querySelector('[data-view="players"]');
    if (commItem) updateNavBadge(commItem, pendingReqs || commNotifs);

    // 3. Leaderboard Badge (Rank change)
    const currentRank = getRank();
    const rankChanged = state.currentUser.lastSeenRank && state.currentUser.lastSeenRank !== currentRank;
    const lbItem = document.querySelector('[data-view="leaderboard"]');
    if (lbItem) updateNavBadge(lbItem, rankChanged);
}

function updateNavBadge(navElement, show) {
    let badge = navElement.querySelector('.nav-badge');
    if (show && !badge) {
        badge = document.createElement('span');
        badge.className = 'nav-badge';
        badge.style.cssText = 'width:8px; height:8px; background:#ef4444; border-radius:50%; margin-left:auto; display:inline-block;';
        navElement.appendChild(badge);
    } else if (!show && badge) {
        badge.remove();
    }
}

// --- Header Interactions ---
if (walletBtn) walletBtn.onclick = () => {
    showModal(`
        <h2>${t('wallet')}</h2>
        <p>Current Balance: <strong>$${state.currentUser.wallet.toFixed(2)}</strong></p>
        <div class="form-group" style="margin-top:16px;">
            <label>Amount ($)</label>
            <input type="number" id="fund-amount" placeholder="e.g. 50">
        </div>
        <button class="btn btn-primary w-100" style="margin-top:16px;" onclick="window.addFunds()">Add Funds</button>
    `);
};

window.addFunds = async () => {
    const amount = parseFloat(document.getElementById('fund-amount').value);
    if (!isNaN(amount) && amount > 0) {
        state.currentUser.wallet += amount;
        await syncUser();
        saveState(); updateHeader(); closeModal();
        if(document.querySelector('.view-panel').innerHTML.includes(t('welcome'))) window.renderView('dashboard');
    }
};

if (notificationBtn) notificationBtn.onclick = () => {
    const notifs = state.currentUser.notifications || [];
    showModal(`
        <div style="padding:10px;">
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
                <h3 style="margin:0;">Notifications</h3>
                <button class="btn btn-outline btn-sm" onclick="window.markAllRead()">Mark all as read</button>
            </div>
            <div style="display:flex; flex-direction:column; gap:10px; max-height:400px; overflow-y:auto;">
                ${notifs.length === 0 ? '<p style="text-align:center; color:var(--text-muted); padding:20px 0;">No notifications.</p>' : 
                  notifs.map((n, i) => `
                    <div class="card" style="display:flex; justify-content:space-between; align-items:center; padding:12px; ${!n.read ? 'border-left:4px solid var(--primary-blue);' : ''}">
                        <div>
                            <div style="font-size:14px; font-weight:500;">${n.text}</div>
                            <div style="font-size:11px; color:var(--text-muted); margin-top:4px;">${new Date(n.date).toLocaleString()}</div>
                        </div>
                        ${!n.read ? `<button class="btn btn-primary btn-sm" onclick="window.readNotif(${i})">Mark Read</button>` : ''}
                    </div>
                `).join('')}
            </div>
        </div>
    `);
};

window.markAllRead = () => { state.currentUser.notifications.forEach(n => n.read = true); saveState(); updateHeader(); closeModal(); };
window.readNotif = (idx) => { state.currentUser.notifications[idx].read = true; saveState(); updateHeader(); closeModal(); };

function addNotification(userId, text, type = 'general') {
    const user = state.users.find(u => u.id === userId);
    if(user) {
        if(!user.notifications) user.notifications = [];
        user.notifications.unshift({ text, date: new Date().toISOString(), read: false, type });
        saveState();
        if(state.currentUser && state.currentUser.id === userId) updateHeader();
    }
}

// --- Navigation ---
if(logoLink) logoLink.onclick = () => window.renderView('dashboard');
if(userProfileBtn) userProfileBtn.onclick = () => window.renderView('profile');

navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        const view = item.getAttribute('data-view');
        navItems.forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        window.renderView(view);
    });
});

window.renderView = (view, extraData = null) => {
    mainView.innerHTML = '';
    const panel = document.createElement('div');
    panel.className = 'view-panel fade-in';
    mainView.appendChild(panel);

    switch(view) {
        case 'dashboard': renderDashboard(panel); break;
        case 'store': renderStore(panel); break;
        case 'my-games': renderMyGames(panel); break;
        case 'players': renderPlayers(panel); break;
        case 'friends': renderFriends(panel); break;
        case 'leaderboard': renderLeaderboard(panel, extraData); break;
        case 'servers': renderServers(panel); break;
        case 'profile': renderProfile(panel); break;
        case 'settings': renderSettings(panel); break;
        default: panel.innerHTML = `<h1>${view}</h1><p>Work in progress...</p>`;
    }
    lucide.createIcons();
};

// --- Dashboard View ---
function renderDashboard(container) {
    const totalScore = state.currentUser.totalScore || 0;
    container.innerHTML = `
        <h1 class="page-title">${t('welcome')}, ${state.currentUser.username}</h1>
        <div class="stats-grid">
            <div class="stat-card"><span class="stat-label">${t('total_points')}</span><span class="stat-value">${totalScore} XP</span></div>
            <div class="stat-card"><span class="stat-label">${t('games_owned')}</span><span class="stat-value">${state.currentUser.purchasedGames.length}</span></div>
            <div class="stat-card"><span class="stat-label">${t('wallet')}</span><span class="stat-value">$${state.currentUser.wallet.toFixed(2)}</span></div>
            <div class="stat-card"><span class="stat-label">${t('global_rank')}</span><span class="stat-value">#${getRank()}</span></div>
        </div>
        <div style="margin-top:32px; display:grid; grid-template-columns: 2fr 1fr; gap:24px;">
            <div class="card">
                <h3>${t('recommended')}</h3>
                <div style="display:flex; gap:16px; margin-top:16px; overflow-x:auto; padding-bottom:10px;">
                    ${state.games.slice(0, 3).map(g => `
                        <div class="game-card-mini" onclick="window.renderView('store')" style="cursor:pointer; min-width:120px;">
                            <img src="${g.image}" style="width:100%; border-radius:8px;">
                            <div style="font-weight:600; font-size:12px; margin-top:8px;">${g.name}</div>
                        </div>
                    `).join('')}
                </div>
            </div>
            <div class="card">
                <h3>${t('latest_activity')}</h3>
                <div style="display:flex; flex-direction:column; gap:12px; margin-top:16px;">
                    <div class="stat-card" style="padding:10px; border:1px solid #f1f5f9;">
                        <div style="font-weight:600; font-size:14px;">Achievement Unlocked</div>
                        <div style="font-size:11px; color:var(--text-muted);">You earned 'First Steps'</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function getRank() {
    const sorted = [...state.users].sort((a,b) => (b.totalScore || 0) - (a.totalScore || 0));
    return sorted.findIndex(u => u.id === state.currentUser.id) + 1;
}

// --- Store View ---
function renderStore(container) {
    let filteredGames = [...state.games];
    const renderContent = () => {
        container.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
                <h1 class="page-title" style="margin:0;">${t('game_store')}</h1>
                <div style="display:flex; gap:12px; align-items:center;">
                    <div class="filter-group" style="width:300px; margin:0;">
                        <i data-lucide="search" style="width:16px;"></i>
                        <input type="text" id="game-search" placeholder="${t('search_games')}">
                    </div>
                    <button class="btn btn-primary" onclick="window.showAddGameModal()"><i data-lucide="plus"></i> ${t('add_game')}</button>
                </div>
            </div>
            
            <div class="filters-bar" style="margin-bottom:24px;">
                <div style="display:flex; gap:8px;">
                    <button class="btn btn-outline btn-sm filter-tab active" data-cat="all">All</button>
                    ${initialDb.categories.map(c => `<button class="btn btn-outline btn-sm filter-tab" data-cat="${c.id}">${c.name}</button>`).join('')}
                </div>
            </div>

            <div class="games-grid">
                ${filteredGames.map(game => `
                    <div class="game-card">
                        <img src="${game.image}" class="game-image">
                        <div class="game-info">
                            <div style="display:flex; justify-content:space-between;">
                                <div class="game-name">${game.name}</div>
                                <span style="font-weight:700; color:var(--primary-blue);">$${game.price}</span>
                            </div>
                            <div class="game-meta" style="font-size:11px;">
                                ${initialDb.categories.find(c => c.id == game.categoryId)?.name} | ${initialDb.developers.find(d => d.id == game.developerId)?.name}
                            </div>
                            <div class="game-actions" style="margin-top:12px;">
                                ${state.currentUser.purchasedGames.includes(game.id) 
                                    ? `<button class="btn btn-outline w-100" disabled>${t('purchased')}</button>`
                                    : `<button class="btn btn-primary w-100" onclick="window.showPurchaseModal(${game.id})">${t('buy_now')}</button>`
                                }
                                <button class="btn btn-outline" onclick="window.showAddGameModal(${game.id})"><i data-lucide="settings" style="width:14px;"></i></button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        document.querySelectorAll('.filter-tab').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.filter-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const cat = btn.getAttribute('data-cat');
                filteredGames = state.games.filter(g => cat === 'all' || g.categoryId == cat);
                renderContent();
            };
        });
        const search = document.getElementById('game-search');
        if(search) search.oninput = () => {
            const query = search.value.toLowerCase();
            const activeCat = document.querySelector('.filter-tab.active').getAttribute('data-cat');
            filteredGames = state.games.filter(g => g.name.toLowerCase().includes(query) && (activeCat === 'all' || g.categoryId == activeCat));
            renderContent(); document.getElementById('game-search').focus();
        };
        lucide.createIcons();
    };
    renderContent();
}

window.showPurchaseModal = (gameId) => {
    const game = state.games.find(g => g.id == gameId);
    showModal(`
        <h2>Purchase ${game.name}</h2>
        <div class="form-group" style="margin-top:16px;">
            <label>Select Platform</label>
            <select id="buy-platform">${game.platforms.map(p => `<option>${p}</option>`).join('')}</select>
        </div>
        <div style="margin-top:20px; padding:12px; background:var(--bg-color); border-radius:8px;">
            <div style="display:flex; justify-content:space-between;"><span>Price:</span><strong>$${game.price}</strong></div>
            <div style="display:flex; justify-content:space-between; margin-top:8px;"><span>Your Wallet:</span><strong>$${state.currentUser.wallet.toFixed(2)}</strong></div>
        </div>
        <button class="btn btn-primary w-100" style="margin-top:20px;" onclick="window.completePurchase(${gameId})">Confirm Purchase</button>
    `);
};

window.completePurchase = async (gameId) => {
    const game = state.games.find(g => g.id == gameId);
    if(state.currentUser.wallet >= game.price) {
        state.currentUser.wallet -= game.price;
        state.currentUser.purchasedGames.push(gameId);
        await syncUser();
        saveState(); updateHeader(); closeModal(); window.renderView('store');
    } else { alert('Insufficient funds!'); }
};

window.showAddGameModal = (gameId = null) => {
    const game = gameId ? state.games.find(g => g.id == gameId) : null;
    const dev = game ? state.developers.find(d => d.id == game.developerId) : null;
    showModal(`
        <h2>${game ? 'Edit Game' : 'Add New Game'}</h2>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:20px; text-align:left;">
            <div>
                <div class="form-group"><label>Game Name</label><input type="text" id="new-game-name" value="${game ? game.name : ''}"></div>
                <div class="form-group"><label>Price ($)</label><input type="number" id="new-game-price" value="${game ? game.price : ''}"></div>
                <div class="form-group"><label>Image URL</label><input type="text" id="new-game-image" value="${game ? game.image : '/images/cod.png'}"></div>
                <div class="form-group"><label>Developer Name</label><input type="text" id="new-game-dev" value="${dev ? dev.name : ''}"></div>
                <div class="form-group"><label>Category</label><select id="new-game-cat">${initialDb.categories.map(c => `<option value="${c.id}" ${game && game.categoryId == c.id ? 'selected' : ''}>${c.name}</option>`).join('')}</select></div>
            </div>
            <div>
                <label style="font-weight:600; display:block; margin-bottom:8px;">Achievements</label>
                <div id="ach-list" style="max-height:200px; overflow-y:auto; border:1px solid #e2e8f0; border-radius:8px; padding:10px; margin-bottom:12px; background:var(--bg-color);">
                    ${game && game.achievements && game.achievements.length > 0 ? game.achievements.map((a, idx) => `
                        <div class="card" style="margin-bottom:8px; padding:8px; font-size:12px; display:flex; justify-content:space-between; align-items:center;">
                            <div><strong>${a.achievementName}</strong><span style="color:var(--primary-blue); font-weight:700;"> (${a.points} pts)</span></div>
                            <button class="btn btn-outline btn-sm" style="color:red; border-color:red; padding:4px 8px;" onclick="window.remAch(${gameId}, ${idx})">Remove</button>
                        </div>
                    `).join('') : '<p style="color:var(--text-muted); font-size:12px;">No achievements yet.</p>'}
                </div>
                <div style="background:var(--bg-color); padding:12px; border-radius:8px;">
                    <input type="text" id="ach-name" placeholder="Achievement Name" class="form-group" style="width:100%; margin-bottom:8px;">
                    <input type="number" id="ach-pts" placeholder="Points (e.g. 10)" class="form-group" style="width:100%; margin-bottom:12px;">
                    <button class="btn btn-outline btn-sm w-100" onclick="window.addAch(${gameId})">+ Add Achievement</button>
                </div>
                ${game ? `<button class="btn btn-outline w-100" style="margin-top:20px; color:red; border-color:red;" onclick="window.deleteGame(${gameId})">Delete Entire Game</button>` : ''}
            </div>
        </div>
        <div style="display:flex; gap:12px; margin-top:20px;">
            <button class="btn btn-primary w-100" onclick="window.saveGame(${gameId})">Save Changes</button>
            <button class="btn btn-outline" style="width:150px;" onclick="window.closeModal()">Cancel</button>
        </div>
    `);
};

window.addAch = (gameId) => {
    const name = document.getElementById('ach-name').value;
    const pts = parseInt(document.getElementById('ach-pts').value);
    if (!name || isNaN(pts)) return;
    if(gameId) {
        const game = state.games.find(g => g.id == gameId);
        if(!game.achievements) game.achievements = [];
        game.achievements.push({ id: Date.now(), achievementName: name, points: pts, achievementDescription: 'Custom achievement.' });
        saveState(); window.showAddGameModal(gameId);
    } else { alert('Please save the game first before adding achievements.'); }
};

window.remAch = (gameId, idx) => { const game = state.games.find(g => g.id == gameId); game.achievements.splice(idx, 1); saveState(); window.showAddGameModal(gameId); };

window.saveGame = async (gameId = null) => {
    const devName = document.getElementById('new-game-dev').value;
    if(!devName || !document.getElementById('new-game-name').value) { alert("Name and Developer are required"); return; }
    let dev = state.developers.find(d => d.name === devName);
    if (!dev) { dev = { id: state.developers.length + 1, name: devName, country: 'Unknown' }; state.developers.push(dev); }
    const data = { name: document.getElementById('new-game-name').value, price: parseFloat(document.getElementById('new-game-price').value), image: document.getElementById('new-game-image').value, developerId: dev.id, categoryId: parseInt(document.getElementById('new-game-cat').value) };
    
    try {
        if (gameId) { 
            await fetch(`${API_URL}/games/${gameId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });
        } else { 
            await fetch(`${API_URL}/games`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...data, description: 'Newly added game to the platform.', platforms: ['PC'], reviews: [], achievements: [] })
            });
        }
        await syncState();
        closeModal(); window.renderView('store');
    } catch (e) { alert('Failed to save game'); }
};

window.deleteGame = async (id) => { 
    if(confirm('Are you absolutely sure you want to delete this game?')) { 
        try {
            await fetch(`${API_URL}/games/${id}`, { method: 'DELETE' });
            await syncState();
            closeModal(); window.renderView('store'); 
        } catch (e) { alert('Failed to delete'); }
    } 
};

// --- Leaderboard View ---
function renderLeaderboard(container, gameId = null) {
    // Clear rank badge
    if (state.currentUser && !gameId) {
        state.currentUser.lastSeenRank = getRank();
        saveState();
        updateSidebarBadges();
    }

    let title = t('leaderboard');
    let usersList = [];
    if (gameId) {
        const game = state.games.find(g => g.id == gameId);
        title = `${game.name} Leaderboard`;
        usersList = state.users.map(u => {
            const entry = game.gameLeaderboard?.find(l => l.userId === u.id);
            const achScore = game.achievements.filter(a => u.unlockedAchievements?.some(ua => ua.gameId == gameId && ua.achievementId == a.id)).reduce((sum, a) => sum + a.points, 0);
            return { ...u, score: (entry ? entry.score : 0) + achScore };
        }).sort((a,b) => b.score - a.score);
    } else {
        usersList = state.users.map(u => ({ ...u, score: u.totalScore || 0 })).sort((a,b) => b.score - a.score);
    }
    container.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
            <h1 class="page-title" style="margin:0;">${title}</h1>
            <div style="display:flex; gap:12px; align-items:center;">
                <label style="font-weight:600;">${t('rank_by')}</label>
                <select id="lb-select" style="padding:8px; border-radius:8px; border:1px solid #f1f5f9; background:var(--bg-color); color:var(--text-main); font-size:14px; font-weight:500;">
                    <option value="global">${t('overall_xp')}</option>
                    ${state.games.map(g => `<option value="${g.id}" ${gameId == g.id ? 'selected' : ''}>${g.name}</option>`).join('')}
                </select>
            </div>
        </div>
        <div class="card" style="padding:0; overflow:hidden;">
            <table style="width:100%; border-collapse:collapse;">
                <thead style="background:var(--bg-color);">
                    <tr style="text-align:left; border-bottom:2px solid #e2e8f0;">
                        <th style="padding:16px;">Rank</th><th style="padding:16px;">${t('player')}</th><th style="padding:16px;">${t('points')}</th><th style="padding:16px;">${t('country')}</th>
                    </tr>
                </thead>
                <tbody>
                    ${usersList.map((u, idx) => `
                        <tr style="border-bottom:1px solid #f1f5f9; ${u.id === state.currentUser.id ? 'background:var(--light-blue);' : ''}">
                            <td style="padding:16px; font-weight:800; font-size:16px;">#${idx + 1}</td>
                            <td style="padding:16px;"><div style="display:flex; align-items:center; gap:12px;"><div class="avatar" style="width:36px; height:36px; font-size:14px;">${u.username.substring(0,2).toUpperCase()}</div><span style="font-weight:600;">${u.username}</span></div></td>
                            <td style="padding:16px; font-weight:800; color:var(--primary-blue); font-size:16px;">${u.score}</td>
                            <td style="padding:16px; color:var(--text-muted);">${u.country}</td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
        </div>
    `;
    document.getElementById('lb-select').onchange = (e) => { const val = e.target.value; window.renderView('leaderboard', val === 'global' ? null : val); };
}

// --- Players (Community) View ---
function renderPlayers(container) {
    // Clear community notification badges
    if (state.currentUser) {
        state.currentUser.notifications.forEach(n => { if (n.type === 'community') n.read = true; });
        saveState();
        updateSidebarBadges();
    }

    container.innerHTML = `
        <h1 class="page-title">${t('community')}</h1>
        <div class="filters-bar" style="margin-bottom:24px;">
            <div class="filter-group" style="width:100%; max-width:400px; margin:0;">
                <i data-lucide="search" style="width:16px;"></i><input type="text" id="player-search" placeholder="${t('find_players')}">
            </div>
        </div>
        <div id="p-list" class="data-grid" style="grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));"></div>
    `;
    const list = document.getElementById('p-list');
    const search = document.getElementById('player-search');

    const update = () => {
        const q = search.value.toLowerCase();
        const sortedUsers = [...state.users].sort((a, b) => {
            const aReq = state.friendRequests.some(r => (r.to === state.currentUser.id && r.from === a.id) || (r.from === state.currentUser.id && r.to === a.id));
            const bReq = state.friendRequests.some(r => (r.to === state.currentUser.id && r.from === b.id) || (r.from === state.currentUser.id && r.to === b.id));
            if(aReq && !bReq) return -1;
            if(!aReq && bReq) return 1;
            return 0;
        });

        const filtered = sortedUsers.filter(u => u.username.toLowerCase().includes(q));

        list.innerHTML = filtered.map(u => {
            const isMe = u.id === state.currentUser.id;
            const isFriend = state.currentUser.friends.includes(u.id);
            const hasSentRequest = state.friendRequests.some(r => r.from === state.currentUser.id && r.to === u.id);
            const hasPendingRequest = state.friendRequests.some(r => r.to === state.currentUser.id && r.from === u.id);

            return `
                <div class="card" style="display:flex; flex-direction:column; align-items:center; text-align:center; gap:12px; position:relative; ${hasPendingRequest ? 'border:2px solid var(--primary-blue);' : ''}">
                    ${hasPendingRequest ? '<div style="position:absolute; top:-10px; right:-10px; background:var(--primary-blue); color:white; font-size:10px; padding:4px 8px; border-radius:12px; font-weight:bold;">New Request</div>' : ''}
                    <div class="avatar" style="width:70px; height:70px; font-size:28px; margin-bottom:8px;">${u.username.substring(0,2).toUpperCase()}</div>
                    <div style="margin-bottom:12px;">
                        <div style="font-weight:800; font-size:18px;">${u.username}</div>
                        <div style="font-size:13px; color:var(--text-muted);">${u.country}</div>
                        <div style="font-size:14px; font-weight:800; color:var(--primary-blue); margin-top:8px; background:var(--light-blue); padding:4px 12px; border-radius:16px; display:inline-block;">${u.totalScore || 0} XP</div>
                    </div>
                    <div style="width:100%;">
                        ${isMe ? `<button class="btn btn-outline w-100" disabled>${t('this_is_you')}</button>` : 
                          isFriend ? `<button class="btn btn-outline w-100" onclick="window.openChat(${u.id})">${t('message')}</button>` : 
                          hasSentRequest ? `<button class="btn btn-outline w-100" disabled>${t('req_sent')}</button>` : 
                          hasPendingRequest ? `<button class="btn btn-primary w-100" onclick="window.acceptFriend(${u.id})">${t('accept_req')}</button>` : 
                          `<button class="btn btn-primary w-100" onclick="window.sendFriendRequest(${u.id})">${t('add_friend')}</button>`}
                    </div>
                </div>
            `;
        }).join('');
        lucide.createIcons();
    };
    search.oninput = () => { update(); search.focus(); };
    update();
}

window.sendFriendRequest = async (toId) => { 
    try {
        await fetch(`${API_URL}/friend-requests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ from: state.currentUser.id, to: toId })
        });
        await syncState();
        window.renderView('players'); 
    } catch (e) {
        alert('Server error');
    }
};

window.acceptFriend = async (fromId) => { 
    try {
        await fetch(`${API_URL}/friend-requests/accept`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ fromId, toId: state.currentUser.id })
        });
        await syncState();
        window.renderView('players'); 
    } catch (e) {
        alert('Server error');
    }
};

// --- Side Views (Friends, My Games, Servers) ---
function renderFriends(panel) {
    const friends = state.users.filter(u => state.currentUser.friends.includes(u.id));
    panel.innerHTML = `
        <h1 class="page-title">${t('friends_list')}</h1>
        <div class="data-grid">
            ${friends.map(f => {
                const hasUnread = state.messages.some(m => m.from === f.id && m.to === state.currentUser.id && !m.read);
                // Active if pinged within the last 15 seconds
                const isOnline = (new Date().getTime() - f.lastActive) < 15000; 
                
                const isAr = state.settings && state.settings.language === 'Arabic';
                const onlineText = isAr ? 'متصل الآن' : 'Online';
                const lastSeenPrefix = isAr ? 'آخر ظهور:' : 'Last seen:';
                
                const statusText = isOnline ? onlineText : `${lastSeenPrefix} ${timeAgo(f.lastActive)}`;
                const statusColor = isOnline ? '#22c55e' : 'var(--text-muted)';

                return `
                <div class="card" style="display:flex; justify-content:space-between; align-items:center; ${hasUnread ? 'border:2px solid var(--primary-blue);' : ''}">
                    <div style="display:flex; align-items:center; gap:12px;">
                        <div class="avatar" style="width:40px; height:40px; font-size:16px; position:relative;">
                            ${f.username.substring(0,2).toUpperCase()}
                            ${hasUnread ? '<span style="position:absolute; top:-2px; right:-2px; width:12px; height:12px; background:#ef4444; border-radius:50%; border:2px solid #fff;"></span>' : 
                              `<span style="position:absolute; bottom:-2px; right:-2px; width:10px; height:10px; background:${statusColor}; border-radius:50%; border:2px solid var(--bg-color);"></span>`}
                        </div>
                        <div>
                            <strong>${f.username}</strong>
                            <div style="font-size:12px; color:${hasUnread ? 'var(--primary-blue)' : statusColor}; font-weight:${hasUnread ? '700' : '400'}; display:flex; align-items:center; gap:4px;">
                                ${hasUnread ? 'New message!' : statusText}
                            </div>
                        </div>
                    </div>
                    <button class="btn btn-${hasUnread ? 'primary' : 'outline'} btn-sm" onclick="window.openChat(${f.id})">${t('message')}</button>
                </div>
            `}).join('')}
        </div>
        ${friends.length === 0 ? '<p style="color:var(--text-muted);">No friends found. Check the Community to add some!</p>' : ''}
    `;
}

function renderServers(panel) {
    panel.innerHTML = `<h1 class="page-title">${t('servers')}</h1><div class="data-grid">${state.servers.map(s => `<div class="card"><h3>${s.name}</h3><p>${s.region} | ${s.status}</p>${state.currentUser.server == s.id ? `<button class="btn btn-outline w-100" disabled>${t('connected')}</button>` : `<button class="btn btn-primary w-100" onclick="window.switchServer(${s.id})">${t('connect')}</button>`}</div>`).join('')}</div>`;
}

function renderMyGames(panel) {
    const myGames = state.games.filter(g => state.currentUser.purchasedGames.includes(g.id));
    const renderContent = () => {
        panel.innerHTML = `
            <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:24px;">
                <h1 class="page-title" style="margin:0;">${t('my_games')}</h1>
                <div class="filter-group" style="width:300px; margin:0;">
                    <i data-lucide="search" style="width:16px;"></i>
                    <input type="text" id="my-game-search" placeholder="${t('search_games')}">
                </div>
            </div>
            <div class="filters-bar" style="margin-bottom:24px;">
                <div style="display:flex; gap:8px;">
                    <button class="btn btn-outline btn-sm my-filter-tab active" data-cat="all">All</button>
                    ${initialDb.categories.map(c => `<button class="btn btn-outline btn-sm my-filter-tab" data-cat="${c.id}">${c.name}</button>`).join('')}
                </div>
            </div>
            <div class="games-grid">
                ${myGames.map(g => `<div class="game-card" style="cursor:pointer;" onclick="window.showGameDetails(${g.id})"><img src="${g.image}" class="game-image"><div class="game-info"><div class="game-name">${g.name}</div><div class="game-meta">Installed | Version ${g.version || '1.0'} | ${initialDb.categories.find(c => c.id == g.categoryId)?.name}</div></div></div>`).join('')}
            </div>
        `;

        document.querySelectorAll('.my-filter-tab').forEach(btn => {
            btn.onclick = () => {
                document.querySelectorAll('.my-filter-tab').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const cat = btn.getAttribute('data-cat');
                const filtered = state.games.filter(g => state.currentUser.purchasedGames.includes(g.id) && (cat === 'all' || g.categoryId == cat));
                updateGrid(filtered);
            };
        });

        const search = document.getElementById('my-game-search');
        if(search) search.oninput = () => {
            const query = search.value.toLowerCase();
            const activeCat = document.querySelector('.my-filter-tab.active').getAttribute('data-cat');
            const filtered = state.games.filter(g => state.currentUser.purchasedGames.includes(g.id) && g.name.toLowerCase().includes(query) && (activeCat === 'all' || g.categoryId == activeCat));
            updateGrid(filtered);
            document.getElementById('my-game-search').focus();
        };
        lucide.createIcons();
    };

    const updateGrid = (filtered) => {
        const grid = panel.querySelector('.games-grid');
        grid.innerHTML = filtered.map(g => `<div class="game-card" style="cursor:pointer;" onclick="window.showGameDetails(${g.id})"><img src="${g.image}" class="game-image"><div class="game-info"><div class="game-name">${g.name}</div><div class="game-meta">Installed | Version ${g.version || '1.0'} | ${initialDb.categories.find(c => c.id == g.categoryId)?.name}</div></div></div>`).join('');
    };

    renderContent();
}

// --- Profile & Settings Views ---
function renderProfile(container) {
    const user = state.currentUser;
    const friends = state.users.filter(u => user.friends.includes(u.id));
    const totalScore = user.totalScore || 0;

    container.innerHTML = `
        <h1 class="page-title">${t('my_profile')}</h1>
        <div style="display:flex; flex-direction:column; gap:24px;">
            <div class="card" style="display:flex; align-items:center; gap:32px; background: linear-gradient(135deg, var(--light-blue) 0%, var(--bg-color) 100%);">
                <div class="avatar" style="width:120px; height:120px; font-size:40px; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">${user.username.substring(0,2).toUpperCase()}</div>
                <div style="flex:1;">
                    <h2 style="font-size:32px; margin-bottom:8px;">${user.username}</h2>
                    <p style="color:var(--text-muted); font-size:16px;">${user.firstName} ${user.lastName} • ${user.country}</p>
                </div>
                <div style="text-align:right;">
                    <div style="font-size:14px; color:var(--text-muted); margin-bottom:4px;">${t('total_exp')}</div>
                    <div style="color:var(--primary-blue); font-weight:800; font-size:32px;">${totalScore} XP</div>
                </div>
            </div>
            <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
                <div class="card" style="position:relative;">
                    <button class="btn btn-outline btn-sm" style="position:absolute; top:16px; right:16px;" onclick="window.showEditProfileModal()"><i data-lucide="edit-3" style="width:14px;"></i> ${t('edit_profile')}</button>
                    <h3 style="margin-bottom:20px; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">${t('account_details')}</h3>
                    <div class="info-list" style="display:flex; flex-direction:column; gap:16px;">
                        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">${t('email')}</span><strong style="color:var(--text-main);">${user.email}</strong></div>
                        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">${t('phone')}</span><strong style="color:var(--text-main);">${user.phone}</strong></div>
                        <div style="display:flex; justify-content:space-between;"><span style="color:var(--text-muted);">${t('member_since')}</span><strong style="color:var(--text-main);">${user.joinDate}</strong></div>
                    </div>
                </div>
                <div class="card">
                    <h3 style="margin-bottom:20px; border-bottom:1px solid #f1f5f9; padding-bottom:10px;">${t('friends_list')} (${friends.length})</h3>
                    <div style="display:flex; flex-direction:column; gap:12px; max-height:200px; overflow-y:auto; padding-right:10px;">
                        ${friends.map(f => `
                            <div style="display:flex; align-items:center; justify-content:space-between; background:var(--bg-color); padding:10px 16px; border-radius:8px;">
                                <div style="display:flex; align-items:center; gap:12px;">
                                    <div class="avatar" style="width:32px; height:32px; font-size:12px;">${f.username.substring(0,2).toUpperCase()}</div>
                                    <div style="font-weight:600; font-size:14px;">${f.username}</div>
                                </div>
                                <button class="btn btn-outline btn-sm" onclick="window.openChat(${f.id})"><i data-lucide="message-square" style="width:14px;"></i> Chat</button>
                            </div>
                        `).join('')}
                        ${friends.length === 0 ? '<p style="color:var(--text-muted); text-align:center; padding:20px 0;">No friends added yet.</p>' : ''}
                    </div>
                </div>
            </div>
        </div>
    `;
    lucide.createIcons();
}

function renderSettings(container) {
    container.innerHTML = `
        <h1 class="page-title">${t('settings')}</h1>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:24px;">
            <div class="card">
                <h3 style="display:flex; align-items:center; gap:8px;"><i data-lucide="monitor" style="width:18px;"></i> ${t('app_settings')}</h3>
                <div class="form-group" style="margin-top:20px;">
                    <label>${t('theme')}</label>
                    <select id="setting-theme" class="form-control" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ccc; background:var(--bg-color); color:var(--text-main);" onchange="window.updateTheme()">
                        <option value="Light Theme" ${state.settings.theme === 'Light Theme' ? 'selected' : ''}>Light Theme</option>
                        <option value="Dark Theme" ${state.settings.theme === 'Dark Theme' ? 'selected' : ''}>Dark Theme (الوضع الداكن)</option>
                    </select>
                </div>
                <div class="form-group" style="margin-top:16px;">
                    <label>${t('language')}</label>
                    <select id="setting-lang" class="form-control" style="width:100%; padding:10px; border-radius:8px; border:1px solid #ccc; background:var(--bg-color); color:var(--text-main);" onchange="window.updateLang()">
                        <option value="English" ${state.settings.language === 'English' ? 'selected' : ''}>English</option>
                        <option value="Arabic" ${state.settings.language === 'Arabic' ? 'selected' : ''}>Arabic (العربية)</option>
                        <option disabled>French (قريبا)</option>
                    </select>
                </div>
                <div style="margin-top:24px; border-top:1px solid #f1f5f9; padding-top:20px;">
                    <button class="btn btn-outline w-100" style="display:flex; justify-content:center; gap:8px;" onclick="window.showSwitchAccountModal()">
                        <i data-lucide="users" style="width:16px;"></i> ${t('switch_account')}
                    </button>
                </div>
            </div>
            <div class="card" style="border: 1px solid #fee2e2; background: #fff5f5;">
                <h3 style="color:#ef4444; display:flex; align-items:center; gap:8px;"><i data-lucide="alert-triangle" style="width:18px;"></i> ${t('danger_zone')}</h3>
                <div style="display:flex; flex-direction:column; gap:16px; margin-top:20px;">
                    <button class="btn btn-outline" style="border-color:#ef4444; color:#ef4444; display:flex; justify-content:center; gap:8px;" onclick="window.logout()"><i data-lucide="log-out" style="width:16px;"></i> ${t('logout')}</button>
                    <button class="btn btn-primary" style="background:#dc2626; border-color:#dc2626; display:flex; justify-content:center; gap:8px;" onclick="window.deleteAccount()"><i data-lucide="user-x" style="width:16px;"></i> ${t('delete_account')}</button>
                    <button class="btn btn-outline" style="border-color:#fca5a5; color:#ef4444; display:flex; justify-content:center; gap:8px; font-size:12px; margin-top:12px;" onclick="window.resetAppState()"><i data-lucide="refresh-cw" style="width:14px;"></i> ${t('reset_data')}</button>
                </div>
            </div>
        </div>
    `;
    lucide.createIcons();
}

window.deleteAccount = () => {
    if(confirm('Are you ABSOLUTELY sure you want to completely delete your account? This cannot be undone! (هل أنت متأكد من حذف حسابك نهائياً؟)')) {
        // Remove from users list
        state.users = state.users.filter(u => u.id !== state.currentUser.id);
        // Remove from friends lists
        state.users.forEach(u => {
            if (u.friends) u.friends = u.friends.filter(fid => fid !== state.currentUser.id);
        });
        // Remove friend requests involving user
        state.friendRequests = state.friendRequests.filter(r => r.from !== state.currentUser.id && r.to !== state.currentUser.id);
        // Clear current user
        state.currentUser = null;
        saveState();
        location.reload();
    }
};

window.showEditProfileModal = () => {
    const u = state.currentUser;
    showModal(`
        <h2>${t('edit_profile')}</h2>
        <div style="display:grid; grid-template-columns: 1fr 1fr; gap:16px; margin-top:20px; text-align:left;">
            <div class="form-group"><label>First Name</label><input type="text" id="edit-fname" value="${u.firstName || ''}"></div>
            <div class="form-group"><label>Last Name</label><input type="text" id="edit-lname" value="${u.lastName || ''}"></div>
            <div class="form-group"><label>Username</label><input type="text" id="edit-user" value="${u.username}"></div>
            <div class="form-group"><label>Email</label><input type="email" id="edit-email" value="${u.email}"></div>
            <div class="form-group"><label>Phone</label><input type="text" id="edit-phone" value="${u.phone || ''}"></div>
            <div class="form-group"><label>Country</label><input type="text" id="edit-country" value="${u.country || ''}"></div>
            <div class="form-group" style="grid-column: span 2;"><label>Password</label><input type="text" id="edit-pass" value="${u.password}"></div>
        </div>
        <div style="display:flex; gap:12px; margin-top:24px;">
            <button class="btn btn-primary w-100" onclick="window.saveProfile()">Save Changes</button>
            <button class="btn btn-outline" style="width:150px;" onclick="window.closeModal()">Cancel</button>
        </div>
    `);
};

window.saveProfile = () => {
    const u = state.currentUser;
    const newUsername = document.getElementById('edit-user').value;
    const newEmail = document.getElementById('edit-email').value;

    if (newUsername !== u.username && state.users.some(x => x.username === newUsername)) {
        alert('Username is already taken by another account.'); return;
    }
    if (newEmail !== u.email && state.users.some(x => x.email === newEmail)) {
        alert('Email is already registered by another account.'); return;
    }

    u.firstName = document.getElementById('edit-fname').value;
    u.lastName = document.getElementById('edit-lname').value;
    u.username = newUsername;
    u.email = newEmail;
    u.phone = document.getElementById('edit-phone').value;
    u.country = document.getElementById('edit-country').value;
    u.password = document.getElementById('edit-pass').value;

    const idx = state.users.findIndex(x => x.id === u.id);
    if(idx !== -1) state.users[idx] = u;

    saveState();
    closeModal();
    updateHeader();
    window.renderView('profile');
};

window.showSwitchAccountModal = () => {
    const loggedInUsers = state.users.filter(u => state.loggedInUserIds.includes(u.id));
    showModal(`
        <h2>${t('switch_account')}</h2>
        <p style="color:var(--text-muted); margin-bottom:16px;">Select an account previously logged in on this device.</p>
        <div style="display:flex; flex-direction:column; gap:8px; max-height:300px; overflow-y:auto; padding-right:8px;">
            ${loggedInUsers.length > 0 ? loggedInUsers.map(u => `
                <div class="card" style="padding:12px; cursor:pointer; display:flex; align-items:center; gap:12px; border:1px solid ${state.currentUser.id === u.id ? 'var(--primary-blue)' : '#e2e8f0'};" onclick="window.switchAccountTo(${u.id})">
                    <div class="avatar" style="width:40px; height:40px; font-size:16px;">${u.username.substring(0,2).toUpperCase()}</div>
                    <div style="flex:1;">
                        <div style="font-weight:700;">${u.username}</div>
                        <div style="font-size:12px; color:var(--text-muted);">${u.email}</div>
                    </div>
                    ${state.currentUser.id === u.id ? '<span class="badge" style="position:static; width:auto; height:auto; padding:2px 8px; border-radius:12px; background:var(--primary-blue); color:white; font-size:10px;">Current</span>' : ''}
                </div>
            `).join('') : `<p style="text-align:center; color:var(--text-muted); padding:20px;">No other accounts found on this device.</p>`}
        </div>
        <div style="margin-top:16px; border-top:1px solid #f1f5f9; padding-top:16px;">
             <button class="btn btn-primary w-100" onclick="window.logout()">${t('logout')}</button>
        </div>
        <button class="btn btn-outline w-100" style="margin-top:12px;" onclick="window.closeModal()">Cancel</button>
    `);
};

window.switchAccountTo = (userId) => {
    // Make sure current user's lastActive is marked accurately before leaving
    // Subtracting 15s to bypass the 15s grace period and make them instantly "offline" to the new user
    if(state.currentUser) {
        state.currentUser.lastActive = new Date().getTime() - 15000; 
        const idx = state.users.findIndex(u => u.id === state.currentUser.id);
        if(idx > -1) state.users[idx].lastActive = state.currentUser.lastActive;
    }

    const user = state.users.find(u => u.id === userId);
    if(user) {
        state.currentUser = user;
        saveState();
        closeModal();
        updateHeader();
        applySettings();
        window.renderView('dashboard');
    }
};

window.updateTheme = () => { state.settings.theme = document.getElementById('setting-theme').value; saveState(); applySettings(); };
window.updateLang = () => { state.settings.language = document.getElementById('setting-lang').value; saveState(); updateNavTranslations(); window.renderView('settings'); };

// --- Modals ---
window.showGameDetails = (gameId) => {
    const game = state.games.find(g => g.id == gameId);
    const isOwned = state.currentUser.purchasedGames.includes(gameId);
    const reviews = game.reviews || [];
    showModal(`
        <div style="display:flex; gap:24px;">
            <div style="width:200px;">
                <img src="${game.image}" style="width:100%; border-radius:12px; object-fit:cover; margin-bottom:12px;">
                ${isOwned ? `<button class="btn btn-outline w-100" style="color:#ef4444; border-color:#ef4444;" onclick="window.removePurchasedGame(${gameId})"><i data-lucide="trash-2" style="width:14px;"></i> Remove from Library</button>` : ''}
            </div>
            <div style="flex:1;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start;">
                    <h2 style="margin-bottom:8px;">${game.name}</h2>
                    <button class="btn btn-primary btn-sm" onclick="window.goToGameLeaderboard(${gameId})"><i data-lucide="trophy" style="width:14px;"></i> Leaderboard</button>
                </div>
                <p style="margin:12px 0; color:var(--text-muted); line-height:1.6;">${game.description}</p>
                <div style="font-size:12px; color:var(--text-main); font-weight:600; margin-bottom:16px;">Release: ${game.releaseDate} | Version: ${game.version || '1.0'}</div>
                
                <div class="tabs" style="display:flex; gap:16px; border-bottom:1px solid #e2e8f0; margin-bottom:16px;">
                    <button class="btn btn-outline btn-sm" style="border:none; border-bottom:2px solid var(--primary-blue); font-weight:600;" id="tab-ach" onclick="window.toggleGameTab('ach', ${gameId})">Achievements</button>
                    <button class="btn btn-outline btn-sm" style="border:none;" id="tab-rev" onclick="window.toggleGameTab('rev', ${gameId})">Reviews (${reviews.length})</button>
                </div>

                <div id="game-tab-ach">
                    <div style="display:flex; flex-direction:column; gap:8px;">
                        ${game.achievements.map(a => {
                            const isUnlocked = state.currentUser.unlockedAchievements.some(ua => ua.gameId == gameId && ua.achievementId == a.id);
                            return `
                            <div class="card" style="display:flex; justify-content:space-between; align-items:center; padding:12px; background: ${isUnlocked ? 'var(--light-blue)' : 'var(--bg-color)'};">
                                <div><div style="font-size:14px; font-weight:700; color:${isUnlocked ? 'var(--primary-blue)' : 'var(--text-main)'};">${a.achievementName}</div><div style="font-size:12px; color:var(--text-muted); margin-top:4px;">${a.achievementDescription}</div></div>
                                <button class="btn btn-${isUnlocked ? 'outline' : 'primary'} btn-sm" ${isUnlocked ? 'disabled' : `onclick="window.unlockAchievement(${gameId}, ${a.id})"`}>${isUnlocked ? 'Unlocked' : `Unlock (${a.points} pts)`}</button>
                            </div>
                        `}).join('')}
                    </div>
                </div>

                <div id="game-tab-rev" style="display:none;">
                    <div style="margin-bottom:16px; background:var(--bg-color); padding:12px; border-radius:8px;">
                        <textarea id="rev-text" class="form-group" style="width:100%; min-height:60px; margin-bottom:8px; padding:8px;" placeholder="Write your review..."></textarea>
                        <div style="display:flex; justify-content:space-between; align-items:center;">
                            <select id="rev-rating" class="form-control" style="padding:6px; border-radius:4px;"><option value="5">⭐⭐⭐⭐⭐ (5/5)</option><option value="4">⭐⭐⭐⭐ (4/5)</option><option value="3">⭐⭐⭐ (3/5)</option><option value="2">⭐⭐ (2/5)</option><option value="1">⭐ (1/5)</option></select>
                            <button class="btn btn-primary btn-sm" onclick="window.addReview(${gameId})">Submit Review</button>
                        </div>
                    </div>
                    <div style="display:flex; flex-direction:column; gap:12px; max-height:200px; overflow-y:auto;">
                        ${reviews.map(r => {
                            const u = state.users.find(x => x.id === r.userId);
                            return `
                            <div class="card" style="padding:12px; background:var(--bg-color);">
                                <div style="display:flex; justify-content:space-between; margin-bottom:8px;"><strong>${u ? u.username : 'Unknown'}</strong><span style="color:#eab308;">${'⭐'.repeat(r.rating)}</span></div>
                                <p style="font-size:13px; color:var(--text-main);">${r.comment}</p><div style="font-size:10px; color:var(--text-muted); margin-top:8px; text-align:right;">${r.date}</div>
                            </div>
                        `}).join('')}
                    </div>
                </div>
            </div>
        </div>
    `);
    lucide.createIcons();
};

window.toggleGameTab = (tab, gameId) => {
    document.getElementById('tab-ach').style.borderBottom = tab === 'ach' ? '2px solid var(--primary-blue)' : 'none';
    document.getElementById('tab-rev').style.borderBottom = tab === 'rev' ? '2px solid var(--primary-blue)' : 'none';
    document.getElementById('game-tab-ach').style.display = tab === 'ach' ? 'block' : 'none';
    document.getElementById('game-tab-rev').style.display = tab === 'rev' ? 'block' : 'none';
};

window.addReview = (gameId) => {
    const text = document.getElementById('rev-text').value; const rating = parseInt(document.getElementById('rev-rating').value);
    if (!text) { alert('Please enter a review.'); return; }
    const game = state.games.find(g => g.id == gameId);
    if (!game.reviews) game.reviews = [];
    game.reviews.unshift({ userId: state.currentUser.id, gameId, rating, comment: text, date: new Date().toISOString().split('T')[0] });
    saveState(); window.showGameDetails(gameId); setTimeout(() => window.toggleGameTab('rev', gameId), 10);
};

window.removePurchasedGame = (gameId) => {
    if(confirm('Are you sure you want to remove this game from your library?')) {
        state.currentUser.purchasedGames = state.currentUser.purchasedGames.filter(id => id != gameId);
        saveState(); updateHeader(); closeModal(); 
        if(document.querySelector('.view-panel').innerHTML.includes(t('my_games'))) window.renderView('my-games');
    }
};

window.goToGameLeaderboard = (gameId) => { closeModal(); window.renderView('leaderboard', gameId); };
window.unlockAchievement = (gameId, achId) => {
    if(!state.currentUser.unlockedAchievements.some(ua => ua.gameId == gameId && ua.achievementId == achId)) {
        state.currentUser.unlockedAchievements.push({ gameId, achievementId: achId });
        const game = state.games.find(g => g.id == gameId);
        const ach = game.achievements.find(a => a.id == achId);
        state.currentUser.totalScore += ach.points;
        saveState(); alert(`Achievement Unlocked! You earned ${ach.points} XP.`); window.showGameDetails(gameId);
    }
};

window.openChat = (fid) => {
    window.currentChatPartnerId = fid;
    // Mark local messages as read (optional, since we'll fetch from server)
    state.messages.forEach(m => {
        if (m.from === fid && m.to === state.currentUser.id && !m.read) m.read = true;
    });
    
    const f = state.users.find(u => u.id === fid);
    showModal(`
        <div style="display:flex; flex-direction:column; height:400px;">
            <h3 style="padding-bottom:16px; border-bottom:1px solid #f1f5f9; margin-bottom:16px;">Chat with ${f.username}</h3>
            <div id="msgs" style="flex:1; overflow-y:auto; padding:10px; margin-bottom:16px; background:var(--bg-color); border-radius:8px;">
                <!-- Messages will be injected here -->
            </div>
            <div style="display:flex; gap:10px;">
                <input type="text" id="chat-in" class="form-group" style="flex:1; margin:0;" placeholder="Type a message..." onkeypress="if(event.key==='Enter') window.sendMsg(${fid})">
                <button class="btn btn-primary" onclick="window.sendMsg(${fid})">Send</button>
            </div>
        </div>
    `);
    refreshChatUI(fid);
};

function refreshChatUI(fid) {
    const msgContainer = document.getElementById('msgs');
    if (!msgContainer) return;

    const msgs = state.messages.filter(m => (m.from === state.currentUser.id && m.to === fid) || (m.from === fid && m.to === state.currentUser.id));
    const html = msgs.map(m => `
        <div style="margin-bottom:12px; text-align:${m.from === state.currentUser.id ? 'right' : 'left'};">
            <div style="display:inline-block; padding:10px 16px; border-radius:16px; background:${m.from === state.currentUser.id ? 'var(--primary-blue)' : '#e2e8f0'}; color:${m.from === state.currentUser.id ? '#fff' : '#0f172a'}; font-size:14px; max-width:80%;">
                ${m.text}
            </div>
        </div>
    `).join('');

    if (msgContainer.innerHTML !== html) {
        msgContainer.innerHTML = html;
        msgContainer.scrollTop = msgContainer.scrollHeight;
    }
}

window.sendMsg = async (fid) => {
    const txt = document.getElementById('chat-in').value; if(!txt) return;
    document.getElementById('chat-in').value = '';
    
    try {
        await fetch(`${API_URL}/messages`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ from: state.currentUser.id, to: fid, text: txt })
        });
        await syncState(); // Get the message back from server with ID/Date
    } catch (e) {
        alert('Failed to send message');
    }
};

window.switchServer = (id) => { state.currentUser.server = id; saveState(); window.renderView('servers'); };
window.logout = () => { 
    if(confirm(t('logout') + '?')) { 
        if(state.currentUser) {
            state.currentUser.lastActive = new Date().getTime() - 15000;
            const idx = state.users.findIndex(u => u.id === state.currentUser.id);
            if(idx > -1) state.users[idx].lastActive = state.currentUser.lastActive;
        }
        state.currentUser = null; 
        saveState(); 
        location.reload(); 
    } 
};
function showModal(content) { modalBody.innerHTML = content; modalOverlay.classList.add('active'); }
window.closeModal = () => { modalOverlay.classList.remove('active'); };
modalOverlay.onclick = (e) => { if(e.target === modalOverlay) window.closeModal(); };

initAuth();
if(state.currentUser) { authOverlay.classList.remove('active'); updateHeader(); applySettings(); window.renderView('dashboard'); }
else { authOverlay.classList.add('active'); clearAuthInputs(); }
