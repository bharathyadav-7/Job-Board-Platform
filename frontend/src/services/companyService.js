import api from './api';

const companyService = {
  // Fetch companies
  getCompanies: async () => {
    const res = await api.get('/companies');
    return res.data;
  },

  // Get company details
  getCompanyDetails: async (id) => {
    const res = await api.get(`/companies/${id}`);
    return res.data;
  },

  // Create company
  createCompany: async (formData) => {
    const res = await api.post('/companies', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  // Update company
  updateCompany: async (id, formData) => {
    const res = await api.put(`/companies/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return res.data;
  },

  // Verify company (Admin only)
  verifyCompany: async (id, isVerified) => {
    const res = await api.patch(`/companies/${id}/verify`, { isVerified });
    return res.data;
  },
};

export default companyService;
export { companyService };
