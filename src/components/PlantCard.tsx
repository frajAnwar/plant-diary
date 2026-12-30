import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Plant, needsWater } from '../types/plant';

interface PlantCardProps {
  plant: Plant;
  onPress: () => void;
}

export function PlantCard({ plant, onPress }: PlantCardProps) {
  const thirsty = needsWater(plant);

  return (
    <Pressable onPress={onPress} style={styles.row}>
      {plant.photoUri ? (
        <Image source={{ uri: plant.photoUri }} style={styles.thumb} />
      ) : (
        <View style={styles.thumbPlaceholder}>
          <Ionicons name="leaf-outline" size={26} color="#248A3D" />
        </View>
      )}

      <View style={styles.info}>
        <Text style={styles.name} numberOfLines={1}>
          {plant.name}
        </Text>
        <Text style={styles.place} numberOfLines={1}>
          {plant.place}
        </Text>
        {thirsty && <Text style={styles.needsWater}>Needs water</Text>}
      </View>

      <Ionicons name="chevron-forward" size={18} color="#8E8E93" />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    gap: 12,
  },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  thumbPlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 10,
    backgroundColor: '#E8F7EC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
  },
  place: {
    fontSize: 14,
    color: '#666666',
    marginTop: 2,
  },
  needsWater: {
    fontSize: 12,
    fontWeight: '600',
    color: '#FF3B30',
    marginTop: 4,
  },
});
