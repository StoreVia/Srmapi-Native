import type { ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, TouchableOpacity, View } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';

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

const styles = createStyles({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#FFF', width: '86%', maxWidth: 420, maxHeight: '80%', padding: 22, borderRadius: 24 },
  title: { fontSize: 18, fontWeight: '900', color: '#0F172A' },
  message: { fontSize: 13, color: '#64748B', lineHeight: 19, marginTop: 6 },
  actions: { flexDirection: 'row', gap: 12, marginTop: 18 },
  cancel: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#F1F5F9', alignItems: 'center' },
  cancelText: { color: '#475569', fontWeight: '800', fontSize: 13 },
  confirm: { flex: 1, paddingVertical: 12, borderRadius: 12, backgroundColor: '#000', alignItems: 'center' },
  confirmText: { color: '#FFF', fontWeight: '800', fontSize: 13 }
});