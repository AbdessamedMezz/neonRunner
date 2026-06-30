document.addEventListener('DOMContentLoaded', () => {
  const highScoreEl = document.getElementById('high-score');
  const value = localStorage.getItem('neonRunnerHighScore');
  highScoreEl.textContent = value ? parseInt(value, 10) : 0;
});
