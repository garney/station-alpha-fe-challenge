import { useState, useEffect, createContext } from 'react';

type Mode = 'mobile' | 'tablet' | 'desktop';

type AppLayoutContextValue = {
    mode: Mode;
    sizeVariant: string;
};

const AppLayoutContext = createContext<AppLayoutContextValue | undefined>(undefined);

const BREAKPOINTS = {
    MOBILE_SMALL: 375,
    MOBILE_REGULAR: 575,
    MOBILE_LARGE: 767,
    TABLET: 991,
    LAPTOP_SMALL: 1300,
    LAPTOP_LARGE: 1750,
};

type AppLayoutProps = { children: React.ReactNode };

export const AppLayout = ({ children }: AppLayoutProps) => {
    const [mode, setMode] = useState<Mode>('desktop');
    const [sizeVariant, setSizeVariant] = useState<string>('desktop-large');

    useEffect(() => {
        const handleResize = () => {
            const currentWidth = window.innerWidth;
            let newMode: Mode = 'desktop';
            let newVariant = 'desktop-large';

            if (currentWidth <= BREAKPOINTS.MOBILE_SMALL) {
                newMode = 'mobile'; newVariant = 'mobile-small';
            } else if (currentWidth < BREAKPOINTS.MOBILE_REGULAR) {
                newMode = 'mobile'; newVariant = 'mobile-regular';
            } else if (currentWidth < BREAKPOINTS.MOBILE_LARGE) {
                newMode = 'mobile'; newVariant = 'mobile-large';
            } else if (currentWidth < BREAKPOINTS.TABLET) {
                newMode = 'tablet'; newVariant = 'tablet';
            } else if (currentWidth < BREAKPOINTS.LAPTOP_SMALL) {
                newMode = 'desktop'; newVariant = 'laptop-small';
            } else if (currentWidth < BREAKPOINTS.LAPTOP_LARGE) {
                newMode = 'desktop'; newVariant = 'laptop-large';
            } else {
                newMode = 'desktop'; newVariant = 'desktop-large';
            }

            setMode(newMode);
            setSizeVariant(newVariant);

            const body = document.body;
            body.classList.remove(
                'mobile-mode', 'tablet-mode', 'desktop-mode',
                'mobile-small', 'mobile-regular', 'mobile-large',
                'laptop-small', 'laptop-large', 'desktop-large'
            );
            body.classList.add(`${newMode}-mode`, newVariant);
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return (
        <AppLayoutContext.Provider value={{ mode, sizeVariant }}>
            {children}
        </AppLayoutContext.Provider>
    );
};
