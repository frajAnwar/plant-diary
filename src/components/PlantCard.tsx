import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Plant, getDaysRemaining, needsWater } from '../types/plant';
import { useTheme } from '../context/ThemeContext';

interface PlantCardProps {
  plant: Plant;
  onPress: () => void;
}

export function PlantCard({ plant, onPress }: PlantCardProps) {
  const { colors } = useTheme();
  const thirsty = needsWater(plant);
  const daysLeft = getDaysRemaining(plant);
  const frequency =
    plant.everyDays === 1 ? 'Every day' : `Every ${plant.everyDays} days`;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        { backgroundColor: colors.card },
        pressed && styles.pressed,
      ]}
    >
      {plant.photoUri ? (
        <Image source={{ uri: plant.photoUri }} style={styles.thumb} />
      ) : (
        <View
          style={[
            styles.thumbPlaceholder,
            { backgroundColor: colors.greenTint },
          ]}
        >
          <Ionicons name="leaf" size={26} color={colors.green} />
        </View>
      )}

      <View style={styles.info}>
        <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
          {plant.name}
        </Text>
        <Text
          style={[styles.place, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {plant.place} • {frequency}
        </Text>
        <View
          style={[
            styles.badge,
            {
              backgroundColor: thirsty ? colors.redTint : colors.greenTint,
            },
          ]}
        >
          <Text
            style={[
              styles.badgeText,
              { color: thirsty ? colors.red : colors.green },
            ]}
          >
            {thirsty ? 'Needs water' : `In ${daysLeft}d`}
          </Text>
        </View>
      </View>

      <Ionicons
        name="chevron-forward"
        size={18}
        color={colors.textSecondary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  pressed: {
    opacity: 0.82,
  },
  thumb: {
    width: 68,
    height: 68,
    borderRadius: 12,
  },
  thumbPlaceholder: {
    width: 68,
    height: 68,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  info: {
    flex: 1,
  },
  name: {
    fontSize: 17,
    fontWeight: '600',
  },
  place: {
    fontSize: 13,
    marginTop: 3,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: 6,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
