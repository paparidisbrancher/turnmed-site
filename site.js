const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;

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

// Topo: as telas laterais abrem em leque e a central inclina com o mouse
const hero = document.querySelector('.hero');
const vitrine = document.querySelector('.vitrine');
requestAnimationFrame(() => vitrine.classList.add('aberta'));
if (!calmo && matchMedia('(pointer: fine)').matches) {
  hero.addEventListener('pointermove', (e) => {
    const r = vitrine.getBoundingClientRect();
    const x = Math.max(-0.6, Math.min(0.6, (e.clientX - (r.left + r.width / 2)) / r.width));
    const y = Math.max(-0.6, Math.min(0.6, (e.clientY - (r.top + 240)) / innerHeight));
    vitrine.style.setProperty('--ry', `${(x * 14).toFixed(2)}deg`);
    vitrine.style.setProperty('--rx', `${(-y * 10).toFixed(2)}deg`);
  });
  hero.addEventListener('pointerleave', () => {
    vitrine.style.setProperty('--ry', '0deg');
    vitrine.style.setProperty('--rx', '0deg');
  });
}

// Seções sobem ao entrar na tela (uma vez só)
const revelar = new IntersectionObserver((itens) => {
  for (const item of itens) {
    if (!item.isIntersecting) continue;
    item.target.classList.add('visivel');
    revelar.unobserve(item.target);
  }
}, { rootMargin: '0px 0px -10% 0px' });
document.querySelectorAll('.revelar').forEach((el) => revelar.observe(el));

// Benefícios: o celular fixo mostra a tela do texto que está no meio da tela
const passos = [...document.querySelectorAll('.beneficio[data-tela]')];
const palco = document.querySelector('.historia-palco');
const telasPalco = [...palco.querySelectorAll('.palco-telefone img')];
const pontos = [...palco.querySelectorAll('.palco-pontos span')];
function mostrarTela(i) {
  passos.forEach((p, j) => p.classList.toggle('ativo', j === i));
  telasPalco.forEach((t, j) => t.classList.toggle('ativa', j === i));
  pontos.forEach((p, j) => p.classList.toggle('ativa', j === i));
  palco.dataset.ativo = String(i);
}
const historia = new IntersectionObserver((itens) => {
  for (const item of itens) if (item.isIntersecting) mostrarTela(Number(item.target.dataset.tela));
}, { rootMargin: '-45% 0px -45% 0px' });
passos.forEach((p) => historia.observe(p));
mostrarTela(0);

// Seus dados: a luz do cartão segue o ponteiro
document.querySelectorAll('.cartao').forEach((cartao) => {
  cartao.addEventListener('pointermove', (e) => {
    const r = cartao.getBoundingClientRect();
    cartao.style.setProperty('--mx', `${e.clientX - r.left}px`);
    cartao.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
});

// Frase grande: cada palavra vira um elemento para acender sozinha
const frase = document.querySelector('[data-palavras]');
for (const linha of frase.querySelectorAll('.linha')) {
  linha.innerHTML = linha.textContent.trim().split(/\s+/)
    .map((p) => `<span class="palavra">${p}</span>`).join(' ');
}
const palavras = [...frase.querySelectorAll('.palavra')];

// Tudo que depende da rolagem passa por um único quadro de animação
const navWrap = document.querySelector('.nav-wrap');
const problema = document.querySelector('.problema');
let agendado = false;
function quadro() {
  agendado = false;
  const vh = innerHeight;
  const y = scrollY;
  const total = document.documentElement.scrollHeight - vh;
  navWrap.classList.toggle('rolou', y > 24);
  navWrap.style.setProperty('--progresso', total > 0 ? (y / total).toFixed(4) : '0');

  if (calmo) {
    problema.style.setProperty('--p', '1');
    problema.classList.add('juntos');
  } else {
    vitrine.style.setProperty('--h', Math.min(1, y / vh).toFixed(4));
    const topo = problema.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, (vh * 0.95 - topo) / (vh * 0.6)));
    problema.style.setProperty('--p', p.toFixed(4));
    problema.classList.toggle('juntos', p > 0.98);
  }

  const linhaDeCorte = vh * 0.6;
  for (const p of palavras) p.classList.toggle('ativa', calmo || p.getBoundingClientRect().top < linhaDeCorte);
}
function agendar() {
  if (agendado) return;
  agendado = true;
  requestAnimationFrame(quadro);
}
addEventListener('scroll', agendar, { passive: true });
addEventListener('resize', agendar);
quadro();

// Link do menu da seção visível
const links = document.querySelectorAll('.nav-links a');
const secaoObs = new IntersectionObserver((itens) => {
  for (const item of itens) {
    if (!item.isIntersecting) continue;
    links.forEach((a) => a.setAttribute('aria-current', String(a.getAttribute('href') === `#${item.target.id}`)));
  }
}, { rootMargin: '-45% 0px -50% 0px' });
links.forEach((a) => {
  const secao = document.querySelector(a.getAttribute('href'));
  if (secao) secaoObs.observe(secao);
});
