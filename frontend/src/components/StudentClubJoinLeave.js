import React, { useState, useEffect, useCallback } from "react";
import { 
    Button, Typography, Grid, TextField, 
    CircularProgress, Box, Chip, Dialog, DialogTitle, 
    DialogContent, DialogActions, FormControl, Select, MenuItem,
    InputAdornment, Paper, Fade, IconButton
} from "@mui/material";
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import SearchRoundedIcon from '@mui/icons-material/SearchRounded';
import FilterListRoundedIcon from '@mui/icons-material/FilterListRounded';
import LogoutRoundedIcon from '@mui/icons-material/LogoutRounded';
import GroupAddRoundedIcon from '@mui/icons-material/GroupAddRounded';
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded';

export default function StudentClubJoinLeave() {
    const [clubs, setClubs] = useState([]);
    const [userClubs, setUserClubs] = useState([]);
    const [loading, setLoading] = useState(true);
    
    const [search, setSearch] = useState("");
    const [filterType, setFilterType] = useState("all");

    const [openCreate, setOpenCreate] = useState(false);
    const [newClubName, setNewClubName] = useState("");
    const [newClubDesc, setNewClubDesc] = useState("");

    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [clubToDelete, setClubToDelete] = useState(null);

    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("role"); 

    const fetchData = useCallback(async () => {
        if (!userId) return;
        try {
            const clubsRes = await fetch("http://localhost:5050/api/clubs");
            const clubsData = await clubsRes.json();
            const userClubsRes = await fetch(`http://localhost:5050/api/clubs/${userId}`);
            const userClubsData = await userClubsRes.json();
            if (clubsRes.ok) setClubs(clubsData);
            if (userClubsRes.ok) setUserClubs(userClubsData.map(club => club._id));
        } catch (err) { console.error("Veri hatası", err); } 
        finally { setLoading(false); }
    }, [userId]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreateClub = async () => {
        if (!newClubName || !newClubDesc) { alert("Lütfen kulüp adı ve açıklamasını giriniz."); return; }
        try {
            const res = await fetch("http://localhost:5050/api/clubs/create", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name: newClubName, desc: newClubDesc, userId: userId })
            });
            const data = await res.json();
            if (res.ok) { setOpenCreate(false); setNewClubName(""); setNewClubDesc(""); fetchData(); } 
            else { alert(data.message || "Hata."); }
        } catch (err) { alert("Sunucu hatası."); }
    };

    const handleJoin = async (clubId) => {
        try { const res = await fetch(`http://localhost:5050/api/clubs/${userId}/join/${clubId}`, { method: "POST" }); if (res.ok) setUserClubs([...userClubs, clubId]); } catch (err) {}
    };

    const handleLeave = async (clubId) => {
        try { const res = await fetch(`http://localhost:5050/api/clubs/${userId}/leave/${clubId}`, { method: "POST" }); if (res.ok) setUserClubs(userClubs.filter(id => id !== clubId)); } catch (err) {}
    };

    const openDeleteDialog = (clubId) => {
        setClubToDelete(clubId);
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!clubToDelete) return;
        try { 
            const res = await fetch(`http://localhost:5050/api/clubs/${clubToDelete}`, { 
                method: "DELETE", 
                headers: { "Content-Type": "application/json" }, 
                body: JSON.stringify({ userId }) 
            }); 
            if (res.ok) { 
                alert("Kulüp silindi."); 
                fetchData(); 
            } else { 
                const data = await res.json(); 
                alert(data.message || "Silinemedi."); 
            }
        } catch (err) { alert("Hata oluştu."); } 
        finally {
            setDeleteConfirmOpen(false);
            setClubToDelete(null);
        }
    };

    const filteredClubs = clubs.filter((club) => {
        const matchesSearch = club.name.toLowerCase().includes(search.toLowerCase());
        let matchesFilter = true;
        const isJoined = userClubs.includes(club._id);
        const isManager = club.manager === userId;
        if (filterType === "joined") matchesFilter = isJoined;
        else if (filterType === "managed") matchesFilter = isManager;
        else if (filterType === "available") matchesFilter = !isJoined;
        return matchesSearch && matchesFilter;
    });

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ pb: 5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: '#37474f', mb: 0.5 }}>Kulüpler</Typography>
                    <Typography variant="body2" color="text.secondary">Kampüsteki toplulukları keşfet ve katıl.</Typography>
                </Box>
                <Button 
                    variant="contained" 
                    sx={{ bgcolor: '#5c9ead', borderRadius: 3, px: 3, py: 1.2, fontWeight: 'bold', boxShadow: 'none', '&:hover': { bgcolor: '#4a8996' } }}
                    startIcon={<AddCircleOutlineRoundedIcon />}
                    onClick={() => setOpenCreate(true)}
                >
                    Yeni Kulüp Kur
                </Button>
            </Box>
            
            <Paper elevation={0} sx={{ p: 2, mb: 5, borderRadius: 4, bgcolor: '#ffffff', border: '1px solid #f0f0f0', display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                <TextField
                    placeholder="Kulüp Adı Ara..." variant="outlined" size="small"
                    sx={{ flexGrow: 1, '& .MuiOutlinedInput-root': { borderRadius: 3, bgcolor: '#f9fbfd' } }}
                    value={search} onChange={(e) => setSearch(e.target.value)}
                    InputProps={{ startAdornment: <InputAdornment position="start"><SearchRoundedIcon sx={{ color: '#90a4ae' }} /></InputAdornment> }}
                />
                <FormControl size="small" sx={{ minWidth: 200 }}>
                    <Select
                        value={filterType} onChange={(e) => setFilterType(e.target.value)} displayEmpty
                        sx={{ borderRadius: 3, bgcolor: '#f9fbfd', color: '#546e7a' }}
                        startAdornment={<FilterListRoundedIcon sx={{ mr: 1, color: '#90a4ae' }} />}
                    >
                        <MenuItem value="all">Tüm Kulüpler</MenuItem>
                        <MenuItem value="joined">Üye Olduklarım</MenuItem>
                        <MenuItem value="managed">Yönettiklerim</MenuItem>
                        <MenuItem value="available">Katılabileceklerim</MenuItem>
                    </Select>
                </FormControl>
            </Paper>

            <Grid container spacing={3} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' }, gap: 3 }}>
                {filteredClubs.map((club) => {
                    const isJoined = userClubs.includes(club._id);
                    const isManager = club.manager === userId;
                    let cardColor = isManager ? '#ef5350' : (isJoined ? '#5c9ead' : '#5c9ead');

                    return (
                        <Box key={club._id}>
                            <Fade in={true} timeout={500}>
                                <Paper elevation={0} sx={{ 
                                    height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
                                    borderRadius: 4, bgcolor: '#ffffff', borderTop: `5px solid ${isJoined || isManager ? cardColor : '#cfd8dc'}`,
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.03)', transition: 'all 0.3s',
                                    '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(0,0,0,0.08)' }
                                }}>
                                    <Box sx={{ p: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 1 }}>
                                            <Typography variant="h6" fontWeight="bold" sx={{ color: '#37474f' }}>{club.name}</Typography>
                                            {isManager && <VerifiedUserIcon sx={{ color: cardColor }} />}
                                        </Box>
                                        {(isManager || isJoined) && (
                                            <Chip label={isManager ? "Yöneticisiniz" : "Üyesiniz"} size="small" sx={{ mb: 2, bgcolor: `${cardColor}15`, color: cardColor, fontWeight: 'bold', borderRadius: 2 }} />
                                        )}
                                        <Typography variant="body2" color="text.secondary" sx={{ 
                                            height: 60, 
                                            overflow: 'hidden', 
                                            display: '-webkit-box',
                                            WebkitLineClamp: 3,
                                            WebkitBoxOrient: 'vertical',
                                            textOverflow: 'ellipsis'
                                        }}>{club.desc || "Açıklama yok."}</Typography>
                                    </Box>
                                    <Box sx={{ p: 2.5, pt: 0, display: 'flex', gap: 1 }}>
                                        {isManager ? (
                                            <Button fullWidth variant="outlined" disabled sx={{ borderRadius: 3, borderColor: 'transparent', color: cardColor, bgcolor: `${cardColor}10` }}>Yöneticisiniz</Button>
                                        ) : isJoined ? (
                                            <Button fullWidth variant="outlined" color="error" onClick={() => handleLeave(club._id)} startIcon={<LogoutRoundedIcon />} sx={{ borderRadius: 3 }}>Ayrıl</Button>
                                        ) : (
                                            <Button fullWidth variant="contained" onClick={() => handleJoin(club._id)} startIcon={<GroupAddRoundedIcon />} sx={{ borderRadius: 3, bgcolor: '#5c9ead', boxShadow: 'none' }}>Katıl</Button>
                                        )}
                                        
                                        {(isManager || userRole === 'admin') && (
                                            <IconButton onClick={() => openDeleteDialog(club._id)} sx={{ bgcolor: '#ffebee', color: '#d32f2f', borderRadius: 3 }}>
                                                <DeleteForeverRoundedIcon />
                                            </IconButton>
                                        )}
                                    </Box>
                                </Paper>
                            </Fade>
                        </Box>
                    );
                })}
            </Grid>

            <Dialog open={openCreate} onClose={() => setOpenCreate(false)} PaperProps={{ sx: { borderRadius: 4, p: 1, width: '100%', maxWidth: 500 } }}>
                <DialogTitle sx={{ fontWeight: 'bold', color: '#37474f' }}>Yeni Kulüp Oluştur</DialogTitle>
                <DialogContent>
                    <TextField autoFocus margin="dense" label="Kulüp Adı" fullWidth variant="outlined" value={newClubName} onChange={(e) => setNewClubName(e.target.value)} sx={{ mb: 2, '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                    <TextField margin="dense" label="Açıklama" fullWidth variant="outlined" multiline rows={4} value={newClubDesc} onChange={(e) => setNewClubDesc(e.target.value)} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button onClick={() => setOpenCreate(false)} sx={{ color: '#78909c' }}>Vazgeç</Button>
                    <Button onClick={handleCreateClub} variant="contained" sx={{ bgcolor: '#5c9ead', borderRadius: 2, boxShadow: 'none' }}>Oluştur</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 'bold', color: '#d32f2f' }}>Kulübü Sil?</DialogTitle>
                <DialogContent>
                    <Typography>Bu kulübü kalıcı olarak silmek istediğinize emin misiniz? Bu işlem geri alınamaz.</Typography>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 2 }}>
                    <Button onClick={() => setDeleteConfirmOpen(false)} sx={{ color: '#555' }}>Vazgeç</Button>
                    <Button onClick={confirmDelete} variant="contained" color="error" startIcon={<DeleteForeverRoundedIcon />} sx={{ borderRadius: 2, boxShadow: 'none' }}>
                        Evet, Sil
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
}