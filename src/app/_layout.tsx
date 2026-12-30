import React from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PlantsProvider } from '../context/PlantsContext';

export default function RootLayout() {
  return (
    <PlantsProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#F2F2F7' },
          headerTintColor: '#007AFF',
          headerTitleStyle: { color: '#000000', fontWeight: '600' },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: '#F2F2F7' },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ title: 'My Plants', headerBackVisible: false }}
        />
        <Stack.Screen name="add" options={{ title: 'Add a Plant' }} />
        <Stack.Screen name="plant/[id]" options={{ title: 'Plant Details' }} />
      </Stack>
    </PlantsProvider>
  );
}
