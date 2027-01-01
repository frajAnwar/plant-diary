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
import { useTheme } from '../../context/ThemeContext';
import { ONE_DAY_MS, formatFullDate } from '../../types/plant';
import { savePlantPhoto } from '../../utils/photos';

const QUICK_DAYS = [2, 3, 7, 14];

export default function AddPlantScreen() {
  const { addPlant } = usePlants();
  const { colors } = useTheme();

  const [name, setName] = useState('');
  const [place, setPlace] = useState('');
  const [notes, setNotes] = useState('');
  const [everyDaysText, setEveryDaysText] = useState('3');
  const [photoUri, setPhotoUri] = useState<string | null>(null);

  const [errorMessage, setErrorMessage] = useState('');
  const [permissionMessage, setPermissionMessage] = useState('');

  const numericDays = Number(everyDaysText.trim());
  const validDays = Number.isInteger(numericDays) && numericDays > 0;
  const nextWateringPreview = validDays
    ? formatFullDate(Date.now() + numericDays * ONE_DAY_MS)
    : '—';

  function adjustDays(delta: number) {
    const current = validDays ? numericDays : 3;
    setEveryDaysText(String(Math.max(1, current + delta)));
    if (errorMessage) setErrorMessage('');
  }

  async function handleTakePhoto() {
    setPermissionMessage('');

    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();

      if (!permission.granted) {
        setPermissionMessage(
          'Camera permission was refused. Enable it in your phone settings or choose a photo from your library.'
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
        'Camera is not available on this device. You can choose a photo from your library instead.'
      );
    }
  }

  async function handlePickFromGallery() {
    setPermissionMessage('');

    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setPermissionMessage(
          'Photo library permission was refused. Enable it in your phone settings.'
        );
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

  async function handleSave() {
    const trimmedName = name.trim();
    const trimmedPlace = place.trim();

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

    if (!validDays) {
      setErrorMessage(
        'Watering frequency must be a whole number greater than 0.'
      );
      return;
    }

    setErrorMessage('');
    setPermissionMessage('');

    const savedPhotoUri = photoUri ? await savePlantPhoto(photoUri) : null;

    addPlant({
      name: trimmedName,
      place: trimmedPlace,
      everyDays: numericDays,
      photoUri: savedPhotoUri,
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
      style={[styles.screen, { backgroundColor: colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>
          {/* Photo Hero Tile */}
          <View style={[styles.photoCard, { backgroundColor: colors.card }]}>
            {photoUri ? (
              <Image source={{ uri: photoUri }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoEmpty}>
                <Ionicons
                  name="camera-outline"
                  size={34}
                  color={colors.textSecondary}
                />
                <Text
                  style={[
                    styles.photoEmptyText,
                    { color: colors.textSecondary },
                  ]}
                >
                  Add a photo of your plant
                </Text>
              </View>
            )}

            {photoUri && (
              <Pressable
                onPress={() => setPhotoUri(null)}
                style={styles.removePhotoBubble}
                accessibilityLabel="Remove photo"
              >
                <Ionicons name="close" size={16} color={colors.white} />
              </Pressable>
            )}

            <View style={styles.photoActionsOverlay}>
              <Pressable
                onPress={handleTakePhoto}
                style={({ pressed }) => [
                  styles.photoPill,
                  { backgroundColor: colors.blue },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="camera" size={15} color={colors.white} />
                <Text style={[styles.photoPillText, { color: colors.white }]}>
                  Camera
                </Text>
              </Pressable>

              <Pressable
                onPress={handlePickFromGallery}
                style={({ pressed }) => [
                  styles.photoPill,
                  { backgroundColor: colors.fill },
                  pressed && styles.pressed,
                ]}
              >
                <Ionicons name="images" size={15} color={colors.text} />
                <Text style={[styles.photoPillText, { color: colors.text }]}>
                  Library
                </Text>
              </Pressable>
            </View>
          </View>

          {permissionMessage !== '' && (
            <View
              style={[
                styles.alertBanner,
                { backgroundColor: colors.redTint },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color={colors.red} />
              <Text style={[styles.alertText, { color: colors.red }]}>
                {permissionMessage}
              </Text>
            </View>
          )}

          {/* Grouped iOS Details Section */}
          <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
            DETAILS
          </Text>
          <View style={[styles.group, { backgroundColor: colors.card }]}>
            <View style={styles.inputRow}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Name</Text>
              <TextInput
                style={[styles.rowInput, { color: colors.text }]}
                placeholder="Monstera"
                placeholderTextColor={colors.textSecondary}
                value={name}
                onChangeText={(text) => {
                  setName(text);
                  if (errorMessage) setErrorMessage('');
                }}
              />
            </View>

            <View
              style={[styles.separator, { backgroundColor: colors.separator }]}
            />

            <View style={styles.inputRow}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                Place
              </Text>
              <TextInput
                style={[styles.rowInput, { color: colors.text }]}
                placeholder="Bedroom window"
                placeholderTextColor={colors.textSecondary}
                value={place}
                onChangeText={(text) => {
                  setPlace(text);
                  if (errorMessage) setErrorMessage('');
                }}
              />
            </View>

            <View
              style={[styles.separator, { backgroundColor: colors.separator }]}
            />

            <View style={styles.inputRow}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>
                Note
              </Text>
              <TextInput
                style={[styles.rowInput, { color: colors.text }]}
                placeholder="Optional care note"
                placeholderTextColor={colors.textSecondary}
                value={notes}
                onChangeText={setNotes}
              />
            </View>
          </View>

          {/* Grouped iOS Watering Schedule Section */}
          <Text style={[styles.sectionHeader, { color: colors.textSecondary }]}>
            WATERING SCHEDULE
          </Text>
          <View style={[styles.group, { backgroundColor: colors.card }]}>
            <View style={styles.stepperRow}>
              <Text style={[styles.stepperLabel, { color: colors.text }]}>
                Every (days)
              </Text>

              <View style={styles.stepperControls}>
                <Pressable
                  onPress={() => adjustDays(-1)}
                  style={[styles.stepBtn, { backgroundColor: colors.fill }]}
                >
                  <Ionicons name="remove" size={18} color={colors.text} />
                </Pressable>

                <TextInput
                  style={[styles.daysField, { color: colors.text }]}
                  keyboardType="number-pad"
                  value={everyDaysText}
                  onChangeText={(text) => {
                    setEveryDaysText(text);
                    if (errorMessage) setErrorMessage('');
                  }}
                />

                <Pressable
                  onPress={() => adjustDays(1)}
                  style={[styles.stepBtn, { backgroundColor: colors.fill }]}
                >
                  <Ionicons name="add" size={18} color={colors.text} />
                </Pressable>
              </View>
            </View>

            <View
              style={[styles.separator, { backgroundColor: colors.separator }]}
            />

            <View style={styles.quickRow}>
              {QUICK_DAYS.map((days) => {
                const selected = everyDaysText === String(days);
                return (
                  <Pressable
                    key={days}
                    onPress={() => {
                      setEveryDaysText(String(days));
                      if (errorMessage) setErrorMessage('');
                    }}
                    style={[
                      styles.quickChip,
                      {
                        backgroundColor: selected
                          ? colors.green
                          : colors.fill,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.quickChipText,
                        { color: selected ? colors.white : colors.text },
                      ]}
                    >
                      {days}d
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <View
              style={[styles.separator, { backgroundColor: colors.separator }]}
            />

            <View style={styles.previewRow}>
              <Text
                style={[styles.previewLabel, { color: colors.textSecondary }]}
              >
                Next watering
              </Text>
              <Text style={[styles.previewValue, { color: colors.text }]}>
                {nextWateringPreview}
              </Text>
            </View>
          </View>

          {errorMessage !== '' && (
            <View
              style={[
                styles.alertBanner,
                { backgroundColor: colors.redTint, marginTop: 14 },
              ]}
            >
              <Ionicons name="alert-circle" size={18} color={colors.red} />
              <Text style={[styles.alertText, { color: colors.red }]}>
                {errorMessage}
              </Text>
            </View>
          )}

          <Pressable
            onPress={handleSave}
            style={({ pressed }) => [
              styles.saveButton,
              { backgroundColor: colors.green },
              pressed && styles.pressed,
            ]}
          >
            <Text style={[styles.saveButtonText, { color: colors.white }]}>
              Add Plant
            </Text>
          </Pressable>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
  photoCard: {
    height: 220,
    borderRadius: 22,
    overflow: 'hidden',
    position: 'relative',
    marginBottom: 8,
  },
  photoPreview: {
    width: '100%',
    height: '100%',
  },
  photoEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingBottom: 44,
    gap: 8,
  },
  photoEmptyText: {
    fontSize: 15,
    fontWeight: '500',
  },
  removePhotoBubble: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: 'rgba(0,0,0,0.58)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  photoActionsOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    flexDirection: 'row',
    gap: 10,
  },
  photoPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 999,
    gap: 6,
  },
  photoPillText: {
    fontSize: 14,
    fontWeight: '600',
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
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
  },
  rowLabel: {
    width: 68,
    fontSize: 16,
    fontWeight: '500',
  },
  rowInput: {
    flex: 1,
    fontSize: 16,
    paddingVertical: 2,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: 16,
  },
  stepperRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  stepperLabel: {
    fontSize: 16,
    fontWeight: '500',
  },
  stepperControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  stepBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daysField: {
    width: 44,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '700',
  },
  quickRow: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 8,
  },
  quickChip: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 999,
    alignItems: 'center',
  },
  quickChipText: {
    fontSize: 14,
    fontWeight: '600',
  },
  previewRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
  },
  previewLabel: {
    fontSize: 15,
  },
  previewValue: {
    fontSize: 15,
    fontWeight: '600',
  },
  alertBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 14,
    padding: 13,
    marginTop: 10,
    gap: 8,
  },
  alertText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 19,
  },
  saveButton: {
    borderRadius: 14,
    paddingVertical: 15,
    alignItems: 'center',
    marginTop: 22,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: '600',
  },
  pressed: {
    opacity: 0.78,
  },
});
