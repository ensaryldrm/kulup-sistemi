import React, { useEffect, useState, useCallback } from 'react';
import { 
    Box, Typography, Avatar, Grid, Paper, Chip, Button, Container,
    Dialog, DialogTitle, DialogContent, DialogActions, TextField, CircularProgress, Fade,
} from '@mui/material';
import EditRoundedIcon from '@mui/icons-material/EditRounded';
import AdminPanelSettingsRoundedIcon from '@mui/icons-material/AdminPanelSettingsRounded';
import BadgeRoundedIcon from '@mui/icons-material/BadgeRounded';
import SchoolRoundedIcon from '@mui/icons-material/SchoolRounded';
import EmailRoundedIcon from '@mui/icons-material/EmailRounded';
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded';
import { useNavigate } from 'react-router-dom';

export default function Profile() {
    const [user, setUser] = useState(null);
    const [userClubs, setUserClubs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [openEdit, setOpenEdit] = useState(false);
    const [editData, setEditData] = useState({ username: "", email: "" });

    const navigate = useNavigate();
    const userId = localStorage.getItem("userId");

    const fetchProfileData = useCallback(() => {
        if (!userId) return;
        setLoading(true);
        fetch(`http://localhost:5050/api/users/${userId}`)
            .then(res => res.json())
            .then(data => { setUser(data); setEditData({ username: data.username, email: data.email }); })
            .catch(err => console.error(err));

        fetch(`http://localhost:5050/api/clubs/${userId}`)
            .then(res => res.json())
            .then(data => { if (Array.isArray(data)) setUserClubs(data); })
            .catch(err => console.error(err))
            .finally(() => setLoading(false));
    }, [userId]);

    useEffect(() => { fetchProfileData(); }, [fetchProfileData]);

    const handleUpdate = async () => {
        try {
            const res = await fetch(`http://localhost:5050/api/users/${userId}`, {
                method: "PUT", headers: { "Content-Type": "application/json" },
                body: JSON.stringify(editData)
            });
            if (res.ok) {
                const updatedUser = await res.json();
                setUser(updatedUser); localStorage.setItem("username", updatedUser.username);
                setOpenEdit(false); alert("Profil güncellendi!");
            } else alert("Güncelleme başarısız.");
        } catch (err) { alert("Sunucu hatası."); }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 10 }}><CircularProgress /></Box>;
    if (!user) return null;

    const isAdmin = user.role === 'admin';
    const themeColor = isAdmin ? '#ef5350' : '#5c9ead';

    const InfoRow = ({ icon, label, value }) => (
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2, p: 2, bgcolor: '#f9fbfd', borderRadius: 3, border: '1px solid #f0f0f0' }}>
            <Box sx={{ color: themeColor, mr: 2, display: 'flex', bgcolor: 'white', p: 1, borderRadius: '50%', boxShadow: '0 2px 5px rgba(0,0,0,0.05)' }}>
                {icon}
            </Box>
            <Box>
                <Typography variant="caption" sx={{ color: '#90a4ae', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.7rem' }}>{label}</Typography>
                <Typography variant="body1" sx={{ color: '#37474f', fontWeight: '600' }}>{value}</Typography>
            </Box>
        </Box>
    );

    return (
        <Box sx={{ 
            minHeight: '100vh', 
            background: 'linear-gradient(135deg, #e0f7fa 0%, #eceff1 100%)',
            py: 4, px: 2
        }}>
            <Container maxWidth="md">
                <Box sx={{ mb: 3 }}>
                    <Button 
                        startIcon={<ArrowBackRoundedIcon />} 
                        onClick={() => navigate("/anaSayfa")}
                        sx={{ 
                            color: '#546e7a', fontWeight: 'bold', textTransform: 'none', 
                            bgcolor: 'white', px: 3, py: 1, borderRadius: 4, 
                            boxShadow: '0 4px 12px rgba(0,0,0,0.05)', 
                            '&:hover': { bgcolor: '#f5f5f5' } 
                        }}
                    >
                        Ana Sayfaya Dön
                    </Button>
                </Box>

                <Fade in={true} timeout={600}>
                    <Paper elevation={0} sx={{ 
                        borderRadius: 5, overflow: 'hidden', 
                        bgcolor: '#ffffff',
                        boxShadow: '0 10px 40px rgba(0,0,0,0.05)',
                        borderTop: `6px solid ${themeColor}`
                    }}>
                        <Box sx={{ pt: 6, pb: 4, textAlign: 'center', position: 'relative' }}>
                            <Box sx={{ 
                                display: 'inline-block', p: 0.5, borderRadius: '50%', 
                                border: `2px dashed ${themeColor}40`
                            }}>
                                <Avatar sx={{ 
                                    width: 120, height: 120, 
                                    bgcolor: `${themeColor}15`, color: themeColor,
                                    fontSize: '3.5rem', fontWeight: 'bold',
                                    border: `4px solid white`, boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
                                }}>
                                    {isAdmin ? <AdminPanelSettingsRoundedIcon fontSize="large" /> : (user.username ? user.username[0].toUpperCase() : 'U')}
                                </Avatar>
                            </Box>
                            
                            <Typography variant="h4" fontWeight="bold" sx={{ color: '#37474f', mt: 2 }}>{user.username}</Typography>
                            <Chip 
                                label={isAdmin ? "Sistem Yöneticisi" : `${user.grade} Öğrencisi`} 
                                size="small"
                                sx={{ mt: 1, bgcolor: `${themeColor}15`, color: themeColor, fontWeight: 'bold', px: 1, borderRadius: 2 }}
                            />
                            
                            <Box sx={{ mt: 3 }}>
                                <Button 
                                    variant="outlined" 
                                    startIcon={<EditRoundedIcon />} 
                                    onClick={() => setOpenEdit(true)}
                                    sx={{ 
                                        borderRadius: 3, textTransform: 'none', fontWeight: 'bold', 
                                        color: themeColor, borderColor: themeColor, 
                                        '&:hover': { bgcolor: `${themeColor}10`, borderColor: themeColor } 
                                    }}
                                >
                                    Bilgileri Düzenle
                                </Button>
                            </Box>
                        </Box>

                        <Grid container spacing={4} sx={{ px: { xs: 3, md: 6 }, pb: 6 }}>
                            <Grid item xs={12} md={6}>
                                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, color: '#546e7a', pl: 1, borderLeft: `4px solid ${themeColor}` }}>
                                    Kişisel Bilgiler
                                </Typography>
                                <InfoRow icon={<EmailRoundedIcon />} label="Email Adresi" value={user.email} />
                                {!isAdmin && (
                                    <>
                                        <InfoRow icon={<BadgeRoundedIcon />} label="Okul Numarası" value={user.studentNumber} />
                                        <InfoRow icon={<SchoolRoundedIcon />} label="Sınıf" value={user.grade} />
                                    </>
                                )}
                            </Grid>

                            <Grid item xs={12} md={6}>
                                <Typography variant="h6" fontWeight="bold" sx={{ mb: 2, color: '#546e7a', pl: 1, borderLeft: `4px solid ${themeColor}` }}>
                                    Kulüplerim
                                </Typography>
                                <Paper elevation={0} sx={{ p: 3, bgcolor: '#f9fbfd', borderRadius: 3, border: '1px solid #f0f0f0', minHeight: 150 }}>
                                    <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                                        {userClubs.length > 0 ? (
                                            userClubs.map((club) => (
                                                <Chip key={club._id} label={club.name} 
                                                    sx={{ bgcolor: 'white', color: '#546e7a', fontWeight: 'bold', borderRadius: 2, border: '1px solid #e0e0e0' }} 
                                                />
                                            ))
                                        ) : (
                                            <Box sx={{ width: '100%', textAlign: 'center', mt: 4 }}>
                                                <Typography variant="body2" color="text.secondary">Henüz bir kulübe üye değilsin.</Typography>
                                                <Button size="small" onClick={() => navigate("/anaSayfa")} sx={{ mt: 1, textTransform: 'none', color: themeColor }}>Kulüplere Göz At</Button>
                                            </Box>
                                        )}
                                    </Box>
                                </Paper>
                            </Grid>
                        </Grid>
                    </Paper>
                </Fade>

                <Dialog open={openEdit} onClose={() => setOpenEdit(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
                    <DialogTitle sx={{ fontWeight: 'bold', color: '#37474f' }}>Profili Düzenle</DialogTitle>
                    <DialogContent>
                        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}>
                            <TextField label="Ad Soyad" value={editData.username} onChange={(e) => setEditData({...editData, username: e.target.value})} fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                            <TextField label="Email" value={editData.email} onChange={(e) => setEditData({...editData, email: e.target.value})} fullWidth sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                        </Box>
                    </DialogContent>
                    <DialogActions sx={{ px: 3, pb: 3 }}>
                        <Button onClick={() => setOpenEdit(false)} sx={{ color: '#777', fontWeight: 'bold' }}>İptal</Button>
                        <Button onClick={handleUpdate} variant="contained" sx={{ bgcolor: themeColor, borderRadius: 2, fontWeight: 'bold', boxShadow: 'none' }}>Kaydet</Button>
                    </DialogActions>
                </Dialog>
            </Container>
        </Box>
    );
}