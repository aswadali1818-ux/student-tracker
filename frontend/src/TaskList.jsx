export default function TaskList({ tasks, onEdit, onDelete, onToggle }) {
  if (!tasks.length) return <p>No tasks found.</p>

  return (
    <div>
      {tasks.map(t => (
        <article key={t.id}>
          <h3>{t.title}</h3>
          <p>{t.description}</p>
          <p>{t.priority} priority | Due {t.dueDate} | {t.status}</p>
          <button onClick={() => onToggle(t)}>
            {t.status === 'Done' ? 'Mark Pending' : 'Mark Done'}
          </button>
          <button onClick={() => onEdit(t)}>Edit</button>
          <button onClick={() => onDelete(t)}>Delete</button>
        </article>
      ))}
    </div>
  )
}