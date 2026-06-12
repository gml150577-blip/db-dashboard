import { useState } from 'react'
import './App.css'

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function App() {
  const [pingResult, setPingResult] = useState(null)
  const [pingLoading, setPingLoading] = useState(false)
  const [pingError, setPingError] = useState(null)

  const [tables, setTables] = useState(null)
  const [tablesLoading, setTablesLoading] = useState(false)
  const [tablesError, setTablesError] = useState(null)

  async function handlePing() {
    setPingLoading(true)
    setPingError(null)
    setPingResult(null)
    try {
      const res = await fetch(`${API_BASE}/db/ping`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Request failed')
      setPingResult(data)
    } catch (e) {
      setPingError(e.message)
    } finally {
      setPingLoading(false)
    }
  }

  async function handleTables() {
    setTablesLoading(true)
    setTablesError(null)
    setTables(null)
    try {
      const res = await fetch(`${API_BASE}/db/tables`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Request failed')
      setTables(data)
    } catch (e) {
      setTablesError(e.message)
    } finally {
      setTablesLoading(false)
    }
  }

  const grouped = tables?.tables.reduce((acc, row) => {
    acc[row.schema] = acc[row.schema] || []
    acc[row.schema].push(row.table)
    return acc
  }, {})

  const [imageKey, setImageKey] = useState('')
  const [imageUrl, setImageUrl] = useState(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [imageError, setImageError] = useState(null)

  async function handlePresign() {
    if (!imageKey.trim()) return
    setImageLoading(true)
    setImageError(null)
    setImageUrl(null)
    try {
      const res = await fetch(`${API_BASE}/storage/presign?key=${encodeURIComponent(imageKey)}`)
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || 'Request failed')
      setImageUrl(data.url)
    } catch (e) {
      setImageError(e.message)
    } finally {
      setImageLoading(false)
    }
  }

  return (
    <div className="app">
      <h1>DB Dashboard</h1>
      <p className="subtitle">API: <code>{API_BASE}</code></p>

      <div className="cards">
        <div className="card">
          <h2>🏓 Ping</h2>
          <p>Check if the database is reachable.</p>
          <button onClick={handlePing} disabled={pingLoading}>
            {pingLoading ? 'Pinging…' : 'Ping DB'}
          </button>
          {pingResult && (
            <div className="result ok">
              <span className="badge ok">✓ Connected</span>
              <p>{pingResult.postgres_version}</p>
            </div>
          )}
          {pingError && (
            <div className="result error">
              <span className="badge error">✗ Failed</span>
              <p>{pingError}</p>
            </div>
          )}
        </div>

        <div className="card">
          <h2>🗂 Tables</h2>
          <p>List all tables in the database.</p>
          <button onClick={handleTables} disabled={tablesLoading}>
            {tablesLoading ? 'Loading…' : 'Load Tables'}
          </button>
          {tables && (
            <div className="result ok">
              <span className="badge ok">{tables.count} tables found</span>
              {Object.entries(grouped).map(([schema, tbls]) => (
                <div key={schema} className="schema-group">
                  <h4>{schema}</h4>
                  <ul>
                    {tbls.map(t => <li key={t}>{t}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          )}
          {tablesError && (
            <div className="result error">
              <span className="badge error">✗ Failed</span>
              <p>{tablesError}</p>
            </div>
          )}
        </div>
      </div>

      {/* R2 Image Viewer */}
      <div className="card wide">
        <h2>🖼 R2 Image Viewer</h2>
        <p>Enter the file key (e.g. <code>photo.jpg</code>) to load it from Cloudflare R2.</p>
        <div className="input-row">
          <input
            type="text"
            placeholder="e.g. photo.jpg"
            value={imageKey}
            onChange={e => setImageKey(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handlePresign()}
          />
          <button onClick={handlePresign} disabled={imageLoading || !imageKey.trim()}>
            {imageLoading ? 'Loading…' : 'Load Image'}
          </button>
        </div>
        {imageUrl && (
          <div className="image-preview">
            <img src={imageUrl} alt={imageKey} />
          </div>
        )}
        {imageError && (
          <div className="result error">
            <span className="badge error">✗ Failed</span>
            <p>{imageError}</p>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
