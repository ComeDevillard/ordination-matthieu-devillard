(async () => {
  try {
    const response = await fetch('content.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('content');
    const content = await response.json();
    document.querySelectorAll('[data-content]').forEach(element => {
      const value = content[element.dataset.content];
      if (typeof value === 'string') element.textContent = value;
    });
    document.querySelectorAll('[data-content-src]').forEach(element => {
      const value = content[element.dataset.contentSrc];
      if (typeof value === 'string') {
        const url = new URL(value);
        if (url.protocol === 'https:') element.src = `${url.href}${url.search ? '&' : '?'}embedded=true`;
      }
    });
    document.querySelectorAll('[data-content-href]').forEach(element => {
      const value = content[element.dataset.contentHref];
      if (typeof value === 'string') {
        try {
          const url = new URL(value);
          if (url.protocol === 'https:') element.href = url.href;
        } catch { /* Leave the safe placeholder link in place. */ }
      }
    });
    document.title = content.siteTitle || document.title;
    const description = document.querySelector('meta[name="description"]');
    if (description && content.description) description.content = content.description;
  } catch {
    // Keep the readable fallback copy in the HTML if the content file is unavailable.
  }
})();
