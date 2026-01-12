import React, { useEffect, useState } from 'react';
import { View, Text, Image } from 'react-native';
// In a real app, this would be an image asset.
// For now, we use a large Emoji or a placeholder View.

export default function CharacterBackground() {
    // Logic to switch character state based on exp could go here
    const [mood, setMood] = useState('normal');

    return (
        <View className="absolute bottom-0 right-0 left-0 items-center justify-end -z-10 opacity-50 pointer-events-none">
            {/* 
                Placeholder Character 
                Using text for now, but imagine a soft illustration 
            */}
            <View className="items-center opacity-80 mb-20">
                <Text className="text-[120px]">🐻</Text>
                {/* Shadow */}
                <View className="w-32 h-4 bg-black/10 rounded-full scale-x-150" />
            </View>
        </View>
    );
}
