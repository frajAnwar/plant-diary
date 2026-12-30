import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Plant } from '../types/plant';

const STORAGE_KEY = 'plant_diary_plants';

export interface NewPlantInput {
  name: string;
  place: string;
  everyDays: number;
  photoUri: string | null;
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
          setPlants(JSON.parse(storedPlants));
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

  // Add a plant by creating a new array (without using push)
  function addPlant(input: NewPlantInput) {
    const newPlant: Plant = {
      id: Date.now().toString(),
      name: input.name,
      place: input.place,
      everyDays: input.everyDays,
      lastWatered: Date.now(),
      photoUri: input.photoUri,
    };

    setPlants((current) => {
      const updated = [newPlant, ...current];
      savePlants(updated);
      return updated;
    });
  }

  // Update lastWatered using map (returns a new array)
  function waterPlant(id: string) {
    setPlants((current) => {
      const updated = current.map((plant) =>
        plant.id === id ? { ...plant, lastWatered: Date.now() } : plant
      );
      savePlants(updated);
      return updated;
    });
  }

  // Remove a plant using filter (returns a new array)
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
