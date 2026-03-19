import { useEffect, useState } from 'react';

function AnimatedNumber({ value = 0, decimals = 0, suffix = '' }) {
    const [displayValue, setDisplayValue] = useState(0);

    useEffect(() => {
        let frame;
        const duration = 700;
        const start = performance.now();
        const target = Number(value) || 0;

        const update = (timestamp) => {
            const progress = Math.min((timestamp - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setDisplayValue(target * eased);

            if (progress < 1) {
                frame = requestAnimationFrame(update);
            }
        };

        frame = requestAnimationFrame(update);

        return () => cancelAnimationFrame(frame);
    }, [value]);

    return (
        <span>
            {displayValue.toFixed(decimals)}
            {suffix}
        </span>
    );
}

export default AnimatedNumber;
