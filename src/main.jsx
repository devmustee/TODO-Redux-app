import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { configureStore, createSlice } from '@reduxjs/toolkit'
import { Provider, useSelector, useDispatch } from 'react-redux'

// Redux slice
const todoSlice = createSlice({
  name: 'todo',
  initialState: {
    tasks: [],
    filter: 'all' // values: 'all', 'done', 'not'
  },
  reducers: {
    addTask: {
      reducer(state, action) {
        state.tasks.push(action.payload)
      },
      prepare(description) {
        const id = Date.now().toString() + Math.random().toString(36).slice(2)
        return { payload: { id, description, isDone: false } }
      }
    },
    toggleTask(state, action) {
      const id = action.payload
      const t = state.tasks.find(x => x.id === id)
      if (t) t.isDone = !t.isDone
    },
    editTask(state, action) {
      const { id, description } = action.payload
      const t = state.tasks.find(x => x.id === id)
      if (t) t.description = description
    },
    setFilter(state, action) {
      state.filter = action.payload
    }
  }
})

const { actions, reducer } = todoSlice
const store = configureStore({ reducer })

// AddTask component
function AddTask() {
  const [text, setText] = useState('')
  const dispatch = useDispatch()

  function onAdd(e) {
    e.preventDefault()
    const trimmed = text.trim()
    if (!trimmed) return
    dispatch(actions.addTask(trimmed))
    setText('')
  }

  return (
    <form onSubmit={onAdd} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder="New task description"
        style={{ flex: 1, padding: 8 }}
      />
      <button type="submit" style={{ padding: '8px 12px' }}>Add</button>
    </form>
  )
}

// Task component
function Task({ task }) {
  const dispatch = useDispatch()
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(task.description)

  function save() {
    const trimmed = draft.trim()
    if (!trimmed) return
    dispatch(actions.editTask({ id: task.id, description: trimmed }))
    setEditing(false)
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: 8, border: '1px solid #eee', borderRadius: 6, marginBottom: 8 }}>
      <input type="checkbox" checked={task.isDone} onChange={() => dispatch(actions.toggleTask(task.id))} />

      {editing ? (
        <>
          <input value={draft} onChange={e => setDraft(e.target.value)} style={{ flex: 1, padding: 6 }} />
          <button onClick={save} style={{ padding: '6px 10px' }}>Save</button>
          <button onClick={() => { setEditing(false); setDraft(task.description) }} style={{ padding: '6px 10px' }}>Cancel</button>
        </>
      ) : (
        <>
          <div style={{ flex: 1, textDecoration: task.isDone ? 'line-through' : 'none' }}>{task.description}</div>
          <button onClick={() => setEditing(true)} style={{ padding: '6px 10px' }}>Edit</button>
        </>
      )}
    </div>
  )
}

// ListTask component
function ListTask() {
  const tasks = useSelector(state => state.tasks)
  const filter = useSelector(state => state.filter)
  const dispatch = useDispatch()

  const visible = tasks.filter(t => {
    if (filter === 'all') return true
    if (filter === 'done') return t.isDone
    return !t.isDone
  })

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
        <button onClick={() => dispatch(actions.setFilter('all'))} style={{ padding: '6px 10px' }}>All</button>
        <button onClick={() => dispatch(actions.setFilter('done'))} style={{ padding: '6px 10px' }}>Done</button>
        <button onClick={() => dispatch(actions.setFilter('not'))} style={{ padding: '6px 10px' }}>Not done</button>
      </div>

      {visible.length === 0 ? (
        <div>No tasks</div>
      ) : (
        visible.map(t => <Task key={t.id} task={t} />)
      )}
    </div>
  )
}

// App component
function App() {
  return (
    <div style={{ maxWidth: 640, margin: '40px auto', padding: 24, fontFamily: 'system-ui, Arial, sans-serif' }}>
      <h1 style={{ marginBottom: 16 }}>ToDo app with Redux</h1>
      <AddTask />
      <ListTask />
    </div>
  )
}

// Render
const rootEl = document.getElementById('root')
if (rootEl) {
  createRoot(rootEl).render(
    <Provider store={store}>
      <App />
    </Provider>
  )
}

export default App
