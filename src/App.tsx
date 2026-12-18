import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext.tsx'
import { NavigationGuardProvider } from './context/NavigationGuardContext.tsx'
import MainLayout from './layouts/MainLayout.tsx'
import ProtectedRoute from './components/ProtectedRoute.tsx'
import AuthModal from './components/AuthModal.tsx'
import CallReminder from './components/CallReminder.tsx'
import LandingPage from './pages/LandingPage.tsx'
import HomePage from './pages/HomePage.tsx'
import BookingsPage from './pages/BookingsPage.tsx'
import AvailabilityPage from './pages/AvailabilityPage.tsx'
import WebsitePreviewPage from './pages/WebsitePreviewPage.tsx'

function AppModals() {
  const { isModalOpen } = useAuth()

  return (
    <>
      {isModalOpen && <AuthModal />}
      <CallReminder />
    </>
  )
}

function AuthRedirect() {
  const { isAuthenticated, isLoading, user } = useAuth()

  if (isLoading) return null

  // Only redirect fully onboarded users — incomplete users stay on landing (modal handles onboarding)
  if (isAuthenticated && user?.profileComplete) {
    if (!user.siteCustomized) return <Navigate to="/website-preview" replace />
    return <Navigate to="/dashboard/home" replace />
  }

  return <LandingPage />
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <NavigationGuardProvider>
        <AppModals />
        <Routes>
          <Route path="/" element={<AuthRedirect />} />

          <Route
            path="/website-preview"
            element={
              <ProtectedRoute>
                <WebsitePreviewPage />
              </ProtectedRoute>
            }
          />

          <Route element={<MainLayout />}>
            <Route
              path="/dashboard/home"
              element={
                <ProtectedRoute>
                  <HomePage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/bookings"
              element={
                <ProtectedRoute>
                  <BookingsPage />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/bookings/availability"
              element={
                <ProtectedRoute>
                  <AvailabilityPage />
                </ProtectedRoute>
              }
            />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </NavigationGuardProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
