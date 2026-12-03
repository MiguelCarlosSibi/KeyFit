import { useState, useMemo } from 'react'
import { checkSwitchDetailed, findCompatibleSwitches } from '../data.js'
import { card, input, label } from '../ui.js'

const btnSecondary = 'h-11 cursor-pointer rounded-lg border border-[#3a3d41] bg-[#1f2022] px-4 text-sm font-medium text-[#e8e4dc] hover:border-[#8fa58a]'
const badgePass = 'inline-flex items-center rounded-full bg-[#8fa58a]/20 px-3 py-1 text-xs font-medium text-[#a8bca3]'
const badgeWarn = 'inline-flex items-center rounded-full bg-[#c9a96e]/20 px-3 py-1 text-xs font-medium text-[#dec38e]'
const badgeFail = 'inline-flex items-center rounded-full bg-[#b5776a]/20 px-3 py-1 text-xs font-medium text-[#d09a8e]'
const badgeNeutral = 'inline-flex items-center rounded-full bg-[#3a3d41] px-3 py-1 text-xs font-medium text-[#e8e4dc]'

const statusBadge = {
  fits: { cls: badgePass, text: 'Clean Fit' },
  warning: { cls: badgeWarn, text: 'Fits with Note / Mod' },
  incompatible: { cls: badgeFail, text: 'Incompatible' },
}

const checkDot = {
  pass: 'bg-[#8fa58a]',
  warn: 'bg-[#c9a96e]',
  fail: 'bg-[#b5776a]',
}

function getKeyboardList(catalog, savedBoards) {
  const base = catalog.keyboards ?? []
  const extras = (savedBoards ?? [])
    .filter((b) => b.keyboard && !base.some((k) => k.id === b.keyboard.id))
    .map((b) => ({ ...b.keyboard, name: `${b.keyboard.name} (Saved: ${b.name})` }))
  return [...base, ...extras]
}

const EMPTY = []

export default function SwitchCompatibilityChecker({
  catalog,
  savedBoards = EMPTY,
  initialKeyboardId,
  initialSwitchId,
  onReportFit,
}) {
  const keyboards = useMemo(() => getKeyboardList(catalog, savedBoards), [catalog, savedBoards])
  const switches = catalog.switches ?? EMPTY

  const [keyboardId, setKeyboardId] = useState(
    () => (initialKeyboardId && keyboards.some((k) => k.id === initialKeyboardId) ? initialKeyboardId : keyboards[0]?.id ?? '')
  )
  const [switchId, setSwitchId] = useState(
    () => (initialSwitchId && switches.some((s) => s.id === initialSwitchId) ? initialSwitchId : switches[0]?.id ?? '')
  )
  const [typeFilter, setTypeFilter] = useState('all')
  const [kindFilter, setKindFilter] = useState('all')

  const filteredSwitches = useMemo(() => {
    return switches.filter((sw) => {
      if (typeFilter !== 'all' && sw.type !== typeFilter) return false
      if (kindFilter !== 'all' && sw.kind !== kindFilter) return false
      return true
    })
  }, [switches, typeFilter, kindFilter])

  const selectedKb = keyboards.find((k) => k.id === keyboardId) ?? keyboards[0]
  const selectedSw = switches.find((s) => s.id === switchId) ?? filteredSwitches[0] ?? switches[0]

  const result = useMemo(() => checkSwitchDetailed(selectedKb, selectedSw), [selectedKb, selectedSw])

  const alternatives = useMemo(() => {
    if (!selectedKb || !result || result.cleanFit) return []
    return findCompatibleSwitches(selectedKb, switches)
      .filter((entry) => entry.sw.id !== selectedSw?.id)
      .slice(0, 4)
  }, [selectedKb, selectedSw, result, switches])

  const badge = result ? statusBadge[result.status] : null

  return (
    <div className="grid gap-6">
      <div>
        <h2 className="text-2xl font-semibold">Switch Compatibility Checker</h2>
        <p className="mt-1 text-sm text-[#9a968c]">
          Check PCB socket type, 3-pin vs 5-pin legs, Hall-effect magnetic sensors, low-profile footprints, and SMD LED clearance.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1.2fr]">
        {/* Left column: selectors */}
        <div className="grid content-start gap-4">
          <div className={card}>
            <label htmlFor="scc-keyboard" className={label}>1. Select target keyboard</label>
            <select
              id="scc-keyboard"
              value={selectedKb?.id ?? ''}
              onChange={(e) => setKeyboardId(e.target.value)}
              className={input}
            >
              {keyboards.map((kb) => (
                <option key={kb.id} value={kb.id}>
                  {kb.name} — {kb.socket}{kb.low ? ' (Low-profile)' : ''}
                </option>
              ))}
            </select>
            {selectedKb && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className={badgeNeutral}>{selectedKb.socket}</span>
                <span className={badgeNeutral}>{selectedKb.low ? 'Low-profile plate' : 'Standard MX height'}</span>
                {selectedKb.ledOrientation && <span className={badgeNeutral}>{selectedKb.ledOrientation} LEDs</span>}
                {selectedKb.stabType && <span className={badgeNeutral}>{selectedKb.stabType} stabs</span>}
              </div>
            )}
          </div>

          <div className={card}>
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-medium">2. Choose a switch</p>
              <span className="text-xs text-[#9a968c]">{filteredSwitches.length} switches shown</span>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="scc-type-filter" className={label}>Feel</label>
                <select
                  id="scc-type-filter"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className={input}
                >
                  <option value="all">All feels</option>
                  <option value="Linear">Linear</option>
                  <option value="Tactile">Tactile</option>
                  <option value="Clicky">Clicky</option>
                </select>
              </div>
              <div>
                <label htmlFor="scc-kind-filter" className={label}>Switch tech</label>
                <select
                  id="scc-kind-filter"
                  value={kindFilter}
                  onChange={(e) => setKindFilter(e.target.value)}
                  className={input}
                >
                  <option value="all">All types</option>
                  <option value="mx">Standard MX</option>
                  <option value="magnetic">Magnetic (Hall-Effect)</option>
                  <option value="low">Low-Profile</option>
                </select>
              </div>
            </div>

            <ul className="grid max-h-80 gap-2 overflow-y-auto pr-1">
              {filteredSwitches.map((sw) => {
                const preview = checkSwitchDetailed(selectedKb, sw)
                const active = selectedSw?.id === sw.id
                return (
                  <li key={sw.id}>
                    <button
                      type="button"
                      onClick={() => setSwitchId(sw.id)}
                      className={`w-full cursor-pointer rounded-lg border p-3 text-left transition ${
                        active
                          ? 'border-[#8fa58a] bg-[#8fa58a]/10'
                          : 'border-[#3a3d41] bg-[#1f2022] hover:border-[#9a968c]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="block text-sm font-medium">{sw.name}</span>
                          <span className="text-xs text-[#9a968c]">
                            {sw.type} · {sw.pins}-pin · {sw.kind.toUpperCase()} · {sw.actuationForce ?? 50}g
                          </span>
                        </div>
                        {preview && (
                          <span className={statusBadge[preview.status].cls}>
                            {preview.status === 'fits' ? 'Fits' : preview.needsMod ? 'Clip Pins' : preview.status === 'warning' ? 'Note' : 'No Fit'}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                )
              })}
              {filteredSwitches.length === 0 && (
                <li className="rounded-lg border border-dashed border-[#3a3d41] p-4 text-center text-sm text-[#9a968c]">
                  No switches match the selected filters.
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Right column: diagnostics & specs */}
        {selectedKb && selectedSw && result && (
          <div className="grid content-start gap-4">
            <div className={card}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9a968c]">Switch Fitment Verdict</p>
                  <h3 className="mt-1 text-lg font-semibold">{selectedSw.name}</h3>
                  <p className="text-sm text-[#9a968c]">on {selectedKb.name}</p>
                </div>
                <span className={badge.cls}>{badge.text}</span>
              </div>

              <p className="mt-4 text-sm text-[#e8e4dc]">{result.summary}</p>

              {result.fixTip && (
                <div className="mt-4 rounded-lg border border-[#c9a96e]/40 bg-[#c9a96e]/10 p-3 text-sm text-[#dec38e]">
                  <span className="font-medium">Modification Tip: </span>
                  {result.fixTip}
                </div>
              )}

              {/* Diagnostic checklist */}
              <ul className="mt-5 grid gap-2.5 border-t border-[#3a3d41] pt-4">
                {result.checks.map((c) => (
                  <li key={c.id} className="flex items-start gap-3 text-sm">
                    <span className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${checkDot[c.status]}`} />
                    <div>
                      <span className="font-medium text-[#e8e4dc]">{c.label}: </span>
                      <span className="text-[#9a968c]">{c.detail}</span>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Technical spec grid */}
              <div className="mt-5 grid grid-cols-2 gap-2 border-t border-[#3a3d41] pt-4 text-xs sm:grid-cols-3">
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Feel & Pins</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">
                    {selectedSw.type} · {selectedSw.pins}-pin
                  </span>
                </div>
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Force (Act / Bottom)</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">
                    {selectedSw.actuationForce ?? '—'}g / {selectedSw.bottomOutForce ?? '—'}g
                  </span>
                </div>
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Total Travel</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">
                    {selectedSw.travel ? `${selectedSw.travel} mm` : '—'}
                  </span>
                </div>
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Stem Type</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">{selectedSw.stem ?? 'MX'}</span>
                </div>
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">LED Slot</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">{selectedSw.ledSlot ?? 'SMD'}</span>
                </div>
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Factory Lubed</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">
                    {selectedSw.factoryLubed ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>

              {selectedSw.notes && (
                <p className="mt-3 text-xs text-[#9a968c]">{selectedSw.notes}</p>
              )}

              {onReportFit && (
                <div className="mt-5">
                  <button
                    type="button"
                    onClick={() =>
                      onReportFit({
                        keyboardId: selectedKb.id,
                        keyboardName: selectedKb.name,
                        partType: 'switch',
                        partName: selectedSw.name,
                      })
                    }
                    className={btnSecondary}
                  >
                    Submit Real-World Switch Fit Report
                  </button>
                </div>
              )}
            </div>

            {alternatives.length > 0 && (
              <div className={card}>
                <h4 className="text-sm font-semibold">Compatible Switches for {selectedKb.name}</h4>
                <p className="mt-1 text-xs text-[#9a968c]">
                  Switches in the catalog that match {selectedKb.name}&apos;s socket and plate geometry.
                </p>
                <ul className="mt-3 grid gap-2">
                  {alternatives.map(({ sw, result: alt }) => (
                    <li
                      key={sw.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#3a3d41] bg-[#1f2022] p-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{sw.name}</p>
                        <p className="text-xs text-[#9a968c]">
                          {sw.type} · {sw.pins}-pin · {sw.actuationForce}g actuation
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={statusBadge[alt.status].cls}>
                          {alt.cleanFit ? 'Clean Fit' : alt.needsMod ? 'Clip Pins' : 'RGB Note'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSwitchId(sw.id)}
                          className="cursor-pointer text-xs text-[#a8bca3] underline"
                        >
                          Inspect
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
