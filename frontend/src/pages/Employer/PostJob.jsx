import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import jobService from '../../services/jobService';
import api from '../../services/api';
import { Save, ArrowLeft, Plus, Trash2, Calendar, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

const PostJob = () => {
  const { id } = useParams(); // If present, we are in Edit Mode
  const navigate = useNavigate();
  const isEditMode = !!id;

  const [loading, setLoading] = useState(isEditMode);
  const [saving, setSaving] = useState(false);
  const [companies, setCompanies] = useState([]);

  // Form Fields
  const [title, setTitle] = useState('');
  const [salary, setSalary] = useState('');
  const [experience, setExperience] = useState(0);
  const [skillsRequired, setSkillsRequired] = useState('');
  const [employmentType, setEmploymentType] = useState('full-time');
  const [workSetting, setWorkSetting] = useState('remote');
  const [description, setDescription] = useState('');
  const [deadline, setDeadline] = useState('');

  // Lists
  const [responsibilities, setResponsibilities] = useState([]);
  const [benefits, setBenefits] = useState([]);

  useEffect(() => {
    const checkCompanyAndLoadJob = async () => {
      try {
        // Confirm employer has registered a company profile
        const profileRes = await api.get('/users/profile');
        if (profileRes.data.success) {
          const profile = profileRes.data.data;
          if (!profile.company) {
            toast.error('You must register your company profile first!');
            return navigate('/employer/company-settings');
          }
        }

        if (isEditMode) {
          const jobRes = await jobService.getJobDetails(id);
          if (jobRes.success) {
            const job = jobRes.data;
            setTitle(job.title);
            setSalary(job.salary);
            setExperience(job.experience);
            setSkillsRequired(job.skillsRequired?.join(', ') || '');
            setEmploymentType(job.employmentType);
            setWorkSetting(job.workSetting);
            setDescription(job.description);
            setDeadline(job.deadline ? job.deadline.substring(0, 10) : '');
            setResponsibilities(job.responsibilities || []);
            setBenefits(job.benefits || []);
          }
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load form details');
      } finally {
        setLoading(false);
      }
    };
    checkCompanyAndLoadJob();
  }, [id, isEditMode]);

  // Responsibilities handlers
  const addResponsibility = () => setResponsibilities((p) => [...p, '']);
  const updateResponsibility = (idx, val) =>
    setResponsibilities((prev) => prev.map((item, i) => (i === idx ? val : item)));
  const removeResponsibility = (idx) =>
    setResponsibilities((prev) => prev.filter((_, i) => i !== idx));

  // Benefits handlers
  const addBenefit = () => setBenefits((p) => [...p, '']);
  const updateBenefit = (idx, val) =>
    setBenefits((prev) => prev.map((item, i) => (i === idx ? val : item)));
  const removeBenefit = (idx) => setBenefits((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const parsedSkills = skillsRequired
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const payload = {
      title,
      salary,
      experience: parseInt(experience),
      skillsRequired: parsedSkills,
      employmentType,
      workSetting,
      description,
      deadline,
      responsibilities: responsibilities.filter((r) => r.trim().length > 0),
      benefits: benefits.filter((b) => b.trim().length > 0),
    };

    try {
      if (isEditMode) {
        const res = await jobService.updateJob(id, payload);
        if (res.success) {
          toast.success('Job listing updated successfully!');
          navigate('/employer/dashboard');
        }
      } else {
        const res = await jobService.createJob(payload);
        if (res.success) {
          toast.success('Job opening posted successfully!');
          navigate('/employer/dashboard');
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save job opening');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-10 w-48 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-80 bg-gray-250 dark:bg-slate-850 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Back button */}
      <Link
        to="/employer/dashboard"
        className="inline-flex items-center text-sm font-semibold text-gray-550 dark:text-gray-400 hover:text-gray-800 dark:hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4 mr-1.5" />
        Back to Dashboard
      </Link>

      <div>
        <h1 className="text-3xl font-extrabold tracking-tight dark:text-white">
          {isEditMode ? 'Edit Job Opening' : 'Post a Job Opening'}
        </h1>
        <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">
          {isEditMode ? 'Modify details of your posted listing' : 'Specify required skills and parameters'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Core details */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-4">
          <h2 className="font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wider">
            1. Core Parameters
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Job Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Senior Frontend Engineer"
                className="input-field py-2.5"
              />
            </div>

            <div>
              <label className="input-label">Salary Range</label>
              <input
                type="text"
                required
                value={salary}
                onChange={(e) => setSalary(e.target.value)}
                placeholder="e.g. $80k - $100k or ₹12L - ₹15L"
                className="input-field py-2.5"
              />
            </div>

            <div>
              <label className="input-label">Employment Type</label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value)}
                className="input-field py-2.5"
              >
                <option value="full-time">Full-time</option>
                <option value="part-time">Part-time</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div>
              <label className="input-label">Work Setting</label>
              <select
                value={workSetting}
                onChange={(e) => setWorkSetting(e.target.value)}
                className="input-field py-2.5"
              >
                <option value="remote">Remote</option>
                <option value="hybrid">Hybrid</option>
                <option value="onsite">On-site</option>
              </select>
            </div>

            <div>
              <label className="input-label">Min Experience (Years)</label>
              <input
                type="number"
                min="0"
                required
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="input-field py-2.5"
              />
            </div>

            <div>
              <label className="input-label">Deadline Date</label>
              <input
                type="date"
                required
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                className="input-field py-2.5"
              />
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-4">
          <h2 className="font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wider">
            2. Qualifications & Skills
          </h2>

          <div>
            <label className="input-label">Required Skills (comma separated)</label>
            <input
              type="text"
              required
              value={skillsRequired}
              onChange={(e) => setSkillsRequired(e.target.value)}
              placeholder="React, JavaScript, Tailwind, Jest"
              className="input-field py-2.5"
            />
          </div>

          <div>
            <label className="input-label">Detailed Job Description</label>
            <textarea
              required
              rows="6"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Outline what a successful candidate should possess, day-to-day requirements, etc..."
              className="input-field py-2"
            />
          </div>
        </div>

        {/* Responsibilities list */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-sm text-gray-850 dark:text-white uppercase tracking-wider">
              3. Key Responsibilities
            </h2>
            <button
              type="button"
              onClick={addResponsibility}
              className="text-xs font-bold text-blue-650 hover:underline flex items-center gap-0.5"
            >
              <Plus className="h-3.5 w-3.5" /> Add Item
            </button>
          </div>

          <div className="space-y-3">
            {responsibilities.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-2">No responsibilities added yet.</p>
            )}
            {responsibilities.map((resp, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={resp}
                  onChange={(e) => updateResponsibility(idx, e.target.value)}
                  placeholder={`e.g. Coordinate with product managers to scope metrics...`}
                  className="input-field py-2 flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeResponsibility(idx)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg shrink-0"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Benefits list */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-sm text-gray-850 dark:text-white uppercase tracking-wider">
              4. Benefits & Perks
            </h2>
            <button
              type="button"
              onClick={addBenefit}
              className="text-xs font-bold text-blue-650 hover:underline flex items-center gap-0.5"
            >
              <Plus className="h-3.5 w-3.5" /> Add Perk
            </button>
          </div>

          <div className="space-y-3">
            {benefits.length === 0 && (
              <p className="text-xs text-gray-400 text-center py-2">No benefits listed yet.</p>
            )}
            {benefits.map((benefit, idx) => (
              <div key={idx} className="flex gap-2">
                <input
                  type="text"
                  required
                  value={benefit}
                  onChange={(e) => updateBenefit(idx, e.target.value)}
                  placeholder="e.g. Free healthcare cover or Remote workspace stipends"
                  className="input-field py-2 flex-1"
                />
                <button
                  type="button"
                  onClick={() => removeBenefit(idx)}
                  className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-lg shrink-0"
                >
                  <Trash2 className="h-4.5 w-4.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Save button */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
            className="btn-primary py-3 px-8 flex items-center gap-1.5 shadow"
          >
            <Save className="h-5 w-5" />
            <span>{saving ? 'Saving...' : isEditMode ? 'Save Changes' : 'Post Listing'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};

export default PostJob;
export { PostJob };
