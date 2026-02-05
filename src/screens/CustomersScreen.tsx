import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as Contacts from 'expo-contacts';
import { customerRepo } from '../storage/database';
import { Customer, TagId } from '../types/models';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { nanoid } from 'nanoid';

const TAG_LABELS: Record<TagId, string> = {
  hot: '🔥 핫',
  warm: '☀️ 웜',
  cold: '❄️ 콜드',
  vip: '👑 VIP',
  deal: '💰 계약',
};

const TAG_COLORS: Record<TagId, string> = {
  hot: colors.tagHot,
  warm: colors.tagWarm,
  cold: colors.tagCold,
  vip: colors.tagVip,
  deal: colors.tagDeal,
};

export default function CustomersScreen({ navigation }: any) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState<TagId | ''>('');
  const [importing, setImporting] = useState(false);

  const loadCustomers = () => {
    const data = customerRepo.list({ query, tagId: selectedTag || undefined });
    setCustomers(data);
  };

  useFocusEffect(
    useCallback(() => {
      loadCustomers();
    }, [query, selectedTag])
  );

  const importContacts = async () => {
    try {
      setImporting(true);

      const { status } = await Contacts.requestPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('권한 필요', '연락처 접근 권한이 필요합니다.');
        return;
      }

      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers, Contacts.Fields.Name],
      });

      const existingCustomers = customerRepo.list();
      const existingPhones = new Set(
        existingCustomers.map(c => c.phone.replace(/\D/g, ''))
      );

      let imported = 0;
      for (const contact of data) {
        if (!contact.phoneNumbers || contact.phoneNumbers.length === 0) continue;

        const phone = contact.phoneNumbers[0].number || '';
        const normalizedPhone = phone.replace(/\D/g, '');

        if (normalizedPhone && !existingPhones.has(normalizedPhone)) {
          const customer: Customer = {
            id: nanoid(),
            name: contact.name || '이름 없음',
            phone: phone,
            oneLine: '(메모 없음)',
            memo: '',
            carInterest: '',
            tagIds: [],
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };
          customerRepo.create(customer);
          imported++;
        }
      }

      Alert.alert('완료', `${imported}개의 새 연락처를 가져왔습니다!`);
      loadCustomers();
    } catch (error) {
      Alert.alert('오류', '연락처 가져오기에 실패했습니다.');
      console.error(error);
    } finally {
      setImporting(false);
    }
  };

  const renderCustomer = ({ item }: { item: Customer }) => (
    <TouchableOpacity
      onPress={() => navigation.navigate('CustomerDetail', { id: item.id })}
      activeOpacity={0.8}
    >
      <Card style={styles.customerCard}>
        <View style={styles.customerHeader}>
          <Text style={styles.customerName}>{item.name}</Text>
          {item.tagIds.length > 0 && (
            <View style={styles.tags}>
              {item.tagIds.slice(0, 2).map((tagId) => (
                <View
                  key={tagId}
                  style={[styles.tag, { backgroundColor: TAG_COLORS[tagId] + '20' }]}
                >
                  <Text style={[styles.tagText, { color: TAG_COLORS[tagId] }]}>
                    {TAG_LABELS[tagId]}
                  </Text>
                </View>
              ))}
            </View>
          )}
        </View>
        <Text style={styles.customerOneLine}>{item.oneLine}</Text>
        <Text style={styles.customerPhone}>{item.phone}</Text>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Text style={styles.title}>고객</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('CustomerNew')}
          style={styles.addButton}
        >
          <Text style={styles.addButtonText}>+ 추가</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.controls}>
        <Button
          title={importing ? '가져오는 중...' : '📱 연락처 가져오기'}
          onPress={importContacts}
          variant="secondary"
          loading={importing}
          disabled={importing}
          style={styles.importButton}
        />

        <TextInput
          style={styles.searchInput}
          placeholder="검색 (이름, 번호, 메모)"
          placeholderTextColor={colors.textMuted}
          value={query}
          onChangeText={setQuery}
        />

        <View style={styles.tagFilters}>
          <TouchableOpacity
            style={[styles.tagFilter, selectedTag === '' && styles.tagFilterActive]}
            onPress={() => setSelectedTag('')}
          >
            <Text style={[styles.tagFilterText, selectedTag === '' && styles.tagFilterTextActive]}>
              전체
            </Text>
          </TouchableOpacity>
          {Object.entries(TAG_LABELS).map(([tagId, label]) => (
            <TouchableOpacity
              key={tagId}
              style={[
                styles.tagFilter,
                selectedTag === tagId && styles.tagFilterActive,
                selectedTag === tagId && { backgroundColor: TAG_COLORS[tagId as TagId] + '20' },
              ]}
              onPress={() => setSelectedTag(tagId as TagId)}
            >
              <Text
                style={[
                  styles.tagFilterText,
                  selectedTag === tagId && { color: TAG_COLORS[tagId as TagId] },
                ]}
              >
                {label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <FlatList
        data={customers}
        renderItem={renderCustomer}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>고객이 없습니다</Text>
            <Text style={styles.emptySubtext}>
              "연락처 가져오기"로 시작하거나{'\n'}"+ 추가"로 직접 등록하세요
            </Text>
          </Card>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.lg,
  },
  title: {
    fontSize: fontSize.xxxl,
    fontWeight: '900',
    color: colors.text,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.md,
  },
  addButtonText: {
    color: colors.text,
    fontSize: fontSize.base,
    fontWeight: '700',
  },
  controls: {
    paddingHorizontal: spacing.md,
    marginBottom: spacing.md,
  },
  importButton: {
    marginBottom: spacing.md,
  },
  searchInput: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    fontSize: fontSize.base,
    marginBottom: spacing.md,
  },
  tagFilters: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  tagFilter: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagFilterActive: {
    borderColor: colors.primary,
  },
  tagFilterText: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  tagFilterTextActive: {
    color: colors.text,
  },
  list: {
    padding: spacing.md,
    paddingTop: 0,
  },
  customerCard: {
    marginBottom: spacing.md,
  },
  customerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  customerName: {
    fontSize: fontSize.xl,
    fontWeight: '900',
    color: colors.text,
    flex: 1,
  },
  tags: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: borderRadius.sm,
  },
  tagText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  customerOneLine: {
    fontSize: fontSize.base,
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  customerPhone: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  emptyCard: {
    alignItems: 'center',
    padding: spacing.xl,
  },
  emptyText: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    fontWeight: '600',
    marginBottom: spacing.sm,
  },
  emptySubtext: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    textAlign: 'center',
  },
});
