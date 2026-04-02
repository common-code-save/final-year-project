const { getPool } = require('../config/database');
const PDFDocument = require('pdfkit');
const ExcelJS = require('exceljs');

// ─── Helper: build date filter clause ───────────────────────────────────────
function buildDateFilter(startDate, endDate, dateColumn = 'created_at') {
  const clauses = [];
  const values = [];
  if (startDate) {
    clauses.push(`${dateColumn} >= ?`);
    values.push(startDate);
  }
  if (endDate) {
    clauses.push(`${dateColumn} <= ?`);
    values.push(endDate + ' 23:59:59');
  }
  return { clause: clauses.length ? ' AND ' + clauses.join(' AND ') : '', values };
}

// ─── GET /api/reports/data ──────────────────────────────────────────────────
// Returns filtered report data for the dashboard view
const getReportData = async (req, res) => {
  try {
    const pool = getPool();
    const {
      userType,      // patient | staff | admin
      role,          // doctor | nurse | pharmacist | lab_technician | receptionist
      activityType,  // appointments | lab_results | prescriptions | user_actions
      status,        // pending | approved | rejected | completed | cancelled
      startDate,
      endDate,
      reportType     // overview | users | patients | appointments | lab_results | audit_logs
    } = req.query;

    const data = {};

    // ── Users section ────────────────────────────────────────────────────
    if (!reportType || reportType === 'overview' || reportType === 'users') {
      let userWhere = 'WHERE 1=1';
      const userVals = [];

      if (role) {
        userWhere += ' AND role = ?';
        userVals.push(role);
      }
      if (status) {
        if (status === 'approved' || status === 'pending' || status === 'rejected') {
          userWhere += ' AND approval_status = ?';
          userVals.push(status);
        }
      }
      if (userType === 'patient') {
        userWhere += " AND role = 'patient'";
      } else if (userType === 'staff') {
        userWhere += " AND role != 'patient'";
      } else if (userType === 'admin') {
        userWhere += " AND role = 'admin'";
      }
      const df = buildDateFilter(startDate, endDate, 'created_at');
      userWhere += df.clause;
      userVals.push(...df.values);

      const [users] = await pool.query(
        `SELECT id, username, email, first_name, last_name, role, approval_status, is_active, created_at
         FROM users ${userWhere} ORDER BY created_at DESC LIMIT 500`,
        userVals
      );

      const [userStats] = await pool.query(
        `SELECT
           COUNT(*) as total,
           SUM(CASE WHEN approval_status = 'approved' THEN 1 ELSE 0 END) as approved,
           SUM(CASE WHEN approval_status = 'pending' THEN 1 ELSE 0 END) as pending,
           SUM(CASE WHEN approval_status = 'rejected' THEN 1 ELSE 0 END) as rejected,
           SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as active
         FROM users ${userWhere}`,
        userVals
      );

      const [usersByRole] = await pool.query(
        `SELECT role, COUNT(*) as count FROM users ${userWhere} GROUP BY role`,
        userVals
      );

      data.users = {
        records: users,
        stats: userStats[0],
        byRole: usersByRole
      };
    }

    // ── Patients section ─────────────────────────────────────────────────
    if (!reportType || reportType === 'overview' || reportType === 'patients') {
      let patientWhere = 'WHERE 1=1';
      const patientVals = [];
      const df = buildDateFilter(startDate, endDate, 'created_at');
      patientWhere += df.clause;
      patientVals.push(...df.values);

      const [patients] = await pool.query(
        `SELECT id, mrn, first_name, last_name, age, gender, campus, department, phone, email, created_at
         FROM patients ${patientWhere} ORDER BY created_at DESC LIMIT 500`,
        patientVals
      );

      const [patientStats] = await pool.query(
        `SELECT
           COUNT(*) as total,
           SUM(CASE WHEN gender = 'male' THEN 1 ELSE 0 END) as male,
           SUM(CASE WHEN gender = 'female' THEN 1 ELSE 0 END) as female
         FROM patients ${patientWhere}`,
        patientVals
      );

      data.patients = {
        records: patients,
        stats: patientStats[0]
      };
    }

    // ── Appointments section ─────────────────────────────────────────────
    if (!reportType || reportType === 'overview' || reportType === 'appointments') {
      let apptWhere = 'WHERE 1=1';
      const apptVals = [];

      if (status && ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'].includes(status)) {
        apptWhere += ' AND a.status = ?';
        apptVals.push(status);
      }
      const df = buildDateFilter(startDate, endDate, 'a.appointment_date');
      apptWhere += df.clause;
      apptVals.push(...df.values);

      const [appointments] = await pool.query(
        `SELECT a.id, a.appointment_date, a.status, a.reason, a.notes, a.created_at,
                p.first_name as patient_first_name, p.last_name as patient_last_name, p.mrn,
                du.first_name as doctor_first_name, du.last_name as doctor_last_name,
                d.specialization
         FROM appointments a
         JOIN patients p ON a.patient_id = p.id
         JOIN doctors d ON a.doctor_id = d.id
         JOIN users du ON d.user_id = du.id
         ${apptWhere}
         ORDER BY a.appointment_date DESC
         LIMIT 500`,
        apptVals
      );

      const [apptStats] = await pool.query(
        `SELECT
           COUNT(*) as total,
           SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) as completed,
           SUM(CASE WHEN a.status = 'pending' THEN 1 ELSE 0 END) as pending,
           SUM(CASE WHEN a.status = 'confirmed' THEN 1 ELSE 0 END) as confirmed,
           SUM(CASE WHEN a.status = 'cancelled' THEN 1 ELSE 0 END) as cancelled,
           SUM(CASE WHEN a.status = 'no_show' THEN 1 ELSE 0 END) as no_show
         FROM appointments a ${apptWhere}`,
        apptVals
      );

      data.appointments = {
        records: appointments,
        stats: apptStats[0]
      };
    }

    // ── Lab Results section ──────────────────────────────────────────────
    if (!reportType || reportType === 'overview' || reportType === 'lab_results') {
      let labWhere = 'WHERE 1=1';
      const labVals = [];

      if (status && ['ordered', 'sample_collected', 'processing', 'completed', 'cancelled'].includes(status)) {
        labWhere += ' AND lt.status = ?';
        labVals.push(status);
      }
      const df = buildDateFilter(startDate, endDate, 'lt.ordered_date');
      labWhere += df.clause;
      labVals.push(...df.values);

      const [labTests] = await pool.query(
        `SELECT lt.id, lt.test_name, lt.test_type, lt.status, lt.ordered_date,
                lt.completed_date, lt.results, lt.normal_range,
                p.first_name as patient_first_name, p.last_name as patient_last_name, p.mrn,
                du.first_name as doctor_first_name, du.last_name as doctor_last_name
         FROM lab_tests lt
         JOIN patients p ON lt.patient_id = p.id
         JOIN doctors d ON lt.doctor_id = d.id
         JOIN users du ON d.user_id = du.id
         ${labWhere}
         ORDER BY lt.ordered_date DESC
         LIMIT 500`,
        labVals
      );

      const [labStats] = await pool.query(
        `SELECT
           COUNT(*) as total,
           SUM(CASE WHEN lt.status = 'completed' THEN 1 ELSE 0 END) as completed,
           SUM(CASE WHEN lt.status = 'ordered' THEN 1 ELSE 0 END) as ordered,
           SUM(CASE WHEN lt.status = 'processing' THEN 1 ELSE 0 END) as processing,
           SUM(CASE WHEN lt.status = 'sample_collected' THEN 1 ELSE 0 END) as sample_collected
         FROM lab_tests lt ${labWhere}`,
        labVals
      );

      data.labResults = {
        records: labTests,
        stats: labStats[0]
      };
    }

    // ── Audit Logs section ───────────────────────────────────────────────
    if (!reportType || reportType === 'overview' || reportType === 'audit_logs') {
      let auditWhere = 'WHERE 1=1';
      const auditVals = [];

      if (activityType && activityType !== 'all') {
        auditWhere += ' AND al.action = ?';
        auditVals.push(activityType);
      }
      if (role) {
        auditWhere += ' AND u.role = ?';
        auditVals.push(role);
      }
      const df = buildDateFilter(startDate, endDate, 'al.created_at');
      auditWhere += df.clause;
      auditVals.push(...df.values);

      const [auditLogs] = await pool.query(
        `SELECT al.id, al.action, al.table_name, al.record_id, al.ip_address, al.created_at,
                u.first_name, u.last_name, u.role as user_role, u.username
         FROM audit_logs al
         LEFT JOIN users u ON al.user_id = u.id
         ${auditWhere}
         ORDER BY al.created_at DESC
         LIMIT 500`,
        auditVals
      );

      const [auditStats] = await pool.query(
        `SELECT
           COUNT(*) as total
         FROM audit_logs al
         LEFT JOIN users u ON al.user_id = u.id
         ${auditWhere}`,
        auditVals
      );

      const [auditByAction] = await pool.query(
        `SELECT al.action, COUNT(*) as count
         FROM audit_logs al
         LEFT JOIN users u ON al.user_id = u.id
         ${auditWhere}
         GROUP BY al.action
         ORDER BY count DESC`,
        auditVals
      );

      data.auditLogs = {
        records: auditLogs,
        stats: auditStats[0],
        byAction: auditByAction
      };
    }

    // ── Prescriptions count for overview ─────────────────────────────────
    if (!reportType || reportType === 'overview') {
      const df = buildDateFilter(startDate, endDate, 'created_at');
      const [rxStats] = await pool.query(
        `SELECT COUNT(*) as total FROM prescriptions WHERE 1=1 ${df.clause}`,
        df.values
      );
      data.prescriptions = { stats: rxStats[0] };
    }

    res.status(200).json({
      success: true,
      data,
      filters: { userType, role, activityType, status, startDate, endDate, reportType }
    });
  } catch (error) {
    console.error('Get report data error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── GET /api/reports/download/pdf ──────────────────────────────────────────
const downloadPDF = async (req, res) => {
  try {
    const pool = getPool();
    const { reportType = 'overview', userType, role, activityType, status, startDate, endDate } = req.query;

    // Reuse the same data fetching logic
    const data = await fetchFilteredData(pool, { reportType, userType, role, activityType, status, startDate, endDate });

    const doc = new PDFDocument({ margin: 40, size: 'A4', layout: 'landscape' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="report-${reportType}-${Date.now()}.pdf"`);

    doc.pipe(res);

    // Title
    doc.fontSize(20).font('Helvetica-Bold').text('Medical Records System - Report', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(10).font('Helvetica').fillColor('#666666')
      .text(`Report Type: ${reportType.charAt(0).toUpperCase() + reportType.slice(1).replace('_', ' ')}`, { align: 'center' });
    doc.text(`Generated: ${new Date().toLocaleString()}`, { align: 'center' });

    if (startDate || endDate) {
      doc.text(`Date Range: ${startDate || 'All'} to ${endDate || 'All'}`, { align: 'center' });
    }
    doc.moveDown(1);

    // Draw a separator line
    doc.moveTo(40, doc.y).lineTo(doc.page.width - 40, doc.y).stroke('#cccccc');
    doc.moveDown(0.8);

    // ── Users ──
    if (data.users && data.users.records.length > 0) {
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#333333').text('Users Report');
      doc.moveDown(0.3);
      doc.fontSize(9).font('Helvetica').fillColor('#666666');
      doc.text(`Total: ${data.users.stats.total} | Approved: ${data.users.stats.approved} | Pending: ${data.users.stats.pending} | Rejected: ${data.users.stats.rejected}`);
      doc.moveDown(0.5);

      drawTable(doc, ['Name', 'Username', 'Email', 'Role', 'Status'],
        data.users.records.map(u => [
          `${u.first_name} ${u.last_name}`,
          u.username,
          u.email,
          u.role,
          u.approval_status
        ])
      );
      doc.moveDown(1);
    }

    // ── Patients ──
    if (data.patients && data.patients.records.length > 0) {
      doc.addPage();
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#333333').text('Patients Report');
      doc.moveDown(0.3);
      doc.fontSize(9).font('Helvetica').fillColor('#666666');
      doc.text(`Total: ${data.patients.stats.total} | Male: ${data.patients.stats.male || 0} | Female: ${data.patients.stats.female || 0}`);
      doc.moveDown(0.5);

      drawTable(doc, ['MRN', 'Name', 'Age', 'Gender', 'Phone', 'Department'],
        data.patients.records.map(p => [
          p.mrn || '-',
          `${p.first_name} ${p.last_name}`,
          String(p.age || '-'),
          p.gender || '-',
          p.phone || '-',
          p.department || '-'
        ])
      );
      doc.moveDown(1);
    }

    // ── Appointments ──
    if (data.appointments && data.appointments.records.length > 0) {
      if (reportType !== 'appointments') doc.addPage();
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#333333').text('Appointments Report');
      doc.moveDown(0.3);
      doc.fontSize(9).font('Helvetica').fillColor('#666666');
      doc.text(`Total: ${data.appointments.stats.total} | Completed: ${data.appointments.stats.completed || 0} | Pending: ${data.appointments.stats.pending || 0} | Cancelled: ${data.appointments.stats.cancelled || 0}`);
      doc.moveDown(0.5);

      drawTable(doc, ['Date', 'Patient', 'Doctor', 'Status', 'Reason'],
        data.appointments.records.map(a => [
          new Date(a.appointment_date).toLocaleDateString(),
          `${a.patient_first_name} ${a.patient_last_name}`,
          `Dr. ${a.doctor_first_name} ${a.doctor_last_name}`,
          a.status,
          (a.reason || '-').substring(0, 30)
        ])
      );
      doc.moveDown(1);
    }

    // ── Lab Results ──
    if (data.labResults && data.labResults.records.length > 0) {
      doc.addPage();
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#333333').text('Lab Results Report');
      doc.moveDown(0.3);
      doc.fontSize(9).font('Helvetica').fillColor('#666666');
      doc.text(`Total: ${data.labResults.stats.total} | Completed: ${data.labResults.stats.completed || 0} | Processing: ${data.labResults.stats.processing || 0}`);
      doc.moveDown(0.5);

      drawTable(doc, ['Test Name', 'Patient', 'Status', 'Ordered', 'Completed', 'Results'],
        data.labResults.records.map(l => [
          l.test_name,
          `${l.patient_first_name} ${l.patient_last_name}`,
          l.status,
          new Date(l.ordered_date).toLocaleDateString(),
          l.completed_date ? new Date(l.completed_date).toLocaleDateString() : '-',
          (l.results || '-').substring(0, 25)
        ])
      );
      doc.moveDown(1);
    }

    // ── Audit Logs ──
    if (data.auditLogs && data.auditLogs.records.length > 0) {
      doc.addPage();
      doc.fontSize(14).font('Helvetica-Bold').fillColor('#333333').text('Audit Logs Report');
      doc.moveDown(0.3);
      doc.fontSize(9).font('Helvetica').fillColor('#666666');
      doc.text(`Total Entries: ${data.auditLogs.stats.total}`);
      doc.moveDown(0.5);

      drawTable(doc, ['Action', 'Table', 'User', 'Role', 'IP', 'Date'],
        data.auditLogs.records.map(a => [
          a.action,
          a.table_name || '-',
          a.first_name ? `${a.first_name} ${a.last_name}` : 'System',
          a.user_role || '-',
          a.ip_address || '-',
          new Date(a.created_at).toLocaleString()
        ])
      );
    }

    // Footer on every page
    const range = doc.bufferedPageRange();
    for (let i = range.start; i < range.start + range.count; i++) {
      doc.switchToPage(i);
      doc.fontSize(7).font('Helvetica').fillColor('#999999')
        .text(`Page ${i + 1} of ${range.count} | MRS Reports | ${new Date().toLocaleDateString()}`,
          40, doc.page.height - 30, { align: 'center', width: doc.page.width - 80 });
    }

    doc.end();
  } catch (error) {
    console.error('PDF download error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

// ─── Helper: draw a simple table in PDF ─────────────────────────────────────
function drawTable(doc, headers, rows) {
  const tableTop = doc.y;
  const colWidth = (doc.page.width - 80) / headers.length;
  const rowHeight = 18;

  // Header
  doc.font('Helvetica-Bold').fontSize(8).fillColor('#ffffff');
  doc.rect(40, tableTop, doc.page.width - 80, rowHeight).fill('#3b82f6');
  headers.forEach((h, i) => {
    doc.fillColor('#ffffff').text(h, 42 + i * colWidth, tableTop + 4, { width: colWidth - 4, lineBreak: false });
  });

  let y = tableTop + rowHeight;
  doc.font('Helvetica').fontSize(7).fillColor('#333333');

  rows.forEach((row, ri) => {
    if (y > doc.page.height - 60) {
      doc.addPage();
      y = 40;
    }
    const bgColor = ri % 2 === 0 ? '#f8fafc' : '#ffffff';
    doc.rect(40, y, doc.page.width - 80, rowHeight).fill(bgColor);
    row.forEach((cell, ci) => {
      doc.fillColor('#333333').text(String(cell || '-'), 42 + ci * colWidth, y + 4, { width: colWidth - 4, lineBreak: false });
    });
    y += rowHeight;
  });

  doc.y = y + 5;
}

// ─── GET /api/reports/download/excel ────────────────────────────────────────
const downloadExcel = async (req, res) => {
  try {
    const pool = getPool();
    const { reportType = 'overview', userType, role, activityType, status, startDate, endDate } = req.query;

    const data = await fetchFilteredData(pool, { reportType, userType, role, activityType, status, startDate, endDate });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'MRS Admin';
    workbook.created = new Date();

    const headerFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF3B82F6' } };
    const headerFont = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    const borderStyle = { style: 'thin', color: { argb: 'FFE5E7EB' } };
    const borders = { top: borderStyle, left: borderStyle, bottom: borderStyle, right: borderStyle };

    function addSheet(name, columns, rows) {
      const sheet = workbook.addWorksheet(name);
      sheet.columns = columns.map(c => ({ header: c.header, key: c.key, width: c.width || 20 }));

      // Style header row
      const headerRow = sheet.getRow(1);
      headerRow.eachCell(cell => {
        cell.fill = headerFill;
        cell.font = headerFont;
        cell.border = borders;
        cell.alignment = { vertical: 'middle', horizontal: 'center' };
      });
      headerRow.height = 24;

      rows.forEach(r => {
        const row = sheet.addRow(r);
        row.eachCell(cell => {
          cell.border = borders;
          cell.alignment = { vertical: 'middle', wrapText: true };
        });
      });

      // Auto-filter
      sheet.autoFilter = { from: 'A1', to: `${String.fromCharCode(64 + columns.length)}1` };
    }

    // ── Users sheet ──
    if (data.users && data.users.records.length > 0) {
      addSheet('Users', [
        { header: 'ID', key: 'id', width: 8 },
        { header: 'First Name', key: 'first_name', width: 16 },
        { header: 'Last Name', key: 'last_name', width: 16 },
        { header: 'Username', key: 'username', width: 16 },
        { header: 'Email', key: 'email', width: 28 },
        { header: 'Role', key: 'role', width: 16 },
        { header: 'Status', key: 'approval_status', width: 12 },
        { header: 'Active', key: 'is_active', width: 10 },
        { header: 'Created', key: 'created_at', width: 20 }
      ], data.users.records.map(u => ({
        id: u.id,
        first_name: u.first_name,
        last_name: u.last_name,
        username: u.username,
        email: u.email,
        role: u.role,
        approval_status: u.approval_status,
        is_active: u.is_active ? 'Yes' : 'No',
        created_at: u.created_at ? new Date(u.created_at).toLocaleString() : '-'
      })));
    }

    // ── Patients sheet ──
    if (data.patients && data.patients.records.length > 0) {
      addSheet('Patients', [
        { header: 'ID', key: 'id', width: 8 },
        { header: 'MRN', key: 'mrn', width: 14 },
        { header: 'First Name', key: 'first_name', width: 16 },
        { header: 'Last Name', key: 'last_name', width: 16 },
        { header: 'Age', key: 'age', width: 8 },
        { header: 'Gender', key: 'gender', width: 10 },
        { header: 'Campus', key: 'campus', width: 16 },
        { header: 'Department', key: 'department', width: 18 },
        { header: 'Phone', key: 'phone', width: 16 },
        { header: 'Email', key: 'email', width: 26 },
        { header: 'Created', key: 'created_at', width: 20 }
      ], data.patients.records.map(p => ({
        id: p.id,
        mrn: p.mrn,
        first_name: p.first_name,
        last_name: p.last_name,
        age: p.age,
        gender: p.gender,
        campus: p.campus,
        department: p.department,
        phone: p.phone,
        email: p.email,
        created_at: p.created_at ? new Date(p.created_at).toLocaleString() : '-'
      })));
    }

    // ── Appointments sheet ──
    if (data.appointments && data.appointments.records.length > 0) {
      addSheet('Appointments', [
        { header: 'ID', key: 'id', width: 8 },
        { header: 'Date', key: 'date', width: 18 },
        { header: 'Patient', key: 'patient', width: 22 },
        { header: 'MRN', key: 'mrn', width: 14 },
        { header: 'Doctor', key: 'doctor', width: 22 },
        { header: 'Specialization', key: 'specialization', width: 18 },
        { header: 'Status', key: 'status', width: 12 },
        { header: 'Reason', key: 'reason', width: 30 }
      ], data.appointments.records.map(a => ({
        id: a.id,
        date: a.appointment_date ? new Date(a.appointment_date).toLocaleString() : '-',
        patient: `${a.patient_first_name} ${a.patient_last_name}`,
        mrn: a.mrn,
        doctor: `Dr. ${a.doctor_first_name} ${a.doctor_last_name}`,
        specialization: a.specialization,
        status: a.status,
        reason: a.reason
      })));
    }

    // ── Lab Results sheet ──
    if (data.labResults && data.labResults.records.length > 0) {
      addSheet('Lab Results', [
        { header: 'ID', key: 'id', width: 8 },
        { header: 'Test Name', key: 'test_name', width: 22 },
        { header: 'Test Type', key: 'test_type', width: 18 },
        { header: 'Patient', key: 'patient', width: 22 },
        { header: 'MRN', key: 'mrn', width: 14 },
        { header: 'Doctor', key: 'doctor', width: 22 },
        { header: 'Status', key: 'status', width: 14 },
        { header: 'Ordered', key: 'ordered_date', width: 18 },
        { header: 'Completed', key: 'completed_date', width: 18 },
        { header: 'Results', key: 'results', width: 30 },
        { header: 'Normal Range', key: 'normal_range', width: 20 }
      ], data.labResults.records.map(l => ({
        id: l.id,
        test_name: l.test_name,
        test_type: l.test_type,
        patient: `${l.patient_first_name} ${l.patient_last_name}`,
        mrn: l.mrn,
        doctor: `Dr. ${l.doctor_first_name} ${l.doctor_last_name}`,
        status: l.status,
        ordered_date: l.ordered_date ? new Date(l.ordered_date).toLocaleString() : '-',
        completed_date: l.completed_date ? new Date(l.completed_date).toLocaleString() : '-',
        results: l.results,
        normal_range: l.normal_range
      })));
    }

    // ── Audit Logs sheet ──
    if (data.auditLogs && data.auditLogs.records.length > 0) {
      addSheet('Audit Logs', [
        { header: 'ID', key: 'id', width: 8 },
        { header: 'Action', key: 'action', width: 18 },
        { header: 'Table', key: 'table_name', width: 18 },
        { header: 'Record ID', key: 'record_id', width: 12 },
        { header: 'User', key: 'user', width: 22 },
        { header: 'Role', key: 'user_role', width: 16 },
        { header: 'IP Address', key: 'ip_address', width: 16 },
        { header: 'Date', key: 'created_at', width: 22 }
      ], data.auditLogs.records.map(a => ({
        id: a.id,
        action: a.action,
        table_name: a.table_name,
        record_id: a.record_id,
        user: a.first_name ? `${a.first_name} ${a.last_name}` : 'System',
        user_role: a.user_role,
        ip_address: a.ip_address,
        created_at: a.created_at ? new Date(a.created_at).toLocaleString() : '-'
      })));
    }

    // ── Summary sheet ──
    const summarySheet = workbook.addWorksheet('Summary', { properties: { tabColor: { argb: 'FF3B82F6' } } });
    summarySheet.columns = [
      { header: 'Metric', key: 'metric', width: 30 },
      { header: 'Value', key: 'value', width: 20 }
    ];
    const sRow = summarySheet.getRow(1);
    sRow.eachCell(cell => { cell.fill = headerFill; cell.font = headerFont; cell.border = borders; });
    sRow.height = 24;

    const summaryData = [];
    if (data.users) {
      summaryData.push({ metric: 'Total Users', value: data.users.stats.total });
      summaryData.push({ metric: 'Approved Users', value: data.users.stats.approved });
      summaryData.push({ metric: 'Pending Users', value: data.users.stats.pending });
      summaryData.push({ metric: 'Rejected Users', value: data.users.stats.rejected });
    }
    if (data.patients) summaryData.push({ metric: 'Total Patients', value: data.patients.stats.total });
    if (data.appointments) {
      summaryData.push({ metric: 'Total Appointments', value: data.appointments.stats.total });
      summaryData.push({ metric: 'Completed Appointments', value: data.appointments.stats.completed || 0 });
    }
    if (data.labResults) {
      summaryData.push({ metric: 'Total Lab Tests', value: data.labResults.stats.total });
      summaryData.push({ metric: 'Completed Lab Tests', value: data.labResults.stats.completed || 0 });
    }
    if (data.prescriptions) summaryData.push({ metric: 'Total Prescriptions', value: data.prescriptions.stats.total });

    summaryData.forEach(d => {
      const row = summarySheet.addRow(d);
      row.eachCell(cell => { cell.border = borders; });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="report-${reportType}-${Date.now()}.xlsx"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Excel download error:', error);
    if (!res.headersSent) {
      res.status(500).json({ success: false, message: error.message });
    }
  }
};

// ─── Helper: fetch filtered data (shared by PDF and Excel) ──────────────────
async function fetchFilteredData(pool, { reportType, userType, role, activityType, status, startDate, endDate }) {
  const data = {};
  const df_users = buildDateFilter(startDate, endDate, 'created_at');
  const df_appts = buildDateFilter(startDate, endDate, 'a.appointment_date');
  const df_lab = buildDateFilter(startDate, endDate, 'lt.ordered_date');
  const df_audit = buildDateFilter(startDate, endDate, 'al.created_at');

  // Users
  if (!reportType || reportType === 'overview' || reportType === 'users') {
    let where = 'WHERE 1=1';
    const vals = [];
    if (role) { where += ' AND role = ?'; vals.push(role); }
    if (status && ['approved', 'pending', 'rejected'].includes(status)) { where += ' AND approval_status = ?'; vals.push(status); }
    if (userType === 'patient') { where += " AND role = 'patient'"; }
    else if (userType === 'staff') { where += " AND role != 'patient'"; }
    else if (userType === 'admin') { where += " AND role = 'admin'"; }
    where += df_users.clause; vals.push(...df_users.values);

    const [records] = await pool.query(`SELECT * FROM users ${where} ORDER BY created_at DESC LIMIT 500`, vals);
    const [stats] = await pool.query(`SELECT COUNT(*) as total, SUM(CASE WHEN approval_status='approved' THEN 1 ELSE 0 END) as approved, SUM(CASE WHEN approval_status='pending' THEN 1 ELSE 0 END) as pending, SUM(CASE WHEN approval_status='rejected' THEN 1 ELSE 0 END) as rejected, SUM(CASE WHEN is_active=1 THEN 1 ELSE 0 END) as active FROM users ${where}`, vals);
    data.users = { records, stats: stats[0] };
  }

  // Patients
  if (!reportType || reportType === 'overview' || reportType === 'patients') {
    let where = 'WHERE 1=1' + df_users.clause;
    const vals = [...df_users.values];
    const [records] = await pool.query(`SELECT * FROM patients ${where} ORDER BY created_at DESC LIMIT 500`, vals);
    const [stats] = await pool.query(`SELECT COUNT(*) as total, SUM(CASE WHEN gender='male' THEN 1 ELSE 0 END) as male, SUM(CASE WHEN gender='female' THEN 1 ELSE 0 END) as female FROM patients ${where}`, vals);
    data.patients = { records, stats: stats[0] };
  }

  // Appointments
  if (!reportType || reportType === 'overview' || reportType === 'appointments') {
    let where = 'WHERE 1=1';
    const vals = [];
    if (status && ['pending', 'confirmed', 'completed', 'cancelled', 'no_show'].includes(status)) { where += ' AND a.status = ?'; vals.push(status); }
    where += df_appts.clause; vals.push(...df_appts.values);
    const [records] = await pool.query(`SELECT a.*, p.first_name as patient_first_name, p.last_name as patient_last_name, p.mrn, du.first_name as doctor_first_name, du.last_name as doctor_last_name, d.specialization FROM appointments a JOIN patients p ON a.patient_id=p.id JOIN doctors d ON a.doctor_id=d.id JOIN users du ON d.user_id=du.id ${where} ORDER BY a.appointment_date DESC LIMIT 500`, vals);
    const [stats] = await pool.query(`SELECT COUNT(*) as total, SUM(CASE WHEN a.status='completed' THEN 1 ELSE 0 END) as completed, SUM(CASE WHEN a.status='pending' THEN 1 ELSE 0 END) as pending, SUM(CASE WHEN a.status='confirmed' THEN 1 ELSE 0 END) as confirmed, SUM(CASE WHEN a.status='cancelled' THEN 1 ELSE 0 END) as cancelled, SUM(CASE WHEN a.status='no_show' THEN 1 ELSE 0 END) as no_show FROM appointments a ${where}`, vals);
    data.appointments = { records, stats: stats[0] };
  }

  // Lab Results
  if (!reportType || reportType === 'overview' || reportType === 'lab_results') {
    let where = 'WHERE 1=1';
    const vals = [];
    if (status && ['ordered', 'sample_collected', 'processing', 'completed', 'cancelled'].includes(status)) { where += ' AND lt.status = ?'; vals.push(status); }
    where += df_lab.clause; vals.push(...df_lab.values);
    const [records] = await pool.query(`SELECT lt.*, p.first_name as patient_first_name, p.last_name as patient_last_name, p.mrn, du.first_name as doctor_first_name, du.last_name as doctor_last_name FROM lab_tests lt JOIN patients p ON lt.patient_id=p.id JOIN doctors d ON lt.doctor_id=d.id JOIN users du ON d.user_id=du.id ${where} ORDER BY lt.ordered_date DESC LIMIT 500`, vals);
    const [stats] = await pool.query(`SELECT COUNT(*) as total, SUM(CASE WHEN lt.status='completed' THEN 1 ELSE 0 END) as completed, SUM(CASE WHEN lt.status='ordered' THEN 1 ELSE 0 END) as ordered, SUM(CASE WHEN lt.status='processing' THEN 1 ELSE 0 END) as processing, SUM(CASE WHEN lt.status='sample_collected' THEN 1 ELSE 0 END) as sample_collected FROM lab_tests lt ${where}`, vals);
    data.labResults = { records, stats: stats[0] };
  }

  // Audit Logs
  if (!reportType || reportType === 'overview' || reportType === 'audit_logs') {
    let where = 'WHERE 1=1';
    const vals = [];
    if (activityType && activityType !== 'all') { where += ' AND al.action = ?'; vals.push(activityType); }
    if (role) { where += ' AND u.role = ?'; vals.push(role); }
    where += df_audit.clause; vals.push(...df_audit.values);
    const [records] = await pool.query(`SELECT al.*, u.first_name, u.last_name, u.role as user_role, u.username FROM audit_logs al LEFT JOIN users u ON al.user_id=u.id ${where} ORDER BY al.created_at DESC LIMIT 500`, vals);
    const [stats] = await pool.query(`SELECT COUNT(*) as total FROM audit_logs al LEFT JOIN users u ON al.user_id=u.id ${where}`, vals);
    data.auditLogs = { records, stats: stats[0] };
  }

  // Prescriptions
  if (!reportType || reportType === 'overview') {
    const df_rx = buildDateFilter(startDate, endDate, 'created_at');
    const [stats] = await pool.query(`SELECT COUNT(*) as total FROM prescriptions WHERE 1=1 ${df_rx.clause}`, df_rx.values);
    data.prescriptions = { stats: stats[0] };
  }

  return data;
}

// ─── GET /api/reports/summary ───────────────────────────────────────────────
// Quick summary stats for the report overview cards
const getReportSummary = async (req, res) => {
  try {
    const pool = getPool();
    const { startDate, endDate } = req.query;

    const df = buildDateFilter(startDate, endDate);

    const [userStats] = await pool.query(
      `SELECT COUNT(*) as total,
              SUM(CASE WHEN approval_status='approved' THEN 1 ELSE 0 END) as approved,
              SUM(CASE WHEN approval_status='pending' THEN 1 ELSE 0 END) as pending
       FROM users WHERE 1=1 ${df.clause}`, df.values
    );

    const [patientStats] = await pool.query(
      `SELECT COUNT(*) as total FROM patients WHERE 1=1 ${df.clause}`, df.values
    );

    const dfAppt = buildDateFilter(startDate, endDate, 'appointment_date');
    const [apptStats] = await pool.query(
      `SELECT COUNT(*) as total,
              SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) as completed
       FROM appointments WHERE 1=1 ${dfAppt.clause}`, dfAppt.values
    );

    const dfLab = buildDateFilter(startDate, endDate, 'ordered_date');
    const [labStats] = await pool.query(
      `SELECT COUNT(*) as total,
              SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) as completed
       FROM lab_tests WHERE 1=1 ${dfLab.clause}`, dfLab.values
    );

    const [rxStats] = await pool.query(
      `SELECT COUNT(*) as total FROM prescriptions WHERE 1=1 ${df.clause}`, df.values
    );

    const [auditStats] = await pool.query(
      `SELECT COUNT(*) as total FROM audit_logs WHERE 1=1 ${df.clause}`, df.values
    );

    res.status(200).json({
      success: true,
      data: {
        users: userStats[0],
        patients: patientStats[0],
        appointments: apptStats[0],
        labTests: labStats[0],
        prescriptions: rxStats[0],
        auditLogs: auditStats[0]
      }
    });
  } catch (error) {
    console.error('Get report summary error:', error);
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getReportData,
  getReportSummary,
  downloadPDF,
  downloadExcel
};
