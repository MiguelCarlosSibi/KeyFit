export const KEY_DEFINITIONS = {
  'ansi-core': {
    id: 'ansi-core',
    name: 'Core Alphas & Standard Modifiers',
    unit: '1u–2.25u',
    row: 'R1–R4',
    why: 'Base alphanumeric keys, Tab, Caps Lock, Enter, and standard Left Shift.',
    fix: 'Requires a full base keycap set (alphas + modifiers).',
  },
  'spacebar-6.25u': {
    id: 'spacebar-6.25u',
    name: '6.25u Spacebar',
    unit: '6.25u',
    row: 'R4',
    why: 'Standard ANSI/ISO bottom-row spacebar length.',
    fix: 'Add a 6.25u spacebar kit or choose a standard base kit.',
  },
  'spacebar-7u': {
    id: 'spacebar-7u',
    name: '7u Tsangan Spacebar',
    unit: '7u',
    row: 'R4',
    why: 'Tsangan/WKL/HHKB bottom rows require a wider 7u spacebar with matching 7u stabilizer wire.',
    fix: 'Look for a Base Kit with Tsangan support or purchase a dedicated Spacebars add-on kit.',
  },
  'rshift-2.75u': {
    id: 'rshift-2.75u',
    name: '2.75u Right Shift',
    unit: '2.75u',
    row: 'R4',
    why: 'Full-width Right Shift used on standard 60%, TKL, and Full-size boards.',
    fix: 'Included in almost all standard 104-key and full base sets.',
  },
  'rshift-1.75u': {
    id: 'rshift-1.75u',
    name: '1.75u Right Shift',
    unit: '1.75u',
    row: 'R4',
    why: 'Compact 65%, 75%, and Tsangan boards shorten Right Shift to make room for the Up arrow or Fn key.',
    fix: 'Needs a 65%/75% compatibility kit or a 120+ key enthusiast base set. Standard 104-key sets omit this key.',
  },
  'bottom-1.25u': {
    id: 'bottom-1.25u',
    name: '1.25u Bottom Row Modifiers',
    unit: '1.25u',
    row: 'R4',
    why: 'Standard Ctrl, Win/Cmd, and Alt modifiers flanking the spacebar.',
    fix: 'Included in standard ANSI/ISO kits.',
  },
  'bottom-1u': {
    id: 'bottom-1u',
    name: '1u Right Bottom Row Modifiers (Alt / Fn / Ctrl)',
    unit: '1u',
    row: 'R4',
    why: '65% and 75% layouts shrink right-side bottom modifiers to 1u to fit the arrow cluster.',
    fix: 'Add a 65%/75% modifier kit, or temporarily substitute 1u R4 novelties/numpad keys.',
  },
  'bottom-1.5u': {
    id: 'bottom-1.5u',
    name: '1.5u Tsangan Bottom Row Modifiers',
    unit: '1.5u',
    row: 'R4',
    why: 'Tsangan bottom rows pair a 7u spacebar with 1.5u Ctrl and Alt keys.',
    fix: 'Requires an enthusiast Base Kit or Tsangan/WKL modifier kit.',
  },
  'iso-enter': {
    id: 'iso-enter',
    name: 'ISO Enter Key',
    unit: '1.5u / 2.25u vertical',
    row: 'R2–R3',
    why: 'ISO PCBs use a vertical L-shaped Enter key that an ANSI Enter cannot cover.',
    fix: 'Requires a set with ISO support or a matching International / ISO add-on kit.',
  },
  'lshift-1.25u': {
    id: 'lshift-1.25u',
    name: '1.25u ISO Left Shift (+ extra 1u key)',
    unit: '1.25u + 1u',
    row: 'R4',
    why: 'ISO splits the ANSI 2.25u Left Shift into a 1.25u Shift and an adjacent 1u symbol key.',
    fix: 'Requires an ISO / International add-on kit with a 1.25u Shift key.',
  },
  'split-backspace': {
    id: 'split-backspace',
    name: 'Split Backspace (2x 1u R1)',
    unit: '1u + 1u',
    row: 'R1',
    why: 'Split backspace replaces the 2u Backspace with two 1u keys (typically `~` and `Del` / `BS`).',
    fix: 'Choose a base kit with split-backspace keys or use two 1u R1 novelty caps.',
  },
  'fn-row': {
    id: 'fn-row',
    name: 'Function Row (F1–F12)',
    unit: '1u (x12)',
    row: 'R1',
    why: '75%, TKL, and Full-size boards include a dedicated top Function row.',
    fix: 'Avoid 60%/65%-only keycap kits; pick at least an 87-key TKL or larger set.',
  },
  'nav-tkl': {
    id: 'nav-tkl',
    name: 'TKL Navigation Cluster & Arrows',
    unit: '1u (x13)',
    row: 'R1–R4',
    why: 'TKL and Full-size boards require Ins, Home, PgUp, Del, End, PgDn, PrtSc, ScrLk, Pause, and Arrow keys.',
    fix: 'Pick a TKL (87-key) or larger keycap set.',
  },
  'nav-compact': {
    id: 'nav-compact',
    name: 'Compact Nav Column (Del / Home / PgUp / PgDn)',
    unit: '1u (x4)',
    row: 'R1–R4 vertical',
    why: '65% and 75% boards stack navigation keys vertically along the right edge across R1 to R4.',
    fix: 'Look for sets with alternate R1–R4 Home/PgUp/PgDn/End caps, or choose a uniform profile (XDA/DSA) so any row matches.',
  },
  numpad: {
    id: 'numpad',
    name: 'Full Numpad Cluster (17 Keys)',
    unit: '1u–2u vertical',
    row: 'R1–R4',
    why: 'Full-size boards require digits 0–9, 2u Numpad 0, and vertical 2u Plus/Enter keys.',
    fix: 'Pick a 104+ key full base set or purchase a separate Numpad add-on kit.',
  },
}

export function getRequiredKeys(kb) {
  if (!kb) return []
  if (Array.isArray(kb.requiredKeys) && kb.requiredKeys.length > 0) {
    return kb.requiredKeys
  }
  const keys = ['ansi-core']
  keys.push(kb.spacebar === '7u' ? 'spacebar-7u' : 'spacebar-6.25u')

  const isCompact = kb.size === '65%' || kb.size === '75%'
  keys.push(isCompact || kb.rightShift === '1.75u' ? 'rshift-1.75u' : 'rshift-2.75u')
  keys.push('bottom-1.25u')
  if (isCompact) {
    keys.push('bottom-1u', 'nav-compact')
  }
  if (kb.size === '75%' || kb.size === 'TKL' || kb.size === 'Full') {
    keys.push('fn-row')
  }
  if (kb.size === 'TKL' || kb.size === 'Full') {
    keys.push('nav-tkl')
  }
  if (kb.size === 'Full') {
    keys.push('numpad')
  }
  if (kb.layout === 'ISO') {
    keys.push('iso-enter', 'lshift-1.25u')
  }
  return keys
}

export function checkKeycaps(kb, cap) {
  if (cap.kind === 'scissor') return { fits: false, why: 'Scissor-switch keycaps do not fit mechanical switches' }
  if ((cap.kind === 'low') !== kb.low) return { fits: false, why: kb.low ? 'This board needs low-profile keycaps' : 'Low-profile keycaps will not sit on standard MX switches' }
  return { fits: true, why: `${cap.name} (${cap.height} mm) fits this board` }
}

export function checkSwitch(kb, sw) {
  const magnetic = kb.socket === 'magnetic'
  if (magnetic !== (sw.kind === 'magnetic')) return { fits: false, why: magnetic ? 'This board only takes magnetic switches' : 'Magnetic switches need a Hall-effect board' }
  if ((sw.kind === 'low') !== kb.low) return { fits: false, why: kb.low ? 'This board needs low-profile switches' : 'Low-profile switches will not fit this plate' }
  if (kb.socket === '3-pin solder' && sw.pins === 5) return { fits: false, why: '5-pin switch needs clipped legs on a 3-pin board' }
  return { fits: true, why: `Fits ${kb.socket} cleanly` }
}

export function checkKeycapSet(kb, set, profiles = []) {
  if (!kb || !set) return null

  const checks = []
  const blockers = []
  const warnings = []

  // 1. Stem & profile height compatibility
  if (set.kind === 'scissor') {
    const detail = 'Scissor-switch keycaps cannot mount on MX, low-profile, or magnetic switch stems.'
    checks.push({ id: 'stem', label: 'Switch stem & height', status: 'fail', detail })
    blockers.push(detail)
  } else if ((set.kind === 'low') !== Boolean(kb.low)) {
    const detail = kb.low
      ? `${kb.name} is a low-profile board — full-height ${set.profile} keycaps will bottom out on the plate.`
      : `${set.name} is a low-profile keycap set and will not clear standard-height MX switches on ${kb.name}.`
    checks.push({ id: 'stem', label: 'Switch stem & height', status: 'fail', detail })
    blockers.push(detail)
  } else {
    checks.push({
      id: 'stem',
      label: 'Switch stem & height',
      status: 'pass',
      detail: `${set.stem} stems (${set.profile} profile) match ${kb.low ? 'low-profile' : 'standard MX'} switch geometry.`,
    })
  }

  // 2. Layout (ANSI / ISO)
  const layoutSupported = (set.layouts ?? ['ANSI']).includes(kb.layout)
  if (!layoutSupported) {
    const detail = `${kb.name} uses an ${kb.layout} layout, but ${set.name} only supports ${(set.layouts ?? ['ANSI']).join(', ')}.`
    checks.push({ id: 'layout', label: `${kb.layout} layout support`, status: 'fail', detail })
    blockers.push(detail)
  } else {
    checks.push({
      id: 'layout',
      label: `${kb.layout} layout support`,
      status: 'pass',
      detail: `Set includes native ${kb.layout} layout coverage.`,
    })
  }

  // 3. Required key coverage
  const reqIds = getRequiredKeys(kb)
  const included = new Set(set.includedKeys ?? [])
  const requiredKeys = reqIds.map((id) => KEY_DEFINITIONS[id]).filter(Boolean)
  const coveredKeys = requiredKeys.filter((k) => included.has(k.id))
  const missingKeys = requiredKeys.filter((k) => !included.has(k.id))
  const coveragePct = requiredKeys.length > 0 ? Math.round((coveredKeys.length / requiredKeys.length) * 100) : 100

  if (missingKeys.length > 0) {
    const detail = `Missing ${missingKeys.length} required key group${missingKeys.length > 1 ? 's' : ''}: ${missingKeys.map((k) => k.name).join(', ')}.`
    checks.push({ id: 'coverage', label: 'Keycap kit coverage', status: 'fail', detail })
    blockers.push(detail)
  } else {
    checks.push({
      id: 'coverage',
      label: 'Keycap kit coverage',
      status: 'pass',
      detail: `Covers all ${requiredKeys.length} required key groups (${set.keyCount} keys in kit).`,
    })
  }

  // 4. North-facing LED interference check (Cherry profile on north-facing standard MX boards)
  const profileObj = profiles.find((p) => p.id === set.profileId)
  const isCherry = set.profileId === 'cherry' || set.profile?.toLowerCase() === 'cherry'
  if (isCherry && kb.ledOrientation === 'north-facing' && !kb.low && set.kind === 'standard') {
    const detail = `${kb.name} has north-facing LEDs. Thick Cherry-profile keycaps (${set.thickness} mm) can strike switch housings on Row 3 unless paired with long-pole switches.`
    checks.push({ id: 'interference', label: 'LED / housing clearance', status: 'warn', detail })
    warnings.push(detail)
  } else {
    checks.push({
      id: 'interference',
      label: 'LED / housing clearance',
      status: 'pass',
      detail: kb.ledOrientation === 'south-facing'
        ? 'South-facing PCB avoids Cherry-profile switch housing interference.'
        : 'Profile geometry clears north-facing switch housings.',
    })
  }

  // 5. Row sculpting check on compact nav columns
  const isSculpted = profileObj ? profileObj.sculpted : ['Cherry', 'OEM', 'SA', 'KAT', 'Tai Hao'].includes(set.profile)
  if ((kb.size === '65%' || kb.size === '75%') && isSculpted && included.has('nav-compact')) {
    checks.push({
      id: 'sculpt',
      label: 'Row profile sculpting',
      status: 'pass',
      detail: `Includes sculpted R1–R4 navigation keys for ${kb.size} right-edge columns.`,
    })
  } else if ((kb.size === '65%' || kb.size === '75%') && !isSculpted && set.kind !== 'scissor') {
    checks.push({
      id: 'sculpt',
      label: 'Row profile sculpting',
      status: 'pass',
      detail: `Uniform ${set.profile} profile lets you place navigation keys on any row without height mismatch.`,
    })
  }

  let status = 'fits'
  if (blockers.length > 0) status = 'incompatible'
  else if (warnings.length > 0) status = 'warning'

  let summary = `${set.name} fits ${kb.name} with full key coverage.`
  if (status === 'warning') {
    summary = `${set.name} covers every key on ${kb.name}, with a minor north-facing LED interference note.`
  } else if (status === 'incompatible') {
    summary = missingKeys.length > 0 && blockers.length === 1
      ? `${set.name} mounts on ${kb.name} switches, but is missing ${missingKeys.length} required key group${missingKeys.length > 1 ? 's' : ''}.`
      : `${set.name} is not compatible with ${kb.name}.`
  }

  return {
    status,
    fits: status !== 'incompatible',
    cleanFit: status === 'fits',
    coveragePct,
    requiredKeys,
    coveredKeys,
    missingKeys,
    checks,
    warnings,
    blockers,
    summary,
  }
}

export function checkSwitchDetailed(kb, sw) {
  if (!kb || !sw) return null

  const checks = []
  const blockers = []
  const warnings = []
  let needsMod = false
  let fixTip = ''

  // 1. Socket / sensing technology
  const isMagneticBoard = kb.socket === 'magnetic'
  const isMagneticSwitch = sw.kind === 'magnetic'
  if (isMagneticBoard !== isMagneticSwitch) {
    const detail = isMagneticBoard
      ? `${kb.name} uses a Hall-effect magnetic PCB and cannot read mechanical leaf-contact switches.`
      : `${sw.name} is a Hall-effect magnetic switch and has no electrical metal contact pins for a mechanical PCB.`
    checks.push({ id: 'tech', label: 'Socket & PCB technology', status: 'fail', detail })
    blockers.push(detail)
  } else {
    checks.push({
      id: 'tech',
      label: 'Socket & PCB technology',
      status: 'pass',
      detail: isMagneticBoard
        ? 'Hall-effect magnetic sensor matches board PCB.'
        : 'Standard mechanical electrical pinout matches PCB.',
    })
  }

  // 2. Profile height / plate footprint
  const isLowBoard = Boolean(kb.low)
  const isLowSwitch = sw.kind === 'low'
  if (isLowBoard !== isLowSwitch) {
    const detail = isLowBoard
      ? `${kb.name} requires low-profile switches; standard-height switches will not seat in its thin plate/PCB.`
      : `${sw.name} is a low-profile switch with a different pin footprint than full-height MX PCBs.`
    checks.push({ id: 'height', label: 'Switch profile & footprint', status: 'fail', detail })
    blockers.push(detail)
  } else {
    checks.push({
      id: 'height',
      label: 'Switch profile & footprint',
      status: 'pass',
      detail: isLowBoard ? 'Low-profile housing & pin footprint match.' : 'Standard full-height MX plate cutout (14×14 mm) matches.',
    })
  }

  // 3. Pin count (3-pin vs 5-pin)
  if (!blockers.length) {
    if (kb.socket === '3-pin solder' && sw.pins === 5) {
      needsMod = true
      const detail = `${kb.name} has a 3-pin PCB, while ${sw.name} is a 5-pin PCB-mount switch.`
      fixTip = 'Use flush cutters to snip the two outer plastic positioning pins flush with the bottom housing so the switch fits a 3-pin board.'
      checks.push({ id: 'pins', label: 'Pin compatibility (3-pin vs 5-pin)', status: 'warn', detail })
      warnings.push(detail)
    } else {
      checks.push({
        id: 'pins',
        label: 'Pin compatibility (3-pin vs 5-pin)',
        status: 'pass',
        detail: `${sw.pins}-pin switch seats directly into ${kb.socket} sockets with no modification.`,
      })
    }
  }

  // 4. LED / RGB clearance
  if (sw.ledSlot === 'Through-hole') {
    const detail = `${sw.name} has an opaque housing with a through-hole LED slot — SMD RGB backlighting on ${kb.name} will be heavily dimmed.`
    checks.push({ id: 'led', label: 'Backlight / LED clearance', status: 'warn', detail })
    warnings.push(detail)
  } else {
    checks.push({
      id: 'led',
      label: 'Backlight / LED clearance',
      status: 'pass',
      detail: `SMD LED cutout clears ${kb.ledOrientation ?? 'PCB'} LEDs cleanly.`,
    })
  }

  // 5. Keycap stem compatibility
  checks.push({
    id: 'stem',
    label: 'Keycap stem interface',
    status: 'pass',
    detail: `${sw.stem ?? 'MX'} cross stem accepts ${sw.kind === 'low' ? 'low-profile MX-stem' : 'standard MX-stem'} keycaps.`,
  })

  let status = 'fits'
  if (blockers.length > 0) status = 'incompatible'
  else if (warnings.length > 0) status = 'warning'

  let summary = `${sw.name} drops cleanly into ${kb.name}.`
  if (status === 'incompatible') {
    summary = `${sw.name} is not compatible with ${kb.name}.`
  } else if (needsMod) {
    summary = `${sw.name} can fit ${kb.name} after clipping its 2 plastic PCB-mount legs.`
  } else if (warnings.length > 0) {
    summary = `${sw.name} fits ${kb.name} mechanically, with a backlight dimming note.`
  }

  return {
    status,
    fits: status !== 'incompatible',
    cleanFit: status === 'fits',
    needsMod,
    fixTip,
    checks,
    warnings,
    blockers,
    summary,
  }
}

export function findCompatibleKeycapSets(kb, sets = [], profiles = []) {
  return sets
    .map((set) => ({ set, result: checkKeycapSet(kb, set, profiles) }))
    .filter((entry) => entry.result && entry.result.fits && entry.result.missingKeys.length === 0)
    .sort((a, b) => (a.result.cleanFit === b.result.cleanFit ? 0 : a.result.cleanFit ? -1 : 1))
}

export function findCompatibleSwitches(kb, switches = []) {
  return switches
    .map((sw) => ({ sw, result: checkSwitchDetailed(kb, sw) }))
    .filter((entry) => entry.result && entry.result.fits)
    .sort((a, b) => (a.result.cleanFit === b.result.cleanFit ? 0 : a.result.cleanFit ? -1 : 1))
}

export function buildMissingKeysMarkdown(kb, set, report) {
  if (!kb || !set || !report) return ''
  const lines = [
    `# KeyFit Missing Keys Report`,
    `Keyboard: ${kb.name} (${kb.size} ${kb.layout}, ${kb.socket}${kb.low ? ', low profile' : ''})`,
    `Keycap Set: ${set.name} (${set.profile}, ${set.keyCount} keys, ${set.material})`,
    `Coverage: ${report.coveragePct}% (${report.coveredKeys.length}/${report.requiredKeys.length} required key groups)`,
    `Verdict: ${report.summary}`,
    '',
  ]
  if (report.missingKeys.length === 0) {
    lines.push('Missing Keys: None — all required keycap slots are covered.')
  } else {
    lines.push('Missing Keys:')
    report.missingKeys.forEach((k) => {
      lines.push(`- ${k.name} [${k.unit}, ${k.row}]: ${k.why} Fix: ${k.fix}`)
    })
  }
  if (report.warnings.length > 0) {
    lines.push('', 'Warnings:')
    report.warnings.forEach((w) => lines.push(`- ${w}`))
  }
  return lines.join('\n')
}

const find = (list, id) => list.find((i) => i.id === id)

export function evaluate(b, catalog) {
  const kb = b.keyboard ?? find(catalog.keyboards, b.keyboardId)
  const cap = find(catalog.keycaps, b.keycapId)
  const sw = find(catalog.switches, b.switchId)
  const capFit = cap && checkKeycaps(kb, cap)
  const swFit = sw && checkSwitch(kb, sw)
  return { kb, cap, sw, capFit, swFit, ok: Boolean(capFit?.fits && swFit?.fits) }
}
