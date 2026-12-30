import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plant } from '../types/plant';

const STORAGE_KEY = 'plant_diary_plants';

export interface NewPlantInput {
  name: string;
  place: string;
  everyDays: number;
  photoUri: string | null;
  notes?: string;
}

interface PlantsContextValue {
  plants: Plant[];
  isLoading: boolean;
  addPlant: (input: NewPlantInput) => void;
  waterPlant: (id: string) => void;
  removePlant: (id: string) => void;
}

const PlantsContext = createContext<PlantsContextValue | undefined>(undefined);

export function PlantsProvider({ children }: { children: React.ReactNode }) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load saved plants from AsyncStorage when the app starts
  useEffect(() => {
    async function loadPlants() {
      try {
        const storedPlants = await AsyncStorage.getItem(STORAGE_KEY);
        if (storedPlants !== null) {
          const rawList: Partial<Plant>[] = JSON.parse(storedPlants);
          const normalized: Plant[] = rawList.map((item) => {
            const watered = item.lastWatered ?? Date.now();
            return {
              id: item.id ?? Date.now().toString(),
              name: item.name ?? 'Unnamed plant',
              place: item.place ?? 'Room',
              everyDays: item.everyDays ?? 3,
              lastWatered: watered,
              photoUri: item.photoUri ?? null,
              notes: item.notes ?? '',
              wateringHistory:
                Array.isArray(item.wateringHistory) &&
                item.wateringHistory.length > 0
                  ? item.wateringHistory
                  : [watered],
            };
          });
          setPlants(normalized);
        }
      } catch (error) {
        console.error('Failed to load plants from storage:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadPlants();
  }, []);

  function savePlants(updatedPlants: Plant[]) {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPlants)).catch(
      (error) => console.error('Failed to save plants:', error)
    );
  }

  // Add a plant immutably (new array instead of push)
  function addPlant(input: NewPlantInput) {
    const now = Date.now();
    const newPlant: Plant = {
      id: now.toString(),
      name: input.name,
      place: input.place,
      everyDays: input.everyDays,
      lastWatered: now,
      photoUri: input.photoUri,
      notes: input.notes ?? '',
      wateringHistory: [now],
    };

    setPlants((current) => {
      const updated = [newPlant, ...current];
      savePlants(updated);
      return updated;
    });
  }

  // Update lastWatered and record in wateringHistory using map
  function waterPlant(id: string) {
    const now = Date.now();
    setPlants((current) => {
      const updated = current.map((plant) =>
        plant.id === id
          ? {
              ...plant,
              lastWatered: now,
              wateringHistory: [now, ...plant.wateringHistory].slice(0, 12),
            }
          : plant
      );
      savePlants(updated);
      return updated;
    });
  }

  // Remove a plant using filter
  function removePlant(id: string) {
    setPlants((current) => {
      const updated = current.filter((plant) => plant.id !== id);
      savePlants(updated);
      return updated;
    });
  }

  return (
    <PlantsContext.Provider
      value={{ plants, isLoading, addPlant, waterPlant, removePlant }}
    >
      {children}
    </PlantsContext.Provider>
  );
}

export function usePlants(): PlantsContextValue {
  const context = useContext(PlantsContext);
  if (!context) {
    throw new Error('usePlants must be used inside a PlantsProvider');
  }
  return context;
}
