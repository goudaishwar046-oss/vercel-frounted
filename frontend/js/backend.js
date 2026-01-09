// Backend selector and autodetect helper
(function(window){
  const DEFAULTS = { flask: 'http://localhost:5000', spring: 'http://localhost:8080' }
  let cached = null

  async function probe(url, timeout=800){
    try{
      const controller = new AbortController()
      const id = setTimeout(()=>controller.abort(), timeout)
      const res = await fetch(url + '/scholarships', { method:'GET', signal: controller.signal })
      clearTimeout(id)
      return res.ok
    }catch(e){ return false }
  }

  async function detect(){
    if(cached) return cached
    const pref = localStorage.getItem('apiBackend')
    if(pref){
      if(pref === 'flask' || pref === 'spring') { cached = DEFAULTS[pref]; return cached }
      if(pref.startsWith('http')) { cached = pref; return cached }
    }
    // try flask first, then spring
    if(await probe(DEFAULTS.flask)) { cached = DEFAULTS.flask; localStorage.setItem('apiBackend','flask'); return cached }
    if(await probe(DEFAULTS.spring)) { cached = DEFAULTS.spring; localStorage.setItem('apiBackend','spring'); return cached }
    cached = DEFAULTS.flask
    return cached
  }

  function setPreferred(nameOrUrl){
    if(!nameOrUrl) return
    if(nameOrUrl === 'flask' || nameOrUrl === 'spring' || nameOrUrl.startsWith('http')){
      localStorage.setItem('apiBackend', nameOrUrl)
      cached = null
    }
  }

  function currentName(){
    const v = localStorage.getItem('apiBackend')
    if(!v) return null
    if(v==='flask' || v==='spring') return v
    return v
  }

  window.Backend = { detect, setPreferred, currentName }
})(window);
