
import React, { createContext, useState, useContext, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db, appId } from './services/firebase';
import { Season } from './types';

interface SeasonContextType {
  season: Season;
  setSeason: (s: Season) => void;
}

export const SeasonContext = createContext<SeasonContextType | null>(null);

export const SeasonProvider = ({ children }: React.PropsWithChildren<{}>) => {
  const [season, setSeasonState] = useState<Season>('normal');

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'artifacts', appId, 'public', 'data', 'config', 'season'), (d) => {
      if (d.exists()) {
        const data = d.data();
        if (data.activeSeason) {
          setSeasonState(data.activeSeason as Season);
        }
      }
    });
    return () => unsub();
  }, []);

  return (
    <SeasonContext.Provider value={{ season, setSeason: setSeasonState }}>
      {children}
    </SeasonContext.Provider>
  );
};

export const useSeason = () => {
  const context = useContext(SeasonContext);
  if (!context) throw new Error("useSeason must be used within SeasonProvider");
  return context;
};
