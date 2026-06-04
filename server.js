const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3').verbose();

const app = express();
const port = process.env.PORT || 3000;
const dataDir = path.join(__dirname, 'data');
const dbPath = path.join(dataDir, 'portal.db');

fs.mkdirSync(dataDir, { recursive: true });

const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error('Unable to open database', error);
    process.exit(1);
  }
});

function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (error) {
      if (error) return reject(error);
      resolve(this);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (error, rows) => {
      if (error) return reject(error);
      resolve(rows);
    });
  });
}

function getAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (error, row) => {
      if (error) return reject(error);
      resolve(row);
    });
  });
}

async function initDb() {
  await runAsync(`CREATE TABLE IF NOT EXISTS patients (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    mrn TEXT,
    age TEXT,
    gender TEXT,
    weight TEXT,
    height TEXT,
    pulse TEXT,
    temperature TEXT,
    bp TEXT,
    oxygen TEXT,
    history TEXT
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS visits (
    id TEXT PRIMARY KEY,
    patient_id TEXT NOT NULL,
    date TEXT NOT NULL,
    findings TEXT,
    tests TEXT,
    follow_up_required TEXT,
    follow_up_date TEXT,
    follow_up_time TEXT,
    FOREIGN KEY(patient_id) REFERENCES patients(id)
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS prescriptions (
    id TEXT PRIMARY KEY,
    visit_id TEXT NOT NULL,
    medicine TEXT NOT NULL,
    note TEXT,
    FOREIGN KEY(visit_id) REFERENCES visits(id)
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS dose_plans (
    id TEXT PRIMARY KEY,
    visit_id TEXT NOT NULL,
    medicine TEXT NOT NULL,
    morning TEXT,
    afternoon TEXT,
    evening TEXT,
    night TEXT,
    meal_timing TEXT,
    instructions TEXT,
    FOREIGN KEY(visit_id) REFERENCES visits(id)
  )`);

  await runAsync(`CREATE TABLE IF NOT EXISTS medicines (
    name TEXT PRIMARY KEY
  )`);
}

function generateId(prefix) {
  return `${prefix}-${Date.now()}-${Math.floor(Math.random() * 900 + 100)}`;
}

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

app.get('/api/patients', async (req, res) => {
  const search = (req.query.search || '').trim().toLowerCase();
  const query = search ? `%${search}%` : '%';
  try {
    const patients = await allAsync(`SELECT * FROM patients
      WHERE lower(name) LIKE ? OR lower(mrn) LIKE ?
      ORDER BY rowid DESC`, [query, query]);

    const result = await Promise.all(patients.map(async (patient) => {
      const visits = await allAsync(`SELECT * FROM visits WHERE patient_id = ? ORDER BY date DESC`, [patient.id]);
      const visitDetails = await Promise.all(visits.map(async (visit) => {
        const prescription = await allAsync(`SELECT medicine, note FROM prescriptions WHERE visit_id = ?`, [visit.id]);
        const dosePlans = await allAsync(`SELECT medicine, morning, afternoon, evening, night, meal_timing AS mealTiming, instructions FROM dose_plans WHERE visit_id = ?`, [visit.id]);
        return {
          ...visit,
          prescription,
          dosePlans,
        };
      }));
      return {
        ...patient,
        visits: visitDetails,
      };
    }));

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load patients' });
  }
});

app.get('/api/medicines', async (req, res) => {
  const search = (req.query.search || '').trim().toLowerCase();
  const query = search ? `%${search}%` : '%';
  try {
    const rows = await allAsync(`SELECT name FROM medicines WHERE lower(name) LIKE ? ORDER BY name`, [query]);
    res.json(rows.map((row) => row.name));
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load medicines' });
  }
});

app.post('/api/medicines', async (req, res) => {
  const name = (req.body.name || '').trim();
  if (!name) return res.status(400).json({ error: 'Medicine name is required' });
  try {
    await runAsync(`INSERT OR IGNORE INTO medicines (name) VALUES (?)`, [name]);
    res.json({ name });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save medicine' });
  }
});

app.delete('/api/medicines/:name', async (req, res) => {
  const name = req.params.name;
  if (!name) return res.status(400).json({ error: 'Medicine name is required' });
  try {
    await runAsync(`DELETE FROM medicines WHERE name = ?`, [name]);
    res.json({ deleted: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to delete medicine' });
  }
});

app.post('/api/save-visit', async (req, res) => {
  const patientData = req.body.patient || {};
  const visitData = req.body.visit || {};
  const prescriptions = req.body.prescriptions || [];
  const dosePlans = req.body.dosePlans || [];

  if (!patientData.name) {
    return res.status(400).json({ error: 'Patient name is required' });
  }

  try {
    const existing = await getAsync(`SELECT * FROM patients WHERE lower(name) = ? OR lower(mrn) = ?`, [patientData.name.toLowerCase(), (patientData.mrn || '').toLowerCase()]);
    const patientId = existing ? existing.id : generateId('patient');

    if (existing) {
      await runAsync(`UPDATE patients SET mrn = ?, age = ?, gender = ?, weight = ?, height = ?, pulse = ?, temperature = ?, bp = ?, oxygen = ?, history = ? WHERE id = ?`, [
        patientData.mrn,
        patientData.age,
        patientData.gender,
        patientData.weight,
        patientData.height,
        patientData.pulse,
        patientData.temperature,
        patientData.bp,
        patientData.oxygen,
        patientData.history,
        patientId,
      ]);
    } else {
      await runAsync(`INSERT INTO patients (id, name, mrn, age, gender, weight, height, pulse, temperature, bp, oxygen, history) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
        patientId,
        patientData.name,
        patientData.mrn,
        patientData.age,
        patientData.gender,
        patientData.weight,
        patientData.height,
        patientData.pulse,
        patientData.temperature,
        patientData.bp,
        patientData.oxygen,
        patientData.history,
      ]);
    }

    const visitId = generateId('visit');
    await runAsync(`INSERT INTO visits (id, patient_id, date, findings, tests, follow_up_required, follow_up_date, follow_up_time) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`, [
      visitId,
      patientId,
      visitData.date,
      visitData.findings,
      visitData.tests,
      visitData.followUpRequired,
      visitData.followUpDate,
      visitData.followUpTime,
    ]);

    for (const item of prescriptions) {
      if (!item.medicine) continue;
      await runAsync(`INSERT INTO prescriptions (id, visit_id, medicine, note) VALUES (?, ?, ?, ?)`, [
        generateId('presc'),
        visitId,
        item.medicine,
        item.note || '',
      ]);
      await runAsync(`INSERT OR IGNORE INTO medicines (name) VALUES (?)`, [item.medicine]);
    }

    for (const plan of dosePlans) {
      await runAsync(`INSERT INTO dose_plans (id, visit_id, medicine, morning, afternoon, evening, night, meal_timing, instructions) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`, [
        generateId('dose'),
        visitId,
        plan.medicine,
        plan.morning,
        plan.afternoon,
        plan.evening,
        plan.night,
        plan.mealTiming,
        plan.instructions,
      ]);
    }

    const patient = await getAsync(`SELECT * FROM patients WHERE id = ?`, [patientId]);
    res.json({ patient, saved: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to save visit' });
  }
});

app.get('/api/appointments', async (req, res) => {
  const selectedDate = req.query.date || '';
  try {
    const rows = await allAsync(`SELECT patients.name AS patientName, visits.follow_up_time AS followUpTime, visits.tests AS tests FROM visits JOIN patients ON visits.patient_id = patients.id WHERE visits.follow_up_required = 'Yes' AND visits.follow_up_date = ? ORDER BY visits.follow_up_time`, [selectedDate]);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load appointments' });
  }
});

app.get('/api/followups', async (req, res) => {
  try {
    const rows = await allAsync(`SELECT patients.name AS patientName, visits.follow_up_date AS date, visits.follow_up_time AS time, visits.tests AS tests FROM visits JOIN patients ON visits.patient_id = patients.id WHERE visits.follow_up_required = 'Yes' ORDER BY visits.follow_up_date, visits.follow_up_time`);
    res.json(rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to load follow-ups' });
  }
});

app.delete('/api/patients/:patientId/visits/:visitIndex', async (req, res) => {
  const { patientId, visitIndex } = req.params;
  const index = Number(visitIndex);

  try {
    const visits = await allAsync(`SELECT * FROM visits WHERE patient_id = ? ORDER BY date DESC`, [patientId]);
    if (index < 0 || index >= visits.length) {
      return res.status(404).json({ error: 'Visit not found' });
    }

    const visit = visits[index];
    await runAsync(`DELETE FROM prescriptions WHERE visit_id = ?`, [visit.id]);
    await runAsync(`DELETE FROM dose_plans WHERE visit_id = ?`, [visit.id]);
    await runAsync(`DELETE FROM visits WHERE id = ?`, [visit.id]);
    res.json({ deleted: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Could not delete visit' });
  }
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

initDb().then(() => {
  app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
  });
}).catch((error) => {
  console.error('Unable to initialize database', error);
  process.exit(1);
});
