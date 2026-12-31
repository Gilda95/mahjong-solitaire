import { t } from './i18n/index.js';
import { checkAchievements } from './services/achievements.js';
import { clearOldDailyGames, settings } from './services/storage.js';
import { startOffline } from './services/install.js';
import { applyHaptics } from './services/haptics.js';
import { loadPicture } from './services/pictures.js';
import { applyBackground, applyUiTheme, loadCollection } from './services/themes.js';
import { refreshHome, registerScreens, startRouter } from './ui/router.js';
import { achievementsScreen } from './ui/screens/achievements.js';
import { dailyScreen } from './ui/screens/daily.js';
import { gameScreen } from './ui/screens/game.js';
import { levelsScreen } from './ui/screens/levels.js';
import { menuScreen } from './ui/screens/menu.js';
import { profileScreen } from './ui/screens/profile.js';
import { settingsScreen } from './ui/screens/settings.js';
import { statsScreen } from './ui/screens/stats.js';
import { themesScreen } from './ui/screens/themes.js';

const root = document.getElementById('app');

// Safari attiva gli stati :active solo se esiste un ascoltatore touchstart, e
// ignora touch-action per lo zoom a due dita.
document.addEventListener('touchstart', () => {}, { passive: true });
document.addEventListener('gesturestart', (e) => e.preventDefault());

try {
  applyHaptics();
  checkAchievements(); // risultati di versioni precedenti
  const { uiTheme, tileCollection, background } = settings();
  const [theme, collection] = await Promise.all([
    applyUiTheme(uiTheme),
    loadCollection(tileCollection),
    loadPicture(),
    applyBackground(background),
  ]);
  const app = { theme, collection };
  registerScreens({
    menu: () => menuScreen(app),
    game: (params) => gameScreen(app, params),
    achievements: () => achievementsScreen(app),
    levels: levelsScreen,
    daily: dailyScreen,
    profile: profileScreen,
    stats: statsScreen,
    settings: () => settingsScreen(app),
    themes: () => themesScreen(app),
  });
  clearOldDailyGames();
  startRouter(root);
  startOffline(refreshHome);
} catch (error) {
  console.error(error);
  root.textContent = t('app.error');
  root.classList.add('app-error');
}
