const menu = document.querySelector('#menu');
const toggle = document.querySelector('#toggle');
function setMenu(open) {
  menu.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
document.addEventListener('click', e => {
  if (!toggle.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});
const dialog = document.querySelector('dialog');
if (dialog.showModal) {
  const files = document.querySelector('#files');
  for (const selector of ['.btn', 'details', '.checks']) {
    files.append(document.querySelector('.builds ' + selector).cloneNode(true));
  }
  for (const link of document.querySelectorAll('[data-picker]')) {
    link.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', e => {
    if (e.target === dialog && !dialog.matches(':hover')) dialog.close();
  });
}
const jet = document.querySelector('#jet');
jet.addEventListener('click', () => jet.classList.add('flying'));
jet.addEventListener('animationend', () => jet.classList.remove('flying'));
