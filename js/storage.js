const STORAGE_KEY = 'neonRunnerHighScore';

function getHighScore() {
  const value = localStorage.getItem(STORAGE_KEY);
  return value ? parseInt(value, 10) : 0;
}

function saveHighScore(score) {
  const current = getHighScore();
  if (score > current) {
    localStorage.setItem(STORAGE_KEY, String(score));
    return true;
  }
  return false;
}
