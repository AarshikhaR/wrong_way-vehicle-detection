import React from 'react'
import {BrowserRouter as Router, Routes,Route} from 'react-router-dom'
import Admin from './components/Admin'
import Login from './components/Login'
import ForgotPassword from './components/ForgotPassword'
import AuthorityDashboard from './components/AuthorityDashboard'
import DefaultRouter from './components/DefaultRouter'

function App() {
  return (
    <Router>
      <Routes>
        <Route path='/' element={<Login/>}/>
        <Route path='/forgotpassword' element={<ForgotPassword/>}/>
       <Route element={<DefaultRouter/>}>
          <Route path='admin' element={<Admin/>} />
          <Route path='/authority' element={<AuthorityDashboard/>}/>
          <Route path="/videos/:videoId" element={<AuthorityDashboard />} />
       </Route>

      </Routes>
    </Router>
  )
}

export default App