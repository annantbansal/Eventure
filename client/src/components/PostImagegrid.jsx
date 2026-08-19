import React from 'react'
import { useState } from 'react';
import ImageViewer from './ImageViewer';

const PostImagegrid = ({images}) => {
    const [viewerOpen,setViewerOpen]=useState(false);
    const [current,setCurrent]=useState(0);
    const open=(index)=>{
        setCurrent(index);
        setViewerOpen(true);
    }
    const count=images.length;
    
  return (
    <>
      <div className={`mt-4 grid gap-2 ${count==1?"grid-cols-1":count==2?"grid-cols-2":"grid-cols-2"}`}>
        {images.slice(0,4).map((img,index)=>{
            const last=index===3&&count>4;
            return(
                <div key={index}  className={`relative overflow-hidden rounded-xl cursor-pointer
                    ${
                        count===3&&index===0
                        ?"col-span-2"
                        :""
                    }`} onClick={()=>open(index)}>
                        <img src={img.url} className='w-full h-54 object-cover hover:scale-105 transition' />
                         {last&&(
                            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">

                                <span className="text-white text-4xl font-bold">
                                    +{count-4}
                                </span>

                            </div>
                        )}
                </div>
            )
        })}
      </div>
      <ImageViewer
                open={viewerOpen}
                onClose={()=>setViewerOpen(false)}
                images={images}
                current={current}
                setCurrent={setCurrent}
            />
    </>
  )
}

export default PostImagegrid;
