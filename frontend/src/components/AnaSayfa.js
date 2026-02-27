import React, { useState, useEffect, useCallback } from "react";
import {
    Box, Drawer, AppBar, Toolbar, List, Typography,
    IconButton, ListItem, ListItemButton,
    ListItemIcon, ListItemText, Menu, MenuItem,
    Grid, Paper, Button, Container, CssBaseline, Avatar, Fade
} from "@mui/material";
import { createTheme, ThemeProvider } from '@mui/material/styles';
import MenuIcon from "@mui/icons-material/Menu";
import AccountCircle from "@mui/icons-material/AccountCircle";
import GroupIcon from "@mui/icons-material/Group";
import HomeRoundedIcon from "@mui/icons-material/HomeRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import CampaignRoundedIcon from "@mui/icons-material/CampaignRounded";
import ExitToAppRoundedIcon from "@mui/icons-material/ExitToAppRounded";
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import ArrowForwardRoundedIcon from '@mui/icons-material/ArrowForwardRounded';
import { useNavigate } from "react-router-dom";

import StudentClubJoinLeave from "./StudentClubJoinLeave";
import Events from "./Events";
import Announcements from "./Announcements";
import AIChatGuide from "./AIChatGuide";

const drawerWidth = 260; 

const dashboardTheme = createTheme({
    palette: {
        primary: { main: '#5c9ead' },
        secondary: { main: '#455a64' },
        background: { default: '#f4f7f6' },
        text: { primary: '#444', secondary: '#777' }
    },
    typography: {
        fontFamily: "'Poppins', 'Segoe UI', sans-serif",
        button: { textTransform: 'none', fontWeight: 600 }
    },
    shape: { borderRadius: 16 }
});

export default function AnaSayfa() {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [selectedPage, setSelectedPage] = useState("Ana Sayfa");
    const [username, setUsername] = useState("");
    const [anchorEl, setAnchorEl] = useState(null);
    const [stats, setStats] = useState({ joinedCount: 0, managerCount: 0, totalClubs: 0 });

    const navigate = useNavigate();
    const userId = localStorage.getItem("userId");

    const fetchStats = useCallback(async () => {
        if (!userId) return;
        try {
            const allClubsRes = await fetch("http://localhost:5050/api/clubs");
            const allClubs = await allClubsRes.json();
            const myClubsRes = await fetch(`http://localhost:5050/api/clubs/${userId}`);
            const myClubs = await myClubsRes.json();
            const managedClubs = allClubs.filter(club => club.manager === userId).length;

            setStats({
                joinedCount: myClubs.length,
                managerCount: managedClubs,
                totalClubs: allClubs.length
            });
        } catch (err) { console.error("Hata:", err); }
    }, [userId]);

    useEffect(() => {
        const storedUser = localStorage.getItem("username");
        if (storedUser) setUsername(storedUser);
        if (userId && selectedPage === "Ana Sayfa") fetchStats();
    }, [userId, fetchStats, selectedPage]);

    const handleDrawerToggle = () => setMobileOpen(!mobileOpen);
    const handleMenuClick = (event) => setAnchorEl(event.currentTarget);
    const handleMenuClose = () => setAnchorEl(null);
    const handleLogout = () => { localStorage.clear(); navigate("/login"); };

    const menuItems = [
        { text: 'Ana Sayfa', icon: <HomeRoundedIcon /> },
        { text: 'Kulüpler', icon: <GroupIcon /> },
        { text: 'Etkinlikler', icon: <EventRoundedIcon /> },
        { text: 'Duyurular', icon: <CampaignRoundedIcon /> },
    ];

    const drawerContent = (
        <Box sx={{ height: '100%', bgcolor: '#f8f9fa', color: '#444', borderRight: '1px solid rgba(0,0,0,0.05)' }}>
            <Toolbar sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', py: 4 }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', color: '#37474f', letterSpacing: 0.5 }}>
                    DOĞUŞ KAMPÜS
                </Typography>
            </Toolbar>
            
            <List sx={{ px: 2, mt: 1 }}>
                {menuItems.map((item) => (
                    <ListItem key={item.text} disablePadding sx={{ mb: 1.5 }}>
                        <ListItemButton
                            selected={selectedPage === item.text}
                            onClick={() => { setSelectedPage(item.text); setMobileOpen(false); }}
                            sx={{
                                borderRadius: 3,
                                py: 1.5,
                                transition: 'all 0.3s ease',
                                color: '#546e7a',
                                
                                '&.Mui-selected': { 
                                    bgcolor: '#ffffff',
                                    color: '#5c9ead',
                                    boxShadow: '0 4px 15px rgba(0,0,0,0.05)',
                                    '& .MuiListItemIcon-root': { color: '#5c9ead' },
                                    borderLeft: '4px solid #5c9ead',
                                    '&:hover': {
                                        bgcolor: '#ffffff',
                                        color: '#5c9ead',
                                    }
                                },

                                '&:hover': { 
                                    bgcolor: '#e1f5fe',
                                    color: '#5c9ead',
                                    transform: 'translateX(5px)',
                                    '& .MuiListItemIcon-root': { color: '#5c9ead' }
                                }
                            }}
                        >
                            <ListItemIcon sx={{ minWidth: 40, color: 'inherit', transition: 'color 0.3s' }}>
                                {item.icon}
                            </ListItemIcon>
                            <ListItemText 
                                primary={item.text} 
                                primaryTypographyProps={{ fontWeight: selectedPage === item.text ? 'bold' : 'medium', fontSize: '0.95rem' }} 
                            />
                        </ListItemButton>
                    </ListItem>
                ))}
            </List>
        </Box>
    );

    const StatCard = ({ title, count, icon, color }) => (
        <Paper elevation={0} sx={{ 
            p: 3, borderRadius: 4, height: '100%',
            bgcolor: '#ffffff',
            borderTop: `4px solid ${color}`,
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transition: 'transform 0.2s',
            '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 8px 25px rgba(0,0,0,0.06)' }
        }}>
            <Box sx={{ color: color, mb: 1, bgcolor: `${color}15`, p: 1.5, borderRadius: '50%' }}> 
                {React.cloneElement(icon, { fontSize: 'large' })}
            </Box>
            <Typography variant="h3" fontWeight="bold" sx={{ color: '#37474f', mb: 0.5 }}>
                {count}
            </Typography>
            <Typography variant="body2" color="text.secondary" fontWeight="medium">
                {title}
            </Typography>
        </Paper>
    );

    const QuickAccessCard = ({ title, desc, icon, onClick }) => (
        <Paper elevation={0} sx={{ 
            p: 3, borderRadius: 4, height: 150,
            bgcolor: '#ffffff',
            display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            boxShadow: '0 4px 20px rgba(0,0,0,0.03)',
            border: '1px solid rgba(0,0,0,0.02)',
            transition: 'all 0.2s', cursor: 'pointer',
            position: 'relative', overflow: 'hidden',
            '&:hover': { 
                transform: 'translateY(-3px)', 
                boxShadow: '0 8px 25px rgba(92, 158, 173, 0.15)',
                borderColor: '#5c9ead' 
            }
        }} onClick={onClick}>
            
            <Box sx={{ position: 'absolute', right: -20, bottom: -20, opacity: 0.05, transform: 'rotate(-15deg)' }}>
                {React.cloneElement(icon, { sx: { fontSize: 140, color: '#5c9ead' } })}
            </Box>

            <Box sx={{ zIndex: 2 }}>
                <Typography variant="h6" fontWeight="bold" sx={{ color: '#37474f' }}>{title}</Typography>
                <Typography variant="body2" sx={{ color: '#78909c', mb: 2.5, maxWidth: '90%' }}>{desc}</Typography>
                
                <Button 
                    variant="text" 
                    endIcon={<ArrowForwardRoundedIcon />}
                    sx={{ 
                        p: 0, 
                        color: '#5c9ead', 
                        fontWeight: 'bold',
                        '&:hover': { bgcolor: 'transparent', textDecoration: 'underline' } 
                    }}
                >
                    Git
                </Button>
            </Box>
            
            <Box sx={{ 
                bgcolor: '#e0f7fa', p: 1.5, borderRadius: 3, color: '#5c9ead',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: 'inset 0 0 10px rgba(92, 158, 173, 0.1)'
            }}>
                {React.cloneElement(icon, { sx: { fontSize: 32 } })}
            </Box>
        </Paper>
    );

    const Dashboard = () => (
        <Container maxWidth="lg" sx={{ mt: 2, mb: 8 }}>
            <Fade in={true} timeout={800}>
                <Box>
                    <Box sx={{ mb: 5, textAlign: 'center' }}>
                        <Typography variant="h4" fontWeight="bold" sx={{ color: '#37474f', mb: 1 }}>
                            Merhaba, {username.split(" ")[0]}!
                        </Typography>
                        <Typography variant="body1" color="text.secondary">
                            Kampüs işlemlerini buradan yönetebilirsin.
                        </Typography>
                    </Box>

                    <Grid container spacing={3} sx={{ mb: 6 }}>
                        <Grid item xs={12} sm={4}>
                            <StatCard title="Üye Olduğun Kulüp" count={stats.joinedCount} icon={<GroupIcon />} color="#5c9ead" />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <StatCard title="Yönettiğin Kulüp" count={stats.managerCount} icon={<VerifiedUserIcon />} color="#ef5350" />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <StatCard title="Toplam Kulüp" count={stats.totalClubs} icon={<HomeRoundedIcon />} color="#ffa726" />
                        </Grid>
                    </Grid>

                    <Typography variant="h6" fontWeight="bold" sx={{ mb: 3, color: '#546e7a', pl: 1, borderLeft: '4px solid #5c9ead' }}>
                        Hızlı Erişim
                    </Typography>
                    
                    <Grid container spacing={3}>
                        <Grid item xs={12} md={6}>
                            <QuickAccessCard title="Kulüpleri Keşfet" desc="Tüm toplulukları incele ve katıl." icon={<GroupIcon />} onClick={() => setSelectedPage("Kulüpler")} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <QuickAccessCard title="Etkinlik Takvimi" desc="Kampüsteki etkinlikleri kaçırma." icon={<EventRoundedIcon />} onClick={() => setSelectedPage("Etkinlikler")} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <QuickAccessCard title="Duyurular" desc="Güncel haberlerden haberdar ol." icon={<CampaignRoundedIcon />} onClick={() => setSelectedPage("Duyurular")} />
                        </Grid>
                        <Grid item xs={12} md={6}>
                            <QuickAccessCard title="Profilim" desc="Hesap ayarlarını düzenle." icon={<AccountCircle />} onClick={() => navigate("/profile")} />
                        </Grid>
                    </Grid>
                </Box>
            </Fade>
        </Container>
    );

    return (
        <ThemeProvider theme={dashboardTheme}>
            <Box sx={{ 
                display: 'flex', 
                minHeight: '100vh',
                background: 'linear-gradient(135deg, #e0f7fa 0%, #eceff1 100%)'
            }}>
                <CssBaseline />
                
                <AppBar position="fixed" elevation={0} sx={{ 
                    width: { sm: `calc(100% - ${drawerWidth}px)` }, 
                    ml: { sm: `${drawerWidth}px` }, 
                    bgcolor: 'rgba(255,255,255,0.7)',
                    backdropFilter: 'blur(10px)',
                    borderBottom: '1px solid rgba(0,0,0,0.05)',
                    color: '#333' 
                }}>
                    <Toolbar>
                        <IconButton color="inherit" edge="start" onClick={handleDrawerToggle} sx={{ mr: 2, display: { sm: 'none' } }}>
                            <MenuIcon />
                        </IconButton>
                        <Box sx={{ flexGrow: 1 }} />
                        
                        <Button 
                            onClick={handleMenuClick} 
                            startIcon={<Avatar sx={{ width: 34, height: 34, bgcolor: '#5c9ead', fontSize: '1rem', boxShadow: 2 }}>{username[0]}</Avatar>}
                            sx={{ textTransform: 'none', color: '#37474f', borderRadius: 20, px: 2, '&:hover': { bgcolor: 'rgba(255,255,255,0.5)' } }}
                        >
                            <Typography variant="body2" fontWeight="bold" sx={{ display: { xs: 'none', sm: 'block' }, ml: 1 }}>
                                {username}
                            </Typography>
                        </Button>
                        <Menu anchorEl={anchorEl} open={Boolean(anchorEl)} onClose={handleMenuClose} PaperProps={{ elevation: 3, sx: { borderRadius: 3, mt: 1, minWidth: 150 } }}>
                            <MenuItem onClick={() => { handleMenuClose(); navigate("/profile"); }}>Profili Düzenle</MenuItem>
                            <MenuItem onClick={handleLogout} sx={{ color: '#ef5350' }}> <ExitToAppRoundedIcon fontSize="small" sx={{ mr: 1 }} /> Çıkış Yap</MenuItem>
                        </Menu>
                    </Toolbar>
                </AppBar>

                <Box component="nav" sx={{ width: { sm: drawerWidth }, flexShrink: { sm: 0 } }}>
                    <Drawer variant="temporary" open={mobileOpen} onClose={handleDrawerToggle} ModalProps={{ keepMounted: true }} sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, border: 'none' } }}>
                        {drawerContent}
                    </Drawer>
                    <Drawer variant="permanent" sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { boxSizing: 'border-box', width: drawerWidth, borderRight: 'none', boxShadow: '2px 0 10px rgba(0,0,0,0.02)' } }} open>
                        {drawerContent}
                    </Drawer>
                </Box>

                <Box component="main" sx={{ flexGrow: 1, p: { xs: 2, md: 4 }, width: { sm: `calc(100% - ${drawerWidth}px)` }, mt: 8 }}>
                    {selectedPage === "Ana Sayfa" && <Dashboard />}
                    {selectedPage === "Kulüpler" && <StudentClubJoinLeave />}
                    {selectedPage === "Etkinlikler" && <Events />}
                    {selectedPage === "Duyurular" && <Announcements />}
                </Box>

                <AIChatGuide />
            </Box>
        </ThemeProvider>
    );
}