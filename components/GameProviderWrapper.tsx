import React, { useState, useRef } from 'react';
import { GameProvider } from '../context/GameContext';
import { TerminalProvider } from '../context/TerminalContext';
import { HelmetProvider } from 'react-helmet-async';
import AppContext from '../context/AppContext';
import { Language, ViewState } from '../types';
import { TRANSLATIONS } from '../constants';
import { LocaleProvider } from '../context/LocaleContext';

interface GameProviderWrapperProps {
    children: React.ReactNode;
}

const GameProviderWrapper: React.FC<GameProviderWrapperProps> = ({ children }) => {
    // Global State
    // const [language, setLanguage] = useState<Language>('en'); // Moved to LocaleContext
    const [isFeedbackOpen, setFeedbackOpen] = useState(false);
    // const t = TRANSLATIONS[language]; // Moved to LocaleContext

    // References for Cross-Component Communication (Terminal <-> Layout)
    const navigateRef = useRef<(view: ViewState) => void>(() => {});
    const runTestsRef = useRef<() => void>(() => {});

    // Registration Functions
    const registerNavigate = (fn: (view: ViewState) => void) => {
        navigateRef.current = fn;
    };

    const registerRunTests = (fn: () => void) => {
        runTestsRef.current = fn;
    };

    // Callback Wrappers (consumed by TerminalProvider)
    const handleNavigate = (view: ViewState) => {
        navigateRef.current(view);
    };

    const handleRunTests = () => {
        runTestsRef.current();
    };



    return (
        <HelmetProvider>
            <LocaleProvider>
                <AppContext.Provider value={{
                    registerNavigate,
                    registerRunTests,
                    isFeedbackOpen,
                    setFeedbackOpen
                }}>
                    <GameProvider>
                        <TerminalProvider
                            language={'en'} // Handled by Terminal internal or update TerminalProvider
                            onNavigate={handleNavigate}
                            onRunTests={handleRunTests}
                        >
                            {children}
                        </TerminalProvider>
                    </GameProvider>
                </AppContext.Provider>
            </LocaleProvider>
        </HelmetProvider>
    );
};

export default GameProviderWrapper;
