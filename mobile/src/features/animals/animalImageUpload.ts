import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "../../lib/firebase";

async function uriToBlob(uri: string): Promise<Blob> {
  const response = await fetch(uri);
  return await response.blob();
}

export async function uploadAnimalImage(params: {
  uri: string;
  animalCode: string;
}): Promise<string> {
  const { uri, animalCode } = params;

  const blob = await uriToBlob(uri);
  const fileExtension = uri.split(".").pop()?.toLowerCase() || "jpg";
  const fileName = `animals/${animalCode}-${Date.now()}.${fileExtension}`;

  const storageRef = ref(storage, fileName);

  await uploadBytes(storageRef, blob, {
    contentType: blob.type || "image/jpeg",
  });

  return await getDownloadURL(storageRef);
}

export async function deleteAnimalImageByUrl(photoUrl: string): Promise<void> {
  try {
    const storageRef = ref(storage, photoUrl);
    await deleteObject(storageRef);
  } catch (error: any) {
    if (error?.code === "storage/object-not-found") {
      return;
    }

    throw error;
  }
}