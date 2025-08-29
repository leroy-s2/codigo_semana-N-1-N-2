import React from 'react';

interface SlidingToastProps {
  show: boolean;
  title?: string;
  message: React.ReactNode;
  actionLabel?: string;
  onAction?: () => void;
  onClose: () => void;
}

const SlidingToast: React.FC<SlidingToastProps> = ({
  show,
  title = 'Aviso',
  message,
  actionLabel = 'Explorar intervalos',
  onAction,
  onClose,
}) => {
  if (!show) return null;

  return (
    // Overlay para permitir cerrar haciendo clic fuera
    <div
      className="fixed inset-0 z-50"
      onClick={onClose}
      aria-hidden="true"
    >
      {/* Contenedor de la tarjeta (no propaga el clic) */}
      <div
        className={`
          fixed top-4 right-4 z-50 w-[360px] max-w-[90vw]
          transform transition-transform duration-300 ease-out
          ${show ? 'translate-x-0' : 'translate-x-full'}
        `}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="bg-white border border-stone-300 shadow-xl rounded-xl p-4">
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <h4 className="text-sm font-semibold text-stone-800">{title}</h4>
              <div className="mt-1 text-sm text-stone-700">{message}</div>
              {onAction && (
                <button
                  type="button"
                  onClick={onAction}
                  className="mt-3 inline-flex items-center px-3 py-1.5 rounded-md text-sm font-semibold bg-teal-600 text-white hover:bg-teal-700"
                >
                  {actionLabel}
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="ml-2 text-stone-500 hover:text-stone-700"
            >
              ×
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SlidingToast;
