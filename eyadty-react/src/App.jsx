import AppRouter from './routes/AppRouter'
import SessionLifecycle from './components/auth/SessionLifecycle'

function App() {
  return <><SessionLifecycle /><AppRouter /></>
}

export default App
