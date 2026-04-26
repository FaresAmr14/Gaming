import express from 'express';
import cors from 'cors';
import bodyParser from 'body-parser';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;
const DATA_FILE = path.join(__dirname, 'server_data.json');

app.use(cors());
app.use(bodyParser.json());

// Initialize data file if it doesn't exist
if (!fs.existsSync(DATA_FILE)) {
    // Sample data for restoring community and leaderboard
    const initialData = {
        users: [
            { id: 1, username: 'Ahmed123', firstName: 'Ahmed', lastName: 'Ali', country: 'Egypt', joinDate: '2024-01-10', email: 'ahmed123@gmail.com', phone: '01012345678', password: 'password123', wallet: 1000, friends: [2, 3], purchasedGames: [1], totalScore: 1510, unlockedAchievements: [{ achievementId: 1, gameId: 1 }], notifications: [] },
            { id: 2, username: 'SaraGamer', firstName: 'Sara', lastName: 'Khalid', country: 'UAE', joinDate: '2024-02-15', email: 'saraGamer@gmail.com', phone: '01123456789', password: 'password123', wallet: 1000, friends: [1, 4], purchasedGames: [2], totalScore: 2020, unlockedAchievements: [{ achievementId: 2, gameId: 2 }], notifications: [] },
            { id: 3, username: 'OmarPro', firstName: 'Omar', lastName: 'Hassan', country: 'Saudi Arabia', joinDate: '2024-03-01', email: 'omarPro@gmail.com', phone: '01234567890', password: 'password123', wallet: 1000, friends: [1, 5], purchasedGames: [3], totalScore: 1430, unlockedAchievements: [{ achievementId: 3, gameId: 3 }], notifications: [] },
            { id: 4, username: 'LinaX', firstName: 'Lina', lastName: 'Mohamed', country: 'Jordan', joinDate: '2024-03-20', email: 'linaX@gmail.com', phone: '01098765432', password: 'password123', wallet: 1000, friends: [2, 6], purchasedGames: [4], totalScore: 2250, unlockedAchievements: [{ achievementId: 4, gameId: 4 }], notifications: [] },
            { id: 5, username: 'KhaledDev', firstName: 'Khaled', lastName: 'Farid', country: 'Egypt', joinDate: '2024-04-05', email: 'khaledDev@gmail.com', phone: '01187654321', password: 'password123', wallet: 1000, friends: [3, 7], purchasedGames: [5], totalScore: 3040, unlockedAchievements: [{ achievementId: 5, gameId: 5 }], notifications: [] },
            { id: 6, username: 'MonaGamer', firstName: 'Mona', lastName: 'Samir', country: 'Egypt', joinDate: '2024-04-10', email: 'monaY@gmail.com', phone: '01211223344', password: 'password123', wallet: 1000, friends: [4, 8], purchasedGames: [6], totalScore: 1810, unlockedAchievements: [{ achievementId: 1, gameId: 1 }], notifications: [] },
            { id: 7, username: 'AliX', firstName: 'Ali', lastName: 'Tamer', country: 'UAE', joinDate: '2024-04-12', email: 'aliH@gmail.com', phone: '01099887766', password: 'password123', wallet: 1000, friends: [5, 1], purchasedGames: [7], totalScore: 2520, unlockedAchievements: [{ achievementId: 2, gameId: 2 }], notifications: [] },
            { id: 8, username: 'NadaY', firstName: 'Nada', lastName: 'Fathi', country: 'Jordan', joinDate: '2024-04-15', email: 'nohaF@gmail.com', phone: '01123456789', password: 'password123', wallet: 1000, friends: [6], purchasedGames: [8], totalScore: 2730, unlockedAchievements: [{ achievementId: 3, gameId: 3 }], notifications: [] }
        ],
        friendRequests: [],
        messages: [],
        games: [
            { id: 1, name: 'Call of Duty', description: 'Action shooter', price: 60, releaseDate: '2023-11-10', categoryId: 1, developerId: 1, image: '/images/cod.png', platforms: ['PC', 'PS5', 'Xbox'], achievements: [{ id: 1, achievementName: 'First Kill', points: 10 }] },
            { id: 2, name: 'FIFA 24', description: 'Football simulator', price: 70, releaseDate: '2023-09-29', categoryId: 2, developerId: 2, image: '/images/fifa.png', platforms: ['PC', 'PS5', 'Xbox'], achievements: [{ id: 2, achievementName: 'Top Scorer', points: 20 }] },
            { id: 3, name: 'Assassin Creed', description: 'Adventure game', price: 65, releaseDate: '2023-10-05', categoryId: 3, developerId: 3, image: '/images/ac.png', platforms: ['PC', 'PS5', 'Xbox'], achievements: [{ id: 3, achievementName: 'Stealth Master', points: 30 }] },
            { id: 4, name: 'Elden Ring', description: 'RPG open world', price: 75, releaseDate: '2022-02-25', categoryId: 4, developerId: 4, image: '/images/elden.png', platforms: ['PC', 'PS5', 'Xbox'], achievements: [{ id: 4, achievementName: 'Boss Slayer', points: 50 }] },
            { id: 5, name: 'Clash Royale', description: 'Card strategy', price: 0, releaseDate: '2016-03-02', categoryId: 5, developerId: 5, image: '/images/clash.png', platforms: ['iOS', 'Android'], achievements: [{ id: 5, achievementName: 'Champion', points: 40 }] },
            { id: 6, name: 'Fortnite', description: 'Battle Royale', price: 0, releaseDate: '2017-07-21', categoryId: 1, developerId: 6, image: '/images/fortnite.png', platforms: ['PC', 'PS5', 'Xbox', 'Switch'], achievements: [{ id: 6, achievementName: 'Marathon', points: 25 }] },
            { id: 7, name: 'Skyrim', description: 'Fantasy RPG', price: 50, releaseDate: '2011-11-11', categoryId: 4, developerId: 7, image: '/images/skyrim.png', platforms: ['PC', 'PS5', 'Xbox', 'Switch'], achievements: [{ id: 7, achievementName: 'Collector', points: 35 }] },
            { id: 8, name: 'Final Fantasy XV', description: 'Adventure RPG', price: 60, releaseDate: '2016-11-29', categoryId: 4, developerId: 8, image: '/images/ffxv.png', platforms: ['PC', 'PS5', 'Xbox'], achievements: [{ id: 8, achievementName: 'Speedster', points: 15 }] }
        ]
    };
    fs.writeFileSync(DATA_FILE, JSON.stringify(initialData, null, 2));
}

function getData() {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

// --- Routes ---

// --- Games ---
app.get('/api/games', (req, res) => {
    res.json(getData().games);
});

app.post('/api/games', (req, res) => {
    const data = getData();
    const newGame = req.body;
    newGame.id = Date.now(); // Simple ID generation
    data.games.push(newGame);
    saveData(data);
    res.json(newGame);
});

app.put('/api/games/:id', (req, res) => {
    const data = getData();
    const id = parseInt(req.params.id);
    const index = data.games.findIndex(g => g.id === id);
    if (index !== -1) {
        data.games[index] = { ...data.games[index], ...req.body };
        saveData(data);
        res.json(data.games[index]);
    } else {
        res.status(404).json({ error: 'Game not found' });
    }
});

app.delete('/api/games/:id', (req, res) => {
    const data = getData();
    const id = parseInt(req.params.id);
    data.games = data.games.filter(g => g.id !== id);
    saveData(data);
    res.json({ success: true });
});

// --- Users ---
app.get('/api/users', (req, res) => {
    const data = getData();
    const safeUsers = data.users.map(({ password, ...u }) => u);
    res.json(safeUsers);
});

app.post('/api/signup', (req, res) => {
    const data = getData();
    const newUser = req.body;
    if (data.users.find(u => u.username === newUser.username || u.email === newUser.email)) {
        return res.status(400).json({ error: 'User already exists' });
    }
    newUser.id = data.users.length + 1;
    data.users.push(newUser);
    saveData(data);
    res.json(newUser);
});

app.post('/api/login', (req, res) => {
    const data = getData();
    const { identifier, password } = req.body;
    const user = data.users.find(u => (u.email === identifier || u.username === identifier) && u.password === password);
    if (user) {
        res.json(user);
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

app.put('/api/users/:id', (req, res) => {
    const data = getData();
    const id = parseInt(req.params.id);
    const index = data.users.findIndex(u => u.id === id);
    if (index !== -1) {
        data.users[index] = { ...data.users[index], ...req.body };
        saveData(data);
        res.json(data.users[index]);
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

// Friend Requests
app.get('/api/friend-requests', (req, res) => {
    res.json(getData().friendRequests || []);
});

app.post('/api/friend-requests', (req, res) => {
    const data = getData();
    if (!data.friendRequests) data.friendRequests = [];
    const newRequest = req.body;
    data.friendRequests.push(newRequest);
    saveData(data);
    res.json(newRequest);
});

app.post('/api/friend-requests/accept', (req, res) => {
    const data = getData();
    const { fromId, toId } = req.body;
    data.friendRequests = (data.friendRequests || []).filter(r => !(r.from === fromId && r.to === toId));
    const u1 = data.users.find(u => u.id === fromId);
    const u2 = data.users.find(u => u.id === toId);
    if (u1 && u2) {
        if (!u1.friends) u1.friends = [];
        if (!u2.friends) u2.friends = [];
        if (!u1.friends.includes(toId)) u1.friends.push(toId);
        if (!u2.friends.includes(fromId)) u2.friends.push(fromId);
        saveData(data);
        res.json({ success: true });
    } else {
        res.status(404).json({ error: 'Users not found' });
    }
});

// Messages
app.get('/api/messages', (req, res) => {
    res.json(getData().messages || []);
});

app.post('/api/messages', (req, res) => {
    const data = getData();
    if (!data.messages) data.messages = [];
    const newMessage = {
        ...req.body,
        id: Date.now(),
        date: new Date().toISOString()
    };
    data.messages.push(newMessage);
    saveData(data);
    res.json(newMessage);
});

// Heartbeat for online status
app.put('/api/users/:id/heartbeat', (req, res) => {
    const data = getData();
    const id = parseInt(req.params.id);
    const index = data.users.findIndex(u => u.id === id);
    if (index !== -1) {
        data.users[index].lastActive = new Date().getTime();
        saveData(data);
        res.json({ success: true, lastActive: data.users[index].lastActive });
    } else {
        res.status(404).json({ error: 'User not found' });
    }
});

// Leaderboard Placeholder (if client expects it)
app.get('/api/leaderboard', (req, res) => {
    const data = getData();
    const leaderboard = data.users.map(u => ({ userId: u.id, username: u.username, score: u.totalScore || 0 }))
        .sort((a, b) => b.score - a.score);
    res.json(leaderboard);
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
