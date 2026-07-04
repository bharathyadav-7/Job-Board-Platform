import api from './api';

const applicationService = {
  // Apply to job
  applyToJob: async (jobId, coverLetter) => {
    const res = await api.post('/applications', { jobId, coverLetter });
    return res.data;
  },

  // Get candidate applications
  getCandidateApplications: async () => {
    const res = await api.get('/applications/candidate');
    return res.data;
  },

  // Get job applicants (Employer/Admin)
  getJobApplicants: async (jobId) => {
    const res = await api.get(`/applications/job/${jobId}`);
    return res.data;
  },

  // Update status (Employer/Admin)
  updateApplicationStatus: async (id, status, notes) => {
    const res = await api.patch(`/applications/${id}/status`, { status, notes });
    return res.data;
  },

  // Withdraw application
  withdrawApplication: async (id) => {
    const res = await api.delete(`/applications/${id}`);
    return res.data;
  },
};

export default applicationService;
export { applicationService };
