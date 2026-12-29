// MULE-M 1.8.2, module 01. Isolated cell only. See LICENSE and mule/LICENCIAS.txt
// in the original distribution. Time in ms. BR voltage in mV. MS voltage is dimensionless.
;(function (root) {
  'use strict'

  const initial = model => ({
    amplitude: model === 'br' ? 50 : 0.2,
    width: 1,
    second: false,
    interval: 360,
    na: 4,
    ca: 0.09,
    k: 1,
    cm: 1,
    tin: 0.3,
    tout: 6,
    open: 120,
    close: 150,
    gate: 0.13,
  })
  const start = 40
  const sample = 0.1
  const stepsPerSample = 10
  const integrationStep = sample / stepsPerSample
  const brInitial = [-84.624, 0.011, 0.988, 0.975, 0.003, 0.994, 0.0001, 0.0001] // V,m,h,j,d,f,x1,Cai

  // Slider limits and steps from the isolated cell view.
  const common = [
    ['width', 'Duration', 'Δt', 0.5, 2, 0.1, 'ms'],
    ['interval', 'Interval', 'S₁−S₂', 60, 500, 5, 'ms'],
  ]
  const controls = {
    br: [
      ['na', 'Fast sodium', 'gNa', 0, 6, 0.1, 'mS/cm²'],
      ['ca', 'Slow inward', 'gs', 0.02, 0.16, 0.005, 'mS/cm²'],
      ['k', 'Potassium', 'kK', 0.6, 1.8, 0.05, '×'],
      ['cm', 'Capacitance', 'Cm', 0.7, 1.5, 0.05, 'µF/cm²'],
      ['amplitude', 'Intensity', 'Istim', 0, 70, 1, 'µA/cm²'],
      ...common,
    ],
    ms: [
      ['tin', 'Inward', 'τin', 0.15, 0.6, 0.01, 'ms'],
      ['tout', 'Outward', 'τout', 3, 10, 0.1, 'ms'],
      ['open', 'Opening', 'τopen', 50, 250, 5, 'ms'],
      ['close', 'Closing', 'τclose', 60, 240, 5, 'ms'],
      ['gate', 'Threshold', 'vgate', 0.07, 0.3, 0.01, ''],
      ['amplitude', 'Intensity', 'Jstim', 0, 0.4, 0.01, 'ms⁻¹'],
      ...common,
    ],
  }

  function checkModel(model) {
    if (model !== 'br' && model !== 'ms') throw new RangeError('Choose br or ms.')
  }

  function defaults(model) {
    checkModel(model)
    return initial(model)
  }

  function fields(model) {
    checkModel(model)
    return controls[model].map(([key, label, symbol, min, max, step, unit]) =>
      ({ key, label, symbol, min, max, step, unit }))
  }

  function checkedParams(model, params) {
    const p = defaults(model)
    if (params === null || typeof params !== 'object' || Array.isArray(params))
      throw new TypeError('Expected a set of cell parameters.')
    for (const [key, value] of Object.entries(params)) {
      if (!Object.prototype.hasOwnProperty.call(p, key)) throw new TypeError('Unknown cell parameter.')
      if (key === 'second' ? typeof value !== 'boolean' : !Number.isFinite(value))
        throw new TypeError('Invalid value for ' + key + '.')
      p[key] = value
    }
    for (const [key, , , min, max, step] of controls[model]) {
      const n = (p[key] - min) / step
      if (p[key] < min || p[key] > max || Math.abs(n - Math.round(n)) > 1e-8)
        throw new RangeError('Value outside the slider settings for ' + key + '.')
    }
    return p
  }

  const exp = Math.exp,
    em1 = Math.expm1
  // Removable singularities at -47 and -23 mV.
  function trap(z) {
    return Math.abs(z) < 1e-7 ? 1 - z / 2 + (z * z) / 12 : z / em1(z)
  }
  function rates(v, r) {
    r[0] = 10 * trap(-0.1 * (v + 47))
    r[1] = 40 * exp(-0.056 * (v + 72))
    r[2] = 0.126 * exp(-0.25 * (v + 77))
    r[3] = 1.7 / (1 + exp(-0.082 * (v + 22.5)))
    r[4] = (0.055 * exp(-0.25 * (v + 78))) / (1 + exp(-0.2 * (v + 78)))
    r[5] = 0.3 / (1 + exp(-0.1 * (v + 32)))
    r[6] = (0.095 * exp(-(v - 5) / 100)) / (1 + exp(-(v - 5) / 13.89))
    r[7] = (0.07 * exp(-(v + 44) / 59)) / (1 + exp((v + 44) / 20))
    r[8] = (0.012 * exp(-(v + 28) / 125)) / (1 + exp((v + 28) / 6.67))
    r[9] = (0.0065 * exp(-(v + 30) / 50)) / (1 + exp(-(v + 30) / 5))
    r[10] = (0.0005 * exp((v + 50) / 12.1)) / (1 + exp((v + 50) / 17.5))
    r[11] = (0.0013 * exp(-(v + 20) / 16.67)) / (1 + exp(-(v + 20) / 25))
  }
  function currents(y, p, out) {
    const v = y[0],
      ca = y[7] // mM
    const es = -82.3 - 13.0287 * Math.log(0.001 * ca)
    out[0] = (p.na * y[1] ** 3 * y[2] * y[3] + 0.003) * (v - 50)
    out[1] = p.ca * y[4] * y[5] * (v - es)
    out[2] = (p.k * 0.8 * y[6] * em1(0.04 * (v + 77))) / exp(0.04 * (v + 35))
    out[3] =
      p.k *
      0.35 *
      ((4 * em1(0.04 * (v + 85))) / (exp(0.08 * (v + 53)) + exp(0.04 * (v + 53))) +
        5 * trap(-0.04 * (v + 23)))
  }
  const slope = (I, p, stim) => (stim - I[0] - I[1] - I[2] - I[3]) / p.cm
  // Exponential gate updates at a fixed voltage and calcium update at fixed slow current.
  function advanceBR(y, at, out, dt, p, stim, r, I) {
    rates(at[0], r)
    currents(at, p, I)
    const rate = slope(I, p, stim)
    out[0] = y[0] + dt * rate
    for (let i = 1; i <= 6; i++) {
      const a = r[2 * i - 2],
        sum = a + r[2 * i - 1]
      out[i] = y[i] - (a / sum - y[i]) * em1(-dt * sum)
    }
    out[7] = y[7] - (0.0001 - (0.0001 * I[1]) / 0.07 - y[7]) * em1(-0.07 * dt)
    return rate
  }
  function msIn(v, h, p) {
    return (h * v * v * (1 - v)) / p.tin
  }
  function stepMS(y, p, dt, stim) {
    const v = y[0],
      h = y[1],
      a = v < p.gate ? 1 : 0,
      tau = a ? p.open : p.close
    const rate = msIn(v, h, p) - v / p.tout + stim
    const midV = v + 0.5 * dt * rate
    const midH = a + (h - a) * exp((-0.5 * dt) / tau)
    y[0] = v + dt * (msIn(midV, midH, p) - midV / p.tout + stim)
    const target = midV < p.gate ? 1 : 0
    y[1] = target + (h - target) * exp(-dt / (target ? p.open : p.close))
    return rate
  }
  function simulate(model, params = {}) {
    const substeps = stepsPerSample
    const p = checkedParams(model, params)
    const br = model === 'br',
      duration = p.second ? 1000 : 600,
      len = duration / sample + 1
    const dt = sample / substeps,
      series = () => new Float64Array(len)
    const v = series(),
      dv = series(),
      ca = series(),
      stim = series()
    const ions = Array.from({ length: br ? 4 : 2 }, series),
      gates = Array.from({ length: br ? 6 : 1 }, series)
    const y = new Float64Array(br ? brInitial : [0, 1]),
      mid = new Float64Array(8),
      r = new Float64Array(12),
      I = new Float64Array(4)
    const first = Math.round(start / sample),
      next = first + Math.round(p.interval / sample),
      width = Math.round(p.width / sample)
    let internalMax = -Infinity, internalIndex = first * substeps
    for (let i = 0; i < len; i++) {
      const pulse = (i >= first && i < first + width) || (p.second && i >= next && i < next + width)
      stim[i] = pulse ? p.amplitude : 0
      v[i] = y[0]
      if (!Number.isFinite(y[0]) || (br && !(y[7] > 0)))
        throw Error('Solution outside model domain.')
      for (let k = 0; k < gates.length; k++) gates[k][i] = y[k + 1]
      if (br) {
        currents(y, p, I)
        for (let k = 0; k < 4; k++) ions[k][i] = I[k]
        dv[i] = slope(I, p, stim[i])
        ca[i] = y[7]
      } else {
        ions[0][i] = msIn(y[0], y[1], p)
        ions[1][i] = -y[0] / p.tout
        dv[i] = ions[0][i] + ions[1][i] + stim[i]
      }
      for (let j = 0; j < substeps; j++) {
        // Observe the existing derivative at each step start, excluding midpoint predictors.
        const rate = br ? advanceBR(y, y, mid, dt * 0.5, p, stim[i], r, I) : stepMS(y, p, dt, stim[i])
        if (br) advanceBR(y, mid, y, dt, p, stim[i], r, I)
        if (i >= first && i < first + 500 && (!p.second || i < next) && rate > internalMax) {
          internalMax = rate
          internalIndex = i * substeps + j
        }
      }
    }
    // Restrict S1 metrics to samples before the optional second stimulus.
    const end = p.second ? next : len,
      rest = v[first]
    let peakAt = first,
      up = first
    for (let i = first; i < end; i++) {
      if (v[i] > v[peakAt]) peakAt = i
      if (i < first + 500 && dv[i] > dv[up]) up = i
    }
    const peak = v[peakAt],
      captured = peak > (br ? 0 : 0.5),
      threshold = rest + 0.1 * (peak - rest)
    let apd = null
    if (captured)
      for (let i = peakAt + 1; i < end; i++) {
        if (v[i] <= threshold && v[i - 1] > threshold) {
          apd = (i - 1 - up + (v[i - 1] - threshold) / (v[i - 1] - v[i])) * sample
          break
        }
      }
    return {
      model,
      params: { ...p },
      duration,
      v,
      dv,
      stim,
      ca,
      ions,
      gates,
      upstroke: upstrokeCheck(dv, first, up, peakAt, sample, dt, internalMax, internalIndex, captured, apd),
      metrics: { peak, maxRate: dv[up], apd, captured },
    }
  }
  // Preserve the reported APD90. Only its origin changes in the optional comparison.
  function upstrokeCheck(dv, first, up, peakAt, sample, step, internalMax, internalIndex, captured, apd) {
    let candidate = up
    if (captured) {
      for (let i = first + Math.round(50 / sample); i <= peakAt; i++) {
        if (dv[i] > dv[candidate]) candidate = i
      }
    }
    const late = candidate !== up
    return {
      start: first * sample, sample, step, sampledAt: up * sample,
      internalMax, internalAt: internalIndex * step,
      late, lateMax: late ? dv[candidate] : null, lateAt: late ? candidate * sample : null,
      recovery: apd === null ? null : up * sample + apd,
      alternate: late && apd !== null ? apd - (candidate - up) * sample : null,
    }
  }

  function upstrokeCSV(trace) {
    const { model, params, metrics, upstroke: u } = trace
    const br = model === 'br'
    const keys = br ? ['na','ca','k','cm'] : ['tin','tout','open','close','gate']
    keys.push('amplitude','width','second','interval')
    return [
      ['model','slope_unit','S1_ms','window_ms','sample_ms','step_ms','sample_max','sample_max_at_ms',
        'step_max','step_max_at_ms','captured','recovery90_ms','APD90_sample_ms','late_upstroke',
        'late_sample_max','late_sample_max_at_ms','duration_from_late_sample_ms',...keys.map(k => 'param_' + k)],
      [model,br ? 'mV/ms' : '1/ms',u.start,50,u.sample,u.step,metrics.maxRate,u.sampledAt,
        u.internalMax,u.internalAt,+metrics.captured,u.recovery,metrics.apd,+u.late,
        u.lateMax,u.lateAt,u.alternate,...keys.map(k => Number(params[k]))],
    ].map(row => row.join(',')).join('\r\n')
  }

  function csv(trace) {
    const br = trace.model === 'br'
    const fields = br
      ? [
          'Vm_mV',
          'dVm_mV_ms',
          'Istim_uA_cm2',
          'INa_uA_cm2',
          'Is_uA_cm2',
          'Ix1_uA_cm2',
          'IK1_uA_cm2',
          'm',
          'h',
          'j',
          'd',
          'f',
          'x1',
          'Cai_mM',
        ]
      : ['v', 'dv_per_ms', 'Jstim_per_ms', 'Jin_per_ms', 'Jout_per_ms', 'h']
    const params = Object.entries(trace.params).filter(
      ([key]) => !(br ? ['tin', 'tout', 'open', 'close', 'gate'] : ['na', 'ca', 'k', 'cm']).includes(key),
    )
    const result = [['t_ms', ...fields, ...params.map(([k]) => 'param_' + k)].join(',')]
    const cols = [trace.v, trace.dv, trace.stim, ...trace.ions, ...trace.gates, ...(br ? [trace.ca] : [])]
    const suffix = params.map(([, v]) => Number(v)).join(',')
    for (let i = 0; i < trace.v.length; i++)
      result.push(
        [(i * sample).toFixed(1), ...cols.map((c) => Number(c[i].toPrecision(9))), suffix].join(','),
      )
    return result.join('\r\n')
  }

  root.MuleCell = Object.freeze({ defaults, fields, simulate, csv, upstrokeCSV, start, sample, integrationStep })
})(typeof window === 'undefined' ? globalThis : window)
