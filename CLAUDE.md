# CLAUDE.md - Airlogix Mission Planner

## Project Overview

**Company:** Airlogix (airlogix.io)
**Product:** Next-generation mission planner for ArduPilot firmware UAVs
**Codename:** Airlogix Ground Control (AGC)

This is a cross-platform desktop application for planning, executing, and managing UAV missions. It targets commercial drone operators who need advanced capabilities beyond existing tools like Mission Planner or QGroundControl.

---

## Target Users

- Commercial drone operators (surveying, inspection, agriculture, delivery)
- Fleet managers overseeing multiple vehicles and pilots
- Pilots executing complex multi-vehicle operations
- Compliance officers needing audit trails and regulatory documentation

---

## Core Differentiators

1. **Advanced Path Planning** - Terrain-following, multi-vehicle deconfliction, optimized survey patterns
2. **Superior UX** - Modern interface, intuitive workflows, customizable layouts
3. **Multi-Vehicle Coordination** - Simultaneous control and monitoring of drone swarms
4. **Payload Integration** - First-class support for cameras, sensors, and custom payloads
5. **Compliance-First Design** - Built-in Remote ID, UTM integration, audit logging

---

## Technology Stack

### Frontend
- **Electron** - Cross-platform desktop shell (Mac + Windows)
- **React 18+** - UI framework with functional components and hooks
- **TypeScript** - Strict mode enabled, no `any` types
- **Zustand** - Lightweight state management
- **React Query (TanStack Query)** - Server state and caching
- **MapLibre GL JS** - Vector maps with offline support
- **Tailwind CSS** - Utility-first styling
- **Radix UI** - Accessible component primitives

### Native Layer
- **Rust** - Performance-critical modules compiled to native Node addon via NAPI-RS
- **tokio** - Async runtime for concurrent connections
- **mavlink crate** - MAVLink protocol parsing (github.com/mavlink/rust-mavlink)
- **serialport** - Serial communication

### Backend/Persistence
- **SQLite** - Local database via better-sqlite3
- **PostgreSQL** - Optional cloud sync for fleet management
- **Prisma** - Database ORM and migrations

### Build & Tooling
- **Vite** - Frontend bundling
- **electron-builder** - Application packaging
- **pnpm** - Package manager
- **Vitest** - Unit testing
- **Playwright** - E2E testing

---

## Architecture

```
src/
├── main/                    # Electron main process
│   ├── index.ts            # Entry point
│   ├── ipc/                # IPC handlers
│   ├── windows/            # Window management
│   └── services/           # Main process services
│
├── renderer/               # React application
│   ├── App.tsx
│   ├── components/         # Reusable UI components
│   │   ├── common/        # Buttons, inputs, modals
│   │   ├── map/           # Map and overlay components
│   │   ├── telemetry/     # Instrument displays
│   │   ├── mission/       # Mission planning UI
│   │   ├── fleet/         # Fleet management UI
│   │   └── video/         # Video feed components
│   │
│   ├── features/          # Feature modules (colocated logic)
│   │   ├── mission-planner/
│   │   ├── vehicle-connection/
│   │   ├── fleet-management/
│   │   ├── compliance/
│   │   └── settings/
│   │
│   ├── hooks/             # Custom React hooks
│   ├── stores/            # Zustand stores
│   ├── lib/               # Utilities and helpers
│   └── types/             # TypeScript type definitions
│
├── native/                # Rust native modules
│   ├── src/
│   │   ├── lib.rs        # NAPI-RS exports
│   │   ├── mavlink/      # MAVLink protocol handling
│   │   ├── vehicle/      # Vehicle state management
│   │   ├── connection/   # Serial/UDP/TCP connections
│   │   ├── path/         # Path planning algorithms
│   │   └── geofence/     # Geofence calculations
│   │
│   ├── Cargo.toml
│   └── build.rs
│
├── shared/               # Shared between main/renderer
│   ├── constants.ts
│   ├── types.ts
│   └── ipc-channels.ts
│
└── database/
    ├── schema.prisma
    └── migrations/
```

---

## Key Data Models

### Vehicle
```typescript
interface Vehicle {
  id: string;
  name: string;
  type: VehicleType; // COPTER, PLANE, ROVER, SUB
  firmwareVersion: string;
  systemId: number;
  componentId: number;
  connectionUri: string; // e.g., "serial:///dev/ttyUSB0:57600" or "udp://192.168.1.10:14550"
  status: ConnectionStatus;
  lastSeen: Date;
  parameters: Map<string, ParameterValue>;
  capabilities: VehicleCapabilities;
}
```

### Mission
```typescript
interface Mission {
  id: string;
  name: string;
  description?: string;
  vehicleId?: string;
  items: MissionItem[];
  geofence?: Geofence;
  rallyPoints: RallyPoint[];
  createdAt: Date;
  updatedAt: Date;
  status: MissionStatus;
  complianceData?: ComplianceMetadata;
}

interface MissionItem {
  seq: number;
  command: MAVCmd;
  frame: MAVFrame;
  param1: number;
  param2: number;
  param3: number;
  param4: number;
  latitude: number;
  longitude: number;
  altitude: number;
  autocontinue: boolean;
}
```

### Telemetry
```typescript
interface VehicleTelemetry {
  timestamp: number;
  position: {
    lat: number;
    lon: number;
    altMSL: number;
    altAGL: number;
  };
  attitude: {
    roll: number;
    pitch: number;
    yaw: number;
  };
  velocity: {
    groundspeed: number;
    airspeed: number;
    climbRate: number;
  };
  battery: {
    voltage: number;
    current: number;
    remaining: number;
  };
  gps: {
    fixType: GPSFixType;
    satellites: number;
    hdop: number;
  };
  flightMode: string;
  armed: boolean;
  systemStatus: MAVState;
}
```

---

## MAVLink Integration

### Supported Message Types (Priority)

**Incoming (Vehicle -> GCS):**
- HEARTBEAT - Connection status, vehicle type, flight mode
- GLOBAL_POSITION_INT - Position telemetry
- ATTITUDE - Orientation
- VFR_HUD - Flight instruments
- SYS_STATUS - Battery, sensors
- GPS_RAW_INT - GPS quality
- MISSION_CURRENT - Active waypoint
- MISSION_ITEM_REACHED - Waypoint completion
- STATUSTEXT - Vehicle messages
- PARAM_VALUE - Parameter responses
- COMMAND_ACK - Command confirmations

**Outgoing (GCS -> Vehicle):**
- HEARTBEAT - GCS heartbeat
- COMMAND_LONG - Commands (arm, takeoff, RTL, etc.)
- MISSION_COUNT, MISSION_ITEM_INT - Mission upload
- MISSION_REQUEST_LIST, MISSION_REQUEST_INT - Mission download
- PARAM_REQUEST_LIST, PARAM_SET - Parameter management
- SET_MODE - Flight mode changes

### Connection Types
- **Serial** - Direct USB/radio connection
- **UDP** - Network connection (companion computer, SITL)
- **TCP** - Network connection (some telemetry radios)

### MAVLink 2 Features to Support
- Message signing for security
- Message extensions
- Empty-byte payload truncation

---

## Compliance Requirements

### Remote ID (ASTM F3411 / FAA Part 89)
- Display broadcast Remote ID data from nearby aircraft
- Generate operator ID for controlled aircraft
- Log Remote ID compliance data

### Flight Logging
- Automatic flight log generation on arm/disarm
- Export formats: KML, CSV, MAVLink tlog, custom JSON
- Include: flight path, telemetry, events, pilot info

### Pre-flight Checklists
- Configurable checklist templates
- Required sign-off before mission start
- Stored with audit trail

### Airspace Integration
- Display controlled airspace (from FAA/local authority data)
- LAANC authorization workflow (future)
- UTM service provider integration hooks

---

## UI/UX Guidelines

### Design Principles
1. **Information Density** - Show critical data at a glance without clutter
2. **Progressive Disclosure** - Advanced features available but not overwhelming
3. **Keyboard-First** - Power users can operate entirely via keyboard
4. **Dark Mode Default** - Reduce eye strain in field conditions
5. **Responsive Panels** - Resizable, dockable panels for custom layouts

### Color Coding Standards
- Green - Normal, safe, armed-ready
- Yellow - Warning, attention needed
- Red - Critical, error, danger
- Blue - Informational, selected
- Gray - Inactive, disabled

### Map Conventions
- Vehicle icons show heading
- Waypoints numbered sequentially
- Survey areas show coverage pattern
- Geofences shown as semi-transparent overlays
- No-fly zones in red hatching

---

## Development Commands

```bash
# Install dependencies
pnpm install

# Development mode (hot reload)
pnpm dev

# Build Rust native module
pnpm build:native

# Build application
pnpm build

# Package for distribution
pnpm package

# Run tests
pnpm test

# Run E2E tests
pnpm test:e2e

# Lint and format
pnpm lint
pnpm format

# Type check
pnpm typecheck
```

---

## Environment Variables

```env
# Development
VITE_MAP_STYLE_URL=       # MapLibre style URL
VITE_ELEVATION_API_URL=   # Terrain elevation service

# Optional cloud services
DATABASE_URL=             # PostgreSQL connection (if using cloud sync)
LAANC_API_KEY=           # Airspace authorization API
REMOTE_ID_SERVICE_URL=   # Remote ID network service
```

---

## Testing Strategy

### Unit Tests (Vitest)
- Pure functions and utilities
- Zustand store logic
- Mission planning algorithms
- MAVLink message parsing

### Integration Tests
- IPC communication between main/renderer
- Database operations
- Rust native module bindings

### E2E Tests (Playwright)
- Mission planning workflows
- Vehicle connection flow
- Settings and configuration

### SITL Testing
- Use ArduPilot SITL for realistic vehicle simulation
- Docker container with pre-configured SITL
- Automated test scenarios

---

## Code Style & Conventions

### TypeScript
- Strict mode enabled
- No `any` types - use `unknown` and type guards
- Prefer interfaces over type aliases for object shapes
- Use barrel exports (index.ts) for public module APIs

### React
- Functional components only
- Custom hooks for reusable logic
- Colocate tests with components (`Component.test.tsx`)
- Use React.memo() sparingly and intentionally

### Rust
- Follow Rust API guidelines
- Use `thiserror` for error types
- Comprehensive error handling - no unwrap() in library code
- Document public APIs with rustdoc

### Git
- Conventional commits (feat:, fix:, docs:, refactor:, etc.)
- Feature branches from `develop`
- PR reviews required for `main` and `develop`

---

## Performance Targets

- **Startup time:** < 3 seconds to usable UI
- **Telemetry latency:** < 50ms from vehicle to display
- **Map rendering:** 60fps during mission planning
- **Memory usage:** < 500MB typical, < 1GB with video
- **Connection capacity:** 10+ simultaneous vehicles

---

## Security Considerations

- MAVLink 2 signing for authenticated connections
- Encrypted local database for sensitive data
- No credentials stored in plaintext
- Audit logging for compliance-critical actions
- Input validation on all mission parameters

---

## Future Considerations (Not in Initial Scope)

- Cloud-based fleet management dashboard
- Mobile companion app
- AI-powered anomaly detection
- Automated mission optimization
- Integration with specific payload SDKs
- Multi-operator coordination

---

## AI Assistant Guidelines

### When Working on This Repository

1. **Read before writing**: Always read relevant files before making changes
2. **Understand MAVLink context**: Reference MAVLink documentation when working on protocol code
3. **Safety-critical awareness**: UAV control software has real-world consequences - be extra careful
4. **Minimal changes**: Make focused changes that address the specific task
5. **Preserve patterns**: Match existing code patterns and formatting
6. **Test thoroughly**: Run tests to verify changes don't break functionality

### Things to Avoid

- Don't add unnecessary dependencies
- Don't introduce security vulnerabilities (especially in connection handling)
- Don't use `any` types in TypeScript
- Don't use `unwrap()` in Rust library code
- Don't skip error handling - UAV software must be robust
- Don't change MAVLink message handling without understanding the protocol

### Critical Safety Notes

- Vehicle arming/disarming commands must have explicit user confirmation
- Geofence violations should trigger immediate warnings
- Never auto-execute commands that could cause vehicle movement
- Always validate mission parameters before upload

---

## Resources

### ArduPilot Documentation
- https://ardupilot.org/dev/
- https://mavlink.io/en/

### MAVLink Message Reference
- https://mavlink.io/en/messages/common.html
- https://mavlink.io/en/messages/ardupilotmega.html

### Regulatory
- FAA Remote ID: https://www.faa.gov/uas/getting_started/remote_id
- ASTM F3411: Remote ID standard specification

---

## Contact

Questions about this project should be directed to the Airlogix development team.

---

## Changelog

| Date | Description | Author |
|------|-------------|--------|
| 2026-01-22 | Updated with full Airlogix Mission Planner specification | AI Assistant |
| 2026-01-22 | Initial CLAUDE.md created | AI Assistant |
