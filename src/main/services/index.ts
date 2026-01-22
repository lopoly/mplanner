/**
 * Service initialization
 */

import { vehicleService } from './vehicle-service';
import { missionService } from './mission-service';
import { settingsService } from './settings-service';

export async function initializeServices(): Promise<void> {
  // Initialize settings first
  await settingsService.initialize();

  // Initialize mission storage
  await missionService.initialize();

  // Initialize vehicle service
  await vehicleService.initialize();

  console.log('All services initialized');
}

export { vehicleService, missionService, settingsService };
