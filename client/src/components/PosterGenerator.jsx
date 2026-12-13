
import React, { useRef, useState ,useEffect} from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { toJpeg } from "html-to-image";

const PosterGenerator = ({ eventDetails ,clubProfile}) => {
  const posterRef = useRef(null);

  const [design, setDesign] = useState(null);
  const [theme, setTheme] = useState("");
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [speakerPreviews, setSpeakerPreviews] = useState([]);
  const [partnerPreviews, setPartnerPreviews] = useState([]);

  const API = import.meta.env.VITE_BACKEND_URL;
  
useEffect(() => {
  let cancelled = false;

  const createPreview = async (file) => {
    if (!file) return null;

    // Existing hosted image URL
    if (typeof file === "string") {
      return {
        src: file,
        isRemote: /^https?:\/\//i.test(file)
      };
    }

    // Convert newly selected File/Blob into a permanent data URL
    if (file instanceof Blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
          resolve({
            src: reader.result,
            isRemote: false
          });
        };

        reader.onerror = () => reject(reader.error);

        reader.readAsDataURL(file);
      });
    }

    return null;
  };

  const preparePreviews = async () => {
    try {
      const speakers = await Promise.all(
        (eventDetails.speakers || []).map(async (speaker) => ({
          ...speaker,
          preview: await createPreview(speaker.profilepic)
        }))
      );

      const partners = await Promise.all(
        (eventDetails.partners || []).map(async (partner) => ({
          ...partner,
          preview: await createPreview(partner.logo)
        }))
      );

      if (!cancelled) {
        setSpeakerPreviews(speakers);
        setPartnerPreviews(partners);
      }
    } catch (error) {
      console.error("Poster image preview error:", error);
    }
  };

  preparePreviews();

  return () => {
    cancelled = true;
  };
}, [eventDetails.speakers, eventDetails.partners]);


  const generateDesign = async () => {
    if (
      !eventDetails.title?.trim() ||
      !eventDetails.date ||
      !eventDetails.location?.trim() ||
      !eventDetails.about?.trim()
    ) {
      toast.error(
        "Please fill in event title, date, location and description first."
      );
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await axios.post(
        `${API}/api/dashboard/generate-design`,
        {
          ...eventDetails,
          theme: theme.trim()
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setDesign(response.data.design);
        toast.success("Poster design generated successfully!");
      } else {
        toast.error("Unable to generate poster design.");
      }
    } catch (error) {
      console.error("Poster generation error:", error);
      toast.error(
        error.response?.data?.message ||
        "AI poster generation failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

 
const downloadPoster = async () => {
  if (!posterRef.current || !design) return;

  try {
    setDownloading(true);

    // Wait for fonts
    await document.fonts.ready;

    // Wait for every poster image to load and decode
    const images = Array.from(
      posterRef.current.querySelectorAll("img")
    );

    await Promise.all(
      images.map(async (img) => {
        if (!img.complete) {
          await new Promise((resolve, reject) => {
            img.addEventListener("load", resolve, { once: true });
            img.addEventListener(
              "error",
              () => reject(new Error(`Image failed to load: ${img.alt}`)),
              { once: true }
            );
          });
        }

        if (img.naturalWidth === 0) {
          throw new Error(`Image unavailable: ${img.alt}`);
        }

        if (img.decode) {
          await img.decode();
        }
      })
    );

    const dataUrl = await toJpeg(posterRef.current, {
      cacheBust: false,
      pixelRatio: 2,
      quality: 0.95,
      backgroundColor: design.backgroundColor
    });

    const link = document.createElement("a");

    const filename = (eventDetails.title || "Event")
      .replace(/[^a-z0-9]/gi, "_");

    link.download = `${filename}_Eventure_Poster.jpg`;
    link.href = dataUrl;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success("Poster downloaded successfully!");
  } catch (error) {
    console.error("Poster download error:", error);

    toast.error(
      "Unable to download poster. Please check whether all poster images are loading."
    );
  } finally {
    setDownloading(false);
  }
};

const posterAbout = eventDetails.about
  ? eventDetails.about.length > 180
    ? eventDetails.about.slice(0, 177).trimEnd() + "..."
    : eventDetails.about
  : "";

  if (!design) {
    return (
      <div className="mt-8 rounded-2xl border border-purple-200 bg-gradient-to-br from-indigo-50 to-purple-50 p-5">
        <div className="flex items-center gap-3 mb-3">
          <div className="bg-purple-600 text-white p-3 rounded-xl">
            ✨
          </div>

          <div>
            <h3 className="text-xl font-bold text-purple-900">
              AI Poster Studio
            </h3>
            <p className="text-sm text-gray-600">
              Create a professional event poster using AI.
            </p>
          </div>
        </div>

        <label className="block text-sm font-semibold mb-2">
          Preferred Poster Theme (Optional)
        </label>

        <input
          value={theme}
          onChange={(e) => setTheme(e.target.value)}
          placeholder="e.g. Futuristic, Minimal, Cyberpunk, Corporate..."
          className="w-full p-3 rounded-lg border border-purple-200 outline-none focus:ring-2 focus:ring-purple-400"
        />

        <button
          type="button"
          onClick={generateDesign}
          disabled={loading}
          className="w-full mt-4 py-3 rounded-lg text-white font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60"
        >
          {loading
            ? "✨ Designing your poster..."
            : "✨ Generate AI Poster"}
        </button>

        <p className="text-xs text-gray-500 mt-3 text-center">
          Powered by Gemini AI + Eventure Poster Composer
        </p>
      </div>
    );
  }

  const layout = design.layout || "centered";

  const formattedDate = eventDetails.date
    ? new Date(`${eventDetails.date}T00:00:00`).toLocaleDateString(
        "en-IN",
        {
          day: "numeric",
          month: "long",
          year: "numeric"
        }
      )
    : "";

  const details = [
    { label: "DATE", value: formattedDate },
    { label: "VENUE", value: eventDetails.location },
    { label: "MODE", value: eventDetails.mode?.toUpperCase() }
  ].filter(item => item.value);

  return (
    <div className="mt-8 rounded-2xl border border-purple-200 bg-white p-5 shadow-sm">

      <div className="flex flex-wrap justify-between items-center gap-3 mb-5">
        <div>
          <h3 className="text-xl font-bold text-purple-900">
            ✨ Your AI Poster
          </h3>

          <p className="text-sm text-gray-500">
            {design.themeName}
          </p>
        </div>

        <button
          type="button"
          onClick={generateDesign}
          disabled={loading}
          className="px-4 py-2 rounded-lg border border-purple-300 text-purple-700 hover:bg-purple-50 disabled:opacity-50"
        >
          {loading ? "Generating..." : "↻ Regenerate"}
        </button>
      </div>

      <div className="flex justify-center overflow-hidden bg-slate-100 rounded-xl p-3">

        <div
          ref={posterRef}
          className="relative overflow-hidden flex flex-col justify-between shrink-0"
          style={{
            width: "540px",
            height: "675px",
            padding: "48px",
            color: design.textColor,
            backgroundColor: design.backgroundColor,
            backgroundImage: `
              radial-gradient(
                circle at 10% 10%,
                ${design.primaryColor}44,
                transparent 40%
              ),
              radial-gradient(
                circle at 90% 85%,
                ${design.secondaryColor}55,
                transparent 45%
              )
            `,
            fontFamily: "Arial, sans-serif",
            boxSizing: "border-box"
          }}
        >

          {/* Decorative elements */}

          <div
            className="absolute -top-20 -right-20 rounded-full opacity-30"
            style={{
              width: "300px",
              height: "300px",
              border: `3px solid ${design.primaryColor}`
            }}
          />

          <div
            className="absolute -bottom-28 -left-24 rounded-full opacity-20"
            style={{
              width: "330px",
              height: "330px",
              border: `2px solid ${design.accentColor}`
            }}
          />

          <div
            className="absolute top-0 left-0 w-full h-2"
            style={{
              background: `linear-gradient(90deg,
                ${design.primaryColor},
                ${design.secondaryColor},
                ${design.accentColor})`
            }}
          />

          {/* Header */}

          <div className="relative z-10 flex items-center gap-3">
  {clubProfile?.logo && (
    <img
      src={clubProfile.logo}
      crossOrigin="anonymous"
      alt={clubProfile.clubName}
      className="w-14 h-14 object-contain rounded-full"
    />
  )}

  <div>
    <div
      className="text-sm font-bold tracking-wide"
      style={{ color: design.primaryColor }}
    >
      {clubProfile?.clubName || "KIET CLUB"}
    </div>

    <div className="text-xs mt-1 opacity-70">
      PRESENTS
    </div>
  </div>
</div>

          {/* Event content */}

          <div
            className={`relative z-10 flex flex-col ${
              layout === "left-aligned"
                ? "items-start text-left"
                : "items-center text-center"
            } ${layout === "split" ? "mt-4" : ""}`}
          >

            

            <h1
              className={`font-black leading-tight break-words ${
                design.headlineStyle === "elegant"
                  ? "font-serif italic"
                  : ""
              }`}
              style={{
                fontSize:
                  eventDetails.title.length > 35
                    ? "38px"
                    : eventDetails.title.length > 20
                    ? "46px"
                    : "56px",
                color: design.textColor,
                textShadow:
                  design.headlineStyle === "futuristic"
                    ? `0 0 20px ${design.primaryColor}88`
                    : "none"
              }}
            >
              {eventDetails.title}
            </h1>

            <div
              className="w-24 h-1 my-6 rounded-full"
              style={{
                backgroundColor: design.primaryColor
              }}
            />

            <p
  className="text-sm leading-relaxed opacity-80"
  style={{
    maxWidth: "400px",
    display: "-webkit-box",
    WebkitBoxOrient: "vertical",
    WebkitLineClamp: 4,
    overflow: "hidden",
    overflowWrap: "anywhere"
  }}
>
  {posterAbout}
</p>
            {/* Speakers */}

{speakerPreviews.length > 0 && (
  <div className="w-full mt-5">
    <p
      className="text-[10px] font-bold tracking-[3px] mb-3"
      style={{ color: design.primaryColor }}
    >
      FEATURED SPEAKERS
    </p>

    <div className="grid grid-cols-2 gap-3">
      {speakerPreviews.slice(0, 4).map((speaker, index) => (
        <div
          key={index}
          className="flex mb-2 items-center gap-2 text-left min-w-0"
        >
          {speaker.preview?.src ? (
            <img
              src={speaker.preview.src}
              crossOrigin={
  speaker.preview.isRemote ? "anonymous" : undefined
}
              alt={speaker.name}
              className="w-11 h-11 rounded-full object-cover shrink-0"
            />
          ) : (
            <div
              className="w-11 h-11 rounded-full flex items-center justify-center shrink-0 font-bold"
              style={{
                backgroundColor: design.primaryColor,
                color: design.backgroundColor
              }}
            >
              {speaker.name?.charAt(0)?.toUpperCase()}
            </div>
          )}

          <div className="min-w-0">
            <p className="text-xs font-bold break-words">
              {speaker.name}
            </p>

            <p className="text-[9px] opacity-70">
              {(speaker.tags || []).slice(0, 2).join(" • ")}
            </p>
          </div>
        </div>
      ))}
    </div>
  </div>
)}

            
          </div>

          {/* Event details */}

          <div className="relative z-10">
            <div
              className="grid grid-cols-2 gap-3"
            >
              {details.map((item, index) => (
                <div
                  key={item.label}
                  className="p-1 rounded-lg border"
                  style={{
                    borderColor: `${design.primaryColor}77`,
                    backgroundColor: `${design.backgroundColor}CC`
                  }}
                >
                  <p
                    className="text-[9px] tracking-widest mb-0.5"
                    style={{ color: design.primaryColor }}
                  >
                    {item.label}
                  </p>

                  <p className="text-xs font-bold break-words">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
              {/* Partners */}

{partnerPreviews.length > 0 && (
  <div className="mt-4">
    <p
      className="text-[9px] font-bold tracking-[3px] text-center mb-3"
      style={{ color: design.primaryColor }}
    >
      IN ASSOCIATION WITH
    </p>

    <div className="flex flex-wrap justify-center gap-3">
      {partnerPreviews.slice(0, 10).map((partner, index) => (
        <div
          key={index}
          className="flex flex-col items-center justify-center gap-1"
          style={{ width: "65px" }}
        >
          {partner.preview?.src && (
            <img
              src={partner.preview.src}
             crossOrigin={
  partner.preview.isRemote ? "anonymous" : undefined
}
              alt={partner.name}
              className="w-10 h-10 object-contain rounded bg-white p-1"
            />
          )}

          <p className="text-[8px] text-center font-semibold break-words">
            {partner.name}
          </p>
        </div>
      ))}
    </div>
  </div>
)}
            <div
              className="mt-6 pt-4 border-t flex justify-between items-center"
              style={{
                borderColor: `${design.primaryColor}66`
              }}
            >
              <span className="text-xs tracking-widest font-bold">
                BE A PART OF IT.
              </span>

              <span
  className="text-xs font-bold tracking-widest"
  style={{ color: design.primaryColor }}
>
  POWERED BY EVENTURE
</span>
            </div>
          </div>

        </div>
      </div>

      <div className="mt-5 p-3 bg-purple-50 rounded-lg">
        <p className="text-sm font-semibold text-purple-900">
          {design.visualStyle}
        </p>

        <p className="text-xs text-gray-600 mt-1">
          {design.artDirection}
        </p>

        <p className="text-xs text-gray-500 mt-2">
          Decorations: {design.decorations}
        </p>
      </div>

      <button
        type="button"
        onClick={downloadPoster}
        disabled={downloading || loading}
        className="w-full mt-5 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50"
      >
        {downloading
  ? "Preparing JPG..."
  : "⬇ Download Poster (JPG)"}
      </button>

      <p className="text-xs text-gray-500 mt-3 text-center">
        Download the poster and upload it manually in the Hero Image field.
      </p>

    </div>
  );
};

export default PosterGenerator;
