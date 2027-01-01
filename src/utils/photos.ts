import { Platform } from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';

const PHOTOS_DIR_NAME = 'plant-photos';

function getFileExtension(uri: string): string {
  const cleanUri = uri.split('?')[0].split('#')[0];
  const lastDot = cleanUri.lastIndexOf('.');
  if (lastDot === -1) {
    return 'jpg';
  }
  const ext = cleanUri.slice(lastDot + 1).toLowerCase();
  return /^[a-z]{2,5}$/.test(ext) ? ext : 'jpg';
}

export async function savePlantPhoto(sourceUri: string): Promise<string> {
  if (Platform.OS === 'web') {
    return sourceUri;
  }

  try {
    const photosDir = new Directory(Paths.document, PHOTOS_DIR_NAME);
    if (!photosDir.exists) {
      photosDir.create({ idempotent: true, intermediates: true });
    }

    const ext = getFileExtension(sourceUri);
    const destination = new File(photosDir, `plant-${Date.now()}.${ext}`);
    const source = new File(sourceUri);

    await source.copy(destination, { overwrite: true });
    return destination.uri;
  } catch (error) {
    console.error('Failed to save plant photo:', error);
    return sourceUri;
  }
}

export async function deletePlantPhoto(uri: string | null): Promise<void> {
  if (Platform.OS === 'web' || !uri || !uri.includes(PHOTOS_DIR_NAME)) {
    return;
  }

  try {
    const file = new File(uri);
    if (file.exists) {
      file.delete();
    }
  } catch (error) {
    console.error('Failed to delete plant photo:', error);
  }
}
