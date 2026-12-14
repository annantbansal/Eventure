import React, { useContext } from 'react'
import logo from '../assets/logo.png';
import { NavLink, useNavigate,Link} from 'react-router-dom';
import {CirclePlus, Home, LogOut, Search, UserIcon,LayoutDashboardIcon,CalendarCheck} from 'lucide-react';
import { dummyUserData } from '../assets/assets';
import { AuthContext } from '../context/AuthContext';
import { UserContext } from '../context/UserContext';
const Sidebar = ({sidebarOpen,setSidebarOpen}) => {
  const navigate=useNavigate();
  const {logoutuser,role}=useContext(AuthContext);
  const{name,profile}=useContext(UserContext);
  const user=dummyUserData;
  return (
    <div className={`w-60 xl:w-72 overflow-y-auto bg-white border-r border-gray-200 flex flex-col justify-between items-center max-sm:absolute top-0 bottom-0 z-40
    ${sidebarOpen?'translate-x-0':'max-sm:-translate-x-full'} transition-all duration-300 ease-in-out`}> 
      <div className='w-full'>
          <img src={logo} onClick={role=='club'?()=>navigate('/clubdashboard'):()=>navigate('/')} className='w-30 ml-6 my-3 cursor-pointer' />
          <hr className='border-gray-300 mb-8'/>
          <div className='px-3 md:px-6 text-gray-600 space-y-1 font-medium'>
            {role==='student'&&<NavLink key={'feed'} to={'/'} onClick={()=>setSidebarOpen(false)} className={({isActive})=>`px-3.5 py-1 md:py-2 flex items-center gap-3 rounded-xl ${isActive?'bg-indigo-50 text-indigo-700':'hover:bg-gray-50'}`}>
            <Home className='w-5 h-5'></Home>
            <p>Feed</p>
            </NavLink>}
            {role==='club'&&<NavLink key={'DashBoard'} to={'/clubdashboard'} onClick={()=>setSidebarOpen(false)} className={({isActive})=>`px-3.5 py-1 md:py-2 flex items-center gap-3 rounded-xl ${isActive?'bg-indigo-50 text-indigo-700':'hover:bg-gray-50'}`}>
            <LayoutDashboardIcon className='w-5 h-5'></LayoutDashboardIcon>
            <p>Dashboard</p>
            </NavLink>}
            <NavLink key={role=='club'?'/discover':'/searchclub'} to={role=='club'?'/discover':'/searchclub'} onClick={()=>setSidebarOpen(false)} className={({isActive})=>`px-3.5 py-1 md:py-2 flex items-center gap-3 rounded-xl ${isActive?'bg-indigo-50 text-indigo-700':'hover:bg-gray-50'}`}>
            <Search className='w-5 h-5'></Search>
            <p>Discover</p>
            </NavLink>
            {role==='student'&&<NavLink key={'/profile'} to={'/studentprofile'} onClick={()=>setSidebarOpen(false)} className={({isActive})=>`px-3.5 py-1 md:py-2 flex items-center gap-3 rounded-xl ${isActive?'bg-indigo-50 text-indigo-700':'hover:bg-gray-50'}`}>
            <UserIcon className='w-5 h-5'></UserIcon>
            <p>Profile</p>
            </NavLink>}
            {role==='club'&&<NavLink key={'/profile'} to={'/profile'} onClick={()=>setSidebarOpen(false)} className={({isActive})=>`px-3.5 py-1 md:py-2 flex items-center gap-3 rounded-xl ${isActive?'bg-indigo-50 text-indigo-700':'hover:bg-gray-50'}`}>
            <UserIcon className='w-5 h-5'></UserIcon>
            <p>Profile</p>
            </NavLink>}
            {role === 'student' && (
            <NavLink to="/my-events"
            onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
            `px-3.5 py-1 md:py-2 flex items-center gap-3 rounded-xl ${
            isActive
            ? 'bg-indigo-50 text-indigo-700'
            : 'hover:bg-gray-50'
           }`
          }
          >
            <CalendarCheck className="w-5 h-5" />
            <p>My Bookings</p>
          </NavLink>
          )}
          </div>
          {role=='club'&&<Link to='/createevent' className='flex items-center justify-center gap-2 py-1.5 md:py-2.5 mt-6 mx-6 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white cursor-pointer'>
              <CirclePlus className='w-5 h-5'></CirclePlus>
              Create Event
          </Link>}
      </div>

      <div className='w-full border-t border-gray-200 p-2 md:p-4 px-7 flex items-center justify-between'>
        <div className='flex gap-2 items-center cursor-pointer'>
            {profile.profilePic||profile.logo?<img src={profile.profilePic||profile.logo} className='w-8 h-8 rounded-full'></img>:<div className='w-8 h-8 rounded-full bg-gray-400'></div>}
            <div>
              <h1 className='text-sm font-medium '>{name}</h1>
                {profile.rollno&&<p className='text-xs text-gray-500 '>@{profile.rollno}</p>}
            </div>
        </div>
        <LogOut onClick={logoutuser} className='w-4.5 text-gray-400 hover:text-gray-700 transition cursor-pointer'></LogOut>
      </div>
    </div>
  )
}

export default Sidebar;
