import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, TouchableOpacity, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createStyles } from '../lib/scale';
import { Text } from './Text';
import { ArrowRight, Check } from './icons';

export interface Choice<T extends string> {
  value: T;
  title: string;
  text: string;
  recommended?: boolean;
}

interface ChoicePageProps<T extends string> {
  title: string;
  subtitle: string;
  choices: Choice<T>[];
  initial: T;
  waitSeconds: number;
  renderPreview: (value: T) => ReactNode;
  onFinish: (value: T) => void;
}

export function ChoicePage<T extends string>({ title, subtitle, choices, initial, waitSeconds, renderPreview, onFinish }: ChoicePageProps<T>) {
  const insets = useSafeAreaInsets();
  const [selected, setSelected] = useState(initial);
  const [wait, setWait] = useState(waitSeconds);

  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setWait(wait - 1), 1000);
    return () => clearTimeout(timer);
  }, [wait]);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={[styles.content, { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 }]}>
      <View style={styles.head}>
        <Text style={styles.title} accessibilityRole="header">{title}</Text>
        <Text style={styles.subtitle}>{subtitle}</Text>
      </View>
      {choices.map(({ value, title: name, text, recommended }) => {
        const active = value === selected;
        return (
          <TouchableOpacity key={value} style={[styles.choice, active && styles.active]} onPress={() => setSelected(value)} activeOpacity={0.8} accessibilityRole="radio" accessibilityState={{ checked: active }} accessibilityLabel={`${name}. ${text}${recommended ? '. Recommended' : ''}`}>
            {renderPreview(value)}
            <View style={styles.names}>
              {recommended ? <Text style={styles.badge}>RECOMMENDED</Text> : null}
              <Text style={styles.choiceTitle}>{name}</Text>
              <Text style={styles.choiceText}>{text}</Text>
            </View>
            <View style={[styles.mark, active && styles.marked]}>{active ? <Check size={14} color="#000" /> : null}</View>
          </TouchableOpacity>
        );
      })}
      <TouchableOpacity style={[styles.button, wait > 0 && styles.waiting]} onPress={() => onFinish(selected)} disabled={wait > 0} accessibilityRole="button" accessibilityState={{ disabled: wait > 0 }}>
        <Text style={styles.buttonText}>{wait ? `Continue in ${wait}` : 'Continue'}</Text>
        {wait ? null : <ArrowRight size={20} color="#000" />}
      </TouchableOpacity>
      <Text style={styles.footer}>You can change this later in Settings</Text>
    </ScrollView>
  );
}

const styles = createStyles({
  screen: { flex: 1, backgroundColor: '#000' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 20, gap: 12, width: '100%', maxWidth: 560, alignSelf: 'center' },
  head: { alignItems: 'center', marginBottom: 10, gap: 6 },
  title: { fontSize: 24, fontWeight: '800', color: '#FFF', textAlign: 'center' },
  subtitle: { fontSize: 14, color: '#BBB', textAlign: 'center' },
  choice: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#111', padding: 12, borderRadius: 16, borderWidth: 2, borderColor: '#111' },
  active: { borderColor: '#FFF' },
  names: { flex: 1, alignItems: 'flex-start', gap: 4 },
  badge: { fontSize: 9, fontWeight: '800', color: '#000', backgroundColor: '#FFF', paddingHorizontal: 7, paddingVertical: 3, borderRadius: 6, overflow: 'hidden', marginBottom: 2 },
  choiceTitle: { fontSize: 16, fontWeight: '700', color: '#FFF' },
  choiceText: { fontSize: 12, color: '#AAA', lineHeight: 17 },
  mark: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: '#555', alignItems: 'center', justifyContent: 'center' },
  marked: { backgroundColor: '#FFF', borderColor: '#FFF' },
  button: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, height: 56, borderRadius: 16, backgroundColor: '#FFF', marginTop: 12 },
  waiting: { opacity: 0.45 },
  buttonText: { fontSize: 18, fontWeight: '700', color: '#000' },
  footer: { fontSize: 11, color: '#8A8A8A', textAlign: 'center', marginTop: 4 }
});