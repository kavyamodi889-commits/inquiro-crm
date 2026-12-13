/**
 * Inquiro - Client-Side Form Validation & AJAX Submission Engine
 * Provides instantaneous visual feedback and secure dual-layer validation
 */

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('inquiryForm');
    if (!form) return;

    const nameInput = document.getElementById('name');
    const emailInput = document.getElementById('email');
    const phoneInput = document.getElementById('phone');
    const serviceInput = document.getElementById('service');
    const messageInput = document.getElementById('message');
    const charCounter = document.getElementById('charCounter');
    const submitBtn = document.getElementById('submitBtn');
    const formCard = document.getElementById('inquiryFormCard');
    const successCard = document.getElementById('inquirySuccessCard');

    // Regex validators
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
    const phoneRegex = /^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{2,4}[-\s\.]?[0-9]{3,6}$/;

    // Field Validator Functions
    function validateName() {
        const val = nameInput.value.trim();
        const feedback = document.getElementById('nameFeedback');
        if (!val) {
            setError(nameInput, feedback, 'Full name is required.');
            return false;
        } else if (val.length < 2) {
            setError(nameInput, feedback, 'Name must be at least 2 characters long.');
            return false;
        } else if (val.length > 150) {
            setError(nameInput, feedback, 'Name cannot exceed 150 characters.');
            return false;
        }
        setSuccess(nameInput, feedback);
        return true;
    }

    function validateEmail() {
        const val = emailInput.value.trim();
        const feedback = document.getElementById('emailFeedback');
        if (!val) {
            setError(emailInput, feedback, 'Email address is required.');
            return false;
        } else if (!emailRegex.test(val)) {
            setError(emailInput, feedback, 'Please enter a valid email address (e.g. name@domain.com).');
            return false;
        }
        setSuccess(emailInput, feedback);
        return true;
    }

    function validatePhone() {
        const val = phoneInput.value.trim();
        const feedback = document.getElementById('phoneFeedback');
        const digitsOnly = val.replace(/\D/g, '');
        if (!val) {
            setError(phoneInput, feedback, 'Phone number is required.');
            return false;
        } else if (digitsOnly.length < 7 || digitsOnly.length > 15) {
            setError(phoneInput, feedback, 'Please provide a valid phone number (7 to 15 digits).');
            return false;
        }
        setSuccess(phoneInput, feedback);
        return true;
    }

    function validateService() {
        const val = serviceInput.value;
        const feedback = document.getElementById('serviceFeedback');
        if (!val || val === '') {
            setError(serviceInput, feedback, 'Please select a relevant service offering.');
            return false;
        }
        setSuccess(serviceInput, feedback);
        return true;
    }

    function validateMessage() {
        const val = messageInput.value.trim();
        const feedback = document.getElementById('messageFeedback');
        updateCharCounter();
        if (!val) {
            setError(messageInput, feedback, 'Message / Project brief is required.');
            return false;
        } else if (val.length < 10) {
            setError(messageInput, feedback, 'Please provide more detail (minimum 10 characters).');
            return false;
        } else if (val.length > 2000) {
            setError(messageInput, feedback, 'Message cannot exceed 2000 characters.');
            return false;
        }
        setSuccess(messageInput, feedback);
        return true;
    }

    function updateCharCounter() {
        if (!charCounter) return;
        const len = messageInput.value.length;
        charCounter.textContent = `${len} / 2000`;
        if (len > 1900) {
            charCounter.classList.add('text-danger');
        } else {
            charCounter.classList.remove('text-danger');
        }
    }

    // Helper: Mark field error
    function setError(input, feedbackEl, message) {
        input.classList.remove('is-valid');
        input.classList.add('is-invalid');
        if (feedbackEl) {
            feedbackEl.textContent = message;
            feedbackEl.style.display = 'block';
        }
    }

    // Helper: Mark field success
    function setSuccess(input, feedbackEl) {
        input.classList.remove('is-invalid');
        input.classList.add('is-valid');
        if (feedbackEl) {
            feedbackEl.textContent = '';
            feedbackEl.style.display = 'none';
        }
    }

    // Realtime event bindings
    nameInput.addEventListener('blur', validateName);
    nameInput.addEventListener('input', () => { if (nameInput.classList.contains('is-invalid')) validateName(); });

    emailInput.addEventListener('blur', validateEmail);
    emailInput.addEventListener('input', () => { if (emailInput.classList.contains('is-invalid')) validateEmail(); });

    phoneInput.addEventListener('blur', validatePhone);
    phoneInput.addEventListener('input', () => { if (phoneInput.classList.contains('is-invalid')) validatePhone(); });

    serviceInput.addEventListener('change', validateService);

    messageInput.addEventListener('input', () => {
        updateCharCounter();
        if (messageInput.classList.contains('is-invalid')) validateMessage();
    });
    messageInput.addEventListener('blur', validateMessage);

    // Form Submission Handler
    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Run full client validation suite
        const isNameValid = validateName();
        const isEmailValid = validateEmail();
        const isPhoneValid = validatePhone();
        const isServiceValid = validateService();
        const isMessageValid = validateMessage();

        if (!isNameValid || !isEmailValid || !isPhoneValid || !isServiceValid || !isMessageValid) {
            // Focus first invalid element
            const firstInvalid = form.querySelector('.is-invalid');
            if (firstInvalid) {
                firstInvalid.focus();
            }
            return;
        }

        // Prevent double submit and show loading spinner
        const spinner = submitBtn.querySelector('.spinner-border');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnIcon = submitBtn.querySelector('.btn-icon');

        submitBtn.disabled = true;
        if (spinner) spinner.classList.remove('d-none');
        if (btnIcon) btnIcon.classList.add('d-none');
        if (btnText) btnText.textContent = 'Submitting Inquiry...';

        try {
            const formData = new FormData(form);

            const response = await fetch('submit-inquiry.php', {
                method: 'POST',
                body: formData,
                headers: {
                    'X-Requested-With': 'XMLHttpRequest',
                    'Accept': 'application/json'
                }
            });

            const result = await response.json();

            if (response.ok && result.success) {
                // Show success view
                if (formCard && successCard) {
                    formCard.classList.add('d-none');
                    successCard.classList.remove('d-none');

                    const clientNameEl = document.getElementById('successClientName');
                    const ticketIdEl = document.getElementById('successTicketId');

                    if (clientNameEl) clientNameEl.textContent = result.data?.name || nameInput.value;
                    if (ticketIdEl) ticketIdEl.textContent = result.data?.ticket_id || '#INQ-RECEIVED';

                    // Smooth scroll to top of card
                    successCard.scrollIntoView({ behavior: 'smooth', block: 'center' });
                } else {
                    alert(result.message || 'Inquiry submitted successfully!');
                    form.reset();
                }
            } else {
                // Handle server rejection or validation feedback
                if (result.data?.errors) {
                    for (const [field, msg] of Object.entries(result.data.errors)) {
                        const input = document.getElementById(field);
                        const feedback = document.getElementById(`${field}Feedback`);
                        if (input && feedback) setError(input, feedback, msg);
                    }
                } else {
                    alert(result.message || 'Failed to submit inquiry. Please try again.');
                }
            }
        } catch (error) {
            console.error('Submission error:', error);
            // If AJAX failed due to network or unexpected response, fallback to standard form submit
            form.submit();
        } finally {
            submitBtn.disabled = false;
            if (spinner) spinner.classList.add('d-none');
            if (btnIcon) btnIcon.classList.remove('d-none');
            if (btnText) btnText.textContent = 'Submit Inquiry';
        }
    });
});

/**
 * Reset inquiry form to submit another request
 */
function resetInquiryForm() {
    const form = document.getElementById('inquiryForm');
    const formCard = document.getElementById('inquiryFormCard');
    const successCard = document.getElementById('inquirySuccessCard');

    if (form) {
        form.reset();
        const inputs = form.querySelectorAll('.form-control, .form-select');
        inputs.forEach(input => {
            input.classList.remove('is-valid', 'is-invalid');
        });
        const counter = document.getElementById('charCounter');
        if (counter) counter.textContent = '0 / 2000';
    }

    if (formCard && successCard) {
        successCard.classList.add('d-none');
        formCard.classList.remove('d-none');
        formCard.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

