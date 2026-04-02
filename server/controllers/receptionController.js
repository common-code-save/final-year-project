const { validationResult } = require('express-validator');
const bcrypt = require('bcrypt');
const Patient = require('../models/patientModel');
const User = require('../models/userModel');
const Appointment = require('../models/appointmentModel');
const PatientQueue = require('../models/patientQueueModel');
const Billing = require('../models/billingModel');
const Doctor = require('../models/doctorModel');
const { getPool } = require('../config/database');
const notify = require('../utils/notify');

// ==================== STUDENT REGISTRATION ====================

const registerPatient = async (req, res) => {
    try {
        const { first_name, last_name, age, gender, campus, department, dorm_no, block_no, phone, email, student_id, username, password, doctor_id } = req.body;

        if (!first_name || !last_name || !gender || !phone || !student_id || !username || !password) {
            return res.status(400).json({
                success: false,
                message: 'First name, last name, gender, phone, student ID, username, and password are required'
            });
        }

        // Validate Student ID format: must start with GUR/
        if (!student_id.startsWith('GUR/')) {
            return res.status(400).json({
                success: false,
                message: 'Student ID must follow the format GUR/...'
            });
        }

        // Check Student ID uniqueness
        const existingStudent = await Patient.findOne({ student_id });
        if (existingStudent) {
            return res.status(400).json({
                success: false,
                message: 'A student with this Student ID already exists'
            });
        }

        // Check username uniqueness
        const existingUser = await User.findByUsername(username);
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'This username is already taken'
            });
        }

        // Auto-generate MRN
        const pool = getPool();
        const [mrnRows] = await pool.query('SELECT MAX(id) as maxId FROM patients');
        const mrn = `MRN${String((mrnRows[0].maxId || 0) + 1).padStart(5, '0')}`;

        // Create user account for the student
        const user = await User.create({
            email: email || `${username}@university.edu`,
            username,
            password,
            first_name,
            last_name,
            role: 'patient',
            phone,
            gender,
            is_active: true,
            approval_status: 'approved'
        });

        // Create patient record
        const patient = await Patient.create({
            user_id: user._id,
            mrn,
            first_name,
            last_name,
            age: age ? parseInt(age) : null,
            gender,
            campus,
            department,
            dorm_no,
            block_no,
            phone,
            email,
            student_id
        });

        let appointment = null;
        let doctorUserId = null;

        // If doctor is assigned, create appointment and send notifications
        if (doctor_id) {
            const appointmentDate = new Date();
            appointmentDate.setMinutes(appointmentDate.getMinutes() + 15);

            appointment = await Appointment.create({
                patient_id: patient._id,
                doctor_id,
                appointment_date: appointmentDate,
                status: 'scheduled',
                reason: 'General Consultation',
                notes: 'New patient visit'
            });

            // Get doctor user_id for targeted notification
            const doctor = await Doctor.findById(doctor_id);
            if (doctor) {
                doctorUserId = doctor.user_id;
                const doctorWithUser = await Doctor.findByIdWithUser(doctor_id);
                const doctorName = doctorWithUser ? `${doctorWithUser.user_id.first_name} ${doctorWithUser.user_id.last_name}` : 'Doctor';
                const patientFullName = `${first_name} ${last_name}`;

                // Simultaneously notify doctor and nurse
                try {
                    await notify.doctorAndNurseNotified(
                        appointment._id,
                        patientFullName,
                        doctorName,
                        doctorUserId,
                        patient._id
                    );
                } catch (e) { console.log('Notification failed:', e.message); }
            }
        }

        res.status(201).json({
            success: true,
            message: doctor_id ? 'Student registered and doctor assigned successfully' : 'Student registered successfully',
            data: { patient, appointment }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getPatients = async (req, res) => {
    try {
        const { page = 1, limit = 20, search = '' } = req.query;
        const result = await Patient.getAll(parseInt(page), parseInt(limit), search);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updatePatient = async (req, res) => {
    try {
        const { first_name, last_name, age, gender, campus, department, dorm_no, block_no, phone, email, student_id } = req.body;

        const updateData = {};
        if (first_name !== undefined) updateData.first_name = first_name;
        if (last_name !== undefined) updateData.last_name = last_name;
        if (age !== undefined) updateData.age = age ? parseInt(age) : null;
        if (gender !== undefined) updateData.gender = gender;
        if (campus !== undefined) updateData.campus = campus;
        if (department !== undefined) updateData.department = department;
        if (dorm_no !== undefined) updateData.dorm_no = dorm_no;
        if (block_no !== undefined) updateData.block_no = block_no;
        if (phone !== undefined) updateData.phone = phone;
        if (email !== undefined) updateData.email = email;
        if (student_id !== undefined) {
            // Validate Student ID format
            if (student_id && !student_id.startsWith('GUR/')) {
                return res.status(400).json({
                    success: false,
                    message: 'Student ID must follow the format GUR/...'
                });
            }
            // Check uniqueness (excluding current patient)
            if (student_id) {
                const pool = getPool();
                const [existing] = await pool.query('SELECT id FROM patients WHERE student_id = ? AND id != ?', [student_id, req.params.id]);
                if (existing.length > 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'A student with this Student ID already exists'
                    });
                }
            }
            updateData.student_id = student_id;
        }

        await Patient.findByIdAndUpdate(req.params.id, updateData);
        const patient = await Patient.findById(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Student updated successfully',
            data: { patient }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==================== APPOINTMENT MANAGEMENT ====================

const createAppointment = async (req, res) => {
    try {
        const { patient_id, doctor_id, appointment_date, reason, notes } = req.body;

        if (!patient_id || !doctor_id || !appointment_date) {
            return res.status(400).json({
                success: false,
                message: 'Patient, doctor, and appointment date are required'
            });
        }

        const isAvailable = await Appointment.checkDoctorAvailability(doctor_id, appointment_date);
        if (!isAvailable) {
            return res.status(400).json({
                success: false,
                message: 'Doctor is not available at this time slot'
            });
        }

        const appointment = await Appointment.create({
            patient_id,
            doctor_id,
            appointment_date,
            status: 'scheduled',
            reason,
            notes
        });

        const populated = await Appointment.findByIdPopulated(appointment._id);

        // Send notification to patient
        try {
            const dateStr = new Date(appointment_date).toLocaleDateString();
            const doctorName = populated?.doctor_name || `Doctor #${doctor_id}`;
            const patient = await Patient.findById(patient_id);
            const patientUserId = patient ? patient.user_id : null;
            if (patientUserId) {
                await notify.newAppointment(appointment._id, 'Patient', doctorName, dateStr, patientUserId);
            }
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(201).json({
            success: true,
            message: 'Appointment booked successfully',
            data: { appointment: populated }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getAppointments = async (req, res) => {
    try {
        const { page = 1, limit = 20, status, date } = req.query;
        const result = await Appointment.getAll(parseInt(page), parseInt(limit), status, date);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateAppointment = async (req, res) => {
    try {
        const { status, appointment_date, reason, notes } = req.body;

        const updateData = {};
        if (status !== undefined) updateData.status = status;
        if (appointment_date !== undefined) updateData.appointment_date = appointment_date;
        if (reason !== undefined) updateData.reason = reason;
        if (notes !== undefined) updateData.notes = notes;

        await Appointment.findByIdAndUpdate(req.params.id, updateData);
        const appointment = await Appointment.findByIdPopulated(req.params.id);

        // Send notification to patient on status change
        try {
            if (status) {
                const patient = await Patient.findById(appointment.patient_id);
                const patientUserId = patient ? patient.user_id : null;
                if (patientUserId) {
                    await notify.appointmentUpdated(req.params.id, 'Patient', status, patientUserId);
                }
            }
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Appointment updated successfully',
            data: { appointment }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const cancelAppointment = async (req, res) => {
    try {
        await Appointment.findByIdAndUpdate(req.params.id, { status: 'cancelled' });

        // Send notification to patient on cancellation
        try {
            const appointment = await Appointment.findByIdPopulated(req.params.id);
            if (appointment) {
                const patient = await Patient.findById(appointment.patient_id);
                const patientUserId = patient ? patient.user_id : null;
                if (patientUserId) {
                    await notify.appointmentUpdated(req.params.id, 'Patient', 'cancelled', patientUserId);
                }
            }
        } catch (e) { console.log('Notification failed:', e.message); }

        res.status(200).json({
            success: true,
            message: 'Appointment cancelled successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctorAvailability = async (req, res) => {
    try {
        const { date } = req.query;
        const doctors = await Doctor.getAll(1, 100);

        const slots = [];
        const startHour = 8;
        const endHour = 17;

        for (const doctor of doctors.doctors) {
            const doctorSlots = [];
            for (let hour = startHour; hour < endHour; hour++) {
                const slotTime = `${date} ${String(hour).padStart(2, '0')}:00:00`;
                const isAvailable = await Appointment.checkDoctorAvailability(doctor._id, slotTime);
                doctorSlots.push({
                    time: `${String(hour).padStart(2, '0')}:00`,
                    available: isAvailable
                });
            }
            slots.push({
                doctor: {
                    _id: doctor._id,
                    name: doctor.user_id ? `${doctor.user_id.first_name} ${doctor.user_id.last_name}` : 'Doctor',
                    specialization: doctor.specialization
                },
                slots: doctorSlots
            });
        }

        res.status(200).json({
            success: true,
            data: { availability: slots }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==================== CHECK-IN & QUEUE ====================

const checkInPatient = async (req, res) => {
    try {
        const { patient_id, doctor_id, appointment_id, priority, notes } = req.body;

        if (!patient_id) {
            return res.status(400).json({
                success: false,
                message: 'Patient ID is required'
            });
        }

        if (appointment_id) {
            await Appointment.findByIdAndUpdate(appointment_id, { status: 'confirmed' });
        }

        const queue = await PatientQueue.create({
            patient_id,
            doctor_id: doctor_id || null,
            appointment_id: appointment_id || null,
            priority: priority || 'normal',
            status: 'waiting',
            notes,
            created_by: req.user._id
        });

        const queueList = await PatientQueue.getTodayQueue();

        res.status(201).json({
            success: true,
            message: 'Patient checked in successfully',
            data: { queue, queueList }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getQueue = async (req, res) => {
    try {
        const { status, priority } = req.query;
        const queue = await PatientQueue.getTodayQueue(status, priority);
        const stats = await PatientQueue.getTodayStats();

        res.status(200).json({
            success: true,
            data: { queue, stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updateQueueStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const updateData = { status };

        if (status === 'in_progress') {
            updateData.called_time = new Date();
        } else if (status === 'completed') {
            updateData.completed_time = new Date();
        }

        await PatientQueue.findByIdAndUpdate(req.params.id, updateData);

        res.status(200).json({
            success: true,
            message: 'Queue status updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const updatePatientCheckInStatus = async (req, res) => {
    try {
        const { appointment_id, status } = req.body;

        if (appointment_id) {
            const statusMap = {
                'waiting': 'confirmed',
                'in_progress': 'confirmed',
                'completed': 'completed'
            };
            await Appointment.findByIdAndUpdate(appointment_id, { status: statusMap[status] || status });
        }

        await PatientQueue.findByIdAndUpdate(req.params.id, { status });

        res.status(200).json({
            success: true,
            message: 'Patient status updated successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==================== BILLING ====================

const createBill = async (req, res) => {
    try {
        const { patient_id, appointment_id, service_description, amount, discount, payment_method, notes } = req.body;

        if (!patient_id || !service_description || amount === undefined) {
            return res.status(400).json({
                success: false,
                message: 'Patient, service description, and amount are required'
            });
        }

        const bill = await Billing.create({
            patient_id,
            appointment_id,
            service_description,
            amount: parseFloat(amount),
            discount: parseFloat(discount) || 0,
            payment_status: 'pending',
            notes,
            created_by: req.user._id
        });

        res.status(201).json({
            success: true,
            message: 'Bill created successfully',
            data: { bill }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const recordPayment = async (req, res) => {
    try {
        const { paid_amount, payment_method } = req.body;

        const bill = await Billing.findById(req.params.id);
        if (!bill) {
            return res.status(404).json({
                success: false,
                message: 'Bill not found'
            });
        }

        const totalPaid = parseFloat(bill.paid_amount) + parseFloat(paid_amount);
        let paymentStatus = 'partial';
        if (totalPaid >= bill.total_amount) {
            paymentStatus = 'paid';
        }

        const receiptNumber = `RCP-${Date.now()}`;

        await Billing.findByIdAndUpdate(req.params.id, {
            paid_amount: totalPaid,
            payment_method,
            payment_status: paymentStatus,
            receipt_number: receiptNumber
        });

        const updatedBill = await Billing.findById(req.params.id);

        res.status(200).json({
            success: true,
            message: 'Payment recorded successfully',
            data: { bill: updatedBill }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getBilling = async (req, res) => {
    try {
        const { page = 1, limit = 20, status, date } = req.query;
        const result = await Billing.getAll(parseInt(page), parseInt(limit), status, date);

        res.status(200).json({
            success: true,
            data: result
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getBillingStats = async (req, res) => {
    try {
        const stats = await Billing.getTodayStats();

        res.status(200).json({
            success: true,
            data: { stats }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ==================== REPORTS ====================

const getDailyReport = async (req, res) => {
    try {
        const { date } = req.query;
        const reportDate = date || new Date().toISOString().split('T')[0];

        const pool = getPool();

        const [apptRows] = await pool.query(`
            SELECT status, COUNT(*) as count FROM appointments 
            WHERE DATE(appointment_date) = ? GROUP BY status
        `, [reportDate]);

        const [patientRows] = await pool.query(`
            SELECT COUNT(*) as count FROM patients WHERE DATE(created_at) = ?
        `, [reportDate]);

        const [queueRows] = await pool.query(`
            SELECT status, COUNT(*) as count FROM patient_queue 
            WHERE DATE(check_in_time) = ? GROUP BY status
        `, [reportDate]);

        const [billingRows] = await pool.query(`
            SELECT 
                COUNT(*) as total_bills,
                SUM(total_amount) as total_amount,
                SUM(paid_amount) as total_paid
            FROM billing WHERE DATE(created_at) = ?
        `, [reportDate]);

        const appointments = {};
        apptRows.forEach(r => { appointments[r.status] = r.count; });

        const queue = {};
        queueRows.forEach(r => { queue[r.status] = r.count; });

        res.status(200).json({
            success: true,
            data: {
                date: reportDate,
                appointments,
                new_patients: patientRows[0].count || 0,
                queue,
                billing: {
                    total_bills: billingRows[0].total_bills || 0,
                    total_amount: parseFloat(billingRows[0].total_amount) || 0,
                    total_paid: parseFloat(billingRows[0].total_paid) || 0
                }
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getDashboard = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const pool = getPool();

        const [todayAppts] = await pool.query(
            "SELECT COUNT(*) as count FROM appointments WHERE DATE(appointment_date) = CURDATE()"
        );

        const [waitingPatients] = await pool.query(
            "SELECT COUNT(*) as count FROM patient_queue WHERE DATE(check_in_time) = CURDATE() AND status = 'waiting'"
        );

        const [completedToday] = await pool.query(
            "SELECT COUNT(*) as count FROM patient_queue WHERE DATE(check_in_time) = CURDATE() AND status = 'completed'"
        );

        const [totalPatients] = await pool.query(
            "SELECT COUNT(*) as count FROM patients"
        );

        const billingStats = await Billing.getTodayStats();
        const queueStats = await PatientQueue.getTodayStats();

        res.status(200).json({
            success: true,
            data: {
                today_appointments: todayAppts[0].count || 0,
                waiting_patients: waitingPatients[0].count || 0,
                completed_today: completedToday[0].count || 0,
                total_patients: totalPatients[0].count || 0,
                billing: billingStats,
                queue: queueStats
            }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const getDoctors = async (req, res) => {
    try {
        const doctors = await Doctor.getAll(1, 100);
        const doctorList = doctors.doctors.map(d => ({
            _id: d._id,
            id: d._id,
            name: d.user_id ? `Dr. ${d.user_id.first_name} ${d.user_id.last_name}` : 'Doctor',
            specialization: d.specialization,
            department: d.department
        }));

        res.status(200).json({
            success: true,
            data: { doctors: doctorList }
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

const finalizeVisit = async (req, res) => {
    try {
        const { patient_id, appointment_id } = req.body;

        if (appointment_id) {
            await Appointment.findByIdAndUpdate(appointment_id, { status: 'completed' });
        }

        // Update queue status if exists
        const pool = getPool();
        await pool.query(
            "UPDATE patient_queue SET status = 'completed', completed_time = NOW() WHERE patient_id = ? AND DATE(check_in_time) = CURDATE() AND status != 'completed'",
            [patient_id]
        );

        res.status(200).json({
            success: true,
            message: 'Visit completed successfully'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    registerPatient,
    getPatients,
    updatePatient,
    createAppointment,
    getAppointments,
    updateAppointment,
    cancelAppointment,
    getDoctorAvailability,
    getDoctors,
    checkInPatient,
    getQueue,
    updateQueueStatus,
    updatePatientCheckInStatus,
    createBill,
    recordPayment,
    getBilling,
    getBillingStats,
    getDailyReport,
    getDashboard,
    finalizeVisit
};
