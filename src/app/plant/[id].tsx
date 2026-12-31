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
import { useTheme } from '../../context/ThemeContext';
import {
  ONE_DAY_MS,
  formatFullDate,
  getDaysRemaining,
  getHydrationPercent,
  needsWater,
} from '../../types/plant';

export default function PlantDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { plants, waterPlant, removePlant } = usePlants();
  const { colors } = useTheme();
  const [statusMessage, setStatusMessage] = useState('');

  const plant = plants.find((item) => item.id === id);

  if (!plant) {
    return (
      <View
        style={[
          styles.notFoundContainer,
          { backgroundColor: colors.background },
        ]}
      >
        <Text style={[styles.notFoundTitle, { color: colors.text }]}>
          Plant not found
        </Text>
        <Pressable
          style={[styles.backButton, { backgroundColor: colors.green }]}
          onPress={() => router.replace('/')}
        >
          <Text style={[styles.backButtonText, { color: colors.white }]}>
            Back to My Plants
          </Text>
        </Pressable>
      </View>
    );
  }

  const thirsty = needsWater(plant);
  const hydration = getHydrationPercent(plant);
  const daysLeft = getDaysRemaining(plant);
  const nextWateringTime = plant.lastWatered + plant.everyDays * ONE_DAY_MS;
  const frequencyLabel =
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
      `Watering: ${frequencyLabel}\n` +
      `Last watered: ${formatFullDate(plant.lastWatered)}\n` +
      `Status: ${thirsty ? 'Needs water' : 'Watered'}` +
      (plant.notes ? `\nNote: ${plant.notes}` : '');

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
      const confirmed = window.confirm(
        `Are you sure you want to remove "${plantName}"?`
      );
      if (confirmed) {
        removePlant(plantId);
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/');
        }
      }
      return;
    }

    Alert.alert(
      'Remove Plant',
      `Are you sure you want to remove "${plantName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            removePlant(plantId);
            router.back();
          },
        },
      ]
    );
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        {/* Hero photo */}
        <View style={[styles.heroCard, { backgroundColor: colors.card }]}>
          {plant.photoUri ? (
            <Image source={{ uri: plant.photoUri }} style={styles.heroPhoto} />
          ) : (
            <View style={styles.heroPlaceholder}>
              <View
                style={[
                  styles.heroLeafCircle,
                  { backgroundColor: colors.greenTint },
                ]}
              >
                <Ionicons name="leaf" size={40} color={colors.green} />
              </View>
            </View>
          )}

          <View
            style={[
              styles.heroPill,
              thirsty
                ? { backgroundColor: colors.red }
                : plant.photoUri
                ? styles.frostedPillDark
                : { backgroundColor: colors.fill },
            ]}
          >
            <Ionicons
              name={thirsty ? 'water' : 'checkmark-circle'}
              size={14}
              color={thirsty || plant.photoUri ? colors.white : colors.green}
            />
            <Text
              style={[
                styles.heroPillText,
                {
                  color:
                    thirsty || plant.photoUri ? colors.white : colors.text,
                },
              ]}
            >
              {thirsty
                ? 'Needs water'
                : daysLeft === 1
                ? 'Water tomorrow'
                : `${daysLeft} days left`}
            </Text>
          </View>
        </View>

        {/* Title & clean hydration bar */}
        <Text style={[styles.name, { color: colors.text }]}>{plant.name}</Text>
        <Text style={[styles.place, { color: colors.textSecondary }]}>
          {plant.place}
        </Text>

        <View style={[styles.progressTrack, { backgroundColor: colors.fill }]}>
          <View
            style={[
              styles.progressFill,
              {
                width: `${thirsty ? 100 : Math.max(8, hydration)}%`,
                backgroundColor: thirsty ? colors.red : colors.green,
              },
            ]}
          />
        </View>

        {statusMessage !== '' && (
          <View
            style={[styles.feedbackPill, { backgroundColor: colors.greenTint }]}
          >
            <Ionicons name="checkmark-circle" size={18} color={colors.green} />
            <Text style={[styles.feedbackText, { color: colors.green }]}>
              {statusMessage}
            </Text>
          </View>
        )}

        {/* Primary Watered Today CTA */}
        <Pressable
          onPress={handleWateredToday}
          style={({ pressed }) => [
            styles.primaryButton,
            { backgroundColor: colors.blue },
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="water" size={19} color={colors.white} />
          <Text style={[styles.primaryButtonText, { color: colors.white }]}>
            Watered Today
          </Text>
        </Pressable>

        {/* Grouped Details */}
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
          DETAILS
        </Text>
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Watering
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {frequencyLabel}
            </Text>
          </View>

          <View
            style={[styles.separator, { backgroundColor: colors.separator }]}
          />

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Last Watered
            </Text>
            <Text style={[styles.detailValue, { color: colors.text }]}>
              {formatFullDate(plant.lastWatered)}
            </Text>
          </View>

          <View
            style={[styles.separator, { backgroundColor: colors.separator }]}
          />

          <View style={styles.detailRow}>
            <Text style={[styles.detailLabel, { color: colors.textSecondary }]}>
              Next Watering
            </Text>
            <Text
              style={[
                styles.detailValue,
                { color: thirsty ? colors.red : colors.text },
              ]}
            >
              {thirsty ? 'Today' : formatFullDate(nextWateringTime)}
            </Text>
          </View>

          {plant.notes.trim() !== '' && (
            <>
              <View
                style={[styles.separator, { backgroundColor: colors.separator }]}
              />
              <View style={styles.detailRow}>
                <Text
                  style={[styles.detailLabel, { color: colors.textSecondary }]}
                >
                  Care Note
                </Text>
                <Text style={[styles.detailValue, { color: colors.text }]}>
                  {plant.notes.trim()}
                </Text>
              </View>
            </>
          )}
        </View>

        {/* Watering History */}
        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
          WATERING HISTORY ({plant.wateringHistory.length})
        </Text>
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          {plant.wateringHistory.map((timestamp, index) => (
            <View key={`${timestamp}-${index}`}>
              <View style={styles.historyRow}>
                <Ionicons
                  name="checkmark-circle"
                  size={18}
                  color={colors.green}
                />
                <Text style={[styles.historyDate, { color: colors.text }]}>
                  {formatFullDate(timestamp)}
                </Text>
                <Text
                  style={[styles.historyLabel, { color: colors.textSecondary }]}
                >
                  Watered
                </Text>
              </View>
              {index < plant.wateringHistory.length - 1 && (
                <View
                  style={[
                    styles.separator,
                    { backgroundColor: colors.separator },
                  ]}
                />
              )}
            </View>
          ))}
        </View>

        {/* Share & Remove */}
        <View style={styles.secondaryRow}>
          <Pressable
            onPress={handleShare}
            style={({ pressed }) => [
              styles.secondaryButton,
              { backgroundColor: colors.card },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="share-outline" size={18} color={colors.blue} />
            <Text style={[styles.secondaryText, { color: colors.blue }]}>
              Share
            </Text>
          </Pressable>

          <Pressable
            onPress={handleRemove}
            style={({ pressed }) => [
              styles.secondaryButton,
              { backgroundColor: colors.redTint },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="trash-outline" size={18} color={colors.red} />
            <Text style={[styles.secondaryText, { color: colors.red }]}>
              Remove
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 42,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  heroCard: {
    height: 290,
    borderRadius: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  heroPhoto: {
    width: '100%',
    height: '100%',
  },
  heroPlaceholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroLeafCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroPill: {
    position: 'absolute',
    top: 14,
    right: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    gap: 5,
  },
  frostedPillDark: {
    backgroundColor: 'rgba(0,0,0,0.55)',
  },
  heroPillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  name: {
    fontSize: 30,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginTop: 18,
  },
  place: {
    fontSize: 16,
    fontWeight: '500',
    marginTop: 3,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginTop: 14,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  feedbackPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 11,
    marginTop: 14,
    gap: 8,
  },
  feedbackText: {
    fontSize: 14,
    fontWeight: '600',
  },
  primaryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 15,
    marginTop: 16,
    gap: 8,
  },
  primaryButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 22,
    marginBottom: 8,
    marginLeft: 14,
  },
  group: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 16,
  },
  detailLabel: {
    fontSize: 15,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'right',
    flexShrink: 1,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
  historyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  historyDate: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
  },
  historyLabel: {
    fontSize: 13,
  },
  secondaryRow: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
  },
  secondaryButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    paddingVertical: 14,
    gap: 7,
  },
  secondaryText: {
    fontSize: 16,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
  notFoundContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 14,
  },
  notFoundTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  backButton: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 999,
  },
  backButtonText: {
    fontSize: 15,
    fontWeight: '600',
  },
});
