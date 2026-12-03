import { useState, useMemo } from 'react'
import { card, input, btn, label } from '../ui.js'

const btnSecondary = 'h-11 cursor-pointer rounded-lg border border-[#3a3d41] bg-[#1f2022] px-4 text-sm font-medium text-[#e8e4dc] hover:border-[#8fa58a]'
const badgePass = 'inline-flex items-center rounded-full bg-[#8fa58a]/20 px-3 py-1 text-xs font-medium text-[#a8bca3]'
const badgeWarn = 'inline-flex items-center rounded-full bg-[#c9a96e]/20 px-3 py-1 text-xs font-medium text-[#dec38e]'
const badgeFail = 'inline-flex items-center rounded-full bg-[#b5776a]/20 px-3 py-1 text-xs font-medium text-[#d09a8e]'
const badgeNeutral = 'inline-flex items-center rounded-full bg-[#3a3d41] px-3 py-1 text-xs font-medium text-[#e8e4dc]'

const verdictBadge = {
  'Fits cleanly': badgePass,
  'Fits with warning': badgeWarn,
  'Requires modification': badgeWarn,
  'Missing keys': badgeFail,
  Incompatible: badgeFail,
}

const initialKbForm = {
  name: '',
  brand: '',
  size: '75%',
  layout: 'ANSI',
  socket: '5-pin hot-swap',
  ledOrientation: 'south-facing',
  spacebar: '6.25u',
  rightShift: '1.75u',
  low: false,
  notes: '',
}

const initialSetForm = {
  name: '',
  brand: '',
  profile: 'Cherry',
  material: 'Double-shot PBT',
  thickness: '1.5',
  keyCount: '135',
  price: '$55',
  ansi: true,
  iso: false,
  low: false,
  coversCompact: true,
  coversTklFull: true,
  coversTsangan: false,
  notes: '',
}

const initialSwForm = {
  name: '',
  brand: '',
  type: 'Linear',
  kind: 'mx',
  pins: '5',
  actuationForce: '50',
  bottomOutForce: '62',
  travel: '3.8',
  ledSlot: 'SMD',
  factoryLubed: true,
  notes: '',
}

function buildKeycapSetPayload(form) {
  const includedKeys = ['ansi-core', 'spacebar-6.25u', 'rshift-2.75u', 'bottom-1.25u']
  if (form.coversCompact) includedKeys.push('rshift-1.75u', 'bottom-1u', 'nav-compact')
  if (form.coversTklFull) includedKeys.push('fn-row', 'nav-tkl', 'numpad')
  if (form.coversTsangan) includedKeys.push('spacebar-7u', 'bottom-1.5u', 'split-backspace')
  if (form.iso) includedKeys.push('iso-enter', 'lshift-1.25u')

  const layouts = []
  if (form.ansi) layouts.push('ANSI')
  if (form.iso) layouts.push('ISO')
  if (layouts.length === 0) layouts.push('ANSI')

  const supportsSizes = ['60%']
  if (form.coversCompact) supportsSizes.push('65%', '75%')
  if (form.coversTklFull) supportsSizes.push('TKL', 'Full')

  const profileId = form.profile.toLowerCase().split(' ')[0]

  return {
    id: `comm-set-${crypto.randomUUID().slice(0, 8)}`,
    name: form.name.trim(),
    brand: form.brand.trim() || 'Community',
    profileId,
    profile: form.profile,
    kind: form.low ? 'low' : 'standard',
    material: form.material,
    thickness: Number(form.thickness) || 1.4,
    stem: form.low ? 'LP' : 'MX',
    keyCount: Number(form.keyCount) || 120,
    layouts,
    supportsSizes,
    includedKeys,
    price: form.price.trim() || 'Varies',
    notes: form.notes.trim(),
    community: true,
  }
}

export default function CommunitySubmissions({
  user,
  catalog,
  submissions,
  votedIds,
  prefillReport,
  onAddSubmission,
  onToggleVote,
  onPublishPart,
  onDeleteSubmission,
}) {
  const keyboards = catalog.keyboards ?? []
  const keycapSets = catalog.keycapSets ?? []
  const switches = catalog.switches ?? []

  const [mode, setMode] = useState(prefillReport ? 'fit-report' : 'fit-report')
  const [partCategory, setPartCategory] = useState('keyboard')
  const [addToCatalogNow, setAddToCatalogNow] = useState(true)
  const [notice, setNotice] = useState('')

  // Fit report form state
  const [reportForm, setReportForm] = useState(() => ({
    keyboardId: prefillReport?.keyboardId ?? keyboards[0]?.id ?? '',
    partType: prefillReport?.partType ?? 'keycapSet',
    partName:
      prefillReport?.partName ??
      (prefillReport?.partType === 'switch' ? switches[0]?.name : keycapSets[0]?.name) ??
      '',
    verdict: 'Fits cleanly',
    notes: '',
  }))

  // New part form states
  const [kbForm, setKbForm] = useState(initialKbForm)
  const [setForm, setSetForm] = useState(initialSetForm)
  const [swForm, setSwForm] = useState(initialSwForm)

  // Feed filters
  const [typeFilter, setTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
      if (typeFilter !== 'all' && s.submissionType !== typeFilter) return false
      if (statusFilter !== 'all' && s.status !== statusFilter) return false
      return true
    })
  }, [submissions, typeFilter, statusFilter])

  function flash(msg) {
    setNotice(msg)
    setTimeout(() => setNotice(''), 3500)
  }

  function handleFitReportSubmit(e) {
    e.preventDefault()
    if (!reportForm.partName.trim() || !reportForm.notes.trim()) return
    const kb = keyboards.find((k) => k.id === reportForm.keyboardId)
    onAddSubmission({
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      submissionType: 'fit-report',
      author: user.username,
      ownerEmail: user.email,
      date: new Date().toISOString().slice(0, 10),
      status: 'pending',
      votes: 1,
      keyboardId: reportForm.keyboardId,
      keyboardName: kb?.name ?? 'Custom Keyboard',
      partType: reportForm.partType,
      partName: reportForm.partName.trim(),
      verdict: reportForm.verdict,
      notes: reportForm.notes.trim(),
    })
    setReportForm({ ...reportForm, notes: '' })
    flash('Compatibility report submitted!')
  }

  function handleNewPartSubmit(e) {
    e.preventDefault()
    let partData
    let summary
    let partName
    let notes

    if (partCategory === 'keyboard') {
      if (!kbForm.name.trim()) return
      partData = {
        id: `comm-kb-${crypto.randomUUID().slice(0, 8)}`,
        name: kbForm.name.trim(),
        brand: kbForm.brand.trim() || 'Community',
        size: kbForm.size,
        layout: kbForm.layout,
        socket: kbForm.socket,
        ledOrientation: kbForm.ledOrientation,
        spacebar: kbForm.spacebar,
        rightShift: kbForm.rightShift,
        low: kbForm.low,
        notes: kbForm.notes.trim(),
        community: true,
      }
      partName = partData.name
      summary = `${partData.size} ${partData.layout}, ${partData.socket}, ${partData.ledOrientation} LEDs`
      notes = partData.notes
      setKbForm(initialKbForm)
    } else if (partCategory === 'keycapSet') {
      if (!setForm.name.trim()) return
      partData = buildKeycapSetPayload(setForm)
      partName = partData.name
      summary = `${partData.profile} profile, ${partData.material}, ${partData.keyCount} keys (${partData.layouts.join('/')})`
      notes = partData.notes
      setSetForm(initialSetForm)
    } else {
      if (!swForm.name.trim()) return
      partData = {
        id: `comm-sw-${crypto.randomUUID().slice(0, 8)}`,
        name: swForm.name.trim(),
        brand: swForm.brand.trim() || 'Community',
        type: swForm.type,
        kind: swForm.kind,
        pins: Number(swForm.pins) || 5,
        actuationForce: Number(swForm.actuationForce) || 50,
        bottomOutForce: Number(swForm.bottomOutForce) || 60,
        travel: Number(swForm.travel) || 4.0,
        stem: 'MX',
        ledSlot: swForm.ledSlot,
        factoryLubed: swForm.factoryLubed,
        notes: swForm.notes.trim(),
        community: true,
      }
      partName = partData.name
      summary = `${partData.type} ${partData.kind.toUpperCase()}, ${partData.pins}-pin, ${partData.actuationForce}g actuation`
      notes = partData.notes
      setSwForm(initialSwForm)
    }

    const sub = {
      id: `sub-${crypto.randomUUID().slice(0, 8)}`,
      submissionType: 'new-part',
      author: user.username,
      ownerEmail: user.email,
      date: new Date().toISOString().slice(0, 10),
      status: addToCatalogNow ? 'verified' : 'pending',
      votes: 1,
      partCategory,
      partName,
      summary,
      notes: notes || 'Submitted via KeyFit Community Submissions.',
      partData,
      published: addToCatalogNow,
    }

    onAddSubmission(sub, addToCatalogNow ? { category: partCategory, part: partData } : null)
    flash(
      addToCatalogNow
        ? `${partName} submitted and added to your live KeyFit catalog!`
        : `${partName} submitted for community review!`
    )
  }

  function isPartInCatalog(sub) {
    if (!sub.partData) return false
    const id = sub.partData.id
    if (sub.partCategory === 'keyboard') return keyboards.some((k) => k.id === id)
    if (sub.partCategory === 'keycapSet') return keycapSets.some((s) => s.id === id)
    if (sub.partCategory === 'switch') return switches.some((s) => s.id === id)
    return false
  }

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Community Submissions</h2>
        <p className="mt-1 text-sm text-[#9a968c]">
          Share real-world fitment tests, contribute new keyboards, keycap sets, or switches, and upvote verified entries.
        </p>
      </div>

      {notice && (
        <div className="rounded-xl border border-[#8fa58a]/50 bg-[#8fa58a]/15 px-4 py-3 text-sm text-[#a8bca3]">
          {notice}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_1.25fr]">
        {/* Left: Submission composer */}
        <div className={`${card} grid content-start gap-4`}>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setMode('fit-report')}
              className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium ${
                mode === 'fit-report'
                  ? 'bg-[#8fa58a] text-[#1f2022]'
                  : 'border border-[#3a3d41] bg-[#1f2022] text-[#9a968c]'
              }`}
            >
              Fitment Report
            </button>
            <button
              type="button"
              onClick={() => setMode('new-part')}
              className={`flex-1 cursor-pointer rounded-lg px-3 py-2 text-sm font-medium ${
                mode === 'new-part'
                  ? 'bg-[#8fa58a] text-[#1f2022]'
                  : 'border border-[#3a3d41] bg-[#1f2022] text-[#9a968c]'
              }`}
            >
              Submit New Part
            </button>
          </div>

          {mode === 'fit-report' ? (
            <form onSubmit={handleFitReportSubmit} className="grid gap-3">
              <div>
                <label htmlFor="cs-kb" className={label}>Keyboard tested</label>
                <select
                  id="cs-kb"
                  value={reportForm.keyboardId}
                  onChange={(e) => setReportForm({ ...reportForm, keyboardId: e.target.value })}
                  className={input}
                >
                  {keyboards.map((kb) => (
                    <option key={kb.id} value={kb.id}>
                      {kb.name} ({kb.size} {kb.layout})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="cs-part-type" className={label}>Part type</label>
                  <select
                    id="cs-part-type"
                    value={reportForm.partType}
                    onChange={(e) => {
                      const nextType = e.target.value
                      const firstMatch = nextType === 'switch' ? switches[0]?.name ?? '' : keycapSets[0]?.name ?? ''
                      setReportForm({ ...reportForm, partType: nextType, partName: firstMatch })
                    }}
                    className={input}
                  >
                    <option value="keycapSet">Keycap Set</option>
                    <option value="switch">Switch</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="cs-verdict" className={label}>Real-world verdict</label>
                  <select
                    id="cs-verdict"
                    value={reportForm.verdict}
                    onChange={(e) => setReportForm({ ...reportForm, verdict: e.target.value })}
                    className={input}
                  >
                    <option>Fits cleanly</option>
                    <option>Fits with warning</option>
                    <option>Requires modification</option>
                    <option>Missing keys</option>
                    <option>Incompatible</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="cs-part-name" className={label}>
                  {reportForm.partType === 'switch' ? 'Switch name' : 'Keycap set name'}
                </label>
                <input
                  id="cs-part-name"
                  list="cs-part-suggestions"
                  value={reportForm.partName}
                  onChange={(e) => setReportForm({ ...reportForm, partName: e.target.value })}
                  placeholder="Pick from catalog or type any part name"
                  required
                  className={input}
                />
                <datalist id="cs-part-suggestions">
                  {(reportForm.partType === 'switch' ? switches : keycapSets).map((item) => (
                    <option key={item.id} value={item.name} />
                  ))}
                </datalist>
              </div>

              <div>
                <label htmlFor="cs-notes" className={label}>Fitment notes & tips</label>
                <textarea
                  id="cs-notes"
                  rows={3}
                  value={reportForm.notes}
                  onChange={(e) => setReportForm({ ...reportForm, notes: e.target.value })}
                  placeholder="Describe clearance, stabilizer fit, missing keys, or any mod required..."
                  required
                  className="w-full rounded-lg border border-[#3a3d41] bg-[#1f2022] p-3 text-sm text-[#e8e4dc] outline-none focus:border-[#8fa58a]"
                />
              </div>

              <button type="submit" className={btn}>Post fitment report</button>
            </form>
          ) : (
            <form onSubmit={handleNewPartSubmit} className="grid gap-3">
              <div>
                <label htmlFor="cs-category" className={label}>Part category</label>
                <select
                  id="cs-category"
                  value={partCategory}
                  onChange={(e) => setPartCategory(e.target.value)}
                  className={input}
                >
                  <option value="keyboard">Keyboard</option>
                  <option value="keycapSet">Keycap Set</option>
                  <option value="switch">Switch</option>
                </select>
              </div>

              {partCategory === 'keyboard' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="kb-name" className={label}>Keyboard name</label>
                      <input
                        id="kb-name"
                        value={kbForm.name}
                        onChange={(e) => setKbForm({ ...kbForm, name: e.target.value })}
                        placeholder="Rainy 75"
                        required
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor="kb-brand" className={label}>Brand</label>
                      <input
                        id="kb-brand"
                        value={kbForm.brand}
                        onChange={(e) => setKbForm({ ...kbForm, brand: e.target.value })}
                        placeholder="WOBKEY"
                        className={input}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="kb-size" className={label}>Size</label>
                      <select
                        id="kb-size"
                        value={kbForm.size}
                        onChange={(e) => setKbForm({ ...kbForm, size: e.target.value })}
                        className={input}
                      >
                        {['60%', '65%', '75%', 'TKL', 'Full'].map((s) => <option key={s}>{s}</option>)}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="kb-layout" className={label}>Layout</label>
                      <select
                        id="kb-layout"
                        value={kbForm.layout}
                        onChange={(e) => setKbForm({ ...kbForm, layout: e.target.value })}
                        className={input}
                      >
                        <option>ANSI</option>
                        <option>ISO</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="kb-socket" className={label}>Socket</label>
                      <select
                        id="kb-socket"
                        value={kbForm.socket}
                        onChange={(e) => setKbForm({ ...kbForm, socket: e.target.value })}
                        className={input}
                      >
                        <option>5-pin hot-swap</option>
                        <option>3-pin solder</option>
                        <option>magnetic</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="kb-led" className={label}>LED orientation</label>
                      <select
                        id="kb-led"
                        value={kbForm.ledOrientation}
                        onChange={(e) => setKbForm({ ...kbForm, ledOrientation: e.target.value })}
                        className={input}
                      >
                        <option value="south-facing">south-facing</option>
                        <option value="north-facing">north-facing</option>
                      </select>
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-[#9a968c]">
                    <input
                      type="checkbox"
                      checked={kbForm.low}
                      onChange={(e) => setKbForm({ ...kbForm, low: e.target.checked })}
                    />
                    Low-profile keyboard
                  </label>
                  <textarea
                    rows={2}
                    value={kbForm.notes}
                    onChange={(e) => setKbForm({ ...kbForm, notes: e.target.value })}
                    placeholder="PCB, mounting, or modifier notes..."
                    className="w-full rounded-lg border border-[#3a3d41] bg-[#1f2022] p-3 text-sm text-[#e8e4dc] outline-none focus:border-[#8fa58a]"
                  />
                </>
              )}

              {partCategory === 'keycapSet' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="set-name" className={label}>Keycap set name</label>
                      <input
                        id="set-name"
                        value={setForm.name}
                        onChange={(e) => setSetForm({ ...setForm, name: e.target.value })}
                        placeholder="NicePBT Noel"
                        required
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor="set-brand" className={label}>Brand</label>
                      <input
                        id="set-brand"
                        value={setForm.brand}
                        onChange={(e) => setSetForm({ ...setForm, brand: e.target.value })}
                        placeholder="CannonKeys"
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor="set-profile" className={label}>Profile</label>
                      <select
                        id="set-profile"
                        value={setForm.profile}
                        onChange={(e) => setSetForm({ ...setForm, profile: e.target.value })}
                        className={input}
                      >
                        {['Cherry', 'OEM', 'SA', 'KAT', 'XDA', 'DSA', 'TEA / nSA', 'MBK'].map((p) => (
                          <option key={p}>{p}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="set-material" className={label}>Material</label>
                      <select
                        id="set-material"
                        value={setForm.material}
                        onChange={(e) => setSetForm({ ...setForm, material: e.target.value })}
                        className={input}
                      >
                        <option>Double-shot PBT</option>
                        <option>Dye-sub PBT</option>
                        <option>Double-shot ABS</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="set-keys" className={label}>Key count</label>
                      <input
                        id="set-keys"
                        type="number"
                        min="40"
                        max="250"
                        value={setForm.keyCount}
                        onChange={(e) => setSetForm({ ...setForm, keyCount: e.target.value })}
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor="set-price" className={label}>Approx. price</label>
                      <input
                        id="set-price"
                        value={setForm.price}
                        onChange={(e) => setSetForm({ ...setForm, price: e.target.value })}
                        placeholder="$65"
                        className={input}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-[#9a968c]">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={setForm.ansi}
                        onChange={(e) => setSetForm({ ...setForm, ansi: e.target.checked })}
                      />
                      ANSI support
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={setForm.iso}
                        onChange={(e) => setSetForm({ ...setForm, iso: e.target.checked })}
                      />
                      ISO Enter & 1.25u L-Shift
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={setForm.coversCompact}
                        onChange={(e) => setSetForm({ ...setForm, coversCompact: e.target.checked })}
                      />
                      65%/75% (1.75u Shift + 1u)
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={setForm.coversTklFull}
                        onChange={(e) => setSetForm({ ...setForm, coversTklFull: e.target.checked })}
                      />
                      TKL & Full (F-row + Num)
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={setForm.coversTsangan}
                        onChange={(e) => setSetForm({ ...setForm, coversTsangan: e.target.checked })}
                      />
                      Tsangan 7u + Split BS
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={setForm.low}
                        onChange={(e) => setSetForm({ ...setForm, low: e.target.checked })}
                      />
                      Low-profile set
                    </label>
                  </div>
                  <textarea
                    rows={2}
                    value={setForm.notes}
                    onChange={(e) => setSetForm({ ...setForm, notes: e.target.value })}
                    placeholder="Kitting notes, texture, or shine-through details..."
                    className="w-full rounded-lg border border-[#3a3d41] bg-[#1f2022] p-3 text-sm text-[#e8e4dc] outline-none focus:border-[#8fa58a]"
                  />
                </>
              )}

              {partCategory === 'switch' && (
                <>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label htmlFor="sw-name" className={label}>Switch name</label>
                      <input
                        id="sw-name"
                        value={swForm.name}
                        onChange={(e) => setSwForm({ ...swForm, name: e.target.value })}
                        placeholder="HMX Xinhai"
                        required
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor="sw-brand" className={label}>Brand</label>
                      <input
                        id="sw-brand"
                        value={swForm.brand}
                        onChange={(e) => setSwForm({ ...swForm, brand: e.target.value })}
                        placeholder="HMX"
                        className={input}
                      />
                    </div>
                    <div>
                      <label htmlFor="sw-type" className={label}>Feel</label>
                      <select
                        id="sw-type"
                        value={swForm.type}
                        onChange={(e) => setSwForm({ ...swForm, type: e.target.value })}
                        className={input}
                      >
                        <option>Linear</option>
                        <option>Tactile</option>
                        <option>Clicky</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sw-kind" className={label}>Tech</label>
                      <select
                        id="sw-kind"
                        value={swForm.kind}
                        onChange={(e) => setSwForm({ ...swForm, kind: e.target.value })}
                        className={input}
                      >
                        <option value="mx">Standard MX</option>
                        <option value="magnetic">Magnetic (HE)</option>
                        <option value="low">Low-Profile</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sw-pins" className={label}>Pins</label>
                      <select
                        id="sw-pins"
                        value={swForm.pins}
                        onChange={(e) => setSwForm({ ...swForm, pins: e.target.value })}
                        className={input}
                      >
                        <option value="5">5-pin (PCB mount)</option>
                        <option value="3">3-pin (Plate mount)</option>
                      </select>
                    </div>
                    <div>
                      <label htmlFor="sw-force" className={label}>Actuation (g)</label>
                      <input
                        id="sw-force"
                        type="number"
                        min="20"
                        max="100"
                        value={swForm.actuationForce}
                        onChange={(e) => setSwForm({ ...swForm, actuationForce: e.target.value })}
                        className={input}
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-sm text-[#9a968c]">
                    <input
                      type="checkbox"
                      checked={swForm.factoryLubed}
                      onChange={(e) => setSwForm({ ...swForm, factoryLubed: e.target.checked })}
                    />
                    Factory lubed
                  </label>
                  <textarea
                    rows={2}
                    value={swForm.notes}
                    onChange={(e) => setSwForm({ ...swForm, notes: e.target.value })}
                    placeholder="Sound profile, stem wobble, or spring notes..."
                    className="w-full rounded-lg border border-[#3a3d41] bg-[#1f2022] p-3 text-sm text-[#e8e4dc] outline-none focus:border-[#8fa58a]"
                  />
                </>
              )}

              <label className="flex items-center gap-2 text-sm text-[#a8bca3]">
                <input
                  type="checkbox"
                  checked={addToCatalogNow}
                  onChange={(e) => setAddToCatalogNow(e.target.checked)}
                />
                Add immediately to live KeyFit catalog
              </label>

              <button type="submit" className={btn}>Submit part</button>
            </form>
          )}
        </div>

        {/* Right: Community feed */}
        <div className="grid content-start gap-4">
          <div className={`${card} flex flex-wrap items-center justify-between gap-3`}>
            <div className="flex flex-wrap gap-2">
              {[
                ['all', `All (${submissions.length})`],
                ['fit-report', 'Fit Reports'],
                ['new-part', 'New Parts'],
              ].map(([val, text]) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setTypeFilter(val)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
                    typeFilter === val
                      ? 'bg-[#8fa58a] text-[#1f2022]'
                      : 'border border-[#3a3d41] bg-[#1f2022] text-[#9a968c]'
                  }`}
                >
                  {text}
                </button>
              ))}
            </div>
            <select
              aria-label="Filter by status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="h-9 rounded-lg border border-[#3a3d41] bg-[#1f2022] px-3 text-xs text-[#e8e4dc] outline-none focus:border-[#8fa58a]"
            >
              <option value="all">All statuses</option>
              <option value="verified">Verified</option>
              <option value="pending">Pending review</option>
            </select>
          </div>

          <ul className="grid gap-3">
            {filteredSubmissions.map((sub) => {
              const hasVoted = votedIds.includes(sub.id)
              const inCatalog = sub.submissionType === 'new-part' && isPartInCatalog(sub)
              const isOwn = sub.ownerEmail === user.email

              return (
                <li key={sub.id} className={card}>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={badgeNeutral}>
                          {sub.submissionType === 'fit-report' ? 'Fit Report' : `New ${sub.partCategory}`}
                        </span>
                        <span className={sub.status === 'verified' ? badgePass : badgeWarn}>
                          {sub.status === 'verified' ? 'Verified' : 'Pending'}
                        </span>
                        {sub.verdict && (
                          <span className={verdictBadge[sub.verdict] ?? badgeNeutral}>{sub.verdict}</span>
                        )}
                      </div>
                      <h3 className="mt-2 text-base font-semibold">
                        {sub.submissionType === 'fit-report'
                          ? `${sub.partName} on ${sub.keyboardName}`
                          : sub.partName}
                      </h3>
                      {sub.summary && <p className="text-xs text-[#9a968c]">{sub.summary}</p>}
                    </div>
                    <span className="text-xs text-[#9a968c]">
                      @{sub.author} · {sub.date}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[#e8e4dc]">{sub.notes}</p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#3a3d41] pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleVote(sub.id)}
                        className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                          hasVoted
                            ? 'border-[#8fa58a] bg-[#8fa58a]/20 text-[#a8bca3]'
                            : 'border-[#3a3d41] bg-[#1f2022] text-[#9a968c] hover:text-[#e8e4dc]'
                        }`}
                      >
                        {hasVoted ? '✓ Verified' : '▲ Verify'} ({sub.votes})
                      </button>

                      {sub.submissionType === 'new-part' && sub.partData && !inCatalog && (
                        <button
                          type="button"
                          onClick={() => {
                            onPublishPart(sub)
                            flash(`Added ${sub.partName} to your live KeyFit catalog!`)
                          }}
                          className={btnSecondary}
                        >
                          Add to Live Catalog
                        </button>
                      )}
                      {inCatalog && <span className="text-xs text-[#a8bca3]">In live catalog</span>}
                    </div>

                    {isOwn && (
                      <button
                        type="button"
                        onClick={() => onDeleteSubmission(sub.id)}
                        className="cursor-pointer text-xs text-[#9a968c] hover:text-[#d09a8e]"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </li>
              )
            })}
            {filteredSubmissions.length === 0 && (
              <li className={`${card} text-sm text-[#9a968c]`}>
                No community submissions match the selected filters.
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  )
}
