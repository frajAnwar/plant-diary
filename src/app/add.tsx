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
import { usePlants } from '../context/PlantsContext';

export default function AddPlantScreen() {
  const { addPlant } = usePlants();

  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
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
          'Camera permission was refused. You can enable it in settings or choose from the gallery.'
        );
        return;
      }
      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        quality: 0.7,
      });
      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      setPermissionMessage(
        'Camera is unavailable on this device. You can choose a photo from the gallery.'
      );
    }
  }

  async function handlePickFromGallery() {
    setPermissionMessage('');
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        setPermissionMessage('Gallery permission was refused.');
        return;
      }
      const result = await ImagePicker.launchImageLibraryAsync({
        allowsEditing: true,
        quality: 0.7,
      });
      if (!result.canceled && result.assets.length > 0) {
        setPhotoUri(result.assets[0].uri);
      }
    } catch (error) {
      setPermissionMessage('Could not open the photo gallery.');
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
      setErrorMessage('Please enter a place (for example "Bedroom window").');
      return;
    }
    if (!Number.isInteger(parsedDays) || parsedDays <= 0) {
      setErrorMessage('Watering frequency must be a positive whole number.');
      return;
    }

    setErrorMessage('');
    addPlant({
      name: trimmedName,
      place: trimmedPlace,
      everyDays: parsedDays,
      photoUri,
    });

    router.back();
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

        <Text style={styles.label}>Water every (days)</Text>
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
          <Pressable style={styles.cameraBtn} onPress={handleTakePhoto}>
            <Text style={styles.cameraBtnText}>Take photo</Text>
          </Pressable>
          <Pressable style={styles.galleryBtn} onPress={handlePickFromGallery}>
            <Text style={styles.galleryBtnText}>Gallery</Text>
          </Pressable>
        </View>

        {permissionMessage !== '' && (
          <Text style={styles.warning}>{permissionMessage}</Text>
        )}

        {photoUri && (
          <Image source={{ uri: photoUri }} style={styles.preview} />
        )}

        {errorMessage !== '' && (
          <Text style={styles.error}>{errorMessage}</Text>
        )}

        <Pressable style={styles.saveBtn} onPress={handleSave}>
          <Text style={styles.saveBtnText}>Save plant</Text>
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
    marginTop: 14,
    marginBottom: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 16,
  },
  photoRow: { flexDirection: 'row', gap: 10 },
  cameraBtn: {
    flex: 1,
    backgroundColor: '#007AFF',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  cameraBtnText: { color: '#FFFFFF', fontWeight: '600' },
  galleryBtn: {
    flex: 1,
    backgroundColor: '#E5E5EA',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
  },
  galleryBtnText: { color: '#000000', fontWeight: '600' },
  preview: { width: '100%', height: 180, borderRadius: 12, marginTop: 12 },
  warning: { color: '#FF3B30', fontSize: 13, marginTop: 10 },
  error: { color: '#FF3B30', fontSize: 14, fontWeight: '600', marginTop: 14 },
  saveBtn: {
    backgroundColor: '#248A3D',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 22,
  },
  saveBtnText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
});
