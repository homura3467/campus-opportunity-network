import React, { useState } from 'react';
import { View, Text, Pressable, TextInput, StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, radius, spacing } from '../theme/theme';

// `noInset`: use on screens that sit under a native stack header — the
// header already clears the status bar, so adding the inset again would
// leave a big empty gap.
export function Screen({ children, style, noInset }) {
  const insets = useSafeAreaInsets();
  const top = (noInset ? 0 : insets.top) + spacing(3);
  return <View style={[styles.screen, { paddingTop: top }, style]}>{children}</View>;
}

export function H1({ style, ...props }) {
  return <Text style={[styles.h1, style]} {...props} />;
}

export function H2({ style, ...props }) {
  return <Text style={[styles.h2, style]} {...props} />;
}

export function Body({ style, ...props }) {
  return <Text style={[styles.body, style]} {...props} />;
}

export function Muted({ style, ...props }) {
  return <Text style={[styles.muted, style]} {...props} />;
}

export function Card({ children, style, onPress }) {
  if (onPress) {
    return (
      <Pressable onPress={onPress} style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }, style]}>
        {children}
      </Pressable>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
}

// Shown when a Firestore listener fails. Before this existed those errors
// were swallowed silently, so a missing/unpublished rule just looked like
// "nothing happened".
export function ErrorNote({ error }) {
  if (!error) return null;
  return (
    <View style={errStyles.box}>
      <Text style={errStyles.text}>
        ⚠️ Tak boleh muat data ({String(error)}). Kalau ini baru lepas update app, pastikan Firestore Rules
        terkini dah di-publish.
      </Text>
    </View>
  );
}

const errStyles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: colors.amber,
    backgroundColor: 'rgba(255,181,71,0.12)',
    borderRadius: radius.md,
    padding: spacing(3),
    marginBottom: spacing(3),
  },
  text: { fontFamily: fonts.body, fontSize: 12, lineHeight: 18, color: colors.amber },
});

// [UBAH] Warna teks violet guna primarySoft; latar tag diperkuat (0.12 -> 0.18)
// supaya tag jelas dibezakan daripada kad di bawahnya.
const TONES = {
  violet: { color: colors.primarySoft, border: colors.primary, bg: 'rgba(124,92,255,0.18)' },
  mint: { color: colors.mint, border: colors.mint, bg: 'rgba(74,222,158,0.18)' },
  amber: { color: colors.amber, border: colors.amber, bg: 'rgba(255,181,71,0.18)' },
};

export function Tag({ label, tone = 'violet' }) {
  const t = TONES[tone] || TONES.violet;
  return (
    <View style={[styles.tag, { borderColor: t.border, backgroundColor: t.bg }]}>
      <Text style={[styles.tagText, { color: t.color }]}>{label}</Text>
    </View>
  );
}

export function PrimaryButton({ title, onPress, disabled }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.primary, disabled && { opacity: 0.5 }, pressed && { opacity: 0.85 }]}
    >
      <Text style={styles.primaryText}>{title}</Text>
    </Pressable>
  );
}

export function GhostButton({ title, onPress }) {
  return (
    <Pressable onPress={onPress} style={styles.ghost}>
      <Text style={styles.ghostText}>{title}</Text>
    </Pressable>
  );
}

// [UBAH] Sempadan lebih jelas, dan bertukar ungu bila difokus supaya
// pengguna nampak di mana mereka sedang menaip.
export function Input({ style, onFocus, onBlur, ...rest }) {
  const [focused, setFocused] = useState(false);
  return (
    <TextInput
      placeholderTextColor={colors.textFaint}
      style={[styles.input, focused && styles.inputFocused, style]}
      onFocus={(e) => {
        setFocused(true);
        onFocus?.(e);
      }}
      onBlur={(e) => {
        setFocused(false);
        onBlur?.(e);
      }}
      {...rest}
    />
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg, paddingHorizontal: spacing(5) },
  h1: { fontFamily: fonts.display, fontSize: 28, color: colors.textPrimary, marginBottom: 4 },
  h2: { fontFamily: fonts.displayMedium, fontSize: 18, color: colors.textPrimary, marginBottom: 6 },
  // [UBAH] teks biasa guna textBody, berbeza sedikit daripada tajuk.
  body: { fontFamily: fonts.body, fontSize: 15, lineHeight: 22, color: colors.textBody },
  muted: { fontFamily: fonts.body, fontSize: 13, lineHeight: 19, color: colors.textMuted },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing(4),
    marginBottom: spacing(3),
  },
  tag: {
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderRadius: radius.pill,
    paddingHorizontal: 12,
    paddingVertical: 4,
  },
  tagText: { fontFamily: fonts.bodySemi, fontSize: 12 },
  primary: {
    backgroundColor: colors.primaryStrong,
    borderRadius: radius.md,
    paddingVertical: 14,
    alignItems: 'center',
    marginVertical: spacing(2),
  },
  primaryText: { fontFamily: fonts.bodySemi, fontSize: 16, color: '#fff' },
  ghost: { paddingVertical: 12, alignItems: 'center' },
  ghostText: { fontFamily: fonts.bodyMedium, fontSize: 14, color: colors.textMuted },
  input: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.body,
    fontSize: 15,
    color: colors.textPrimary,
    marginBottom: spacing(3),
  },
  inputFocused: { borderColor: colors.primarySoft },
});