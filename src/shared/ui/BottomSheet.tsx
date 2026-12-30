import { ReactNode } from 'react';
import { Modal, Pressable, StyleProp, StyleSheet, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createThemedStyles, useStyles } from '../theme/styles';

interface BottomSheetProps {
    visible: boolean;
    onClose: () => void;
    onShow?: () => void;
    children: ReactNode;
    style?: StyleProp<ViewStyle>;
}

export function BottomSheet({ visible, onClose, onShow, children, style }: BottomSheetProps) {
    const styles = useStyles(sheet);
    const insets = useSafeAreaInsets();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            navigationBarTranslucent
            onShow={onShow}
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
                <View style={[styles.sheet, { paddingBottom: insets.bottom + 16, maxHeight: '90%' }, style]}>
                    {children}
                </View>
            </View>
        </Modal>
    );
}

const sheet = createThemedStyles(colors => ({
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.card, borderTopLeftRadius: 24, borderTopRightRadius: 24 },
}));