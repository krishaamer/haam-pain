/* Two prices for a single offer. Dates are calendar dates in the pilot's market. */
(function (root) {
  function check(condition, message) {
    if (!condition) throw new Error(message)
  }

  function day(value) {
    const d = new Date(value + 'T00:00:00Z')
    check(typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(+d) && d.toISOString().slice(0, 10) === value, 'Expected a valid calendar date.')
    return +d / 86400000
  }

  function start(plan, date) {
    day(date)
    // Shuffle once per run. Allocate in order after determining eligibility.
    const order = Array.from({length: plan.sample}, (_, i) => i % 2 ? 'A' : 'B')
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[order[i], order[j]] = [order[j], order[i]]
    }
    return {protocol: JSON.stringify(plan), date, order: order.join(''), entries: []}
  }

  function review(plan, run, today) {
    const now = day(today), first = day(run.date)
    check(run.protocol === JSON.stringify(plan), 'Pilot version changed. Use the original kit.')
    check(first <= now, 'Start date is in the future.')
    check(typeof run.order === 'string' && run.order.length === plan.sample &&
      ['A','B'].every(a => run.order.split(a).length - 1 === plan.sample / 2), 'Invalid allocation.')
    check(Array.isArray(run.entries) && run.entries.length <= plan.sample, 'Invalid sample size.')
    const stats = ['A','B'].map(arm => ({arm, offered:0, paid:0, refunded:0, net:0, cost:0}))
    const seen = new Set()
    let last = first, pending = 0
    run.entries.forEach((row,i) => {
      const issued = day(row.date), arm = run.order[i], s = stats[arm === 'A' ? 0 : 1]
      check(issued >= last && issued < first + plan.days && issued <= now, 'Check offer dates and enrollment window.')
      last = issued
      check(typeof row.code === 'string' && /^[A-Z0-9]{6,12}$/.test(row.code) && !seen.has(row.code),
        'Use one unique random code of 6 to 12 letters or digits per buyer.')
      seen.add(row.code)
      check(['open','declined','unpaid','paid','refunded'].includes(row.outcome), 'Unknown response.')
      check(Number.isFinite(row.cost) && row.cost >= 0 && row.cost < 1e7, 'Enter a nonnegative direct cost.')
      if (row.outcome === 'paid' || row.outcome === 'refunded') {
        const paid = day(row.paidOn)
        check(paid >= issued && paid <= now, 'Check payment date.')
        if (row.outcome === 'refunded') s.refunded++
        else if (paid <= issued + plan.followUpDays) {
          s.paid++
          s.net += plan['price' + arm]
        }
      } else check(row.paidOn === '', 'Only paid or refunded offers have a payment date.')
      if (row.outcome === 'unpaid') check(now >= issued + plan.followUpDays, 'Follow-up is still open.')
      if (row.outcome === 'open' || now < issued + plan.followUpDays) pending++
      s.offered++
      s.cost += row.cost
    })
    const full = run.entries.length === plan.sample
    const paid = stats[0].paid + stats[1].paid
    const closed = now >= first + plan.days
    const decision = !full ? (closed ? 'Inconclusive · short sample' : 'Enrolling')
      : pending ? 'Awaiting follow-up'
      : paid >= plan.success ? 'Advance to a margin review'
      : paid <= plan.kill ? 'Stop this offer' : 'Revise and retest'
    return {stats, decision, canOffer: !full && !closed, pending}
  }

  function issue(plan, run, date, code) {
    check(review(plan,run,date).canOffer, 'Enrollment has ended.')
    const row = {code,date,outcome:'open',paidOn:'',cost:0}
    const next = {...run, entries:[...run.entries,row]}
    review(plan,next,date)
    return next
  }

  const model = {start, issue, review}
  if (typeof module !== 'undefined') module.exports = model
  else root.wtp = model
})(globalThis)
