const state = {
  patients: [],
  medicines: [],
  prescriptions: [],
  dosePlans: [],
};

function loadState() {
  const saved = localStorage.getItem('doctorPortalState');
  if (!saved) {
    return { patients: [], medicines: [] };
  }
  try {
    const parsed = JSON.parse(saved);
    return {
      patients: Array.isArray(parsed.patients) ? parsed.patients : [],
      medicines: Array.isArray(parsed.medicines) ? parsed.medicines : [],
    };
  } catch {
    return { patients: [], medicines: [] };
  }
}

function saveState() {
  localStorage.setItem('doctorPortalState', JSON.stringify({
    patients: state.patients,
    medicines: state.medicines,
  }));
}

const elements = {
  patientList: document.getElementById('patientList'),
  patientCount: document.getElementById('patientCount'),
  medicineCount: document.getElementById('medicineCount'),
  showHomeBtn: document.getElementById('showHomeBtn'),
  showPatientsBtn: document.getElementById('showPatientsBtn'),
  showAppointmentsBtn: document.getElementById('showAppointmentsBtn'),
  showNewVisitBtn: document.getElementById('showNewVisitBtn'),
  heroSection: document.getElementById('heroSection'),
  heroStartBtn: document.getElementById('heroStartBtn'),
  patientFolderSection: document.getElementById('patientFolderSection'),
  newVisitSection: document.getElementById('newVisitSection'),
  newPatientBtn: document.getElementById('newPatientBtn'),
  patientSearch: document.getElementById('patientSearch'),
  patientName: document.getElementById('patientName'),
  patientId: document.getElementById('patientId'),
  patientAge: document.getElementById('patientAge'),
  patientGender: document.getElementById('patientGender'),
  patientWeight: document.getElementById('patientWeight'),
  patientHeight: document.getElementById('patientHeight'),
  patientPulse: document.getElementById('patientPulse'),
  patientTemp: document.getElementById('patientTemp'),
  patientBp: document.getElementById('patientBp'),
  patientO2: document.getElementById('patientO2'),
  patientHistory: document.getElementById('patientHistory'),
  patientFindings: document.getElementById('patientFindings'),
  existingPatientPanel: document.getElementById('existingPatientPanel'),
  existingPatientName: document.getElementById('existingPatientName'),
  existingPatientVisits: document.getElementById('existingPatientVisits'),
  openPreviousReportsBtn: document.getElementById('openPreviousReportsBtn'),
  appointmentSection: document.getElementById('appointmentsSection'),
  appointmentDate: document.getElementById('appointmentDate'),
  appointmentList: document.getElementById('appointmentList'),
  followUpList: document.getElementById('followUpList'),
  followUpTime: document.getElementById('followUpTime'),
  medicineInput: document.getElementById('medicineInput'),
  medicineMatchList: document.getElementById('medicineMatchList'),
  medicineSearch: document.getElementById('medicineSearch'),
  resetDoseFormBtn: document.getElementById('resetDoseFormBtn'),
  doseSearch: document.getElementById('doseSearch'),
  saveMedicineBtn: document.getElementById('saveMedicineBtn'),
  addMedicineBtn: document.getElementById('addMedicineBtn'),
  medicineTags: document.getElementById('medicineTags'),
  prescriptionList: document.getElementById('prescriptionList'),
  doseMedicineSelect: document.getElementById('doseMedicineSelect'),
  doseMorning: document.getElementById('doseMorning'),
  doseAfternoon: document.getElementById('doseAfternoon'),
  doseEvening: document.getElementById('doseEvening'),
  doseNight: document.getElementById('doseNight'),
  doseMealTiming: document.getElementById('doseMealTiming'),
  doseInstructions: document.getElementById('doseInstructions'),
  saveDoseBtn: document.getElementById('saveDoseBtn'),
  doseList: document.getElementById('doseList'),
  testSuggestions: document.getElementById('testSuggestions'),
  followUpRequired: document.getElementById('followUpRequired'),
  followUpDate: document.getElementById('followUpDate'),
  followUpTime: document.getElementById('followUpTime'),
  followUpPreset: document.getElementById('followUpPreset'),
  saveVisitBtn: document.getElementById('saveVisitBtn'),
  resetVisitBtn: document.getElementById('resetVisitBtn'),
  patientModal: document.getElementById('patientModal'),
  modalDetails: document.getElementById('modalDetails'),
  exportReportBtn: document.getElementById('exportReportBtn'),
  printArea: document.getElementById('printArea'),
  closeModalBtn: document.getElementById('closeModalBtn'),
  installBtn: document.getElementById('installBtn'),
};

function loadAppData() {
  const saved = loadState();
  state.patients = saved.patients;
  state.medicines = saved.medicines;
  renderPatients(elements.patientSearch.value);
  renderMedicines();
  renderDoseList();
  renderPrescription();
  renderAppointments(elements.appointmentDate.value);
  renderFollowUps();
}

function createPatientCard(patient) {
  const li = document.createElement('li');
  li.className = 'patient-card';
  li.innerHTML = `
    <h3>${patient.name}</h3>
    <p>${patient.age ? patient.age + ' years' : ''} ${patient.gender ? '• ' + patient.gender : ''}</p>
    <p>${patient.mrn ? 'MRN: ' + patient.mrn : patient.history ? patient.history.substring(0, 80) + '...' : 'No notes yet'}</p>
    <p>Visits: ${patient.visits.length}</p>
  `;
  li.addEventListener('click', () => showPatientModal(patient));
  return li;
}

function renderPatients(filter = '') {
  const query = filter.toLowerCase();
  elements.patientList.innerHTML = '';
  const filtered = state.patients.filter((patient) => {
    return (
      patient.name.toLowerCase().includes(query) ||
      (patient.mrn && patient.mrn.toLowerCase().includes(query))
    );
  });
  if (filtered.length === 0) {
    elements.patientList.innerHTML = '<li class="patient-card"><p>No patients found. Add a new patient or adjust the search.</p></li>';
  } else {
    filtered.forEach((patient) => {
      elements.patientList.appendChild(createPatientCard(patient));
    });
  }
  elements.patientCount.textContent = state.patients.length;
}

function deleteMedicine(name) {
  state.medicines = state.medicines.filter((medicine) => medicine !== name);
  saveState();
  renderMedicines();
}

function renderMedicines() {
  const query = elements.medicineSearch.value.trim().toLowerCase();
  const filtered = state.medicines.filter((medicine) => medicine.toLowerCase().includes(query));
  elements.medicineTags.innerHTML = '';

  if (filtered.length === 0) {
    elements.medicineTags.innerHTML = '<div class="tag empty">No saved medicines found.</div>';
  } else {
    filtered.forEach((medicine) => {
      const tag = document.createElement('div');
      tag.className = 'tag';

      const label = document.createElement('span');
      label.textContent = medicine;
      label.addEventListener('click', () => {
        elements.medicineInput.value = medicine;
      });

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'tag-delete';
      removeBtn.textContent = '×';
      removeBtn.title = `Delete ${medicine}`;
      removeBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        deleteMedicine(medicine);
      });

      tag.appendChild(label);
      tag.appendChild(removeBtn);
      elements.medicineTags.appendChild(tag);
    });
  }

  elements.medicineCount.textContent = state.medicines.length;
  renderDoseMedicineOptions();
  renderMedicineMatches();
}

function deletePrescriptionItem(name) {
  state.prescriptions = state.prescriptions.filter((item) => item.medicine !== name);
  renderPrescription();
}

function deleteDosePlan(name) {
  state.dosePlans = state.dosePlans.filter((plan) => plan.medicine !== name);
  renderDoseList();
}

function renderPrescription() {
  elements.prescriptionList.innerHTML = '';
  if (state.prescriptions.length === 0) {
    elements.prescriptionList.innerHTML = '<li>Add a medicine to create a prescription.</li>';
    return;
  }
  state.prescriptions.forEach((item) => {
    const li = document.createElement('li');
    li.className = 'prescription-item';
    li.innerHTML = `
      <span>${item.medicine} — ${item.note || 'No instructions'}</span>
      <button type="button" class="prescription-delete">×</button>
    `;
    li.querySelector('.prescription-delete').addEventListener('click', () => {
      deletePrescriptionItem(item.medicine);
    });
    elements.prescriptionList.appendChild(li);
  });
}

function renderDoseList() {
  const query = elements.doseSearch.value.trim().toLowerCase();
  const filtered = state.dosePlans.filter((plan) => plan.medicine.toLowerCase().includes(query));
  elements.doseList.innerHTML = '';
  if (filtered.length === 0) {
    elements.doseList.innerHTML = '<li>No saved doses found.</li>';
    return;
  }
  filtered.forEach((plan) => {
    const li = document.createElement('li');
    li.className = 'dose-plan-item';
    li.innerHTML = `
      <div class="dose-plan-text">
        <strong>${plan.medicine}</strong><br>
        Morning: ${plan.morning || '-'}<br>
        Afternoon: ${plan.afternoon || '-'}<br>
        Evening: ${plan.evening || '-'}<br>
        Night: ${plan.night || '-'}<br>
        Meal timing: ${plan.mealTiming || '-'}<br>
        Instructions: ${plan.instructions || '-'}
      </div>
      <div style="display:flex; gap:10px; align-items:center;">
        <button type="button" class="dose-load">Load</button>
        <button type="button" class="dose-delete">Delete</button>
      </div>
    `;
    li.querySelector('.dose-delete').addEventListener('click', () => {
      deleteDosePlan(plan.medicine);
    });
    li.querySelector('.dose-load').addEventListener('click', () => {
      elements.doseMedicineSelect.value = plan.medicine;
      elements.doseMorning.value = plan.morning || '';
      elements.doseAfternoon.value = plan.afternoon || '';
      elements.doseEvening.value = plan.evening || '';
      elements.doseNight.value = plan.night || '';
      elements.doseMealTiming.value = plan.mealTiming || '';
      elements.doseInstructions.value = plan.instructions || '';
    });
    elements.doseList.appendChild(li);
  });
}

function renderDoseMedicineOptions() {
  elements.doseMedicineSelect.innerHTML = '<option value="">Select medicine</option>';
  const medicines = state.prescriptions.map((item) => item.medicine).filter(Boolean);
  const uniqueMedicines = [...new Set(medicines)];
  if (uniqueMedicines.length === 0) {
    const option = document.createElement('option');
    option.value = '';
    option.textContent = 'Add a prescription first';
    elements.doseMedicineSelect.appendChild(option);
    return;
  }
  uniqueMedicines.forEach((medicine) => {
    const option = document.createElement('option');
    option.value = medicine;
    option.textContent = medicine;
    elements.doseMedicineSelect.appendChild(option);
  });
}

function findExistingPatient(name) {
  if (!name) return null;
  const lookup = name.toLowerCase();
  return state.patients.find((patient) => {
    return (
      patient.name.toLowerCase() === lookup ||
      (patient.mrn && patient.mrn.toLowerCase() === lookup)
    );
  });
}

function updateExistingPatientPanel() {
  const name = elements.patientName.value.trim();
  const patient = findExistingPatient(name);
  if (!patient) {
    elements.existingPatientPanel.classList.add('hidden');
    return;
  }

  elements.existingPatientName.textContent = patient.name;
  elements.existingPatientVisits.textContent = patient.visits.length;
  elements.existingPatientPanel.classList.remove('hidden');
  elements.openPreviousReportsBtn.onclick = () => showPatientModal(patient);

  if (!elements.patientId.value) elements.patientId.value = patient.mrn || '';
  if (!elements.patientAge.value) elements.patientAge.value = patient.age || '';
  if (!elements.patientGender.value) elements.patientGender.value = patient.gender || '';
  if (!elements.patientWeight.value) elements.patientWeight.value = patient.weight || '';
  if (!elements.patientHeight.value) elements.patientHeight.value = patient.height || '';
  if (!elements.patientPulse.value) elements.patientPulse.value = patient.pulse || '';
  if (!elements.patientTemp.value) elements.patientTemp.value = patient.temperature || '';
  if (!elements.patientBp.value) elements.patientBp.value = patient.bp || '';
  if (!elements.patientO2.value) elements.patientO2.value = patient.oxygen || '';
  if (!elements.patientHistory.value) elements.patientHistory.value = patient.history || '';
}

function renderMedicineMatches() {
  const query = elements.medicineInput.value.trim().toLowerCase();
  const matches = query
    ? state.medicines.filter((medicine) => medicine.toLowerCase().includes(query))
    : [];
  elements.medicineMatchList.innerHTML = '';

  if (!query || matches.length === 0) {
    return;
  }

  matches.forEach((medicine) => {
    const item = document.createElement('div');
    item.className = 'match-item';
    item.innerHTML = `
      <span>${medicine}</span>
      <button type="button" class="secondary">Add</button>
    `;
    item.addEventListener('click', () => {
      elements.medicineInput.value = medicine;
      addPrescription();
      renderMedicineMatches();
    });
    elements.medicineMatchList.appendChild(item);
  });
}

let currentModalPatient = null;

function deletePatientVisit(patientId, visitIndex) {
  const confirmed = confirm('Delete this previous visit report?');
  if (!confirmed) return;
  const patient = state.patients.find((item) => item.id === patientId);
  if (!patient) return;
  patient.visits.splice(visitIndex, 1);
  saveState();
  loadAppData();
  if (currentModalPatient && currentModalPatient.id === patientId) {
    currentModalPatient = null;
    closePatientModal();
  }
}

function closePatientModal() {
  elements.patientModal.classList.add('hidden');
  currentModalPatient = null;
}

function showPatientModal(patient) {
  currentModalPatient = patient;
  const visitHistory = patient.visits
    .map((visit, index) => {
      const doses = (visit.dosePlans || []).map((plan) => `<li>${plan.medicine}: ${plan.morning || '-'} / ${plan.afternoon || '-'} / ${plan.evening || '-'} / ${plan.night || '-'} (${plan.mealTiming || 'No timing'}) ${plan.instructions ? '- ' + plan.instructions : ''}</li>`).join('');
      return `
      <div class="visit-row">
        <div>
          <p><strong>Visit ${index + 1}:</strong> ${new Date(visit.date).toLocaleString()}</p>
          <p><strong>Reports:</strong> ${visit.tests || 'None'}</p>
          <p><strong>Follow-up:</strong> ${visit.followUpRequired === 'Yes' ? visit.followUpDate || 'Date not set' : 'No follow-up'}</p>
          <p><strong>Prescription:</strong></p>
          <ul>${visit.prescription.map((item) => `<li>${item.medicine} — ${item.note || 'No note'}</li>`).join('')}</ul>
          <p><strong>Schedule:</strong></p>
          <ul>${doses || '<li>No dosing schedule</li>'}</ul>
        </div>
        <button type="button" class="visit-delete" data-visit-index="${index}">Delete report</button>
      </div>
    `;
    })
    .join('<hr>');

  elements.modalDetails.innerHTML = `
    <p><strong>Name:</strong> ${patient.name}</p>
    <p><strong>MRN:</strong> ${patient.mrn || 'Not set'}</p>
    <p><strong>Age:</strong> ${patient.age || 'Not set'}</p>
    <p><strong>Gender:</strong> ${patient.gender || 'Not specified'}</p>
    <p><strong>Weight:</strong> ${patient.weight || '-'}${patient.height ? ' / Height: ' + patient.height : ''}</p>
    <p><strong>Pulse:</strong> ${patient.pulse || '-'} / <strong>Temp:</strong> ${patient.temperature || '-'} / <strong>BP:</strong> ${patient.bp || '-'} / <strong>O2:</strong> ${patient.oxygen || '-'}</p>
    <p><strong>History:</strong> ${patient.history || 'No history recorded'}</p>
    <hr>
    <h3>Visits & Suggested Labs</h3>
    ${visitHistory || '<p>No visits recorded yet.</p>'}
  `;

  elements.modalDetails.querySelectorAll('.visit-delete').forEach((button) => {
    button.addEventListener('click', () => {
      const index = Number(button.dataset.visitIndex);
      deletePatientVisit(patient.id, index);
    });
  });

  elements.exportReportBtn.disabled = false;
  elements.patientModal.classList.remove('hidden');
}

function preparePrintArea(patient) {
  const latestVisit = patient.visits[0];
  const previousVisits = patient.visits.slice(1);

  const latestVisitHtml = latestVisit
    ? `
      <section class="print-section">
        <h2>Latest Visit</h2>
        <p><strong>Date:</strong> ${new Date(latestVisit.date).toLocaleString()}</p>
        <p><strong>Findings:</strong> ${latestVisit.findings || 'None'}</p>
        <p><strong>Suggested lab tests:</strong> ${latestVisit.tests || 'None'}</p>
        <p><strong>Follow-up:</strong> ${latestVisit.followUpRequired === 'Yes' ? `${latestVisit.followUpDate || 'Date not set'}${latestVisit.followUpTime ? ' at ' + latestVisit.followUpTime : ''}` : 'No follow-up'}</p>
        <h3>Prescription</h3>
        <ul>${latestVisit.prescription.map((item) => `<li>${item.medicine} — ${item.note || 'No note'}</li>`).join('')}</ul>
        <h3>Schedule</h3>
        <ul>${(latestVisit.dosePlans || []).map((plan) => `<li>${plan.medicine}: Morning ${plan.morning || '-'}, Afternoon ${plan.afternoon || '-'}, Evening ${plan.evening || '-'}, Night ${plan.night || '-'} (${plan.mealTiming || 'No timing'}) ${plan.instructions ? '- ' + plan.instructions : ''}</li>`).join('') || '<li>No dosing schedule</li>'}</ul>
      </section>
    `
    : `<section class="print-section"><h2>No visit data available</h2></section>`;

  const previousVisitsHtml = previousVisits.length
    ? previousVisits.map((visit, index) => `
      <section class="print-section">
        <h2>Previous Visit ${index + 1}</h2>
        <p><strong>Date:</strong> ${new Date(visit.date).toLocaleString()}</p>
        <p><strong>Findings:</strong> ${visit.findings || 'None'}</p>
        <p><strong>Suggested lab tests:</strong> ${visit.tests || 'None'}</p>
        <p><strong>Follow-up:</strong> ${visit.followUpRequired === 'Yes' ? `${visit.followUpDate || 'Date not set'}${visit.followUpTime ? ' at ' + visit.followUpTime : ''}` : 'No follow-up'}</p>
        <h3>Prescription</h3>
        <ul>${visit.prescription.map((item) => `<li>${item.medicine} — ${item.note || 'No note'}</li>`).join('')}</ul>
        <h3>Schedule</h3>
        <ul>${(visit.dosePlans || []).map((plan) => `<li>${plan.medicine}: Morning ${plan.morning || '-'}, Afternoon ${plan.afternoon || '-'}, Evening ${plan.evening || '-'}, Night ${plan.night || '-'} (${plan.mealTiming || 'No timing'}) ${plan.instructions ? '- ' + plan.instructions : ''}</li>`).join('') || '<li>No dosing schedule</li>'}</ul>
      </section>
    `).join('')
    : `<section class="print-section"><p>No previous visits.</p></section>`;

  elements.printArea.innerHTML = `
    <div class="print-report">
      <h1>Patient Report</h1>
      <p><strong>Name:</strong> ${patient.name}</p>
      <p><strong>MRN:</strong> ${patient.mrn || 'Not set'}</p>
      <p><strong>Age:</strong> ${patient.age || 'Not set'}</p>
      <p><strong>Gender:</strong> ${patient.gender || 'Not specified'}</p>
      <p><strong>Weight / Height:</strong> ${patient.weight || '-'} / ${patient.height || '-'}</p>
      <p><strong>Pulse / Temp:</strong> ${patient.pulse || '-'} / ${patient.temperature || '-'}</p>
      <p><strong>BP / O2:</strong> ${patient.bp || '-'} / ${patient.oxygen || '-'}</p>
      <p><strong>History:</strong> ${patient.history || 'No history recorded'}</p>
      <hr>
      ${latestVisitHtml}
      <section class="print-section">
        <h2>Previous Visits</h2>
        ${previousVisitsHtml}
      </section>
    </div>
  `;
}

function exportReport() {
  if (!currentModalPatient) {
    alert('Select a patient first to export a report.');
    return;
  }
  preparePrintArea(currentModalPatient);
  window.print();
}

function toggleSections(view = 'home') {
  if (view === 'visit') {
    state.prescriptions = [];
    renderPrescription();
  }
  elements.heroSection.classList.toggle('visible', view === 'home');
  elements.patientFolderSection.classList.toggle('visible', view === 'patients');
  elements.appointmentSection.classList.toggle('visible', view === 'appointments');
  elements.newVisitSection.classList.toggle('visible', view === 'visit');
  elements.showHomeBtn.classList.toggle('active', view === 'home');
  elements.showPatientsBtn.classList.toggle('active', view === 'patients');
  elements.showAppointmentsBtn.classList.toggle('active', view === 'appointments');
  elements.showNewVisitBtn.classList.toggle('active', view === 'visit');
}

function resetForm() {
  elements.patientId.value = '';
  elements.patientName.value = '';
  elements.patientAge.value = '';
  elements.patientGender.value = '';
  elements.patientWeight.value = '';
  elements.patientHeight.value = '';
  elements.patientPulse.value = '';
  elements.patientTemp.value = '';
  elements.patientBp.value = '';
  elements.patientO2.value = '';
  elements.patientHistory.value = '';
  elements.patientFindings.value = '';
  elements.medicineInput.value = '';
  elements.doseMealTiming.value = '';
  elements.doseInstructions.value = '';
  elements.testSuggestions.value = '';
  elements.followUpRequired.value = 'No';
  elements.followUpDate.value = '';
  elements.followUpTime.value = '';
  elements.followUpPreset.value = '';
  elements.doseSearch.value = '';
  elements.existingPatientPanel.classList.add('hidden');
  state.prescriptions = [];
  renderPrescription();
  renderDoseMedicineOptions();
  renderDoseList();
}

function resetDoseForm() {
  elements.doseMedicineSelect.value = '';
  elements.doseMorning.value = '';
  elements.doseAfternoon.value = '';
  elements.doseEvening.value = '';
  elements.doseNight.value = '';
  elements.doseMealTiming.value = '';
  elements.doseInstructions.value = '';
}

function saveMedicine() {
  const medicine = elements.medicineInput.value.trim();
  if (!medicine) return;

  // Load existing from localStorage as the source-of-truth and merge
  let stored = { patients: [], medicines: [] };
  try {
    const raw = localStorage.getItem('doctorPortalState');
    if (raw) stored = JSON.parse(raw);
  } catch (e) {
    // ignore parse errors
  }

  if (!Array.isArray(stored.medicines)) stored.medicines = [];
  if (!stored.medicines.includes(medicine)) {
    stored.medicines.push(medicine);
    stored.medicines.sort((a, b) => a.localeCompare(b));
    // Persist updated list
    try { localStorage.setItem('doctorPortalState', JSON.stringify({ patients: stored.patients || [], medicines: stored.medicines })); } catch (e) {}
  }

  // Keep in-memory state in sync if available
  try {
    if (typeof state !== 'undefined') state.medicines = Array.isArray(stored.medicines) ? stored.medicines : [];
  } catch (e) {}

  elements.medicineInput.value = '';
  renderMedicines();
}

function addPrescription() {
  const medicine = elements.medicineInput.value.trim();
  if (!medicine) return;
  const existing = state.prescriptions.find((item) => item.medicine === medicine);
  if (!existing) {
    state.prescriptions.push({ medicine, note: '' });
  }
  renderPrescription();
}

function saveDosePlan() {
  const medicine = elements.doseMedicineSelect.value;
  if (!medicine) return;
  const plan = {
    medicine,
    morning: elements.doseMorning.value.trim(),
    afternoon: elements.doseAfternoon.value.trim(),
    evening: elements.doseEvening.value.trim(),
    night: elements.doseNight.value.trim(),
    mealTiming: elements.doseMealTiming.value,
    instructions: elements.doseInstructions.value.trim(),
  };
  const existing = state.dosePlans.find((item) => item.medicine === medicine);
  if (existing) {
    Object.assign(existing, plan);
  } else {
    state.dosePlans.unshift(plan);
  }
  renderDoseList();
  resetDoseForm();
}

function renderAppointments(dateValue) {
  const selected = dateValue || elements.appointmentDate.value;
  elements.appointmentList.innerHTML = '';
  const appointments = [];
  state.patients.forEach((patient) => {
    patient.visits.forEach((visit) => {
      if (visit.followUpRequired === 'Yes' && visit.followUpDate === selected) {
        appointments.push({
          patientName: patient.name,
          followUpTime: visit.followUpTime,
          tests: visit.tests,
        });
      }
    });
  });
  if (appointments.length === 0) {
    elements.appointmentList.innerHTML = '<li class="appointment-item"><p>No appointments scheduled for this date.</p></li>';
    return;
  }
  appointments.sort((a, b) => (a.followUpTime || '').localeCompare(b.followUpTime || ''));
  appointments.forEach((appointment) => {
    const li = document.createElement('li');
    li.className = 'appointment-item';
    li.innerHTML = `
      <h4>${appointment.patientName}</h4>
      <p>${appointment.followUpTime ? 'Time: ' + appointment.followUpTime : 'Time not set'}</p>
      <p>Suggested lab tests: ${appointment.tests || 'None'}</p>
    `;
    elements.appointmentList.appendChild(li);
  });
}

function renderFollowUps() {
  elements.followUpList.innerHTML = '';
  const followUps = [];
  state.patients.forEach((patient) => {
    patient.visits.forEach((visit) => {
      if (visit.followUpRequired === 'Yes' && visit.followUpDate) {
        followUps.push({
          patientName: patient.name,
          date: visit.followUpDate,
          time: visit.followUpTime,
          tests: visit.tests,
        });
      }
    });
  });
  if (followUps.length === 0) {
    elements.followUpList.innerHTML = '<li class="appointment-item"><p>No scheduled follow-ups.</p></li>';
    return;
  }
  followUps.sort((a, b) => a.date.localeCompare(b.date) || (a.time || '').localeCompare(b.time || ''));
  followUps.forEach((followUp) => {
    const li = document.createElement('li');
    li.className = 'appointment-item';
    li.innerHTML = `
      <h4>${followUp.patientName}</h4>
      <p>${followUp.date}${followUp.time ? ' at ' + followUp.time : ''}</p>
      <p>Suggested lab tests: ${followUp.tests || 'None'}</p>
    `;
    elements.followUpList.appendChild(li);
  });
}

function saveVisit() {
  const name = elements.patientName.value.trim();
  if (!name) {
    alert('Please enter patient name.');
    return;
  }

  const patient = {
    name,
    mrn: elements.patientId.value.trim(),
    age: elements.patientAge.value.trim(),
    gender: elements.patientGender.value,
    weight: elements.patientWeight.value.trim(),
    height: elements.patientHeight.value.trim(),
    pulse: elements.patientPulse.value.trim(),
    temperature: elements.patientTemp.value.trim(),
    bp: elements.patientBp.value.trim(),
    oxygen: elements.patientO2.value.trim(),
    history: elements.patientHistory.value.trim(),
  };

  const visit = {
    date: new Date().toISOString(),
    findings: elements.patientFindings.value.trim(),
    tests: elements.testSuggestions.value.trim(),
    followUpRequired: elements.followUpRequired.value,
    followUpDate: elements.followUpDate.value,
    followUpTime: elements.followUpTime.value,
    prescription: [...state.prescriptions],
    dosePlans: [...state.dosePlans],
  };

  const existing = findExistingPatient(name);
  let patientEntry;
  if (existing) {
    existing.name = patient.name;
    existing.mrn = patient.mrn;
    existing.age = patient.age;
    existing.gender = patient.gender;
    existing.weight = patient.weight;
    existing.height = patient.height;
    existing.pulse = patient.pulse;
    existing.temperature = patient.temperature;
    existing.bp = patient.bp;
    existing.oxygen = patient.oxygen;
    existing.history = patient.history;
    existing.visits = existing.visits || [];
    patientEntry = existing;
  } else {
    patientEntry = {
      id: patient.mrn || `patient-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      ...patient,
      visits: [],
    };
    state.patients.unshift(patientEntry);
  }

  patientEntry.visits.unshift(visit);
  saveState();
  loadAppData();
  resetForm();
  alert('Patient visit saved. The patient folder and history are updated.');
}

function initialize() {
  loadAppData();
  renderPatients();
  renderMedicines();
  renderMedicineMatches();
  renderDoseList();
  renderPrescription();

  elements.showHomeBtn.addEventListener('click', () => toggleSections('home'));
  elements.showPatientsBtn.addEventListener('click', () => toggleSections('patients'));
  elements.showAppointmentsBtn.addEventListener('click', () => toggleSections('appointments'));
  elements.showNewVisitBtn.addEventListener('click', () => toggleSections('visit'));
  elements.heroStartBtn.addEventListener('click', () => toggleSections('patients'));
  elements.patientSearch.addEventListener('input', (event) => renderPatients(event.target.value));
  elements.patientName.addEventListener('input', updateExistingPatientPanel);
  elements.medicineInput.addEventListener('input', renderMedicineMatches);
  elements.followUpPreset.addEventListener('change', () => {
    const days = Number(elements.followUpPreset.value);
    if (days) {
      const date = new Date();
      date.setDate(date.getDate() + days);
      elements.followUpDate.value = date.toISOString().slice(0, 10);
      elements.followUpRequired.value = 'Yes';
    }
  });
  elements.appointmentDate.addEventListener('change', () => {
    renderAppointments(elements.appointmentDate.value);
  });
  const today = new Date().toISOString().slice(0, 10);
  elements.appointmentDate.value = today;
  renderAppointments(today);
  renderFollowUps();
  elements.newPatientBtn.addEventListener('click', () => toggleSections('visit'));
  elements.medicineSearch.addEventListener('input', renderMedicines);
  elements.doseSearch.addEventListener('input', renderDoseList);
  elements.resetDoseFormBtn.addEventListener('click', resetDoseForm);
  elements.saveMedicineBtn.addEventListener('click', saveMedicine);
  elements.addMedicineBtn.addEventListener('click', addPrescription);
  elements.saveDoseBtn.addEventListener('click', saveDosePlan);
  elements.saveVisitBtn.addEventListener('click', saveVisit);
  elements.exportReportBtn.addEventListener('click', exportReport);
  elements.resetVisitBtn.addEventListener('click', resetForm);
  elements.closeModalBtn.addEventListener('click', closePatientModal);
  elements.patientModal.addEventListener('click', (event) => {
    if (event.target === elements.patientModal) {
      closePatientModal();
    }
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !elements.patientModal.classList.contains('hidden')) {
      closePatientModal();
    }
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      console.warn('Service worker registration failed:', error);
    });
  }

  // PWA install prompt handling
  let deferredPrompt = null;
  if (elements.installBtn) {
    elements.installBtn.style.display = 'none';
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      elements.installBtn.style.display = 'inline-block';
    });

    elements.installBtn.addEventListener('click', async () => {
      if (!deferredPrompt) return;
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') {
        console.log('PWA install accepted');
      } else {
        console.log('PWA install dismissed');
      }
      deferredPrompt = null;
      elements.installBtn.style.display = 'none';
    });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initialize);
} else {
  initialize();
}
