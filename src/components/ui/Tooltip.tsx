import React, { useState } from 'react';

export const ClickableTooltip = ({ children, content }: { children: React.ReactNode, content: string }) => {
    const [isOpen, setIsOpen] = useState(false);
    
    return (
        <div 
            className="relative group/tooltip" 
            onClick={() => setIsOpen(!isOpen)}
        >
            {children}
            <div className={`
                absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-[200px] 
                bg-gray-900 text-white text-xs rounded-lg py-2 px-3 
                transition-opacity pointer-events-none z-10 shadow-lg
                ${isOpen ? 'opacity-100' : 'opacity-0 group-hover/tooltip:opacity-100'}
            `}>
                {content}
                <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
            </div>
        </div>
    );
};