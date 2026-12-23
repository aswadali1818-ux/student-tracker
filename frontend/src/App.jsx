import { useEffect, useState } from 'react'
import TaskForm from './TaskForm'
import TaskList from './TaskList'

const API = `${import.meta.env.VITE_API_URL}/api/tasks`

async function request(path = '', method = 'GET', body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body)
  })
  if (res.status === 204) return null
  const data = await res.json()
  if (!res.ok) throw new Error(data.message)
  return data
}

export default function App() {
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('All')
  const [editing, setEditing] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function load() {
    try {
      setTasks(await request())
      setError('')
    } catch (e) {
      setError(`Could not load tasks: ${e.message}`)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [])

  async function act(path, method, body) {
    try {
      await request(path, method, body)
      await load()
      return true
    } catch (e) {
      setError(e.message)
      return false
    }
  }

  async function save(data) {
    const ok = editing
      ? await act(`/${editing.id}`, 'PUT', data)
      : await act('', 'POST', data)
    if (ok) setEditing(null)
    return ok
  }

  const pending = tasks.filter(t => t.status === 'Pending').length
  const visible = tasks.filter(t => filter === 'All' || t.status === filter)

  return (
    <main>
      <h1>Student Task Tracker</h1>
      <p>Pending tasks: <b>{pending}</b></p>
      <TaskForm editing={editing} onSave={save} onCancel={() => setEditing(null)} />
      <label>Filter by status:{' '}
        <select value={filter} onChange={e => setFilter(e.target.value)}>
          <option>All</option><option>Pending</option><option>Done</option>
        </select>
      </label>
      {error && <p className="error">{error}</p>}
      {loading ? <p>Loading...</p> : (
        <TaskList
          tasks={visible}
          onEdit={setEditing}
          onDelete={t => window.confirm(`Delete "${t.title}"?`) && act(`/${t.id}`, 'DELETE')}
          onToggle={t => act(`/${t.id}`, 'PATCH', { status: t.status === 'Done' ? 'Pending' : 'Done' })}
        />
      )}
    </main>
  )
}