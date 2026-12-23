import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import { createClient } from '@supabase/supabase-js'

const app = express()
app.use(cors({ origin: process.env.FRONTEND_URL || '*' }))
app.use(express.json())

const db = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY)
const table = () => db.from('student_tasks')
const notFound = res => res.status(404).json({ message: 'Task not found' })

const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)) &&
  new Date(v).toISOString().startsWith(v)

const rules = {
  title: v => typeof v === 'string' && v.trim() !== '',
  description: v => typeof v === 'string',
  priority: v => ['Low', 'Medium', 'High'].includes(v),
  dueDate: isDate,
  status: v => ['Pending', 'Done'].includes(v)
}

function check(body = {}, isNew) {
  const data = {}
  for (const key in rules) {
    if (body[key] === undefined) {
      if (isNew && ['title', 'dueDate'].includes(key)) return { error: `${key} is required` }
      continue
    }
    if (!rules[key](body[key])) return { error: `Invalid ${key}` }
    data[key] = body[key]
  }
  if (!Object.keys(data).length) return { error: 'Nothing to update' }
  return { data }
}

const safe = fn => async (req, res) => {
  try {
    if (req.params.id && !/^\d+$/.test(req.params.id)) return notFound(res)
    await fn(req, res)
  } catch (e) {
    console.error(e)
    res.status(500).json({ message: 'Server error' })
  }
}

const run = async query => {
  const { data, error } = await query
  if (error) throw error
  return data
}

app.get('/api/tasks', safe(async (req, res) => {
  res.json(await run(table().select('*').order('id')))
}))

app.get('/api/tasks/:id', safe(async (req, res) => {
  const task = await run(table().select('*').eq('id', req.params.id).maybeSingle())
  task ? res.json(task) : notFound(res)
}))

app.post('/api/tasks', safe(async (req, res) => {
  const { data, error } = check(req.body, true)
  if (error) return res.status(400).json({ message: error })
  res.status(201).json(await run(table().insert(data).select().single()))
}))

const update = safe(async (req, res) => {
  const { data, error } = check(req.body)
  if (error) return res.status(400).json({ message: error })
  const task = await run(table().update(data).eq('id', req.params.id).select().maybeSingle())
  task ? res.json(task) : notFound(res)
})
app.put('/api/tasks/:id', update)
app.patch('/api/tasks/:id', update)

app.delete('/api/tasks/:id', safe(async (req, res) => {
  const task = await run(table().delete().eq('id', req.params.id).select().maybeSingle())
  task ? res.status(204).end() : notFound(res)
}))

app.use((err, req, res, next) => {
  res.status(err.status || 500).json({ message: err.status === 400 ? 'Invalid JSON' : 'Server error' })
})

app.listen(process.env.PORT || 5000, () => console.log('API running'))