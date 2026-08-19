import axios from "axios";
import {
  Calendar,
  Globe,
  Info,
  Newspaper,
  Pencil,
  Users,
  X,
  Trash2,
  ImagePlus
} from "lucide-react";
import { FaInstagram ,FaLinkedinIn} from "react-icons/fa6";
import { MdMailOutline, MdOutlineAlternateEmail } from "react-icons/md";
import { CiPhone } from "react-icons/ci";
import React, { useContext, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import Loading from "../components/Loading";
import { AuthContext } from "../context/AuthContext";
import { UserContext } from "../context/UserContext";
import ImageUploadBox from "../components/ImageUploadBox";
import PostImagegrid from "../components/PostImagegrid";

const Profile = () => {
  const { role } = useContext(AuthContext);
  const { profile: club, refreshProfile, setProfile, loadingProfile } =
    useContext(UserContext);

  const [editOpen, setEditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("posts");

  const [heroImageFile, setHeroImageFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [nameInput, setNameInput] = useState("");
  const [descInput, setDescInput] = useState("");
  const [phoneInput,setPhoneInput]=useState("");
  const [linksInput, setLinksInput] = useState({
    instagram: "",
    linkedin: "",
    website: "",
  });
  const [posts,setPosts]=useState([]);
  const [caption,setCaption]=useState([]);
  const [postImages,setPostImages]=useState([]);
  const [posting,setPosting]=useState(false);
  const [createPostOpen,setCreatePostOpen]=useState(false);

  const modalRef = useRef();

  useEffect(() => {
    if (club) {
      setNameInput(club.clubName || "");
      setDescInput(club.description || "");
      setLinksInput(club.links || {});
      setPhoneInput(club.phone||"");
    }
  }, [club]);

  const openEditModal = () => {
    setHeroImageFile(null);
    setLogoFile(null);
    setEditOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");

    const form = new FormData();
    form.append("clubName", nameInput);
    form.append("description", descInput);
    form.append("phone",phoneInput);
    form.append("links", JSON.stringify(linksInput));

    if (heroImageFile) form.append("heroImage", heroImageFile);
    if (logoFile) form.append("logo", logoFile);

    try {
      const { data } = await axios.put(
        `${import.meta.env.VITE_BACKEND_URL}/api/dashboard/profile/update`,
        form,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (data.success) {
        toast.success("Profile Updated!");
        setProfile(data.club);
        refreshProfile();
        setEditOpen(false);
      }
    } catch (error) {
      toast.error("Update Failed!");
    }
  };

  const TABS = [
    { id: "posts", icon: Newspaper, label: "Posts" },
    { id: "about", icon: Info, label: "About" },
    { id: "team", icon: Users, label: "Team" },
    { id: "members", icon: Users, label: "Members" },
    { id: "events", icon: Calendar, label: "Events" },
  ];
  const fetchPosts=async()=>{
    try {
      const token=localStorage.getItem('token');
      const {data}=await axios.get(`${import.meta.env.VITE_BACKEND_URL}/api/dashboard/posts`,{
        headers:{
          Authorization:`Bearer ${token}`
        }
      });
      if(data.success){
        setPosts(data.posts);
      }
    } catch (error) {
      console.log(error);
    }
  }
  useEffect(()=>{
    fetchPosts()
  },[]);
  const handleCreatePost=async()=>{
    try {
      setPosting(true);
      const token=localStorage.getItem('token');
      const form=new FormData();
      form.append('caption',caption);
      postImages.forEach(img=>{form.append('images',img);});
      const {data}=await axios.post(`${import.meta.env.VITE_BACKEND_URL}/api/dashboard/post`,form,{headers:{Authorization:`Bearer ${token}`}});
      if(data.success){
        toast.success(data.message);
        setCaption("");
        setPostImages([]);
        setCreatePostOpen(false);
        fetchPosts();
      }
    } catch (error) {
      toast.error(error.response?.data?.message);
    }finally{
      setPosting(false);
    }
  }
  const handleDeletePost=async(id)=>{
    if(!window.confirm("Delete the post?"))return;
    try {
      const token=localStorage.getItem('token');
      const {data}=await axios.delete(`${import.meta.env.VITE_BACKEND_URL}/api/dashboard/post/${id}`,
        {
          headers:{
            Authorization:`Bearer ${token}`
          }
        }
      );
      if(data.success){
        toast.success(data.message);
        fetchPosts();
      }
    } catch (error) {
      console.log(error);
      toast.error(error.response?.data?.message);
    }
  }

  if (loadingProfile) return <Loading />;

  return (
    <div className="min-h-screen max-h-screen flex flex-col overflow-hidden bg-slate-50">
      <div className="flex-1 p-6 bg-slate-50 overflow-y-auto scrollbar-hide">
        
        {/* HERO SECTION */}
        <div className="relative w-full h-60 bg-gray-200 rounded-xl">
          <div className="absolute inset-0 overflow-hidden rounded-xl">
            {club.heroImage ? (
              <img
                src={club.heroImage}
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-r from-gray-200 to-gray-300" />
            )}
          </div>

          {/* Logo */}
          <div className="absolute -bottom-16 left-1/2 -translate-x-1/2 sm:left-8 sm:translate-x-0 z-20">
            {club.logo ? (
              <img
                src={club.logo}
                className="w-32 h-32 rounded-full border-4 border-white object-cover shadow-lg"
              />
            ) : (
              <div className="w-32 h-32 rounded-full border-4 border-white bg-gray-300 shadow-lg flex items-center justify-center text-3xl font-bold text-white">
                {club.clubName?.[0]?.toUpperCase() || "C"}
              </div>
            )}
          </div>
        </div>

        {/* WHITE CARD */}
        <div className="mt-20 bg-white p-6 rounded-xl shadow space-y-6">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-extrabold text-gray-800">
              {club.clubName}
            </h1>

            {role === "club" && (
              <button
                onClick={openEditModal}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg"
              >
                <Pencil className="w-4 h-4" /> Edit
              </button>
            )}
          </div>

          {/* Tabs */}
          <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl transition
                    ${active ? "bg-indigo-50 text-indigo-700" : "text-gray-500 hover:bg-gray-100"}
                  `}
                >
                  <Icon className="w-5 h-5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Tab Panels */}
          {activeTab === "about" && (
            <div>
              <h3 className="text-xl font-semibold mb-2">About</h3>
              <p className="text-gray-700 whitespace-pre-line">
                {club.description || "No description available."}
              </p>
              {(club.links && Object.keys(club.links).some(k => club.links[k])) && (
      <div className="pt-4 ">
        <h4 className="text-lg font-semibold mb-3">Social Links</h4>

        <div className="flex flex-wrap gap-4">
          {club.links.instagram && (
            <a
              href={club.links.instagram}
              target="_blank"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition"
            >
              <FaInstagram className="w-5 h-5"></FaInstagram>
              Instagram
            </a>
          )}

          {club.links.linkedin && (
            <a
              href={club.links.linkedin}
              target="_blank"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 transition"
            >
              <FaLinkedinIn className="w-5 h-5"></FaLinkedinIn>
              LinkedIn
            </a>
          )}

          {club.links.website && (
            <a
              href={club.links.website}
              target="_blank"
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-50 text-green-700 hover:bg-green-100 transition"
            >
              <Globe className="w-5 h-5"></Globe>
              Website
            </a>
          )}
        </div>

        {(club.phone || club.clubEmail) && (
        <div className="pt-6">
        <h4 className="text-lg font-semibold mb-3">Contact Us</h4>

        <div className="flex flex-col gap-3">

         {club.phone && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-indigo-50 text-indigo-700">
          <CiPhone className="w-5 h-5"></CiPhone>
          <span>{club.phone}</span>
        </div>
        )}

        {club.clubEmail && (
        <div className="flex items-center gap-3 p-3 rounded-lg bg-green-50 text-green-700">
          <MdMailOutline className="w-5 h-5"></MdMailOutline>
          <span>{club.clubEmail}</span>
        </div>
        )}

      </div>
    </div>
    )}
      </div>
    )}
            </div>
          )}

          {activeTab === "team" && (
            <div className="space-y-4">
              {club.members
                ?.filter((m) => m.position !== "member")
                .map((m) => (
                  <div
                    key={m.name}
                    className="flex items-center gap-4 p-3 border rounded-lg"
                  >
                    <img
                      src={m.profilePic}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-semibold">{m.name}</p>
                      <p className="text-sm text-gray-500">{m.position}</p>
                    </div>
                  </div>
                ))}
            </div>
          )}

          {activeTab === "members" && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {club.members?.map((m, i) => (
                <div key={i} className="flex flex-col items-center gap-2">
                  <img
                    src={m.profilePic}
                    className="w-16 h-16 rounded-full object-cover"
                  />
                  <p className="text-sm">{m.name}</p>
                </div>
              ))}
            </div>
          )}

          {activeTab === "events" && (
            <p className="text-gray-600">Events section coming soon…</p>
          )}

   {activeTab==="posts"&&(

<div className="space-y-5">

<div
className={`bg-white border border-gray-200 shadow-sm overflow-hidden
${createPostOpen
? "rounded-2xl py-4 px-5"
: "rounded-full py-3 px-5"
}`}
>

{createPostOpen ? (

<>
<h2 className="text-lg font-semibold mb-3">
Create Post
</h2>

<textarea
rows={4}
autoFocus
value={caption}
onChange={(e)=>setCaption(e.target.value)}
placeholder="Share an update..."
className="w-full resize-none outline-none border rounded-xl p-3"
/>

<label className="inline-flex items-center gap-2 px-4 py-2 mt-4 rounded-full bg-indigo-50 hover:bg-indigo-100 text-indigo-700 cursor-pointer transition">

<ImagePlus className="w-5 h-5"/>

<span>Photos</span>

<input
hidden
multiple
accept="image/*"
type="file"
onChange={(e)=>{
    const newFiles = Array.from(e.target.files);

    setPostImages(prev=>{
        const updated=[...prev,...newFiles];
        return updated.slice(0,5);
    });

    e.target.value="";
}}
/>

</label>

{postImages.length>0&&(

<div className="grid grid-cols-3 gap-3 mt-4">

{postImages.map((img,index)=>(

<img
key={index}
src={URL.createObjectURL(img)}
className="h-28 rounded-lg object-cover w-full"
/>

))}

</div>

)}

<div className="flex justify-end gap-3 mt-5">

<button
onClick={()=>{
setCreatePostOpen(false);
setCaption("");
setPostImages([]);
}}
className="px-5 py-2 rounded-lg bg-gray-100 hover:bg-gray-200"
>

Cancel

</button>

<button
onClick={handleCreatePost}
disabled={posting}
className="px-6 py-2 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white"
>

{posting?"Posting...":"Post"}

</button>

</div>
</>

):(

<div
onClick={()=>setCreatePostOpen(true)}
className="flex items-center gap-3 cursor-text"
>

{club.logo ? (

<img
src={club.logo}
className="w-10 h-10 rounded-full object-cover"
/>

):(

<div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
{club.clubName?.charAt(0)}
</div>

)}

<div className="flex-1 text-gray-500">
Share an update...
</div>

<ImagePlus className="w-5 h-5 text-indigo-600"/>

</div>

)}

</div>

<div className="space-y-5">

{posts.length===0?(
<div className="bg-white rounded-xl border p-8 text-center text-gray-500">
No posts yet
</div>
):(

posts.map((post)=>(

<div
key={post._id}
className="bg-white rounded-xl shadow-sm border p-5"
>

<div className="flex justify-between items-start">

<div className="flex gap-3">

{club.logo ? (

<img
src={club.logo}
className="w-12 h-12 rounded-full object-cover"
/>

):(

<div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold">
{club.clubName?.charAt(0)}
</div>

)}

<div>

<h3 className="font-semibold">
{club.clubName}
</h3>

<p className="text-sm text-gray-500">
{new Date(post.createdAt).toLocaleDateString()}
</p>

</div>

</div>

<button
onClick={()=>handleDeletePost(post._id)}
className="text-red-500 hover:text-red-700"
>

<Trash2 className="w-5 h-5"/>

</button>

</div>

{post.caption&&(

<p className="mt-4 whitespace-pre-wrap text-gray-700">
{post.caption}
</p>

)}

{post.images?.length > 0 && (
    <PostImagegrid images={post.images}></PostImagegrid>
)}

</div>

))

)}

</div>

</div>

)}




        </div>

        {/* EDIT MODAL */}
        {editOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-6"
            style={{ backdropFilter: "blur(6px)" }}
            onMouseDown={(e) => {
              if (modalRef.current && !modalRef.current.contains(e.target))
                setEditOpen(false);
            }}
          >
            <div className="absolute inset-0 bg-black/30" />

            <div
              ref={modalRef}
              className="relative z-60 w-full max-w-3xl bg-white rounded-xl shadow-2xl p-6 flex flex-col max-h-[90vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold">Edit Club Profile</h3>
                <button
                  onClick={() => setEditOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-md"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                <div>
                  <label className="font-medium">Club Name</label>
                  <input
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    className="w-full p-3 border rounded-md mt-1"
                  />
                </div>

                <div>
                  
                  <textarea
                    rows={3}
                    value={descInput}
                    onChange={(e) => setDescInput(e.target.value)}
                    className="w-full p-3 border rounded-md mt-1"
                  ></textarea>
                </div>
                <div>
                  <label className="font-medium">Phone</label>
                <input
                  placeholder="Phone Number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  className="w-full p-3 border rounded-md"
                />
               </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <ImageUploadBox
                    id="hero"
                    file={heroImageFile}
                    setFile={setHeroImageFile}
                    label="Upload Hero Image"
                  />
                  <ImageUploadBox
                    id="logo"
                    file={logoFile}
                    setFile={setLogoFile}
                    label="Upload Club Logo"
                  />
                </div>

                <div className="space-y-3">
                  <label className="font-medium">Social Links</label>

                  <input
                    placeholder="Instagram URL"
                    value={linksInput.instagram}
                    onChange={(e) =>
                      setLinksInput({ ...linksInput, instagram: e.target.value })
                    }
                    className="w-full p-3 border rounded-md"
                  />

                  <input
                    placeholder="LinkedIn URL"
                    value={linksInput.linkedin}
                    onChange={(e) =>
                      setLinksInput({ ...linksInput, linkedin: e.target.value })
                    }
                    className="w-full p-3 border rounded-md"
                  />

                  <input
                    placeholder="Website URL"
                    value={linksInput.website}
                    onChange={(e) =>
                      setLinksInput({ ...linksInput, website: e.target.value })
                    }
                    className="w-full p-3 border rounded-md"
                  />
                </div>

                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
                >
                  Save Changes
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profile;
