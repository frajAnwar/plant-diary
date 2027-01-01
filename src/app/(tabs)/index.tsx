import React, { useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantsContext';
import { useTheme } from '../../context/ThemeContext';
import { Plant, needsWater } from '../../types/plant';
import { PlantCard } from '../../components/PlantCard';

export default function HomeScreen() {
  const { plants, isLoading, waterPlant } = usePlants();
  const { colors } = useTheme();
  const [selectedRoom, setSelectedRoom] = useState<string>('All');

  if (isLoading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.green} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Loading your plants...
        </Text>
      </View>
    );
  }

  // Unique room list built from the user's saved plants
  const rooms: string[] = [];
  for (const plant of plants) {
    if (!rooms.includes(plant.place)) {
      rooms.push(plant.place);
    }
  }

  const activeRoom =
    selectedRoom !== 'All' && !rooms.includes(selectedRoom)
      ? 'All'
      : selectedRoom;

  const filteredPlants =
    activeRoom === 'All'
      ? plants
      : plants.filter((plant) => plant.place === activeRoom);

  // Bonus: sort a new copy so plants needing water come first
  const sortedPlants = [...filteredPlants].sort((a, b) => {
    const aPriority = needsWater(a) ? 0 : 1;
    const bPriority = needsWater(b) ? 0 : 1;
    return aPriority - bPriority;
  });

  const thirstyPlants = plants.filter((plant) => needsWater(plant));

  function handleWaterAll() {
    for (const plant of thirstyPlants) {
      waterPlant(plant.id);
    }
  }

  // Pad with a null spacer when odd so the last tile keeps exact 2-column width
  const gridData: (Plant | null)[] =
    sortedPlants.length % 2 === 1 ? [...sortedPlants, null] : sortedPlants;

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {plants.length === 0 ? (
          <View style={styles.emptyWrapper}>
            <View
              style={[styles.emptyIcon, { backgroundColor: colors.greenTint }]}
            >
              <Ionicons name="leaf" size={34} color={colors.green} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No Plants Yet
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              Add a plant with its photo, room location, and watering schedule
              to start tracking.
            </Text>
            <Pressable
              style={({ pressed }) => [
                styles.emptyButton,
                { backgroundColor: colors.green },
                pressed && styles.pressed,
              ]}
              onPress={() => router.push('/add')}
            >
              <Ionicons name="add" size={20} color={colors.white} />
              <Text style={[styles.emptyButtonText, { color: colors.white }]}>
                Add a Plant
              </Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={gridData}
            numColumns={2}
            keyExtractor={(item, idx) => (item ? item.id : `spacer-${idx}`)}
            columnWrapperStyle={styles.gridRow}
            contentContainerStyle={styles.gridContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={
              <View style={styles.headerSection}>
                {/* Only show Needs Water bar when at least 1 plant is due */}
                {thirstyPlants.length > 0 && (
                  <View
                    style={[
                      styles.thirstyBanner,
                      { backgroundColor: colors.redTint },
                    ]}
                  >
                    <View style={styles.thirstyLeft}>
                      <Ionicons name="water" size={18} color={colors.red} />
                      <Text
                        style={[styles.thirstyText, { color: colors.red }]}
                      >
                        {thirstyPlants.length}{' '}
                        {thirstyPlants.length === 1
                          ? 'plant needs water'
                          : 'plants need water'}
                      </Text>
                    </View>

                    <Pressable
                      onPress={handleWaterAll}
                      style={({ pressed }) => [
                        styles.waterAllPill,
                        { backgroundColor: colors.red },
                        pressed && styles.pressed,
                      ]}
                    >
                      <Text
                        style={[styles.waterAllText, { color: colors.white }]}
                      >
                        Water All
                      </Text>
                    </Pressable>
                  </View>
                )}

                {/* Room filter pills */}
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.filterRow}
                >
                  <Pressable
                    onPress={() => setSelectedRoom('All')}
                    style={[
                      styles.pill,
                      {
                        backgroundColor:
                          activeRoom === 'All' ? colors.text : colors.fill,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.pillText,
                        {
                          color:
                            activeRoom === 'All'
                              ? colors.background
                              : colors.text,
                        },
                      ]}
                    >
                      All ({plants.length})
                    </Text>
                  </Pressable>

                  {rooms.map((room) => {
                    const active = activeRoom === room;
                    return (
                      <Pressable
                        key={room}
                        onPress={() => setSelectedRoom(room)}
                        style={[
                          styles.pill,
                          {
                            backgroundColor: active
                              ? colors.text
                              : colors.fill,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.pillText,
                            {
                              color: active ? colors.background : colors.text,
                            },
                          ]}
                        >
                          {room}
                        </Text>
                      </Pressable>
                    );
                  })}
                </ScrollView>
              </View>
            }
            renderItem={({ item }) =>
              item ? (
                <PlantCard
                  plant={item}
                  onPress={() =>
                    router.push({
                      pathname: '/plant/[id]',
                      params: { id: item.id },
                    })
                  }
                  onQuickWater={() => waterPlant(item.id)}
                />
              ) : (
                <View style={styles.spacer} />
              )
            }
          />
        )}

        {/* Floating Add button when list has items */}
        {plants.length > 0 && (
          <Pressable
            onPress={() => router.push('/add')}
            accessibilityLabel="Add a plant"
            style={({ pressed }) => [
              styles.fab,
              { backgroundColor: colors.green },
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="add" size={26} color={colors.white} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: 680,
    alignSelf: 'center',
    position: 'relative',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    fontWeight: '500',
  },
  headerSection: {
    marginBottom: 14,
  },
  thirstyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    marginBottom: 12,
    gap: 10,
  },
  thirstyLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  thirstyText: {
    fontSize: 14,
    fontWeight: '600',
  },
  waterAllPill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  waterAllText: {
    fontSize: 12,
    fontWeight: '700',
  },
  filterRow: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 2,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  gridContent: {
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 96,
  },
  gridRow: {
    gap: 12,
    marginBottom: 12,
  },
  spacer: {
    flex: 1,
  },
  emptyWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 36,
  },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 18,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 26,
  },
  emptyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 999,
    gap: 6,
  },
  emptyButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 54,
    height: 54,
    borderRadius: 27,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  pressed: {
    opacity: 0.78,
  },
});
