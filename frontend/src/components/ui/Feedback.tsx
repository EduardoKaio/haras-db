import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface ToastItem {
  id: number;
  message: string;
}

interface FeedbackState {
  notifySuccess: (message: string) => void;
  notifyError: (message: string) => void;
}

const FeedbackContext = createContext<FeedbackState | null>(null);

let nextToastId = 1;

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const notifySuccess = useCallback((message: string) => {
    const id = nextToastId++;
    setToasts((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, 3200);
  }, []);

  const notifyError = useCallback((message: string) => {
    setErrorMessage(message);
  }, []);

  return (
    <FeedbackContext.Provider value={{ notifySuccess, notifyError }}>
      {children}

      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast toast-success">
            <span className="toast__icon" aria-hidden="true">
              ✓
            </span>
            <span>{toast.message}</span>
          </div>
        ))}
      </div>

      {errorMessage && (
        <div className="modal-overlay" role="alertdialog" aria-modal="true">
          <div className="modal-card modal-card--error">
            <div className="modal-card__icon" aria-hidden="true">
              !
            </div>
            <h3>Ocorreu um erro</h3>
            <p>{errorMessage}</p>
            <div className="form-actions">
              <button type="button" className="btn btn-primary" onClick={() => setErrorMessage(null)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </FeedbackContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error("useFeedback deve ser usado dentro de FeedbackProvider");
  }
  return ctx;
}
