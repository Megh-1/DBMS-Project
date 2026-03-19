import { motion, useReducedMotion } from 'motion/react';

const easeOutQuint = [0.22, 1, 0.36, 1];

function getState(shouldReduceMotion, state) {
    if (shouldReduceMotion) {
        return state === 'hidden'
            ? { opacity: 0 }
            : { opacity: 1 };
    }

    if (state === 'hidden') {
        return { opacity: 0, y: 24 };
    }

    if (state === 'exit') {
        return { opacity: 0, y: -18 };
    }

    return { opacity: 1, y: 0 };
}

export function AnimatedPage({ children, className = '' }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial={getState(shouldReduceMotion, 'hidden')}
            animate={getState(shouldReduceMotion, 'visible')}
            exit={getState(shouldReduceMotion, 'exit')}
            transition={{
                duration: shouldReduceMotion ? 0.18 : 0.52,
                ease: easeOutQuint,
            }}
        >
            {children}
        </motion.div>
    );
}

export function FadeUp({ children, className = '', delay = 0, once = true }) {
    const shouldReduceMotion = useReducedMotion();

    return (
        <motion.div
            className={className}
            initial={getState(shouldReduceMotion, 'hidden')}
            whileInView={getState(shouldReduceMotion, 'visible')}
            viewport={{ once, amount: 0.25 }}
            transition={{
                duration: shouldReduceMotion ? 0.16 : 0.48,
                delay: shouldReduceMotion ? 0 : delay,
                ease: easeOutQuint,
            }}
        >
            {children}
        </motion.div>
    );
}
