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

  // Phone Validation
  const rawPhone = (phone || '').trim();
  const cleanedPhone = rawPhone.replace(/[\s\-\(\)]/g, '');
  const phoneDigits = cleanedPhone.replace(/\D/g, '');

  if (!rawPhone) {
    errors.push({ field: 'phone', message: 'Phone number is required.' });
  } else if (phoneDigits.length < 10) {
    errors.push({ field: 'phone', message: 'Phone number must have at least 10 digits.' });
  } else if (phoneDigits.length > 15) {
    errors.push({ field: 'phone', message: 'Phone number cannot exceed 15 digits.' });
  } else if (!/^(\+?[0-9]{10,15})$/.test(cleanedPhone)) {
    errors.push({ field: 'phone', message: 'Please provide a valid phone number (10 to 15 digits).' });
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
