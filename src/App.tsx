import { useEffect, useState } from 'react'
import './App.css'
import {
  createTodo,
  deleteTodo,
  fetchHealth,
  fetchTodos,
  updateTodo,
  type Health,
  type Todo,
} from './api/todos'

function App() {
  const [health, setHealth] = useState<Health | null>(null)
  const [todos, setTodos] = useState<Todo[]>([])
  const [title, setTitle] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  const load = async () => {
    setLoading(true)
    setError(null)
    try {
      const [healthResult, todoResult] = await Promise.all([fetchHealth(), fetchTodos()])
      setHealth(healthResult)
      setTodos(todoResult)
    } catch (e) {
      setError(e instanceof Error ? e.message : '알 수 없는 오류')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void load()
  }, [])

  const handleAdd = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!title.trim()) return
    try {
      const created = await createTodo({ title: title.trim() })
      setTodos((prev) => [created, ...prev])
      setTitle('')
    } catch (e) {
      setError(e instanceof Error ? e.message : '추가 실패')
    }
  }

  const handleToggle = async (todo: Todo) => {
    try {
      const updated = await updateTodo(todo.id, { title: todo.title, done: !todo.done })
      setTodos((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    } catch (e) {
      setError(e instanceof Error ? e.message : '수정 실패')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      await deleteTodo(id)
      setTodos((prev) => prev.filter((item) => item.id !== id))
    } catch (e) {
      setError(e instanceof Error ? e.message : '삭제 실패')
    }
  }

  return (
    <main className="app">
      <h1>ldhProject</h1>
      <p className="subtitle">전자정부 표준프레임워크 5.0.0 + React + PostgreSQL</p>

      <section className="card">
        <h2>백엔드 연결 상태</h2>
        {loading && <p>확인 중…</p>}
        {!loading && health && (
          <p className="ok">
            {health.status} · {health.app} · {new Date(health.time).toLocaleString()}
          </p>
        )}
        {!loading && !health && <p className="fail">백엔드에 연결하지 못했습니다.</p>}
        {error && <p className="fail">{error}</p>}
        <button type="button" onClick={() => void load()}>
          다시 확인
        </button>
      </section>

      <section className="card">
        <h2>Todo 샘플 (MyBatis ↔ PostgreSQL 확인용)</h2>
        <form onSubmit={handleAdd} className="todo-form">
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="할 일을 입력하세요"
            maxLength={200}
          />
          <button type="submit">추가</button>
        </form>

        {todos.length === 0 ? (
          <p className="empty">아직 등록된 항목이 없습니다.</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={todo.done}
                    onChange={() => void handleToggle(todo)}
                  />
                  <span className={todo.done ? 'done' : ''}>{todo.title}</span>
                </label>
                <button type="button" onClick={() => void handleDelete(todo.id)}>
                  삭제
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  )
}

export default App
