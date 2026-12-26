import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PublicLayout from '../components/layout/PublicLayout'
import WorkspaceLayout from '../components/layout/WorkspaceLayout'
import RequireAuth from '../components/auth/RequireAuth'
import Home from '../pages/public/Home'
import NotFound from '../pages/public/NotFound'
const ClinicLocation = lazy(() => import('../pages/public/ClinicLocation'))
const Departments = lazy(() => import('../pages/public/Departments'))
const DepartmentDoctors = lazy(() => import('../pages/public/DepartmentDoctors'))
const Doctors = lazy(() => import('../pages/public/Doctors'))
const DoctorDetails = lazy(() => import('../pages/public/DoctorDetails'))
const Login = lazy(() => import('../pages/auth/Login'))
const Register = lazy(() => import('../pages/auth/Register'))
const ConfirmEmail = lazy(() => import('../pages/auth/ConfirmEmail'))
const PasswordRecovery = lazy(() => import('../pages/auth/PasswordRecovery'))
const AccountSecurity = lazy(() => import('../pages/auth/AccountSecurity'))
const MyAppointments = lazy(() => import('../pages/patient/MyAppointments'))
const MyProfile = lazy(() => import('../pages/patient/MyProfile'))
const PatientOverview = lazy(() => import('../pages/patient/PatientOverview'))
const MyVisits = lazy(() => import('../pages/patient/MyVisits'))
const MyPrescriptions = lazy(() => import('../pages/patient/MyPrescriptions'))
const PrescriptionDetails = lazy(() => import('../pages/patient/PrescriptionDetails'))
const DoctorAppointments = lazy(
  () => import('../pages/doctor/DoctorAppointments'),
)
const DoctorProfile = lazy(() => import('../pages/doctor/DoctorProfile'))
const DoctorPatients = lazy(() => import('../pages/doctor/DoctorPatients'))
const DoctorPatient = lazy(() => import('../pages/doctor/DoctorPatient'))
const DoctorVisit = lazy(() => import('../pages/doctor/DoctorVisit'))
const AdminDepartments = lazy(() => import('../pages/admin/AdminDepartments'))
const AdminOverview = lazy(() => import('../pages/admin/AdminOverview'))
const AdminRatings = lazy(() => import('../pages/admin/AdminRatings'))
const AdminDoctors = lazy(() => import('../pages/admin/AdminDoctors'))
const DoctorWorkingHours = lazy(
  () => import('../pages/admin/DoctorWorkingHours'),
)
const AdminUsers = lazy(() => import('../pages/admin/AdminUsers'))
const AdminUserDetails = lazy(() => import('../pages/admin/AdminUserDetails'))
const AdminAppointments = lazy(() => import('../pages/admin/AdminAppointments'))
const AdminAppointmentDetails = lazy(
  () => import('../pages/admin/AdminAppointmentDetails'),
)
function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="location" element={<ClinicLocation />} />
        <Route path="departments" element={<Departments />} />
        <Route path="departments/:id/doctors" element={<DepartmentDoctors />} />
        <Route path="doctors" element={<Doctors />} />
        <Route path="doctors/:id" element={<DoctorDetails />} />
        <Route path="login" element={<Login />} />
        <Route path="register" element={<Register />} />
        <Route path="confirm-email" element={<ConfirmEmail />} />
        <Route
          path="forgot-password"
          element={<PasswordRecovery key="request" />}
        />
        <Route
          path="reset-password"
          element={<PasswordRecovery key="reset" mode="reset" />}
        />
        <Route element={<RequireAuth />}>
          <Route path="account/security" element={<AccountSecurity />} />
        </Route>
        <Route element={<RequireAuth role="Patient" />}>
          <Route path="my-overview" element={<PatientOverview />} />
          <Route path="my-profile" element={<MyProfile />} />
          <Route path="my-appointments" element={<MyAppointments />} />
          <Route path="my-visits" element={<MyVisits />} />
          <Route path="my-prescriptions" element={<MyPrescriptions />} />
          <Route
            path="my-prescriptions/:id"
            element={<PrescriptionDetails />}
          />
        </Route>
        <Route element={<RequireAuth role="Doctor" />}>
          <Route path="doctor" element={<WorkspaceLayout role="Doctor" />}>
            <Route index element={<DoctorAppointments />} />
            <Route path="profile" element={<DoctorProfile />} />
            <Route path="patients" element={<DoctorPatients />} />
            <Route path="patients/:patientId" element={<DoctorPatient />} />
            <Route
              path="patients/:patientId/visits/:visitId"
              element={<DoctorVisit />}
            />
            <Route path="prescriptions/:id" element={<PrescriptionDetails />} />
          </Route>
        </Route>
        <Route element={<RequireAuth role="Admin" />}>
          <Route path="admin" element={<WorkspaceLayout role="Admin" />}>
            <Route path="overview" element={<AdminOverview />} />
            <Route path="ratings" element={<AdminRatings />} />
            <Route index element={<Navigate to="departments" replace />} />
            <Route path="departments" element={<AdminDepartments />} />
            <Route path="doctors" element={<AdminDoctors />} />
            <Route
              path="doctors/:id/working-hours"
              element={<DoctorWorkingHours />}
            />
            <Route path="users" element={<AdminUsers />} />
            <Route path="users/:id" element={<AdminUserDetails />} />
            <Route path="appointments" element={<AdminAppointments />} />
            <Route
              path="appointments/:id"
              element={<AdminAppointmentDetails />}
            />
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
export default AppRouter
