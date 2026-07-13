import { Box, Paper, Typography } from '@mui/material';
import { AnimatePresence, motion } from 'motion/react';
import { useState, useEffect } from 'react';

import AIProfileIcon from '@/assets/icon-ai-profile.svg';

interface WaitingMessageProps {
  message?: string;
}

const STAGGER = 0.08;
const BOUNCE_DURATION = 0.5;
const PAUSE_DURATION = 1.0;
const DOTS_COUNT = 3;

export default function WaitingMessage({ message }: WaitingMessageProps) {
  const safeMessage = message && message.trim() !== '' ? message : '';
  const letters = Array.from(safeMessage);

  const repeatDelay =
    (letters.length + DOTS_COUNT - 1) * STAGGER + PAUSE_DURATION;

  const [displayMessage, setDisplayMessage] = useState(safeMessage);

  useEffect(() => {
    setDisplayMessage(safeMessage);
  }, [safeMessage]);

  return (
    <Box display="flex" alignItems="center" gap={1.5}>
      <AIProfileIcon sx={{ marginTop: 8 }} />
      <Paper sx={{ p: 2, borderRadius: 1.5 }}>
        <Box display="flex" alignItems="center">
          <AnimatePresence mode="wait">
            <motion.div
              key={displayMessage}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              style={{ display: 'flex', alignItems: 'center' }}
            >
              <Box
                height={20}
                display="flex"
                alignItems="center"
                overflow="hidden"
              >
                {letters.map((letter, index) => (
                  <motion.span
                    key={index}
                    style={{ display: 'inline-block', whiteSpace: 'pre' }}
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      duration: BOUNCE_DURATION,
                      repeat: Infinity,
                      repeatDelay: repeatDelay,
                      delay: index * STAGGER,
                    }}
                  >
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      component="span"
                    >
                      {letter}
                    </Typography>
                  </motion.span>
                ))}
              </Box>

              <Box display="flex" alignItems="center" gap={0.5} ml={0.5}>
                {[...Array(DOTS_COUNT)].map((_, index) => (
                  <motion.div
                    key={index}
                    animate={{ y: [0, -5, 0] }}
                    transition={{
                      duration: BOUNCE_DURATION,
                      repeat: Infinity,
                      repeatDelay: repeatDelay,
                      delay: (letters.length + index) * STAGGER,
                    }}
                  >
                    <Box
                      sx={{
                        width: 6,
                        height: 6,
                        borderRadius: '50%',
                        backgroundColor: '#B5BED7',
                      }}
                    />
                  </motion.div>
                ))}
              </Box>
            </motion.div>
          </AnimatePresence>
        </Box>
      </Paper>
    </Box>
  );
}
