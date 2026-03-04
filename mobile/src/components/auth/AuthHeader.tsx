import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';

type Props = { title: string; subtitle?: string };

export function AuthHeader({ title, subtitle }: Props) {
  return (
    <LinearGradient
      colors={[colors.sageDark, colors.sage, colors.sageMid]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.header}
    >
      <View style={styles.left}>
        <View style={styles.logoBox}>
          <MaterialCommunityIcons name="leaf" size={18} color="#fff" />
        </View>
        <View>
          <Text style={styles.title}>{title}</Text>
          {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
        </View>
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: { height: 92, justifyContent: 'center', paddingHorizontal: 18, overflow: 'hidden' },
  left: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  logoBox: {
    width: 44,
    height: 44,
    backgroundColor: 'rgba(255,255,255,0.14)',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.22)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { fontFamily: 'Fraunces_400Regular', fontSize: 22, color: '#fff' },
  subtitle: { marginTop: 2, fontFamily: 'DMSans_400Regular', fontSize: 12, color: 'rgba(255,255,255,0.75)' },
});