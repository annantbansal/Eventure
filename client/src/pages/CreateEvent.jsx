import React from 'react'
import { useState } from 'react';
import ImageUploadBox from '../components/ImageUploadBox';
import {toast} from 'react-toastify'
import axios from 'axios'
const CreateEvent = () => {
  const [formData,setFormData]=useState({
    title:"",
    date:"",
    duration:"",
    location:"",
    mode:"online",
    about:"",
    benefits:[],
    seats:"",
    eligibility:["all"],
    speakers:[],
    partners:[],
    timings:""
  });
  const [heroImage,setHeroImage]=useState(null);
  const [speakersCount,setSpeakersCount]=useState(0);
  const YEARS = ["all", "1st", "2nd", "3rd", "4th"];
  const [partnersCount,setPartnersCount]=useState(0);
  const handleSpeakersChange=(i,field,value)=>{
    const updated=[...formData.speakers];
    updated[i]={...updated[i],[field]:value};
    setFormData((prev)=>({...prev,speakers:updated}));
  }
  const handlePartnersChange=(i,field,value)=>{
    const updated=[...formData.partners];
    updated[i]={...updated[i],[field]:value};
    setFormData((prev)=>({...prev,partners:updated}));
  }
  const addTag=(i,tag)=>{
    if(!tag) return;
    const updated=[...formData.speakers];
    updated[i].tags=[...(updated[i].tags||[]),tag];
    setFormData((prev)=>({...prev,speakers:updated}));
  }
  const removeTag=(speakerIndex,tagIndex)=>{
    const updated=[...formData.speakers];
    updated[speakerIndex].tags=updated[speakerIndex].tags.filter((_,i)=>i!==tagIndex);
    setFormData((prev)=>({...prev,speakers:updated}));
  }
  const handleChange=(e)=>{
    const {name,value}=e.target;
    setFormData((prev)=>({...prev,[name]:value}));
  }
  const handleSubmit=async(e)=>{
    e.preventDefault();
    const data=new FormData();
    data.append('title',formData.title);
    data.append('date',formData.date);
    data.append('duration',Number(formData.duration));
    data.append('location',formData.location);
    data.append('mode',formData.mode);
    data.append('about',formData.about);
    data.append('timings',formData.timings);
    data.append('seats',formData.seats);
    data.append('benefits',JSON.stringify(formData.benefits));
    data.append('eligibility',JSON.stringify(formData.eligibility));
    if(heroImage){
      data.append('heroimage',heroImage);
    }
    if(formData.speakers.length>0){
      data.append('speakers',JSON.stringify(formData.speakers.map(({name,linkedin,tags})=>({name,linkedin,tags}))));
      formData.speakers.forEach((s,i)=>{if(s.profilepic) data.append('speakers',s.profilepic)})
    }
    if(formData.partners.length>0){
      data.append('partners',JSON.stringify(formData.partners.map(({name})=>({name}))));
      formData.partners.forEach((p,i)=>{
        if(p.logo) data.append('partners',p.logo);
      })
    }
    try {
      const token=localStorage.getItem('token');
      const result=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/event/create-event`,data,{headers:{"Content-Type":"multipart/form-data",Authorization:`Bearer ${token}`}})
      if(result.data.success){
        toast.success("Event Created Successfully");
        setFormData({
          title:"",
    date:"",
    duration:"",
    location:"",
    mode:"online",
    about:"",
    benefits:[],
    seats:"",
    eligibility:["all"],
    speakers:[],
    partners:[],
    timings:"",
        });
        setHeroImage(null);
        setSpeakersCount(0);
        setPartnersCount(0);

      }else{
        toast.error("Something Went Wrong");
      }
    } catch (error) {
      console.log(error);
      toast.error(error.message);
    }
  }
  return (
    <div className='min-h-screen max-h-screen lg:flex overflow-hidden lg:flex-row'>
      <div className='flex-1 h-screen p-6 flex flex-col overflow-y-auto scrollbar-hide bg-slate-50'>
        <h2 className='text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-indigo-500 via-purple-400 to-purple-600 bg-clip-text text-transparent'>Create Event</h2>
        <form className='space-y-4' onSubmit={handleSubmit}>
          <input
            type="text"
            name="title"
            placeholder="Event Title"
            value={formData.title}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <input
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <p className='font-semibold'>Upload Hero Image</p>
          <ImageUploadBox id={`heroimage`} widthx={'full'} label='Upload Hero Image' file={heroImage} setFile={setHeroImage}></ImageUploadBox>
          <div>
            <label className='block font-semibold'>Number of Speakers/Judges</label>
            <input type="number" min={0} max={4} value={speakersCount} placeholder='Number of Judges' onChange={(e)=>{
              const count=parseInt(e.target.value)||0;
              setSpeakersCount(count);
              setFormData((prev) => ({...prev,speakers: Array(count).fill(null).map(() => ({name: "",linkedin: "",tags: [],profilepic: null})),}));
            }} className='p-3 w-full border rounded'/>
          </div>
          {Array.from({ length: speakersCount }).map((_, i) => (
            <div key={i} className="p-3 border rounded bg-white">
              <h3 className="font-bold">Speaker {i + 1}</h3>
              <input placeholder="Name"
                className="w-full p-2 border rounded mt-2"
                onChange={(e) => handleSpeakersChange(i, "name", e.target.value)}
              />
              <input placeholder="LinkedIn"
                className="w-full p-2 border rounded mt-2 mb-2"
                onChange={(e) => handleSpeakersChange(i, "linkedin", e.target.value)}
              />
              <ImageUploadBox
                file={formData.speakers[i]?.profilepic}
                setFile={(file) => handleSpeakersChange(i, "profilepic", file)}
                label="Upload Profile Pic"
                id={`speaker-${i}`}
              />
              <div className="mt-2">
                <input type="text" placeholder="Add Tag"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTag(i, e.target.value);
                      e.target.value = "";
                    }
                  }}
                  className="p-2 border rounded w-full"
                />
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.speakers[i]?.tags?.map((t, idx) => (
                    <span key={idx} className="px-2 py-1 bg-indigo-100 text-sm rounded">{t}  <button type='button' className='text-purple-700 hover:text-red-700' onClick={()=>removeTag(i,idx)}>X</button></span>
                  ))}
                </div>
              </div>
            </div>
          ))}


            <div>
            <label className="block font-semibold">Number of Partners</label>
            <input type="number" min={0} max={10}
              value={partnersCount}
              onChange={(e) => {
                const count = parseInt(e.target.value) || 0;
                setPartnersCount(count);
                setFormData((prev) => ({
                  ...prev,
                  partners: Array(count).fill(null).map(()=>({ name: "", logo: null })),
                }));
              }}
              className="p-3 border rounded w-full"
            />
          </div>

           {Array.from({ length: partnersCount }).map((_, i) => (
            <div key={i} className="p-3 border rounded bg-white">
              <h3 className="font-bold">Partner {i + 1}</h3>
              <input placeholder="Name"
                className="w-full p-3 border rounded mt-2 mb-2"
                onChange={(e) => handlePartnersChange(i, "name", e.target.value)}
              />
              <ImageUploadBox
                file={formData.partners[i]?.logo}
                setFile={(file) => handlePartnersChange(i, "logo", file)}
                label="Upload Logo"
                id={`partner-${i}`}
              />
            </div>
          ))}
          <div>
            <label className='block font-semibold'>Benefits</label>
            <input type="text" placeholder='Add Benefit' onKeyDown={(e)=>{
              if(e.key==='Enter'){
                e.preventDefault();
                const val=e.target.value;
                setFormData((prev)=>({...prev,benefits:[...prev.benefits,val]}));
                e.target.value="";
              }
            }} 
            className='p-3 border rounded w-full'/>
            <div className='flex flex-wrap gap-2 mt-2'>
              {formData.benefits.map((b,i)=>(
                <span key={i} className='px-2 py-1 bg-purple-100 text-sm rounded'>{b}<button type='button' className='ml-1 text-red-500' onClick={()=>(setFormData((prev)=>({...prev,benefits:prev.benefits.filter((_,idx)=>idx!==i)})))}>X</button></span>
              ))}
            </div>
          </div>

          <input
            type="number"
            name="duration"
            placeholder="Duration(Hours in multiples of 24 eg: 2-days as 48)"
            value={formData.duration}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <input
            type="text"
            name="location"
            placeholder="Location"
            value={formData.location}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <select
            name="mode"
            value={formData.mode}
            onChange={handleChange}
            className="w-full p-3 border rounded"
          >
            <option value="online">Online</option>
            <option value="offline">Offline</option>
            <option value="hybrid">Hybrid</option>
          </select>
          <textarea
            name="about"
            placeholder="About Event"
            value={formData.about}
            onChange={handleChange}
            rows={5}
            className="w-full p-3 border rounded"
          ></textarea>
          <input
            type="text"
            name="timings"
            placeholder="Timings(9:00AM to 9:00PM)"
            value={formData.timings}
            onChange={handleChange}
            className="w-full p-3 border rounded"
            required
          />
          <input
            type="number"
            name="seats"
            placeholder="Seats (optional)"
            value={formData.seats}
            onChange={handleChange}
            className="w-full p-3 border rounded"
          />
          <label className="block font-semibold">Eligibility</label>
          <div className="space-y-2 border border-gray-300 rounded-lg p-3 bg-white">
            <div className="flex justify-end gap-2 mb-2">
              <button
                type="button"
                className="text-sm px-2 py-1 rounded bg-gray-100"
                onClick={() => setFormData((prev) => ({ ...prev, eligibility: ["all"] }))}
              >
                All
              </button>
              <button
                type="button"
                className="text-sm px-2 py-1 rounded bg-gray-100"
                onClick={() => setFormData((prev) => ({ ...prev, eligibility: [] }))}
              >
                Clear
              </button>
            </div>

            {YEARS.map((y) => (
              <label key={y} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={formData.eligibility.includes(y)}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setFormData((prev) => {
                      if (y === "all") {
                        return { ...prev, eligibility: checked ? ["all"] : [] };
                      } else {
                        let next = checked
                          ? [...prev.eligibility.filter((v) => v !== "all"), y]
                          : prev.eligibility.filter((v) => v !== y);
                        return { ...prev, eligibility: next };
                      }
                    });
                  }}
                  className="h-4 w-4 rounded text-purple-600 focus:ring-purple-500"
                />
                <span className="capitalize">
                  {y === "all" ? "All Years" : `${y} Year`}
                </span>
              </label>
            ))}
          </div>
          <div className='flex justify-center'>
          <button className="py-2.5 px-4 mt-6 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white cursor-pointer">
            Create Event
          </button>
          </div>
        </form>
      </div>
      <div className='hidden lg:block overflow-y-auto w-70 p-4 bg-white border-l border-gray-200'>
            <h3 className='font-bold text-2xl mb-3 bg-gradient-to-r from-indigo-700 via-purple-600 to-purple-800 bg-clip-text text-transparent'>Guidelines</h3>
            <ul className='text-md list-disc pl-4 font-semibold text-gray-600 space-y-2'>
                <li>Choose a clear event title</li>
                <li>Upload high-quality hero image</li>
                <li>Add speakers with images</li>
                <li>Specify limited seats if any</li>
                <li>Set eligibility correctly</li>
            </ul>
      </div>
    </div>
  )
}

export default CreateEvent;
