import { useEffect, useRef } from 'react';

/**
 * Custom hook to manage common modal behaviors:
 * 1. Closes the modal when the 'Escape' key is pressed.
 * 2. Sets focus to the first focusable element inside the modal when it opens.
 * 
 * @param isOpen - Boolean indicating if the modal is open.
 * @param onClose - Function to call to close the modal.
 * @returns A ref to be attached to the modal's container element.
 */
export const useModalBehavior = <T extends HTMLElement>(isOpen: boolean, onClose: () => void) => {
    const modalRef = useRef<T>(null);

    useEffect(() => {
        if (!isOpen) return;

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                onClose();
            }
        };

        const modalElement = modalRef.current;
        if (modalElement) {
            // Delay focus slightly to ensure modal is fully rendered and transitions are complete
            setTimeout(() => {
                const focusableElements = modalElement.querySelectorAll<HTMLElement>(
                    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
                );
                const firstElement = focusableElements?.[0];
                firstElement?.focus();
            }, 100); // 100ms delay is usually sufficient
        }

        document.addEventListener('keydown', handleKeyDown);
        
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
        };
    }, [isOpen, onClose]);
    
    return modalRef;
};
