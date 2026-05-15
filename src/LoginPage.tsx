import { useState, type FormEvent } from 'react';
import { useLogin, useNotify } from 'react-admin';
import { Box, Card, CardContent, TextField, Button, Typography } from '@mui/material';

const validateAccount = (v: string) => /^[a-zA-Z0-9_]{4,20}$/.test(v);
const validatePassword = (v: string) => /^(?=.*[A-Za-z]).{8,}$/.test(v);

const LoginPage = () => {
  const login = useLogin();
  const notify = useNotify();
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [accountError, setAccountError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    let ok = true;
    if (!validateAccount(account)) {
      setAccountError('帳號須為 4–20 字元的英數或底線');
      ok = false;
    } else {
      setAccountError('');
    }
    if (!validatePassword(password)) {
      setPasswordError('密碼至少 8 字元，需包含至少一個英文字母');
      ok = false;
    } else {
      setPasswordError('');
    }
    if (!ok) return;

    setSubmitting(true);
    try {
      await login({ account, password });
    } catch (error) {
      notify((error as Error).message || '登入失敗', { type: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
      }}
    >
      <Card sx={{ minWidth: 360, maxWidth: 400 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            管理員登入
          </Typography>
          <Box component="form" onSubmit={handleSubmit} noValidate>
            <TextField
              label="帳號"
              value={account}
              onChange={(e) => setAccount(e.target.value)}
              error={!!accountError}
              helperText={accountError}
              fullWidth
              margin="normal"
              autoFocus
              autoComplete="username"
            />
            <TextField
              label="密碼"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={!!passwordError}
              helperText={passwordError}
              fullWidth
              margin="normal"
              autoComplete="current-password"
            />
            <Button
              type="submit"
              variant="contained"
              fullWidth
              disabled={submitting}
              sx={{ mt: 2 }}
            >
              {submitting ? '登入中…' : '登入'}
            </Button>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default LoginPage;
