import { useCallback, useEffect, useRef, useState } from "react";

export interface UndoableAction {
  message: string;
  apply: () => void;
  undo: () => void;
}

interface UndoToastState {
  message: string;
  onUndo: () => void;
}

export function useUndoableAction(timeoutMs = 5000) {
  const [toast, setToast] = useState<UndoToastState | null>(null);
  const timeoutRef = useRef<number | null>(null);

  const clearToast = useCallback(() => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setToast(null);
  }, []);

  const runAction = useCallback((action: UndoableAction) => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }

    action.apply();
    const onUndo = () => {
      action.undo();
      clearToast();
    };
    setToast({ message: action.message, onUndo });
    timeoutRef.current = window.setTimeout(() => {
      setToast(null);
      timeoutRef.current = null;
    }, timeoutMs);
  }, [clearToast, timeoutMs]);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return {
    toast,
    runAction,
    clearToast,
  };
}
