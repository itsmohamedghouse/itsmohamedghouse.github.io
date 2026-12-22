// Headline: run through the technologies once, slowly, and come back to "inventions".
const swap = document.getElementById('swap'), words = swap.dataset.words.split('|');
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let i = 0;
  const next = () => {
    if (document.hidden) return setTimeout(next, 1500);
    i = (i + 1) % words.length;
    swap.querySelectorAll('.out').forEach(el => el.remove());
    swap.lastElementChild.className = 'out';
    const word = document.createElement('span');
    word.className = 'in'; word.textContent = words[i]; swap.append(word);
    if (i) setTimeout(next, 2300);
  };
  setTimeout(next, 2600);
}

// Copy the email address.
const copy = document.getElementById('copy');
if (navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('itsmohamedghouse@gmail.com'); copy.textContent = 'Email copied'; }
    catch { copy.textContent = 'Could not copy. Select the address instead.'; }
    setTimeout(() => { copy.textContent = 'Copy email'; }, 2500);
  });
}
document.getElementById('year').textContent = new Date().getFullYear();
