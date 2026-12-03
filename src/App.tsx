import { BrowserRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { PageTitle } from '@/components/PageTitle';
import { LiveDataRoute } from '@/components/LiveDataRoute';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { NotificationProvider } from '@/contexts/NotificationContext';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { I18nProvider } from '@/contexts/I18nContext';
import { Toaster } from 'sonner';
import { useEffect } from 'react';
import AuthLoadingScreen from '@/components/ui/auth-loading-screen';
import PartnerDashboard from '@/pages/PartnerDashboard';
import SignIn from '@/pages/SignIn';
import SignUp from '@/pages/SignUp';
import Index from '@/pages/Index';
import Challenges from '@/pages/Challenges';
import Projects from '@/pages/Projects';
import Community from '@/pages/Community';
import Dashboard from '@/pages/Dashboard';
import ForgotPassword from '@/pages/ForgotPassword';
import PartnerPending from '@/pages/PartnerPending';
import AdminLogin from '@/pages/AdminLogin';
import AdminDashboard from '@/pages/AdminDashboard';
import ChallengeView from '@/pages/ChallengeView';
import VerifyAction from '@/pages/VerifyAction';
import EmailVerification from '@/pages/EmailVerification';
import Onboarding from '@/pages/Onboarding';
import NotFound from '@/pages/NotFound';
import UserProfile from '@/pages/UserProfile';
import TeamDetails from '@/pages/TeamDetails';
import EventDetails from '@/pages/EventDetails';
import HelpCenter from '@/pages/HelpCenter';
import TermsOfService from '@/pages/TermsOfService';
import PrivacyPolicy from '@/pages/PrivacyPolicy';
import CookiePolicy from '@/pages/CookiePolicy';
import { CookieBanner } from '@/components/cookies/CookieBanner';
import ProjectView from '@/components/dashboard/projects/ProjectView';
import ProjectShowcase from '@/pages/ProjectShowcase';
import Organizers from '@/pages/Organizers';
import { auth } from '@/lib/firebase';
import { useParams } from 'react-router-dom';

const PartnerRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/signin');
      } else if (user.userType !== 'partner') {
        // Silently redirect to appropriate dashboard based on role
        if (user.userType === 'admin') {
          navigate('/admin/dashboard');
        } else if (user.userType === 'participant') {
          navigate('/dashboard');
        } else {
          navigate('/signin');
        }
      } else if (!auth.currentUser?.emailVerified) {
        // Redirect to email verification if not verified
        navigate('/email-verification');
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <AuthLoadingScreen />;
  }

  return user?.userType === 'partner' && auth.currentUser?.emailVerified ? children : null;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!user || user.userType !== 'admin')) {
      navigate('/signin');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <AuthLoadingScreen />;
  }

  return user?.userType === 'admin' ? children : null;
}

const ParticipantRoute = ({ children }) => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        navigate('/signin');
      } else if (user.userType !== 'participant') {
        // Silently redirect to appropriate dashboard based on role
        if (user.userType === 'admin') {
          navigate('/admin/dashboard');
        } else if (user.userType === 'partner') {
          navigate('/partner/dashboard');
        } else {
          navigate('/signin');
        }
      } else if (!auth.currentUser?.emailVerified) {
        // Redirect to email verification if not verified
        navigate('/email-verification');
      }
    }
  }, [user, loading, navigate]);

  if (loading) {
    return <AuthLoadingScreen />;
  }

  return user?.userType === 'participant' && auth.currentUser?.emailVerified ? children : null;
}

const ProjectViewWrapper = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  return (
    <ParticipantRoute>
      <ProjectView 
        projectId={id || ''} 
        onBack={() => navigate('/dashboard/projects')}
        setActiveView={(view, data) => {
          if (view === 'projects') {
            navigate('/dashboard/projects');
          } else {
            navigate('/dashboard');
          }
        }}
      />
    </ParticipantRoute>
  );
};

function App() {
  return (
    <I18nProvider>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <Router future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
              <PageTitle />
              <CookieBanner />
              <Routes>
                <Route path="/" element={<Index />} />
                <Route path="/signin" element={<SignIn />} />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route path="/signup" element={<SignUp />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/challenges" element={<LiveDataRoute><Challenges /></LiveDataRoute>} />
                <Route path="/challenge/:id" element={<LiveDataRoute><ChallengeView /></LiveDataRoute>} />
                <Route path="/projects" element={<LiveDataRoute><Projects /></LiveDataRoute>} />
                <Route path="/p/:id" element={<LiveDataRoute><ProjectShowcase /></LiveDataRoute>} />
                <Route path="/project/:id" element={<ProjectViewWrapper />} />
                <Route path="/community" element={<LiveDataRoute><Community /></LiveDataRoute>} />
                <Route path="/community/people" element={<LiveDataRoute><Community /></LiveDataRoute>} />
                <Route path="/community/teams" element={<LiveDataRoute><Community /></LiveDataRoute>} />
                <Route path="/community/events" element={<LiveDataRoute><Community /></LiveDataRoute>} />
                <Route path="/u/:id" element={<LiveDataRoute><UserProfile /></LiveDataRoute>} />
                <Route path="/t/:id" element={<LiveDataRoute><TeamDetails /></LiveDataRoute>} />
                <Route path="/e/:id" element={<LiveDataRoute><EventDetails /></LiveDataRoute>} />
                <Route path="/organizers" element={<Organizers />} />
                <Route path="/help" element={<HelpCenter />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/cookies" element={<CookiePolicy />} />
                <Route path="/verify" element={<VerifyAction />} />
                <Route path="/email-verification" element={<EmailVerification />} />
                <Route 
                  path="/onboarding" 
                  element={
                    <ParticipantRoute>
                      <Onboarding />
                    </ParticipantRoute>
                  } 
                />
                {/* Dashboard routes with wildcards for deep linking */}
                <Route 
                  path="/dashboard/*" 
                  element={
                    <ParticipantRoute>
                      <Dashboard />
                    </ParticipantRoute>
                  }
                />
                <Route path="/partner-pending" element={<PartnerPending />} />
                <Route 
                  path="/partner/dashboard/*" 
                  element={
                    <PartnerRoute>
                      <PartnerDashboard />
                    </PartnerRoute>
                  } 
                />
                <Route 
                  path="/admin/dashboard/*" 
                  element={
                    <AdminRoute>
                      <AdminDashboard />
                    </AdminRoute>
                  }
                />
                <Route path="*" element={<NotFound />} />
              </Routes>
              <Toaster />
            </Router>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </I18nProvider>
  );
}

export default App;
