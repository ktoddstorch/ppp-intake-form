// Configuration - Replace with your Google Apps Script Web App URL
const GOOGLE_SCRIPT_URL = 'https://script.google.com/macros/s/AKfycbyUA-EFrKYaUucBOWzlStmohnTRTiVQEDlUC66z-mTO2rG-6yuzba6ZjXnJDAOolMiu/exec';

// DOM Elements
const form = document.getElementById('intakeForm');
const submitBtn = document.getElementById('submitBtn');
const formMessage = document.getElementById('formMessage');
const successMessage = document.getElementById('successMessage');
const trackingExperienceSelect = document.getElementById('trackingExperience');
const trackingMethodGroup = document.getElementById('trackingMethodGroup');

// Show/hide tracking method based on tracking experience
trackingExperienceSelect.addEventListener('change', function() {
    if (this.value === 'Yes, extensively' || this.value === 'Yes, occasionally') {
        trackingMethodGroup.style.display = 'block';
    } else {
        trackingMethodGroup.style.display = 'none';
        // Uncheck all tracking method checkboxes
        const checkboxes = trackingMethodGroup.querySelectorAll('input[type="checkbox"]');
        checkboxes.forEach(cb => cb.checked = false);
    }
});

// Validate problem shots (max 2 selections)
function validateProblemShots() {
    const checkboxes = document.querySelectorAll('input[name="problemShots"]:checked');
    const errorDiv = document.getElementById('problemShotsError');
    
    if (checkboxes.length === 0) {
        errorDiv.textContent = 'Please select at least 1 shot';
        errorDiv.classList.add('show');
        return false;
    } else if (checkboxes.length > 2) {
        errorDiv.textContent = 'Please select only 1-2 shots (maximum 2)';
        errorDiv.classList.add('show');
        return false;
    } else {
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
        return true;
    }
}

// Validate goals (at least 1 selection)
function validateGoals() {
    const checkboxes = document.querySelectorAll('input[name="goals"]:checked');
    const errorDiv = document.getElementById('goalsError');
    
    if (checkboxes.length === 0) {
        errorDiv.textContent = 'Please select at least one goal';
        errorDiv.classList.add('show');
        return false;
    } else {
        errorDiv.textContent = '';
        errorDiv.classList.remove('show');
        return true;
    }
}

// Add real-time validation for problem shots
document.querySelectorAll('input[name="problemShots"]').forEach(checkbox => {
    checkbox.addEventListener('change', validateProblemShots);
});

// Add real-time validation for goals
document.querySelectorAll('input[name="goals"]').forEach(checkbox => {
    checkbox.addEventListener('change', validateGoals);
});

// Collect form data
function collectFormData() {
    const formData = {
        timestamp: new Date().toISOString(),
        fullName: document.getElementById('fullName').value,
        email: document.getElementById('email').value,
        mobile: document.getElementById('mobile').value,
        skillLevel: document.getElementById('skillLevel').value,
        yearsPlaying: document.getElementById('yearsPlaying').value,
        dominantHand: document.getElementById('dominantHand').value,
        playingStyle: document.getElementById('playingStyle').value,
        gamesPerWeek: document.getElementById('gamesPerWeek').value,
        playEnvironment: document.getElementById('playEnvironment').value,
        partnerType: document.getElementById('partnerType').value,
        partnerSkill: document.getElementById('partnerSkill').value,
        motivation: document.getElementById('motivation').value,
        mainIssues: document.getElementById('mainIssues').value,
        problemShots: Array.from(document.querySelectorAll('input[name="problemShots"]:checked'))
            .map(cb => cb.value).join(', '),
        biggestFrustration: document.getElementById('biggestFrustration').value,
        goals: Array.from(document.querySelectorAll('input[name="goals"]:checked'))
            .map(cb => cb.value).join(', '),
        practiceTime: document.getElementById('practiceTime').value,
        preferredFormat: document.getElementById('preferredFormat').value,
        trackingExperience: document.getElementById('trackingExperience').value,
        trackingMethod: Array.from(document.querySelectorAll('input[name="trackingMethod"]:checked'))
            .map(cb => cb.value).join(', ')
    };
    
    return formData;
}

// Show message
function showMessage(message, type) {
    formMessage.textContent = message;
    formMessage.className = `form-message show ${type}`;
    formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Hide message
function hideMessage() {
    formMessage.className = 'form-message';
}

// Submit form
async function submitForm(formData) {
    try {
        const response = await fetch(GOOGLE_SCRIPT_URL, {
            method: 'POST',
            mode: 'no-cors', // Important for Google Apps Script
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(formData)
        });
        
        // Note: With no-cors mode, we can't read the response
        // We'll assume success if no error is thrown
        return { success: true };
    } catch (error) {
        console.error('Error submitting form:', error);
        return { success: false, error: error.message };
    }
}

// Handle form submission
form.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    // Validate custom fields
    const problemShotsValid = validateProblemShots();
    const goalsValid = validateGoals();
    
    if (!problemShotsValid || !goalsValid) {
        showMessage('Please fix the errors above before submitting', 'error');
        return;
    }
    
    // Check if Google Script URL is configured
    if (GOOGLE_SCRIPT_URL === 'YOUR_GOOGLE_APPS_SCRIPT_URL_HERE') {
        showMessage('Form is not yet configured. Please set up the Google Apps Script URL.', 'error');
        return;
    }
    
    // Disable submit button and show loading state
    submitBtn.disabled = true;
    submitBtn.classList.add('loading');
    submitBtn.textContent = 'Submitting...';
    hideMessage();
    
    // Collect and submit form data
    const formData = collectFormData();
    const result = await submitForm(formData);
    
    // Handle result
    if (result.success) {
        // Hide form and show success message
        form.style.display = 'none';
        successMessage.style.display = 'block';
        window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
        // Show error message
        showMessage('There was an error submitting your form. Please try again or contact support.', 'error');
        submitBtn.disabled = false;
        submitBtn.classList.remove('loading');
        submitBtn.textContent = 'Submit My Information';
    }
});

// Smooth scrolling for better UX
document.querySelectorAll('input, select, textarea').forEach(element => {
    element.addEventListener('invalid', function(e) {
        e.preventDefault();
        this.scrollIntoView({ behavior: 'smooth', block: 'center' });
        this.focus();
    });
});
