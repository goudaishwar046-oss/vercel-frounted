const API = 'http://localhost:5000'

function showMsg(t){ document.getElementById('msg').innerText = t }

async function apiRequest(path, opts={}){
  const headers = opts.headers || {}
  if(!headers['Content-Type'] && !(opts.body instanceof FormData)) headers['Content-Type'] = 'application/json'
  const token = localStorage.getItem('token')
  if(token) headers['Authorization'] = 'Bearer ' + token
  try{
    const res = await fetch(API + path, {...opts, headers})
    const text = await res.text()
    let data = null
    try{ data = text ? JSON.parse(text) : null }catch(e){ data = text }
    if(!res.ok) throw { status: res.status, body: data }
    return data
  }catch(err){
    if(err instanceof Error) throw { message: err.message }
    throw err
  }
}

async function loadScholarships(){
  try{
    const items = await apiRequest('/scholarships')
    const user = JSON.parse(localStorage.getItem('user')||'{}')
    const isStudent = user.role === 'student'
    const out = document.getElementById('scholarshipList')
    out.innerHTML = (items||[]).map(s=>{
      const applyBtn = isStudent ? `<button onclick="apply(${s.id}, this)">Apply</button>` : ''
      return `<div style="padding:8px;border-bottom:1px solid #eee"><strong>${s.title}</strong><p>${s.description||''}</p><small>${s.amount||''}</small>${applyBtn}</div>`
    }).join('\n')
  }catch(err){ const m = 'Failed to load scholarships: '+(err.body?.msg||err.message||JSON.stringify(err)); showMsg(m); if(window.showToast) showToast(m,'error') }
}

async function loadApplications(){
  try{
    const items = await apiRequest('/applications')
    const user = JSON.parse(localStorage.getItem('user')||'{}')
    const isVerifier = ['institution','admin'].includes(user.role)
    const out = document.getElementById('applicationList')
    out.innerHTML = (items||[]).map(a=>{
      const verifyControls = isVerifier ? `<select id="st_${a.id}"><option>submitted</option><option>verified</option><option>rejected</option></select><button onclick="verify(${a.id}, this)">Update</button>` : ''
      return `<div id="app_${a.id}" style="padding:8px;border-bottom:1px solid #eee">App #${a.id} — student:${a.student_id} — scholarship:${a.scholarship_id} — status:${a.status} ${verifyControls}</div>`
    }).join('\n')
  }catch(err){ const m = 'Failed to load applications: '+(err.body?.msg||err.message||JSON.stringify(err)); showMsg(m); if(window.showToast) showToast(m,'error') }
}

async function apply(scholarshipId, btn){
  if(btn){ btn.disabled = true; btn.classList.add('loading') }
  try{
    const data = await apiRequest('/applications', {method:'POST', body: JSON.stringify({ scholarship_id: scholarshipId })})
    const m = data.msg || 'Application submitted'
    showMsg(m)
    if(window.showToast){
      // show toast with 'View' and 'Undo' actions
      showToast(m,'success',4000,[
        {label:'View', onClick: ()=>{
          const id = data.id
          if(id){
            const el = document.getElementById('app_'+id)
            if(el){ el.scrollIntoView({behavior:'smooth', block:'center'}); el.style.transition='background-color .3s'; el.style.background='#fffbdd'; setTimeout(()=>el.style.background='',1800) }
          }
        }},
        {label:'Undo', onClick: async ()=>{
          const id = data.id
          if(!id) return
          try{
            await apiRequest(`/applications/${id}`, {method:'DELETE'})
            if(window.showToast) showToast('Application withdrawn','info')
            // remove/highlight the withdrawn app in the list after reload
            await loadApplications()
            const el = document.getElementById('app_'+id)
            if(el){ el.style.transition='opacity .3s'; el.style.opacity='0.5' }
          }catch(err){
            if(window.showToast) showToast('Undo failed','error')
          }
        }}
      ])
    }
    loadApplications()
  }catch(err){ showMsg(err.body?.msg || err.message || 'Apply failed') }
  finally{ if(btn){ btn.disabled = false; btn.classList.remove('loading') } }
}

async function verify(applicationId, btn){
  if(btn){ btn.disabled = true; btn.classList.add('loading') }
  try{
    const sel = document.getElementById('st_'+applicationId)
    const status = sel ? sel.value : 'verified'
    const data = await apiRequest('/applications/verify', {method:'POST', body: JSON.stringify({ application_id: applicationId, status })})
    const m = data.msg || 'Updated'
    showMsg(m)
    if(window.showToast) showToast(m,'success')
    loadApplications()
  }catch(err){ showMsg(err.body?.msg || err.message || 'Verify failed') }
  finally{ if(btn){ btn.disabled = false; btn.classList.remove('loading') } }
}

function init(){
  const user = JSON.parse(localStorage.getItem('user')||'{}')
  document.getElementById('roleTitle').innerText = `Dashboard — ${user.name||'Guest'} (${user.role||'guest'})`
  loadScholarships()
  loadApplications()
}

window.onload = init
