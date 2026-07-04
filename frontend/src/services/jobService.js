import api from './api';

const jobService = {
  // Fetch jobs with filters
  getJobs: async (filters = {}) => {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        params.append(key, val);
      }
    });
    const res = await api.get(`/jobs?${params.toString()}`);
    return res.data;
  },

  // Get job details
  getJobDetails: async (id) => {
    const res = await api.get(`/jobs/${id}`);
    return res.data;
  },

  // Post a job
  createJob: async (jobData) => {
    const res = await api.post('/jobs', jobData);
    return res.data;
  },

  // Update a job
  updateJob: async (id, jobData) => {
    const res = await api.put(`/jobs/${id}`, jobData);
    return res.data;
  },

  // Delete a job
  deleteJob: async (id) => {
    const res = await api.delete(`/jobs/${id}`);
    return res.data;
  },

  // Close/reopen a job
  toggleJobStatus: async (id) => {
    const res = await api.patch(`/jobs/${id}/status`);
    return res.data;
  },
};

export default jobService;
