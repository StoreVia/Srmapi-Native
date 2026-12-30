import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { createThemedStyles, useStyles } from '../theme/styles';
import { Text } from './Text';

interface DialogProps {
  visible: boolean;
  title: string;
  message?: string;
  onClose: () => void;
  children?: ReactNode;
  confirmLabel?: string;
  onConfirm?: () => void;
  cancelLabel?: string;
}

export function Dialog({ visible, title, message, onClose, children, confirmLabel, onConfirm, cancelLabel = 'Close' }: DialogProps) {
  const styles = useStyles(sheet);
  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessibilityLabel="Close" />
        <View style={styles.card}>
          <Text style={styles.title}>{title}</Text>
          {message ? <Text style={styles.message}>{message}</Text> : null}
          {children}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancel} onPress={onClose} accessibilityRole="button"><Text style={styles.cancelText}>{cancelLabel}</Text></TouchableOpacity>
            {onConfirm ? <TouchableOpacity style={styles.confirm} onPress={onConfirm} accessibilityRole="button"><Text style={styles.confirmText}>{confirmLabel}</Text></TouchableOpacity> : null}
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const sheet = createThemedStyles(colors => ({
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: colors.card, width: '86%', maxWidth: 420, maxHeight: '80%', padding: 22, borderRadius: 24 },
  title: { fontSize: 18, fontWeight: '900', color: colors.text },
  message: { fontSize: 13, color: colors.muted, lineHeight: 19, marginTop: 6 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 18 },
  cancel: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.soft, alignItems: 'center' },
  cancelText: { color: colors.body, fontWeight: '800', fontSize: 13 },
  confirm: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: colors.solid, alignItems: 'center' },
  confirmText: { color: colors.onSolid, fontWeight: '800', fontSize: 13 }
}));