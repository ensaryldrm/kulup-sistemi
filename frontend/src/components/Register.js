import React, { useState, useRef } from "react";
import { 
    TextField, Button, Box, Typography, Link, Alert, Paper, 
    MenuItem, Select, FormControl, InputLabel, CssBaseline, InputAdornment
} from "@mui/material";
import { createTheme, ThemeProvider } from '@mui/material/styles';
import AppRegistrationRoundedIcon from '@mui/icons-material/AppRegistrationRounded'; 
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import SchoolOutlinedIcon from '@mui/icons-material/SchoolOutlined';
import { useNavigate } from "react-router-dom";

const theme = createTheme({
    palette: {
        primary: { main: '#5c9ead' },
        text: { primary: '#444444', secondary: '#666666' }
    },
    typography: {
        fontFamily: "'Poppins', 'Segoe UI', sans-serif",
        button: { textTransform: 'none', fontWeight: 600 }
    },
    shape: { borderRadius: 12 }
});

const staticInputStyle = {
    marginBottom: 2,
    '& .MuiOutlinedInput-root': {
        backgroundColor: '#f5f7fa',
        borderRadius: 3,
        '& fieldset': { borderColor: '#e0e0e0' },
        '&:hover fieldset': { borderColor: '#b2dfdb' },
        '&.Mui-focused fieldset': { borderColor: '#5c9ead', borderWidth: 2 },
    }
};

const noSpinnerStyle = {
    ...staticInputStyle,
    '& input[type=number]': { '-moz-appearance': 'textfield' },
    '& input[type=number]::-webkit-outer-spin-button': { '-webkit-appearance': 'none', margin: 0 },
    '& input[type=number]::-webkit-inner-spin-button': { '-webkit-appearance': 'none', margin: 0 }
};

function Register() {
    const navigate = useNavigate();
    const [error, setError] = useState("");
    
    const [role, setRole] = useState("student");
    const [grade, setGrade] = useState("");

    const usernameRef = useRef();
    const emailRef = useRef();
    const passwordRef = useRef();
    const confirmPasswordRef = useRef();
    const studentNumberRef = useRef();

    const handleSubmit = async (e) => {
        e.preventDefault();

        const formData = {
            username: usernameRef.current.value,
            email: emailRef.current.value,
            password: passwordRef.current.value,
            role: role,
            grade: role === 'student' ? grade : undefined,
            studentNumber: role === 'student' ? studentNumberRef.current.value : undefined
        };
        
        const confirmPass = confirmPasswordRef.current.value;

        if (formData.password !== confirmPass) {
            setError("Şifreler uyuşmuyor!"); return;
        }

        if (role === 'student') {
            if (!formData.studentNumber.startsWith("20")) {
                setError("Okul numarası '20' ile başlamalıdır."); return;
            }
            if (formData.studentNumber.length !== 12) {
                setError("Okul numarası tam 12 hane olmalıdır."); return;
            }
        }

        try {
            const res = await fetch("http://localhost:5050/api/auth/register", {
                method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(formData)
            });
            const data = await res.json();
            if (!res.ok) setError(data.message || "Kayıt başarısız.");
            else {
                setError(""); alert("Kayıt başarılı! Giriş sayfasına yönlendiriliyorsunuz."); navigate("/login");
            }
        } catch (err) { setError("Sunucu hatası."); }
    };

    return (
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <Box sx={{ 
                minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', 
                bgcolor: '#eef2f6', p: 2 
            }}>
                <Paper elevation={0} sx={{ 
                    p: { xs: 3, md: 5 }, width: '100%', maxWidth: 500,
                    display: 'flex', flexDirection: 'column', alignItems: 'center',
                    bgcolor: '#ffffff', boxShadow: '0 4px 20px rgba(0,0,0,0.05)',
                    borderTop: '6px solid #5c9ead', borderRadius: '16px'
                }}>
                    
                    <Box sx={{ bgcolor: '#e0f2f1', p: 2, borderRadius: '50%', mb: 2, color: '#5c9ead' }}>
                        <AppRegistrationRoundedIcon sx={{ fontSize: 36 }} />
                    </Box>
                    
                    <Typography variant="h5" fontWeight="bold" sx={{ color: '#37474f', mb: 1 }}>
                        Aramıza Katıl
                    </Typography>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                        Birkaç adımda hesabını oluştur.
                    </Typography>

                    {error && <Alert severity="error" sx={{ width: '100%', mb: 2, borderRadius: 2 }}>{error}</Alert>}

                    <Box component="form" onSubmit={handleSubmit} sx={{ mt: 1, width: '100%' }}>
                        
                        <FormControl fullWidth sx={{ mb: 2 }}>
                            <InputLabel>Hesap Türü</InputLabel>
                            <Select
                                label="Hesap Türü" value={role} onChange={(e) => setRole(e.target.value)}
                                sx={{ bgcolor: '#f5f7fa', borderRadius: 3 }}
                            >
                                <MenuItem value="student">Öğrenci</MenuItem>
                                <MenuItem value="admin" sx={{ color: '#d32f2f', fontWeight: 'bold' }}>Okul Yönetimi (Admin)</MenuItem>
                            </Select>
                        </FormControl>

                        <TextField 
                            label="Ad Soyad" fullWidth required inputRef={usernameRef}
                            InputProps={{ startAdornment: (<InputAdornment position="start"><PersonOutlineIcon sx={{ color: '#90a4ae' }} /></InputAdornment>) }} 
                            sx={staticInputStyle} 
                        />

                        <TextField 
                            label="Email" type="email" fullWidth required inputRef={emailRef}
                            InputProps={{ startAdornment: (<InputAdornment position="start"><EmailOutlinedIcon sx={{ color: '#90a4ae' }} /></InputAdornment>) }} 
                            sx={staticInputStyle} 
                        />
                        
                        <TextField 
                            label="Şifre" type="password" fullWidth required inputRef={passwordRef}
                            InputProps={{ startAdornment: (<InputAdornment position="start"><LockOutlinedIcon sx={{ color: '#90a4ae' }} /></InputAdornment>) }} 
                            sx={staticInputStyle} 
                        />

                        <TextField 
                            label="Şifre Tekrar" type="password" fullWidth required inputRef={confirmPasswordRef}
                            InputProps={{ startAdornment: (<InputAdornment position="start"><LockOutlinedIcon sx={{ color: '#90a4ae' }} /></InputAdornment>) }} 
                            sx={staticInputStyle} 
                        />
                        
                        {role === 'student' && (
                            <Box>
                                <TextField
                                    label="Okul Numarası" type="number" fullWidth required placeholder="20XXXXXXXXXX"
                                    inputRef={studentNumberRef}
                                    onInput={(e) => { e.target.value = e.target.value.slice(0, 12); }} 
                                    InputProps={{ startAdornment: (<InputAdornment position="start"><BadgeOutlinedIcon sx={{ color: '#90a4ae' }} /></InputAdornment>) }}
                                    sx={noSpinnerStyle}
                                />
                                <FormControl fullWidth required sx={{ mb: 2 }}>
                                    <InputLabel>Sınıf</InputLabel>
                                    <Select
                                        label="Sınıf" value={grade} onChange={(e) => setGrade(e.target.value)}
                                        startAdornment={<InputAdornment position="start" sx={{ml: 1}}><SchoolOutlinedIcon sx={{ color: '#90a4ae' }} /></InputAdornment>}
                                        sx={{ bgcolor: '#f5f7fa', borderRadius: 3 }}
                                    >
                                        <MenuItem value="Hazırlık">Hazırlık</MenuItem>
                                        <MenuItem value="1. Sınıf">1. Sınıf</MenuItem>
                                        <MenuItem value="2. Sınıf">2. Sınıf</MenuItem>
                                        <MenuItem value="3. Sınıf">3. Sınıf</MenuItem>
                                        <MenuItem value="4. Sınıf">4. Sınıf</MenuItem>
                                    </Select>
                                </FormControl>
                            </Box>
                        )}

                        <Button 
                            type="submit" fullWidth variant="contained" size="large"
                            sx={{
                                mt: 2, mb: 3, py: 1.5, fontSize: '1rem', 
                                bgcolor: '#5c9ead', borderRadius: 3, boxShadow: 'none',
                                '&:hover': { bgcolor: '#4a8996' }
                            }}
                        >
                            Kayıt Ol
                        </Button>

                        <Box sx={{ textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                                Zaten hesabın var mı?{' '}
                                <Link 
                                    component="button" variant="body2" onClick={() => navigate("/login")}
                                    sx={{ fontWeight: 'bold', color: '#5c9ead', textDecoration: 'none', '&:hover': { textDecoration: 'underline' } }}
                                >
                                    Giriş Yap
                                </Link>
                            </Typography>
                        </Box>

                    </Box>
                </Paper>
            </Box>
        </ThemeProvider>
    );
}

export default Register;