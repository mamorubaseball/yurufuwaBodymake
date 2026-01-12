import React, { useEffect, useRef } from 'react';
import { View, Text, Modal, Image, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { Milestone } from '../services/milestones';

const { width } = Dimensions.get('window');

interface LevelUpModalProps {
    visible: boolean;
    milestone: Milestone | null;
    onClose: () => void;
}

export default function LevelUpModal({ visible, milestone, onClose }: LevelUpModalProps) {
    const scaleAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.spring(scaleAnim, {
                toValue: 1,
                friction: 5,
                useNativeDriver: true,
            }).start();
        } else {
            scaleAnim.setValue(0);
        }
    }, [visible]);

    if (!milestone) return null;

    return (
        <Modal
            transparent={true}
            visible={visible}
            animationType="fade"
            onRequestClose={onClose}
        >
            <View className="flex-1 justify-center items-center bg-black/60 p-4">
                <Animated.View
                    style={{ transform: [{ scale: scaleAnim }] }}
                    className="w-full bg-white rounded-3xl p-6 items-center shadow-2xl border border-white/40"
                >
                    {/* Header: Congratulations */}
                    <Text className="text-3xl font-bold text-primary mb-2 text-center">
                        祝！レベルアップ！
                    </Text>
                    <Text className="text-sm text-text-light mb-6 text-center">
                        素晴らしい成果です！
                    </Text>

                    {/* Milestone Badge / Info */}
                    <View className="bg-primary/10 w-full p-6 rounded-2xl items-center mb-6 border border-primary/20">
                        <Text className="text-lg font-bold text-primary mb-1">
                            {milestone.title}
                        </Text>
                        <Text className="text-base text-text font-medium mb-4 text-center">
                            {milestone.description}
                        </Text>

                        {milestone.percentileText ? (
                            <View className="bg-white px-4 py-2 rounded-full shadow-sm border border-primary/30">
                                <Text className="text-primary font-bold">
                                    あなたは{milestone.percentileText}！
                                </Text>
                            </View>
                        ) : null}
                    </View>

                    {/* Character Evolution Tease? */}
                    <Text className="text-xs text-text-light mb-6 text-center">
                        キャラクターが進化しました！{'\n'}ホーム画面で確認してみよう🌱
                    </Text>

                    {/* Close Button */}
                    <TouchableOpacity
                        onPress={onClose}
                        className="bg-primary w-full py-4 rounded-xl shadow-lg shadow-primary/30"
                    >
                        <Text className="text-white text-center font-bold text-lg">
                            やったー！🎉
                        </Text>
                    </TouchableOpacity>
                </Animated.View>
            </View>
        </Modal>
    );
}
