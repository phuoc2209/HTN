import AppRoutes from './routes/AppRoutes';
import { AttendanceProvider } from './contexts/AttendanceContext';
import { NotificationProvider } from './contexts/NotificationContext';

function App() {
  return (
    <AttendanceProvider>
      <NotificationProvider>
        <AppRoutes />
      </NotificationProvider>
    </AttendanceProvider>
  );
}

export default App;