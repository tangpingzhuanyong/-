import { create } from 'zustand';
import { AppState, PolaroidData } from './types';

interface AppStore {
  mode: AppState;
  setMode: (mode: AppState) => void;
  activePolaroidId: string | null;
  setActivePolaroidId: (id: string | null) => void;
  polaroids: PolaroidData[];
  addPolaroid: (url: string, customId?: string) => void;
  clearPolaroids: () => void;
  updatePolaroidCaption: (id: string, caption: string) => void;
  hoverPosition: [number, number, number] | null;
  setHoverPosition: (pos: [number, number, number] | null) => void;
}

const generateRandomTreePos = (y: number): [number, number, number] => {
  const r = (1 - (y + 2) / 10) * 3.5; // Approx cone radius at height
  const theta = Math.random() * Math.PI * 2;
  return [r * Math.cos(theta), y, r * Math.sin(theta)];
};

export const useStore = create<AppStore>((set) => ({
  mode: AppState.FORMED,
  setMode: (mode) => set({ mode }),
  activePolaroidId: null,
  setActivePolaroidId: (id) => set({ activePolaroidId: id }),
  polaroids: [
    { id: 'p1', url: 'https://picsum.photos/id/102/400/400', position: [0.5, 2, 1.5], rotation: [0, 0, 0] },
    { id: 'p2', url: 'https://picsum.photos/id/103/400/400', position: [-0.8, 4, 1.2], rotation: [0, 0, 0] },
    { id: 'p3', url: 'https://picsum.photos/id/104/400/400', position: [0.2, 0, 2.8], rotation: [0, 0, 0] },
  ],
  addPolaroid: (url, customId) => set((state) => {
    const y = Math.random() * 6 - 1; // Height between -1 and 5
    const pos = generateRandomTreePos(y);
    const id = customId || `p-${Date.now()}-${Math.random()}`;
    return {
      polaroids: [
        ...state.polaroids,
        {
          id,
          url,
          position: [pos[0], pos[1], pos[2]],
          rotation: [0, 0, 0] // Rotation handled by billboard logic in component
        }
      ]
    };
  }),
  clearPolaroids: () => set({ polaroids: [] }),
  updatePolaroidCaption: (id, caption) => set((state) => ({
    polaroids: state.polaroids.map(p => p.id === id ? { ...p, caption } : p)
  })),
  hoverPosition: null,
  setHoverPosition: (pos) => set({ hoverPosition: pos }),
}));