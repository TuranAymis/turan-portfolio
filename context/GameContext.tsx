import React, { createContext, useContext, ReactNode } from 'react';
import { useGameState } from '../hooks/useGameState';
import { FloatingText, ToastNotification } from '../types';
import type { Progress } from '../lab/progress';
import type { CharacterId } from '../lab/roles';

interface GameContextType {
    progress: Progress;
    updateProgress: (changes: Partial<Progress>) => void;
    /** Changes the character and brings back the sub-role it had before. */
    chooseCharacter: (character: CharacterId) => void;
    resetProgress: () => void;
    /** Changes on every reset: a `key` for what a page keeps on screen but does not save. */
    resetCount: number;
    floatingTexts: FloatingText[];
    toasts: ToastNotification[];
    spawnFloatText: (text: string, x: number, y: number, color?: string) => void;
    spawnToast: (title: string, subtitle: string, type: ToastNotification['type']) => void;
    dismissToast: (id: number) => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export const useGame = () => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error('useGame must be used within a GameProvider');
    }
    return context;
};

interface GameProviderProps {
    children: ReactNode;
}

export const GameProvider: React.FC<GameProviderProps> = ({ children }) => {
    const gameState = useGameState();

    return (
        <GameContext.Provider value={gameState}>
            {children}
        </GameContext.Provider>
    );
};
