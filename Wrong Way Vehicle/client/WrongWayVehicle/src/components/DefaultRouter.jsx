import React from 'react'
import { Navigate, Outlet } from 'react-router-dom'

function DefaultRouter() {
    const auth=sessionStorage.getItem('token')
  return auth ? <Outlet/> : <Navigate to={'/'}/>
}

export default DefaultRouter