import React, { createContext, useContext, useState, ReactNode,
  Dispatch,
  SetStateAction,} from 'react';

interface AppContextType {
  isDarkMode: boolean;
  setIsDarkMode: Dispatch<SetStateAction<boolean>>; // ✅ allows (prev) => !prev
  sidebarExpanded: boolean;
  setSidebarExpanded: Dispatch<SetStateAction<boolean>>; // ✅ same here
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [sidebarExpanded, setSidebarExpanded] = useState(false);

  return (
    <AppContext.Provider
      value={{ isDarkMode, setIsDarkMode, sidebarExpanded, setSidebarExpanded }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
