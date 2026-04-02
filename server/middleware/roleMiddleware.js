const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Access denied. User not authenticated.'
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: 'Access denied. Insufficient permissions.'
            });
        }

        next();
    };
};

// Role-based access control functions
const isAdmin = authorize('admin');
const isDoctor = authorize('doctor');
const isNurse = authorize('nurse');
const isPatient = authorize('patient');
const isLabTechnician = authorize('lab_technician');
const isPharmacist = authorize('pharmacist');
const isReceptionist = authorize('receptionist');

// Combined role checks
const isDoctorOrNurse = authorize('doctor', 'nurse');
const isDoctorOrLabTechnician = authorize('doctor', 'lab_technician');
const isDoctorOrPharmacist = authorize('doctor', 'pharmacist');
const isMedicalStaff = authorize('admin', 'doctor', 'nurse');
const isFrontDesk = authorize('admin', 'receptionist');

module.exports = {
    authorize,
    isAdmin,
    isDoctor,
    isNurse,
    isPatient,
    isLabTechnician,
    isPharmacist,
    isReceptionist,
    isDoctorOrNurse,
    isDoctorOrLabTechnician,
    isDoctorOrPharmacist,
    isMedicalStaff,
    isFrontDesk
};
