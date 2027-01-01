import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Plant, getDaysRemaining, needsWater } from '../types/plant';
import { useTheme } from '../context/ThemeContext';

interface PlantCardProps {
  plant: Plant;
  onPress: () => void;
  onQuickWater: () => void;
}

export function PlantCard({ plant, onPress, onQuickWater }: PlantCardProps) {
  const { isDark, colors } = useTheme();
  const thirsty = needsWater(plant);
  const daysLeft = getDaysRemaining(plant);
  const hasPhoto = Boolean(plant.photoUri);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.tile,
        {
          backgroundColor: colors.card,
        },
        pressed && styles.tilePressed,
      ]}
    >
      {hasPhoto ? (
        <Image source={{ uri: plant.photoUri! }} style={styles.fullPhoto} />
      ) : (
        <View
          style={[
            styles.emptyPhotoCanvas,
            { backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF' },
          ]}
        >
          <View
            style={[
              styles.leafBadge,
              { backgroundColor: colors.greenTint },
            ]}
          >
            <Ionicons name="leaf" size={30} color={colors.green} />
          </View>
        </View>
      )}

      {/* Subtle dark overlay at bottom when displaying a real photo */}
      {hasPhoto && <View style={styles.photoScrim} />}

      {/* Top row: floating status pill + quick-water droplet when thirsty */}
      <View style={styles.topOverlay}>
        <View
          style={[
            styles.statusPill,
            thirsty
              ? { backgroundColor: colors.red }
              : hasPhoto
              ? styles.frostedPillDark
              : { backgroundColor: colors.fill },
          ]}
        >
          <Ionicons
            name={thirsty ? 'water' : 'time-outline'}
            size={12}
            color={
              thirsty || hasPhoto ? colors.white : colors.textSecondary
            }
          />
          <Text
            style={[
              styles.statusText,
              {
                color:
                  thirsty || hasPhoto ? colors.white : colors.text,
              },
            ]}
          >
            {thirsty ? 'Needs water' : `${daysLeft}d`}
          </Text>
        </View>

        {thirsty && (
          <Pressable
            onPress={(event) => {
              event.stopPropagation();
              onQuickWater();
            }}
            accessibilityLabel={`Mark ${plant.name} as watered`}
            style={({ pressed }) => [
              styles.waterBubble,
              { backgroundColor: colors.blue },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="water" size={14} color={colors.white} />
          </Pressable>
        )}
      </View>

      {/* Bottom info overlay */}
      <View style={styles.bottomOverlay}>
        <Text
          style={[
            styles.name,
            { color: hasPhoto ? colors.white : colors.text },
          ]}
          numberOfLines={1}
        >
          {plant.name}
        </Text>
        <Text
          style={[
            styles.place,
            {
              color: hasPhoto
                ? 'rgba(255,255,255,0.82)'
                : colors.textSecondary,
            },
          ]}
          numberOfLines={1}
        >
          {plant.place}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    aspectRatio: 0.82,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  tilePressed: {
    opacity: 0.88,
    transform: [{ scale: 0.98 }],
  },
  fullPhoto: {
    width: '100%',
    height: '100%',
  },
  emptyPhotoCanvas: {
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 34,
  },
  leafBadge: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoScrim: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: 92,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  topOverlay: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 6,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
    gap: 4,
  },
  frostedPillDark: {
    backgroundColor: 'rgba(0, 0, 0, 0.52)',
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  waterBubble: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottomOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.2,
  },
  place: {
    fontSize: 13,
    fontWeight: '500',
    marginTop: 2,
  },
  pressed: {
    opacity: 0.78,
  },
});
