import React, { useState, useEffect, useRef } from 'react';

const AnimatedChart = ({ children, delay = 0, animationType = 'fadeInUp' }) => {
    const [isVisible, setIsVisible] = useState(false);
    const [isInView, setIsInView] = useState(false);
    const ref = useRef(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            setIsVisible(true);
        }, delay);

        return () => clearTimeout(timer);
    }, [delay]);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsInView(true);
                }
            },
            { threshold: 0.1 }
        );

        if (ref.current) {
            observer.observe(ref.current);
        }

        return () => observer.disconnect();
    }, []);

    const getAnimationClasses = () => {
        if (!isVisible || !isInView) {
            switch (animationType) {
                case 'fadeInUp':
                    return 'opacity-0 transform translate-y-8 scale-95';
                case 'fadeInLeft':
                    return 'opacity-0 transform -translate-x-8 scale-95';
                case 'fadeInRight':
                    return 'opacity-0 transform translate-x-8 scale-95';
                case 'zoomIn':
                    return 'opacity-0 transform scale-75';
                default:
                    return 'opacity-0 transform translate-y-8 scale-95';
            }
        }

        switch (animationType) {
            case 'fadeInUp':
                return 'opacity-100 transform translate-y-0 scale-100';
            case 'fadeInLeft':
                return 'opacity-100 transform translate-x-0 scale-100';
            case 'fadeInRight':
                return 'opacity-100 transform translate-x-0 scale-100';
            case 'zoomIn':
                return 'opacity-100 transform scale-100';
            default:
                return 'opacity-100 transform translate-y-0 scale-100';
        }
    };

    return (
        <div
            ref={ref}
            className={`w-full transition-all duration-700 ease-out ${getAnimationClasses()}`}
            style={{
                transitionDelay: `${delay}ms`
            }}
        >
            <div className="transform transition-transform duration-300 hover:scale-105">
                {children}
            </div>
        </div>
    );
};

export default AnimatedChart;
