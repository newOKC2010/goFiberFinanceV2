export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER:    '/auth/register',
    REQUEST_OTP: '/auth/request-otp',
    VERIFY_OTP:  '/auth/verify-otp',
    STATUS:      '/auth/status',
  },
  FINANCE: {
    VIEW: '/finance/view',
  },
  TAX: {
    CERTIFICATE: '/tax/certificate',
  },
  USERS: {
    SELF: '/users/self',
  },
  ADMIN: {
    TAX:         '/admin/tax',
    TAX_MONTH:   '/admin/tax/month',
    TAX_APPROVE: '/admin/tax/approve',
  },
};
