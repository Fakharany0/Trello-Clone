import { Navigate, Route, Routes } from 'react-router'
import RegisterPage from './pages/RegisterPage'

function App() {
  return (
    <Routes>
      <Route path="/signup" element={<RegisterPage />} />
      
      {/* Catch all undefined routes and redirect them to /signup */}
      <Route path="*" element={<Navigate to="/signup" replace />} />
    </Routes>
  )
}

export default App
