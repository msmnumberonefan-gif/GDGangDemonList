import List from './pages/List.js';
import Leaderboard from './pages/Leaderboard.js';
import Roulette from './pages/Roulette.js';
import Feedback from './pages/Feedback.js';
import Achievements from './pages/Achievements.js';

export default [
    { path: '/', component: List },
    { path: '/leaderboard', component: Leaderboard },
    { path: '/roulette', component: Roulette },
    { path: '/feedback', component: Feedback },
    { path: '/achievements', component: Achievements },
];
