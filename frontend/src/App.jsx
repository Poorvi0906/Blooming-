import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import AnnouncementsPage from './pages/shared/AnnouncementsPage';
import ChatRoomPage from './pages/shared/ChatRoomPage';
import AdminDashboard from './pages/admin/AdminDashboard';
import StudentsPage from './pages/admin/StudentsPage';
import TeachersPage from './pages/admin/TeachersPage';
import ClassesPage from './pages/admin/ClassesPage';
import ActivitiesCataloguePage from './pages/admin/ActivitiesCataloguePage';
import TeacherDashboard from './pages/teacher/TeacherDashboard';
import AttendancePage from './pages/teacher/AttendancePage';
import ActivitySessionsPage from './pages/teacher/ActivitySessionsPage';
import ObservationsPage from './pages/teacher/ObservationsPage';
import ClassProgressPage from './pages/teacher/ClassProgressPage';
import ParentNotesPage from './pages/teacher/ParentNotesPage';
import ParentDashboard from './pages/parent/ParentDashboard';
import ChildProgressPage from './pages/parent/ChildProgressPage';
import ChildAttendancePage from './pages/parent/ChildAttendancePage';
import ChildActivitiesPage from './pages/parent/ChildActivitiesPage';
import ParentFeedbackPage from './pages/parent/ParentFeedbackPage';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/students"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <StudentsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/teachers"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <TeachersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/classes"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ClassesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/activities"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ActivitiesCataloguePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/announcements"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AnnouncementsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/chat"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ChatRoomPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/teacher"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <TeacherDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/attendance"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <AttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/sessions"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <ActivitySessionsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/observations"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <ObservationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/progress"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <ClassProgressPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/parent-notes"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <ParentNotesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/chat"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <ChatRoomPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/teacher/announcements"
            element={
              <ProtectedRoute allowedRoles={['teacher']}>
                <AnnouncementsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/parent"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ParentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/parent/progress"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ChildProgressPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/parent/attendance"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ChildAttendancePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/parent/activities"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ChildActivitiesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/parent/daily-feedback"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ParentFeedbackPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/parent/chat"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <ChatRoomPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/parent/announcements"
            element={
              <ProtectedRoute allowedRoles={['parent']}>
                <AnnouncementsPage />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
