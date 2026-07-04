import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  User, Mail, FileText, Camera, Plus, Trash2, 
  Linkedin, Github, Globe, Save, Award, GraduationCap, Briefcase
} from 'lucide-react';
import toast from 'react-hot-toast';

const CandidateProfile = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Profile fields
  const [name, setName] = useState('');
  const [skills, setSkills] = useState('');
  const [photo, setPhoto] = useState('');
  const [resumeName, setResumeName] = useState('');
  
  // Dynamic structures
  const [education, setEducation] = useState([]);
  const [experience, setExperience] = useState([]);
  const [socials, setSocials] = useState({ github: '', linkedin: '', twitter: '', portfolio: '' });

  // File uploading states
  const [uploadingResume, setUploadingResume] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        if (res.data.success) {
          const profile = res.data.data;
          setName(profile.user?.name || '');
          setSkills(profile.skills?.join(', ') || '');
          setPhoto(profile.photo || '');
          setResumeName(profile.resumeName || '');
          setEducation(profile.education || []);
          setExperience(profile.experience || []);
          setSocials({
            github: profile.socials?.github || '',
            linkedin: profile.socials?.linkedin || '',
            twitter: profile.socials?.twitter || '',
            portfolio: profile.socials?.portfolio || '',
          });
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load profile details');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('photo', file);

    setUploadingPhoto(true);
    try {
      const res = await api.post('/users/profile/photo', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setPhoto(res.data.data.photo);
        toast.success('Profile photo updated successfully!');
      }
    } catch (err) {
      toast.error('Failed to upload photo');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('resume', file);

    setUploadingResume(true);
    try {
      const res = await api.post('/users/profile/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (res.data.success) {
        setResumeName(res.data.data.resumeName);
        toast.success('Resume uploaded successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to upload resume. Make sure it is a PDF.');
    } finally {
      setUploadingResume(false);
    }
  };

  // Dynamic lists handlers
  const addEducation = () => {
    setEducation((prev) => [
      ...prev,
      { school: '', degree: '', fieldOfStudy: '', from: '', to: '', current: false, description: '' },
    ]);
  };

  const updateEducationField = (idx, field, val) => {
    setEducation((prev) =>
      prev.map((edu, i) => (i === idx ? { ...edu, [field]: val } : edu))
    );
  };

  const removeEducation = (idx) => {
    setEducation((prev) => prev.filter((_, i) => i !== idx));
  };

  const addExperience = () => {
    setExperience((prev) => [
      ...prev,
      { company: '', title: '', location: '', from: '', to: '', current: false, description: '' },
    ]);
  };

  const updateExperienceField = (idx, field, val) => {
    setExperience((prev) =>
      prev.map((exp, i) => (i === idx ? { ...exp, [field]: val } : exp))
    );
  };

  const removeExperience = (idx) => {
    setExperience((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);

    // Clean comma separated skills into array
    const cleanSkills = skills
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const payload = {
      name,
      skills: cleanSkills,
      education,
      experience,
      socials,
    };

    try {
      const res = await api.put('/users/profile', payload);
      if (res.data.success) {
        toast.success('Profile saved successfully!');
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to save profile');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-10 w-48 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-48 bg-gray-200 dark:bg-slate-800 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight dark:text-white">Edit Profile</h1>
        <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">Configure your resume, skills, and experience to match openings</p>
      </div>

      <form onSubmit={handleSaveProfile} className="space-y-8">
        
        {/* Photo and Resume uploads */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Photo upload */}
          <div className="flex flex-col items-center space-y-4">
            <div className="relative h-28 w-28 rounded-full overflow-hidden bg-gray-100 dark:bg-slate-800 border-2 border-blue-500/30 flex items-center justify-center group shadow">
              {photo ? (
                <img src={photo} alt="Avatar" className="h-full w-full object-cover" />
              ) : (
                <User className="h-10 w-10 text-gray-400" />
              )}
              {uploadingPhoto && (
                <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                  <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent"></div>
                </div>
              )}
            </div>
            
            <label className="cursor-pointer btn-secondary text-xs px-4 py-2 flex items-center gap-1.5 shadow-sm">
              <Camera className="h-4 w-4" />
              <span>Upload Photo</span>
              <input type="file" onChange={handlePhotoUpload} accept="image/*" className="hidden" />
            </label>
          </div>

          {/* Resume Upload */}
          <div className="flex flex-col justify-center space-y-4 text-center md:text-left">
            <div>
              <h3 className="font-extrabold text-sm text-gray-800 dark:text-white">Resume CV (PDF)</h3>
              <p className="text-xs text-gray-400 mt-0.5">Required to apply for active job openings.</p>
            </div>
            
            <div className="p-4 rounded-xl border border-dashed border-gray-250 dark:border-slate-800 bg-gray-50/50 dark:bg-slate-950/20 flex flex-col items-center justify-center text-center">
              {resumeName ? (
                <p className="text-xs font-bold text-blue-600 dark:text-blue-400 mb-2 truncate max-w-[220px]">
                  📄 {resumeName}
                </p>
              ) : (
                <p className="text-xs text-gray-400 mb-2">No CV uploaded yet.</p>
              )}

              <label className="cursor-pointer btn-primary text-xs px-4 py-2 flex items-center gap-1.5 shadow">
                <FileText className="h-4 w-4" />
                <span>{uploadingResume ? 'Uploading...' : 'Choose PDF'}</span>
                <input type="file" onChange={handleResumeUpload} accept=".pdf" className="hidden" />
              </label>
            </div>
          </div>
        </div>

        {/* Personal Details */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-4">
          <h2 className="font-extrabold text-base text-gray-800 dark:text-white flex items-center gap-2">
            <User className="h-5 w-5 text-blue-500" /> Personal Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input-field py-2.5"
              />
            </div>
            <div>
              <label className="input-label">Skills (comma separated)</label>
              <input
                type="text"
                value={skills}
                onChange={(e) => setSkills(e.target.value)}
                placeholder="React, Node.js, Python..."
                className="input-field py-2.5"
              />
            </div>
          </div>
        </div>

        {/* Education List */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-slate-800">
            <h2 className="font-extrabold text-base text-gray-800 dark:text-white flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-blue-500" /> Education History
            </h2>
            <button
              type="button"
              onClick={addEducation}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <Plus className="h-4 w-4" /> Add School
            </button>
          </div>

          {education.length === 0 ? (
            <p className="text-center text-xs text-gray-400 py-4">No education records added yet.</p>
          ) : (
            <div className="space-y-6 divide-y divide-gray-100 dark:divide-slate-800">
              {education.map((edu, idx) => (
                <div key={idx} className="space-y-4 pt-4 first:pt-0">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-500">School Record #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeEducation(idx)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="input-label">School</label>
                      <input
                        type="text"
                        required
                        value={edu.school || ''}
                        onChange={(e) => updateEducationField(idx, 'school', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                    <div>
                      <label className="input-label">Degree</label>
                      <input
                        type="text"
                        required
                        value={edu.degree || ''}
                        onChange={(e) => updateEducationField(idx, 'degree', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                    <div>
                      <label className="input-label">Field of Study</label>
                      <input
                        type="text"
                        value={edu.fieldOfStudy || ''}
                        onChange={(e) => updateEducationField(idx, 'fieldOfStudy', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">From Date</label>
                      <input
                        type="date"
                        required
                        value={edu.from ? edu.from.substring(0, 10) : ''}
                        onChange={(e) => updateEducationField(idx, 'from', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                    <div>
                      <label className="input-label">To Date</label>
                      <input
                        type="date"
                        disabled={edu.current}
                        value={edu.to ? edu.to.substring(0, 10) : ''}
                        onChange={(e) => updateEducationField(idx, 'to', e.target.value)}
                        className="input-field py-2 disabled:bg-gray-50 dark:disabled:bg-slate-900"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={edu.current || false}
                      onChange={(e) => updateEducationField(idx, 'current', e.target.checked)}
                      id={`edu-curr-${idx}`}
                      className="rounded"
                    />
                    <label htmlFor={`edu-curr-${idx}`} className="text-xs font-semibold text-gray-500">
                      Currently studying here
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Experience List */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-slate-800">
            <h2 className="font-extrabold text-base text-gray-800 dark:text-white flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-500" /> Work Experience
            </h2>
            <button
              type="button"
              onClick={addExperience}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <Plus className="h-4 w-4" /> Add Role
            </button>
          </div>

          {experience.length === 0 ? (
            <p className="text-center text-xs text-gray-400 py-4">No work history records added yet.</p>
          ) : (
            <div className="space-y-6 divide-y divide-gray-100 dark:divide-slate-800">
              {experience.map((exp, idx) => (
                <div key={idx} className="space-y-4 pt-4 first:pt-0">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-bold text-blue-500">Experience Record #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => removeExperience(idx)}
                      className="text-red-500 hover:text-red-600"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="input-label">Company</label>
                      <input
                        type="text"
                        required
                        value={exp.company || ''}
                        onChange={(e) => updateExperienceField(idx, 'company', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                    <div>
                      <label className="input-label">Role Title</label>
                      <input
                        type="text"
                        required
                        value={exp.title || ''}
                        onChange={(e) => updateExperienceField(idx, 'title', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                    <div>
                      <label className="input-label">Location</label>
                      <input
                        type="text"
                        value={exp.location || ''}
                        onChange={(e) => updateExperienceField(idx, 'location', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="input-label">From Date</label>
                      <input
                        type="date"
                        required
                        value={exp.from ? exp.from.substring(0, 10) : ''}
                        onChange={(e) => updateExperienceField(idx, 'from', e.target.value)}
                        className="input-field py-2"
                      />
                    </div>
                    <div>
                      <label className="input-label">To Date</label>
                      <input
                        type="date"
                        disabled={exp.current}
                        value={exp.to ? exp.to.substring(0, 10) : ''}
                        onChange={(e) => updateExperienceField(idx, 'to', e.target.value)}
                        className="input-field py-2 disabled:bg-gray-50 dark:disabled:bg-slate-900"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={exp.current || false}
                      onChange={(e) => updateExperienceField(idx, 'current', e.target.checked)}
                      id={`exp-curr-${idx}`}
                      className="rounded"
                    />
                    <label htmlFor={`exp-curr-${idx}`} className="text-xs font-semibold text-gray-500">
                      I currently work in this role
                    </label>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Social Links */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-4">
          <h2 className="font-extrabold text-base text-gray-800 dark:text-white flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-500" /> Portfolio & Socials
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">LinkedIn URL</label>
              <div className="relative">
                <input
                  type="url"
                  value={socials.linkedin}
                  onChange={(e) => setSocials({ ...socials, linkedin: e.target.value })}
                  placeholder="https://linkedin.com/in/username"
                  className="input-field pl-10 py-2.5"
                />
                <Linkedin className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="input-label">GitHub Profile URL</label>
              <div className="relative">
                <input
                  type="url"
                  value={socials.github}
                  onChange={(e) => setSocials({ ...socials, github: e.target.value })}
                  placeholder="https://github.com/username"
                  className="input-field pl-10 py-2.5"
                />
                <Github className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-400" />
              </div>
            </div>

            <div>
              <label className="input-label">Portfolio Link</label>
              <div className="relative">
                <input
                  type="url"
                  value={socials.portfolio}
                  onChange={(e) => setSocials({ ...socials, portfolio: e.target.value })}
                  placeholder="https://john-doe.dev"
                  className="input-field pl-10 py-2.5"
                />
                <Globe className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-400" />
              </div>
            </div>
          </div>
        </div>

        {/* Save button bar */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary py-3 px-8 flex items-center gap-1.5 shadow"
          >
            {saving ? (
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent"></div>
            ) : (
              <>
                <Save className="h-5 w-5" />
                <span>Save Profile Changes</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CandidateProfile;
export { CandidateProfile };
