import React from 'react';

export const CrownIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 5.25L12 2.25 9 5.25m6 0l1.168 4.087a1.875 1.875 0 01-3.52 0L12 5.25m3 0l-3 9-3-9m6 0l-3 9-3-9M3 10.5h18" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 10.5a2.25 2.25 0 012.25-2.25h12.75a2.25 2.25 0 012.25 2.25v6.75a2.25 2.25 0 01-2.25 2.25H5.625a2.25 2.25 0 01-2.25-2.25v-6.75z" />
    </svg>
);