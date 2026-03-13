import { Alert } from "react-native";
import * as ImagePicker from "expo-image-picker";

type PickAnimalImageOptions = {
  allowsEditing?: boolean;
  aspect?: [number, number];
  quality?: number;
};

export async function pickAnimalImageFromLibrary(
  options: PickAnimalImageOptions = {},
): Promise<string | null> {
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (!permission.granted) {
    Alert.alert(
      "Permisiune necesară",
      "Permite accesul la galerie pentru a selecta o imagine.",
    );
    return null;
  }

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: options.allowsEditing ?? false,
    aspect: options.aspect,
    quality: options.quality ?? 0.8,
  });

  if (result.canceled) {
    return null;
  }

  const uri = result.assets?.[0]?.uri;
  return uri ?? null;
}
