/* Included only in the downloaded kit. No network or browser storage. */
const runs = new Map()
let unsaved=false
window.addEventListener('beforeunload',event=>{
  if(unsaved){event.preventDefault(); event.returnValue=''}
})

function todayLocal() {
  const d = new Date()
  d.setMinutes(d.getMinutes()-d.getTimezoneOffset())
  return d.toISOString().slice(0,10)
}

function showLog(p) {
  const today = todayLocal(), run = runs.get(p.id)
  $('operator').innerHTML = `<details id="log"><summary>Private offer log · ${run ? run.entries.length+' issued' : 'no active run'}</summary>
    <p>Use a single kit for one round. The log lives in memory. Back up all pilots after each change. A reload loses unsaved entries. Keep the latest file outside Git.</p>
    <p class="muted">Use only random buyer codes, never contact details. This tool sends no offers and collects no money.</p>
    <div class="row"><button id="backup">Save all logs</button>
    <label>Restore in an empty session<input id="restore" type="file" accept=".json" ${runs.size?'disabled':''}></label></div>
    <p id="message" role="status" class="msg"></p><div id="work"></div></details>`
  function handle(fn) {
    return async () => {
      try {
        $('message').textContent=''
        await fn()
      } catch(e) { $('message').textContent=e.message }
    }
  }
  function refresh(dirty=true){
    unsaved=dirty
    showLog(p)
    $('log').open=true
    $('message').textContent=dirty ? 'Changed. Save a backup now.' : 'Logs restored.'
  }
  $('backup').disabled=!runs.size
  $('backup').onclick=()=>{
    download('wtp-private-'+new Date().toISOString().replaceAll(':','-')+'.json',
      JSON.stringify(Object.fromEntries(runs),null,2),'application/json')
    unsaved=false
    $('message').textContent='Backup requested. Check the saved file before closing.'
  }
  $('restore').onchange=handle(async ()=>{
    const file=$('restore').files[0]
    if(!file || file.size>1000000) throw new Error('Choose a valid kit backup.')
    const pairs = Object.entries(JSON.parse(await file.text()))
    if(!pairs.length) throw new Error('Empty backup.')
    for(const [id,value] of pairs) {
      const plan=window.kit[0].find(x=>x.id===id)
      if(!plan) throw new Error('Unknown pilot in backup.')
      wtp.review(plan,value,today)
    }
    if(runs.size) throw new Error('Restore only in a fresh session.')
    pairs.forEach(([id,value])=>runs.set(id,value))
    refresh(false)
  })
  if (!run) {
    $('work').innerHTML='<p>Have the example, delivery capacity and terms ready. Start the window only when you can make the first offer.</p><button class="dark" id="start">Start a local round today</button>'
    $('start').onclick=()=>{runs.set(p.id,wtp.start(p,today));refresh()}
    return
  }
  const r=wtp.review(p,run,today)
  $('work').innerHTML=`<h3>${r.decision}</h3>
    <p>Started ${run.date} · ${r.pending} unresolved or still in follow-up. Provisional until all decisions mature.</p>
    ${r.stats.map(s=>`<p><b>${s.arm}</b> · ${s.paid}/${s.offered} retained · ${s.refunded} refunded · ${s.net} ${p.currency} retained · ${s.offered?((s.net-s.cost)/s.offered).toFixed(2):'n/a'} after costs per offer</p>`).join('')}
    ${r.canOffer ? `<div class="row"><label>Next eligible buyer code<input id="code" maxlength="12" placeholder="6 to 12 letters or digits" autocomplete="off"></label>
    <button id="issue" class="dark">Assign and show quote</button></div>` : ''}
    <div id="outcomes"></div>`
  if (r.canOffer) $('issue').onclick=handle(()=>{
    const code=$('code').value.trim().toUpperCase()
    runs.set(p.id,wtp.issue(p,run,today,code))
    refresh()
  })
  if(!run.entries.length) return
  const states=['open','declined','paid','refunded','unpaid']
  $('outcomes').innerHTML=`<label>Issued offer<select id="entry">${run.entries.map((x,i)=>`<option value="${i}">${x.code} · ${x.date} · ${run.order[i]} · ${x.outcome}</option>`).reverse().join('')}</select></label>
    <blockquote id="quote"></blockquote><div class="row">
    <label>Outcome<select id="state">${states.map(x=>'<option>'+x+'</option>').join('')}</select></label>
    <label>Payment date if paid or refunded<input id="paid" type="date" max="${today}"></label>
    <label>Direct cost (${p.currency})<input id="cost" type="number" step="0.01" min="0"></label>
    <button id="record">Save outcome in memory</button></div>`
  function pick(){
    const i=Number($('entry').value), x=run.entries[i]
    $('quote').textContent=script(p,run.order[i])
    $('state').value=x.outcome
    $('paid').value=x.paidOn
    $('cost').value=x.cost
  }
  $('entry').onchange=pick
  pick()
  $('record').onclick=handle(()=>{
    const i=Number($('entry').value)
    const entries=run.entries.slice()
    entries[i]={...entries[i],outcome:$('state').value,paidOn:$('paid').value,cost:$('cost').valueAsNumber}
    const next={...run,entries}
    wtp.review(p,next,today)
    runs.set(p.id,next)
    refresh()
  })
}
