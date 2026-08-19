import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const EventsByClub = () => {
    const[events,setEvents]=useState([]);
    const [eventCount,setEventCount]=useState(0);
    useEffect(()=>{
        const fetchEvents=async()=>{
        try {
            const token=localStorage.getItem('token')
            const result=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/event/clubevents`,{headers:{Authorization:`Bearer ${token}`,},});
            if(result.data.success){
                setEvents(result.data.events);
                setEventCount(result.data.events.length);
            }else{
                toast.error("Events cannot be fetched at the moment");
            }
        } catch (error) {
            console.log(error);
            toast.error('something went wrong while fetching events');
        }
    }
    fetchEvents();
    },[]);
  return (
    <div className='p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'>
      {eventCount===0?(
        <p className='text-gray-500 text-2xl'>No Events By Club</p>
      ):(
        events.map((event,index)=>(
          <Link key={index} to={`/events/${event._id}`} className='bg-white rounded-2xl shadow hover:shadow-lg transition overflow-hidden'>
            <div className='h-40'>
              <img src={event.heroimage} alt={event.title} className='w-full h-full object-cover'/>
            </div>
            <div className='p-4'>
              <h3 className='text-xl font-semibold mb-1'>{event.title}</h3>
              <p className='text-gray-600 uppercase text-sm'>{event.location}</p>
              <p className='text-gray-500 text-sm'>{new Date(event.date).toLocaleDateString()}  •  {event.duration}</p>
            </div>
          </Link>
        ))
      )}
    </div>
  )
}

export default EventsByClub;
