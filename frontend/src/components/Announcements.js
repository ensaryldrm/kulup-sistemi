import React, { useState, useEffect, useCallback } from 'react';
import {
    Box, Typography, Button,
    Dialog, DialogTitle, DialogContent, TextField, DialogActions,
    FormControl, InputLabel, Select, MenuItem, CircularProgress,
    IconButton, Paper, Fade, Avatar
} from '@mui/material';
import CampaignRoundedIcon from '@mui/icons-material/CampaignRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded';

export default function Announcements() {
    const [announcements, setAnnouncements] = useState([]);
    const [myManagedClubs, setMyManagedClubs] = useState([]);
    const [loading, setLoading] = useState(true);

    const [open, setOpen] = useState(false);
    const [newAnnounce, setNewAnnounce] = useState({ title: "", content: "", clubId: "" });

    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [announcementToDelete, setAnnouncementToDelete] = useState(null);

    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("role");

    const fetchData = useCallback(async () => {
        try {
            const annRes = await fetch("http://localhost:5050/api/announcements");
            const annData = await annRes.json();
            const clubsRes = await fetch("http://localhost:5050/api/clubs");
            const clubsData = await clubsRes.json();
            const managed = clubsData.filter(c => c.manager === userId);

            if (annRes.ok) setAnnouncements(annData);
            if (clubsRes.ok) setMyManagedClubs(managed);
        } catch (err) { console.error("Hata:", err); } 
        finally { setLoading(false); }
    }, [userId]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const handleCreate = async () => {
        if (!newAnnounce.title || !newAnnounce.content || !newAnnounce.clubId) { alert("Tüm alanları doldurunuz."); return; }
        try {
            const res = await fetch("http://localhost:5050/api/announcements/create", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newAnnounce, userId })
            });
            if (res.ok) { setOpen(false); setNewAnnounce({ title: "", content: "", clubId: "" }); fetchData(); } 
            else alert("Hata oluştu.");
        } catch (err) { console.error(err); }
    };

    const openDeleteDialog = (id) => {
        setAnnouncementToDelete(id);
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!announcementToDelete) return;
        try {
            const res = await fetch(`http://localhost:5050/api/announcements/${announcementToDelete}`, {
                method: "DELETE", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId })
            });
            if (res.ok) fetchData();
        } catch (err) { console.error(err); }
        finally {
            setDeleteConfirmOpen(false);
            setAnnouncementToDelete(null);
        }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ pb: 5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: '#37474f', mb: 0.5 }}>Duyurular</Typography>
                    <Typography variant="body2" color="text.secondary">Kulüplerden en son haberler.</Typography>
                </Box>
                {myManagedClubs.length > 0 && (
                    <Button
                        variant="contained" sx={{ bgcolor: '#ffa726', borderRadius: 3, px: 3, py: 1, fontWeight: 'bold', boxShadow: 'none', '&:hover': { bgcolor: '#fb8c00' } }}
                        startIcon={<AddCircleOutlineRoundedIcon />} onClick={() => setOpen(true)}
                    >
                        Duyuru Yap
                    </Button>
                )}
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {announcements.length === 0 ? (
                    <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 4, bgcolor: 'transparent', boxShadow: 'none' }}>
                        <Typography color="text.secondary">Henüz bir duyuru yok.</Typography>
                    </Paper>
                ) : (
                    announcements.map((ann) => {
                        const isMyAnnounce = ann.club && ann.club.manager === userId;
                        const showDelete = isMyAnnounce || userRole === 'admin';
                        const dateStr = new Date(ann.createdAt).toLocaleDateString("tr-TR");

                        return (
                            <Fade in={true} key={ann._id}>
                                <Paper elevation={0} sx={{ 
                                    p: 3, borderRadius: 4, bgcolor: 'white', borderLeft: '6px solid #ffa726',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.02)', transition: 'transform 0.2s',
                                    '&:hover': { transform: 'translateX(5px)', boxShadow: '0 4px 20px rgba(255, 167, 38, 0.15)' }
                                }}>
                                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <Box sx={{ display: 'flex', gap: 2 }}>
                                            <Avatar sx={{ bgcolor: '#fff3e0', color: '#fb8c00' }}><CampaignRoundedIcon /></Avatar>
                                            <Box>
                                                <Typography variant="h6" fontWeight="bold" sx={{ color: '#37474f' }}>{ann.title}</Typography>
                                                <Typography variant="caption" sx={{ color: '#90a4ae', fontWeight: 'bold' }}>{ann.club ? ann.club.name : "Bilinmeyen"} • {dateStr}</Typography>
                                            </Box>
                                        </Box>
                                        
                                        {showDelete && (
                                            <IconButton size="small" onClick={() => openDeleteDialog(ann._id)} sx={{ color: '#ef5350' }}>
                                                <DeleteForeverRoundedIcon />
                                            </IconButton>
                                        )}
                                    </Box>
                                    <Typography variant="body1" sx={{ mt: 2, color: '#546e7a', pl: 7 }}>{ann.content}</Typography>
                                </Paper>
                            </Fade>
                        );
                    })
                )}
            </Box>

            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 'bold', color: '#37474f' }}>Yeni Duyuru</DialogTitle>
                <DialogContent>
                    <Box display="flex" flexDirection="column" gap={2} mt={1}>
                        <FormControl fullWidth>
                            <InputLabel>Hangi Kulüp?</InputLabel>
                            <Select value={newAnnounce.clubId} label="Hangi Kulüp?" onChange={(e) => setNewAnnounce({ ...newAnnounce, clubId: e.target.value })} sx={{ borderRadius: 2 }}>
                                {myManagedClubs.map(club => <MenuItem key={club._id} value={club._id}>{club.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <TextField label="Başlık" fullWidth value={newAnnounce.title} onChange={(e) => setNewAnnounce({ ...newAnnounce, title: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                        <TextField label="İçerik" fullWidth multiline rows={4} value={newAnnounce.content} onChange={(e) => setNewAnnounce({ ...newAnnounce, content: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button onClick={() => setOpen(false)} sx={{ color: '#777' }}>İptal</Button>
                    <Button onClick={handleCreate} variant="contained" sx={{ bgcolor: '#ffa726', boxShadow: 'none' }}>Yayınla</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 'bold', color: '#d32f2f' }}>Duyuruyu Sil?</DialogTitle>
                <DialogContent>
                    <Typography>Bu duyuruyu silmek istediğinize emin misiniz? Bu işlem geri alınamaz.</Typography>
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