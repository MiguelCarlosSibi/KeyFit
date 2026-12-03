import { useState, useEffect, useMemo } from 'react'
import Auth from './components/Auth.jsx'
import Builder from './components/Builder.jsx'
import { Dashboard, Saved, Account } from './components/Views.jsx'
import KeycapSetChecker from './components/KeycapSetChecker.jsx'
import SwitchCompatibilityChecker from './components/SwitchCompatibilityChecker.jsx'
import MissingKeysReport from './components/MissingKeysReport.jsx'
import CompatibilityDatabaseBrowser from './components/CompatibilityDatabaseBrowser.jsx'
import CommunitySubmissions from './components/CommunitySubmissions.jsx'

// custom hook: state that survives a refresh
function useStored(key, initial) {
  const [value, setValue] = useState(() => JSON.parse(localStorage.getItem(key)) ?? initial)
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])
  return [value, setValue]
}

const tabs = [
  ['dashboard', 'Dashboard'],
  ['builder', 'Profile builder'],
  ['keycap-checker', 'Keycap Set Checker'],
  ['switch-checker', 'Switch Compatibility'],
  ['missing-keys', 'Missing Keys Report'],
  ['database', 'Database Browser'],
  ['community', 'Community Submissions'],
  ['saved', 'Saved boards'],
  ['account', 'Account'],
]

const emptyCommunityParts = { keyboards: [], keycapSets: [], switches: [] }

export default function App() {
  const [users, setUsers] = useStored('keyfit-users', [])
  const [email, setEmail] = useStored('keyfit-session', null)
  const [boards, setBoards] = useStored('keyfit-boards', [])
  const [userSubmissions, setUserSubmissions] = useStored('keyfit-submissions', [])
  const [communityParts, setCommunityParts] = useStored('keyfit-community-parts', emptyCommunityParts)
  const [votesByUser, setVotesByUser] = useStored('keyfit-submission-votes', {})
  const [verifiedSeedIds, setVerifiedSeedIds] = useStored('keyfit-verified-seeds', [])

  const [catalog, setCatalog] = useState(null)
  const [loadError, setLoadError] = useState('')
  const [page, setPage] = useState('dashboard')
  const [context, setContext] = useState({
    keyboardId: null,
    keycapSetId: null,
    switchId: null,
    reportPrefill: null,
    nonce: 0,
  })

  useEffect(() => {
    fetch('/data.json')
      .then((res) => {
        if (!res.ok) throw new Error('Could not load the parts data.')
        return res.json()
      })
      .then(setCatalog)
      .catch((err) => setLoadError(err.message))
  }, [])

  const liveCatalog = useMemo(() => {
    if (!catalog) return null
    return {
      ...catalog,
      keyboards: [...(catalog.keyboards ?? []), ...(communityParts.keyboards ?? [])],
      keycapSets: [...(catalog.keycapSets ?? []), ...(communityParts.keycapSets ?? [])],
      switches: [...(catalog.switches ?? []), ...(communityParts.switches ?? [])],
    }
  }, [catalog, communityParts])

  const allSubmissions = useMemo(() => {
    const seeds = (catalog?.communitySubmissions ?? []).map((s) => {
      const extraVotes = Object.values(votesByUser).filter((list) => list.includes(s.id)).length
      const promoted = verifiedSeedIds.includes(s.id)
      return {
        ...s,
        status: promoted ? 'verified' : s.status,
        votes: s.votes + extraVotes,
      }
    })
    const custom = userSubmissions.map((s) => {
      const extraVotes = Object.values(votesByUser).filter((list) => list.includes(s.id)).length
      return {
        ...s,
        votes: Math.max(1, s.votes) + extraVotes,
      }
    })
    return [...custom, ...seeds]
  }, [catalog, userSubmissions, votesByUser, verifiedSeedIds])

  const user = users.find((u) => u.email === email)
  if (!user) {
    return (
      <Auth
        users={users}
        onLogin={setEmail}
        onSignUp={(u) => {
          setUsers([...users, u])
          setEmail(u.email)
        }}
      />
    )
  }
  if (loadError) return <p className="p-8 text-[#d09a8e]">{loadError}</p>
  if (!liveCatalog) return <p className="p-8 text-[#9a968c]">Loading parts...</p>

  const mine = boards.filter((b) => b.owner === email)
  const myVotes = votesByUser[email] ?? []

  function saveBoard(board) {
    setBoards([...boards, { ...board, id: crypto.randomUUID(), owner: email }])
    setPage('saved')
  }

  function deleteBoard(id) {
    setBoards(boards.filter((b) => b.id !== id))
  }

  function updateUser(changes) {
    setUsers(users.map((u) => (u.email === email ? { ...u, ...changes } : u)))
  }

  function addPartToCatalog(category, part) {
    const key = category === 'keyboard' ? 'keyboards' : category === 'keycapSet' ? 'keycapSets' : 'switches'
    setCommunityParts((prev) => {
      const existing = prev[key] ?? []
      if (existing.some((item) => item.id === part.id)) return prev
      return { ...prev, [key]: [...existing, { ...part, community: true }] }
    })
  }

  function handleAddSubmission(sub, catalogInsert) {
    setUserSubmissions([sub, ...userSubmissions])
    if (catalogInsert) {
      addPartToCatalog(catalogInsert.category, catalogInsert.part)
    }
  }

  function handlePublishPart(sub) {
    if (!sub.partData) return
    addPartToCatalog(sub.partCategory, sub.partData)
    if (userSubmissions.some((u) => u.id === sub.id)) {
      setUserSubmissions(
        userSubmissions.map((u) => (u.id === sub.id ? { ...u, status: 'verified', published: true } : u))
      )
    } else if (!verifiedSeedIds.includes(sub.id)) {
      setVerifiedSeedIds([...verifiedSeedIds, sub.id])
    }
  }

  function handleToggleVote(subId) {
    const hasVoted = myVotes.includes(subId)
    const next = hasVoted ? myVotes.filter((id) => id !== subId) : [...myVotes, subId]
    setVotesByUser({ ...votesByUser, [email]: next })
  }

  function handleDeleteSubmission(subId) {
    setUserSubmissions(userSubmissions.filter((s) => s.id !== subId))
  }

  function openKeycapChecker(keyboardId, keycapSetId) {
    setContext((c) => ({ ...c, keyboardId, keycapSetId, nonce: c.nonce + 1 }))
    setPage('keycap-checker')
  }

  function openSwitchChecker(keyboardId, switchId) {
    setContext((c) => ({ ...c, keyboardId, switchId, nonce: c.nonce + 1 }))
    setPage('switch-checker')
  }

  function openMissingKeys(keyboardId, keycapSetId) {
    setContext((c) => ({ ...c, keyboardId, keycapSetId, nonce: c.nonce + 1 }))
    setPage('missing-keys')
  }

  function openCommunityReport(reportPrefill) {
    setContext((c) => ({ ...c, reportPrefill, nonce: c.nonce + 1 }))
    setPage('community')
  }

  return (
    <div className="min-h-screen bg-[#1f2022] text-[#e8e4dc]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#3a3d41] px-8 py-4">
        <h1 className="text-xl font-semibold tracking-tight">KeyFit</h1>
        <nav className="flex flex-wrap gap-1">
          {tabs.map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => setPage(id)}
              className={`cursor-pointer rounded-lg px-4 py-2 text-sm ${
                page === id ? 'bg-[#8fa58a] text-[#1f2022]' : 'text-[#9a968c] hover:text-[#e8e4dc]'
              }`}
            >
              {text}{id === 'saved' ? ` (${mine.length})` : ''}
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3 text-sm text-[#9a968c]">
          <span>{user.fullName}</span>
          <button type="button" onClick={() => setEmail(null)} className="cursor-pointer underline">Log out</button>
        </div>
      </header>
      <main className="mx-auto max-w-5xl px-8 py-10">
        {page === 'dashboard' && <Dashboard user={user} boards={mine} catalog={liveCatalog} go={setPage} />}
        {page === 'builder' && <Builder catalog={liveCatalog} onSave={saveBoard} />}
        {page === 'keycap-checker' && (
          <KeycapSetChecker
            key={`ksc-${context.nonce}`}
            catalog={liveCatalog}
            savedBoards={mine}
            initialKeyboardId={context.keyboardId}
            initialKeycapSetId={context.keycapSetId}
            onInspectMissingKeys={openMissingKeys}
            onReportFit={openCommunityReport}
          />
        )}
        {page === 'switch-checker' && (
          <SwitchCompatibilityChecker
            key={`scc-${context.nonce}`}
            catalog={liveCatalog}
            savedBoards={mine}
            initialKeyboardId={context.keyboardId}
            initialSwitchId={context.switchId}
            onReportFit={openCommunityReport}
          />
        )}
        {page === 'missing-keys' && (
          <MissingKeysReport
            key={`mkr-${context.nonce}`}
            catalog={liveCatalog}
            savedBoards={mine}
            initialKeyboardId={context.keyboardId}
            initialKeycapSetId={context.keycapSetId}
            onOpenKeycapChecker={openKeycapChecker}
          />
        )}
        {page === 'database' && (
          <CompatibilityDatabaseBrowser
            catalog={liveCatalog}
            onOpenKeycapChecker={openKeycapChecker}
            onOpenSwitchChecker={openSwitchChecker}
            onOpenMissingKeys={openMissingKeys}
          />
        )}
        {page === 'community' && (
          <CommunitySubmissions
            key={`cs-${context.nonce}`}
            user={user}
            catalog={liveCatalog}
            submissions={allSubmissions}
            votedIds={myVotes}
            prefillReport={context.reportPrefill}
            onAddSubmission={handleAddSubmission}
            onToggleVote={handleToggleVote}
            onPublishPart={handlePublishPart}
            onDeleteSubmission={handleDeleteSubmission}
          />
        )}
        {page === 'saved' && <Saved boards={mine} catalog={liveCatalog} onDelete={deleteBoard} go={setPage} />}
        {page === 'account' && <Account user={user} onUpdate={updateUser} onLogout={() => setEmail(null)} />}
      </main>
    </div>
  )
}
