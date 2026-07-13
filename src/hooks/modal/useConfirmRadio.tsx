import {
  FormControl,
  RadioGroup,
  Button as MuiButton,
  FormControlLabel,
  Radio,
  Box,
} from '@mui/material';
import React, { ChangeEvent, useRef } from 'react';
import useAlert from '@/lib/hooks/useAlert';
import { Message } from '@/components/modal/ConfirmModal';

type RefType = { value: ''; listener: (val: string) => void };

export const useConfirmRadio = () => {
  const { showConfirm: open, hideConfirm } = useAlert();
  const sharedState = useRef<RefType>({
    value: '',
    listener: (val: string) => {},
  });

  const showConfirm = (
    title: string,
    message: string,
    handleConfirm: (ref: React.MutableRefObject<RefType>) => void,
    buttonName: string,
    valueList: Record<string, string>[],
  ) => {
    const Content = () => {
      const firstValue = (valueList.length > 0 && valueList[0].key) || '';
      sharedState.current.value = firstValue as '';
      const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        sharedState.current.value = e.target.value as '';
        sharedState.current.listener(e.target.value);
      };
      return (
        <Box
          sx={{ p: 0 }}
          ref={(childElement: HTMLInputElement) => {
            if (childElement) {
              childElement.parentElement!.style.maxHeight = '264px';
              childElement.parentElement!.style.overflowY = 'auto';
            }
          }}
        >
          <Message>{message}</Message>
          <FormControl fullWidth>
            <RadioGroup
              aria-labelledby="demo-radio-buttons-group-label"
              defaultValue={firstValue}
              name="radio-buttons-group"
              onChange={handleChange}
              sx={{ gap: 1, marginTop: 1 }}
            >
              {valueList.map((e) => (
                <FormControlLabel
                  key={e.key}
                  sx={{
                    gap: 1,
                    '& .MuiTypography-root': { fontSize: '14px' },
                    margin: 0,
                    '& .MuiButtonBase-root': {
                      padding: '4px',
                    },
                  }}
                  value={e.key}
                  control={
                    <Radio
                      size="small"
                      sx={{
                        '& .MuiSvgIcon-root': {
                          fontSize: '18px',
                        },
                      }}
                    />
                  }
                  label={e.value}
                />
              ))}
            </RadioGroup>
          </FormControl>
        </Box>
      );
    };

    const Button = () => {
      return (
        <MuiButton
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
