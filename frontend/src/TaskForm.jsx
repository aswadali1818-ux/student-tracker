import { useEffect, useState } from 'react'

const empty = { title: '', description: '', priority: 'Medium', dueDate: '', status: 'Pending' }

export default function TaskForm({ editing, onSave, onCancel }) {
  const [form, setForm] = useState(empty)
  const [message, setMessage] = useState('')

  useEffect(() => {
    setForm(editing || empty)
    setMessage('')
  }, [editing])

  const change = e => setForm({ ...form, [e.target.name]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    if (!form.title.trim()) return setMessage('Title is required')
    if (!form.dueDate) return setMessage('Due date is required')
    setMessage('')
    const { title, description, priority, dueDate, status } = form
    if (await onSave({ title, description, priority, dueDate, status })) setForm(empty)
  }

  return (
    <form onSubmit={submit}>
      <input name="title" placeholder="Title" value={form.title} onChange={change} />
      <input name="description" placeholder="Description" value={form.description} onChange={change} />
      <select name="priority" value={form.priority} onChange={change}>
        <option>Low</option><option>Medium</option><option>High</option>
      </select>
      <input type="date" name="dueDate" value={form.dueDate} onChange={change} />
      <select name="status" value={form.status} onChange={change}>
        <option>Pending</option><option>Done</option>
      </select>
      <button>{editing ? 'Update' : 'Add'}</button>
      {editing && <button type="button" onClick={onCancel}>Cancel</button>}
      {message && <p className="error">{message}</p>}
    </form>
  )
}