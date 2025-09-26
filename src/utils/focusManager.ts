// Focus management utility to handle aria-hidden warnings
export const manageFocus = () => {
  // Store the currently focused element before opening a modal
  let previouslyFocusedElement: HTMLElement | null = null;

  const trapFocus = (element: HTMLElement) => {
    previouslyFocusedElement = document.activeElement as HTMLElement;
    element.focus();
  };

  const restoreFocus = () => {
    if (previouslyFocusedElement) {
      previouslyFocusedElement.focus();
      previouslyFocusedElement = null;
    }
  };

  const removeAriaHidden = () => {
    // Remove aria-hidden from elements that might be causing issues
    const elementsWithAriaHidden = document.querySelectorAll('[aria-hidden="true"]');
    elementsWithAriaHidden.forEach((element) => {
      const focusableElements = element.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (focusableElements.length > 0) {
        element.removeAttribute('aria-hidden');
      }
    });
  };

  return {
    trapFocus,
    restoreFocus,
    removeAriaHidden,
  };
};
