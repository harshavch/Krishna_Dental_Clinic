import _supabase from './supabase-config.js';

document.addEventListener('DOMContentLoaded', () => {
    const apptForm = document.getElementById('appt-form');
    const dateInput = document.getElementById('date');
    const submitBtn = document.getElementById('submit-appt-btn');
    const bookingConfirmation = document.getElementById('booking-confirmation');

    if (!apptForm) return;

    // 1. Fetch Blocked Dates from Supabase
    let blockedDates = [];
    async function loadBlockedDates() {
        try {
            const { data, error } = await _supabase.from('blocked_dates').select('blocked_date');
            if (data) blockedDates = data.map(d => d.blocked_date);
        } catch (e) {
            console.warn('Could not load blocked dates:', e);
        }
    }
    loadBlockedDates();

    // 2. Validate date on change
    dateInput?.addEventListener('change', () => {
        if (blockedDates.includes(dateInput.value)) {
            alert('Sorry, the clinic is closed on this date. Please select another day.');
            dateInput.value = '';
        }
    });

    // 3. Handle Form Submission — saves to Supabase
    apptForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();

        const formData = new FormData(apptForm);
        const apptData = {
            patient_name: formData.get('name'),
            phone: formData.get('phone'),
            email: formData.get('email'),
            appointment_date: formData.get('date'),
            appointment_time: formData.get('time'),
            reason: formData.get('treatment') + (formData.get('message') ? ': ' + formData.get('message') : ''),
            status: 'pending'
        };

        // Final Blocked Date Check
        if (blockedDates.includes(apptData.appointment_date)) {
            alert('This date has just been blocked. Please choose another date.');
            return;
        }

        submitBtn.disabled = true;
        const originalText = submitBtn.textContent;
        submitBtn.innerHTML = `<span class="spinner-small"></span> Booking...`;

        const { error } = await _supabase.from('appointments').insert([apptData]);

        if (error) {
            console.error('Booking error:', error);
            alert('Error booking appointment: ' + error.message);
            submitBtn.disabled = false;
            submitBtn.textContent = originalText;
        } else {
            // Success — show confirmation
            apptForm.style.opacity = '0';
            setTimeout(() => {
                apptForm.style.display = 'none';
                if (bookingConfirmation) {
                    bookingConfirmation.style.opacity = '0';
                    bookingConfirmation.style.display = 'block';
                    requestAnimationFrame(() => {
                        bookingConfirmation.style.transition = 'opacity 0.5s ease';
                        bookingConfirmation.style.opacity = '1';
                    });
                    bookingConfirmation.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 300);

            if (typeof window.showToast === 'function') {
                window.showToast('Your appointment request has been sent successfully.', 'success');
            }
        }
    });
});
