import React from 'react'
import upload_area from '../assets/upload_area.png'
const ImageUploadBox = ({file,setFile,id,widthx,label}) => {
    const handleChange=(e)=>{
        const selected=e.target.files[0];
        if(selected) setFile(selected);
    };
  return (
    <div className='flex flex-col items-center'>
      <label htmlFor={id} className={`${widthx?"w-90":"w-40"} h-40 border-2 border-dashed rounded-lg flex items-center justify-center cursor-pointer bg-gray-50 hover:bg-gray-100`}>
        {file?(<img src={URL.createObjectURL(file)} alt='preview' className='w-full h-full object-cover rounded-lg'>
        </img>):(<img src={upload_area} alt='preview' className='w-full h-full object-cover rounded-lg'></img>)}
      </label>
      <input type="file" id={id} accept="image/*" className="hidden" onChange={handleChange} />
      {label && <p className="text-sm mt-2">{label}</p>}
    </div>
  )
}

export default ImageUploadBox;
