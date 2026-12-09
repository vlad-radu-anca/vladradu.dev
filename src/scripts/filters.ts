// Status filter on the projects page. Without JavaScript every row stays visible.
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-filter]');
const rows = document.querySelectorAll<HTMLElement>('[data-status]');
const empty = document.querySelector<HTMLElement>('[data-empty]');

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const wanted = button.dataset.filter;
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    let shown = 0;
    rows.forEach((row) => {
      const match = wanted === 'all' || row.dataset.status === wanted;
      row.hidden = !match;
      if (match) shown += 1;
    });
    if (empty) empty.hidden = shown > 0;
  });
});
