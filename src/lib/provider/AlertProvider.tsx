'use client';

import { createContext, useState, useCallback, useRef, ReactNode } from 'react';

import AlertModal from '@/components/modal/AlertModal';
import { AlertType, AlertOptions } from '@/lib/types/common';
import ConfirmModal from '@/components/modal/ConfirmModal';
import PopupModal from '@/components/modal/PopupModal';
import CustomSnackbar from '@/components/Snackbar';

type AlertProviderProps = {
  children: ReactNode;
};

type AlertContextType = {
  showAlert: (
    type: AlertType,
    title: string,
    message: ReactNode,
    confirmButton?: string,
    options?: AlertOptions,
  ) => Promise<unknown>;
  showSnackbar: (type: AlertType, message: string) => Promise<unknown>;
  showConfirm: (
    title: string,
    message: ReactNode,
    confirmButton?: React.ReactNode,
    options?: AlertOptions,
  ) => Promise<boolean>;
  hideConfirm: () => void;
  showPopup: (
    title: string,
    message: ReactNode,
    confirmButton?: React.ReactNode,
    options?: AlertOptions,
  ) => Promise<boolean>;
  hidePopup: () => void;
} | null;

export type ConfirmButtonProps = {
  handleConfirm: (close: () => void) => void;
};

export const AlertContext = createContext<AlertContextType>(null);

type CustomSnackbarProps = {
  isOpen: boolean;
  type: AlertType;
  message: ReactNode;
  title?: string;
  confirmButton?: string;
  options?: AlertOptions;
};

export const AlertProvider = ({ children }: AlertProviderProps) => {
  // =====================================================================================================
  // Alert
  const [alertState, setAlertState] = useState<CustomSnackbarProps>({
    isOpen: false,
    type: 'info',
    message: '',
    confirmButton: undefined,
    options: {},
  });
  const alertResolver = useRef<((value: unknown) => void) | null>(null);

  const showAlert = useCallback(
    (
      type: AlertType,
      title: string,
      message: ReactNode,
      confirmButton?: string,
      options?: AlertOptions,
    ) => {
      return new Promise((resolve) => {
        setAlertState({
          isOpen: true,
          type,
          title,
          message,
          confirmButton,
          options,
        });
        // 이제 타입 에러가 발생하지 않습니다.
        alertResolver.current = resolve;
      });
    },
    [],
  );

  // handleAlertClose 함수 정의
  const handleAlertClose = useCallback(() => {
    // ref에 저장된 resolve 함수를 실행하여 Promise를 완료시킵니다.
    if (alertResolver.current) {
      alertResolver.current(null); // Promise를 resolve
    }
    setAlertState({ ...alertState, isOpen: false });
  }, [alertState]);

  // =====================================================================================================
  // snackbar Alert
  const [snackberState, setSnackberState] = useState<CustomSnackbarProps>({
    isOpen: false,
    type: 'info',
    message: '',
  });
  const snackberResolver = useRef<((value: unknown) => void) | null>(null);

  const showSnackbar = useCallback((type: AlertType, message: string) => {
    return new Promise((resolve) => {
      setSnackberState({
        isOpen: true,
        type: type,
        message,
      });
      // 이제 타입 에러가 발생하지 않습니다.
      snackberResolver.current = resolve;
    });
  }, []);

  // handleAlertClose 함수 정의
  const handleSnackberClose = useCallback(() => {
    // ref에 저장된 resolve 함수를 실행하여 Promise를 완료시킵니다.
    if (snackberResolver.current) {
      snackberResolver.current(null); // Promise를 resolve
    }
    setSnackberState({ isOpen: false, type: 'info', message: '' });
  }, []);

  // =====================================================================================================
  // Confirm
  const resolver = useRef<((value: boolean) => void) | null>(null);

  const [confirmState, setConfirmState] = useState<{
    open: boolean;
    title: string;
    message: ReactNode;
    confirmButton?: ReactNode;
    options?: AlertOptions;
  }>({
    open: false,
    title: '',
    message: '',
    confirmButton: undefined,
    options: undefined,
  });

  // 확인 창을 띄우는 함수
  const showConfirm = useCallback(
    (
      title: string,
      message: ReactNode,
      confirmButton?: ReactNode,
      options?: AlertOptions,
    ) => {
      return new Promise<boolean>((resolve) => {
        setConfirmState({
          open: true,
          title,
          message,
          confirmButton,
          options,
        });
        resolver.current = resolve;
      });
    },
    [],
  );

  const hideConfirm = useCallback(() => {
    handleConfirm();
  }, []);

  const handleClose = () => {
    setConfirmState((prev) => ({ ...prev, open: false }));
  };

  const handleConfirm = () => {
    if (resolver.current) {
      resolver.current(true); // Promise를 true로 resolve
    }
    handleClose();
  };

  const handleCancel = () => {
    if (resolver.current) {
      resolver.current(false); // Promise를 false로 resolve
    }
    handleClose();
  };

  // =====================================================================================================
  // Popup
  const popupResolver = useRef<((value: boolean) => void) | null>(null);

  const [popupState, setPopupState] = useState<{
    open: boolean;
    title: string;
    message: ReactNode;
    confirmButton?: ReactNode;
    options?: AlertOptions;
  }>({
    open: false,
    title: '',
    message: '',
    confirmButton: undefined,
    options: { size: 'md' },
  });

  const showPopup = useCallback(
    (
      title: string,
      message: ReactNode,
      confirmButton?: ReactNode,
      options?: AlertOptions,
    ) => {
      return new Promise<boolean>((resolve) => {
        setPopupState({
          open: true,
          title,
          message,
          confirmButton,
          options,
        });
        resolver.current = resolve;
      });
    },
    [],
  );

  const hidePopup = useCallback(() => {
    handlePopup();
  }, []);

  const handleClosePopup = () => {
    setPopupState((prev) => ({ ...prev, open: false }));
  };

  const handlePopup = () => {
    if (popupResolver.current) {
      popupResolver.current(true); // Promise를 true로 resolve
    }
    handleClosePopup();
  };

  const handleCancelPopup = () => {
    if (popupResolver.current) {
      popupResolver.current(false); // Promise를 false로 resolve
    }
    handleClosePopup();
  };

  return (
    <AlertContext.Provider
      value={{
        showAlert,
        showSnackbar,
        showConfirm,
        hideConfirm,
        showPopup,
        hidePopup,
      }}
    >
      {children}
      <AlertModal
        isOpen={alertState.isOpen}
        title={alertState.title ?? 'alert'}
        type={alertState.type}
        message={alertState.message}
        confirmButton={alertState.confirmButton}
        handleClose={handleAlertClose}
        options={alertState.options}
      />
      <CustomSnackbar
        isOpen={snackberState.isOpen}
        type={snackberState.type}
        message={snackberState.message}
        handleSnackbarClose={handleSnackberClose}
      />
      <ConfirmModal
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={handleConfirm}
        onCancel={handleCancel}
        confirmButton={confirmState.confirmButton}
        options={confirmState.options}
      />
      <PopupModal
        open={popupState.open}
        title={popupState.title}
        message={popupState.message}
        onConfirm={handlePopup}
        onCancel={handleCancelPopup}
        confirmButton={popupState.confirmButton}
        options={popupState.options}
      />
    </AlertContext.Provider>
  );
};
