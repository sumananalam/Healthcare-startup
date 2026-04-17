// Data storage
let patients = JSON.parse(localStorage.getItem('patients')) || [];
let doctors = [
    { id: '1', name: 'Dr. Sarah Wilson', available: true },
    { id: '2', name: 'Dr. Michael Chen', available: true },
    { id: '3', name: 'Dr. Emily Brown', available: false }
];
let appointments = JSON.parse(localStorage.getItem('appointments')) || [];

// Save to localStorage
function saveData() {
    localStorage.setItem('patients', JSON.stringify(patients));
    localStorage.setItem('appointments', JSON.stringify(appointments));
}

// Initialize demo data
function initData() {
    if (patients.length === 0) {
        patients.push({
            id: '1',
            fullName: 'John Doe',
            dob: '1985-06-15',
            gender: 'Male',
            contactNumber: '+1234567890',
            emergencyContact: 'Jane Doe - +1987654321',
            bloodGroup: 'O+',
            allergies: 'None',
            chronicConditions: 'Hypertension',
            medications: 'Lisinopril 10mg'
        });
    }
    if (appointments.length === 0) {
        appointments.push({
            id: '1',
            patientId: '1',
            doctorId: '1',
            doctorName: 'Dr. Sarah Wilson',
            patientName: 'John Doe',
            dateTime: '2026-04-20T10:00',
            type: 'General Checkup',
            status: 'scheduled',
            notes: 'Regular checkup'
        });
    }
    saveData();
}

// Portal switching
function showPortal(portal) {
    document.querySelectorAll('.portal').forEach(p => p.classList.remove('active'));
    document.getElementById(`${portal}Portal`).classList.add('active');
    
    document.querySelectorAll('.nav-btn').forEach(btn => btn.classList.remove('active'));
    event.target.classList.add('active');
    
    if (portal === 'doctor') {
        loadDoctorDashboard();
        loadDoctorAppointments();
    } else {
        loadPatientsSelect();
        loadDoctorsSelect();
        loadAppointments();
    }
}

// Tab switching for receptionist
function showTab(tabName) {
    document.querySelectorAll('#receptionistPortal .tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('#receptionistPortal .tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
    
    if (tabName === 'appointmentsList') {
        loadAppointments();
    }
}

// Tab switching for doctor
function showDoctorTab(tabName) {
    document.querySelectorAll('#doctorPortal .tab-content').forEach(tab => tab.classList.remove('active'));
    document.querySelectorAll('#doctorPortal .tab-btn').forEach(btn => btn.classList.remove('active'));
    
    document.getElementById(tabName).classList.add('active');
    event.target.classList.add('active');
}

// Load patients into select dropdown
function loadPatientsSelect() {
    const select = document.getElementById('patientSelect');
    select.innerHTML = '<option value="">Select patient</option>';
    patients.forEach(patient => {
        select.innerHTML += `<option value="${patient.id}">${patient.fullName}</option>`;
    });
}

// Load doctors into select
function loadDoctorsSelect() {
    const select = document.getElementById('doctorSelect');
    const filterSelect = document.getElementById('filterDoctor');
    select.innerHTML = '<option value="">Select doctor</option>';
    filterSelect.innerHTML = '<option value="">All Doctors</option>';
    
    doctors.forEach(doctor => {
        const availabilityText = doctor.available ? '✅ Available' : '❌ Unavailable';
        select.innerHTML += `<option value="${doctor.id}" data-available="${doctor.available}">${doctor.name} - ${availabilityText}</option>`;
        filterSelect.innerHTML += `<option value="${doctor.id}">${doctor.name}</option>`;
    });
    
    // Show availability when doctor selected
    document.getElementById('doctorSelect').addEventListener('change', function() {
        const selected = this.options[this.selectedIndex];
        const isAvailable = selected.getAttribute('data-available') === 'true';
        const availabilitySpan = document.getElementById('availability');
        if (isAvailable) {
            availabilitySpan.innerHTML = '✅ Doctor is available';
            availabilitySpan.style.color = 'green';
        } else {
            availabilitySpan.innerHTML = '❌ Doctor not available at this time';
            availabilitySpan.style.color = 'red';
        }
    });
}

// Save patient
document.getElementById('patientForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const newPatient = {
        id: Date.now().toString(),
        fullName: document.getElementById('fullName').value,
        dob: document.getElementById('dob').value,
        gender: document.getElementById('gender').value,
        contactNumber: document.getElementById('contactNumber').value,
        emergencyContact: document.getElementById('emergencyContact').value,
        bloodGroup: document.getElementById('bloodGroup').value,
        allergies: document.getElementById('allergies').value,
        chronicConditions: document.getElementById('chronicConditions').value,
        medications: document.getElementById('medications').value
    };
    
    patients.push(newPatient);
    saveData();
    alert('Patient saved successfully!');
    this.reset();
    loadPatientsSelect();
    showTab('appointment');
});

// Save appointment
document.getElementById('appointmentForm')?.addEventListener('submit', function(e) {
    e.preventDefault();
    
    const patientId = document.getElementById('patientSelect').value;
    const doctorId = document.getElementById('doctorSelect').value;
    const doctor = doctors.find(d => d.id === doctorId);
    const patient = patients.find(p => p.id === patientId);
    
    if (!patient || !doctor) {
        alert('Please select both patient and doctor');
        return;
    }
    
    const newAppointment = {
        id: Date.now().toString(),
        patientId: patientId,
        patientName: patient.fullName,
        doctorId: doctorId,
        doctorName: doctor.name,
        dateTime: document.getElementById('appointmentDateTime').value,
        type: document.getElementById('appointmentType').value,
        status: 'scheduled',
        notes: document.getElementById('appointmentNotes').value
    };
    
    appointments.push(newAppointment);
    saveData();
    alert('Appointment confirmed successfully!');
    this.reset();
    loadAppointments();
    showTab('appointmentsList');
});

// Load appointments table
function loadAppointments() {
    let filtered = [...appointments];
    
    const filterDate = document.getElementById('filterDate')?.value;
    const filterDoctor = document.getElementById('filterDoctor')?.value;
    const filterStatus = document.getElementById('filterStatus')?.value;
    const searchPatient = document.getElementById('searchPatient')?.value.toLowerCase();
    
    if (filterDate) {
        filtered = filtered.filter(a => a.dateTime.startsWith(filterDate));
    }
    if (filterDoctor) {
        filtered = filtered.filter(a => a.doctorId === filterDoctor);
    }
    if (filterStatus) {
        filtered = filtered.filter(a => a.status === filterStatus);
    }
    if (searchPatient) {
        filtered = filtered.filter(a => a.patientName.toLowerCase().includes(searchPatient));
    }
    
    const container = document.getElementById('appointmentsTable');
    if (filtered.length === 0) {
        container.innerHTML = '<p>No appointments found</p>';
        return;
    }
    
    let html = '<div class="appointments-table"><table><thead><tr>';
    html += '<th>Patient</th><th>Doctor</th><th>Date & Time</th><th>Type</th><th>Status</th><th>Actions</th>';
    html += '</tr></thead><tbody>';
    
    filtered.forEach(apt => {
        html += `<tr>
            <td>${apt.patientName}</td>
            <td>${apt.doctorName}</td>
            <td>${new Date(apt.dateTime).toLocaleString()}</td>
            <td>${apt.type}</td>
            <td><span class="status status-${apt.status}">${apt.status}</span></td>
            <td>
                <button onclick="viewAppointment('${apt.id}')" class="btn-secondary" style="margin-right:5px">👁️ View</button>
                <button onclick="editAppointment('${apt.id}')" class="btn-secondary" style="margin-right:5px">✏️ Edit</button>
                <button onclick="cancelAppointment('${apt.id}')" class="btn-secondary">❌ Cancel</button>
            </td>
        </tr>`;
    });
    
    html += '</tbody></table></div>';
    container.innerHTML = html;
}

// View appointment details
function viewAppointment(id) {
    const apt = appointments.find(a => a.id === id);
    if (apt) {
        const patient = patients.find(p => p.id === apt.patientId);
        showPatientDetails(patient);
    }
}

// Edit appointment
function editAppointment(id) {
    const apt = appointments.find(a => a.id === id);
    const newStatus = prompt('Change status (scheduled/completed/cancelled):', apt.status);
    if (newStatus && ['scheduled', 'completed', 'cancelled'].includes(newStatus)) {
        apt.status = newStatus;
        saveData();
        loadAppointments();
        alert('Appointment updated!');
    }
}

// Cancel appointment
function cancelAppointment(id) {
    if (confirm('Cancel this appointment?')) {
        const apt = appointments.find(a => a.id === id);
        apt.status = 'cancelled';
        saveData();
        loadAppointments();
        alert('Appointment cancelled');
    }
}

// Show patient details modal
function showPatientDetails(patient) {
    if (!patient) return;
    
    const modal = document.getElementById('patientModal');
    const details = document.getElementById('patientDetails');
    
    details.innerHTML = `
        <h2>Patient Details</h2>
        <p><strong>Name:</strong> ${patient.fullName}</p>
        <p><strong>Age/Gender:</strong> ${calculateAge(patient.dob)} / ${patient.gender}</p>
        <p><strong>Contact:</strong> ${patient.contactNumber}</p>
        <p><strong>Emergency Contact:</strong> ${patient.emergencyContact}</p>
        <p><strong>Blood Group:</strong> ${patient.bloodGroup || 'Not specified'}</p>
        <p><strong>Allergies:</strong> ${patient.allergies || 'None'}</p>
        <p><strong>Chronic Conditions:</strong> ${patient.chronicConditions || 'None'}</p>
        <p><strong>Current Medications:</strong> ${patient.medications || 'None'}</p>
        <hr>
        <h3>Clinical Notes</h3>
        <textarea id="clinicalNotes" rows="4" style="width:100%"></textarea>
        <button onclick="addClinicalNote('${patient.id}')" class="btn-primary" style="margin-top:10px">Add Note</button>
    `;
    
    modal.style.display = 'block';
}

// Add clinical note
function addClinicalNote(patientId) {
    const note = document.getElementById('clinicalNotes').value;
    if (note) {
        let notes = JSON.parse(localStorage.getItem(`notes_${patientId}`)) || [];
        notes.push({ date: new Date().toISOString(), note: note });
        localStorage.setItem(`notes_${patientId}`, JSON.stringify(notes));
        alert('Note added successfully!');
        document.getElementById('clinicalNotes').value = '';
    }
}

// Calculate age
function calculateAge(dob) {
    if (!dob) return 'N/A';
    const age = Math.floor((new Date() - new Date(dob)) / (365.25 * 24 * 60 * 60 * 1000));
    return `${age} years`;
}

// Load doctor dashboard
function loadDoctorDashboard() {
    const today = new Date().toISOString().split('T')[0];
    const todayApts = appointments.filter(a => a.dateTime.startsWith(today) && a.status === 'scheduled');
    const weekApts = appointments.filter(a => a.status === 'scheduled');
    
    document.getElementById('todayCount').innerHTML = todayApts.length;
    document.getElementById('weekCount').innerHTML = weekApts.length;
    
    const recentDiv = document.getElementById('recentActivity');
    const recentApts = [...appointments].sort((a,b) => new Date(b.dateTime) - new Date(a.dateTime)).slice(0,5);
    
    recentDiv.innerHTML = recentApts.map(apt => `
        <div class="appointment-card" onclick="showPatientDetails(patients.find(p => p.id === '${apt.patientId}'))">
            <strong>${apt.patientName}</strong> - ${apt.type}<br>
            <small>${new Date(apt.dateTime).toLocaleString()} - ${apt.status}</small>
        </div>
    `).join('');
}

// Load doctor appointments
function loadDoctorAppointments() {
    let filtered = appointments.filter(a => a.status === 'scheduled' || a.status === 'completed');
    
    const filterDate = document.getElementById('docFilterDate')?.value;
    const filterStatus = document.getElementById('docFilterStatus')?.value;
    const searchPatient = document.getElementById('docSearchPatient')?.value.toLowerCase();
    
    if (filterDate) {
        filtered = filtered.filter(a => a.dateTime.startsWith(filterDate));
    }
    if (filterStatus === 'scheduled') {
        filtered = filtered.filter(a => a.status === 'scheduled');
    } else if (filterStatus === 'completed') {
        filtered = filtered.filter(a => a.status === 'completed');
    }
    if (searchPatient) {
        filtered = filtered.filter(a => a.patientName.toLowerCase().includes(searchPatient));
    }
    
    const container = document.getElementById('doctorAppointmentsList');
    if (filtered.length === 0) {
        container.innerHTML = '<p>No appointments found</p>';
        return;
    }
    
    container.innerHTML = filtered.map(apt => `
        <div class="appointment-card" onclick="showPatientDetails(patients.find(p => p.id === '${apt.patientId}'))">
            <div style="display:flex; justify-content:space-between">
                <strong>${apt.patientName}</strong>
                <span class="status status-${apt.status}">${apt.status}</span>
            </div>
            <div>📅 ${new Date(apt.dateTime).toLocaleString()}</div>
            <div>🏥 ${apt.type}</div>
            <div>📝 ${apt.notes || 'No notes'}</div>
        </div>
    `).join('');
}

// Close modal
function closeModal() {
    document.getElementById('patientModal').style.display = 'none';
}

// Initialize everything
initData();
loadPatientsSelect();
loadDoctorsSelect();
loadAppointments();

// Click outside modal to close
window.onclick = function(event) {
    const modal = document.getElementById('patientModal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}