import AzamImg from '@/assets/developers/Azam.jpeg';
import LuckyImg from '@/assets/developers/Lucky.jpeg';
import SuryaImg from '@/assets/developers/Surya.jpeg';
import BrahmendraImg from '@/assets/developers/Brahmendra.jpg';
import { View, FlatList, TouchableOpacity, Linking } from 'react-native';
import { Text } from '@/components/ui/Text';
import { createStyles } from '@/lib/scale';
import { ZoomableAvatar } from '@/components/ui/ZoomableAvatar';

const teamMembers = [
    {
        id: 1,
        name: "N.D Brahmendra",
        role: "Creator",
        bio: "App, Frontend & Backend Development.",
        avatarImage: BrahmendraImg,
        social: {
            github: "https://github.com/StoreVia",
            instagram: "https://www.instagram.com/mrpan.js/",
            linkedin: "https://www.linkedin.com/in/brahmendra01/",
        },
    },
    {
        id: 2,
        name: "M. Azam Baig",
        role: "Creator",
        bio: "Development.",
        avatarImage: AzamImg,
        social: {
            github: "https://github.com/mikeyy143",
            instagram: "https://www.instagram.com/fkc_0011/",
            linkedin: "https://www.linkedin.com/in/MikeyAzam/",
        },
    },
    {
        id: 3,
        name: "G. Lucky Abhinay",
        role: "Team",
        bio: "Frontend Development.",
        avatarImage: LuckyImg,
        social: {
            github: "https://github.com/Luckyabhinay",
            instagram: "https://www.instagram.com/lucky_abhinay_/",
            linkedin: "https://www.linkedin.com/in/lucky-guntur-138813323/",
        },
    },
    {
        id: 4,
        name: "L. Surya Teja",
        role: "Team",
        bio: "Frontend Development.",
        avatarImage: SuryaImg,
        social: {
            github: "https://github.com/suryatejalakkimsetty123",
            instagram: "https://www.instagram.com/suryatej_2k7/",
            linkedin: "https://www.linkedin.com/in/surya-teja-lakkimsetty-251a5833a",
        },
    },
];

export default function AboutScreen() {
    return (
        <FlatList
            data={teamMembers}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={{ paddingBottom: 20 }}
            ListHeaderComponent={
                <View style={styles.topHeader}>
                    <Text style={styles.topTitle}>About Developers</Text>
                </View>
            }
            renderItem={({ item }) => (
                <View style={styles.aboutCard}>
                    <ZoomableAvatar source={item.avatarImage} style={styles.aboutAvatar} caption={item.name} />
                    <View style={styles.aboutInfo}>
                        <Text style={styles.aboutName}>{item.name}</Text>
                        <Text style={styles.aboutRole}>{item.role}</Text>
                        <Text style={styles.aboutBio}>{item.bio}</Text>
                        <View style={styles.socialRow}>
                            <TouchableOpacity 
                                onPress={() => Linking.openURL(item.social.github)} 
                                style={styles.socialIcon}
                            >
                                <Text style={styles.socialIconText}>GitHub</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={() => Linking.openURL(item.social.linkedin)} 
                                style={styles.socialIcon}
                            >
                                <Text style={styles.socialIconText}>LinkedIn</Text>
                            </TouchableOpacity>
                            <TouchableOpacity 
                                onPress={() => Linking.openURL(item.social.instagram)} 
                                style={styles.socialIcon}
                            >
                                <Text style={styles.socialIconText}>Insta</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}
        />
    );
}

const styles = createStyles({
  topHeader: { paddingHorizontal: 10, paddingTop: 14, paddingBottom: 6 },
  topTitle: { fontSize: 18, fontWeight: '800', color: '#1E293B' },
  aboutCard: { backgroundColor: '#FFF', marginHorizontal: 10, marginTop: 12, padding: 16, borderRadius: 15, flexDirection: 'row', alignItems: 'center', elevation: 1 },
  aboutAvatar: { width: 70, height: 70, borderRadius: 35, marginRight: 15 },
  aboutInfo: { flex: 1 },
  aboutName: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  aboutRole: { fontSize: 12, color: '#64748B', fontWeight: '700', marginBottom: 4 },
  aboutBio: { fontSize: 11, color: '#94A3B8', marginBottom: 8 },
  socialRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  socialIcon: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  socialIconText: { fontSize: 9, fontWeight: '700', color: '#475569' }
});