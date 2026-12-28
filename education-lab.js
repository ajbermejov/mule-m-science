'use strict'
;(() => {
  const get = id => document.getElementById(id)
  const lab = get('eduLab')
  if (!lab || typeof torso === 'undefined' || typeof measurements === 'undefined') return
  const series = [torso.RA, torso.LA, torso.LL, torso.II, torso.III, measurements.ll]
  if (!series.every(a => a.length === 701 && a.every(Number.isFinite))) return

  const range = get('eduAt'), graph = get('eduGraph'), paired = get('eduGraphIII')
  const methods = get('eduProtocol')
  const modes = Array.from(lab.querySelectorAll('[data-trace]'))
  let mode = 'II'
  const fixed = (x, digits = 3) => {
    const s = Math.abs(x).toFixed(digits)
    return (Number(s) === 0 ? '' : x < 0 ? '−' : '+') + s
  }
  const time = () => Number(range.value)
  function seek(t) {
    range.value = Math.max(0, Math.min(700, t))
    read()
  }
  // Draw each complete series at its display width. Moving the cursor leaves the trace intact.
  function trace(el, lead) {
    const w = Math.max(208, el.clientWidth), h = el.clientHeight || 232
    const left = 47, right = w - 18, top = 29, bottom = h - 30
    const values = torso[lead], small = mode === 'II'
    const lo = small ? -0.8 : -1.6, hi = small ? 0.6 : 0.8
    const x = t => left + t * (right - left) / 700
    const y = v => top + (hi - v) * (bottom - top) / (hi - lo)
    const ink = lead === 'II' ? '#00529d' : '#aa4300'
    const tick = w < 380 ? 200 : 100
    let lines = ''
    for (let t = 0; t <= 700; t += 20) {
      const px = x(t)
      lines += `<path stroke="${t % 100 ? '#edf3f6' : '#cedee7'}" d="M${px} ${top}V${bottom}"/>`
      if (t === 700 || (t % tick === 0 && (w >= 315 || t !== 600))) {
        lines += `<text x="${px}" y="${h - 9}" text-anchor="middle">${t}</text>`
      }
    }
    for (let j = -4; j <= (small ? 3 : 2); j++) {
      const v = j * (small ? .2 : .4), py = y(v)
      lines += `<path stroke="${j ? '#dfe9ef' : '#748ea6'}" d="M${left} ${py}H${right}"/>
        <text x="39" text-anchor="end" y="${py + 4}">${j ? fixed(v, 1) : '0'}</text>`
    }
    const points = values.map((v, t) => x(t).toFixed(2) + ',' + y(v).toFixed(2)).join(' ')
    el.setAttribute('viewBox', `0 0 ${w} ${h}`)
    el.innerHTML = `<g fill="#314e62"><text x="12" y="16">mV</text>
      <text x="${right}" y="16" text-anchor="end">ms</text>${lines}</g>
      <polyline fill="none" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round" points="${points}"/>
      <path class="edu-mark" stroke="#092842" stroke-dasharray="4 3" stroke-width="1.5" d="M0 24V${bottom}"/>
      <g class="edu-clock"><rect width="64" height="22" rx="3" x="-32" fill="#103954"/>
      <text fill="white" text-anchor="middle" y="15"></text></g>
      <circle r="5" stroke="white" stroke-width="1.6" fill="${ink}"/>`
    el.onclick = e => {
      const b = el.getBoundingClientRect()
      seek(Math.round(((e.clientX - b.left) * w / b.width - left) * 700 / (right - left)))
    }
    const marker = el.querySelector('.edu-mark'), tag = el.querySelector('.edu-clock'), dot = el.querySelector('circle')
    return t => {
      const px = x(t)
      marker.setAttribute('transform', `translate(${px} 0)`)
      dot.setAttribute('cx', px)
      dot.setAttribute('cy', y(values[t]))
      tag.setAttribute('transform', `translate(${Math.max(67, Math.min(w - 62, px))} 0)`)
      tag.querySelector('text').textContent = t + ' ms'
      el.setAttribute('aria-label', `Lead ${lead}, ${fixed(values[t], 4)} mV at ${t} ms. Full trace, 0 to 700 ms.`)
    }
  }

  let markers = []
  function draw() {
    const both = mode === 'both'
    get('eduCompare').hidden = !both
    graph.previousElementSibling.hidden = !both
    markers = [trace(graph, both ? 'II' : mode)]
    if (both) markers.push(trace(paired, 'III'))
    read()
  }
  function protocol(t) {
    const {II, III} = torso
    get('eduEquation').textContent = `At ${t} ms, II − III = LA − RA = ${fixed(II[t] - III[t], 4)} mV. The left leg potential cancels in this difference.`
    const start = Math.min(696, Math.max(0, t - 2))
    let rows = ''
    for (let i = start; i < start + 5; i++) {
      rows += `<tr${i === t ? ' aria-current="true"' : ''}><th scope="row">${i}</th><td>${fixed(II[i], 4)}</td><td>${fixed(III[i], 4)}</td><td>${fixed(II[i] - III[i], 4)}</td></tr>`
    }
    get('eduRows').innerHTML = rows
    const moved = measurements.ll[t]
    get('eduShift').textContent = `At ${t} ms, moving LL from node 3569 to node 4466 changes lead II from ${fixed(II[t], 4)} to ${fixed(moved, 4)} mV (Δ = ${fixed(moved - II[t], 4)} mV). The right arm electrode stays fixed.`
  }
  function read() {
    const t = time(), {II, III, LL, RA, LA} = torso
    const columns = mode === 'both'
      ? [['Lead II', II[t]], ['Lead III', III[t]], ['II − III', II[t] - III[t]]]
      : [['Lead ' + mode, torso[mode][t]], ['LL potential', LL[t]], mode === 'II' ? ['RA potential', RA[t]] : ['LA potential', LA[t]]]
    markers.forEach(mark => mark(t))
    get('eduMs').textContent = t + ' ms'
    get('eduPrev').disabled = t === 0
    get('eduNext').disabled = t === 700
    range.setAttribute('aria-valuetext', t + ' ms, ' + columns.map(([label, v]) => label + ' ' + fixed(v) + ' mV').join(', '))
    get('eduValues').innerHTML = columns.map(([label, v]) =>
      `<div><span>${label}</span><b>${fixed(v)} <small>mV</small></b></div>`).join('')
    if (methods.open) protocol(t)
  }
  modes.forEach(b => {
    b.onclick = () => {
      mode = b.dataset.trace
      modes.forEach(k => k.setAttribute('aria-pressed', String(k === b)))
      draw()
    }
  })
  range.oninput = read
  get('eduPrev').onclick = () => seek(time() - 1)
  get('eduNext').onclick = () => seek(time() + 1)
  get('eduReset').onclick = () => seek(202)
  methods.ontoggle = () => { if (methods.open) protocol(time()) }
  lab.hidden = false
  draw()
  if (typeof ResizeObserver === 'function') {
    let width = lab.clientWidth, height = graph.clientHeight
    new ResizeObserver(() => {
      if (lab.clientWidth && (lab.clientWidth !== width || graph.clientHeight !== height)) {
        width = lab.clientWidth; height = graph.clientHeight; draw()
      }
    }).observe(lab)
  } else window.addEventListener('resize', draw)
})()

