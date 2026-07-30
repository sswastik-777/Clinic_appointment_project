import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'
import Login from './pages/Login'

function App() {
  const [count, setCount] = useState(0)

  return (
    <>
      <h1>Clinic Appointment App</h1>
      <p>Welcome to the Clinic Appointment App!</p>
      <Login />
    </>
  )
}

export default App
