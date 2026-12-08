import { Route, Routes } from "react-router-dom";
import PublicLayout from "../components/layout/PublicLayout";
import Home from "../pages/public/Home";
import Departments from "../pages/public/Departments";
import DepartmentDoctors from "../pages/public/DepartmentDoctors";
import Doctors from "../pages/public/Doctors";
import NotFound from "../pages/public/NotFound";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import ConfirmEmail from "../pages/auth/ConfirmEmail";
import { ROUTES } from "../utility/constants";
import DoctorDetails from "../pages/public/DoctorDetails";
import MyAppointments from "../pages/patient/MyAppointments";
import MyProfile from "../pages/patient/MyProfile";
import MyVisits from "../pages/patient/MyVisits";
import MyPrescriptions from "../pages/patient/MyPrescriptions";
import PrescriptionDetails from "../pages/patient/PrescriptionDetails";
import RequireAuth from "../components/auth/RequireAuth";
function AppRouter() {
  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route element={<RequireAuth role="Patient" />}>
          <Route path={ROUTES.MY_PRESCRIPTIONS} element={<MyPrescriptions />} />
          <Route path={ROUTES.PRESCRIPTION_DETAILS} element={<PrescriptionDetails />} />
          <Route path={ROUTES.MY_VISITS} element={<MyVisits />} />
          <Route path={ROUTES.MY_PROFILE} element={<MyProfile />} />
          <Route path={ROUTES.MY_APPOINTMENTS} element={<MyAppointments />} />
        </Route>
        <Route path={ROUTES.DOCTOR_DETAILS} element={<DoctorDetails />} />
        <Route path={ROUTES.HOME} element={<Home />} />
        <Route path={ROUTES.DEPARTMENTS} element={<Departments />} />
        <Route
          path={ROUTES.DEPARTMENT_DOCTORS}
          element={<DepartmentDoctors />}
        />
        <Route path={ROUTES.DOCTORS} element={<Doctors />} />
        <Route path={ROUTES.LOGIN} element={<Login />} />
        <Route path={ROUTES.REGISTER} element={<Register />} />
        <Route path={ROUTES.CONFIRM_EMAIL} element={<ConfirmEmail />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

export default AppRouter;
