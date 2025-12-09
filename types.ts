import { Vector3 } from 'three';

export enum AppState {
  FORMED = 'FORMED',
  CHAOS = 'CHAOS',
}

export interface TreeParticle {
  id: number;
  chaosPos: Vector3;
  targetPos: Vector3;
  currentPos: Vector3;
  color: string;
  size: number;
  type: 'NEEDLE' | 'ORNAMENT_BALL' | 'ORNAMENT_GIFT' | 'LIGHT';
}

export interface PolaroidData {
  id: string;
  url: string;
  position: [number, number, number]; // Position on tree
  rotation: [number, number, number];
  caption?: string;
}
