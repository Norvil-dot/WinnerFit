import React, { useState } from 'react';
import { AuthProvider, useAuth } from './Context/AuthContext.tsx';
import { Login } from './Components/Login.tsx'
import { User } from './types/index.ts';
import { Sidebar } from './Components/Layout/Sidebart.tsx';
import { Header } from './Components/Layout/Header.tsx';
import { Subtitles } from 'lucide-react';
import { SocioList } from './Components/Socios/SociosList.tsx';
import { TrainerList } from './Components/Entrenadores/EntrenadorList.tsx';
import { TrainerForm } from './Components/Entrenadores/EntrenadorAgregar.tsx';
import { Socio, Entrenador, RutinaCompleta, Asistencia } from './types/index.ts';
import { SocioForm } from './Components/Socios/SociosAgregar.tsx';
import { RutinaList } from './Components/Rutinas/RutinaList.tsx';
import { RoutineForm } from './Components/Rutinas/RutinaAgregar.tsx';
import { AsistenciaList } from './Components/Asistencia/AsistenciaList.tsx';
import { PagosList } from './Components/Pagos/PagosList.tsx';
import { PagosForm } from './Components/Pagos/PagosForm.tsx';
import { Reports } from './Components/Informes/Reporte.tsx';
import { SocioDetalles } from './Components/Socios/SocioDetalles.tsx';
import { Dashboard } from './Components/Dashboard/Dashboard.tsx';
import { UsersList } from './Components/Users/UsersList.tsx';

function AppContent() {
  const { user } = useAuth();
  const [currentPage, setCurrentPage] = useState('dashboard');
  /* Estado para manejar la visibilidad del formulario de socios */
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [selectedMember, setSelectedMember] = useState<Socio | null>(null);
  /* estado para manejar la visibilidad del formulario de entrenadores */
  const [showTrainerForm, setShowTrainerForm] = useState(false);
  const [selectedTrainer, setSelectedTrainer] = useState<Entrenador | null>(null);
  /* Key para forzar refresh de las listas */
  const [refreshKey, setRefreshKey] = useState(0);

  /* estado para manejar la visibilidad del formulario de rutinas */
  const [showRutinaForm, setShowRutinaForm] = useState(false);
  const [selectedRutina, setSelectedRutina] = useState<RutinaCompleta | null>(null);

  /* estado para manejar la visibilidad del formulario de pagos */
  const [showPaymentForm, setShowPaymentForm] = useState(false);

  const [viewingMember, setViewingMember] = useState<Socio | null>(null);
  // ... resto: lógica de navegación, sidebar, etc...
  if (!user) {
    return <Login />;
  }

  const getPageTitle = () => {
    switch (currentPage) {
      case 'dashboard': return 'Dashboard';
      case 'members': return 'Gestión de Socios';
      case 'trainers': return 'Gestión de Entrenadores';
      case 'routines': return 'Gestión de Rutinas';
      case 'attendance': return 'Control de Asistencias';
      case 'payments': return 'Gestión de Pagos';
      case 'classes': return 'Programación de Clases';
      case 'reports': return 'Informes y Estadísticas';
      case 'users': return 'Gestión de Usuarios';
      default: return 'Winner Fit Gym';
    }
  };

  const getPageSubtitle = () => {
    switch (currentPage) {
      case 'dashboard': return 'Resumen general del gimnasio';
      case 'members': return 'Administra la información de todos los socios';
      case 'trainers': return 'Gestiona el equipo de entrenadores';
      case 'routines': return 'Crea y asigna rutinas personalizadas';
      case 'attendance': return 'Registra y supervisa las asistencias';
      case 'payments': return 'Controla pagos y mensualidades';
      case 'classes': return 'Organiza clases grupales y horarios';
      case 'reports': return 'Análisis y reportes detallados';
      case 'users': return 'Administra la información de todos los usuarios';
      default: return '';
    }
  };

  const renderContent = () => {
    switch (currentPage) {
      case 'dashboard':
        return <Dashboard />;
      case 'members':
        return (
          <SocioList
            key={refreshKey}
            onEdit={(socio) => {
              setSelectedMember(socio);
              setShowMemberForm(true);
            }}
            onView={(socio) => setViewingMember(socio)}
            onAdd={() => {
              setSelectedMember(null);
              setShowMemberForm(true);
            }}
          />);
      case 'trainers':
        return (
          <TrainerList
            key={refreshKey}
            onEdit={(entrenador) => {
              setSelectedTrainer(entrenador);
              setShowTrainerForm(true);
            }}
            onAdd={() => {
              setSelectedTrainer(null);
              setShowTrainerForm(true);
            }}
          />

        );
      case 'routines':
        return (
          <RutinaList
            key={refreshKey}
            onEdit={(rutina) => {
              setSelectedRutina(rutina);
              setShowRutinaForm(true);
            }}
            onAdd={() => {
              setSelectedRutina(null);
              setShowRutinaForm(true);
            }}
          />
        );
      case 'attendance':
        return (
          <AsistenciaList />
        );

      case 'payments':
        return (
          <PagosList
            key={refreshKey}
            onAdd={() => setShowPaymentForm(true)} />
        );

      case 'reports':
        return (
          <Reports
            key={refreshKey}
          />
        );
      case 'users':
        return (
          <UsersList key={refreshKey} />
        );
      default:
        return <Dashboard />;
    }
  }


  // Si hay usuario, renderiza toda la app...
  return (
    <div className="flex h-screen bg-gray-50">
      {/* SIDEBAR */}
      <Sidebar currentPage={currentPage} onPageChange={setCurrentPage} />

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <Header title={getPageTitle()} subtitle={getPageSubtitle()} />
        <main className="flex-1 overflow-y-auto p-6">
          {renderContent()}
        </main>
      </div>

      {/* Modals */}
      {showMemberForm && (
        <SocioForm
          socioup={selectedMember}
          onClose={() => {
            setShowMemberForm(false);
            setSelectedMember(null);
          }}
          onSave={() => setRefreshKey(prev => prev + 1)}  //  Incrementa el key para refrescar la lista

        />
      )}

      {showTrainerForm && (
        <TrainerForm
          entrenador={selectedTrainer}
          onClose={() => {
            setShowTrainerForm(false);
            setSelectedTrainer(null);
          }}
          onSave={() => setRefreshKey(prev => prev + 1)}  //  Incrementa el key para refrescar la lista
        />
      )}

      {showRutinaForm && (
        <RoutineForm
          rutinaCompleta={selectedRutina}
          onClose={() => {
            setShowRutinaForm(false);
            setSelectedRutina(null);
          }}
          onSave={() => setRefreshKey(prev => prev + 1)}  //  Incrementa el key para refrescar la lista
        />
      )}
      {showPaymentForm && (
        <PagosForm
          onClose={() => {
            setShowPaymentForm(false);
          }}
          onSave={() => setRefreshKey(prev => prev + 1)}  //  Incrementa el key para refrescar la lista
        />
      )}

      {viewingMember && (
        <SocioDetalles
          socio={viewingMember}
          onClose={() => {
            setViewingMember(null);
          }}
        />
      )}
    </div>
    // ...estructura con sidebar, header y contenidos...

  );
}

function App() {

  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App
