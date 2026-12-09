// Tag filter on the NoteToSelf list. Without JavaScript every note stays visible.
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-tag]');
const items = document.querySelectorAll<HTMLElement>('[data-tags]');

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    const wanted = button.dataset.tag ?? 'all';
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    items.forEach((item) => {
      item.hidden = wanted !== 'all' && !(item.dataset.tags ?? '').split(' ').includes(wanted);
    });
  });
});
