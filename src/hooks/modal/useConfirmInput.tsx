import { Button as MuiButton, TextField } from '@mui/material';
import React, { ChangeEvent, useRef, useState, useEffect } from 'react';
import useAlert from '@/lib/hooks/useAlert';

type RefType = { value: ''; listener: (val: string) => void };

export const useConfirmInput = () => {
  const { showConfirm: open, hideConfirm } = useAlert();
  const sharedState = useRef<RefType>({
    value: '',
    listener: (val: string) => {},
  });

  const showConfirm = (
    title: string,
    handleConfirm: (ref: React.MutableRefObject<RefType>) => void,
    buttonName: string = 'OK',
  ) => {
    const Content = () => {
      const [inputValue, setInputValue] = useState('');
      return (
        <TextField
          fullWidth
          placeholder={title}
          slotProps={{
            htmlInput: {
              maxLength: 50,
            },
          }}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            setInputValue(e.target.value);
            sharedState.current.value = e.target.value as '';
            sharedState.current.listener(e.target.value);
          }}
        />
      );
    };

    const Button = () => {
      const [disabled, setDisabled] = useState(true);

      useEffect(() => {
        sharedState.current.listener = (val: string) => {
          setDisabled(val.trim().length === 0);
        };
      }, []);
      return (
        <MuiButton
          disabled={disabled}
          onClick={() => {
            handleConfirm(sharedState);
          }}
        >
          {buttonName}
        </MuiButton>
      );
    };

    return open(title, <Content />, <Button />);
  };

  return { showConfirm, hideConfirm };
};
