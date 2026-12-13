export const AVAILABLE_SERVICES = [
  'Website Development',
  'Web Application Development',
  'Software Development',
  'UI/UX Design',
  'Digital Marketing',
  'Other'
];

/**
 * Validates inquiry form inputs on the client side
 * @param {Object} data 
 * @returns {{ isValid: boolean, errors: Record<string, string> }}
 */
export function validateInquiryForm(data) {
  const errors = {};

  // Name validation
  if (!data.name || !data.name.trim()) {
    errors.name = 'Full name is required.';
  } else if (data.name.trim().length < 2) {
    errors.name = 'Name must be at least 2 characters long.';
  } else if (data.name.trim().length > 100) {
    errors.name = 'Name cannot exceed 100 characters.';
  } else if (!/^[a-zA-Z\s.'-]+$/.test(data.name.trim())) {
    errors.name = 'Name can only contain letters, spaces, dots, and hyphens.';
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!data.email || !data.email.trim()) {
    errors.email = 'Email address is required.';
  } else if (!emailRegex.test(data.email.trim())) {
    errors.email = 'Please provide a valid email address (e.g., name@example.com).';
  } else if (data.email.trim().length > 150) {
    errors.email = 'Email cannot exceed 150 characters.';
  }

  // Phone validation
  const phoneClean = (data.phone || '').replace(/[\s\-\(\)\+\.]/g, '');
  if (!data.phone || !data.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (phoneClean.length < 7 || phoneClean.length > 18 || !/^\d+$/.test(phoneClean)) {
    errors.phone = 'Please provide a valid phone number (7 to 18 digits).';
  }

  // Service validation
  if (!data.service || !data.service.trim()) {
    errors.service = 'Please select a service category.';
  } else if (!AVAILABLE_SERVICES.includes(data.service)) {
    errors.service = 'Please select a valid service from the dropdown.';
  }

  // Message validation
  if (!data.message || !data.message.trim()) {
    errors.message = 'Inquiry details are required.';
  } else if (data.message.trim().length < 10) {
    errors.message = 'Please provide at least 10 characters describing your inquiry.';
  } else if (data.message.trim().length > 2000) {
    errors.message = 'Message cannot exceed 2000 characters.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors
  };
}
