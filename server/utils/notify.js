const Notification = require('../models/notificationModel');

const notify = {
  async newPatientRegistration(patientName, patientId) {
    await Notification.createForRoles(['admin', 'receptionist'], {
      title: 'New Patient Registration',
      message: `Patient "${patientName}" has been registered.`,
      type: 'alert',
      reference_type: 'patient',
      reference_id: patientId
    });
  },

  async doctorAndNurseNotified(appointmentId, patientName, doctorName, doctorUserId, patientId) {
    const notifications = [];

    if (doctorUserId) {
      const doctorNotification = await Notification.createForUser(doctorUserId, {
        title: 'New Patient Assigned',
        message: `You have been assigned a new patient "${patientName}" (ID: ${patientId}).`,
        type: 'appointment',
        reference_type: 'appointment',
        reference_id: appointmentId
      });
      notifications.push(doctorNotification);
    }

    const nurseNotifications = await Notification.createForRole('nurse', {
      title: 'New Patient Ready for Triage',
      message: `Patient "${patientName}" is ready for triage (assigned to Dr. ${doctorName}).`,
      type: 'appointment',
      reference_type: 'patient',
      reference_id: patientId
    });
    notifications.push(...nurseNotifications);

    return notifications;
  },

  async vitalsRecorded(patientName, patientId, doctorUserId) {
    const notifications = [];

    if (doctorUserId) {
      const notification = await Notification.createForUser(doctorUserId, {
        title: 'Patient Ready for Consultation',
        message: `Vital signs recorded for patient "${patientName}". Patient is ready for consultation.`,
        type: 'alert',
        reference_type: 'patient',
        reference_id: patientId
      });
      notifications.push(notification);
    } else {
      const doctorNotifications = await Notification.createForRole('doctor', {
        title: 'Patient Ready for Consultation',
        message: `Vital signs recorded for patient "${patientName}". Patient is ready for consultation.`,
        type: 'alert',
        reference_type: 'patient',
        reference_id: patientId
      });
      notifications.push(...doctorNotifications);
    }

    return notifications;
  },

  async medicationReady(patientName, patientId, patientUserId) {
    await Notification.createForRoles(['receptionist'], {
      title: 'Medication Ready',
      message: `Medication for patient "${patientName}" is ready for pickup.`,
      type: 'prescription',
      reference_type: 'patient',
      reference_id: patientId
    });

    if (patientUserId) {
      await Notification.createForUser(patientUserId, {
        title: 'Medication Ready',
        message: `Your medication is ready for pickup at the clinic pharmacy.`,
        type: 'prescription',
        reference_type: 'patient',
        reference_id: patientId
      });
    }
  },

  async newAppointment(appointmentId, patientName, doctorName, date, patientUserId) {
    await Notification.createForRoles(['admin', 'doctor', 'nurse', 'receptionist'], {
      title: 'New Appointment Scheduled',
      message: `Appointment for "${patientName}" with Dr. ${doctorName} on ${date}.`,
      type: 'appointment',
      reference_type: 'appointment',
      reference_id: appointmentId
    });

    if (patientUserId) {
      await Notification.createForUser(patientUserId, {
        title: 'Appointment Scheduled',
        message: `Your appointment with Dr. ${doctorName} has been scheduled for ${date}.`,
        type: 'appointment',
        reference_type: 'appointment',
        reference_id: appointmentId
      });
    }
  },

  async appointmentUpdated(appointmentId, patientName, status, patientUserId) {
    await Notification.createForRoles(['admin', 'doctor', 'nurse', 'receptionist'], {
      title: 'Appointment Updated',
      message: `Appointment for "${patientName}" has been updated to "${status}".`,
      type: 'appointment',
      reference_type: 'appointment',
      reference_id: appointmentId
    });

    if (patientUserId) {
      await Notification.createForUser(patientUserId, {
        title: 'Appointment Updated',
        message: `Your appointment status has been updated to "${status}".`,
        type: 'appointment',
        reference_type: 'appointment',
        reference_id: appointmentId
      });
    }
  },

  async newLabTest(labTestId, patientName, testName, patientUserId) {
    await Notification.createForRoles(['lab_technician'], {
      title: 'New Lab Test Requested',
      message: `Lab test "${testName}" has been ordered for patient "${patientName}".`,
      type: 'lab_result',
      reference_type: 'lab_test',
      reference_id: labTestId
    });

    if (patientUserId) {
      await Notification.createForUser(patientUserId, {
        title: 'Lab Test Ordered',
        message: `A lab test "${testName}" has been ordered for you.`,
        type: 'lab_result',
        reference_type: 'lab_test',
        reference_id: labTestId
      });
    }
  },

  async labResultsReady(labTestId, patientName, testName, patientUserId) {
    await Notification.createForRoles(['doctor'], {
      title: 'Lab Results Available',
      message: `Results for "${testName}" for patient "${patientName}" are ready for review.`,
      type: 'lab_result',
      reference_type: 'lab_test',
      reference_id: labTestId
    });

    if (patientUserId) {
      await Notification.createForUser(patientUserId, {
        title: 'Lab Results Ready',
        message: `Your lab results for "${testName}" are now available.`,
        type: 'lab_result',
        reference_type: 'lab_test',
        reference_id: labTestId
      });
    }
  },

  async newPrescription(prescriptionId, patientName, medication, doctorName, patientUserId) {
    await Notification.createForRoles(['pharmacist'], {
      title: 'New Prescription Created',
      message: `Prescription for "${medication}" for patient "${patientName}" by Dr. ${doctorName}.`,
      type: 'prescription',
      reference_type: 'prescription',
      reference_id: prescriptionId
    });

    if (patientUserId) {
      await Notification.createForUser(patientUserId, {
        title: 'New Prescription',
        message: `Dr. ${doctorName} has prescribed "${medication}" for you.`,
        type: 'prescription',
        reference_type: 'prescription',
        reference_id: prescriptionId
      });
    }
  },

  async inventoryLowStock(itemName, quantity, reorderLevel) {
    await Notification.createForRoles(['admin', 'pharmacist'], {
      title: 'Low Stock Alert',
      message: `"${itemName}" is running low (${quantity} remaining, reorder level: ${reorderLevel}).`,
      type: 'alert',
      reference_type: 'inventory',
      reference_id: null
    });
  },

  async inventoryUpdated(itemName, newQuantity) {
    await Notification.createForRoles(['admin', 'pharmacist'], {
      title: 'Inventory Updated',
      message: `Stock for "${itemName}" updated. New quantity: ${newQuantity}.`,
      type: 'system',
      reference_type: 'inventory',
      reference_id: null
    });
  },

  async systemAlert(message, roles = ['admin']) {
    await Notification.createForRoles(roles, {
      title: 'System Alert',
      message,
      type: 'alert',
      reference_type: 'system',
      reference_id: null
    });
  }
};

module.exports = notify;
