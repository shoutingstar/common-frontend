import './cmn/styles/app.css'
import HealthCard from './cmn/components/HealthCard'

function App() {
  return (
    <main className="app">
      <h1>ldhProject</h1>
      <p className="subtitle">전자정부 표준프레임워크 5.0.0 + React + PostgreSQL</p>

      <HealthCard />
    </main>
  )
}

export default App
