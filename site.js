// Menu do celular
const botaoMenu = document.querySelector('.menu-botao');
const menu = document.getElementById('menu-movel');
function fecharMenu() {
  botaoMenu.setAttribute('aria-expanded', 'false');
  botaoMenu.setAttribute('aria-label', 'Abrir menu');
  menu.hidden = true;
}
botaoMenu.addEventListener('click', () => {
  const abrir = botaoMenu.getAttribute('aria-expanded') !== 'true';
  botaoMenu.setAttribute('aria-expanded', String(abrir));
  botaoMenu.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  menu.hidden = !abrir;
});
menu.addEventListener('click', (e) => { if (e.target.closest('a')) fecharMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') fecharMenu(); });

// Seções sobem ao entrar na tela (uma vez só)
const revelar = new IntersectionObserver((itens) => {
  for (const item of itens) {
    if (!item.isIntersecting) continue;
    item.target.classList.add('visivel');
    revelar.unobserve(item.target);
  }
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.revelar').forEach((el) => revelar.observe(el));

// Frase grande: cada palavra acende ao cruzar a linha do meio da tela
const frase = document.querySelector('[data-palavras]');
if (frase) {
  for (const linha of frase.querySelectorAll('.linha')) {
    linha.innerHTML = linha.textContent.trim().split(/\s+/)
      .map((p) => `<span class="palavra">${p}</span>`).join(' ');
  }
  const palavras = [...frase.querySelectorAll('.palavra')];
  let agendado = false;
  function atualizar() {
    agendado = false;
    const linha = window.innerHeight * 0.6;
    for (const p of palavras) p.classList.toggle('ativa', p.getBoundingClientRect().top < linha);
  }
  addEventListener('scroll', () => {
    if (!agendado) { agendado = true; requestAnimationFrame(atualizar); }
  }, { passive: true });
  atualizar();
}

// Link do menu da seção visível
const links = document.querySelectorAll('.nav-links a');
const secoes = [...links].map((a) => document.querySelector(a.getAttribute('href')));
const secaoObs = new IntersectionObserver((itens) => {
  for (const item of itens) {
    if (!item.isIntersecting) continue;
    links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${item.target.id}`)));
  }
}, { rootMargin: '-45% 0px -50% 0px' });
secoes.forEach((s) => s && secaoObs.observe(s));
