try {
  if (localStorage.getItem('vn_fitness_theme') === 'light') {
    document.documentElement.classList.remove('dark');
  }
} catch (_e) {
  // Ignore storage access errors in restricted browsing contexts.
}
