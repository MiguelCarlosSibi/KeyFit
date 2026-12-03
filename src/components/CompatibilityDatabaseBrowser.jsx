import { useState, useMemo } from 'react'
import { checkKeycapSet, checkSwitchDetailed, findCompatibleKeycapSets, findCompatibleSwitches } from '../data.js'
import { card, input, label } from '../ui.js'

const btnSecondary = 'h-11 cursor-pointer rounded-lg border border-[#3a3d41] bg-[#1f2022] px-4 text-sm font-medium text-[#e8e4dc] hover:border-[#8fa58a]'
const badgePass = 'inline-flex items-center rounded-full bg-[#8fa58a]/20 px-3 py-1 text-xs font-medium text-[#a8bca3]'
const badgeWarn = 'inline-flex items-center rounded-full bg-[#c9a96e]/20 px-3 py-1 text-xs font-medium text-[#dec38e]'
const badgeFail = 'inline-flex items-center rounded-full bg-[#b5776a]/20 px-3 py-1 text-xs font-medium text-[#d09a8e]'
const badgeNeutral = 'inline-flex items-center rounded-full bg-[#3a3d41] px-3 py-1 text-xs font-medium text-[#e8e4dc]'

const categoryTabs = [
  ['keyboards', 'Keyboards'],
  ['keycapSets', 'Keycap Sets'],
  ['switches', 'Switches'],
  ['matrix', 'Compatibility Matrix'],
]

const EMPTY = []

export default function CompatibilityDatabaseBrowser({
  catalog,
  onOpenKeycapChecker,
  onOpenSwitchChecker,
  onOpenMissingKeys,
}) {
  const [tab, setTab] = useState('keyboards')
  const [search, setSearch] = useState('')
  const [referenceKbId, setReferenceKbId] = useState('')
  const [onlyCompatible, setOnlyCompatible] = useState(false)
  const [matrixMode, setMatrixMode] = useState('keycaps')

  const keyboards = catalog.keyboards ?? EMPTY
  const keycapSets = catalog.keycapSets ?? EMPTY
  const switches = catalog.switches ?? EMPTY
  const profiles = catalog.keycaps ?? EMPTY

  const referenceKb = useMemo(
    () => keyboards.find((k) => k.id === referenceKbId) ?? null,
    [keyboards, referenceKbId]
  )

  const q = search.trim().toLowerCase()

  const filteredKeyboards = useMemo(() => {
    if (!q) return keyboards
    return keyboards.filter((k) =>
      [k.name, k.brand, k.size, k.layout, k.socket, k.ledOrientation, k.notes]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    )
  }, [keyboards, q])

  const filteredSets = useMemo(() => {
    return keycapSets.filter((s) => {
      if (q) {
        const hit = [s.name, s.brand, s.profile, s.material, s.notes, ...(s.layouts ?? [])]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
        if (!hit) return false
      }
      if (referenceKb && onlyCompatible) {
        const res = checkKeycapSet(referenceKb, s, profiles)
        if (!res || !res.fits) return false
      }
      return true
    })
  }, [keycapSets, q, referenceKb, onlyCompatible, profiles])

  const filteredSwitches = useMemo(() => {
    return switches.filter((sw) => {
      if (q) {
        const hit = [sw.name, sw.brand, sw.type, sw.kind, sw.stem, sw.notes]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q))
        if (!hit) return false
      }
      if (referenceKb && onlyCompatible) {
        const res = checkSwitchDetailed(referenceKb, sw)
        if (!res || !res.fits) return false
      }
      return true
    })
  }, [switches, q, referenceKb, onlyCompatible])

  const counts = {
    keyboards: keyboards.length,
    keycapSets: keycapSets.length,
    switches: switches.length,
  }

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold">Compatibility Database Browser</h2>
          <p className="mt-1 text-sm text-[#9a968c]">
            Search keyboards, keycap sets, switches, and cross-check pairings across the entire catalog.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs text-[#9a968c]">
          <span className={badgeNeutral}>{keyboards.length} Keyboards</span>
          <span className={badgeNeutral}>{keycapSets.length} Keycap Sets</span>
          <span className={badgeNeutral}>{switches.length} Switches</span>
        </div>
      </div>

      {/* Category tabs & filters */}
      <div className={`${card} grid gap-4`}>
        <div className="flex flex-wrap gap-2">
          {categoryTabs.map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`cursor-pointer rounded-lg px-4 py-2 text-sm font-medium transition ${
                tab === id
                  ? 'bg-[#8fa58a] text-[#1f2022]'
                  : 'border border-[#3a3d41] bg-[#1f2022] text-[#9a968c] hover:text-[#e8e4dc]'
              }`}
            >
              {text}
              {counts[id] !== undefined ? ` (${counts[id]})` : ''}
            </button>
          ))}
        </div>

        {tab !== 'matrix' && (
          <div className="grid gap-3 md:grid-cols-[1.2fr_1fr_auto] md:items-end">
            <div>
              <label htmlFor="db-search" className={label}>Search parts</label>
              <input
                id="db-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name, brand, layout, profile, or switch type..."
                className={input}
              />
            </div>

            {tab !== 'keyboards' && (
              <>
                <div>
                  <label htmlFor="db-ref-board" className={label}>Check fit against keyboard</label>
                  <select
                    id="db-ref-board"
                    value={referenceKbId}
                    onChange={(e) => setReferenceKbId(e.target.value)}
                    className={input}
                  >
                    <option value="">All boards (no filter)</option>
                    {keyboards.map((kb) => (
                      <option key={kb.id} value={kb.id}>
                        {kb.name} ({kb.size} {kb.layout})
                      </option>
                    ))}
                  </select>
                </div>
                <label className="flex h-11 cursor-pointer items-center gap-2 text-sm text-[#9a968c]">
                  <input
                    type="checkbox"
                    checked={onlyCompatible}
                    disabled={!referenceKbId}
                    onChange={(e) => setOnlyCompatible(e.target.checked)}
                  />
                  Only compatible
                </label>
              </>
            )}
          </div>
        )}
      </div>

      {/* Keyboards Grid */}
      {tab === 'keyboards' && (
        <ul className="grid gap-4 md:grid-cols-2">
          {filteredKeyboards.map((kb) => {
            const fitSetsCount = findCompatibleKeycapSets(kb, keycapSets, profiles).length
            const fitSwCount = findCompatibleSwitches(kb, switches).length
            return (
              <li key={kb.id} className={`${card} flex flex-col justify-between gap-4`}>
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#9a968c]">{kb.brand ?? 'Custom'}</p>
                      <h3 className="text-lg font-semibold">{kb.name}</h3>
                    </div>
                    <div className="flex gap-1.5">
                      {kb.community && <span className={badgePass}>Community</span>}
                      <span className={badgeNeutral}>{kb.size} {kb.layout}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className={badgeNeutral}>{kb.socket}</span>
                    {kb.low && <span className={badgeWarn}>Low-profile</span>}
                    {kb.ledOrientation && <span className={badgeNeutral}>{kb.ledOrientation} LEDs</span>}
                    {kb.spacebar && <span className={badgeNeutral}>{kb.spacebar} spacebar</span>}
                    {kb.rightShift && <span className={badgeNeutral}>{kb.rightShift} R-Shift</span>}
                  </div>
                  {kb.notes && <p className="mt-3 text-sm text-[#9a968c]">{kb.notes}</p>}
                </div>

                <div className="border-t border-[#3a3d41] pt-3">
                  <p className="mb-3 text-xs text-[#a8bca3]">
                    {fitSetsCount} full-coverage keycap set{fitSetsCount === 1 ? '' : 's'} · {fitSwCount} compatible switch{fitSwCount === 1 ? '' : 'es'} in DB
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {onOpenKeycapChecker && (
                      <button
                        type="button"
                        onClick={() => onOpenKeycapChecker(kb.id, keycapSets[0]?.id)}
                        className={btnSecondary}
                      >
                        Check Keycaps
                      </button>
                    )}
                    {onOpenSwitchChecker && (
                      <button
                        type="button"
                        onClick={() => onOpenSwitchChecker(kb.id, switches[0]?.id)}
                        className={btnSecondary}
                      >
                        Check Switches
                      </button>
                    )}
                  </div>
                </div>
              </li>
            )
          })}
          {filteredKeyboards.length === 0 && (
            <li className={`${card} text-sm text-[#9a968c] md:col-span-2`}>
              No keyboards matched &ldquo;{search}&rdquo;.
            </li>
          )}
        </ul>
      )}

      {/* Keycap Sets Grid */}
      {tab === 'keycapSets' && (
        <ul className="grid gap-4 md:grid-cols-2">
          {filteredSets.map((set) => {
            const fit = referenceKb ? checkKeycapSet(referenceKb, set, profiles) : null
            return (
              <li key={set.id} className={`${card} flex flex-col justify-between gap-4`}>
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#9a968c]">{set.brand ?? 'Community'}</p>
                      <h3 className="text-lg font-semibold">{set.name}</h3>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {set.community && <span className={badgePass}>Community</span>}
                      {fit ? (
                        <span className={fit.status === 'fits' ? badgePass : fit.status === 'warning' ? badgeWarn : badgeFail}>
                          {fit.status === 'fits'
                            ? `Fits ${referenceKb.name}`
                            : fit.status === 'warning'
                              ? 'Fits (LED Note)'
                              : `${fit.coveragePct}% Coverage`}
                        </span>
                      ) : (
                        <span className={badgeNeutral}>{set.price ?? '—'}</span>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className={badgeNeutral}>{set.profile}</span>
                    <span className={badgeNeutral}>{set.material}</span>
                    <span className={badgeNeutral}>{set.keyCount} keys</span>
                    <span className={badgeNeutral}>{(set.layouts ?? ['ANSI']).join(' / ')}</span>
                    {set.kind === 'low' && <span className={badgeWarn}>Low-profile</span>}
                    {set.kind === 'scissor' && <span className={badgeFail}>Scissor only</span>}
                  </div>
                  {set.notes && <p className="mt-3 text-sm text-[#9a968c]">{set.notes}</p>}
                  {fit && fit.missingKeys.length > 0 && (
                    <p className="mt-2 text-xs text-[#d09a8e]">
                      Missing on {referenceKb.name}: {fit.missingKeys.map((k) => k.name).join(', ')}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 border-t border-[#3a3d41] pt-3">
                  {onOpenKeycapChecker && (
                    <button
                      type="button"
                      onClick={() => onOpenKeycapChecker(referenceKb?.id ?? keyboards[0]?.id, set.id)}
                      className={btnSecondary}
                    >
                      Check Fit
                    </button>
                  )}
                  {onOpenMissingKeys && (
                    <button
                      type="button"
                      onClick={() => onOpenMissingKeys(referenceKb?.id ?? keyboards[0]?.id, set.id)}
                      className={btnSecondary}
                    >
                      Missing Keys Audit
                    </button>
                  )}
                </div>
              </li>
            )
          })}
          {filteredSets.length === 0 && (
            <li className={`${card} text-sm text-[#9a968c] md:col-span-2`}>
              No keycap sets matched the current search and compatibility filter.
            </li>
          )}
        </ul>
      )}

      {/* Switches Grid */}
      {tab === 'switches' && (
        <ul className="grid gap-4 md:grid-cols-2">
          {filteredSwitches.map((sw) => {
            const fit = referenceKb ? checkSwitchDetailed(referenceKb, sw) : null
            return (
              <li key={sw.id} className={`${card} flex flex-col justify-between gap-4`}>
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-[#9a968c]">{sw.brand ?? 'Community'}</p>
                      <h3 className="text-lg font-semibold">{sw.name}</h3>
                    </div>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {sw.community && <span className={badgePass}>Community</span>}
                      {fit ? (
                        <span className={fit.status === 'fits' ? badgePass : fit.status === 'warning' ? badgeWarn : badgeFail}>
                          {fit.status === 'fits'
                            ? 'Clean Fit'
                            : fit.needsMod
                              ? 'Clip Pins'
                              : fit.status === 'warning'
                                ? 'RGB Note'
                                : 'No Fit'}
                        </span>
                      ) : (
                        <span className={badgeNeutral}>{sw.type}</span>
                      )}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    <span className={badgeNeutral}>{sw.type}</span>
                    <span className={badgeNeutral}>{sw.pins}-pin</span>
                    <span className={badgeNeutral}>{sw.kind.toUpperCase()}</span>
                    {sw.actuationForce && <span className={badgeNeutral}>{sw.actuationForce}g act</span>}
                    {sw.travel && <span className={badgeNeutral}>{sw.travel} mm</span>}
                    {sw.factoryLubed && <span className={badgePass}>Factory lubed</span>}
                  </div>
                  {sw.notes && <p className="mt-3 text-sm text-[#9a968c]">{sw.notes}</p>}
                </div>

                <div className="border-t border-[#3a3d41] pt-3">
                  {onOpenSwitchChecker && (
                    <button
                      type="button"
                      onClick={() => onOpenSwitchChecker(referenceKb?.id ?? keyboards[0]?.id, sw.id)}
                      className={btnSecondary}
                    >
                      Inspect in Switch Checker
                    </button>
                  )}
                </div>
              </li>
            )
          })}
          {filteredSwitches.length === 0 && (
            <li className={`${card} text-sm text-[#9a968c] md:col-span-2`}>
              No switches matched the current search and compatibility filter.
            </li>
          )}
        </ul>
      )}

      {/* Compatibility Matrix View */}
      {tab === 'matrix' && (
        <div className={card}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">Cross-Compatibility Matrix</h3>
              <p className="text-xs text-[#9a968c]">
                Click any cell to open the full checker for that exact pairing.
              </p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMatrixMode('keycaps')}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
                  matrixMode === 'keycaps'
                    ? 'bg-[#8fa58a] text-[#1f2022]'
                    : 'border border-[#3a3d41] text-[#9a968c]'
                }`}
              >
                Boards × Keycap Sets
              </button>
              <button
                type="button"
                onClick={() => setMatrixMode('switches')}
                className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium ${
                  matrixMode === 'switches'
                    ? 'bg-[#8fa58a] text-[#1f2022]'
                    : 'border border-[#3a3d41] text-[#9a968c]'
                }`}
              >
                Boards × Switches
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {matrixMode === 'keycaps' ? (
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#3a3d41] text-[#9a968c]">
                    <th className="sticky left-0 bg-[#2a2c2f] py-2 pr-3 font-medium">Keyboard</th>
                    {keycapSets.map((set) => (
                      <th key={set.id} className="min-w-28 px-2 py-2 font-medium">
                        {set.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {keyboards.map((kb) => (
                    <tr key={kb.id} className="border-b border-[#3a3d41]/60">
                      <td className="sticky left-0 bg-[#2a2c2f] py-2.5 pr-3 font-medium text-[#e8e4dc]">
                        {kb.name}
                        <span className="block text-[11px] font-normal text-[#9a968c]">
                          {kb.size} {kb.layout}
                        </span>
                      </td>
                      {keycapSets.map((set) => {
                        const res = checkKeycapSet(kb, set, profiles)
                        const cellCls =
                          res.status === 'fits'
                            ? 'bg-[#8fa58a]/15 text-[#a8bca3] hover:bg-[#8fa58a]/25'
                            : res.status === 'warning'
                              ? 'bg-[#c9a96e]/15 text-[#dec38e] hover:bg-[#c9a96e]/25'
                              : 'bg-[#b5776a]/15 text-[#d09a8e] hover:bg-[#b5776a]/25'
                        return (
                          <td key={set.id} className="p-1">
                            <button
                              type="button"
                              onClick={() =>
                                res.missingKeys.length > 0 && onOpenMissingKeys
                                  ? onOpenMissingKeys(kb.id, set.id)
                                  : onOpenKeycapChecker?.(kb.id, set.id)
                              }
                              className={`w-full cursor-pointer rounded-md px-2 py-1.5 text-center font-medium transition ${cellCls}`}
                            >
                              {res.status === 'fits'
                                ? '✓ Fits'
                                : res.status === 'warning'
                                  ? '! LED Note'
                                  : res.missingKeys.length > 0
                                    ? `✕ ${res.missingKeys.length} gap${res.missingKeys.length > 1 ? 's' : ''}`
                                    : '✕ No fit'}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#3a3d41] text-[#9a968c]">
                    <th className="sticky left-0 bg-[#2a2c2f] py-2 pr-3 font-medium">Keyboard</th>
                    {switches.map((sw) => (
                      <th key={sw.id} className="min-w-28 px-2 py-2 font-medium">
                        {sw.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {keyboards.map((kb) => (
                    <tr key={kb.id} className="border-b border-[#3a3d41]/60">
                      <td className="sticky left-0 bg-[#2a2c2f] py-2.5 pr-3 font-medium text-[#e8e4dc]">
                        {kb.name}
                        <span className="block text-[11px] font-normal text-[#9a968c]">{kb.socket}</span>
                      </td>
                      {switches.map((sw) => {
                        const res = checkSwitchDetailed(kb, sw)
                        const cellCls =
                          res.status === 'fits'
                            ? 'bg-[#8fa58a]/15 text-[#a8bca3] hover:bg-[#8fa58a]/25'
                            : res.status === 'warning'
                              ? 'bg-[#c9a96e]/15 text-[#dec38e] hover:bg-[#c9a96e]/25'
                              : 'bg-[#b5776a]/15 text-[#d09a8e] hover:bg-[#b5776a]/25'
                        return (
                          <td key={sw.id} className="p-1">
                            <button
                              type="button"
                              onClick={() => onOpenSwitchChecker?.(kb.id, sw.id)}
                              className={`w-full cursor-pointer rounded-md px-2 py-1.5 text-center font-medium transition ${cellCls}`}
                            >
                              {res.status === 'fits'
                                ? '✓ Fits'
                                : res.needsMod
                                  ? '! Clip Pins'
                                  : res.status === 'warning'
                                    ? '! RGB Note'
                                    : '✕ No fit'}
                            </button>
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
