import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { usePlants } from '../../context/PlantsContext';

const QUICK_DAYS = [2, 3, 7, 14];

export default function AddPlantScreen() {
  const { addPlant } = usePlants();

  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [notes, setNotes] = useState('');
  const [everyDaysText, setEveryDaysText] = useState('3');
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [permissionMessage, setPermissionMessage] = useState('');

  async function handleTakePhoto() {
    setPermissionMessage('');
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      if (!permission.granted) {
        setPermissionMessage(
          'Camera permission was refused. Enable it in phone settings or choose a photo from the library.'
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.75,
      });
      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      setPermissionMessage(
        'Camera is not available on this device. You can choose a photo from the library.'
      );
    }
  }

  async function handlePickFromGallery() {
    setPermissionMessage('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPermissionMessage('Photo library permission was refused.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        aspect: [4, 5],
        quality: 0.75,
      });
      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      setPermissionMessage('Could not open the photo library.');
    }
  }

  function handleSave() {
    const trimmedName = name.trim();
    const trimmedPlace = place.trim();
    const parsedDays = Number(everyDaysText.trim());

    if (trimmedName === '') {
      setErrorMessage('Please enter a name for your plant.');
      return;
    }
    if (trimmedPlace === '') {
      setErrorMessage(
        'Please enter where the plant is placed (e.g. Bedroom window).'
      );
      return;
    }
    if (!Number.isInteger(parsedDays) || parsedDays <= 0) {
      setErrorMessage(
        'Watering frequency must be a whole number greater than 0.'
      );
      return;
    }

    setErrorMessage('');
    addPlant({
      name: trimmedName,
      place: trimmedPlace,
      everyDays: parsedDays,
      photoUri,
      notes: notes.trim(),
    });

    setName('');
    setPlace('');
    setNotes('');
    setEveryDaysText('3');
    setPhotoUri(null);
    router.navigate('/');
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.label}>Plant name</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Monstera"
          value={name}
          onChangeText={(text) => {
            setName(text);
            if (errorMessage) setErrorMessage('');
          }}
        />

        <Text style={styles.label}>Place</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Bedroom window"
          value={place}
          onChangeText={(text) => {
            setPlace(text);
            if (errorMessage) setErrorMessage('');
          }}
        />

        <Text style={styles.label}>Care note (optional)</Text>
        <TextInput
          style={styles.input}
          placeholder="e.g. Indirect light"
          value={notes}
          onChangeText={setNotes}
        />

        <Text style={styles.label}>Water every (days)</Text>
        <View style={styles.chipRow}>
          {QUICK_DAYS.map((days) => {
            const selected = everyDaysText === String(days);
            return (
              <Pressable
                key={days}
                onPress={() => setEveryDaysText(String(days))}
                style={[styles.chip, selected && styles.chipSelected]}
              >
                <Text
                  style={[styles.chipText, selected && styles.chipTextSelected]}
                >
                  {days}d
                </Text>
              </Pressable>
            );
          })}
        </View>
        <TextInput
          style={styles.input}
          keyboardType="number-pad"
          value={everyDaysText}
          onChangeText={(text) => {
            setEveryDaysText(text);
            if (errorMessage) setErrorMessage('');
          }}
        />

        <Text style={styles.label}>Photo</Text>
        <View style={styles.photoRow}>
          <Pressable style={styles.photoBtn} onPress={handleTakePhoto}>
            <Ionicons name="camera" size={18} color="#FFFFFF" />
            <Text style={styles.photoBtnText}>Camera</Text>
          </Pressable>
          <Pressable style={styles.galleryBtn} onPress={handlePickFromGallery}>
            <Ionicons name="images" size={18} color="#000000" />
            <Text style={styles.galleryBtnText}>Library</Text>
          </Pressable>
        </View>

        {permissionMessage !== '' && (
          <Text style={styles.warningText}>{permissionMessage}</Text>
        )}

        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.preview} />
        )}

        {errorMessage !== '' && (
          <Text style={styles.errorText}>{errorMessage}</Text>
        )}

        <Pressable style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>Add Plant</Text>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F2F2F7' },
  container: { padding: 16, paddingBottom: 40 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    color: '#000000',
  },
  chipRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  chip: {
    flex: 1,
    backgroundColor: '#E5E5EA',
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  chipSelected: { backgroundColor: '#248A3D' },
  chipText: { fontSize: 14, fontWeight: '600', color: '#000000' },
  chipTextSelected: { color: '#FFFFFF' },
  photoRow: { flexDirection: 'row', gap: 10 },
  photoBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#007AFF',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  photoBtnText: { color: '#FFFFFF', fontWeight: '600', fontSize: 15 },
  galleryBtn: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: '#E5E5EA',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  galleryBtnText: { color: '#000000', fontWeight: '600', fontSize: 15 },
  preview: {
    width: '100%',
    height: 190,
    borderRadius: 14,
    marginTop: 12,
  },
  warningText: { color: '#FF3B30', fontSize: 13, marginTop: 10 },
  errorText: {
    color: '#FF3B30',
    fontSize: 14,
    fontWeight: '600',
    marginTop: 14,
  },
  saveButton: {
    backgroundColor: '#248A3D',
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  saveButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
