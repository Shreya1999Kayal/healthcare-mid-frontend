export const endpoints = {
  auth: {
    register: "/auth/register",
    verifyEmail: "/auth/verify-email",
    resendOtp: "/auth/resend-otp",
    login: "/auth/login",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    logout: "/auth/logout",
    refreshToken: "/auth/refresh-token",
  },
  // CHANGED: admin has its own login API
  admin: {
    // CHANGED: removed -> login: "/admin/auth/login" (admin uses auth login)
    verifications: "/admin/verifications", // CHANGED: GET list, PATCH /:userId/approve, PATCH /:userId/reject
    hospitals: "/admin/hospitals", // CHANGED: GET list, PATCH /:id/status
    doctors: "/admin/doctors", // CHANGED: GET list, GET /:userId, GET /:userId/chambers, GET /:userId/schedule, PATCH /:userId/active, DELETE /:userId
    users: "/admin/users", // CHANGED: GET list, PATCH /:userId/block
    appointments: "/admin/appointments", // CHANGED: GET list (view only)
    emergencyCases: "/admin/emergency-cases", // CHANGED: GET list (view only)
    bedsAmbulances: "/admin/beds-ambulances", // CHANGED: GET overview (view only)
    bloodBanks: "/admin/blood-banks", // CHANGED: GET banks, GET /camps, PATCH /:userId/active
    donors: "/admin/donors", // CHANGED: GET list, PATCH /:userId/active
    bloodRequests: "/admin/blood-requests", // CHANGED: GET list (view only)
    reviews: "/admin/reviews", // CHANGED: GET list (+stats), PATCH /:id { status, adminNote }
    profile: "/admin/profile", // CHANGED: GET, PUT { name }, PUT /photo (key "photo"), DELETE /photo, PUT /password
    dashboard: "/admin/dashboard", // CHANGED: GET stats + charts
  },
  hospital: {
    verification: "/hospital/verification", // GET, POST, PUT
    branches: "/hospital/branches", // CHANGED: GET, POST, PUT /:id, PATCH /:id/status, DELETE /:id
    departments: "/hospital/departments", // CHANGED: GET, POST, PUT /:id, PATCH /:id/status, DELETE /:id
    beds: "/hospital/beds", // CHANGED: GET, POST, PUT /:id, PATCH /:id/occupied, DELETE /:id
    ambulances: "/hospital/ambulances", // CHANGED: GET, POST, PUT /:id, PATCH /:id/dispatch, PATCH /:id/complete, PATCH /:id/status, DELETE /:id
    emergency: "/hospital/emergency", // CHANGED: GET, POST, GET /:id, PUT /:id, PATCH /:id/assign, PATCH /:id/status
    bloodStock: "/hospital/blood-stock", // CHANGED: GET, PATCH (body: bloodGroup, action)
    bloodRequests: "/hospital/blood-requests", // CHANGED: GET, POST, GET /banks, PATCH /:id/cancel
    patientBloodRequests: "/hospital/patient-blood-requests", // CHANGED: GET, PATCH /:id/accept | reject | dispatch | deliver
    staff: "/hospital/staff", // CHANGED: GET, POST, GET /:id, PUT /:id, DELETE /:id
    doctors: "/hospital/doctors", // CHANGED: GET, GET /verified, POST /:doctorId, DELETE /:doctorId
    profile: "/hospital/profile", // CHANGED: GET, PUT
    profilePhotos: "/hospital/profile/photos", // CHANGED: POST (key "photos"), DELETE /:photoId
    settings: "/hospital/settings", // CHANGED: Settings - GET, PUT (send only changed fields)
    settingsPassword: "/hospital/settings/password", // CHANGED: PUT
    appointments: "/hospital/appointments", // CHANGED: GET ?date&doctorId&status (read-only)
    reviews: "/hospital/reviews", // CHANGED: GET (approved only, read-only)
    reports: "/hospital/reports", // CHANGED: GET ?period=week|month|year (read-only)
    patientRecords: "/hospital/patient-records", // CHANGED: GET ?page&limit&search&status (read-only)
    notifications: "/hospital/notifications", // CHANGED: GET ?unread, GET /unread-count, PATCH /:id/read, PATCH /read-all
    emergencyRequests: "/hospital/emergency-requests", // CHANGED: GET ?status=active, PATCH /:id/status
  },
  // CHANGED: doctor application + profile API
  doctor: {
    verification: "/doctor/verification", // GET, POST, PUT
    profile: "/doctor/profile", // CHANGED: GET, PUT
    profilePhoto: "/doctor/profile/photo", // CHANGED: PUT (key "photo"), DELETE
    settings: "/doctor/settings", // CHANGED: GET, PUT (send only changed fields)
    settingsPassword: "/doctor/settings/password", // CHANGED: PUT
    chambers: "/doctor/chambers", // CHANGED: chambers API - GET, POST, GET /hospitals, GET /:id, PUT /:id, PATCH /:id/availability, DELETE /:id
    // CHANGED: schedule API - GET ?chamberId, GET /slots?chamberId&date, PUT /:chamberId,
    // POST /leaves, DELETE /leaves/:id, POST /specials, DELETE /specials/:id
    schedule: "/doctor/schedule",
    appointments: "/doctor/appointments", // GET list, PATCH /:id/status
    queue: "/doctor/queue", // CHANGED: GET, PATCH /:id/check-in, /:id/skip, /:id/done, /call-next/:chamberId
    patients: "/doctor/patients", // CHANGED: GET list, GET /:patientId
    consultations: "/doctor/consultations", // CHANGED: GET /today, GET /past, GET /:id, PATCH /:id/start, PATCH /:id/complete
    prescriptions: "/doctor/prescriptions", // CHANGED: GET, GET /pending, POST, GET /:id, PUT /:id
    followUps: "/doctor/follow-ups", // CHANGED: GET, PATCH /:id/remind, /:id/reschedule, /:id/done
    notifications: "/doctor/notifications", // CHANGED: GET ?unread, GET /unread-count, PATCH /:id/read, PATCH /read-all
    reviews: "/doctor/reviews", // CHANGED: GET my approved reviews
    dashboard: "/doctor/dashboard", // CHANGED: GET ?chamberId
  },
  // CHANGED: patient profile API
  patient: {
    profile: "/patient/profile", // GET, POST, PUT, DELETE
    profilePhoto: "/patient/profile/photo", // PUT (key "photo"), DELETE
    doctors: "/patient/doctors", // CHANGED: Find Doctors - GET (search, filters, page), GET /filters, GET /:doctorId, GET /:doctorId/slots?chamberId&date
    appointments: "/patient/appointments", // CHANGED: My Appointments - GET, PATCH /:id/cancel, PATCH /:id/reschedule
    dashboard: "/patient/dashboard", // CHANGED: Dashboard - GET counts + next + recent 5
    payments: "/patient/payments", // CHANGED: POST /create-order, /verify, /failed + GET (history), GET /:id/receipt
    prescriptions: "/patient/prescriptions", // CHANGED: GET, GET /follow-ups, GET /:id
    emergency: "/patient/emergency", // CHANGED: Emergency (read-only) - GET (search, city), GET /filters, GET /:hospitalId
    hospitals: "/patient/hospitals", // CHANGED: Find Hospitals - GET (search, filters, page), GET /filters, GET /:hospitalId
    medicalRecords: "/patient/medical-records", // CHANGED: Medical Records - GET ?type, POST (key "file"), GET /:id, PATCH /:id, DELETE /:id
    reviews: "/patient/reviews", // CHANGED: Reviews - GET, POST, GET /eligible, DELETE /:id, GET /doctor/:doctorId
    settings: "/patient/settings", // CHANGED: Settings - GET, PUT
    settingsPassword: "/patient/settings/password", // CHANGED: PUT
    notifications: "/patient/notifications", // CHANGED: GET ?unread, GET /unread-count, PATCH /:id/read, PATCH /read-all
    favorites: "/patient/favorites", // CHANGED: Saved - GET ?type, POST, GET /ids, DELETE /:id
    emergencyRequests: "/patient/emergency-requests", // CHANGED: GET, POST, PATCH /:id/cancel, PATCH /:id/location
    bloodRequests: "/patient/blood-requests", // CHANGED: GET, POST (form-data), GET /providers, GET /:id, POST /:id/create-order, /verify, /failed, PATCH /:id/cancel, /:id/targets/:targetId/cancel, /:id/received
  },
  // CHANGED: blood bank / camp API
  bloodBank: {
    verification: "/blood-bank/verification", // GET, POST, PUT
    hospitals: "/blood-bank/hospitals", // CHANGED: GET approved hospitals (Linked hospital dropdown)
    inventory: "/blood-bank/inventory", // CHANGED: GET, PATCH /units, PATCH /low-limit
    requests: "/blood-bank/requests", // CHANGED: GET, PATCH /:id/accept, /:id/reject, /:id/deliver
    patientRequests: "/blood-bank/patient-requests", // CHANGED: patient -> blood bank. GET, PATCH /:id/accept | reject | dispatch | deliver
    reports: "/blood-bank/reports", // CHANGED: GET
    profile: "/blood-bank/profile", // CHANGED: GET, PUT
    profilePhoto: "/blood-bank/profile/photo", // CHANGED: PUT (key "photo"), DELETE
    notifications: "/blood-bank/notifications", // CHANGED: GET, GET /unread-count, PATCH /:id/read, PATCH /read-all
    campReviews: "/blood-bank/camp-reviews", // CHANGED: GET, POST; /reviewable GET
    reviews: "/blood-bank/reviews", // CHANGED: GET my approved reviews + summary
    settingsPassword: "/blood-bank/settings/password", // CHANGED: PUT change password
  },
  donor: {
    verification: "/donor/verification", // GET, POST, PUT
    dashboard: "/donor/dashboard", // GET summary, eligibility, recent donations, monthly chart
    profile: "/donor/profile", // GET, PUT
    profilePhoto: "/donor/profile/photo", // PUT (key "photo"), DELETE
    bloodRequests: "/donor/blood-requests", // GET, PATCH /:id/accept | reject | dispatch | deliver | donated
    camps: "/donor/camps", // GET /my, PATCH /registrations/:id/respond
    donationRecords: "/donor/donation-records", // GET mine
    campReviews: "/donor/camp-reviews", // CHANGED: GET, POST; /reviewable GET
    reviews: "/donor/reviews", // GET approved patient reviews
    settingsPassword: "/donor/settings/password", // PUT change password
    notifications: "/donor/notifications", // GET, unread-count, read, read-all
  },
  // CHANGED: camp organiser Profile
  // CHANGED: camp Donation camps
  campEvent: {
    camps: "/blood-bank/camps", // GET, POST; /:id PUT; /:id/cancel PATCH; /:id/units PATCH
  },
  // CHANGED: camp Donors
  campDonor: {
    donors: "/blood-bank/camp-donors", // GET ?bloodCampId; /eligible GET; /outsiders POST; /invite POST; /:id/status PATCH; /:id DELETE
  },
  // CHANGED: camp Collections + blood bank Camp handovers
  campCollection: {
    collections: "/blood-bank/camp-collections", // GET; /:id/recount PATCH; /:id/hand-over PATCH
    bankHandovers: "/blood-bank/camp-collections/bank", // /incoming GET; /:id/accept PATCH; /:id/reject PATCH
  },
  // CHANGED: camp Reports
  campReport: {
    reports: "/blood-bank/camp-reports", // GET
  },
  // CHANGED: camp Dashboard
  campDashboard: {
    dashboard: "/blood-bank/camp-dashboard", // GET
  },
  campProfile: {
    profile: "/blood-bank/camp-profile", // GET, PUT
    partnerBanks: "/blood-bank/camp-profile/partner-banks", // GET verified blood banks
  },
  // CHANGED: public Blood page (no login)
  publicCamp: {
    camps: "/public/camps", // GET ?view=upcoming | past; /:id GET
  },
  // CHANGED: real public blood banks, donors and Home counts (no login)
  publicBlood: {
    banks: "/public/blood-banks", // GET ?view=hospital | organisation
    donors: "/public/donors", // GET ?group=O+
    summary: "/public/blood-summary", // GET
  },
  // CHANGED: public driver link (no login)
  track: {
    trip: "/track", // GET /:token, PATCH /:token/location, PATCH /:token/picked-up
  },
}



