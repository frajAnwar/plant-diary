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
import { useTheme } from '../../context/ThemeContext';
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
  const { isDark, colors, toggleTheme } = useTheme();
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
    if (sent) {
      setNotice('Test reminder scheduled — arriving in 3 seconds.');
    } else {
      setNotice(
        'Test reminders require Expo Go on a phone with notifications allowed.'
      );
    }
  }

  function renderPlantRow(plant: Plant, index: number, total: number, urgent: boolean) {
    const nextDate = formatFullDate(
      plant.lastWatered + plant.everyDays * ONE_DAY_MS
    );
    const daysLeft = getDaysRemaining(plant);

    return (
      <View key={plant.id}>
        <Pressable
          onPress={() =>
            router.push({ pathname: '/plant/[id]', params: { id: plant.id } })
          }
          style={({ pressed }) => [styles.row, pressed && styles.pressed]}
        >
          <View style={styles.rowMain}>
            <Text style={[styles.rowTitle, { color: colors.text }]}>
              {plant.name}
            </Text>
            <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
              {plant.place} • Every {plant.everyDays}d
            </Text>
          </View>

          {urgent ? (
            <Pressable
              onPress={(event) => {
                event.stopPropagation();
                waterPlant(plant.id);
              }}
              style={[styles.waterBtn, { backgroundColor: colors.blue }]}
            >
              <Ionicons name="water" size={14} color={colors.white} />
              <Text style={[styles.waterBtnText, { color: colors.white }]}>
                Water
              </Text>
            </Pressable>
          ) : (
            <View style={styles.rowRight}>
              <Text style={[styles.rightDate, { color: colors.text }]}>
                {daysLeft === 1 ? 'Tomorrow' : `In ${daysLeft}d`}
              </Text>
              <Text style={[styles.rightSub, { color: colors.textSecondary }]}>
                {nextDate}
              </Text>
            </View>
          )}
        </Pressable>

        {index < total - 1 && (
          <View
            style={[styles.separator, { backgroundColor: colors.separator }]}
          />
        )}
      </View>
    );
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.content}>
        {dueNow.length > 0 && (
          <>
            <Text style={[styles.sectionHeader, { color: colors.red }]}>
              NEEDS WATER ({dueNow.length})
            </Text>
            <View style={[styles.group, { backgroundColor: colors.card }]}>
              {dueNow.map((plant, idx) =>
                renderPlantRow(plant, idx, dueNow.length, true)
              )}
            </View>
          </>
        )}

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
          UPCOMING WATERING
        </Text>
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          {upcoming.length === 0 ? (
            <View style={styles.emptyRow}>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                {plants.length === 0
                  ? 'Add a plant to see your watering schedule.'
                  : 'All plants currently need water above.'}
              </Text>
            </View>
          ) : (
            upcoming.map((plant, idx) =>
              renderPlantRow(plant, idx, upcoming.length, false)
            )
          )}
        </View>

        <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
          REMINDERS & APPEARANCE
        </Text>
        <View style={[styles.group, { backgroundColor: colors.card }]}>
          <View style={styles.row}>
            <View style={styles.rowMain}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                Watering Reminders
              </Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                Notify when a plant is due
              </Text>
            </View>
            <Switch
              value={remindersEnabled}
              onValueChange={handleToggleReminders}
              trackColor={{ false: colors.fill, true: colors.green }}
              thumbColor={colors.white}
            />
          </View>

          <View
            style={[styles.separator, { backgroundColor: colors.separator }]}
          />

          <Pressable
            onPress={handleTestReminder}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Text style={[styles.actionRowText, { color: colors.blue }]}>
              Send Test Reminder (3s)
            </Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </Pressable>

          <View
            style={[styles.separator, { backgroundColor: colors.separator }]}
          />

          <View style={styles.row}>
            <View style={styles.rowMain}>
              <Text style={[styles.rowTitle, { color: colors.text }]}>
                Dark Mode
              </Text>
              <Text style={[styles.rowSub, { color: colors.textSecondary }]}>
                {isDark ? 'OLED Black' : 'Light'}
              </Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: colors.fill, true: colors.green }}
              thumbColor={colors.white}
            />
          </View>
        </View>

        {notice !== '' && (
          <View
            style={[styles.noticeCard, { backgroundColor: colors.blueTint }]}
          >
            <Ionicons
              name="information-circle"
              size={18}
              color={colors.blue}
            />
            <Text style={[styles.noticeText, { color: colors.blue }]}>
              {notice}
            </Text>
          </View>
        )}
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
    paddingBottom: 40,
  },
  content: {
    width: '100%',
    maxWidth: 640,
    alignSelf: 'center',
  },
  sectionHeader: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.5,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 14,
  },
  group: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
  },
  rowMain: {
    flex: 1,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
  },
  rowSub: {
    fontSize: 13,
    marginTop: 2,
  },
  rowRight: {
    alignItems: 'flex-end',
  },
  rightDate: {
    fontSize: 14,
    fontWeight: '600',
  },
  rightSub: {
    fontSize: 12,
    marginTop: 2,
  },
  waterBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    gap: 5,
  },
  waterBtnText: {
    fontSize: 13,
    fontWeight: '600',
  },
  actionRowText: {
    fontSize: 16,
    fontWeight: '500',
  },
  emptyRow: {
    padding: 18,
  },
  emptyText: {
    fontSize: 15,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
  noticeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 13,
    marginTop: 14,
    gap: 8,
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 19,
  },
  pressed: {
    opacity: 0.72,
  },
});
