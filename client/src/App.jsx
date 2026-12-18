import AppRoutes from './routes/AppRoutes';
import AuthProvider from './context/AuthProvider.jsx';

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
