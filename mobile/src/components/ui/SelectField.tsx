import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppInput } from './AppInput';
import { colors } from '../../theme/colors';

type Option = {
  id: string;
  label: string;
};

type Props = {
  label: string;
  value: string | null;
  options: Option[];
  onChange: (id: string) => void;
  placeholder?: string;
  disabled?: boolean;
};

export function SelectField({
  label,
  value,
  options,
  onChange,
  placeholder,
  disabled,
}: Props) {
  const [open, setOpen] = useState(false);

  const selected = options.find(o => o.id === value);

  return (
    <>
      <Pressable onPress={() => !disabled && setOpen(true)}>
        <AppInput
          label={label}
          value={selected?.label ?? ''}
          placeholder={placeholder ?? 'Selectează'}
          editable={false}
          pointerEvents="none"
        />
      </Pressable>

      <Modal transparent visible={open} animationType="fade">
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} />

        <View style={styles.sheet}>
          <Text style={styles.title}>{label}</Text>

          {options.map(o => (
            <Pressable
              key={o.id}
              style={styles.option}
              onPress={() => {
                onChange(o.id);
                setOpen(false);
              }}
            >
              <Text style={styles.optionText}>{o.label}</Text>
            </Pressable>
          ))}

        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  sheet: {
    marginHorizontal: 16,
    marginTop: 160,
    backgroundColor: colors.warmWhite,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: colors.border,
    padding: 14,
  },
  title: {
    fontFamily: 'DMSans_600SemiBold',
    fontSize: 14,
    color: colors.ink,
    marginBottom: 10,
  },
  option: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  optionText: {
    fontFamily: 'DMSans_500Medium',
    fontSize: 14,
    color: colors.ink,
  },
});