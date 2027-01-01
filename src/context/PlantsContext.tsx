import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plant } from '../types/plant';
import {
  cancelAllReminders,
  cancelPlantReminder,
  requestNotificationPermission,
  schedulePlantReminder,
} from '../utils/notifications';
import { deletePlantPhoto } from '../utils/photos';

const STORAGE_KEY = 'plant_diary_plants';
const REMINDERS_KEY = 'plant_diary_reminders';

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
  remindersEnabled: boolean;
  addPlant: (input: NewPlantInput) => void;
  waterPlant: (id: string) => void;
  removePlant: (id: string) => void;
  toggleReminders: () => Promise<{ ok: boolean; message: string }>;
}

const PlantsContext = createContext<PlantsContextValue | undefined>(undefined);

export function PlantsProvider({ children }: { children: React.ReactNode }) {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [remindersEnabled, setRemindersEnabled] = useState<boolean>(false);

  // Load saved plants and reminder setting from AsyncStorage when the app starts
  useEffect(() => {
    async function loadData() {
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

        const storedReminders = await AsyncStorage.getItem(REMINDERS_KEY);
        if (storedReminders === 'true') {
          setRemindersEnabled(true);
        }
      } catch (error) {
        console.error('Failed to load plants from storage:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadData();
  }, []);

  // Save the updated plant list to AsyncStorage
  function savePlants(updatedPlants: Plant[]) {
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedPlants)).catch(
      (error) => {
        console.error('Failed to save plants to storage:', error);
      }
    );
  }

  // Add a new plant by creating a new array (without using push)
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

    setPlants((currentPlants) => {
      const updatedPlants = [newPlant, ...currentPlants];
      savePlants(updatedPlants);
      return updatedPlants;
    });

    if (remindersEnabled) {
      schedulePlantReminder(newPlant);
    }
  }

  // Update lastWatered and append to wateringHistory using map (returns a new array)
  function waterPlant(id: string) {
    const now = Date.now();
    const existingPlant = plants.find((plant) => plant.id === id);

    setPlants((currentPlants) => {
      const updatedPlants = currentPlants.map((plant) =>
        plant.id === id
          ? {
              ...plant,
              lastWatered: now,
              wateringHistory: [now, ...plant.wateringHistory].slice(0, 12),
            }
          : plant
      );
      savePlants(updatedPlants);
      return updatedPlants;
    });

    if (remindersEnabled && existingPlant) {
      schedulePlantReminder({ ...existingPlant, lastWatered: now });
    }
  }

  // Remove a plant by id using filter (returns a new array)
  function removePlant(id: string) {
    const existingPlant = plants.find((plant) => plant.id === id);

    setPlants((currentPlants) => {
      const updatedPlants = currentPlants.filter((plant) => plant.id !== id);
      savePlants(updatedPlants);
      return updatedPlants;
    });

    cancelPlantReminder(id);
    if (existingPlant?.photoUri) {
      deletePlantPhoto(existingPlant.photoUri);
    }
  }

  // Enable or disable local watering reminder notifications
  async function toggleReminders(): Promise<{ ok: boolean; message: string }> {
    if (remindersEnabled) {
      setRemindersEnabled(false);
      await AsyncStorage.setItem(REMINDERS_KEY, 'false');
      await cancelAllReminders();
      return { ok: true, message: 'Watering reminders turned off.' };
    }

    const granted = await requestNotificationPermission();
    if (!granted) {
      return {
        ok: false,
        message:
          'Notifications are blocked or unavailable here. Try on your phone in Expo Go.',
      };
    }

    setRemindersEnabled(true);
    await AsyncStorage.setItem(REMINDERS_KEY, 'true');

    for (const plant of plants) {
      await schedulePlantReminder(plant);
    }

    return {
      ok: true,
      message: `Scheduled reminders for ${plants.length} ${
        plants.length === 1 ? 'plant' : 'plants'
      }.`,
    };
  }

  return (
    <PlantsContext.Provider
      value={{
        plants,
        isLoading,
        remindersEnabled,
        addPlant,
        waterPlant,
        removePlant,
        toggleReminders,
      }}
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
