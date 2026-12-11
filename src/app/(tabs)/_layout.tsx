import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';
import { Tabs } from 'expo-router';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { RestTimerBar } from '@/components/workout/RestTimerBar';
import { COLORS, RADIUS } from '@/theme/tokens';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const tabBarBottom = Math.max(insets.bottom, 12) + 8;

  return (
    <View style={{ flex: 1 }}>
      <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.emerald,
        tabBarInactiveTintColor: COLORS.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          marginBottom: Platform.OS === 'ios' ? 0 : 4,
        },
        tabBarStyle: {
          position: 'absolute',
          left: 16,
          right: 16,
          bottom: tabBarBottom,
          height: 68,
          borderRadius: RADIUS.pill,
          borderTopWidth: 0,
          borderWidth: 1,
          borderColor: COLORS.glassBorderStrong,
          backgroundColor: 'rgba(12, 18, 30, 0.72)',
          overflow: 'hidden',
          elevation: 0,
          paddingTop: 6,
          paddingBottom: Platform.OS === 'ios' ? 12 : 6,
        },
        tabBarBackground: () => (
          <View style={StyleSheet.absoluteFill}>
            <BlurView
              intensity={Platform.OS === 'android' ? 20 : 38}
              tint="dark"
              experimentalBlurMethod={
                Platform.OS === 'android' ? 'dimezisBlurView' : undefined
              }
              style={StyleSheet.absoluteFill}
            />
          </View>
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Início',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'home' : 'home-outline'}
              size={22}
              color={focused ? COLORS.emerald : COLORS.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="workouts"
        options={{
          title: 'Treinos',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'barbell' : 'barbell-outline'}
              size={22}
              color={focused ? COLORS.emerald : COLORS.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="exercises"
        options={{
          title: 'Exercícios',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'fitness' : 'fitness-outline'}
              size={22}
              color={focused ? COLORS.emerald : COLORS.textMuted}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: 'Histórico',
          tabBarIcon: ({ focused }) => (
            <Ionicons
              name={focused ? 'time' : 'time-outline'}
              size={22}
              color={focused ? COLORS.emerald : COLORS.textMuted}
            />
          ),
        }}
      />
    </Tabs>
      <View
        pointerEvents="box-none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: tabBarBottom + 76,
        }}
      >
        <RestTimerBar />
      </View>
    </View>
  );
}
