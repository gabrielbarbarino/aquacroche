// Trava simples no navegador. Não substitui um login com servidor.
const HASH = '4121f16044cbeaeb069fc60a1ddc35034fbb7771d555a895ccc08e23f9e716a1'; // SHA-256 da senha
const liberar = () => { $('#login').hidden = true; $('.painel').hidden = false; };
if (sessionStorage.getItem('aqua.admin') === HASH) liberar();
$('#login').onsubmit = async e => {
  e.preventDefault();
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode($('#senha').value));
  const digitado = [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
  $('#erro').hidden = digitado === HASH;
  if (digitado !== HASH) return $('#senha').select();
  sessionStorage.setItem('aqua.admin', HASH);
  liberar();
};
