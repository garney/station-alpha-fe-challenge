// inspired by: https://github.com/anatoliygatt/use-prefers-reduced-motion

import { useEffect, useState } from "react";

type LegacyMQL = {
    addListener: (cb: (e: MediaQueryListEvent) => void) => void;
    removeListener: (cb: (e: MediaQueryListEvent) => void) => void;
};

export const usePrefersReducedMotion = (): boolean => {
    const [reduce, setReduce] = useState(false);

    useEffect(() => {
        if (typeof window === "undefined") return;
        const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
        const onChange = () => setReduce(mql.matches);

        setReduce(mql.matches);

        if ("addEventListener" in mql) {
            mql.addEventListener("change", onChange);
            return () => mql.removeEventListener("change", onChange);
        } else {
            // Safari <14
            const legacy = mql as unknown as LegacyMQL;
            legacy.addListener(onChange);
            return () => legacy.removeListener(onChange);
        }
    }, []);

    return reduce;
}
