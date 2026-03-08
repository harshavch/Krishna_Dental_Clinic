import _supabase from './supabase-config.js';

// ─── Authentication Guard ───
async function checkAuth() {
    try {
        const { data: { user } } = await _supabase.auth.getUser();
        const localAuth = sessionStorage.getItem('admin_auth');

        if (!user && !localAuth) {
            window.location.href = 'login.html';
            return;
        }

        const emailEl = document.getElementById('admin-user-info');
        if (emailEl) {
            const displayEmail = user ? user.email : 'admin@kdc.com';
            emailEl.textContent = displayEmail;
            const avatar = document.getElementById('avatar-initial');
            if (avatar) avatar.textContent = displayEmail.charAt(0).toUpperCase();
        }
    } catch (err) {
        if (!sessionStorage.getItem('admin_auth')) {
            window.location.href = 'login.html';
        }
    }
}
checkAuth();

window.logout = async () => {
    try { await _supabase.auth.signOut(); } catch (e) { /* ignore */ }
    sessionStorage.removeItem('admin_auth');
    window.location.href = 'login.html';
};

// ─── View Switching ───
window.switchView = (view) => {
    const apptView = document.getElementById('appointments-view');
    const blockedView = document.getElementById('blocked-view');
    const viewTitle = document.getElementById('view-title');

    if (apptView) apptView.style.display = view === 'appointments' ? 'block' : 'none';
    if (blockedView) blockedView.style.display = view === 'blocked' ? 'block' : 'none';

    if (viewTitle) {
        const titleMap = { 'appointments': 'Appointments', 'blocked': 'Closure Management' };
        viewTitle.textContent = titleMap[view] || 'Dashboard';
    }

    document.querySelectorAll('.nav-item').forEach(item => {
        const itemText = item.querySelector('span')?.textContent.toLowerCase() || '';
        item.classList.toggle('active', itemText.includes(view.substring(0, 4)));
    });

    if (view === 'appointments') fetchAppointments();
    else if (view === 'blocked') fetchBlockedDates();
};

// ─── Appointments ───
async function fetchAppointments() {
    const search = document.getElementById('search-patient')?.value;
    const status = document.getElementById('filter-status')?.value;
    const date = document.getElementById('filter-date')?.value;
    const tbody = document.getElementById('appointments-tbody');

    try {
        let query = _supabase.from('appointments').select('*').order('created_at', { ascending: false });

        if (search) {
            query = query.or(`patient_name.ilike.%${search}%,phone.ilike.%${search}%`);
        }
        if (status) query = query.eq('status', status);
        if (date) query = query.eq('appointment_date', date);

        const { data, error } = await query;
        if (error) throw error;

        renderAppointments(data);
        updateStats(data);
    } catch (err) {
        console.error('Error fetching appointments:', err);
        if (tbody) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="5">
                        <div class="empty-wrap">
                            <div style="color: var(--error); margin-bottom: 20px;">
                                <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
                            </div>
                            <div class="empty-text">
                                <h3>Connection Error</h3>
                                <p>${err.message || 'Unable to load appointments. Please check your connection.'}</p>
                            </div>
                        </div>
                    </td>
                </tr>
            `;
        }
    }
}

function renderAppointments(appointments) {
    const tbody = document.getElementById('appointments-tbody');
    if (!tbody) return;

    if (!appointments || !appointments.length) {
        tbody.innerHTML = `
            <tr>
                <td colspan="5">
                    <div class="empty-wrap">
                        <div class="empty-icon" style="color: var(--border);">
                            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
                        </div>
                        <div class="empty-text">
                            <h3>No Appointments Found</h3>
                            <p>All clear! New patient bookings will appear here automatically.</p>
                        </div>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = appointments.map(app => {
        const dateStr = new Date(app.appointment_date).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
        });
        const createdStr = app.created_at ? new Date(app.created_at).toLocaleString('en-IN', {
            day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'
        }) : '';

        return `
            <tr>
                <td>
                    <div class="patient-cell">
                        <span class="patient-name">${app.patient_name}</span>
                        <div class="patient-meta">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                            ${app.reason || 'General Consultation'}
                        </div>
                    </div>
                </td>
                <td>
                    <div style="font-weight: 600; font-size: 0.9rem;">${app.phone}</div>
                    <div style="font-size: 0.8rem; color: var(--text-muted);">${app.email || '-'}</div>
                </td>
                <td>
                    <div style="font-weight: 700; color: var(--accent); font-size: 0.9rem;">${dateStr}</div>
                    <div class="patient-meta" style="font-weight: 600;">
                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                        ${app.appointment_time}
                    </div>
                    ${createdStr ? `<div style="font-size:0.7rem; color:var(--text-muted); margin-top:2px;">Booked: ${createdStr}</div>` : ''}
                </td>
                <td>
                    <span class="badge badge-${app.status}">${app.status}</span>
                </td>
                <td>
                    <div style="display: flex; gap: 8px; flex-wrap: wrap;">
                        ${app.status === 'pending' ? `
                            <button class="btn btn-primary" onclick="updateStatus('${app.id}', 'confirmed')" title="Confirm">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            </button>` : ''}
                        
                        ${app.status !== 'completed' && app.status !== 'cancelled' ? `
                            <button class="btn btn-ghost" onclick="updateStatus('${app.id}', 'completed')" title="Mark Done">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
                            </button>
                            <button class="btn btn-danger" onclick="updateStatus('${app.id}', 'cancelled')" title="Cancel">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                            </button>
                        ` : ''}
                        
                        <button class="btn btn-ghost" onclick="deleteAppointment('${app.id}')" title="Delete" style="color: var(--error);">
                            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

function updateStats(data) {
    const today = new Date().toISOString().split('T')[0];
    const setText = (id, val) => {
        const el = document.getElementById(id);
        if (el) el.textContent = val;
    };

    setText('stat-total', data.length);
    setText('stat-today', data.filter(a => a.appointment_date === today).length);
    setText('stat-pending', data.filter(a => a.status === 'pending').length);
    setText('stat-confirmed', data.filter(a => a.status === 'confirmed').length);
}

// ─── Appointment Actions ───
window.updateStatus = async (id, status) => {
    const { error } = await _supabase.from('appointments').update({ status }).eq('id', id);
    if (error) {
        console.error('Status update error:', error);
        alert('Error: ' + error.message);
    } else {
        fetchAppointments();
    }
};

window.deleteAppointment = async (id) => {
    const ok = confirm('Permanent Delete? This action cannot be undone.');
    if (ok === false) return;

    const { error } = await _supabase.from('appointments').delete().eq('id', id);
    if (error) {
        console.error('Delete error:', error);
        alert('Error: ' + error.message);
    } else {
        fetchAppointments();
    }
};

// ─── Blocked Dates ───
async function fetchBlockedDates() {
    const tbody = document.getElementById('blocked-tbody');
    if (!tbody) return;

    try {
        const { data, error } = await _supabase.from('blocked_dates').select('*').order('blocked_date', { ascending: false });
        if (error) throw error;

        if (!data || !data.length) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="3">
                        <div class="empty-wrap" style="padding: 40px;">
                            <p style="color: var(--secondary); font-weight: 500;">No closures scheduled at this time.</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = data.map(b => `
            <tr>
                <td>
                    <div style="font-weight: 700; color: var(--primary);">${new Date(b.blocked_date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                </td>
                <td style="color: var(--secondary); font-size: 0.9rem;">${b.reason || 'No reason provided'}</td>
                <td>
                    <button class="btn btn-danger" onclick="removeBlockedDate('${b.id}')">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                        Remove
                    </button>
                </td>
            </tr>
        `).join('');
    } catch (err) {
        console.error('Error fetching blocked dates:', err);
        tbody.innerHTML = `<tr><td colspan="3" style="text-align:center; padding: 40px; color: var(--error);">Error: ${err.message || 'Could not load closures.'}</td></tr>`;
    }
}

window.saveClosure = async () => {
    const dateInput = document.getElementById('closure-date');
    const reasonInput = document.getElementById('closure-reason');
    const saveBtn = document.getElementById('confirm-closure-btn');

    const date = dateInput.value;
    const reason = reasonInput.value;

    if (!date) {
        alert('Please select a closure date.');
        return;
    }

    saveBtn.disabled = true;
    saveBtn.textContent = 'Scheduling...';

    const { error } = await _supabase.from('blocked_dates').insert([{ blocked_date: date, reason }]);

    if (error) {
        console.error('Closure error:', error);
        alert('Error: ' + error.message);
        saveBtn.disabled = false;
        saveBtn.textContent = 'Schedule Closure';
        return;
    }

    // Success
    if (typeof window.closeClosureModal === 'function') window.closeClosureModal();
    saveBtn.disabled = false;
    saveBtn.textContent = 'Schedule Closure';
    dateInput.value = '';
    reasonInput.value = '';
    fetchBlockedDates();
};

window.addBlockedDate = () => {
    if (typeof window.openClosureModal === 'function') window.openClosureModal();
};

window.removeBlockedDate = async (id) => {
    const ok = confirm('Re-open this date for bookings?');
    if (ok === false) return;

    const { error } = await _supabase.from('blocked_dates').delete().eq('id', id);
    if (error) {
        console.error('Remove blocked date error:', error);
        alert('Error: ' + error.message);
    } else {
        fetchBlockedDates();
    }
};

// ─── Modal Button Hook ───
document.addEventListener('DOMContentLoaded', () => {
    const confirmBtn = document.getElementById('confirm-closure-btn');
    if (confirmBtn) confirmBtn.onclick = window.saveClosure;
});

// ─── Init ───
fetchAppointments();
window.fetchAppointments = fetchAppointments;
window.fetchBlockedDates = fetchBlockedDates;
