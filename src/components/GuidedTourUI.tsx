import React, { createContext, useContext } from 'react';
import { GuidedTourController } from '../utils/guidedTour';

const GuidedTourContext = createContext<GuidedTourController | null>(null);

export const GuidedTourProvider: React.FC<{
  controller: GuidedTourController;
  children: React.ReactNode;
}> = ({ controller, children }) => (
  <GuidedTourContext.Provider value={controller}>{children}</GuidedTourContext.Provider>
);

export function useGuidedTourContext(): GuidedTourController | null {
  return useContext(GuidedTourContext);
}
