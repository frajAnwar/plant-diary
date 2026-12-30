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
import { needsWater } from '../../types/plant';
import { PlantCard } from '../../components/PlantCard';

export default function HomeScreen() {
  const { plants, isLoading } = usePlants();

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#248A3D" />
        <Text style={styles.loadingText}>Loading your plants...</Text>
      </View>
    );
  }

  // Sort a new copy so plants needing water come first
  const sortedPlants = [...plants].sort((a, b) => {
    const aPriority = needsWater(a) ? 0 : 1;
    const bPriority = needsWater(b) ? 0 : 1;
    return aPriority - bPriority;
  });

  return (
    <View style={styles.screen}>
      {sortedPlants.length === 0 ? (
        <View style={styles.emptyWrapper}>
          <Text style={styles.emptyTitle}>No Plants Yet</Text>
          <Text style={styles.emptySubtitle}>
            Add your first plant to track where it lives and when it needs
            water.
          </Text>
          <Pressable
            style={styles.addButton}
            onPress={() => router.push('/add')}
          >
            <Ionicons name="add" size={20} color="#FFFFFF" />
            <Text style={styles.addButtonText}>Add a Plant</Text>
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
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#F2F2F7',
  },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F2F2F7',
    gap: 12,
  },
  loadingText: {
    fontSize: 15,
    color: '#8E8E93',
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
    color: '#000000',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    color: '#8E8E93',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#248A3D',
    paddingHorizontal: 22,
    paddingVertical: 14,
    borderRadius: 999,
    gap: 6,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
