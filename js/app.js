// 1) Dados do projeto Supabase "Buckets"
const SUPABASE_URL = 'https://drrfzwrqnilqghxusjkk.supabase.co';
const SUPABASE_KEY = 'sb_publishable_h3xc1MAxZot6V-8MvUVjUQ_3tQuc-_N'; // chave publishable (pública). NUNCA a service_role
// 2) Arte das cartas (depois): ex. ouro: 'img/ouro.png'
const ARTES = { novato:'', bronze:'', prata:'', ouro:'', diamante:'', lenda:'' };

const ATR = {ball:'Ball Handling',reb:'Rebound',def:'Defense',sho:'Shooting',pas:'Passing',sta:'Stamina'};
const sb = SUPABASE_URL && SUPABASE_KEY ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY) : null;
const app = document.getElementById('app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const ok = ({data,error}) => { if (error) throw error; return data; };
const slug = n => n.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-');
const SILHUETA = 'data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 50" fill="#6d6598"><circle cx="24" cy="15" r="9"/><path d="M7 50c0-30 34-30 34 0"/></svg>');
const render = n => window.RENDERS?.[slug(n)] || `img/renders/${slug(n)}.webp`;
const foto = j => j.foto_url || render(j.nome);
const geral = j => j.votos ? Math.min(99, Math.round(Object.keys(ATR).reduce((s,k)=>s+Number(j[k]),0)/6*20)) : null;
const raridade = n => n===null?'novato':n>=90?'lenda':n>=80?'diamante':n>=65?'ouro':n>=50?'prata':'bronze';

const SIGLA = {ball:'HAN',reb:'REB',def:'DEF',sho:'SHO',pas:'PAS',sta:'STA'};
const nomeR = r => r[0].toUpperCase()+r.slice(1);
const val = (j,k) => j.votos ? Number(j[k]).toFixed(1) : '-';
function carta(j){
  const n = geral(j), r = raridade(n), arte = ARTES[r] ? `style="--arte:url('${ARTES[r]}')"` : '';
  return `<article class="carta ${r}" data-id="${j.id}" tabindex="0"><div class="miolo" ${arte}>
    <img onerror="this.onerror=null;this.src=SILHUETA" src="${esc(foto(j))}" alt="Foto de ${esc(j.nome)}">
    <div class="selo"><span class="num">${n ?? '?'}</span>${esc(j.posicao)}<br><small>${nomeR(r)}</small></div>
    <div class="base"><div class="nome">${esc(j.nome)}</div>
    <div class="attrs">${Object.entries(SIGLA).map(([k,v])=>`<div><b>${val(j,k)}</b> ${v}</div>`).join('')}</div></div></div></article>`;
}
function ligar(area, lista){
  area.querySelectorAll('.carta').forEach(c=>{
    const j = lista.find(x=>x.id===c.dataset.id);
    c.onclick = () => { const d = document.getElementById('ficha');
      d.innerHTML = `<h2>${esc(j.nome)}</h2><p>${esc(j.posicao)}, ${j.votos} avaliação(ões) recebida(s)</p>
        ${Object.entries(ATR).map(([k,v])=>`<div class="barra">${v}<meter max="5" value="${j.votos?j[k]:0}"></meter><b>${val(j,k)}</b></div>`).join('')}
        <form method="dialog"><button>Fechar</button></form>`; d.showModal(); };
    c.onkeydown = e => e.key==='Enter' && c.click();
    c.onpointermove = e => { const b=c.getBoundingClientRect();
      c.style.setProperty('--ry',((e.clientX-b.left)/b.width-.5)*16+'deg'); c.style.setProperty('--rx',(.5-(e.clientY-b.top)/b.height)*16+'deg'); };
    c.onpointerleave = () => { c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); };
  });
}
async function hall(){
  const demo = [4.7,4.2,3.5,2.8].map((v,i)=>({id:'demo'+i,nome:['Andershow','Seja Eu','Mister Pablo','HeroDe'][i],posicao:['Armador','Pivô','Ala','Ala-armador','Ala-pivô'][i],votos:8,ball:v,reb:v-.2,def:v,sho:v+.2,pas:v,sta:v}));
  const lista = sb ? ok(await sb.from('ranking').select('*')) : demo;
  lista.sort((a,b)=>(geral(b)??-1)-(geral(a)??-1));
  const top = lista.filter(j=>j.votos).slice(0,3);
  app.innerHTML = `<h1>Quem manda na quadra</h1><p>A galera vota depois de cada jogo. A média vira a sua carta.</p>
    <div class="resumo"><p><b>${lista.length}</b>jogadores</p><p><b>${top[0]?geral(top[0]):'-'}</b>maior nota geral</p><p><b>${esc(top[0]?.nome ?? '-')}</b>líder do ranking</p></div>
    ${sb?'':'<p class="bloco">Modo demonstração com jogadores fictícios. Conecte o Supabase para ver seu elenco.</p>'}
    ${top.length===3?`<h2>Pódio</h2><div class="podio">${top.map(carta).join('')}</div>`:''}
    <h2>Hall da Fama</h2><div class="linha"><input id="busca" placeholder="Buscar jogador"><select id="ordem"><option value="">Nota geral</option>${Object.entries(ATR).map(([k,v])=>`<option value="${k}">${v}</option>`).join('')}</select></div><br>
    <div class="grade" id="grade"></div>
    <h2>Raridades</h2><div class="legenda">${[['bronze','até 49'],['prata','50 a 64'],['ouro','65 a 79'],['diamante','80 a 89'],['lenda','90+']].map(([r,t])=>`<span class="${r}">${nomeR(r)} ${t}</span>`).join('')}</div>`;
  const grade = document.getElementById('grade'), busca = document.getElementById('busca'), ordem = document.getElementById('ordem');
  const filtrar = () => { const k = ordem.value;
    const l = lista.filter(j=>j.nome.toLowerCase().includes(busca.value.toLowerCase())).sort((a,b)=>k?(b[k]??-1)-(a[k]??-1):(geral(b)??-1)-(geral(a)??-1));
    grade.innerHTML = l.map(carta).join('') || '<p>Nenhum jogador encontrado.</p>'; ligar(grade,l); };
  busca.oninput = ordem.onchange = filtrar; filtrar();
  const podio = app.querySelector('.podio'); if (podio) ligar(podio,lista);
}

async function votar(jogo){
  const info = ok(await sb.rpc('info_jogo',{p_jogo:jogo}))[0];
  if (!info?.aberto) return app.innerHTML = '<h2>Votação encerrada ou link inválido</h2>';
  const lista = ok(await sb.from('ranking').select('id,nome').order('nome'));
  const opcoes = '<option value="">-</option>' + [0,1,2,3,4,5].map(n=>`<option>${n}</option>`).join('');
  app.innerHTML = `<h2>${esc(info.titulo)}</h2><p>Marque quem jogou e dê notas de 0 a 5. Não avalie a si mesmo.</p>
    <form id="f"><p><input name="votante" placeholder="Seu nome e sobrenome" required minlength="3" maxlength="40"></p>
    ${lista.map(j=>`<div class="bloco" data-id="${j.id}"><label><input type="checkbox"> <b>${esc(j.nome)}</b></label>
      <div class="notas" hidden>${Object.entries(ATR).map(([k,v])=>`<label>${v}<select data-k="${k}">${opcoes}</select></label>`).join('')}</div></div>`).join('')}
    <button>Enviar votos</button></form>`;
  const f = document.getElementById('f');
  f.onchange = e => { if (e.target.type==='checkbox') { const d=e.target.closest('.bloco'); d.querySelector('.notas').hidden=!e.target.checked;
    d.querySelectorAll('select').forEach(s=>s.required=e.target.checked); } };
  f.onsubmit = async e => {
    e.preventDefault();
    const votos = [...f.querySelectorAll('.bloco')].filter(d=>d.querySelector('input').checked).map(d=>{
      const v={jogador_id:d.dataset.id}; d.querySelectorAll('select').forEach(s=>v[s.dataset.k]=Number(s.value)); return v; });
    if (!votos.length) return alert('Marque pelo menos um jogador.');
    const {error} = await sb.rpc('votar',{p_jogo:jogo,p_nome:f.votante.value,p_votos:votos});
    if (error) return alert(error.code==='23505' ? 'Este nome já votou neste jogo.' : error.message);
    app.innerHTML = '<h2>Votos enviados</h2><a href="#">Ver o Hall da Fama</a>';
  };
}

async function admin(){
  const {data:{session}} = await sb.auth.getSession();
  if (!session) {
    app.innerHTML = `<h2>Entrar</h2><form id="f" class="linha"><input name="email" type="email" placeholder="E-mail" required><input name="senha" type="password" placeholder="Senha" required><button>Entrar</button></form>`;
    const f = document.getElementById('f');
    f.onsubmit = async e => { e.preventDefault(); const {error}=await sb.auth.signInWithPassword({email:f.email.value,password:f.senha.value}); error?alert(error.message):rota(); };
    return;
  }
  const {data:isAdmin} = await sb.rpc('is_admin');
  if (!isAdmin) {
    app.innerHTML = `<h2>Conta ainda não é admin</h2><p>Você entrou, mas falta liberar seu acesso no Supabase: SQL Editor &gt; rode <b>insert into admins select id from auth.users where email = '${esc(session.user.email)}';</b> e volte aqui.</p><button id="sair">Sair</button>`;
    document.getElementById('sair').onclick = async()=>{ await sb.auth.signOut(); rota(); };
    return;
  }
  const jogadores = ok(await sb.from('jogadores').select('*').order('nome'));
  const jogos = ok(await sb.from('jogos').select('*').order('criado_em',{ascending:false}));
  app.innerHTML = `<h2>Elenco</h2><form id="fj" class="bloco linha"><input type="hidden" name="jid">
    <input name="nome" placeholder="Nome" required><select name="posicao"><option>Armador</option><option>Ala-armador</option><option>Ala</option><option>Ala-pivô</option><option>Pivô</option></select>
    <label>Foto <input name="foto" type="file" accept="image/*"></label><button type="button" id="ia">Gerar carta com IA</button><img id="previa" alt="Prévia da imagem gerada" hidden><button>Salvar jogador</button></form>
    ${jogadores.map(j=>`<div class="bloco linha"><b>${esc(j.nome)}</b> ${esc(j.posicao)}<button data-editar="${j.id}">Editar</button><button data-excluir="${j.id}">Excluir</button></div>`).join('')}
    <h2>Jogos</h2><form id="fg" class="linha"><input name="titulo" placeholder="Ex.: Racha de sábado" required><button>Abrir votação</button></form><br>
    ${jogos.map(g=>`<div class="bloco linha"><b>${esc(g.titulo)}</b><button data-link="${g.id}">Copiar link</button><button data-alternar="${g.id}">${g.aberto?'Encerrar':'Reabrir'} votação</button></div>`).join('')}
    <button id="sair">Sair</button>`;
  const fj = document.getElementById('fj'), fg = document.getElementById('fg');
  let gerada = null;
  const ia = document.getElementById('ia'), previa = document.getElementById('previa');
  fj.foto.onchange = () => { gerada = null; previa.hidden = true; };
  ia.onclick = async () => {
    const arq = gerada || fj.foto.files[0];
    if (!arq) return alert('Escolha uma foto primeiro.');
    ia.disabled = true; ia.textContent = 'Gerando…';
    try {
      const img = await createImageBitmap(arq), e = Math.min(1, 511/Math.max(img.width,img.height));
      const c = Object.assign(document.createElement('canvas'), {width:Math.round(img.width*e), height:Math.round(img.height*e)});
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      const corpo = new FormData();
      corpo.append('foto', await new Promise(r=>c.toBlob(r,'image/jpeg',.92)), 'foto.jpg');
      const {data,error} = await sb.functions.invoke('gerar-carta',{body:corpo});
      if (error) throw new Error((await error.context?.json?.().catch(()=>null))?.erro ?? error.message);
      const bytes = Uint8Array.from(atob(data.imagem), x=>x.charCodeAt(0));
      const png = bytes[0]===137;
      gerada = new File([bytes], png?'carta.png':'carta.jpg', {type: png?'image/png':'image/jpeg'});
      previa.src = URL.createObjectURL(gerada); previa.hidden = false;
    } catch(err) { alert(err.message); }
    ia.disabled = false; ia.textContent = 'Gerar de novo';
  };
  const tentar = async fn => { try { await fn(); await admin(); } catch(e) { alert(e.message); } };
  fj.onsubmit = e => { e.preventDefault(); fj.querySelector('button').disabled = true; tentar(async()=>{
    const dados = {nome:fj.nome.value.trim(), posicao:fj.posicao.value}, arq = gerada || fj.foto.files[0];
    if (arq) { const caminho = crypto.randomUUID()+'.'+arq.name.split('.').pop();
      ok(await sb.storage.from('fotos').upload(caminho,arq)); dados.foto_url = sb.storage.from('fotos').getPublicUrl(caminho).data.publicUrl; }
    ok(await (fj.jid.value ? sb.from('jogadores').update(dados).eq('id',fj.jid.value) : sb.from('jogadores').insert(dados)));
  }); };
  fg.onsubmit = e => { e.preventDefault(); tentar(async()=>ok(await sb.from('jogos').insert({titulo:fg.titulo.value}))); };
  app.querySelectorAll('button[data-editar]').forEach(b=>b.onclick=()=>{ const j=jogadores.find(x=>x.id===b.dataset.editar);
    fj.jid.value=j.id; fj.nome.value=j.nome; fj.posicao.value=j.posicao; fj.nome.focus(); });
  app.querySelectorAll('button[data-excluir]').forEach(b=>b.onclick=()=>confirm('Excluir o jogador e todos os votos dele?') && tentar(async()=>ok(await sb.from('jogadores').delete().eq('id',b.dataset.excluir))));
  app.querySelectorAll('button[data-link]').forEach(b=>b.onclick=()=>prompt('Copie e envie no grupo:', location.href.split('#')[0]+'#votar-'+b.dataset.link));
  app.querySelectorAll('button[data-alternar]').forEach(b=>b.onclick=()=>tentar(async()=>ok(await sb.from('jogos').update({aberto:!jogos.find(g=>g.id===b.dataset.alternar).aberto}).eq('id',b.dataset.alternar))));
  document.getElementById('sair').onclick = async()=>{ await sb.auth.signOut(); rota(); };
}

async function rota(){
  const h = location.hash.slice(1);
  try {
    if (!sb && h) app.innerHTML = '<h2>Configure o Supabase no js/app.js</h2>';
    else if (h==='admin') await admin();
    else if (h.startsWith('votar-')) await votar(h.slice(6));
    else await hall();
  } catch(e) { app.textContent = 'Erro ao carregar: ' + e.message; }
}
addEventListener('hashchange', rota); rota();
