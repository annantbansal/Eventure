import React from 'react'
import { ChevronLeft,ChevronRight,X } from 'lucide-react';
const ImageViewer = ({open,onClose,images,current,setCurrent}) => {
    if(!open)return null;
  return (
    <div className="fixed inset-0 bg-black/90 z-[9999] flex items-center justify-center">

<button
onClick={onClose}
className="absolute top-5 right-5 text-white"
>
<X size={35}/>
</button>

<button
onClick={()=>setCurrent(current===0?images.length-1:current-1)}
className="absolute left-5 text-white"
>
<ChevronLeft size={40}/>
</button>

<img
src={images[current].url}
className="max-w-[90vw] max-h-[90vh] rounded-lg"
/>

<button
onClick={()=>setCurrent((current+1)%images.length)}
className="absolute right-5 text-white"
>
<ChevronRight size={40}/>
</button>

<div className="absolute bottom-6 flex gap-2 overflow-auto">

{images.map((img,index)=>(

<img
key={index}
src={img.url}
onClick={()=>setCurrent(index)}
className={`w-16 h-16 rounded object-cover cursor-pointer border-2
${current===index
?"border-white"
:"border-transparent"
}`}
/>

))}

</div>

</div>
  )
}

export default ImageViewer;
