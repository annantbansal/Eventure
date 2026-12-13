
import React, { useState,useEffect } from "react";
import ImageUploadBox from "../components/ImageUploadBox";
import PosterGenerator from "../components/PosterGenerator";
import { toast } from "react-toastify";
import axios from "axios";

const CreateEvent = () => {
  const [formData, setFormData] = useState({
    title: "",
    date: "",
    duration: "",
    location: "",
    mode: "online",
    about: "",
    benefits: [],
    seats: "",
    eligibility: ["all"],
    speakers: [],
    partners: [],
    timings: ""
  });

  const [heroImage, setHeroImage] = useState(null);
  const [speakersCount, setSpeakersCount] = useState(0);
  const [partnersCount, setPartnersCount] = useState(0);
  const [clubProfile, setClubProfile] = useState(null);

  const YEARS = ["all", "1st", "2nd", "3rd", "4th"];

  const API = import.meta.env.VITE_BACKEND_URL;
  useEffect(() => {
  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        `${API}/api/dashboard/profile`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (response.data.success) {
        setClubProfile(response.data.club);
      }
    } catch (error) {
      console.error("Club profile fetch error:", error);
    }
  };

  fetchProfile();
}, [API]);

  const updateField = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    updateField(name, value);
  };

  // Speaker management

  const handleSpeakersChange = (i, field, value) => {
    const updated = [...formData.speakers];

    updated[i] = {
      ...updated[i],
      [field]: value
    };

    updateField("speakers", updated);
  };

  const addTag = (i, tag) => {
    if (!tag.trim()) return;

    const updated = [...formData.speakers];

    updated[i].tags = [
      ...(updated[i].tags || []),
      tag.trim()
    ];

    updateField("speakers", updated);
  };

  const removeTag = (speakerIndex, tagIndex) => {
    const updated = [...formData.speakers];

    updated[speakerIndex].tags =
      updated[speakerIndex].tags.filter(
        (_, i) => i !== tagIndex
      );

    updateField("speakers", updated);
  };

  // Partner management

  const handlePartnersChange = (i, field, value) => {
    const updated = [...formData.partners];

    updated[i] = {
      ...updated[i],
      [field]: value
    };

    updateField("partners", updated);
  };

  // Benefits management

  const addBenefit = (value) => {
    if (!value.trim()) return;

    updateField("benefits", [
      ...formData.benefits,
      value.trim()
    ]);
  };

  const removeBenefit = (index) => {
    updateField(
      "benefits",
      formData.benefits.filter((_, i) => i !== index)
    );
  };

  // Create event - existing submission flow

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!heroImage) {
      toast.error("Please upload a hero image for your event.");
      return;
    }

    try {
      const data = new FormData();

      data.append("title", formData.title);
      data.append("date", formData.date);
      data.append("duration", Number(formData.duration));
      data.append("location", formData.location);
      data.append("mode", formData.mode);
      data.append("about", formData.about);
      data.append("timings", formData.timings);
      data.append("seats", formData.seats);

      data.append(
        "benefits",
        JSON.stringify(formData.benefits)
      );

      data.append(
        "eligibility",
        JSON.stringify(formData.eligibility)
      );

      // Required hero image

      data.append("heroimage", heroImage);

      // Speakers

      if (formData.speakers.length > 0) {
        data.append(
          "speakers",
          JSON.stringify(
            formData.speakers.map(
              ({ name, linkedin, tags }) => ({
                name,
                linkedin,
                tags
              })
            )
          )
        );

        formData.speakers.forEach(speaker => {
          if (speaker.profilepic) {
            data.append("speakers", speaker.profilepic);
          }
        });
      }

      // Partners

      if (formData.partners.length > 0) {
        data.append(
          "partners",
          JSON.stringify(
            formData.partners.map(({ name }) => ({
              name
            }))
          )
        );

        formData.partners.forEach(partner => {
          if (partner.logo) {
            data.append("partners", partner.logo);
          }
        });
      }

      const token = localStorage.getItem("token");

      const result = await axios.post(
        `${API}/api/event/create-event`,
        data,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      if (result.data.success) {
        toast.success("Event Created Successfully!");

        setFormData({
          title: "",
          date: "",
          duration: "",
          location: "",
          mode: "online",
          about: "",
          benefits: [],
          seats: "",
          eligibility: ["all"],
          speakers: [],
          partners: [],
          timings: ""
        });

        setHeroImage(null);
        setSpeakersCount(0);
        setPartnersCount(0);
      } else {
        toast.error("Something went wrong.");
      }

    } catch (error) {
      console.error(error);

      toast.error(
        error.response?.data?.message ||
        "Unable to create event."
      );
    }
  };

  return (
    <div className="min-h-screen max-h-screen lg:flex overflow-hidden lg:flex-row">

      {/* Main form */}

      <div  className="flex-1 h-screen min-h-0 min-w-0 p-6 flex flex-col overflow-y-auto scrollbar-hide bg-slate-50">

        <h2 className="text-3xl md:text-4xl font-bold mb-6 bg-gradient-to-r from-indigo-500 via-purple-400 to-purple-600 bg-clip-text text-transparent">
          Create Event
        </h2>

        <form
          className="space-y-5"
          onSubmit={handleSubmit}
        >

          {/* Basic details */}

          <div>
            <label className="block font-semibold mb-2">
              Event Title
            </label>

            <input
              type="text"
              name="title"
              placeholder="Event Title"
              value={formData.title}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg"
              required
            />
          </div>

          <div>
            <label className="block font-semibold mb-2">
              Event Date
            </label>

            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              className="w-full p-3 border rounded-lg"
              required
            />
          </div>

          {/* Hero image */}

          <div>
            <p className="font-semibold mb-2">
              Upload Hero Image *
            </p>

            <ImageUploadBox
              id="heroimage"
              widthx="full"
              label="Upload Hero Image"
              file={heroImage}
              setFile={setHeroImage}
            />

            <p className="text-xs text-gray-500 mt-2">
              You can download a generated AI poster below
              and upload it here.
            </p>
          </div>

          {/* Speakers */}

          <div>
            <label className="block font-semibold">
              Number of Speakers/Judges
            </label>

            <input
              type="number"
              min={0}
              max={4}
              value={speakersCount}
              onChange={(e) => {
                const count = Math.min(
                  4,
                  Math.max(0, parseInt(e.target.value) || 0)
                );

                setSpeakersCount(count);

                updateField(
                  "speakers",
                  Array.from(
                    { length: count },
                    (_, i) => formData.speakers[i] || {
                      name: "",
                      linkedin: "",
                      tags: [],
                      profilepic: null
                    }
                  )
                );
              }}
              className="p-3 w-full border rounded-lg"
            />
          </div>

          {formData.speakers.map((speaker, i) => (
            <div
              key={i}
              className="p-4 border rounded-xl bg-white"
            >
              <h3 className="font-bold">
                Speaker {i + 1}
              </h3>

              <input
                placeholder="Name"
                value={speaker.name}
                onChange={(e) =>
                  handleSpeakersChange(
                    i,
                    "name",
                    e.target.value
                  )
                }
                className="w-full p-2 border rounded mt-2"
              />

              <input
                placeholder="LinkedIn"
                value={speaker.linkedin}
                onChange={(e) =>
                  handleSpeakersChange(
                    i,
                    "linkedin",
                    e.target.value
                  )
                }
                className="w-full p-2 border rounded mt-2 mb-2"
              />

              <ImageUploadBox
                file={speaker.profilepic}
                setFile={(file) =>
                  handleSpeakersChange(
                    i,
                    "profilepic",
                    file
                  )
                }
                label="Upload Profile Pic"
                id={`speaker-${i}`}
              />

              <input
                type="text"
                placeholder="Add Tag and press Enter"
                className="p-2 border rounded w-full mt-3"
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addTag(i, e.target.value);
                    e.target.value = "";
                  }
                }}
              />

              <div className="flex flex-wrap gap-2 mt-2">
                {speaker.tags?.map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2 py-1 bg-indigo-100 text-sm rounded"
                  >
                    {tag}

                    <button
                      type="button"
                      className="ml-2 text-purple-700"
                      onClick={() => removeTag(i, idx)}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>
          ))}

          {/* Partners */}

          <div>
            <label className="block font-semibold">
              Number of Partners
            </label>

            <input
              type="number"
              min={0}
              max={10}
              value={partnersCount}
              onChange={(e) => {
                const count = Math.min(
                  10,
                  Math.max(0, parseInt(e.target.value) || 0)
                );

                setPartnersCount(count);

                updateField(
                  "partners",
                  Array.from(
                    { length: count },
                    (_, i) => formData.partners[i] || {
                      name: "",
                      logo: null
                    }
                  )
                );
              }}
              className="p-3 border rounded-lg w-full"
            />
          </div>

          {formData.partners.map((partner, i) => (
            <div
              key={i}
              className="p-4 border rounded-xl bg-white"
            >
              <h3 className="font-bold">
                Partner {i + 1}
              </h3>

              <input
                placeholder="Partner Name"
                value={partner.name}
                onChange={(e) =>
                  handlePartnersChange(
                    i,
                    "name",
                    e.target.value
                  )
                }
                className="w-full p-3 border rounded mt-2 mb-2"
              />

              <ImageUploadBox
                file={partner.logo}
                setFile={(file) =>
                  handlePartnersChange(i, "logo", file)
                }
                label="Upload Logo"
                id={`partner-${i}`}
              />
            </div>
          ))}

          {/* Benefits */}

          <div>
            <label className="block font-semibold">
              Benefits
            </label>

            <input
              type="text"
              placeholder="Add Benefit and press Enter"
              className="p-3 border rounded-lg w-full"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  addBenefit(e.target.value);
                  e.target.value = "";
                }
              }}
            />

            <div className="flex flex-wrap gap-2 mt-2">
              {formData.benefits.map((benefit, i) => (
                <span
                  key={i}
                  className="px-2 py-1 bg-purple-100 text-sm rounded"
                >
                  {benefit}

                  <button
                    type="button"
                    className="ml-2 text-red-500"
                    onClick={() => removeBenefit(i)}
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Remaining event information */}

          <input
            type="number"
            name="duration"
            placeholder="Duration (Hours, e.g. 48 for 2 days)"
            value={formData.duration}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
            required
          />

          <input
            type="text"
            name="location"
            placeholder="Location"
            value={formData.location}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
            required
          />

          <select
            name="mode"
            value={formData.mode}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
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
            className="w-full p-3 border rounded-lg"
            required
          />

          {/* AI POSTER GENERATOR */}

          <div className="border-t border-gray-200 pt-6">
            <PosterGenerator
  eventDetails={{
    title: formData.title,
    date: formData.date,
    location: formData.location,
    mode: formData.mode,
    about: formData.about,
    speakers: formData.speakers,
    partners: formData.partners,
    clubName: clubProfile?.clubName,
    category: clubProfile?.category
  }}
  clubProfile={clubProfile}
/>
          </div>

          {/* Timings and seats */}

          <input
            type="text"
            name="timings"
            placeholder="Timings (9:00 AM to 9:00 PM)"
            value={formData.timings}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
            required
          />

          <input
            type="number"
            name="seats"
            placeholder="Seats (leave empty for unlimited)"
            value={formData.seats}
            onChange={handleChange}
            className="w-full p-3 border rounded-lg"
          />

          {/* Eligibility */}

          <div>
            <label className="block font-semibold mb-2">
              Eligibility
            </label>

            <div className="space-y-2 border rounded-lg p-3 bg-white">

              <div className="flex justify-end gap-2 mb-2">
                <button
                  type="button"
                  className="text-sm px-3 py-1 rounded bg-gray-100"
                  onClick={() =>
                    updateField("eligibility", ["all"])
                  }
                >
                  All
                </button>

                <button
                  type="button"
                  className="text-sm px-3 py-1 rounded bg-gray-100"
                  onClick={() =>
                    updateField("eligibility", [])
                  }
                >
                  Clear
                </button>
              </div>

              {YEARS.map(year => (
                <label
                  key={year}
                  className="flex items-center gap-2"
                >
                  <input
                    type="checkbox"
                    checked={formData.eligibility.includes(year)}
                    onChange={(e) => {
                      const checked = e.target.checked;

                      setFormData(prev => {
                        if (year === "all") {
                          return {
                            ...prev,
                            eligibility: checked ? ["all"] : []
                          };
                        }

                        const next = checked
                          ? [
                              ...prev.eligibility.filter(
                                value => value !== "all"
                              ),
                              year
                            ]
                          : prev.eligibility.filter(
                              value => value !== year
                            );

                        return {
                          ...prev,
                          eligibility: next
                        };
                      });
                    }}
                    className="h-4 w-4"
                  />

                  <span>
                    {year === "all"
                      ? "All Years"
                      : `${year} Year`}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit */}

          <div className="flex justify-center pb-8">
            <button
              type="submit"
              className="py-3 px-8 mt-4 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-700 hover:to-purple-800 active:scale-95 transition text-white font-bold"
            >
              Create Event
            </button>
          </div>

        </form>
      </div>

      {/* Guidelines sidebar */}

      <div className="hidden lg:block overflow-y-auto w-70 p-5 bg-white border-l border-gray-200 lg:h-screen">

        <h3 className="font-bold text-2xl mb-4 bg-gradient-to-r from-indigo-700 to-purple-800 bg-clip-text text-transparent">
          Guidelines
        </h3>

        <ul className="text-sm list-disc pl-4 font-semibold text-gray-600 space-y-3">
          <li>Choose a clear event title.</li>
          <li>Upload a high-quality hero image.</li>
          <li>Add speakers with profile images.</li>
          <li>Specify limited seats if applicable.</li>
          <li>Set eligibility correctly.</li>
          <li>Use AI Poster Studio to create an event poster.</li>
          <li>Download the poster and upload it as your hero image.</li>
        </ul>

        <div className="mt-8 p-4 bg-purple-50 rounded-xl">
          <h4 className="font-bold text-purple-800">
            AI Poster Studio ✨
          </h4>

          <p className="text-xs text-gray-600 mt-2">
            Gemini designs the theme while Eventure's
            React Composer creates your final poster.
          </p>
        </div>

      </div>

    </div>
  );
};

export default CreateEvent;
