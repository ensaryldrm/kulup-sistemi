import React, { useState, useEffect, useCallback } from 'react';
import {
    Box, Grid, Typography, Chip, Button,
    Dialog, DialogTitle, DialogContent, TextField, DialogActions,
    FormControl, InputLabel, Select, MenuItem, CircularProgress,
    IconButton, Paper, Fade
} from '@mui/material';
import EventRoundedIcon from '@mui/icons-material/EventRounded';
import AddCircleOutlineRoundedIcon from '@mui/icons-material/AddCircleOutlineRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import DeleteForeverRoundedIcon from '@mui/icons-material/DeleteForeverRounded';
import SortRoundedIcon from '@mui/icons-material/SortRounded';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'; 

export default function Events() {
    const [events, setEvents] = useState([]);
    const [myManagedClubs, setMyManagedClubs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [aiLoading, setAiLoading] = useState(false);
    const [sortOrder, setSortOrder] = useState("asc");

    const [open, setOpen] = useState(false);
    const [newEvent, setNewEvent] = useState({ title: "", description: "", date: "", location: "", clubId: "" });

    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [eventToDelete, setEventToDelete] = useState(null);

    const userId = localStorage.getItem("userId");
    const userRole = localStorage.getItem("role");

    const fetchData = useCallback(async () => {
        try {
            const eventsRes = await fetch("http://localhost:5050/api/events");
            const eventsData = await eventsRes.json();
            const clubsRes = await fetch("http://localhost:5050/api/clubs");
            const clubsData = await clubsRes.json();
            const managed = clubsData.filter(c => c.manager === userId);

            if (eventsRes.ok) setEvents(eventsData);
            if (clubsRes.ok) setMyManagedClubs(managed);
        } catch (err) { console.error("Hata:", err); } 
        finally { setLoading(false); }
    }, [userId]);

    useEffect(() => { fetchData(); }, [fetchData]);

    const sortedEvents = [...events].sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return sortOrder === 'asc' ? dateA - dateB : dateB - dateA;
    });

    const openDeleteDialog = (eventId) => {
        setEventToDelete(eventId);
        setDeleteConfirmOpen(true);
    };

    const confirmDelete = async () => {
        if (!eventToDelete) return;
        try {
            const res = await fetch(`http://localhost:5050/api/events/${eventToDelete}`, {
                method: "DELETE", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userId })
            });
            if (res.ok) { alert("Etkinlik iptal edildi."); fetchData(); } 
            else { alert("Silinemedi."); }
        } catch (err) { console.error(err); }
        finally {
            setDeleteConfirmOpen(false);
            setEventToDelete(null);
        }
    };

    const handleAIGenerate = async () => {
        if (!newEvent.title) { alert("Lütfen önce bir başlık giriniz."); return; }
        setAiLoading(true);
        try {
            const res = await fetch("http://localhost:5050/api/ai/generate", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ promptType: 'event', topic: newEvent.title })
            });
            const data = await res.json();
            if (res.ok) setNewEvent(prev => ({ ...prev, description: data.result }));
            else alert("Yapay zeka yanıt vermedi.");
        } catch (err) { alert("Sunucu hatası."); } 
        finally { setAiLoading(false); }
    };

    const handleCreate = async () => {
        if (!newEvent.title || !newEvent.date || !newEvent.clubId) { alert("Lütfen zorunlu alanları doldurun."); return; }
        try {
            const res = await fetch("http://localhost:5050/api/events/create", {
                method: "POST", headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...newEvent, userId })
            });
            if (res.ok) {
                setOpen(false); setNewEvent({ title: "", description: "", date: "", location: "", clubId: "" });
                fetchData(); alert("Etkinlik oluşturuldu!");
            } else alert("Oluşturma başarısız.");
        } catch (err) { console.error(err); }
    };

    if (loading) return <Box sx={{ display: 'flex', justifyContent: 'center', mt: 5 }}><CircularProgress /></Box>;

    return (
        <Box sx={{ pb: 5 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4, flexWrap: 'wrap', gap: 2 }}>
                <Box>
                    <Typography variant="h4" fontWeight="bold" sx={{ color: '#37474f', mb: 0.5 }}>Etkinlik Takvimi</Typography>
                    <Typography variant="body2" color="text.secondary">Kampüsteki aktiviteleri kaçırma.</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
                    <FormControl size="small" sx={{ minWidth: 180 }}>
                        <Select
                            value={sortOrder} onChange={(e) => setSortOrder(e.target.value)}
                            sx={{ borderRadius: 3, bgcolor: 'white' }}
                            startAdornment={<SortRoundedIcon sx={{ mr: 1, color: '#90a4ae' }} />}
                        >
                            <MenuItem value="asc">En Yakın Tarih</MenuItem>
                            <MenuItem value="desc">En Uzak Tarih</MenuItem>
                        </Select>
                    </FormControl>
                    {myManagedClubs.length > 0 && (
                        <Button
                            variant="contained" sx={{ bgcolor: '#ab47bc', borderRadius: 3, px: 3, py: 1, fontWeight: 'bold', boxShadow: 'none', '&:hover': { bgcolor: '#8e24aa' } }}
                            startIcon={<AddCircleOutlineRoundedIcon />} onClick={() => setOpen(true)}
                        >
                            Etkinlik Oluştur
                        </Button>
                    )}
                </Box>
            </Box>

            {sortedEvents.length === 0 ? (
                <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 4, bgcolor: 'transparent', boxShadow: 'none' }}>
                    <Typography color="text.secondary" variant="h6">Henüz planlanmış bir etkinlik yok.</Typography>
                </Paper>
            ) : (
                <Grid container spacing={3}>
                    {sortedEvents.map((evt) => {
                        const isMyEvent = evt.club && evt.club.manager === userId;
                        const showDelete = isMyEvent || userRole === 'admin';
                        const dateObj = new Date(evt.date);

                        return (
                            <Grid item xs={12} md={6} lg={4} key={evt._id}>
                                <Fade in={true} timeout={500}>
                                    <Paper elevation={0} sx={{ 
                                        height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 4, bgcolor: '#ffffff',
                                        borderTop: '5px solid #ab47bc', boxShadow: '0 4px 15px rgba(0,0,0,0.03)',
                                        transition: 'all 0.3s', '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 10px 30px rgba(171, 71, 188, 0.15)' }
                                    }}>
                                        <Box sx={{ p: 3 }}>
                                            <Box display="flex" justifyContent="space-between" alignItems="start" mb={1}>
                                                <Chip label={evt.club ? evt.club.name : "Kulüp"} size="small" sx={{ bgcolor: '#f3e5f5', color: '#8e24aa', fontWeight: 'bold', borderRadius: 2 }} />
                                                
                                                {showDelete && (
                                                    <IconButton size="small" onClick={() => openDeleteDialog(evt._id)} sx={{ color: '#ef5350', bgcolor: '#ffebee' }}>
                                                        <DeleteForeverRoundedIcon fontSize="small" />
                                                    </IconButton>
                                                )}
                                            </Box>
                                            <Typography variant="h6" fontWeight="bold" sx={{ color: '#37474f', mb: 2 }}>{evt.title}</Typography>
                                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: '#546e7a' }}>
                                                    <EventRoundedIcon fontSize="small" sx={{ color: '#ab47bc' }} />
                                                    <Typography variant="body2">{dateObj.toLocaleDateString('tr-TR')}</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: '#546e7a' }}>
                                                    <AccessTimeRoundedIcon fontSize="small" sx={{ color: '#1e88e5' }} />
                                                    <Typography variant="body2">{dateObj.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })}</Typography>
                                                </Box>
                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, color: '#546e7a' }}>
                                                    <LocationOnRoundedIcon fontSize="small" sx={{ color: '#00897b' }} />
                                                    <Typography variant="body2">{evt.location}</Typography>
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box sx={{ p: 3, pt: 0, mt: 'auto' }}>
                                            <Paper elevation={0} sx={{ p: 2, bgcolor: '#f9fbfd', borderRadius: 3 }}>
                                                <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>"{evt.description}"</Typography>
                                            </Paper>
                                        </Box>
                                    </Paper>
                                </Fade>
                            </Grid>
                        )
                    })}
                </Grid>
            )}

            <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm" PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 'bold', color: '#37474f' }}>Yeni Etkinlik Planla</DialogTitle>
                <DialogContent>
                    <Box display="flex" flexDirection="column" gap={2} mt={1}>
                        <FormControl fullWidth>
                            <InputLabel>Hangi Kulüp?</InputLabel>
                            <Select value={newEvent.clubId} label="Hangi Kulüp?" onChange={(e) => setNewEvent({ ...newEvent, clubId: e.target.value })} sx={{ borderRadius: 2 }}>
                                {myManagedClubs.map(club => <MenuItem key={club._id} value={club._id}>{club.name}</MenuItem>)}
                            </Select>
                        </FormControl>
                        <TextField label="Başlık" fullWidth value={newEvent.title} onChange={(e) => setNewEvent({ ...newEvent, title: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: -1 }}>
                            <Button size="small" color="secondary" onClick={handleAIGenerate} disabled={aiLoading} startIcon={aiLoading ? <CircularProgress size={16} /> : <AutoAwesomeIcon />}>
                                {aiLoading ? "Yazılıyor..." : "AI ile Açıklama Yaz"}
                            </Button>
                        </Box>
                        <TextField label="Açıklama" fullWidth multiline rows={3} value={newEvent.description} onChange={(e) => setNewEvent({ ...newEvent, description: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                        <TextField label="Tarih" type="datetime-local" fullWidth InputLabelProps={{ shrink: true }} value={newEvent.date} onChange={(e) => setNewEvent({ ...newEvent, date: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                        <TextField label="Konum" fullWidth value={newEvent.location} onChange={(e) => setNewEvent({ ...newEvent, location: e.target.value })} sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2 } }} />
                    </Box>
                </DialogContent>
                <DialogActions sx={{ px: 3, pb: 3 }}>
                    <Button onClick={() => setOpen(false)} sx={{ color: '#777' }}>Vazgeç</Button>
                    <Button onClick={handleCreate} variant="contained" sx={{ bgcolor: '#ab47bc', boxShadow: 'none' }}>Yayınla</Button>
                </DialogActions>
            </Dialog>

            <Dialog open={deleteConfirmOpen} onClose={() => setDeleteConfirmOpen(false)} PaperProps={{ sx: { borderRadius: 4, p: 1 } }}>
                <DialogTitle sx={{ fontWeight: 'bold', color: '#d32f2f' }}>Etkinliği Sil?</DialogTitle>
                <DialogContent>
                    <Typography>Bu etkinliği iptal etmek istediğinize emin misiniz? Bu işlem geri alınamaz.</Typography>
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