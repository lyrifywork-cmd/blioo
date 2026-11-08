// Blioo - Render engine (modular)
// Para adicionar um novo perfil: crie data/profiles.json -> profiles["novousuario"]
// ou crie profiles/novousuario.json e adicione no profiles.json.
// URL: /?u=lyrify  |  /@lyrify (via vercel.json rewrite)

async function loadProfile(){
  const params = new URLSearchParams(location.search);
  let slug = params.get('u') || params.get('profile') || 'lyrify';
  // Suporta /@lyrify se vier via rewrite
  const path = location.pathname.replace(/^\/@?/, '').replace(/\//g,'');
  if(path && path !== 'index.html' && path !== '') slug = path;

  try{
    const res = await fetch('/data/profiles.json');
    const data = await res.json();
    const profile = data.profiles[slug] || data.profiles[data.defaultProfile];
    render(profile);
  }catch(e){
    // Fallback se JSON falhar (ex: abrir arquivo direto)
    renderFallback();
  }
}

function render(p){
  document.getElementById('avatar').src = p.avatar;
  document.getElementById('avatar').alt = p.name;
  document.getElementById('name').textContent = p.name;
  document.getElementById('username').textContent = p.username;
  document.getElementById('bio').textContent = p.bio;
  document.getElementById('footer-text').textContent = p.footer;
  document.title = p.name + ' | Blioo';
  document.querySelector('.bg').style.backgroundImage = `url('${p.background}')`;

  const wrap = document.getElementById('links');
  wrap.innerHTML = '';
  p.links.forEach(link => {
    const a = document.createElement('a');
    a.href = link.url;
    a.target = '_blank';
    a.rel = 'noopener';
    a.className = 'btn ' + (link.variant === 'primary' ? 'btn-primary' : 'btn-glass');
    const icon = link.icon === 'play' ? '▶' : '♫';
    a.innerHTML = `<span class="icon">${icon}</span><span class="btn-text"><strong>${link.label}</strong><span class="sub">${link.subtitle||''}</span></span><span class="arrow">↗</span>`;
    wrap.appendChild(a);
  });
}

function renderFallback(){
  // Não faz nada - HTML já tem conteúdo de fallback do Lyrify
}

loadProfile();
