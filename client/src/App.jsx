import React, { useContext, useState } from 'react'
import { Route, Routes } from 'react-router-dom';
import Login from './pages/Login';
import Layout from './pages/Layout';
import Discover from './pages/Discover';
import Profile from './pages/Profile';
import Feed from './pages/Feed';
import CreateEvent from './pages/CreateEvent';
import { AuthContext } from './context/AuthContext';
import EventDetails from './pages/EventDetails';
import EventsByClub from './pages/EventsByClub';
import ClubDashboard from './pages/ClubDashboard';
import EventAnalytics from './pages/EventAnalytics';
import StudentProfile from './pages/StudentProfile';
import StudentProfileRead from './pages/StudentProfileRead';
import StudentDashboard from './pages/StudentDashboard';
import ClubProfileStudent from './pages/ClubProfileStudent';
import ScanPage from './pages/ScanPage';
import DiscoverClubs from './pages/DiscoverClubs';


const App = () => {
  const {user}=useContext(AuthContext);
  return (
    <>
     <Routes>
      <Route path='/' element={!user?<Login></Login>:<Layout></Layout>}>
      <Route index element={<Feed></Feed>}/>
      <Route path='discover' element={<Discover></Discover>}/>
      <Route path='searchclub' element={<DiscoverClubs></DiscoverClubs>}/>
      <Route path="/student/clubs/:id" element={<ClubProfileStudent />}/>
      <Route path='profile' element={<Profile></Profile>}/>
      <Route path='my-events' element={<StudentDashboard />} />
      <Route path='profile/:profileId' element={<Profile></Profile>}/>
      <Route path='createevent' element={<CreateEvent></CreateEvent>}/>
      <Route path='clubevents' element={<EventsByClub></EventsByClub>}/>
      <Route path='/clubdashboard' element={<ClubDashboard></ClubDashboard>}/>
      <Route path='/events/:id/analytics' element={<EventAnalytics></EventAnalytics>}/>
      <Route path='/studentprofile' element={<StudentProfile></StudentProfile>}/>
      <Route path='/student/profile/:id' element={<StudentProfileRead></StudentProfileRead>}/>
      </Route>
      <Route path='events/:id' element={<EventDetails></EventDetails>}/>
      <Route path="/scan" element={<ScanPage />} />
      </Routes> 
    </>
  )
}

export default App;
