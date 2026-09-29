import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Dashboard from './component/dashboard'
import Home from './component/home'
import LoginUser from './component/LoginUser'
import Usersignup from './component/userSignup'

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/login" element={<LoginUser />} />
                <Route path="/signup" element={<Usersignup />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    )
}

export default App