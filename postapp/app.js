
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const USERS_KEY = 'pa_users';
const CURRENT_KEY = 'pa_current';
const POSTS_KEY = 'pa_posts';

function loadJSON(k, fallback){ try { return JSON.parse(localStorage.getItem(k)) || fallback } catch(e){ return fallback } }
function saveJSON(k, v){ localStorage.setItem(k, JSON.stringify(v)) }

let users = loadJSON(USERS_KEY, {});
let currentUser = localStorage.getItem(CURRENT_KEY) || null;
let posts = loadJSON(POSTS_KEY, []);

const THEMES = [
  {id:'none',name:'No theme'},
  {id:'pink',css:'linear-gradient(135deg,#fbc2eb,#a6c1ee)',name:'Pink'},
  {id:'sunset',css:'linear-gradient(135deg,#f7971e,#ffd200)',name:'Sunset'},
  {id:'ocean',css:'linear-gradient(135deg,#2BC0E4,#EAECC6)',name:'Ocean'},
  {id:'dark',css:'linear-gradient(135deg,#232526,#414345)',name:'Dark'}
];

function renderAuth(){
  const root = document.getElementById('auth-root');
  root.innerHTML = '';

  const card = document.createElement('div'); card.className = 'auth-card card';
  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <strong>Login to PostApp</strong>
      <small class="small"></small>
    </div>
    <form id="login-form">
      <input class="input" placeholder="Email" name="email" required />
      <input class="input" type="password" placeholder="Password" name="password" required />
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="btn" type="submit">Login</button>
        <button type="button" class="link-btn" id="show-signup">Create account</button>
      </div>
    </form>
  `;
  root.appendChild(card);

  $('#login-form', card).addEventListener('submit', (e)=>{
    e.preventDefault();
    const form = new FormData(e.target);
    const email = form.get('email').trim().toLowerCase();
    const pw = form.get('password');
    if(!users[email] || users[email].password !== pw){ alert('Invalid credentials'); return }
    currentUser = email; localStorage.setItem(CURRENT_KEY, currentUser);
    showApp();
  });

  $('#show-signup').addEventListener('click', ()=> renderSignup());
  renderTopControls();
}

function renderSignup(){
  const root = document.getElementById('auth-root');
  root.innerHTML = '';
  const card = document.createElement('div'); card.className='auth-card card';
  card.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <strong>Create account</strong>
      <small class="small">Local-only demo</small>
    </div>
    <form id="signup-form">
      <input class="input" placeholder="Full name" name="name" required />
      <input class="input" placeholder="Email" name="email" required />
      <input class="input" type="password" placeholder="Password" name="password" required />
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="btn" type="submit">Create</button>
        <button type="button" class="link-btn" id="show-login">Back to login</button>
      </div>
    </form>
  `;
  root.appendChild(card);

  $('#signup-form', card).addEventListener('submit', (e)=>{
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name').trim();
    const email = fd.get('email').trim().toLowerCase();
    const pw = fd.get('password');
    if(users[email]){ alert('User exists, please login'); renderAuth(); return }
    users[email] = {name, password: pw, email};
    saveJSON(USERS_KEY, users);
    currentUser = email; localStorage.setItem(CURRENT_KEY, currentUser);
    showApp();
  });

  $('#show-login').addEventListener('click', ()=> renderAuth());
  renderTopControls();
}

function renderTopControls(){
  const container = document.getElementById('top-controls');
  container.innerHTML = '';
  if(currentUser){
    const u = users[currentUser];
    const span = document.createElement('div'); span.innerHTML=`<div style="text-align:right"><strong>${u.name}</strong><div class="small">${u.email}</div></div>`;
    const logoutBtn = document.createElement('button'); logoutBtn.className='link-btn'; logoutBtn.textContent='Logout';
    logoutBtn.addEventListener('click', ()=>{ if(confirm('Logout?')){ currentUser=null; localStorage.removeItem(CURRENT_KEY); showAuth() } });
    container.appendChild(span); container.appendChild(logoutBtn);
  } else {
    const info = document.createElement('div'); info.className='small'; info.textContent='Please login or create account to start posting.';
    container.appendChild(info);
  }
}
function showAuth(){ document.getElementById('auth-root').style.display='block'; document.getElementById('app-root').style.display='none'; renderAuth() }
function showApp(){ document.getElementById('auth-root').style.display='none'; document.getElementById('app-root').style.display='block'; renderApp(); renderTopControls() }

function fileToDataUrl(file){ return new Promise((res,rej)=>{ if(!file) return res(null); const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej('err'); r.readAsDataURL(file) }) }

function renderApp(){
  const root = document.getElementById('app-root');
  root.innerHTML = '';

  const createCard = document.createElement('div'); createCard.className='card';
  createCard.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center">
      <strong>Create a post</strong>
      <small class="small">Choose image OR theme</small>
    </div>
    <div class="create-grid" style="margin-top:12px">
      <form id="post-form" style="display:flex;flex-direction:column;gap:8px">
        <input class="input" name="title" placeholder="Title (optional)" />
        <textarea class="input" name="body" placeholder="Write something..."></textarea>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
          <label class="theme-btn">
            <input type="file" id="bg-file" accept="image/*" style="display:none" />
            <span id="file-label">Upload background</span>
          </label>
          <select name="theme" id="theme-select" class="input" style="max-width:200px">
            ${THEMES.map(t=>`<option value="${t.id}">${t.name}</option>`).join('')}
          </select>
          <button class="btn" type="submit">Post</button>
          <button type="button" id="cancel-edit" style="display:none" class="link-btn">Cancel Edit</button>
        </div>
      </form>
      <div>
        <div class="preview card" id="live-preview" style="background:var(--bg)">
          <div class="inner">
            <div id="preview-title" style="font-weight:700">Title preview</div>
            <div id="preview-body" class="small">Body preview</div>
          </div>
        </div>
        <div class="small" style="margin-top:8px">Tip: uploading an image will override selected theme for the post.</div>
      </div>
    </div>
  `;
  root.appendChild(createCard);

  const postsWrap = document.createElement('div'); postsWrap.className='posts'; postsWrap.style.marginTop='18px';
  root.appendChild(postsWrap);

  let editingId = null;
  let currentBgData = null;

  const form = $('#post-form', createCard);
  const fileInput = $('#bg-file', createCard);
  const themeSelect = $('#theme-select', createCard);
  const preview = $('#live-preview', createCard);
  const previewTitle = $('#preview-title', createCard);
  const previewBody = $('#preview-body', createCard);
  const fileLabel = $('#file-label', createCard);
  const cancelEditBtn = $('#cancel-edit', createCard);

  form.title?.addEventListener('input', ()=> previewTitle.textContent = form.title.value || 'Title preview');
  form.body?.addEventListener('input', ()=> previewBody.textContent = form.body.value || 'Body preview');

  themeSelect.addEventListener('change', ()=>{
    currentBgData = null; fileInput.value = '';
    const t = THEMES.find(x=>x.id===themeSelect.value);
    if(t && t.css) preview.style.background = t.css;
    else preview.style.background = 'var(--bg)';
    fileLabel.textContent = 'Upload background';
  });

  fileInput.addEventListener('change', async (e)=>{
    const f = e.target.files && e.target.files[0];
    if(!f) return;
    const data = await fileToDataUrl(f);
    currentBgData = data;
    preview.style.background = `url('${data}') center/cover`;
    fileLabel.textContent = f.name;
    themeSelect.value = 'none';
  });

  function redrawPosts(){
    postsWrap.innerHTML = '';
    if(posts.length===0){ postsWrap.innerHTML = '<div class="card" style="padding:24px;text-align:center">No posts yet — create one.</div>'; return }
    posts.forEach(p=>{
      const el = document.createElement('article'); el.className='post';
      let bgStyle = '';
      if(p.bgData) bgStyle = `background-image:url(${p.bgData});background-size:cover;background-position:center;`;
      else if(p.theme && p.theme !== 'none'){ const t=THEMES.find(x=>x.id===p.theme); if(t) bgStyle = `background:${t.css};` }
      else bgStyle = 'background:linear-gradient(180deg,#fff,#f8fafc)';

      el.innerHTML = `
        <div class="media" style="${bgStyle}"></div>
        <div class="meta">
          <div style="max-width:70%">
            <div style="font-weight:700">${escapeHtml(p.title||'Untitled')}</div>
            <div class="small truncate">${escapeHtml(p.body||'')}</div>
          </div>
          <div style="text-align:right">
            <div class="small">by ${escapeHtml((users[p.author] && users[p.author].name) || p.author)}</div>
            <div class="row gap-4" style="margin-top:6px">
              <button data-edit="${p.id}" class="link-btn">Edit</button>
              <button data-del="${p.id}" class="link-btn" style="color:#dc2626">Delete</button>
            </div>
          </div>
        </div>
      `;
      postsWrap.appendChild(el);
    });

    $$('[data-edit]', postsWrap).forEach(b=> b.addEventListener('click', ()=> startEdit(b.getAttribute('data-edit'))));
    $$('[data-del]', postsWrap).forEach(b=> b.addEventListener('click', ()=> doDelete(b.getAttribute('data-del'))));
  }

  function startEdit(id){
    const p = posts.find(x=>x.id===id);
    if(!p) return;
    editingId = id;
    form.title.value = p.title || '';
    form.body.value = p.body || '';
    currentBgData = p.bgData || null;
    if(currentBgData) preview.style.background = `url('${currentBgData}') center/cover`;
    else if(p.theme && p.theme !== 'none'){ const t=THEMES.find(x=>x.id===p.theme); preview.style.background = t.css }
    else preview.style.background = 'var(--bg)';
    fileLabel.textContent = p.bgData ? 'Current image' : 'Upload background';
    themeSelect.value = p.theme || 'none';
    cancelEditBtn.style.display = 'inline-block';
  }

  cancelEditBtn.addEventListener('click', ()=>{
    editingId = null; form.reset(); currentBgData = null; fileInput.value = ''; themeSelect.value='none'; preview.style.background='var(--bg)'; fileLabel.textContent='Upload background'; cancelEditBtn.style.display='none'
  });

  async function doDelete(id){ if(!confirm('Delete this post?')) return; posts = posts.filter(x=>x.id!==id); saveJSON(POSTS_KEY, posts); redrawPosts(); }

  form.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const title = form.title.value.trim();
    const body = form.body.value.trim();
    const theme = themeSelect.value;
    const payload = { title, body, theme, bgData: currentBgData, author: currentUser };
    if(editingId){
      posts = posts.map(p=> p.id===editingId ? {...p, ...payload, updatedAt: Date.now()} : p);
      editingId = null;
    } else {
      posts.unshift({ id: Date.now().toString(), ...payload, createdAt: Date.now() });
    }
    saveJSON(POSTS_KEY, posts);
    form.reset(); currentBgData=null; fileInput.value=''; themeSelect.value='none'; preview.style.background='var(--bg)'; fileLabel.textContent='Upload background'; cancelEditBtn.style.display='none';
    redrawPosts();
  });

  redrawPosts();
}

function escapeHtml(s){ return String(s).replace(/[&<>\"']/g, (c)=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]) }

if(currentUser) showApp(); else showAuth();

