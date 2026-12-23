const form = $('#form');
const CAMPOS = {
  pecas: [['nome','Nome','required'], ['preco','Preço (R$)','type="number" min="0" step="0.01" required'], ['descricao','Descrição'], ['medidas','Medidas'], ['cores','Cores']],
  clientes: [['nome','Nome do cliente','required'], ['texto','Comentário (opcional se tiver foto)']]
};
let aba = 'pecas', editando = null, foto = '';
const lista = () => Dados.listar(aba);

function desenhar() {
  document.querySelectorAll('[data-aba]').forEach(b => b.setAttribute('aria-pressed', b.dataset.aba === aba));
  $('#novo').textContent = aba === 'pecas' ? '+ Adicionar peça' : '+ Adicionar cliente';
  $('#lista').innerHTML = lista().map(p => `<div class="depo">
    <img class="${p.foto ? '' : 'vazia'}" src="${esc(p.foto || 'img/simbolo.png')}" alt="">
    <b>${esc(p.nome)}</b><span>${aba === 'pecas' ? reais(p.preco) : esc(p.texto)}</span>
    <div class="linha"><button class="btn vazio" data-editar="${esc(p.id)}">Editar</button><button class="remover" data-excluir="${esc(p.id)}">Excluir</button></div></div>`).join('')
    || '<p>Nada cadastrado ainda. Use o botão de adicionar.</p>';
}
function gravar(nova) {
  try { Dados.salvar(aba, nova); desenhar(); return true; }
  catch { alert('Sem espaço no navegador. Use uma foto menor ou remova itens.'); return false; }
}
// Usa as mesmas classes da loja, para a prévia ficar igual ao card publicado
function mostrarPrevia() {
  const d = Object.fromEntries(new FormData(form));
  const imagem = esc(foto);
  $('#previa-card').innerHTML = aba === 'pecas' ? `<article class="peca">
    <img class="foto ${foto ? '' : 'sem'}" src="${imagem || 'img/simbolo.png'}" alt="Prévia da foto">
    <div class="linha"><h3>${esc(d.nome || 'Nome da peça')}</h3><strong>${reais(d.preco || 0)}</strong></div>
    <span>${esc([d.descricao, d.medidas, d.cores].filter(Boolean).join('. '))}</span>
    <button class="btn" type="button" tabindex="-1">Colocar na sacola</button></article>`
  : `<figure class="depo">${foto ? `<img src="${imagem}" alt="Prévia da foto">` : ''}
    ${d.texto ? `<blockquote>“${esc(d.texto)}”</blockquote>` : ''}
    <figcaption>${esc(d.nome || 'Nome do cliente')}</figcaption></figure>`;
}
form.oninput = mostrarPrevia;
function abrir(item) {
  editando = item || null; foto = item?.foto || '';
  form.reset();
  $('#titulo').textContent = (item ? 'Editar ' : 'Adicionar ') + (aba === 'pecas' ? 'peça' : 'cliente');
  $('#campos').innerHTML = CAMPOS[aba].map(([n, rotulo, extra = '']) => `<label>${rotulo}<input name="${n}" ${extra} value="${esc(item?.[n])}"></label>`).join('');
  mostrarPrevia();
  $('#modal').showModal();
}
// Reduz a foto para no máximo 800 px antes de salvar
form.elements.arquivo.onchange = async e => {
  const arquivo = e.target.files[0];
  if (!arquivo) return;
  try {
    const img = await createImageBitmap(arquivo);
    const k = Math.min(1, 800 / Math.max(img.width, img.height));
    const c = Object.assign(document.createElement('canvas'), {width: img.width * k, height: img.height * k});
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    foto = c.toDataURL('image/webp', .8);
    mostrarPrevia();
  } catch { alert('Não consegui ler essa foto. Tente um JPG ou PNG.'); }
};
form.onsubmit = e => {
  e.preventDefault();
  const {arquivo, ...d} = Object.fromEntries(new FormData(form));
  if (aba === 'clientes' && !d.texto.trim() && !foto) return alert('Escreva um comentário ou escolha uma foto.');
  Object.assign(d, {foto, id: editando?.id || String(Date.now())});
  if (aba === 'pecas') d.preco = Number(d.preco);
  if (gravar(editando ? lista().map(p => p.id === d.id ? d : p) : [...lista(), d])) $('#modal').close();
};
document.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { aba = b.dataset.aba; desenhar(); });
$('#novo').onclick = () => abrir();
$('#lista').onclick = e => {
  const {editar, excluir} = e.target.dataset;
  if (editar) abrir(lista().find(p => p.id === editar));
  if (excluir && confirm('Excluir este item?')) gravar(lista().filter(p => p.id !== excluir));
};
$('#baixar').onclick = () => {
  const txt = `window.PRODUTOS = ${JSON.stringify(Dados.listar('pecas'))};\nwindow.DEPOIMENTOS = ${JSON.stringify(Dados.listar('clientes'))};\n`;
  Object.assign(document.createElement('a'), {href: URL.createObjectURL(new Blob([txt])), download: 'produtos.js'}).click();
};
$('#descartar').onclick = () => { if (confirm('Voltar para a versão publicada?')) { Dados.descartar(); desenhar(); } };
desenhar();
