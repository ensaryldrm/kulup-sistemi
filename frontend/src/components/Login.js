import React, { useState } from "react";
import { 
    TextField, Button, Box, Typography, Link, Alert, Paper, 
    InputAdornment, CssBaseline, Fade 
} from "@mui/material";
import { createTheme, ThemeProvider } from '@mui/material/styles';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded'; 
import { useNavigate } from "react-router-dom";

const softTheme = createTheme({
    palette: {
        primary: { main: '#5c9ead' },
        text: { primary: '#444444', secondary: '#666666' }
    },
    typography: {
        fontFamily: "'Poppins', 'Segoe UI', sans-serif",
        button: { textTransform: 'none', fontWeight: 600 }
    },
    shape: { borderRadius: 16 }
});

function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await fetch("http://localhost:5050/api/auth/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.status !== 200) {
                setError(data.message);
            } else {
                setError("");
                localStorage.setItem("username", data.username);
                localStorage.setItem("userId", data.userId);
                localStorage.setItem("role", data.role);
                navigate("/anaSayfa");
            }
        } catch (err) {
            setError("Sunucu hatası, tekrar deneyin.");
        }
    };

    return (
        <ThemeProvider theme={softTheme}>
            <CssBaseline />
            <Box
                sx={{
                    minHeight: '100vh',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: 'linear-gradient(135deg, #e0f7fa 0%, #eceff1 100%)',
                    p: 2
                }}
            >
                <Fade in={true} timeout={800}>
                    <Paper
                        elevation={6} 
                        sx={{
                            p: 5,
                            width: '100%', maxWidth: 400,
                            display: 'flex', flexDirection: 'column', alignItems: 'center',
                            bgcolor: '#ffffff',
                            boxShadow: '0px 10px 40px -10px rgba(0,0,0,0.15)', 
                            borderTop: '6px solid #5c9ead', 
                            borderRadius: '16px',
                        }}
                    >
                        <Box sx={{ bgcolor: '#e0f2f1', p: 2, borderRadius: '50%', mb: 2, color: '#5c9ead', boxShadow: 'inset 0 0 10px rgba(92, 158, 173, 0.1)' }}>
                            <SchoolRoundedIcon sx={{ fontSize: 36 }} />
                        </Box>
                        <Typography variant="h5" fontWeight="bold" sx={{ color: '#37474f', mb: 1 }}>
                            Hoş Geldin!
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 4, textAlign: 'center' }}>
                            Kampüsün renkli dünyasına giriş yap.
                        </Typography>

                        {error && <Alert severity="error" sx={{ width: '100%', mb: 2, borderRadius: 2 }}>{error}</Alert>}

                        <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
                            <TextField
                                margin="normal" required fullWidth id="email" label="Email Adresi" name="email" autoComplete="email" autoFocus
                                value={email} onChange={(e) => setEmail(e.target.value)}
                                InputProps={{ startAdornment: (<InputAdornment position="start"><EmailOutlinedIcon sx={{ color: '#90a4ae' }} /></InputAdornment>) }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        bgcolor: '#f5f7fa', borderRadius: 3,
                                        '& fieldset': { borderColor: '#e0e0e0' },
                                        '&:hover fieldset': { borderColor: '#b2dfdb' },
                                        '&.Mui-focused fieldset': { borderColor: '#5c9ead', borderWidth: 2 },
                                    }
                                }}
                            />
                            <TextField
                                margin="normal" required fullWidth name="password" label="Şifre" type="password" id="password" autoComplete="current-password"
                                value={password} onChange={(e) => setPassword(e.target.value)}
                                InputProps={{ startAdornment: (<InputAdornment position="start"><LockOutlinedIcon sx={{ color: '#90a4ae' }} /></InputAdornment>) }}
                                sx={{
                                    '& .MuiOutlinedInput-root': {
                                        bgcolor: '#f5f7fa', borderRadius: 3,
                                        '& fieldset': { borderColor: '#e0e0e0' },
                                        '&:hover fieldset': { borderColor: '#b2dfdb' },
                                        '&.Mui-focused fieldset': { borderColor: '#5c9ead', borderWidth: 2 },
                                    }
                                }}
                            />
                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 1 }}>
                                <Link href="#" variant="body2" sx={{ color: '#78909c', textDecoration: 'none', '&:hover': { color: '#5c9ead' } }}>Şifreni mi unuttun?</Link>
                            </Box>
                            <Button type="submit" fullWidth variant="contained" size="large"
                                sx={{
                                    mt: 4, mb: 3, py: 1.5, fontSize: '1rem', bgcolor: '#5c9ead', borderRadius: 3,
                                    boxShadow: '0 4px 12px rgba(92, 158, 173, 0.3)',
                                    '&:hover': { bgcolor: '#4a8996', boxShadow: '0 6px 16px rgba(92, 158, 173, 0.5)' }
                                }}
                            >
                                Giriş Yap
                            </Button>
                            <Box sx={{ textAlign: 'center' }}>
                                <Typography variant="body2" color="text.secondary">
                                    Henüz üye değil misin?{' '}
                                    <Link component="button" variant="body2" onClick={() => navigate("/register")}
                                        sx={{ fontWeight: 'bold', color: '#5c9ead', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                    >
                                        Hemen Kayıt Ol
                                    </Link>
                                </Typography>
                            </Box>
                        </Box>
                    </Paper>
                </Fade>
            </Box>
        </ThemeProvider>
    );
}
export default Login;