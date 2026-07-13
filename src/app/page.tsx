'use client';

import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  Typography,
  Paper,
  Alert,
  TextField,
  TextFieldProps,
  InputAdornment,
  IconButton,
} from '@mui/material';
import { VisibilityOffOutlined, VisibilityOutlined } from '@mui/icons-material';

import { loginService, LoginResponse } from '@/lib/api/services/loginService';
import { useAuthStore } from '@/lib/store/authStore';
import LoginLogo from '@/assets/logo-login.svg';
import { COLORS } from '@/lib/theme';

import { styled } from '@mui/material/styles';

const Input = styled(TextField)<TextFieldProps>(() => ({
  '& .MuiInputBase-input': {
    padding: '8px 16px',
    height: '36px',
    fontSize: '16px',
    lineHeight: '24px',
  },
}));

const LoginPage = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      console.log('Attempting login:', { username });
      const response: LoginResponse = await loginService.login(
        username,
        password,
      );

      if (response && response.token) {
        console.log('Login successful, updating auth state');
        login(
          {
            id: response.user?.id || username,
            username: response.user?.username || username,
            email: response.user?.email || '',
          },
          response.token,
        );
        // layout.tsx가 자동으로 /home으로 리다이렉트함
      } else {
        setError('로그인 실패: 아이디 또는 비밀번호를 확인하세요.');
      }
    } catch (err) {
      console.error('Login error:', err);
      setError('로그인 실패: 아이디 또는 비밀번호를 확인하세요.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#F7F6FF',
        backgroundImage:
          'url(/img-login-background.png), linear-gradient(180deg, #FFF 0%, #F7F6FF 100%)',
        backgroundSize: 'cover, cover',
        backgroundPosition: 'center, center',
        backgroundRepeat: 'no-repeat, no-repeat',
      }}
    >
      <LoginLogo />
      <Typography
        fontSize={24}
        fontWeight={400}
        color={COLORS.grey[700]}
        gutterBottom
        sx={{
          paddingTop: 4,
          paddingBottom: 7,
        }}
      >
        Always by your side, Your reliable partner
      </Typography>
      <Container sx={{ width: '480px', p: '0 !important' }}>
        <Paper
          elevation={3}
          sx={{
            padding: 4,
            borderRadius: 3,
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          {error && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          )}

          <Box
            component="form"
            onSubmit={handleLogin}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}
          >
            <Input
              variant="outlined"
              placeholder="OPUSADM"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              fullWidth
              autoComplete="id"
            />
            <Input
              variant="outlined"
              placeholder="1234"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              type={showPassword ? 'text' : 'password'}
              required
              fullWidth
              autoComplete="current-password"
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end" sx={{ mr: 1 }}>
                      <IconButton
                        aria-label="Show/Hide Password"
                        onClick={() => setShowPassword(!showPassword)}
                        edge="end"
                        sx={{
                          '& .MuiSvgIcon-root': {
                            fontSize: '20px',
                          },
                        }}
                      >
                        {showPassword ? (
                          <VisibilityOffOutlined />
                        ) : (
                          <VisibilityOutlined />
                        )}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={isLoading || !username || !password}
              sx={{
                mt: 1,
                fontSize: '1rem',
                fontWeight: 600,
                textTransform: 'none',
                borderRadius: 96,
                height: 48,
              }}
            >
              {isLoading ? 'Loading...' : 'LOGIN'}
            </Button>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
};

export default LoginPage;
