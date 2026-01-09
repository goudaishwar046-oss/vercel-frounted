function isEmail(v){ return /\S+@\S+\.\S+/.test(v) }
// get current API base dynamically
async function getApiBase(){
  if(window.Backend && window.Backend.detect) return await window.Backend.detect()
  return 'http://localhost:5000'
}
function show(elementId, txt){ document.getElementById(elementId).innerText = txt }

async function apiRequest(path, opts={}){
  const headers = opts.headers || {}
  if(!headers['Content-Type'] && !(opts.body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const token = localStorage.getItem('token')
  if(token) headers['Authorization'] = 'Bearer ' + token
  try{
    const base = await getApiBase()
    const res = await fetch(base + path, {...opts, headers})
    const text = await res.text()
    let data = null
    try{ data = text ? JSON.parse(text) : null }catch(e){ data = text }
    if(!res.ok) throw { status: res.status, body: data }
    return data
  }catch(err){
    // normalize error
    if(err instanceof Error) throw { message: err.message }
    throw err
  }
}

async function fetchScholarships(){
  try{
    const items = await apiRequest('/scholarships')
    const out = document.getElementById('scholarships')
    out.innerHTML = (items||[]).map(s=>`<div><h3>${s.title}</h3><p>${s.description||''}</p><small>${s.amount||''}</small></div>`).join('\n')
  }catch(err){
    const el = document.getElementById('registerMsg')
    el.className = 'msg-error'
    show('registerMsg','Failed to load scholarships: '+(err.body?.msg||err.message||JSON.stringify(err)))
    setTimeout(()=>{el.className=''},3000)
  }
}

document.getElementById('registerForm').addEventListener('submit', async e=>{
  e.preventDefault()
  const el = document.getElementById('registerMsg')
  el.className = ''
  show('registerMsg','')
  const btn = e.target.querySelector('button')
  btn.disabled = true
  btn.classList.add('loading')
  const fd = new FormData(e.target)
  const body = Object.fromEntries(fd.entries())
  // validations
  if(!body.name || body.name.length < 2){ btn.disabled=false; btn.classList.remove('loading'); return (el.className='msg-error', show('registerMsg','Name must be at least 2 characters')) }
  if(!isEmail(body.email)){ btn.disabled=false; btn.classList.remove('loading'); return (el.className='msg-error', show('registerMsg','Enter a valid email')) }
  if(!body.password || body.password.length < 6){ btn.disabled=false; btn.classList.remove('loading'); return (el.className='msg-error', show('registerMsg','Password must be at least 6 characters')) }
  try{
    const data = await apiRequest('/auth/register', {method:'POST', body: JSON.stringify(body)})
    el.className = 'msg-success'
    show('registerMsg', data.msg || 'Registered')
    if(window.showToast) showToast(data.msg || 'Registered','success')
    e.target.reset()
  }catch(err){
    el.className = 'msg-error'
    const msg = err.body?.msg || err.message || 'Registration failed'
    show('registerMsg', msg)
    if(window.showToast) showToast(msg,'error')
  }finally{
    btn.disabled = false
    btn.classList.remove('loading')
    setTimeout(()=>{el.className=''},3000)
  }
})

document.getElementById('loginForm').addEventListener('submit', async e=>{
  e.preventDefault()
  const el = document.getElementById('loginMsg')
  el.className = ''
  show('loginMsg','')
  const btn = e.target.querySelector('button')
  btn.disabled = true
  btn.classList.add('loading')
  const fd = new FormData(e.target)
  const body = Object.fromEntries(fd.entries())
  if(!isEmail(body.email)){ btn.disabled=false; btn.classList.remove('loading'); return (el.className='msg-error', show('loginMsg','Enter a valid email')) }
  if(!body.password){ btn.disabled=false; btn.classList.remove('loading'); return (el.className='msg-error', show('loginMsg','Enter your password')) }
  try{
    const data = await apiRequest('/auth/login', {method:'POST', body: JSON.stringify(body)})
    if(data.access_token){
      localStorage.setItem('token', data.access_token)
      localStorage.setItem('user', JSON.stringify(data.user || {}))
      el.className = 'msg-success'
      const msg = 'Logged in as '+(data.user?.name||'')
      show('loginMsg', msg)
      if(window.showToast) showToast(msg,'success')
    }else{
      el.className = 'msg-error'
      const msg = data.msg || 'Login failed'
      show('loginMsg', msg)
      if(window.showToast) showToast(msg,'error')
    }
  }catch(err){
    el.className = 'msg-error'
    const msg = err.body?.msg || err.message || 'Login failed'
    show('loginMsg', msg)
    if(window.showToast) showToast(msg,'error')
  }finally{
    btn.disabled = false
    btn.classList.remove('loading')
    setTimeout(()=>{el.className=''},3000)
  }
})

fetchScholarships().catch(()=>{})

// wire backend select UI
;(async function(){
  const sel = document.getElementById('backendSelect')
  if(!sel || !window.Backend) return
  const pref = localStorage.getItem('apiBackend') || 'auto'
  sel.value = pref
  sel.addEventListener('change', async ()=>{
    const v = sel.value
    if(v === 'auto') {
      localStorage.removeItem('apiBackend')
      if(window.showToast) showToast('Backend: auto (will autodetect)','info')
    } else {
      window.Backend.setPreferred(v)
      if(window.showToast) showToast('Backend set to '+v,'success')
    }
    // refresh scholarships after change
    try{ await fetchScholarships() }catch(e){}
  })
})()
