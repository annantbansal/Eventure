
import React, { useState } from "react";
import ImageViewer from "./ImageViewer";

const PostImagegrid = ({ images = [] }) => {
  const [viewerOpen, setViewerOpen] = useState(false);
  const [current, setCurrent] = useState(0);

  const open = (index) => {
    setCurrent(index);
    setViewerOpen(true);
  };

  const count = images.length;

  if (!count) return null;

  // Single image: preserve original proportions without cropping
  if (count === 1) {
    return (
      <>
        <div className="mt-3 sm:mt-4 w-full overflow-hidden rounded-xl bg-slate-50 flex justify-center">
          <img
            src={images[0].url}
            alt="Post image"
            loading="lazy"
            onClick={() => open(0)}
            className="w-full h-auto max-h-[520px] object-contain cursor-pointer"
          />
        </div>

        <ImageViewer
          open={viewerOpen}
          onClose={() => setViewerOpen(false)}
          images={images}
          current={current}
          setCurrent={setCurrent}
        />
      </>
    );
  }

  // Multiple images: consistent square grid
  return (
    <>
      <div className="mt-3 sm:mt-4 grid grid-cols-2 gap-1.5 sm:gap-2 overflow-hidden rounded-xl">
        {images.slice(0, 4).map((img, index) => {
          const last = index === 3 && count > 4;

          return (
            <div
              key={index}
              onClick={() => open(index)}
              className={`relative overflow-hidden cursor-pointer bg-slate-100 aspect-square
                ${count === 3 && index === 0 ? "col-span-2 aspect-[16/9]" : ""}
              `}
            >
              <img
                src={img.url}
                alt={`Post image ${index + 1}`}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 hover:scale-[1.03]"
              />

              {last && (
                <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                  <span className="text-white text-3xl sm:text-4xl font-semibold">
                    +{count - 4}
                  </span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <ImageViewer
        open={viewerOpen}
        onClose={() => setViewerOpen(false)}
        images={images}
        current={current}
        setCurrent={setCurrent}
      />
    </>
  );
};

export default PostImagegrid;
