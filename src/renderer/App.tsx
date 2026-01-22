import { useEffect } from 'react';
import { Layout } from './components/common/Layout';
import { MapView } from './components/map/MapView';
import { TelemetryPanel } from './components/telemetry/TelemetryPanel';
import { MissionPanel } from './components/mission/MissionPanel';
import { MessagesPanel } from './components/common/MessagesPanel';
import { Toolbar } from './components/common/Toolbar';
import { ConnectionDialog } from './features/vehicle-connection/ConnectionDialog';
import { useVehicleStore } from './stores/vehicle-store';
import { useMissionStore } from './stores/mission-store';
import { useUIStore } from './stores/ui-store';
import { useElectronEvents } from './hooks/useElectronEvents';

function App() {
  const { panels } = useUIStore();

  // Set up electron event listeners
  useElectronEvents();

  return (
    <Layout>
      <div className="flex flex-col h-full">
        {/* Top toolbar */}
        <Toolbar />

        {/* Main content area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left panel - Telemetry */}
          {panels.telemetry && (
            <div className="w-80 border-r border-surface-overlay flex-shrink-0 overflow-hidden">
              <TelemetryPanel />
            </div>
          )}

          {/* Center - Map */}
          <div className="flex-1 relative">
            <MapView />
          </div>

          {/* Right panel - Mission */}
          {panels.mission && (
            <div className="w-96 border-l border-surface-overlay flex-shrink-0 overflow-hidden">
              <MissionPanel />
            </div>
          )}
        </div>

        {/* Bottom panel - Messages */}
        {panels.messages && (
          <div className="h-48 border-t border-surface-overlay flex-shrink-0 overflow-hidden">
            <MessagesPanel />
          </div>
        )}
      </div>

      {/* Dialogs */}
      <ConnectionDialog />
    </Layout>
  );
}

export default App;
