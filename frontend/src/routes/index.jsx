import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import Login from '../pages/Login';
import DashboardLayout from '../layouts/DashboardLayout';
import RegisterPatient from '../pages/receptionist/RegisterPatient';
import BookAppointment from '../pages/receptionist/BookAppointment';
import ReceptionistDashboard from '../pages/receptionist/Dashboard';
import DoctorDashboard from '../pages/doctor/Dashboard';
import DoctorSchedule from '../pages/doctor/Schedule';
import DoctorPatients from '../pages/doctor/Patients';
import AdminDashboard from '../pages/admin/Dashboard';
import PatientsList from '../pages/admin/PatientsList';
import DoctorsList from '../pages/admin/DoctorsList';
import ReceptionistsList from '../pages/admin/ReceptionistsList';
import AppointmentsList from '../pages/admin/AppointmentsList';
import Reports from '../pages/admin/Reports';
import RegisterUser from '../pages/admin/RegisterUser';
import Profile from '../pages/Profile';


const router = createBrowserRouter([
  { path: '/', element: <Login /> },
  { 
    path: '/admin-dashboard', 
    element: (
      <DashboardLayout title="Admin Dashboard" role="Admin">
        <AdminDashboard />
      </DashboardLayout>
    )
  },
  { 
    path: '/admin-dashboard/patients', 
    element: (
      <DashboardLayout title="Patients" role="Admin">
        <PatientsList />
      </DashboardLayout>
    )
  },
  { 
    path: '/admin-dashboard/doctors', 
    element: (
      <DashboardLayout title="Doctors" role="Admin">
        <DoctorsList />
      </DashboardLayout>
    )
  },
  { 
    path: '/admin-dashboard/receptionists', 
    element: (
      <DashboardLayout title="Receptionists" role="Admin">
        <ReceptionistsList />
      </DashboardLayout>
    )
  },
  { 
    path: '/admin-dashboard/appointments', 
    element: (
      <DashboardLayout title="Appointments" role="Admin">
        <AppointmentsList />
      </DashboardLayout>
    )
  },
  { 
    path: '/admin-dashboard/reports', 
    element: (
      <DashboardLayout title="Reports" role="Admin">
        <Reports />
      </DashboardLayout>
    )
  },
  { 
    path: '/admin-dashboard/register-user', 
    element: (
      <DashboardLayout title="Register User" role="Admin">
        <RegisterUser />
      </DashboardLayout>
    )
  },
  { 
    path: '/doctor-dashboard', 
    element: (
      <DashboardLayout title="Doctor Dashboard" role="Doctor">
        <DoctorDashboard />
      </DashboardLayout>
    )
  },
  { 
    path: '/doctor-dashboard/schedule', 
    element: (
      <DashboardLayout title="My Schedule" role="Doctor">
        <DoctorSchedule />
      </DashboardLayout>
    )
  },
  { 
    path: '/doctor-dashboard/patients', 
    element: (
      <DashboardLayout title="My Patients" role="Doctor">
        <DoctorPatients />
      </DashboardLayout>
    )
  },
  { 
    path: '/receptionist-dashboard', 
    element: (
      <DashboardLayout title="Receptionist Dashboard" role="Receptionist">
        <ReceptionistDashboard />
      </DashboardLayout>
    )
  },
  { 
    path: '/receptionist-dashboard/register-patient', 
    element: (
      <DashboardLayout title="Register Patient" role="Receptionist">
        <RegisterPatient />
      </DashboardLayout>
    )
  },
  { 
    path: '/receptionist-dashboard/book-appointment', 
    element: (
      <DashboardLayout title="Book Appointment" role="Receptionist">
        <BookAppointment />
      </DashboardLayout>
    )
  },
  { 
    path: '/receptionist-dashboard/appointments', 
    element: (
      <DashboardLayout title="Appointments" role="Receptionist">
        <AppointmentsList />
      </DashboardLayout>
    )
  },
  { 
    path: '/admin-dashboard/profile', 
    element: (
      <DashboardLayout title="My Profile" role="Admin">
        <Profile />
      </DashboardLayout>
    )
  },
  { 
    path: '/doctor-dashboard/profile', 
    element: (
      <DashboardLayout title="My Profile" role="Doctor">
        <Profile />
      </DashboardLayout>
    )
  },
  { 
    path: '/receptionist-dashboard/profile', 
    element: (
      <DashboardLayout title="My Profile" role="Receptionist">
        <Profile />
      </DashboardLayout>
    )
  },
  { 
    path: '/receptionist-dashboard/doctors', 
    element: (
      <DashboardLayout title="Doctor Registry" role="Receptionist">
        <DoctorsList />
      </DashboardLayout>
    )
  },
  { 
    path: '/receptionist-dashboard/patients', 
    element: (
      <DashboardLayout title="Patients Registry" role="Receptionist">
        <PatientsList />
      </DashboardLayout>
    )
  },
]);

export default function AppRouter() {
  return <RouterProvider router={router} />;
}