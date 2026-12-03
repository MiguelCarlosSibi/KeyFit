import { useState, useMemo } from 'react'
import { checkKeycapSet, findCompatibleKeycapSets } from '../data.js'
import { card, input, btn, label } from '../ui.js'

const btnSecondary = 'h-11 cursor-pointer rounded-lg border border-[#3a3d41] bg-[#1f2022] px-4 text-sm font-medium text-[#e8e4dc] hover:border-[#8fa58a]'
const badgePass = 'inline-flex items-center rounded-full bg-[#8fa58a]/20 px-3 py-1 text-xs font-medium text-[#a8bca3]'
const badgeWarn = 'inline-flex items-center rounded-full bg-[#c9a96e]/20 px-3 py-1 text-xs font-medium text-[#dec38e]'
const badgeFail = 'inline-flex items-center rounded-full bg-[#b5776a]/20 px-3 py-1 text-xs font-medium text-[#d09a8e]'
const badgeNeutral = 'inline-flex items-center rounded-full bg-[#3a3d41] px-3 py-1 text-xs font-medium text-[#e8e4dc]'

const statusBadge = {
  fits: { cls: badgePass, text: 'Full Fit' },
  warning: { cls: badgeWarn, text: 'Fits with Warning' },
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

export default function KeycapSetChecker({
  catalog,
  savedBoards = EMPTY,
  initialKeyboardId,
  initialKeycapSetId,
  onInspectMissingKeys,
  onReportFit,
}) {
  const keyboards = useMemo(() => getKeyboardList(catalog, savedBoards), [catalog, savedBoards])
  const sets = catalog.keycapSets ?? EMPTY

  const [keyboardId, setKeyboardId] = useState(
    () => (initialKeyboardId && keyboards.some((k) => k.id === initialKeyboardId) ? initialKeyboardId : keyboards[0]?.id ?? '')
  )
  const [setId, setSetId] = useState(
    () => (initialKeycapSetId && sets.some((s) => s.id === initialKeycapSetId) ? initialKeycapSetId : sets[0]?.id ?? '')
  )
  const [profileFilter, setProfileFilter] = useState('all')
  const [layoutFilter, setLayoutFilter] = useState('all')

  const profiles = useMemo(() => [...new Set(sets.map((s) => s.profile))], [sets])

  const filteredSets = useMemo(() => {
    return sets.filter((s) => {
      if (profileFilter !== 'all' && s.profile !== profileFilter) return false
      if (layoutFilter !== 'all' && !(s.layouts ?? ['ANSI']).includes(layoutFilter)) return false
      return true
    })
  }, [sets, profileFilter, layoutFilter])

  const selectedKb = keyboards.find((k) => k.id === keyboardId) ?? keyboards[0]
  const selectedSet = sets.find((s) => s.id === setId) ?? filteredSets[0] ?? sets[0]

  const result = useMemo(
    () => checkKeycapSet(selectedKb, selectedSet, catalog.keycaps),
    [selectedKb, selectedSet, catalog.keycaps]
  )

  const alternatives = useMemo(() => {
    if (!selectedKb || !result || result.cleanFit) return []
    return findCompatibleKeycapSets(selectedKb, sets, catalog.keycaps)
      .filter((item) => item.set.id !== selectedSet?.id)
      .slice(0, 3)
  }, [selectedKb, selectedSet, result, sets, catalog.keycaps])

  const badge = result ? statusBadge[result.status] : null

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Keycap Set Checker</h2>
          <p className="mt-1 text-sm text-[#9a968c]">
            Verify stem fit, ANSI/ISO layout coverage, north-facing LED clearance, and non-standard modifier sizing before buying.
          </p>
        </div>
        {selectedKb && selectedSet && onInspectMissingKeys && (
          <button
            type="button"
            onClick={() => onInspectMissingKeys(selectedKb.id, selectedSet.id)}
            className={btnSecondary}
          >
            Open Missing Keys Report
          </button>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1.2fr]">
        {/* Left selection panel */}
        <div className="grid content-start gap-4">
          <div className={card}>
            <label htmlFor="ksc-keyboard" className={label}>1. Select keyboard</label>
            <select
              id="ksc-keyboard"
              value={selectedKb?.id ?? ''}
              onChange={(e) => setKeyboardId(e.target.value)}
              className={input}
            >
              {keyboards.map((kb) => (
                <option key={kb.id} value={kb.id}>
                  {kb.name} — {kb.size} {kb.layout}{kb.low ? ' (Low-profile)' : ''}
                </option>
              ))}
            </select>
            {selectedKb && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className={badgeNeutral}>{selectedKb.size}</span>
                <span className={badgeNeutral}>{selectedKb.layout}</span>
                <span className={badgeNeutral}>{selectedKb.socket}</span>
                {selectedKb.ledOrientation && <span className={badgeNeutral}>{selectedKb.ledOrientation} LEDs</span>}
                {selectedKb.spacebar && <span className={badgeNeutral}>{selectedKb.spacebar} spacebar</span>}
                {selectedKb.rightShift && <span className={badgeNeutral}>{selectedKb.rightShift} R-Shift</span>}
              </div>
            )}
            {selectedKb?.notes && <p className="mt-3 text-xs text-[#9a968c]">{selectedKb.notes}</p>}
          </div>

          <div className={card}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium">2. Choose a keycap set</p>
              <span className="text-xs text-[#9a968c]">{filteredSets.length} sets shown</span>
            </div>

            <div className="mb-3 grid grid-cols-2 gap-2">
              <div>
                <label htmlFor="ksc-profile-filter" className={label}>Profile filter</label>
                <select
                  id="ksc-profile-filter"
                  value={profileFilter}
                  onChange={(e) => setProfileFilter(e.target.value)}
                  className={input}
                >
                  <option value="all">All profiles</option>
                  {profiles.map((p) => (
                    <option key={p} value={p}>{p}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="ksc-layout-filter" className={label}>Layout filter</label>
                <select
                  id="ksc-layout-filter"
                  value={layoutFilter}
                  onChange={(e) => setLayoutFilter(e.target.value)}
                  className={input}
                >
                  <option value="all">Any layout</option>
                  <option value="ANSI">ANSI</option>
                  <option value="ISO">ISO</option>
                </select>
              </div>
            </div>

            <ul className="grid max-h-80 gap-2 overflow-y-auto pr-1">
              {filteredSets.map((set) => {
                const preview = checkKeycapSet(selectedKb, set, catalog.keycaps)
                const active = selectedSet?.id === set.id
                return (
                  <li key={set.id}>
                    <button
                      type="button"
                      onClick={() => setSetId(set.id)}
                      className={`w-full cursor-pointer rounded-lg border p-3 text-left transition ${
                        active
                          ? 'border-[#8fa58a] bg-[#8fa58a]/10'
                          : 'border-[#3a3d41] bg-[#1f2022] hover:border-[#9a968c]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="block text-sm font-medium">{set.name}</span>
                          <span className="text-xs text-[#9a968c]">
                            {set.profile} · {set.material} · {set.keyCount} keys · {(set.layouts ?? ['ANSI']).join('/')}
                          </span>
                        </div>
                        {preview && (
                          <span className={statusBadge[preview.status].cls}>
                            {preview.status === 'fits' ? 'Fits' : preview.status === 'warning' ? 'Warn' : `${preview.coveragePct}%`}
                          </span>
                        )}
                      </div>
                    </button>
                  </li>
                )
              })}
              {filteredSets.length === 0 && (
                <li className="rounded-lg border border-dashed border-[#3a3d41] p-4 text-center text-sm text-[#9a968c]">
                  No keycap sets match the selected filters.
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Right results panel */}
        {selectedKb && selectedSet && result && (
          <div className="grid content-start gap-4">
            <div className={card}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-[#9a968c]">Compatibility Verdict</p>
                  <h3 className="mt-1 text-lg font-semibold">{selectedSet.name}</h3>
                  <p className="text-sm text-[#9a968c]">on {selectedKb.name}</p>
                </div>
                <span className={badge.cls}>{badge.text}</span>
              </div>

              <p className="mt-4 text-sm text-[#e8e4dc]">{result.summary}</p>

              {/* Coverage bar */}
              <div className="mt-4">
                <div className="mb-1 flex items-center justify-between text-xs text-[#9a968c]">
                  <span>Required Key Slot Coverage</span>
                  <span>
                    {result.coveredKeys.length} / {result.requiredKeys.length} groups ({result.coveragePct}%)
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#1f2022]">
                  <div
                    className={`h-full rounded-full transition-all ${
                      result.status === 'fits'
                        ? 'bg-[#8fa58a]'
                        : result.status === 'warning'
                          ? 'bg-[#c9a96e]'
                          : 'bg-[#b5776a]'
                    }`}
                    style={{ width: `${result.coveragePct}%` }}
                  />
                </div>
              </div>

              {/* Visual key group tiles */}
              <div className="mt-4">
                <p className="mb-2 text-xs font-medium text-[#9a968c]">Board Key Group Breakdown</p>
                <div className="flex flex-wrap gap-1.5">
                  {result.requiredKeys.map((k) => {
                    const isMissing = result.missingKeys.some((m) => m.id === k.id)
                    return (
                      <span
                        key={k.id}
                        title={`${k.name} (${k.unit})`}
                        className={`rounded-md border px-2.5 py-1 text-xs ${
                          isMissing
                            ? 'border-[#b5776a]/60 bg-[#b5776a]/15 text-[#d09a8e]'
                            : 'border-[#8fa58a]/40 bg-[#8fa58a]/15 text-[#a8bca3]'
                        }`}
                      >
                        {isMissing ? '✕ ' : '✓ '}
                        {k.name}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Detailed diagnostics */}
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

              {/* Specs strip */}
              <div className="mt-5 grid grid-cols-3 gap-2 border-t border-[#3a3d41] pt-4 text-xs">
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Profile & Thickness</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">
                    {selectedSet.profile} · {selectedSet.thickness} mm
                  </span>
                </div>
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Material & Keys</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">
                    {selectedSet.material} · {selectedSet.keyCount}
                  </span>
                </div>
                <div className="rounded-lg bg-[#1f2022] p-2.5">
                  <span className="block text-[#9a968c]">Approx. Price</span>
                  <span className="mt-0.5 block font-medium text-[#e8e4dc]">{selectedSet.price ?? 'Varies'}</span>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-5 flex flex-wrap gap-2">
                {onInspectMissingKeys && (
                  <button
                    type="button"
                    onClick={() => onInspectMissingKeys(selectedKb.id, selectedSet.id)}
                    className={btn}
                  >
                    {result.missingKeys.length > 0
                      ? `Inspect ${result.missingKeys.length} Missing Key Group${result.missingKeys.length > 1 ? 's' : ''}`
                      : 'View Full Coverage Report'}
                  </button>
                )}
                {onReportFit && (
                  <button
                    type="button"
                    onClick={() =>
                      onReportFit({
                        keyboardId: selectedKb.id,
                        keyboardName: selectedKb.name,
                        partType: 'keycapSet',
                        partName: selectedSet.name,
                      })
                    }
                    className={btnSecondary}
                  >
                    Submit Real-World Fit Report
                  </button>
                )}
              </div>
            </div>

            {alternatives.length > 0 && (
              <div className={card}>
                <h4 className="text-sm font-semibold">Recommended Full-Coverage Sets for {selectedKb.name}</h4>
                <p className="mt-1 text-xs text-[#9a968c]">
                  These sets cover 100% of required keys for this board with matching switch stems.
                </p>
                <ul className="mt-3 grid gap-2">
                  {alternatives.map(({ set, result: altResult }) => (
                    <li
                      key={set.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#3a3d41] bg-[#1f2022] p-3"
                    >
                      <div>
                        <p className="text-sm font-medium">{set.name}</p>
                        <p className="text-xs text-[#9a968c]">
                          {set.profile} · {set.material} · {set.keyCount} keys · {set.price}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={statusBadge[altResult.status].cls}>
                          {altResult.cleanFit ? '100% Clean Fit' : '100% (LED Note)'}
                        </span>
                        <button
                          type="button"
                          onClick={() => setSetId(set.id)}
                          className="cursor-pointer text-xs text-[#a8bca3] underline"
                        >
                          Check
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
