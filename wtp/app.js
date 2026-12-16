'use strict'
const $ = id => document.getElementById(id)
const esc = s => String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const searchKey = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const price = (p,a) => (p.currency === 'TWD' ? 'NT$' : '€') + p['price'+a].toLocaleString('en-US')
const script = (p,a) => p.script.replace('{price}',price(p,a))
const offline = Boolean(window.kit)
const labels = ['Pilots','Sources','Project map','Method']
const request = async path => {
  const r = await fetch(path)
  if (!r.ok) throw new Error(path)
  return r.text()
}

async function downloadKit(data) {
  const [html,css,model,log,app] = await Promise.all(['index.html','style.css','model.js','log.js','app.js']
    .map(name => request(name === 'index.html' ? '/wtp' : '/wtp/'+name)))
  const page = html.replaceAll('href="/','href="https://pain.haam.co/')
    .replace('<link rel="stylesheet" href="https://pain.haam.co/wtp/style.css">', () => '<style>'+css+'</style>')
    .replace('<script src="/wtp/model.js"></script>', () => '<script>window.kit='+JSON.stringify(data).replaceAll('<','\\u003c')+'</script><script>'+model+'</script>')
    .replace('<script src="/wtp/app.js"></script>', () => '<script>'+log+'</script><script>'+app.replaceAll('</script','<\\/script')+'</script>')

  if (!page.includes('window.kit=') || new DOMParser().parseFromString(page,'text/html').querySelector('script[src]')) throw new Error('Kit unavailable')
  download('HAAM-Pain-WTP.html',page,'text/html')
}

function download(name,contents,type) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([contents],{type}))
  a.download = name
  a.click()
  setTimeout(()=> URL.revokeObjectURL(a.href),3000)
}

function render([pilots,sources,map]) {
  const source = k => {
    const s = sources[k]
    return `<section class="source"><small>${s.year} / ${esc(s.type)}</small>
      <h3><a href="${esc(s.url)}" rel="noreferrer" target="_blank">${esc(s.title)}</a></h3>
      <p class="muted">${esc(s.method)}</p><p>${esc(s.finding)}</p><p class="muted"><b>Limit</b> · ${esc(s.limit)}</p></section>`
  }

  function pilot(p) {
    const fields = [['Buyer','who'],['Trigger','trigger'],['Evidence to inspect','artifact'],['Recruitment','channel'],['Safeguards','guardrail']]
    return `<article><small>Proposed pilot / ${esc(p.audience)} / ${esc(p.currency)}</small>
      <h2>${esc(p.name)}</h2><p>${esc(p.hypothesis)}</p>
      <div class="prices"><b>A · ${price(p,'A')}</b><b>B · ${price(p,'B')}</b><span>for ${esc(p.unit)}</span></div>
      <p>${esc(p.offer)}</p>
      <dl>${fields.map(([name,key])=>`<dt>${name}</dt><dd>${esc(p[key])}</dd>`).join('')}</dl>
      <h3>Decision rule</h3>
      <p>Randomly assign ${p.sample} eligible buyers, ${p.sample/2} at each price, over ${p.days} days. Allow ${p.followUpDays} days from each offer for payment. Count full payments retained across both groups.</p>
      <div class="pair"><div><b>Advance</b> · ${p.success}+ payments<br>Check margins before scaling.</div>
      <div><b>Stop</b> · ${p.kill === 0 ? '0 payments' : '≤ '+p.kill+' paid'}<br>Retire this version of the offer.</div></div>
      <p class="muted">Between thresholds, revise. An incomplete sample is inconclusive. The two prices probe demand and do not establish a winning price.</p></article>
      <details><summary>Offer script · show one price only</summary><p>After consent, use the assigned price. The buyer may decline.</p>
      ${['A','B'].map(a=>`<blockquote><b>${a}</b> · ${esc(script(p,a))}</blockquote>`).join('')}</details>
      <div id="operator"></div>
      <article><small>Research interpretation</small><p>${esc(p.rationale)}</p></article>${p.sources.map(source).join('')}`
  }

  const research = Object.values(sources).sort((a,b)=>b.year-a.year || a.title.localeCompare(b.title))
  const projects = map.public.concat(map.other.map((x,i)=>({...x,name:x.area+' / group '+(i+1),fit:'Grouped'})))
  const lists = [pilots,research,projects]
  let view, filtered
  const by = ['audience','type','area']
  const keyOf = x => x.id || x.key || x.name
  const hash = () => decodeURIComponent(location.hash.slice(1))
  const label = x => x.name || x.title
  const sub = x => view===0 ? price(x,'A')+' / '+price(x,'B')+' · '+x.sample+' buyers'
    : view===1 ? x.year+' · '+x.type
    : x.count ? x.count+' unnamed · '+x.sources.length+' sources' : x.fit+' · '+x.area
  function select(index, clicked=false) {
    const x = filtered[index]
    $('list').querySelectorAll('button').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)))
    if (!x) {
      $('detail').textContent = 'No matches. Try another term or clear the filter.'
      return
    }
    const route = [view,encodeURIComponent(keyOf(x))].join('/')
    history.replaceState(null,'','#'+route)
    if (view === 0) {
      $('detail').innerHTML = pilot(x)
      if (offline) showLog(x)
      else {
        $('operator').innerHTML = '<article><b>Run this privately</b><p>Download all 12 plans with a randomized offer log. Open the saved file in a browser. No data is sent and no payment is taken.</p><button id="kit" class="dark">Download offline kit</button></article>'
        $('kit').onclick = async () => {
          try { await downloadKit([pilots,sources,map]) }
          catch { $('kit').textContent = 'Download failed. Retry or use the repository script.' }
        }
      }
    } else if (view === 1) {
      const linked = pilots.filter(p=>p.sources.includes(x.key))
      $('detail').innerHTML = source(x.key) + (linked.length ? '<h3>Related pilots</h3><div class="row">'+
        linked.map(p=>`<button data-plan="${p.id}">${esc(p.name)}</button>`).join('')+'</div>' : '')
      $('detail').querySelectorAll('[data-plan]').forEach(b=>b.onclick=()=>open(0,b.dataset.plan))
    } else {
      const note = x.count ? `<p>${x.count} unnamed project(s) share this topic and these references. Private details are omitted.</p>`
        : `<p><b>${esc(x.buyer)}</b></p><p>${esc(x.test)}</p><p>${x.private ? 'Private mapping' : 'Public mapping'} · <a target="_blank" rel="noreferrer" href="https://github.com/krishaamer/${encodeURIComponent(x.name)}">GitHub</a></p>`
      $('detail').innerHTML = `<article><small>${esc(x.fit)} ${x.archived?' / archived':''}</small><h2>${esc(label(x))}</h2>${note}</article>` + x.sources.map(source).join('')
    }
    if (clicked && innerWidth<=750) {
      $('detail').focus({preventScroll:true})
      $('detail').scrollIntoView()
    }
  }

  function search(key) {
    const text = searchKey($('query').value.trim()), filter = $('filter').value
    filtered = lists[view].filter(x=>(!filter || x[by[view]]===filter) &&
      searchKey(Object.values(x).join(' ')).includes(text))
    $('count').textContent = filtered.reduce((n,x)=>n+(x.count || 1),0)+' '+['pilots','sources','projects'][view]
    $('list').innerHTML = filtered.map(x=>`<button><b>${esc(label(x))}</b><span>${esc(sub(x))}</span></button>`).join('')
    $('list').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>select(i,true))
    const i = Math.max(0,filtered.findIndex(x=>keyOf(x)===key))
    select(i)
    const b=$('list').children[i]
    $('list').scrollTop=b ? b.offsetTop - $('list').children[0].offsetTop : 0
  }

  function open(v,key) {
    view=v
    $('modes').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(v===i)))
    $('research').hidden=v===3
    $('method').hidden=v!==3
    if(v===3){ history.replaceState(null,'','#3'); return }
    $('query').value=''
    const options = [...new Set(lists[v].map(x=>x[by[v]]))].sort()
    $('filter').innerHTML='<option value="">All '+['buyers','methods','areas'][v]+'</option>'+options.map(k=>'<option>'+esc(k)+'</option>').join('')
    search(key)
  }
  $('modes').innerHTML=labels.map(l=>'<button>'+l+'</button>').join('')
  $('modes').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>open(i))
  $('filter').onchange=$('query').oninput=()=>search()
  if(offline) {
    $('edition').textContent=(map.other.length ? 'Offline kit' : 'Private offline kit')+' / 16 December 2026'
    $('kitHelp').textContent='Use the offline log on the Pilots tab. Save a backup after every change, then restore it next time. Keep that file private.'
  }
  function fromHash(){
    let v,key
    try { [v,key]=hash().split('/') } catch { v='0' }
    open(/^[0-3]$/.test(v) ? Number(v) : 0,key)
  }
  window.addEventListener('hashchange',fromHash)
  fromHash()
}

async function boot() {
  try {
    const data=window.kit || await Promise.all(['pilots','sources','map'].map(async name=>JSON.parse(await request('/data/wtp-'+name+'.json'))))
    render(data)
  } catch(e) {
    $('detail').textContent='The research could not be loaded. Open the hosted page or the self-contained kit.'
    console.error(e)
  }
}
boot()
