import { SiteLayout } from './components/SiteLayout';
import { CampusProvider } from './context/CampusContext';
import { AboutPage } from './pages/AboutPage';
import { AcademicsPage } from './pages/AcademicsPage';
import { AdmissionsPage } from './pages/AdmissionsPage';
import { AlumniPage } from './pages/AlumniPage';
import { CampusLifePage } from './pages/CampusLifePage';
import { DepartmentsPage } from './pages/DepartmentsPage';
import { EventsPage } from './pages/EventsPage';
import { FacultyPage } from './pages/FacultyPage';
import { HomePage } from './pages/HomePage';
import { LibraryPage } from './pages/LibraryPage';
import { PlacementsPage } from './pages/PlacementsPage';
import { PortalPage } from './pages/PortalPage';
import { ResearchPage } from './pages/ResearchPage';
import { SmartCampusPage } from './pages/SmartCampusPage';
import { useHashRouter } from './router/useHashRouter';

function AppRouterView() {
  const { match, navigate } = useHashRouter();

  const renderPage = () => {
    switch (match.path) {
      case '/':
        return <HomePage onNavigate={navigate} />;
      case '/academics':
        return <AcademicsPage initialQuery={match.query} />;
      case '/departments':
        return <DepartmentsPage selectedDeptId={match.subId} onNavigate={navigate} />;
      case '/faculty':
        return <FacultyPage initialQuery={match.query} />;
      case '/research':
        return <ResearchPage initialQuery={match.query} />;
      case '/library':
        return <LibraryPage />;
      case '/campus-life':
        return <CampusLifePage />;
      case '/smart-campus':
        return <SmartCampusPage />;
      case '/events':
        return <EventsPage />;
      case '/admissions':
        return <AdmissionsPage />;
      case '/placements':
        return <PlacementsPage />;
      case '/alumni':
        return <AlumniPage />;
      case '/portal':
        return <PortalPage onNavigate={navigate} />;
      case '/about':
        return <AboutPage onNavigate={navigate} />;
      default:
        return <HomePage onNavigate={navigate} />;
    }
  };

  return (
    <SiteLayout currentPath={match.path} onNavigate={navigate}>
      {renderPage()}
    </SiteLayout>
  );
}

export function App() {
  return (
    <CampusProvider>
      <AppRouterView />
    </CampusProvider>
  );
}

export default App;
