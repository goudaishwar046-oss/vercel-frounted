function _ensureToastContainer(){
  let c = document.getElementById('toast-container')
  if(!c){ c = document.createElement('div'); c.id='toast-container'; document.body.appendChild(c) }
  return c
}

const ToastQueue = (function(){
  const queue = []
  const visible = new Set()
  const MAX_VISIBLE = 3

  function showNext(){
    if(queue.length === 0) return
    if(visible.size >= MAX_VISIBLE) return
    const item = queue.shift()
    _showNow(item)
  }

  function _showNow({message,type,timeout,actions,resolve}){
    const container = _ensureToastContainer()
    const t = document.createElement('div')
    t.className = `toast toast-${type} show`
    const text = document.createElement('div')
    text.className = 'toast-text'
    text.innerText = message
    t.appendChild(text)

    // actions (optional)
    let actionsContainer = null
    if(Array.isArray(actions) && actions.length){
      actionsContainer = document.createElement('div')
      actionsContainer.className = 'toast-actions'
      actions.forEach((a, idx)=>{
        const btn = document.createElement('button')
        btn.className = 'toast-action-btn'
        btn.innerText = a.label || `Action ${idx+1}`
        btn.addEventListener('click', (ev)=>{
          ev.stopPropagation()
          try{
            if(typeof a.onClick === 'function') a.onClick()
            else if(typeof a.onClick === 'string') window.open(a.onClick, '_blank')
          }catch(_){/* swallow */}
          hide()
        })
        actionsContainer.appendChild(btn)
      })
      t.appendChild(actionsContainer)
    }

    container.appendChild(t)
    visible.add(t)

    let removed = false
    let id = null

    function hide(){
      if(removed) return
      removed = true
      t.classList.remove('show')
      t.classList.add('hide')
      setTimeout(()=>{
        t.remove()
        visible.delete(t)
        showNext()
        if(typeof resolve === 'function') resolve()
      },250)
    }

    // pause on hover
    t.addEventListener('mouseenter', ()=>{
      if(id) { clearTimeout(id); id = null }
    })
    t.addEventListener('mouseleave', ()=>{ if(!removed) id = setTimeout(hide, timeout) })

    // click to dismiss (except on actions)
    t.addEventListener('click', (ev)=>{ if(ev.target.closest('.toast-action-btn')) return; if(id) { clearTimeout(id); id = null } ; hide() })

    // start timer
    id = setTimeout(hide, timeout)
  }

  return {
    push(message, type='info', timeout=3500){
      return new Promise((resolve)=>{
        queue.push({message,type,timeout,resolve})
        showNext()
      })
    }
  }
})()

function showToast(message, type='info', timeout=3500){
  return ToastQueue.push(message,type,timeout)
}

// expose globally
window.showToast = showToast
