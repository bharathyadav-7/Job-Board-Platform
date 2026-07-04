import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import companyService from '../../services/companyService';
import api from '../../services/api';
import { Building2, Save, Globe, MapPin, Camera, AlertCircle, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

const CompanySettings = () => {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [companyId, setCompanyId] = useState(null);

  // Form Fields
  const [name, setName] = useState('');
  const [website, setWebsite] = useState('');
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [logo, setLogo] = useState('');
  const [isVerified, setIsVerified] = useState(false);

  // Logo file state
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState('');

  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        const res = await api.get('/users/profile');
        if (res.data.success) {
          const profile = res.data.data;
          if (profile.company) {
            const comp = profile.company;
            setCompanyId(comp._id);
            setName(comp.name);
            setWebsite(comp.website || '');
            setLocation(comp.location);
            setDescription(comp.description);
            setLogo(comp.logo || '');
            setIsVerified(comp.isVerified || false);
          }
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to load company details');
      } finally {
        setLoading(false);
      }
    };
    fetchCompanyData();
  }, []);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    const formData = new FormData();
    formData.append('name', name);
    formData.append('website', website);
    formData.append('location', location);
    formData.append('description', description);
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    try {
      if (companyId) {
        // Update existing company
        const res = await companyService.updateCompany(companyId, formData);
        if (res.data.success) {
          toast.success('Company profile updated successfully!');
          setLogo(res.data.data.logo);
          setLogoFile(null);
        }
      } else {
        // Create new company
        const res = await companyService.createCompany(formData);
        if (res.data.success) {
          toast.success('Company profile registered successfully!');
          setCompanyId(res.data.data._id);
          setLogo(res.data.data.logo);
          setLogoFile(null);
        }
      }
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to save company settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 animate-pulse space-y-6">
        <div className="h-10 w-48 bg-gray-200 dark:bg-slate-800 rounded"></div>
        <div className="h-60 bg-gray-250 dark:bg-slate-850 rounded-2xl"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight dark:text-white">Company Profile Settings</h1>
        <p className="text-sm text-gray-550 dark:text-gray-400 mt-1">Configure company identifiers and location</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        
        {/* Logo and verification badge card */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border flex flex-col sm:flex-row items-center gap-6">
          <div className="relative h-24 w-24 rounded-2xl overflow-hidden bg-gray-50 dark:bg-slate-800 border-2 border-gray-150 dark:border-slate-850 flex items-center justify-center shadow">
            {logoPreview ? (
              <img src={logoPreview} alt="Logo preview" className="h-full w-full object-cover" />
            ) : logo ? (
              <img src={logo} alt="Company logo" className="h-full w-full object-cover" />
            ) : (
              <Building2 className="h-8 w-8 text-gray-400" />
            )}
          </div>

          <div className="space-y-3 flex-1 text-center sm:text-left">
            <div>
              <h3 className="font-extrabold text-sm text-gray-800 dark:text-white flex items-center justify-center sm:justify-start gap-1">
                Company Branding Logo
                {isVerified && (
                  <ShieldCheck className="h-4.5 w-4.5 text-blue-500 fill-blue-50 dark:fill-none" title="Verified partner" />
                )}
              </h3>
              <p className="text-xs text-gray-400 mt-0.5">JPG, JPEG or PNG formats acceptable.</p>
            </div>
            
            <label className="cursor-pointer btn-secondary text-xs px-4 py-2 inline-flex items-center gap-1.5 shadow-sm">
              <Camera className="h-4 w-4" />
              <span>Select Brand Logo</span>
              <input type="file" onChange={handleLogoChange} accept="image/*" className="hidden" />
            </label>
          </div>
        </div>

        {/* Identity fields */}
        <div className="card-premium p-6 bg-white dark:bg-slate-900 border space-y-4">
          <h2 className="font-bold text-sm text-gray-800 dark:text-white uppercase tracking-wider">
            Company Core Details
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="input-label">Company Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Acme Tech Solutions"
                className="input-field py-2.5"
              />
            </div>

            <div>
              <label className="input-label">Corporate Website</label>
              <div className="relative">
                <input
                  type="url"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                  placeholder="https://acme.solutions"
                  className="input-field pl-10 py-2.5"
                />
                <Globe className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-405" />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="input-label">Office Location (HQ)</label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="e.g. San Francisco, CA or Mumbai, India"
                  className="input-field pl-10 py-2.5"
                />
                <MapPin className="absolute left-3.5 top-3.5 h-4.5 w-4.5 text-gray-405" />
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="input-label">Corporate Description</label>
              <textarea
                required
                rows="5"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Give a short summary about your values, sizing, history, and focus areas..."
                className="input-field py-2"
              />
            </div>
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
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>

      </form>
    </div>
  );
};

export default CompanySettings;
export { CompanySettings };
