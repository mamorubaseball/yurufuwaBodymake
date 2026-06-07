import "../global.css";
import { Stack } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { initDB } from '../services/db';

export default function Layout() {
    const [dbInitialized, setDbInitialized] = useState(false);

    useEffect(() => {
        initDB()
            .then(() => setDbInitialized(true))
            .catch(err => {
                console.error("Database initialization failed", err);
                setDbInitialized(true); // Proceed anyway to avoid permanent white screen
            });
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: '#FDFBF7' }}>
            <StatusBar style="dark" />
            <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>

            {!dbInitialized && (
                <View style={{ 
                    position: 'absolute', 
                    top: 0, 
                    left: 0, 
                    right: 0, 
                    bottom: 0, 
                    backgroundColor: '#FDFBF7', 
                    justifyContent: 'center', 
                    alignItems: 'center',
                    zIndex: 999
                }}>
                    <ActivityIndicator size="large" color="#B4D6C4" />
                </View>
            )}
        </View>
    );
}
