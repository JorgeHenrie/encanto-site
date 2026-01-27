document.addEventListener('DOMContentLoaded', async () => {
  try {
    const res = await fetch('/redes-sociais');
    if (!res.ok) return;
    const links = await res.json();
    if (!Array.isArray(links) || !links.length) return;

    document.querySelectorAll('[data-social]').forEach(el => {
      const key = (el.getAttribute('data-social') || '').toLowerCase();
      if (!key) return;
      const found = links.find(l => (l.nome || '').toLowerCase() === key);
      if (found && found.url) {
        el.setAttribute('href', found.url);
        if (found.label && el.tagName.toLowerCase() === 'a' && !el.textContent.trim()) {
          el.textContent = found.label;
        }
      }
    });
  } catch (err) {
    console.error('Erro ao carregar redes sociais:', err);
  }
});
