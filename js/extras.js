// Sortear times e comparar jogadores (lê a tabela de classificação)
const painel = document.createElement('dialog');
painel.id = 'extras'; document.body.append(painel);
const ROTULOS = ['GER','HAN','REB','DEF','SHO','PAS','STA'];
const elenco = () => [...document.querySelectorAll('.tabela tbody tr')].map(tr => {
  const [, nome, ...v] = [...tr.cells].map(c => c.textContent);
  return {nome, v, ger: Number(v[0]) || 50};
});
function abrir(titulo, corpo){
  painel.innerHTML = `<h2>${titulo}</h2><div></div><br><form method="dialog"><button>Fechar</button></form>`;
  painel.querySelector('div').append(...corpo); painel.showModal();
}
const el = (tag, texto, props) => Object.assign(document.createElement(tag), {textContent: texto}, props);
function sortear(lista){
  const marcas = lista.map(j => { const l = el('label',''), c = el('input','',{type:'checkbox', checked:true}); l.append(c,' '+j.nome); l.style.display='block'; return l; });
  const saida = el('div',''), botao = el('button','Sortear times');
  botao.onclick = () => {
    const presentes = lista.filter((j,i) => marcas[i].querySelector('input').checked);
    if (presentes.length < 2) return saida.replaceChildren('Marque pelo menos 2 jogadores.');
    const metade = Math.ceil(presentes.length/2), soma = t => t.reduce((s,j)=>s+j.ger,0), opcoes = [];
    for (let i=0;i<500;i++){ const m = [...presentes];
      for (let k=m.length-1;k>0;k--){ const r = Math.floor(Math.random()*(k+1)); [m[k],m[r]]=[m[r],m[k]]; }
      const a = m.slice(0,metade), b = m.slice(metade); opcoes.push({a,b,dif:Math.abs(soma(a)/a.length-soma(b)/b.length)}); }
    opcoes.sort((x,y)=>x.dif-y.dif);
    const bons = opcoes.filter(o => o.dif <= opcoes[0].dif+2), {a,b} = bons[Math.floor(Math.random()*bons.length)];
    saida.replaceChildren(...[['Time laranja',a],['Time preto',b]].map(([n,t]) => el('p', `${n} (média ${Math.round(soma(t)/t.length)}): ${t.map(j=>j.nome).join(', ')}`)));
  };
  abrir('Sortear times', [...marcas, botao, saida]);
}
function comparar(lista){
  const a = el('select',''), b = el('select',''), saida = el('div','',{className:'tabela'});
  [a,b].forEach(s => s.append(...lista.map((j,i)=>el('option',j.nome,{value:i}))));
  b.value = 1;
  const desenhar = () => { const x = lista[a.value], y = lista[b.value], t = el('table','');
    ROTULOS.forEach((r,i) => { const tr = t.insertRow(), n = Number(x.v[i]), m = Number(y.v[i]);
      [x.v[i], r, y.v[i]].forEach(v => tr.insertCell().textContent = v);
      if (n>m) tr.cells[0].style.background = '#ffc93c'; if (m>n) tr.cells[2].style.background = '#ffc93c'; });
    saida.replaceChildren(t); };
  a.onchange = b.onchange = desenhar; desenhar();
  abrir('Comparar', [a,' x ',b,saida]);
}
[['Sortear times',sortear],['Comparar',comparar]].forEach(([nome,fn]) => {
  const link = el('a',nome,{href:'#'});
  link.onclick = e => { e.preventDefault(); const l = elenco();
    if (l.length < 2) { location.hash = ''; return alert('Abra o Hall da Fama (com pelo menos 2 jogadores) e toque de novo.'); }
    fn(l); };
  document.querySelector('nav').append(link);
});
