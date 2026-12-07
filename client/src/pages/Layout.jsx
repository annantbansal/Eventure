import {Menu, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import React, { useState } from 'react'
import { Outlet } from 'react-router-dom';
import { dummyUserData } from '../assets/assets';
import Loading from '../components/Loading';
import Chatbot from '../components/Chatbot';
const Layout = () => {
    const [sidebarOpen,setSidebarOpen]=useState(false);
    const user=dummyUserData;
  return user?(
    <div className='w-full h-screen overflow-hidden flex'>
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen}></Sidebar>
      <div className='flex-1 bg-slate-50 overflow-hidden'>
        <Outlet></Outlet>
      </div>
      <Chatbot />
      {
        sidebarOpen?
        <X className='absolute top-3 right-3 p-2 z-100 bg-white rounded-md shadow w-10 h-10 text-gray-600 sm:hidden' onClick={()=>setSidebarOpen(false)}></X>
        :<Menu className='absolute top-3 right-3 p-2 z-100 bg-white rounded-md shadow w-10 h-10 text-gray-600 sm:hidden' onClick={()=>setSidebarOpen(true)}></Menu>
      }
    </div>
  ):(
    <Loading></Loading>
  )
}

export default Layout;
