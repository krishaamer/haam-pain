const test = require('node:test')
const assert = require('node:assert/strict')
const plans = require('../data/wtp-pilots.json')
const sources = require('../data/wtp-sources.json')
const map = require('../data/wtp-map.json')
const {start, issue, review} = require('../wtp/model.js')
const date = '2026-12-16', end='2027-06-30'

test('all matches resolve to the 75 references and grouped rows carry no identifiers',()=>{
  assert.equal(Object.keys(sources).length,75)
  assert.equal(map.public.length,281)
  assert.equal(new Set(map.public.map(r=>r.name)).size,281)
  assert.equal(map.other.reduce((a,r)=>a+r.count,0),170)
  for(const r of map.other) assert.deepEqual(Object.keys(r).sort(),['area','count','sources'])
  for(const row of Object.values(sources)){
    assert.equal(new URL(row.url).protocol,'https:')
    for(const k of ['key','title','year','method','finding','limit','type']) assert.ok(row[k])
  }
  const used = new Set()
  for (const r of [...map.public,...map.other,...plans]){
    assert.ok(r.sources.length>=2)
    for (const key of r.sources) {
      assert.equal(sources[key].key,key)
      used.add(key)
    }
  }
  assert.equal(used.size,75)
})

test('12 prospective designs use a fixed offer and complete decision rules',()=>{
  assert.equal(plans.length,12)
  assert.equal(new Set(plans.map(p=>p.id)).size,12)
  for(const p of plans) {
    for(const k of ['who','trigger','artifact','offer','unit','script','guardrail','channel','rationale','hypothesis']) assert.ok(p[k].length>5)
    assert.equal(p.status,'planned')
    assert.equal(p.script.split('{price}').length,2)
    for(const x of [p.priceA,p.priceB,p.sample,p.days,p.followUpDays,p.success]) assert.ok(Number.isInteger(x)&&x>0)
    assert.ok(p.priceB>p.priceA && p.sample%2===0 && p.success<=p.sample && p.kill>=0 && p.kill+1<p.success)
    assert.ok(['EUR','TWD'].includes(p.currency))
  }
})

for (const p of plans) test(p.id+' balances arms and gates pooled decisions on follow-up',()=>{
  let r=start(p,date)
  assert.equal(review(p,r,end).decision,'Inconclusive · short sample')
  assert.throws(()=>issue(p,r,end,'BUYER1'))
  for(let i=0;i<p.sample;i++)r=issue(p,r,date,'BUYER'+i)
  const s=review(p,r,date)
  assert.deepEqual(s.stats.map(a=>a.offered),[p.sample/2,p.sample/2])
  assert.equal(s.decision,'Awaiting follow-up')
  assert.throws(()=>issue(p,r,date,'ANOTHER1'))
  for(const [n,d] of [[p.kill,'Stop'],[p.kill+1,'Revise'],[p.success,'Advance']]){
    r.entries.forEach((v,i)=>{v.outcome=i<n?'paid':'declined';v.paidOn=i<n?date:''})
    assert.equal(review(p,r,date).decision,'Awaiting follow-up')
    assert.ok(review(p,r,end).decision.startsWith(d))
  }
})

test('invalid input, refunds, timeouts, duplicates, drift and late cash',()=>{
  const p=plans[0], a=start(p,date)
  const r=issue(p,a,date,'BUYER1')
  assert.throws(()=>issue(p,r,date,'BUYER1'))
  assert.throws(()=>issue(p,r,date,'x@x.org'))
  assert.throws(()=>review({...p,priceA:10},r,date))
  assert.throws(()=>review(p,{...r,order:'AB'},date))
  const e=r.entries[0]
  e.outcome='unpaid'
  assert.throws(()=>review(p,r,date))
  e.outcome='paid'
  e.paidOn='2027-01-06'
  const paid=()=>review(p,r,end).stats.reduce((n,s)=>n+s.net,0)
  assert.equal(paid(),p['price'+r.order[0]])
  e.outcome='refunded'
  assert.equal(paid(),0)
  e.outcome='paid'
  e.paidOn='2027-01-07'
  assert.equal(paid(),0)
  e.cost=-1
  assert.throws(paid)
})
