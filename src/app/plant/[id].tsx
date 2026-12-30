import React, { useState } from 'react';
import {
  Alert,
  Image,
  Platform,
  Pressable,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantsContext';
import { ONE_DAY_MS, formatFullDate, needsWater } from '../../types/plant';

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plants, waterPlant, removePlant } = usePlants();
  const [statusMessage, setStatusMessage] = useState('');

  const plant = plants.find((item) => item.id === id);

  if (!plant) {
    return (
      <View style={styles.centered}>
        <Text style={styles.notFoundTitle}>Plant not found</Text>
        <Pressable style={styles.backBtn} onPress={() => router.replace('/')}>
          <Text style={styles.backBtnText}>Back to My Plants</Text>
        </Pressable>
      </View>
    );
  }

  const thirsty = needsWater(plant);
  const nextTime = plant.lastWatered + plant.everyDays * ONE_DAY_MS;
  const frequency =
    plant.everyDays === 1 ? 'Every day' : `Every ${plant.everyDays} days`;

  function handleWateredToday() {
    if (!plant) return;
    waterPlant(plant.id);
    setStatusMessage('Marked as watered today.');
  }

  async function handleShare() {
    if (!plant) return;
    const message =
      `Plant: ${plant.name}\n` +
      `Place: ${plant.place}\n` +
      `Watering: ${frequency}\n` +
      `Last watered: ${formatFullDate(plant.lastWatered)}\n` +
      `Status: ${thirsty ? 'Needs water' : 'Watered'}`;
    try {
      await Share.share({ message });
    } catch (error) {
      setStatusMessage('Sharing is not available on this device.');
    }
  }

  function handleRemove() {
    if (!plant) return;
    const plantId = plant.id;
    const plantName = plant.name;

    if (Platform.OS === 'web') {
      if (window.confirm(`Are you sure you want to remove "${plantName}"?`)) {
        removePlant(plantId);
        if (router.canGoBack()) router.back();
        else router.replace('/');
      }
      return;
    }

    Alert.alert('Remove plant', `Remove "${plantName}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          removePlant(plantId);
          router.back();
        },
      },
    ]);
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {plant.photoUri ? (
        <Image source={{ uri: plant.photoUri }} style={styles.photo} />
      ) : (
        <View style={styles.photoPlaceholder}>
          <Ionicons name="leaf-outline" size={44} color="#248A3D" />
        </View>
      )}

      <Text style={styles.name}>{plant.name}</Text>
      <Text style={styles.place}>{plant.place}</Text>

      <View style={styles.card}>
        <Text style={styles.detail}>Watering: {frequency}</Text>
        <Text style={styles.detail}>
          Last watered: {formatFullDate(plant.lastWatered)}
        </Text>
        <Text style={styles.detail}>
          Next watering: {thirsty ? 'Today' : formatFullDate(nextTime)}
        </Text>
        <Text style={[styles.detail, thirsty && styles.thirstyText]}>
          Status: {thirsty ? 'Needs water' : 'Watered'}
        </Text>
      </View>

      {statusMessage !== '' && (
        <Text style={styles.feedback}>{statusMessage}</Text>
      )}

      <Pressable style={styles.waterBtn} onPress={handleWateredToday}>
        <Text style={styles.waterBtnText}>Watered today</Text>
      </Pressable>

      <View style={styles.actionsRow}>
        <Pressable style={styles.shareBtn} onPress={handleShare}>
          <Text style={styles.shareText}>Share</Text>
        </Pressable>
        <Pressable style={styles.removeBtn} onPress={handleRemove}>
          <Text style={styles.removeText}>Remove</Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F2F2F7' },
  container: { padding: 16, paddingBottom: 40 },
  photo: { width: '100%', height: 220, borderRadius: 14 },
  photoPlaceholder: {
    width: '100%',
    height: 180,
    borderRadius: 14,
    backgroundColor: '#E8F7EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 26, fontWeight: '700', marginTop: 14 },
  place: { fontSize: 16, color: '#666666', marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginTop: 14,
    gap: 6,
  },
  detail: { fontSize: 15 },
  thirstyText: { color: '#FF3B30', fontWeight: '600' },
  feedback: { color: '#248A3D', fontWeight: '600', marginTop: 12 },
  waterBtn: {
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  waterBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 12 },
  shareBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  shareText: { color: '#007AFF', fontSize: 15, fontWeight: '600' },
  removeBtn: {
    flex: 1,
    backgroundColor: '#FFE9E8',
    borderRadius: 12,
    paddingVertical: 13,
    alignItems: 'center',
  },
  removeText: { color: '#FF3B30', fontSize: 15, fontWeight: '600' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundTitle: { fontSize: 18, fontWeight: '700' },
  backBtn: {
    backgroundColor: '#248A3D',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  backBtnText: { color: '#FFFFFF', fontWeight: '600' },
});
