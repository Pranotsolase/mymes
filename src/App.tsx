import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import { Container, AppBar, Toolbar, Typography, Box, Button } from '@mui/material'
import { Toaster } from 'react-hot-toast'
import { useEffect } from 'react'
import Home from './pages/Home'
import Bill from './pages/Bill'
import History from './pages/History'
import Login from './pages/Login'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import './App.css'

// Protected route component
const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { isAuthenticated } = useAuth();
  
  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }
  
  return <>{children}</>;
};

// Navigation with conditional rendering based on auth status
const Navigation = () => {
  const { isAuthenticated, logout, user } = useAuth();
  
  return (
    <AppBar position="static" sx={{ mb: 4 }}>
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Mess App {isAuthenticated && `- ${user?.username}`}
        </Typography>
        <Box>
          {isAuthenticated ? (
            <>
              <Button color="inherit" component={Link} to="/">
                Home
              </Button>
              <Button color="inherit" component={Link} to="/history">
                History
              </Button>
              <Button color="inherit" component={Link} to="/bill">
                Bill
              </Button>
              <Button color="inherit" onClick={logout}>
                Logout
              </Button>
            </>
          ) : (
            <Button color="inherit" component={Link} to="/login">
              Login
            </Button>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

function App() {
  useEffect(() => {
    // Handle aria-hidden warnings by monitoring focus changes
    const handleFocusChange = () => {
      const focusedElement = document.activeElement;
      if (focusedElement) {
        const ariaHiddenParent = focusedElement.closest('[aria-hidden="true"]');
        if (ariaHiddenParent) {
          // Remove aria-hidden from parent if it contains focused element
          ariaHiddenParent.removeAttribute('aria-hidden');
        }
      }
    };

    // Add event listeners
    document.addEventListener('focusin', handleFocusChange);
    document.addEventListener('focusout', handleFocusChange);

    // Cleanup
    return () => {
      document.removeEventListener('focusin', handleFocusChange);
      document.removeEventListener('focusout', handleFocusChange);
    };
  }, []);

  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster position="top-center" />
        <Navigation />
        
        <Container maxWidth="md">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/" element={
              <ProtectedRoute>
                <Home />
              </ProtectedRoute>
            } />
            <Route path="/bill" element={
              <ProtectedRoute>
                <Bill />
              </ProtectedRoute>
            } />
            <Route path="/history" element={
              <ProtectedRoute>
                <History />
              </ProtectedRoute>
            } />
          </Routes>
        </Container>
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
