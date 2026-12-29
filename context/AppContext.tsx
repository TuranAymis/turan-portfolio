import { createContext, useContext } from 'react';
import { ViewState } from '../types';

interface AppContextType {
    registerNavigate: (fn: (view: ViewState) => void) => void;
    registerRunTests: (fn: () => void) => void;
    isFeedbackOpen: boolean;
    setFeedbackOpen: (isOpen: boolean) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useAppContext must be used within an AppProvider'); // or GameProviderWrapper
    }
    return context;
};

export default AppContext;
