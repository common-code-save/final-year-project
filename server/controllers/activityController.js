const { getPool } = require('../config/database');

const LAST_24H = 'created_at >= NOW() - INTERVAL 24 HOUR';

// @desc    Get recent activities based on user role
// @route   GET /api/activities
// @access  Private
const getRecentActivities = async (req, res) => {
  try {
    const { role } = req.user;
    const limit = parseInt(req.query.limit) || 10;

    let activities = [];

    switch (role) {
      case 'admin':
        activities = await getAdminActivities(limit);
        break;
      case 'receptionist':
        activities = await getReceptionistActivities(limit);
        break;
      case 'pharmacist':
        activities = await getPharmacistActivities(limit);
        break;
      case 'lab_technician':
        activities = await getLabTechnicianActivities(limit);
        break;
      case 'nurse':
        activities = await getNurseActivities(limit);
        break;
      case 'doctor':
        activities = await getDoctorActivities(req.user.id, limit);
        break;
      case 'patient':
        activities = await getPatientActivities(req.user.id, limit);
        break;
      default:
        activities = [];
    }

    res.status(200).json({
      success: true,
      data: { activities }
    });
  } catch (error) {
    console.error('Error fetching activities:', error);
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

async function getAdminActivities(limit) {
  const pool = getPool();
  const activities = [];

  const [users] = await pool.query(`
    SELECT id, first_name, last_name, role, created_at
    FROM users
    WHERE ${LAST_24H}
    ORDER BY created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 3)]);

  users.forEach(u => {
    activities.push({
      action: `New ${u.role} account created: ${u.first_name} ${u.last_name}`,
      timestamp: u.created_at,
      type: 'user_management',
      color: 'violet'
    });
  });

  const [appointments] = await pool.query(`
    SELECT a.id, a.status, a.created_at,
           pu.first_name as patient_first, pu.last_name as patient_last,
           du.first_name as doctor_first, du.last_name as doctor_last
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    LEFT JOIN users pu ON p.user_id = pu.id
    JOIN doctors d ON a.doctor_id = d.id
    LEFT JOIN users du ON d.user_id = du.id
    WHERE a.${LAST_24H}
    ORDER BY a.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 3)]);

  appointments.forEach(a => {
    activities.push({
      action: `Appointment ${a.status}: ${a.patient_first} ${a.patient_last} with Dr. ${a.doctor_last}`,
      timestamp: a.created_at,
      type: 'appointment',
      color: 'blue'
    });
  });

  const [labTests] = await pool.query(`
    SELECT lt.id, lt.test_name, lt.status, lt.created_at,
           pu.first_name as patient_first, pu.last_name as patient_last
    FROM lab_tests lt
    JOIN patients p ON lt.patient_id = p.id
    LEFT JOIN users pu ON p.user_id = pu.id
    WHERE lt.${LAST_24H}
    ORDER BY lt.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 3)]);

  labTests.forEach(lt => {
    activities.push({
      action: `Lab test ${lt.test_name} (${lt.status}) for ${lt.patient_first} ${lt.patient_last}`,
      timestamp: lt.created_at,
      type: 'lab',
      color: 'amber'
    });
  });

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return activities.slice(0, limit);
}

async function getReceptionistActivities(limit) {
  const pool = getPool();
  const activities = [];

  const [patients] = await pool.query(`
    SELECT p.id, p.first_name, p.last_name, p.created_at
    FROM patients p
    WHERE p.${LAST_24H}
    ORDER BY p.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 3)]);

  patients.forEach(p => {
    activities.push({
      action: `Registered new patient: ${p.first_name} ${p.last_name}`,
      timestamp: p.created_at,
      type: 'registration',
      color: 'emerald'
    });
  });

  const [appointments] = await pool.query(`
    SELECT a.id, a.status, a.appointment_date, a.created_at,
           pu.first_name as patient_first, pu.last_name as patient_last,
           du.first_name as doctor_first, du.last_name as doctor_last
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    LEFT JOIN users pu ON p.user_id = pu.id
    JOIN doctors d ON a.doctor_id = d.id
    LEFT JOIN users du ON d.user_id = du.id
    WHERE a.${LAST_24H}
    ORDER BY a.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 3)]);

  appointments.forEach(a => {
    const date = new Date(a.appointment_date).toLocaleDateString();
    activities.push({
      action: `Appointment ${a.status}: ${a.patient_first} ${a.patient_last} with Dr. ${a.doctor_last} on ${date}`,
      timestamp: a.created_at,
      type: 'appointment',
      color: 'blue'
    });
  });

  const [billing] = await pool.query(`
    SELECT b.id, b.bill_number, b.total_amount, b.payment_status, b.created_at,
           p.first_name, p.last_name
    FROM billing b
    JOIN patients p ON b.patient_id = p.id
    WHERE b.${LAST_24H}
    ORDER BY b.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 3)]);

  billing.forEach(b => {
    activities.push({
      action: `Bill ${b.bill_number} (${b.payment_status}): ${b.first_name} ${b.last_name} - ETB ${b.total_amount}`,
      timestamp: b.created_at,
      type: 'billing',
      color: 'teal'
    });
  });

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return activities.slice(0, limit);
}

async function getPharmacistActivities(limit) {
  const pool = getPool();
  const activities = [];

  const [dispensing] = await pool.query(`
    SELECT pd.id, pd.medication_name, pd.quantity_dispensed, pd.status, pd.dispensing_date, pd.created_at,
           p.first_name, p.last_name
    FROM pharmacy_dispensing pd
    JOIN patients p ON pd.patient_id = p.id
    WHERE pd.${LAST_24H}
    ORDER BY pd.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 2)]);

  dispensing.forEach(d => {
    const dateStr = d.dispensing_date
      ? new Date(d.dispensing_date).toLocaleDateString()
      : 'pending';
    activities.push({
      action: `${d.medication_name} (${d.quantity_dispensed} units) ${d.status} for ${d.first_name} ${d.last_name} on ${dateStr}`,
      timestamp: d.created_at,
      type: 'dispensing',
      color: d.status === 'dispensed' ? 'emerald' : d.status === 'partial' ? 'amber' : 'blue'
    });
  });

  const [prescriptions] = await pool.query(`
    SELECT pr.id, pr.medication_name, pr.dosage, pr.status, pr.prescribed_date, pr.created_at,
           p.first_name, p.last_name
    FROM prescriptions pr
    JOIN patients p ON pr.patient_id = p.id
    WHERE pr.${LAST_24H}
    ORDER BY pr.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 2)]);

  prescriptions.forEach(pr => {
    activities.push({
      action: `Prescription ${pr.medication_name} ${pr.dosage} (${pr.status}) for ${pr.first_name} ${pr.last_name}`,
      timestamp: pr.created_at,
      type: 'prescription',
      color: 'sky'
    });
  });

  const [lowStock] = await pool.query(`
    SELECT id, name, stock_quantity, min_stock_level, updated_at as created_at
    FROM medications
    WHERE stock_quantity <= min_stock_level AND is_active = 1
      AND updated_at >= NOW() - INTERVAL 24 HOUR
    ORDER BY stock_quantity ASC
    LIMIT ?
  `, [Math.ceil(limit / 3)]);

  lowStock.forEach(m => {
    activities.push({
      action: `Low stock alert: ${m.name} (${m.stock_quantity} remaining, min: ${m.min_stock_level})`,
      timestamp: m.created_at,
      type: 'alert',
      color: 'amber'
    });
  });

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return activities.slice(0, limit);
}

async function getLabTechnicianActivities(limit) {
  const pool = getPool();
  const activities = [];

  const [labTests] = await pool.query(`
    SELECT lt.id, lt.test_name, lt.test_type, lt.status, lt.ordered_date,
           lt.completed_date, lt.created_at,
           p.first_name, p.last_name
    FROM lab_tests lt
    JOIN patients p ON lt.patient_id = p.id
    WHERE lt.${LAST_24H}
    ORDER BY lt.created_at DESC
    LIMIT ?
  `, [limit]);

  labTests.forEach(lt => {
    let action;
    let color;
    if (lt.status === 'completed') {
      action = `Completed ${lt.test_name} results for ${lt.first_name} ${lt.last_name}`;
      color = 'emerald';
    } else if (lt.status === 'processing') {
      action = `${lt.test_name} in progress for ${lt.first_name} ${lt.last_name}`;
      color = 'amber';
    } else if (lt.status === 'sample_collected') {
      action = `Sample collected for ${lt.test_name}: ${lt.first_name} ${lt.last_name}`;
      color = 'blue';
    } else {
      action = `New lab request: ${lt.test_name} for ${lt.first_name} ${lt.last_name}`;
      color = 'violet';
    }

    activities.push({
      action,
      timestamp: lt.created_at,
      type: 'lab_test',
      color
    });
  });

  return activities;
}

async function getNurseActivities(limit) {
  const pool = getPool();
  const activities = [];

  const [vitals] = await pool.query(`
    SELECT vs.id, vs.blood_pressure_systolic, vs.blood_pressure_diastolic,
           vs.heart_rate, vs.temperature, vs.temperature_unit,
           vs.oxygen_saturation, vs.recorded_at, vs.created_at,
           p.first_name, p.last_name
    FROM vital_signs vs
    JOIN patients p ON vs.patient_id = p.id
    WHERE vs.${LAST_24H}
    ORDER BY vs.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 2)]);

  vitals.forEach(v => {
    const bp = `${v.blood_pressure_systolic}/${v.blood_pressure_diastolic}`;
    const temp = v.temperature ? `${v.temperature}°${v.temperature_unit || 'C'}` : 'N/A';
    const hr = v.heart_rate ? `${v.heart_rate} bpm` : '';
    const o2 = v.oxygen_saturation ? `SpO2: ${v.oxygen_saturation}%` : '';

    activities.push({
      action: `Recorded vitals for ${v.first_name} ${v.last_name}: BP ${bp}, Temp ${temp}${hr ? ', HR ' + hr : ''}${o2 ? ', ' + o2 : ''}`,
      timestamp: v.created_at,
      type: 'vitals',
      color: 'emerald'
    });
  });

  const [records] = await pool.query(`
    SELECT mr.id, mr.record_type, mr.chief_complaint, mr.created_at,
           p.first_name, p.last_name
    FROM medical_records mr
    JOIN patients p ON mr.patient_id = p.id
    WHERE mr.${LAST_24H}
    ORDER BY mr.created_at DESC
    LIMIT ?
  `, [Math.ceil(limit / 2)]);

  records.forEach(r => {
    activities.push({
      action: `${r.record_type} record for ${r.first_name} ${r.last_name}${r.chief_complaint ? ': ' + r.chief_complaint : ''}`,
      timestamp: r.created_at,
      type: 'record',
      color: 'blue'
    });
  });

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return activities.slice(0, limit);
}

async function getDoctorActivities(userId, limit) {
  const pool = getPool();
  const activities = [];

  const [doctorRows] = await pool.query('SELECT id FROM doctors WHERE user_id = ?', [userId]);
  if (doctorRows.length === 0) return activities;

  const doctorId = doctorRows[0].id;

  const [appointments] = await pool.query(`
    SELECT a.id, a.status, a.appointment_date, a.reason, a.created_at,
           p.first_name, p.last_name
    FROM appointments a
    JOIN patients p ON a.patient_id = p.id
    WHERE a.doctor_id = ? AND a.${LAST_24H}
    ORDER BY a.created_at DESC
    LIMIT ?
  `, [doctorId, Math.ceil(limit / 3)]);

  appointments.forEach(a => {
    activities.push({
      action: `Appointment ${a.status}: ${a.first_name} ${a.last_name}${a.reason ? ' - ' + a.reason : ''}`,
      timestamp: a.created_at,
      type: 'appointment',
      color: a.status === 'completed' ? 'emerald' : a.status === 'cancelled' ? 'rose' : 'blue'
    });
  });

  const [diagnoses] = await pool.query(`
    SELECT d.id, d.diagnosis_name, d.status, d.created_at,
           p.first_name, p.last_name
    FROM diagnoses d
    JOIN patients p ON d.patient_id = p.id
    WHERE d.doctor_id = ? AND d.${LAST_24H}
    ORDER BY d.created_at DESC
    LIMIT ?
  `, [doctorId, Math.ceil(limit / 3)]);

  diagnoses.forEach(d => {
    activities.push({
      action: `Diagnosed ${d.diagnosis_name} (${d.status}) for ${d.first_name} ${d.last_name}`,
      timestamp: d.created_at,
      type: 'diagnosis',
      color: 'violet'
    });
  });

  const [prescriptions] = await pool.query(`
    SELECT pr.id, pr.medication_name, pr.dosage, pr.status, pr.created_at,
           p.first_name, p.last_name
    FROM prescriptions pr
    JOIN patients p ON pr.patient_id = p.id
    WHERE pr.doctor_id = ? AND pr.${LAST_24H}
    ORDER BY pr.created_at DESC
    LIMIT ?
  `, [doctorId, Math.ceil(limit / 3)]);

  prescriptions.forEach(pr => {
    activities.push({
      action: `Prescribed ${pr.medication_name} ${pr.dosage} to ${pr.first_name} ${pr.last_name}`,
      timestamp: pr.created_at,
      type: 'prescription',
      color: 'sky'
    });
  });

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return activities.slice(0, limit);
}

async function getPatientActivities(userId, limit) {
  const pool = getPool();
  const activities = [];

  const [patientRows] = await pool.query('SELECT id FROM patients WHERE user_id = ?', [userId]);
  if (patientRows.length === 0) return activities;

  const patientId = patientRows[0].id;

  const [appointments] = await pool.query(`
    SELECT a.id, a.status, a.appointment_date, a.reason, a.created_at,
           du.first_name as doctor_first, du.last_name as doctor_last
    FROM appointments a
    JOIN doctors d ON a.doctor_id = d.id
    LEFT JOIN users du ON d.user_id = du.id
    WHERE a.patient_id = ? AND a.${LAST_24H}
    ORDER BY a.created_at DESC
    LIMIT ?
  `, [patientId, Math.ceil(limit / 3)]);

  appointments.forEach(a => {
    activities.push({
      action: `Appointment ${a.status} with Dr. ${a.doctor_first} ${a.doctor_last}${a.reason ? ' - ' + a.reason : ''}`,
      timestamp: a.created_at,
      type: 'appointment',
      color: a.status === 'completed' ? 'emerald' : a.status === 'cancelled' ? 'rose' : 'blue'
    });
  });

  const [prescriptions] = await pool.query(`
    SELECT pr.id, pr.medication_name, pr.dosage, pr.status, pr.created_at,
           du.first_name as doctor_first, du.last_name as doctor_last
    FROM prescriptions pr
    JOIN doctors d ON pr.doctor_id = d.id
    LEFT JOIN users du ON d.user_id = du.id
    WHERE pr.patient_id = ? AND pr.${LAST_24H}
    ORDER BY pr.created_at DESC
    LIMIT ?
  `, [patientId, Math.ceil(limit / 3)]);

  prescriptions.forEach(pr => {
    activities.push({
      action: `Prescription ${pr.medication_name} ${pr.dosage} (${pr.status}) by Dr. ${pr.doctor_first} ${pr.doctor_last}`,
      timestamp: pr.created_at,
      type: 'prescription',
      color: 'sky'
    });
  });

  const [labTests] = await pool.query(`
    SELECT lt.id, lt.test_name, lt.status, lt.created_at
    FROM lab_tests lt
    WHERE lt.patient_id = ? AND lt.${LAST_24H}
    ORDER BY lt.created_at DESC
    LIMIT ?
  `, [patientId, Math.ceil(limit / 3)]);

  labTests.forEach(lt => {
    activities.push({
      action: `Lab test ${lt.test_name} (${lt.status})`,
      timestamp: lt.created_at,
      type: 'lab_test',
      color: lt.status === 'completed' ? 'emerald' : 'amber'
    });
  });

  activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  return activities.slice(0, limit);
}

module.exports = {
  getRecentActivities
};
