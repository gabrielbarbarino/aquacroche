// Camada de dados: para usar um backend no futuro, troque só este arquivo.
const TIPOS = {pecas: ['aqua.pecas.v2', 'PRODUTOS'], clientes: ['aqua.clientes.v2', 'DEPOIMENTOS']};
const Dados = {
  temRascunho: () => Object.values(TIPOS).some(([chave]) => localStorage.getItem(chave) !== null),
  listar(tipo) {
    const [chave, global] = TIPOS[tipo];
    try { const salvo = JSON.parse(localStorage.getItem(chave)); if (salvo) return salvo; } catch {}
    return [...(window[global] || [])];
  },
  salvar: (tipo, lista) => localStorage.setItem(TIPOS[tipo][0], JSON.stringify(lista)),
  descartar: () => Object.values(TIPOS).forEach(([chave]) => localStorage.removeItem(chave))
};
const $ = s => document.querySelector(s);
const reais = v => Number(v).toLocaleString('pt-BR', {style:'currency', currency:'BRL'});
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
