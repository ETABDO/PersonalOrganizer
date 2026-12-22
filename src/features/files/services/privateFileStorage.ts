import { Directory, File, Paths } from 'expo-file-system';
import type { DocumentPickerAsset } from 'expo-document-picker';

const filesDirectory = new Directory(Paths.document, 'mylife-files');

export async function copyIntoPrivateStorage(asset: DocumentPickerAsset) {
  if (!filesDirectory.exists) filesDirectory.create({ idempotent: true, intermediates: true });
  const extension = asset.name.includes('.') ? `.${asset.name.split('.').pop()?.replace(/[^a-zA-Z0-9]/g, '') ?? ''}` : '';
  const internalName = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}${extension}`;
  const destination = new File(filesDirectory, internalName);
  await new File(asset.uri).copy(destination);
  return { uri: destination.uri, sizeBytes: destination.size };
}

export async function deletePrivateFile(uri: string) {
  const file = new File(uri);
  if (file.exists) file.delete();
}
