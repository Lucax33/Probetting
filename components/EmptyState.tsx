import React from 'react';

interface EmptyStateProps {
  Icon?: React.FC<React.SVGProps<SVGSVGElement>>; // Make original icon optional
  title: string;
  message: string;
}

const EmptyStateIllustration: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg viewBox="0 0 100 80" {...props}>
    <defs>
      <linearGradient id="screenGrad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#333333" />
        <stop offset="100%" stopColor="#121212" />
      </linearGradient>
    </defs>
    {/* Screen */}
    <path d="M10 5 H 90 C 93 5, 95 7, 95 10 V 60 C 95 63, 93 65, 90 65 H 10 C 7 65, 5 63, 5 60 V 10 C 5 7, 7 5, 10 5 Z" fill="url(#screenGrad)" stroke="#757575" strokeWidth="1.5" />
    {/* Stand */}
    <path d="M30 65 L 70 65 L 65 75 H 35 Z" fill="#333333" stroke="#757575" strokeWidth="1.5" />
    
    {/* "No Signal" Icon on screen */}
    <g stroke="#00E676" strokeWidth="2" strokeLinecap="round" opacity="0.6">
      <path d="M40 42 l20 -20" />
      <path d="M45,25 a 20,20 0 0,1 10,0" />
      <path d="M40,30 a 10,10 0 0,1 20,0" />
      <circle cx="50" cy="40" r="3" fill="#00E676" />
    </g>
  </svg>
);


export const EmptyState: React.FC<EmptyStateProps> = ({ title, message }) => {
  return (
    <div className="text-center py-12 px-6 flex flex-col items-center">
      <EmptyStateIllustration className="w-24 h-24 mb-4 text-brand-primary" />
      <h3 className="font-bold text-lg text-text-primary font-montserrat">{title}</h3>
      <p className="text-text-secondary mt-1 max-w-xs mx-auto">{message}</p>
    </div>
  );
};