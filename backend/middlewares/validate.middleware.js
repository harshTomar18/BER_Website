import { ApiResponse } from '../utils/apiResponse.js';

// Clean sanitization helper to strip potentially dangerous characters/scripts
const sanitizeString = (str) => {
  if (typeof str !== 'string') return '';
  return str.replace(/[<>]/g, '').trim();
};

export const validateContactInput = (req, res, next) => {
  const { name, phone, email, company, service, message, type } = req.body;
  const errors = [];

  // Required Field Checks
  if (!name || !name.trim() || name.trim().length < 2) {
    errors.push({ field: 'name', message: 'Please provide your full name (at least 2 characters).' });
  }

  // Phone Validation - Strictly 10 digits
  let cleanedPhone = (phone || '').toString().trim().replace(/[\s\-\(\)]/g, '');
  if (cleanedPhone.startsWith('+91')) {
    cleanedPhone = cleanedPhone.slice(3);
  } else if (cleanedPhone.startsWith('91') && cleanedPhone.length === 12) {
    cleanedPhone = cleanedPhone.slice(2);
  } else if (cleanedPhone.startsWith('+')) {
    cleanedPhone = cleanedPhone.slice(1);
  }

  if (!phone || !phone.toString().trim()) {
    errors.push({ field: 'phone', message: 'Phone number is required.' });
  } else if (cleanedPhone.length !== 10 || !/^\d{10}$/.test(cleanedPhone)) {
    errors.push({ field: 'phone', message: 'Phone number must be exactly 10 digits.' });
  }

  // Email Validation
  const rawEmail = (email || '').trim();
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!rawEmail) {
    errors.push({ field: 'email', message: 'Email address is required.' });
  } else if (!emailRegex.test(rawEmail)) {
    errors.push({ field: 'email', message: 'Please provide a valid email address (e.g. name@company.com).' });
  }

  if (errors.length > 0) {
    return ApiResponse.error(res, errors[0].message, 400, errors);
  }

  // Sanitize inputs before passing to controller
  req.body.name = sanitizeString(name);
  req.body.phone = sanitizeString(phone);
  req.body.email = sanitizeString(email).toLowerCase();
  req.body.company = sanitizeString(company);
  req.body.service = sanitizeString(service) || 'General Inquiry';
  req.body.message = sanitizeString(message);
  req.body.type = ['consultation', 'contact'].includes(type) ? type : 'contact';

  next();
};
