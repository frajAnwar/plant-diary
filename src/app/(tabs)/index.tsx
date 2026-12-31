import React from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantsContext';
import { useTheme } from '../../context/ThemeContext';
import { needsWater } from '../../types/plant';
import { PlantCard } from '../../components/PlantCard';

export default function HomeScreen() {
  const { plants, isLoading } = usePlants();
  const { colors } = useTheme();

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

  // Sort a new copy so plants needing water appear first
  const sortedPlants = [...plants].sort((a, b) => {
    const aPriority = needsWater(a) ? 0 : 1;
    const bPriority = needsWater(b) ? 0 : 1;
    return aPriority - bPriority;
  });

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={styles.content}>
        {sortedPlants.length === 0 ? (
          <View style={styles.emptyWrapper}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              No Plants Yet
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              Add your first plant to track where it lives and when it needs
              water.
            </Text>
            <Pressable
              style={[styles.addButton, { backgroundColor: colors.green }]}
              onPress={() => router.push('/add')}
            >
              <Ionicons name="add" size={20} color={colors.white} />
              <Text style={[styles.addButtonText, { color: colors.white }]}>
                Add a Plant
              </Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={sortedPlants}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            renderItem={({ item }) => (
              <PlantCard
                plant={item}
                onPress={() =>
                  router.push({
                    pathname: '/plant/[id]',
                    params: { id: item.id },
                  })
                }
              />
            )}
          />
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
    maxWidth: 640,
    alignSelf: 'center',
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
  },
  listContent: {
    padding: 16,
  },
  emptyWrapper: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 999,
    gap: 6,
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
