import { useState, useMemo } from 'react'
import { checkKeycapSet, findCompatibleKeycapSets, buildMissingKeysMarkdown } from '../data.js'
import { card, input, btn, label } from '../ui.js'

const btnSecondary = 'h-11 cursor-pointer rounded-lg border border-[#3a3d41] bg-[#1f2022] px-4 text-sm font-medium text-[#e8e4dc] hover:border-[#8fa58a]'
const badgePass = 'inline-flex items-center rounded-full bg-[#8fa58a]/20 px-3 py-1 text-xs font-medium text-[#a8bca3]'
const badgeWarn = 'inline-flex items-center rounded-full bg-[#c9a96e]/20 px-3 py-1 text-xs font-medium text-[#dec38e]'
const badgeFail = 'inline-flex items-center rounded-full bg-[#b5776a]/20 px-3 py-1 text-xs font-medium text-[#d09a8e]'
const badgeNeutral = 'inline-flex items-center rounded-full bg-[#3a3d41] px-3 py-1 text-xs font-medium text-[#e8e4dc]'

function getKeyboardList(catalog, savedBoards) {
  const base = catalog.keyboards ?? []
  const extras = (savedBoards ?? [])
    .filter((b) => b.keyboard && !base.some((k) => k.id === b.keyboard.id))
    .map((b) => ({ ...b.keyboard, name: `${b.keyboard.name} (Saved: ${b.name})` }))
  return [...base, ...extras]
}

const EMPTY = []

export default function MissingKeysReport({
  catalog,
  savedBoards = EMPTY,
  initialKeyboardId,
  initialKeycapSetId,
  onOpenKeycapChecker,
}) {
  const keyboards = useMemo(() => getKeyboardList(catalog, savedBoards), [catalog, savedBoards])
  const sets = catalog.keycapSets ?? EMPTY

  // Default to an illustrative pairing (Aula F75 + HyperX 104-key) if nothing preselected
  const defaultKbId =
    initialKeyboardId && keyboards.some((k) => k.id === initialKeyboardId)
      ? initialKeyboardId
      : keyboards[0]?.id ?? ''

  const defaultSetId =
    initialKeycapSetId && sets.some((s) => s.id === initialKeycapSetId)
      ? initialKeycapSetId
      : sets.find((s) => s.id === 'hyperx-pudding-104')?.id ?? sets[0]?.id ?? ''

  const [keyboardId, setKeyboardId] = useState(defaultKbId)
  const [setId, setSetId] = useState(defaultSetId)
  const [copied, setCopied] = useState(false)

  const selectedKb = keyboards.find((k) => k.id === keyboardId) ?? keyboards[0]
  const selectedSet = sets.find((s) => s.id === setId) ?? sets[0]

  const report = useMemo(
    () => checkKeycapSet(selectedKb, selectedSet, catalog.keycaps),
    [selectedKb, selectedSet, catalog.keycaps]
  )

  const fullCoverageSets = useMemo(() => {
    if (!selectedKb) return []
    return findCompatibleKeycapSets(selectedKb, sets, catalog.keycaps)
  }, [selectedKb, sets, catalog.keycaps])

  async function handleCopy() {
    const md = buildMissingKeysMarkdown(selectedKb, selectedSet, report)
    if (!md) return
    try {
      await navigator.clipboard.writeText(md)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Missing Keys Report</h2>
          <p className="mt-1 text-sm text-[#9a968c]">
            Pinpoint exact missing keycaps, non-standard unit sizes, and add-on kits needed before ordering a set.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleCopy} className={btnSecondary}>
            {copied ? 'Copied report!' : 'Copy report'}
          </button>
          {onOpenKeycapChecker && selectedKb && selectedSet && (
            <button
              type="button"
              onClick={() => onOpenKeycapChecker(selectedKb.id, selectedSet.id)}
              className={btn}
            >
              Open in Keycap Checker
            </button>
          )}
        </div>
      </div>

      {/* Pairing Selector */}
      <div className={`${card} grid gap-4 md:grid-cols-2`}>
        <div>
          <label htmlFor="mkr-keyboard" className={label}>Target keyboard</label>
          <select
            id="mkr-keyboard"
            value={selectedKb?.id ?? ''}
            onChange={(e) => setKeyboardId(e.target.value)}
            className={input}
          >
            {keyboards.map((kb) => (
              <option key={kb.id} value={kb.id}>
                {kb.name} ({kb.size} {kb.layout}{kb.low ? ', low-profile' : ''})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="mkr-set" className={label}>Keycap set to audit</label>
          <select
            id="mkr-set"
            value={selectedSet?.id ?? ''}
            onChange={(e) => setSetId(e.target.value)}
            className={input}
          >
            {sets.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({s.profile}, {s.keyCount} keys)
              </option>
            ))}
          </select>
        </div>
      </div>

      {selectedKb && selectedSet && report && (
        <>
          {/* Summary KPI strip */}
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <li className={card}>
              <p className="text-xs text-[#9a968c]">Coverage</p>
              <p className={`mt-1 text-2xl font-semibold ${report.coveragePct === 100 ? 'text-[#a8bca3]' : 'text-[#d09a8e]'}`}>
                {report.coveragePct}%
              </p>
            </li>
            <li className={card}>
              <p className="text-xs text-[#9a968c]">Covered Key Groups</p>
              <p className="mt-1 text-2xl font-semibold">
                {report.coveredKeys.length} / {report.requiredKeys.length}
              </p>
            </li>
            <li className={card}>
              <p className="text-xs text-[#9a968c]">Missing Key Groups</p>
              <p className={`mt-1 text-2xl font-semibold ${report.missingKeys.length === 0 ? 'text-[#a8bca3]' : 'text-[#d09a8e]'}`}>
                {report.missingKeys.length}
              </p>
            </li>
            <li className={card}>
              <p className="text-xs text-[#9a968c]">Fit Status</p>
              <div className="mt-2">
                <span
                  className={
                    report.status === 'fits'
                      ? badgePass
                      : report.status === 'warning'
                        ? badgeWarn
                        : badgeFail
                  }
                >
                  {report.status === 'fits'
                    ? 'Complete Coverage'
                    : report.status === 'warning'
                      ? 'Covered (With Warning)'
                      : 'Gaps / Blocker Found'}
                </span>
              </div>
            </li>
          </ul>

          {/* Non-coverage blockers or warnings */}
          {(report.checks.some((c) => c.id === 'stem' && c.status === 'fail') || report.warnings.length > 0) && (
            <div className="grid gap-3">
              {report.checks
                .filter((c) => c.id === 'stem' && c.status === 'fail')
                .map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[#b5776a]/50 bg-[#b5776a]/15 p-4 text-sm text-[#d09a8e]"
                  >
                    <span className="font-semibold">Physical Stem Blocker: </span>
                    {c.detail}
                  </div>
                ))}
              {report.warnings.map((w, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#c9a96e]/50 bg-[#c9a96e]/15 p-4 text-sm text-[#dec38e]"
                >
                  <span className="font-semibold">Clearance Warning: </span>
                  {w}
                </div>
              ))}
            </div>
          )}

          {/* Missing Keys Breakdown */}
          <div className={card}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-lg font-semibold">
                {report.missingKeys.length > 0
                  ? `Missing Keys (${report.missingKeys.length} group${report.missingKeys.length > 1 ? 's' : ''})`
                  : 'No Missing Keys'}
              </h3>
              <span className="text-xs text-[#9a968c]">
                {selectedKb.name} requires {report.requiredKeys.length} key groups
              </span>
            </div>

            {report.missingKeys.length === 0 ? (
              <p className="mt-3 text-sm text-[#a8bca3]">
                {selectedSet.name} includes every key size and cluster needed for {selectedKb.name} ({selectedKb.size} {selectedKb.layout}).
              </p>
            ) : (
              <ul className="mt-4 grid gap-3">
                {report.missingKeys.map((k) => (
                  <li
                    key={k.id}
                    className="rounded-lg border border-[#b5776a]/40 bg-[#1f2022] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-[#e8e4dc]">{k.name}</span>
                      <div className="flex gap-1.5">
                        <span className={badgeFail}>{k.unit}</span>
                        <span className={badgeNeutral}>{k.row}</span>
                      </div>
                    </div>
                    <p className="mt-2 text-sm text-[#9a968c]">{k.why}</p>
                    <p className="mt-2 text-sm text-[#a8bca3]">
                      <span className="font-medium">Suggested Fix: </span>
                      {k.fix}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Covered Keys & Alternative Sets side by side */}
          <div className="grid gap-6 lg:grid-cols-2">
            <div className={card}>
              <h3 className="text-base font-semibold">Covered Key Groups ({report.coveredKeys.length})</h3>
              <p className="mt-1 text-xs text-[#9a968c]">
                Included in {selectedSet.name} ({selectedSet.keyCount} keys total).
              </p>
              <ul className="mt-3 grid gap-2">
                {report.coveredKeys.map((k) => (
                  <li
                    key={k.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#3a3d41] bg-[#1f2022] px-3 py-2 text-sm"
                  >
                    <span className="text-[#e8e4dc]">✓ {k.name}</span>
                    <span className="text-xs text-[#9a968c]">{k.unit}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className={card}>
              <h3 className="text-base font-semibold">
                100% Coverage Sets for {selectedKb.name} ({fullCoverageSets.length})
              </h3>
              <p className="mt-1 text-xs text-[#9a968c]">
                Keycap sets in the database with zero missing keys for this board.
              </p>
              {fullCoverageSets.length === 0 ? (
                <p className="mt-4 text-sm text-[#9a968c]">
                  No sets in the current database cover 100% of this board&apos;s keys. Consider submitting a compatible set in Community Submissions.
                </p>
              ) : (
                <ul className="mt-3 grid gap-2">
                  {fullCoverageSets.map(({ set, result: alt }) => {
                    const isCurrent = set.id === selectedSet.id
                    return (
                      <li
                        key={set.id}
                        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3 ${
                          isCurrent ? 'border-[#8fa58a] bg-[#8fa58a]/10' : 'border-[#3a3d41] bg-[#1f2022]'
                        }`}
                      >
                        <div>
                          <p className="text-sm font-medium">{set.name}</p>
                          <p className="text-xs text-[#9a968c]">
                            {set.profile} · {set.material} · {set.keyCount} keys · {set.price}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className={alt.cleanFit ? badgePass : badgeWarn}>
                            {alt.cleanFit ? 'Clean Fit' : 'LED Note'}
                          </span>
                          {!isCurrent && (
                            <button
                              type="button"
                              onClick={() => setSetId(set.id)}
                              className="cursor-pointer text-xs text-[#a8bca3] underline"
                            >
                              Audit set
                            </button>
                          )}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
