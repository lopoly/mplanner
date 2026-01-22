/**
 * Mission storage and management service
 */

import { app } from 'electron';
import path from 'path';
import fs from 'fs/promises';
import { Mission, MissionStatus } from '@shared/types';
import { DATABASE_NAME } from '@shared/constants';

interface MissionSummary {
  id: string;
  name: string;
  description?: string;
  itemCount: number;
  status: MissionStatus;
  createdAt: Date;
  updatedAt: Date;
}

class MissionService {
  private missionsPath: string = '';
  private missions: Map<string, Mission> = new Map();

  async initialize(): Promise<void> {
    // Set up missions directory
    const userDataPath = app.getPath('userData');
    this.missionsPath = path.join(userDataPath, 'missions');

    // Ensure directory exists
    await fs.mkdir(this.missionsPath, { recursive: true });

    // Load existing missions
    await this.loadAllMissions();

    console.log(`Mission service initialized. ${this.missions.size} missions loaded.`);
  }

  private async loadAllMissions(): Promise<void> {
    try {
      const files = await fs.readdir(this.missionsPath);
      const missionFiles = files.filter((f) => f.endsWith('.json'));

      for (const file of missionFiles) {
        try {
          const filePath = path.join(this.missionsPath, file);
          const content = await fs.readFile(filePath, 'utf-8');
          const mission = JSON.parse(content) as Mission;

          // Convert date strings back to Date objects
          mission.createdAt = new Date(mission.createdAt);
          mission.updatedAt = new Date(mission.updatedAt);

          this.missions.set(mission.id, mission);
        } catch (error) {
          console.error(`Failed to load mission from ${file}:`, error);
        }
      }
    } catch (error) {
      console.error('Failed to load missions:', error);
    }
  }

  async save(mission: Mission): Promise<Mission> {
    // Update timestamp
    mission.updatedAt = new Date();

    if (!this.missions.has(mission.id)) {
      mission.createdAt = new Date();
    }

    // Store in memory
    this.missions.set(mission.id, mission);

    // Persist to disk
    const filePath = path.join(this.missionsPath, `${mission.id}.json`);
    await fs.writeFile(filePath, JSON.stringify(mission, null, 2), 'utf-8');

    return mission;
  }

  async load(missionId: string): Promise<Mission | null> {
    return this.missions.get(missionId) || null;
  }

  async delete(missionId: string): Promise<void> {
    this.missions.delete(missionId);

    const filePath = path.join(this.missionsPath, `${missionId}.json`);
    try {
      await fs.unlink(filePath);
    } catch (error) {
      // File might not exist, ignore
    }
  }

  async list(): Promise<MissionSummary[]> {
    return Array.from(this.missions.values()).map((mission) => ({
      id: mission.id,
      name: mission.name,
      description: mission.description,
      itemCount: mission.items.length,
      status: mission.status,
      createdAt: mission.createdAt,
      updatedAt: mission.updatedAt,
    }));
  }

  async exportToFile(missionId: string, filePath: string): Promise<void> {
    const mission = this.missions.get(missionId);
    if (!mission) {
      throw new Error(`Mission ${missionId} not found`);
    }

    await fs.writeFile(filePath, JSON.stringify(mission, null, 2), 'utf-8');
  }

  async importFromFile(filePath: string): Promise<Mission> {
    const content = await fs.readFile(filePath, 'utf-8');
    const mission = JSON.parse(content) as Mission;

    // Convert date strings
    mission.createdAt = new Date(mission.createdAt);
    mission.updatedAt = new Date(mission.updatedAt);

    return this.save(mission);
  }

  async exportToWaypoints(missionId: string, filePath: string): Promise<void> {
    const mission = this.missions.get(missionId);
    if (!mission) {
      throw new Error(`Mission ${missionId} not found`);
    }

    // Export in QGroundControl waypoint format
    const lines: string[] = ['QGC WPL 110'];

    mission.items.forEach((item, index) => {
      const line = [
        index,
        index === 0 ? 1 : 0, // Current waypoint
        item.frame,
        item.command,
        item.param1,
        item.param2,
        item.param3,
        item.param4,
        item.latitude,
        item.longitude,
        item.altitude,
        item.autocontinue ? 1 : 0,
      ].join('\t');
      lines.push(line);
    });

    await fs.writeFile(filePath, lines.join('\n'), 'utf-8');
  }

  async importFromWaypoints(filePath: string): Promise<Mission> {
    const content = await fs.readFile(filePath, 'utf-8');
    const lines = content.split('\n').filter((line) => line.trim());

    // Validate header
    if (!lines[0]?.startsWith('QGC WPL')) {
      throw new Error('Invalid waypoint file format');
    }

    const items = lines.slice(1).map((line) => {
      const parts = line.split('\t');
      return {
        seq: parseInt(parts[0], 10),
        command: parseInt(parts[3], 10),
        frame: parseInt(parts[2], 10),
        param1: parseFloat(parts[4]),
        param2: parseFloat(parts[5]),
        param3: parseFloat(parts[6]),
        param4: parseFloat(parts[7]),
        latitude: parseFloat(parts[8]),
        longitude: parseFloat(parts[9]),
        altitude: parseFloat(parts[10]),
        autocontinue: parts[11] === '1',
      };
    });

    const mission: Mission = {
      id: crypto.randomUUID(),
      name: path.basename(filePath, path.extname(filePath)),
      items,
      rallyPoints: [],
      createdAt: new Date(),
      updatedAt: new Date(),
      status: MissionStatus.DRAFT,
    };

    return this.save(mission);
  }
}

export const missionService = new MissionService();
