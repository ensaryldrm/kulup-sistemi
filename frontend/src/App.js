import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./components/Login";
import Register from "./components/Register";
import AnaSayfa from "./components/AnaSayfa";
import Profile from "./components/Profile";

const PrivateRoute = ({ children }) => {
    const userId = localStorage.getItem("userId");
    return userId ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <Routes>
            <Route path="/" element={<Navigate to="/login" />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            <Route 
                path="/anaSayfa" 
                element={
                    <PrivateRoute>
                        <AnaSayfa />
                    </PrivateRoute>
                } 
            />
            
            <Route 
                path="/profile" 
                element={
                    <PrivateRoute>
                        <Profile />
                    </PrivateRoute>
                } 
            />
        </Routes>
    );
}

export default App;