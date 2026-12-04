import { useEffect, useMemo, useState } from 'react'
import {
  Activity, AlertCircle, AlertTriangle, ArrowDownRight, ArrowRight,
  BadgeCheck, Bell, CheckCircle2, ChevronRight, Clock3, FileText,
  Fingerprint, LayoutDashboard, Network, RefreshCw, Search, Shield,
  ShieldAlert, ShieldCheck, SlidersHorizontal, Wallet, XCircle,
} from 'lucide-react'

const API = 'http://127.0.0.1:8000/api'

const emptyForm = {
  sender_id: 'ACC1001', receiver_id: 'ACC6001', amount: '2000',
  new_beneficiary: false, unfamiliar_device: false, unusual_location: false,
  recent_transaction_count: '0',
}

const presets = {
  normal: { ...emptyForm, sender_id: 'ACC1001', receiver_id: 'ACC6001', amount: '2000' },
  medium: { ...emptyForm, sender_id: 'ACC1001', receiver_id: 'ACC6001', amount: '60000', new_beneficiary: true },
  high: { ...emptyForm, sender_id: 'ACC1001', receiver_id: 'ACC2001', amount: '75000', new_beneficiary: true, unfamiliar_device: true, unusual_location: true, recent_transaction_count: '5' },
}

function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString()
}

function RiskPill({ level }) {
  const cls = (level || 'LOW').toLowerCase()
  return <span className={`risk-pill ${cls}`}>{level || 'LOW'} RISK</span>
}

function StatCard({ label, value, note, icon: Icon, tone }) {
  return <div className="stat-card">
    <div className={`stat-icon ${tone}`}><Icon size={19} /></div>
    <div className="stat-label">{label}</div>
    <div className="stat-value">{value}</div>
    <div className="stat-note">{note}</div>
  </div>
}

function Sidebar({ active, setActive }) {
  const items = [
    ['overview', LayoutDashboard, 'Overview'],
    ['analyze', SlidersHorizontal, 'Analyze transaction'],
    ['network', Network, 'Account network'],
    ['history', Clock3, 'Transaction history'],
    ['audit', FileText, 'Audit trail'],
  ]
  return <aside className="sidebar">
    <div className="brand"><div className="brand-mark"><ShieldCheck size={23} /></div><div><div className="brand-name">FINOMAL</div><div className="brand-sub">FRAUD INTELLIGENCE</div></div></div>
    <div className="side-caption">WORKSPACE</div>
    <nav>{items.map(([id, Icon, label]) => <button key={id} className={`nav-item ${active === id ? 'active' : ''}`} onClick={() => setActive(id)}><Icon size={18} /><span>{label}</span>{active === id && <ChevronRight size={15} className="nav-chevron" />}</button>)}</nav>
    <div className="sidebar-bottom"><div className="demo-status"><span className="live-dot" /> Synthetic demo mode</div><div className="side-version">FINOMAL prototype · v1.0</div></div>
  </aside>
}

function Topbar({ title, refresh, busy }) {
  return <header className="topbar"><div><div className="eyebrow">FINANCIAL RISK OPERATIONS</div><h1>{title}</h1></div><div className="top-actions"><span className="environment"><span className="live-dot" /> DEMO ENVIRONMENT</span><button className="icon-button" title="Refresh data" onClick={refresh} disabled={busy}><RefreshCw size={17} className={busy ? 'spin' : ''} /></button><div className="avatar">SC</div></div></header>
}

function RiskResult({ result }) {
  if (!result) return <div className="empty-result"><div className="empty-icon"><Shield size={27} /></div><h3>Risk assessment will appear here</h3><p>Submit a transaction to see the combined identity, transaction and network signals.</p></div>
  const a = result.analysis
  return <div className="result-card">
    <div className="result-top"><div><div className="eyebrow">ASSESSMENT #{result.transaction_id}</div><h3>Risk assessment</h3></div><RiskPill level={a.risk_level} /></div>
    <div className="score-area"><div className={`score-ring ${a.risk_level.toLowerCase()}`} style={{ background: `conic-gradient(${a.risk_level === 'HIGH' ? '#d95a53' : a.risk_level === 'MEDIUM' ? '#d69b36' : '#269b6d'} 0 ${a.risk_score}%, #e5ebf2 ${a.risk_score}% 100%)` }}><div><strong>{a.risk_score}</strong><span>/100</span></div></div><div className="score-copy"><div className="score-title">{a.risk_level === 'HIGH' ? 'High risk detected' : a.risk_level === 'MEDIUM' ? 'Additional verification advised' : 'No major demo rules triggered'}</div><p>{a.recommendation}</p></div></div>
    <div className="result-section"><div className="section-heading">WHY THIS WAS FLAGGED <span>{a.signal_breakdown.length} signals</span></div>
      {a.signal_breakdown.length ? <div className="reason-list">{a.signal_breakdown.map((item, i) => <div className="reason-row" key={i}><span className="reason-dot" /><span>{item.signal}</span><b>+{item.points}</b></div>)}</div> : <div className="clear-message"><CheckCircle2 size={17} /> {a.reasons[0]}</div>}
      {a.network_reasons?.length > 0 && <div className="network-note"><Network size={16} /><span>{a.network_reasons.join('; ')}</span></div>}
    </div>
    <div className="recommendation"><div className="recommend-icon"><BadgeCheck size={18} /></div><div><b>FINOMAL recommendation</b><p>{a.recommendation}</p></div></div>
    <div className="disclaimer">{a.disclaimer}</div>
  </div>
}

function TransactionForm({ form, setForm, onSubmit, loading, setResult }) {
  const update = (key, value) => setForm(current => ({ ...current, [key]: value }))
  const loadPreset = (name) => { setForm(presets[name]); setResult(null) }
  return <div className="panel form-panel">
    <div className="panel-heading"><div><div className="eyebrow">PRE-TRANSFER CHECK</div><h3>Transaction details</h3></div><span className="step-tag">INPUT 01</span></div>
    <div className="preset-row"><span>Try a scenario:</span><button onClick={() => loadPreset('normal')}>Normal</button><button onClick={() => loadPreset('medium')}>Medium risk</button><button onClick={() => loadPreset('high')}>High risk</button></div>
    <form onSubmit={onSubmit}>
      <div className="form-grid">
        <label>Sender account ID<input value={form.sender_id} onChange={e => update('sender_id', e.target.value)} required maxLength="32" /></label>
        <label>Receiver account ID<input value={form.receiver_id} onChange={e => update('receiver_id', e.target.value)} required maxLength="32" /><small>Use ACC2001 or ACC3001 to trigger a demo network flag.</small></label>
        <label>Transaction amount (₹)<input type="number" min="1" max="10000000000" step="0.01" value={form.amount} onChange={e => update('amount', e.target.value)} required /></label>
        <label>Recent transactions (last 10 min)<input type="number" min="0" max="10000" value={form.recent_transaction_count} onChange={e => update('recent_transaction_count', e.target.value)} required /></label>
      </div>
      <div className="signal-heading"><span>IDENTITY & BEHAVIOUR SIGNALS</span><span className="optional">Select applicable signals</span></div>
      <div className="toggle-grid">
        <label className="toggle-card"><input type="checkbox" checked={form.new_beneficiary} onChange={e => update('new_beneficiary', e.target.checked)} /><span className="fake-check" /><span><b>New beneficiary</b><small>First-time receiver</small></span></label>
        <label className="toggle-card"><input type="checkbox" checked={form.unfamiliar_device} onChange={e => update('unfamiliar_device', e.target.checked)} /><span className="fake-check" /><span><b>Unfamiliar device</b><small>New device or session</small></span></label>
        <label className="toggle-card"><input type="checkbox" checked={form.unusual_location} onChange={e => update('unusual_location', e.target.checked)} /><span className="fake-check" /><span><b>Unusual location</b><small>Unexpected location signal</small></span></label>
      </div>
      <button className="primary-button submit-button" type="submit" disabled={loading}>{loading ? <><RefreshCw size={17} className="spin" /> Analyzing…</> : <><ShieldCheck size={17} /> Analyze transaction <ArrowRight size={17} /></>}</button>
      <div className="form-footnote"><Shield size={14} /> Analysis runs on synthetic demo rules. No payment is sent or blocked.</div>
    </form>
  </div>
}

function NetworkView({ network }) {
  const coords = {
    ACC1001: [80, 92], ACC4001: [80, 220], ACC5001: [80, 350],
    ACC2001: [270, 155], ACC3001: [470, 155], ACC6001: [270, 340],
    ACC7001: [470, 340], ACC8001: [650, 80], ACC9001: [650, 215],
  }
  return <div className="panel network-panel">
    <div className="panel-heading"><div><div className="eyebrow">ACCOUNT RELATIONSHIP INTELLIGENCE</div><h3>Synthetic account network</h3><p className="panel-subtitle">Arrows represent example transfer relationships in the demo dataset.</p></div><span className="legend"><i className="legend-red" /> Watchlist label <i className="legend-blue" /> Other account</span></div>
    <div className="graph-wrap"><svg viewBox="0 0 760 430" role="img" aria-label="Synthetic account network diagram">
      <defs><marker id="arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L6,3 z" fill="#91a2bb" /></marker></defs>
      {(network?.edges || []).map((edge, i) => { const s = coords[edge.source], t = coords[edge.target]; if (!s || !t) return null; const dx=t[0]-s[0], dy=t[1]-s[1], len=Math.hypot(dx,dy), ux=dx/len, uy=dy/len; return <line key={i} x1={s[0]+ux*29} y1={s[1]+uy*29} x2={t[0]-ux*34} y2={t[1]-uy*34} stroke="#91a2bb" strokeWidth="2" markerEnd="url(#arrow)" /> })}
      {(network?.nodes || []).map(node => { const p=coords[node.id]; if (!p) return null; return <g key={node.id}><circle cx={p[0]} cy={p[1]} r="27" fill={node.suspicious ? '#fff0ee' : '#eaf2ff'} stroke={node.suspicious ? '#e46a61' : '#7aa1d8'} strokeWidth="2.5" /><text x={p[0]} y={p[1]+4} textAnchor="middle" fontSize="11" fontWeight="700" fill={node.suspicious ? '#a83c35' : '#315b91'}>{node.id.slice(-4)}</text><text x={p[0]} y={p[1]+47} textAnchor="middle" fontSize="10" fill="#607087">{node.suspicious ? 'DEMO FLAG' : 'Account'}</text></g> })}
    </svg></div>
    <div className="network-explain"><AlertTriangle size={17} /><span><b>Interpretation:</b> ACC2001 and ACC3001 are pre-labelled watchlist examples in this synthetic graph. A graph link is an investigation signal, not proof of wrongdoing.</span></div>
  </div>
}

function HistoryTable({ items }) {
  if (!items.length) return <div className="empty-state"><Clock3 size={28} /><h3>No transactions analyzed yet</h3><p>Run an analysis to populate the history.</p></div>
  return <div className="table-wrap"><table><thead><tr><th>ID</th><th>Sender → Receiver</th><th>Amount</th><th>Risk score</th><th>Level</th><th>Analyzed at</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td>#{item.id}</td><td>{item.sender_id} <span className="muted-arrow">→</span> {item.receiver_id}</td><td>₹{Number(item.amount).toLocaleString('en-IN')}</td><td><b>{item.risk_score}/100</b></td><td><RiskPill level={item.risk_level} /></td><td>{formatDate(item.created_at)}</td></tr>)}</tbody></table></div>
}

function AuditTable({ items }) {
  if (!items.length) return <div className="empty-state"><FileText size={28} /><h3>No audit events yet</h3><p>Each analysis creates an audit event.</p></div>
  return <div className="table-wrap"><table><thead><tr><th>Event ID</th><th>Event</th><th>Details</th><th>Timestamp (UTC)</th></tr></thead><tbody>{items.map(item => <tr key={item.id}><td>#{item.id}</td><td><span className="event-tag">{item.event}</span></td><td>{item.detail}</td><td>{formatDate(item.created_at)}</td></tr>)}</tbody></table></div>
}

export default function App() {
  const [active, setActive] = useState('overview')
  const [form, setForm] = useState(emptyForm)
  const [result, setResult] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [logs, setLogs] = useState([])
  const [stats, setStats] = useState({ total: 0, low: 0, medium: 0, high: 0 })
  const [network, setNetwork] = useState({ nodes: [], edges: [] })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [connected, setConnected] = useState(false)

  async function refreshData() {
    try {
      const [healthRes, statsRes, txRes, logsRes, networkRes] = await Promise.all([
        fetch(`${API}/health`), fetch(`${API}/stats`), fetch(`${API}/transactions`), fetch(`${API}/audit-logs`), fetch(`${API}/network`),
      ])
      if (![healthRes, statsRes, txRes, logsRes, networkRes].every(r => r.ok)) throw new Error('Backend returned an error. Check the FastAPI terminal.')
      const [health, s, tx, log, net] = await Promise.all([healthRes.json(), statsRes.json(), txRes.json(), logsRes.json(), networkRes.json()])
      setConnected(health.status === 'healthy'); setStats(s); setTransactions(tx.items); setLogs(log.items); setNetwork(net); setError('')
    } catch (e) { setConnected(false); setError('Cannot connect to the backend. Start FastAPI in the backend folder, then refresh.'); }
  }

  useEffect(() => { refreshData() }, [])

  async function submitTransaction(event) {
    event.preventDefault(); setLoading(true); setError(''); setResult(null)
    const payload = {
      ...form,
      amount: Number(form.amount),
      recent_transaction_count: Number(form.recent_transaction_count),
    }
    try {
      const response = await fetch(`${API}/analyze`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      const body = await response.json()
      if (!response.ok) throw new Error(body.detail?.[0]?.msg || 'Analysis failed. Check the transaction details.')
      setResult(body); await refreshData()
    } catch (e) { setError(e.message || 'Unable to analyze transaction.') }
    finally { setLoading(false) }
  }

  const title = useMemo(() => ({ overview: 'Overview', analyze: 'Analyze transaction', network: 'Account network', history: 'Transaction history', audit: 'Audit trail' }[active]), [active])
  const recent = transactions.slice(0, 5)

  return <div className="app-shell">
    <Sidebar active={active} setActive={setActive} />
    <main className="main-area">
      <Topbar title={title} refresh={refreshData} busy={loading} />
      <div className="content-area">
        <div className="connection-row"><span className={`connection-dot ${connected ? 'connected' : ''}`} />{connected ? 'Backend connected' : 'Backend not connected'}<span className="connection-separator">•</span><span>All records are synthetic demo data</span></div>
        {error && <div className="error-banner"><AlertCircle size={17} />{error}<button onClick={() => setError('')}><XCircle size={17} /></button></div>}

        {active === 'overview' && <>
          <section className="welcome-row"><div><div className="eyebrow">YOUR FRAUD OPERATIONS AT A GLANCE</div><h2>Good work starts with connected signals.</h2><p>Review transaction risk across identity, payment behaviour and account relationships.</p></div><button className="primary-button" onClick={() => setActive('analyze')}><Activity size={17} /> New analysis <ArrowRight size={16} /></button></section>
          <section className="stats-grid">
            <StatCard label="Transactions analyzed" value={stats.total.toLocaleString()} note="Saved demo analyses" icon={Wallet} tone="blue" />
            <StatCard label="High-risk alerts" value={stats.high.toLocaleString()} note="Analyst review recommended" icon={ShieldAlert} tone="red" />
            <StatCard label="Medium-risk alerts" value={stats.medium.toLocaleString()} note="Additional verification" icon={AlertTriangle} tone="amber" />
            <StatCard label="Low-risk transactions" value={stats.low.toLocaleString()} note="No major demo rules triggered" icon={ShieldCheck} tone="green" />
          </section>
          <section className="overview-grid">
            <div className="panel recent-panel"><div className="panel-heading"><div><div className="eyebrow">LATEST ACTIVITY</div><h3>Recent transaction analyses</h3></div><button className="text-button" onClick={() => setActive('history')}>View history <ArrowRight size={14} /></button></div><HistoryTable items={recent} /></div>
            <div className="panel signal-panel"><div className="eyebrow">FINOMAL MODEL</div><h3>Three-layer risk view</h3><p className="panel-subtitle">Each demo assessment combines three groups of indicators.</p><div className="layer-item"><div className="layer-icon identity"><Fingerprint size={18} /></div><div><b>Identity & session</b><small>Device and location signals</small></div><span>01</span></div><div className="layer-item"><div className="layer-icon transaction"><Wallet size={18} /></div><div><b>Transaction behaviour</b><small>Amount, beneficiary, velocity</small></div><span>02</span></div><div className="layer-item"><div className="layer-icon network"><Network size={18} /></div><div><b>Account network</b><small>Relationships to demo watchlist</small></div><span>03</span></div><div className="signal-foot"><ShieldCheck size={16} /> Explainable recommendations, human decision</div></div>
          </section>
          <section className="bottom-note"><div className="note-icon"><Shield size={18} /></div><div><b>Decision-support prototype</b><p>FINOMAL surfaces risk indicators and explanations. It does not connect to banks, move funds, authorize payments or freeze accounts.</p></div></section>
        </>}

        {active === 'analyze' && <><div className="page-intro"><div className="eyebrow">COMBINED RISK ASSESSMENT</div><p>Enter a synthetic payment scenario. FINOMAL checks configured identity, transaction and account-network rules.</p></div><div className="analysis-layout"><TransactionForm form={form} setForm={setForm} onSubmit={submitTransaction} loading={loading} setResult={setResult} /><div className="panel result-panel"><RiskResult result={result} /></div></div></>}
        {active === 'network' && <><div className="page-intro"><div className="eyebrow">GRAPH-BASED CONTEXT</div><p>Explore the example account relationships used by the network risk check.</p></div><NetworkView network={network} /></>}
        {active === 'history' && <><div className="page-intro"><div className="eyebrow">SAVED ANALYSES</div><p>Every submitted demo transaction is recorded in the local SQLite database.</p></div><div className="panel table-panel"><div className="panel-heading"><div><h3>All transactions</h3><p className="panel-subtitle">{transactions.length} recorded analysis results</p></div><button className="secondary-button" onClick={refreshData}><RefreshCw size={15} /> Refresh</button></div><HistoryTable items={transactions} /></div></>}
        {active === 'audit' && <><div className="page-intro"><div className="eyebrow">TRACEABILITY</div><p>Basic event records showing when a transaction analysis was run and its result.</p></div><div className="panel table-panel"><div className="panel-heading"><div><h3>Audit events</h3><p className="panel-subtitle">{logs.length} events recorded</p></div><button className="secondary-button" onClick={refreshData}><RefreshCw size={15} /> Refresh</button></div><AuditTable items={logs} /></div></>}
        <footer className="footer"><span>FINOMAL · AI-powered financial fraud intelligence & prevention</span><span>Hackathon prototype · Synthetic data only</span></footer>
      </div>
    </main>
  </div>
}
