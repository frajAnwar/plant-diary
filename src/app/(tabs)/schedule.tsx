import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantsContext';
import {
  ONE_DAY_MS,
  Plant,
  formatFullDate,
  getDaysRemaining,
  needsWater,
} from '../../types/plant';
import { sendTestReminder } from '../../utils/notifications';

export default function ScheduleScreen() {
  const { plants, remindersEnabled, waterPlant, toggleReminders } = usePlants();
  const [notice, setNotice] = useState('');

  const dueNow = plants.filter((plant) => needsWater(plant));
  const upcoming = plants
    .filter((plant) => !needsWater(plant))
    .sort((a, b) => getDaysRemaining(a) - getDaysRemaining(b));

  async function handleToggleReminders() {
    const result = await toggleReminders();
    setNotice(result.message);
  }

  async function handleTestReminder() {
    const sent = await sendTestReminder(plants[0]?.name);
    setNotice(
      sent
        ? 'Test reminder scheduled — arriving in 3 seconds.'
        : 'Test reminders require Expo Go on a phone with notifications allowed.'
    );
  }

  function renderRow(plant: Plant, urgent: boolean) {
    const nextDate = formatFullDate(
      plant.lastWatered + plant.everyDays * ONE_DAY_MS
    );
    const daysLeft = getDaysRemaining(plant);

    return (
      <Pressable
        key={plant.id}
        style={styles.row}
        onPress={() =>
          router.push({ pathname: '/plant/[id]', params: { id: plant.id } })
        }
      >
        <View style={styles.rowMain}>
          <Text style={styles.rowTitle}>{plant.name}</Text>
          <Text style={styles.rowSub}>
            {plant.place} • Every {plant.everyDays}d
          </Text>
        </View>
        {urgent ? (
          <Pressable
            style={styles.waterBtn}
            onPress={(e) => {
              e.stopPropagation();
              waterPlant(plant.id);
            }}
          >
            <Text style={styles.waterBtnText}>Water</Text>
          </Pressable>
        ) : (
          <View style={styles.rowRight}>
            <Text style={styles.rightDate}>In {daysLeft}d</Text>
            <Text style={styles.rightSub}>{nextDate}</Text>
          </View>
        )}
      </Pressable>
    );
  }

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {dueNow.length > 0 && (
        <>
          <Text style={[styles.sectionHeader, { color: '#FF3B30' }]}>
            NEEDS WATER ({dueNow.length})
          </Text>
          <View style={styles.group}>
            {dueNow.map((p) => renderRow(p, true))}
          </View>
        </>
      )}

      <Text style={styles.sectionHeader}>UPCOMING WATERING</Text>
      <View style={styles.group}>
        {upcoming.length === 0 ? (
          <Text style={styles.emptyText}>
            Add a plant to see your watering schedule.
          </Text>
        ) : (
          upcoming.map((p) => renderRow(p, false))
        )}
      </View>

      <Text style={styles.sectionHeader}>REMINDERS</Text>
      <View style={styles.group}>
        <View style={styles.row}>
          <View style={styles.rowMain}>
            <Text style={styles.rowTitle}>Watering Reminders</Text>
            <Text style={styles.rowSub}>Notify when a plant is due</Text>
          </View>
          <Switch
            value={remindersEnabled}
            onValueChange={handleToggleReminders}
            trackColor={{ false: '#E5E5EA', true: '#248A3D' }}
          />
        </View>

        <Pressable style={styles.row} onPress={handleTestReminder}>
          <Text style={styles.testText}>Send Test Reminder (3s)</Text>
          <Ionicons name="chevron-forward" size={18} color="#8E8E93" />
        </Pressable>
      </View>

      {notice !== '' && <Text style={styles.notice}>{notice}</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F2F2F7' },
  container: { padding: 16, paddingBottom: 40 },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8E8E93',
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 12,
  },
  group: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E5EA',
  },
  rowMain: { flex: 1 },
  rowTitle: { fontSize: 16, fontWeight: '600', color: '#000000' },
  rowSub: { fontSize: 13, color: '#8E8E93', marginTop: 2 },
  rowRight: { alignItems: 'flex-end' },
  rightDate: { fontSize: 14, fontWeight: '600', color: '#000000' },
  rightSub: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  waterBtn: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  waterBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },
  testText: { fontSize: 16, color: '#007AFF', fontWeight: '500' },
  emptyText: { padding: 16, fontSize: 15, color: '#8E8E93' },
  notice: { marginTop: 12, fontSize: 14, color: '#007AFF', paddingHorizontal: 8 },
});
