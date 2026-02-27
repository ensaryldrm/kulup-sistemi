import React, { useState, useRef, useEffect } from 'react';
import { 
    Box, TextField, Paper, Typography, IconButton, Fab, CircularProgress 
} from '@mui/material';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import CloseIcon from '@mui/icons-material/Close';
import SendIcon from '@mui/icons-material/Send';

export default function AIChatGuide() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: 'ai', text: 'Merhaba! 👋 Ben Kulüp Asistanıyım. İlgi alanlarından bahset, sana en uygun kulübü bulayım!' }
    ]);
    const [input, setInput] = useState("");
    const [loading, setLoading] = useState(false);
    
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!input.trim()) return;

        const userMsg = input;
        setInput("");
        
        setMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
        setLoading(true);

        try {
            const res = await fetch("http://localhost:5050/api/ai/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ userMessage: userMsg })
            });
            const data = await res.json();

            setMessages(prev => [...prev, { sender: 'ai', text: data.result || "Bir hata oluştu." }]);
        } catch (err) {
            setMessages(prev => [...prev, { sender: 'ai', text: "Bağlantı hatası..." }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <Fab 
                color="primary" 
                aria-label="chat"
                onClick={() => setIsOpen(!isOpen)}
                sx={{ position: 'fixed', bottom: 20, right: 20, zIndex: 9999 }}
            >
                {isOpen ? <CloseIcon /> : <SmartToyIcon />}
            </Fab>

            {isOpen && (
                <Paper 
                    elevation={6}
                    sx={{
                        position: 'fixed', bottom: 90, right: 20, width: 320, height: 450,
                        zIndex: 9999, display: 'flex', flexDirection: 'column',
                        borderRadius: 2, overflow: 'hidden'
                    }}
                >
                    <Box sx={{ bgcolor: '#1976d2', p: 2, color: 'white', display: 'flex', alignItems: 'center', gap: 1 }}>
                        <SmartToyIcon />
                        <Typography variant="subtitle1" fontWeight="bold">Kulüp Asistanı</Typography>
                    </Box>

                    <Box sx={{ flex: 1, p: 2, overflowY: 'auto', bgcolor: '#f5f5f5', display: 'flex', flexDirection: 'column', gap: 1 }}>
                        {messages.map((msg, index) => (
                            <Box 
                                key={index} 
                                sx={{
                                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                                    bgcolor: msg.sender === 'user' ? '#1976d2' : 'white',
                                    color: msg.sender === 'user' ? 'white' : 'black',
                                    p: 1.5, borderRadius: 2, maxWidth: '80%',
                                    boxShadow: 1, fontSize: '0.9rem'
                                }}
                            >
                                {msg.text}
                            </Box>
                        ))}
                        {loading && <Typography variant="caption" sx={{ ml: 1, color: 'gray' }}>Yazıyor...</Typography>}
                        <div ref={messagesEndRef} />
                    </Box>

                    <Box sx={{ p: 1, bgcolor: 'white', borderTop: '1px solid #eee', display: 'flex', gap: 1 }}>
                        <TextField 
                            fullWidth 
                            size="small" 
                            placeholder="İlgi alanın ne?" 
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                        />
                        <IconButton color="primary" onClick={handleSend} disabled={loading}>
                            {loading ? <CircularProgress size={24} /> : <SendIcon />}
                        </IconButton>
                    </Box>
                </Paper>
            )}
        </>
    );
}