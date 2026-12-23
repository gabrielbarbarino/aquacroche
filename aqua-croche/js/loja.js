const produtos = Dados.listar('pecas');
let itens = [];
try { itens = (JSON.parse(localStorage.getItem('aqua.sacola')) || []).map(id => produtos.find(p => p.id === id)).filter(Boolean); } catch {}
const zap = texto => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
$('#zap').href = $('#zap2').href = zap('Olá! Quero fazer uma encomenda.');
$('#insta').href = CONFIG.instagram;
$('#grade').innerHTML = produtos.map(p => `
  <article class="peca">
    <img class="foto ${p.foto ? '' : 'sem'}" src="${esc(p.foto || 'img/simbolo.png')}" alt="${esc(p.nome)}">
    <div class="linha"><h3>${esc(p.nome)}</h3><strong>${reais(p.preco)}</strong></div>
    <span>${esc([p.descricao, p.medidas, p.cores].filter(Boolean).join('. '))}</span>
    <button class="btn" data-add="${esc(p.id)}">Colocar na sacola</button>
  </article>`).join('') || '<p>Novas peças em breve. Faça uma encomenda pelo WhatsApp.</p>';

function desenhar() {
  try { localStorage.setItem('aqua.sacola', JSON.stringify(itens.map(p => p.id))); } catch {}
  $('#qtd').textContent = itens.length;
  const total = reais(itens.reduce((s, p) => s + Number(p.preco), 0));
  $('#itens').innerHTML = itens.map((p, i) => `<div class="item"><img src="${esc(p.foto || 'img/simbolo.png')}" alt=""><div><b>${esc(p.nome)}</b><br>${reais(p.preco)}</div><button class="remover" data-tirar="${i}" aria-label="Remover ${esc(p.nome)}">🗑 Remover</button></div>`).join('')
    + (itens.length ? `<p class="linha"><span>Total</span><strong>${total}</strong></p>` : '<div class="vazia-sacola"><img src="img/simbolo.png" alt=""><h3>Sua sacola está vazia</h3><p>Escolha uma peça e ela aparece aqui.</p></div>');
  $('#fechar-pedido').hidden = !itens.length;
  // Um item repetido vira uma linha só, com a quantidade
  const linhas = [...new Set(itens)].map(p => {
    const n = itens.filter(x => x === p).length;
    return `• ${n}x ${p.nome}: ${reais(p.preco * n)}`;
  });
  $('#fechar-pedido').href = zap(`Olá! Quero fazer este pedido:\n\n${linhas.join('\n')}\n\nTotal: ${total}`);
}
document.addEventListener('click', e => {
  const {add, tirar} = e.target.dataset;
  if (add) comprar(e.target, produtos.find(p => p.id === add));
  if (tirar) itens.splice(Number(tirar), 1);
  if (add || tirar) desenhar();
});
$('#abrir').onclick = () => $('#sacola').showModal();
desenhar();

let tempo;
function comprar(botao, p) {
  itens.push(p);
  botao.textContent = 'Adicionado ✓';
  setTimeout(() => botao.textContent = 'Colocar na sacola', 1400);
  $('#toast').textContent = `${p.nome} foi para a sacola`;
  $('#toast').classList.add('ver');
  clearTimeout(tempo);
  tempo = setTimeout(() => $('#toast').classList.remove('ver'), 2200);
  const chegou = () => { const s = $('#abrir'); s.classList.remove('pula'); void s.offsetWidth; s.classList.add('pula'); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  // A foto da peça voa até a sacola
  const foto = botao.closest('.peca').querySelector('.foto');
  const de = foto.getBoundingClientRect(), para = $('#abrir').getBoundingClientRect();
  const c = foto.cloneNode();
  c.className = 'voa';
  Object.assign(c.style, {left: de.left + 'px', top: de.top + 'px', width: de.width + 'px', height: de.height + 'px'});
  document.body.append(c);
  const x = para.left + para.width / 2 - de.left - de.width / 2, y = para.top + para.height / 2 - de.top - de.height / 2;
  c.animate([{transform: 'none'}, {transform: `translate(${x * .5}px, ${y * .5 - 80}px) scale(.45)`}, {transform: `translate(${x}px, ${y}px) scale(.08)`, opacity: .5}],
    {duration: 800, easing: 'ease-in-out'}).onfinish = () => { c.remove(); chegou(); };
}
$('#menu').onclick = () => $('#menu').setAttribute('aria-expanded', $('#nav').classList.toggle('aberto'));
$('#nav').onclick = () => { $('#nav').classList.remove('aberto'); $('#menu').setAttribute('aria-expanded', false); };

$('#depoimentos').innerHTML = Dados.listar('clientes').map(c => `<figure class="depo">
  ${c.foto ? `<img src="${esc(c.foto)}" alt="Foto de ${esc(c.nome)}">` : ''}
  ${c.texto ? `<blockquote>“${esc(c.texto)}”</blockquote>` : ''}
  <figcaption>${esc(c.nome)}</figcaption></figure>`).join('')
  || `<p>Já tem uma peça nossa? <a href="${zap('Olá! Quero contar o que achei da minha peça.')}" target="_blank" rel="noopener">Conte pra gente</a>.</p>`;


// Toque na foto para ver a imagem inteira, sem o recorte do card
document.addEventListener('click', e => {
  if (!e.target.matches('#loja .foto:not(.sem), #depoimentos img')) return;
  Object.assign($('#zoom img'), {src: e.target.src, alt: e.target.alt});
  $('#zoom').showModal();
});
