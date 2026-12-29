// Efeitos visuais: observa cada tela desenhada pelo app.js
// Animações ligadas por padrão; o botão permite desligar
let calmo = false;
const chave = Object.assign(document.createElement('button'), {textContent:'Desligar animações'});
chave.onclick = () => { calmo = document.documentElement.classList.toggle('sem-anim'); chave.textContent = calmo ? 'Ligar animações' : 'Desligar animações'; };
document.querySelector('footer').append(document.createElement('br'), chave);
function contar(el){
  const fim = Number(el.textContent);
  if (calmo || !fim) return;
  const ini = performance.now();
  const passo = t => { const p = Math.min(1,(t-ini)/1200); el.textContent = Math.round(fim*(1-(1-p)**3)); if (p<1) requestAnimationFrame(passo); };
  requestAnimationFrame(passo);
}
const revelar = new IntersectionObserver(itens => itens.filter(i=>i.isIntersecting).forEach((i,n) => {
  i.target.style.visibility = '';
  i.target.style.animationDelay = n*120+'ms';
  i.target.classList.add('entra');
  i.target.addEventListener('animationend', () => i.target.classList.remove('entra'), {once:true});
  i.target.querySelectorAll('.num').forEach(contar);
  revelar.unobserve(i.target);
}), {threshold:.15});
// pausa o que está fora da tela
const economia = new IntersectionObserver(itens => itens.forEach(i => i.target.classList.toggle('pausa', !i.isIntersecting)));
function preparar(){
  document.querySelectorAll('#app .carta, #app .faixa').forEach(el => economia.observe(el));
  document.querySelectorAll('#app .carta:not([data-ok])').forEach(c => { c.dataset.ok = 1; c.style.visibility = 'hidden'; revelar.observe(c); });
}
function montar(){
  const h1 = document.querySelector('#app > h1');
  if (h1) {
    const resumo = document.querySelector('.resumo'), lider = document.querySelector('.podio .carta');
    const capa = document.createElement('section'), texto = document.createElement('div');
    capa.className = 'abertura';
    h1.before(capa);
    texto.append(h1, h1.nextElementSibling || '', resumo);
    const botao = Object.assign(document.createElement('button'), {className:'cta', textContent:'Ver todas as cartas'});
    botao.onclick = () => document.getElementById('busca').scrollIntoView({behavior:'smooth', block:'center'});
    texto.append(botao);
    capa.append(texto);
    if (lider) {
      const caixa = document.createElement('div'), copia = lider.cloneNode(true);
      caixa.className = 'flutua'; delete copia.dataset.ok; copia.style.visibility = '';
      copia.onclick = () => lider.click();
      caixa.append(copia); capa.append(caixa);
    }
    const frase = ['Vote depois do jogo','Suba de raridade','Vire lenda','Buckets'].map(f=>`<span>${f} 🏀</span>`).join('');
    capa.insertAdjacentHTML('afterend', `<div class="faixa" aria-hidden="true"><div>${frase.repeat(6)}</div></div>`);
    resumo.querySelectorAll('b').forEach(contar);
    const cartas = [...document.querySelectorAll('#grade .carta')];
    const linhas = cartas.map((c,i) => { const tr = document.createElement('tr');
      const celulas = [i+1+'º', c.querySelector('.nome').textContent, c.querySelector('.num').textContent, ...[...c.querySelectorAll('.attrs b')].map(b=>b.textContent)];
      celulas.forEach(v => tr.insertCell().textContent = v);
      tr.onclick = () => c.click(); return tr; });
    const secao = document.createElement('section');
    secao.innerHTML = '<h2>Classificação</h2><div class="tabela"><table><thead><tr>'+['Pos','Jogador','GER','HAN','REB','DEF','SHO','PAS','STA'].map(t=>`<th>${t}</th>`).join('')+'</tr></thead><tbody></tbody></table></div>';
    secao.querySelector('tbody').append(...linhas);
    document.querySelector('.faixa').after(secao);
  }
  preparar();
}
new MutationObserver(mudancas => {
  if (mudancas.some(m => m.target.id === 'app') && !document.querySelector('.abertura')) montar(); else preparar();
}).observe(document.getElementById('app'), {childList:true, subtree:true});

// Render do jogador ao lado da ficha: img/renders/nome-do-jogador.png
const ficha = document.getElementById('ficha');
new MutationObserver(() => {
  if (ficha.querySelector('.render')) return;
  const nome = ficha.querySelector('h2')?.textContent;
  if (!nome) return;
  const img = Object.assign(new Image(), {className:'render', alt:'Render de '+nome});
  img.onerror = () => { img.onerror = null; img.src = [...document.querySelectorAll('.carta')].find(c => c.querySelector('.nome').textContent === nome).querySelector('img').src; };
  img.src = render(nome);
  const dados = document.createElement('div');
  dados.append(...ficha.childNodes);
  ficha.append(img, dados);
}).observe(ficha, {childList:true});
