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
import {
  ONE_DAY_MS,
  formatFullDate,
  getHydrationPercent,
  needsWater,
} from '../../types/plant';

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
  const hydration = getHydrationPercent(plant);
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

    Alert.alert('Remove Plant', `Remove "${plantName}"?`, [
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
          <Ionicons name="leaf" size={44} color="#248A3D" />
        </View>
      )}

      <Text style={styles.name}>{plant.name}</Text>
      <Text style={styles.place}>{plant.place}</Text>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            {
              width: `${thirsty ? 100 : Math.max(8, hydration)}%`,
              backgroundColor: thirsty ? '#FF3B30' : '#248A3D',
            },
          ]}
        />
      </View>

      {statusMessage !== '' && (
        <Text style={styles.feedback}>{statusMessage}</Text>
      )}

      <Pressable style={styles.waterBtn} onPress={handleWateredToday}>
        <Ionicons name="water" size={18} color="#FFFFFF" />
        <Text style={styles.waterBtnText}>Watered Today</Text>
      </Pressable>

      <View style={styles.card}>
        <Text style={styles.detail}>Watering: {frequency}</Text>
        <Text style={styles.detail}>
          Last watered: {formatFullDate(plant.lastWatered)}
        </Text>
        <Text style={styles.detail}>
          Next watering: {thirsty ? 'Today' : formatFullDate(nextTime)}
        </Text>
        {plant.notes !== '' && (
          <Text style={styles.detail}>Care note: {plant.notes}</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.historyHeader}>
          Watering History ({plant.wateringHistory.length})
        </Text>
        {plant.wateringHistory.map((ts, idx) => (
          <Text key={`${ts}-${idx}`} style={styles.historyItem}>
            • {formatFullDate(ts)}
          </Text>
        ))}
      </View>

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
  photo: { width: '100%', height: 240, borderRadius: 18 },
  photoPlaceholder: {
    width: '100%',
    height: 200,
    borderRadius: 18,
    backgroundColor: '#E8F7EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  name: { fontSize: 28, fontWeight: '700', color: '#000000', marginTop: 16 },
  place: { fontSize: 16, color: '#8E8E93', marginTop: 2 },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: '#E5E5EA',
    overflow: 'hidden',
    marginTop: 12,
  },
  progressFill: { height: '100%', borderRadius: 3 },
  feedback: { color: '#248A3D', fontWeight: '600', marginTop: 12 },
  waterBtn: {
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 8,
  },
  waterBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 14,
    marginTop: 14,
    gap: 6,
  },
  detail: { fontSize: 15, color: '#000000' },
  historyHeader: { fontSize: 15, fontWeight: '700', color: '#000000' },
  historyItem: { fontSize: 14, color: '#555555' },
  actionsRow: { flexDirection: 'row', gap: 12, marginTop: 16 },
  shareBtn: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  shareText: { color: '#007AFF', fontSize: 16, fontWeight: '600' },
  removeBtn: {
    flex: 1,
    backgroundColor: '#FFE9E8',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  removeText: { color: '#FF3B30', fontSize: 16, fontWeight: '600' },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundTitle: { fontSize: 18, fontWeight: '700' },
  backBtn: {
    backgroundColor: '#248A3D',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 999,
  },
  backBtnText: { color: '#FFFFFF', fontWeight: '600' },
});
