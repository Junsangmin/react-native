import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { customerRepo, reminderRepo } from '../storage/database';
import { Customer, TagId, Reminder } from '../types/models';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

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

export default function CustomerDetailScreen({ route, navigation }: any) {
  const { id } = route.params;
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Customer>>({});

  const loadData = () => {
    const data = customerRepo.getById(id);
    if (data) {
      setCustomer(data);
      setFormData(data);
      const customerReminders = reminderRepo.listByCustomer(id);
      setReminders(customerReminders);
    }
  };

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [id])
  );

  const handleSave = () => {
    if (!customer) return;
    const updated: Customer = {
      ...customer,
      ...formData,
      updatedAt: new Date().toISOString(),
    };
    customerRepo.update(updated);
    setCustomer(updated);
    setEditing(false);
    Alert.alert('저장 완료', '고객 정보가 저장되었습니다.');
  };

  const handleDelete = () => {
    Alert.alert(
      '삭제 확인',
      '정말 이 고객을 삭제하시겠습니까?',
      [
        { text: '취소', style: 'cancel' },
        {
          text: '삭제',
          style: 'destructive',
          onPress: () => {
            customerRepo.delete(id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  const toggleTag = (tagId: TagId) => {
    const currentTags = formData.tagIds || [];
    const newTags = currentTags.includes(tagId)
      ? currentTags.filter(t => t !== tagId)
      : [...currentTags, tagId];
    setFormData({ ...formData, tagIds: newTags });
  };

  const makeCall = () => {
    if (customer?.phone) {
      Linking.openURL(`tel:${customer.phone}`);
    }
  };

  if (!customer) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.errorText}>고객 정보를 찾을 수 없습니다.</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← 뒤로</Text>
        </TouchableOpacity>
        <View style={styles.headerActions}>
          <TouchableOpacity onPress={makeCall} style={styles.iconButton}>
            <Text style={styles.iconButtonText}>📞</Text>
          </TouchableOpacity>
          {!editing ? (
            <TouchableOpacity onPress={() => setEditing(true)} style={styles.iconButton}>
              <Text style={styles.iconButtonText}>✏️</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={() => setEditing(false)} style={styles.iconButton}>
              <Text style={styles.iconButtonText}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card style={styles.card}>
          <Text style={styles.sectionTitle}>기본 정보</Text>

          <View style={styles.field}>
            <Text style={styles.label}>이름</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.name}
                onChangeText={(text) => setFormData({ ...formData, name: text })}
                placeholder="이름"
                placeholderTextColor={colors.textMuted}
              />
            ) : (
              <Text style={styles.value}>{customer.name}</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>전화번호</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.phone}
                onChangeText={(text) => setFormData({ ...formData, phone: text })}
                placeholder="전화번호"
                placeholderTextColor={colors.textMuted}
                keyboardType="phone-pad"
              />
            ) : (
              <Text style={styles.value}>{customer.phone}</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>한 줄 요약</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.oneLine}
                onChangeText={(text) => setFormData({ ...formData, oneLine: text })}
                placeholder="한 줄 요약"
                placeholderTextColor={colors.textMuted}
              />
            ) : (
              <Text style={styles.value}>{customer.oneLine}</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>관심 차량</Text>
            {editing ? (
              <TextInput
                style={styles.input}
                value={formData.carInterest}
                onChangeText={(text) => setFormData({ ...formData, carInterest: text })}
                placeholder="관심 차량"
                placeholderTextColor={colors.textMuted}
              />
            ) : (
              <Text style={styles.value}>{customer.carInterest || '-'}</Text>
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>태그</Text>
            <View style={styles.tags}>
              {Object.entries(TAG_LABELS).map(([tagId, label]) => (
                <TouchableOpacity
                  key={tagId}
                  style={[
                    styles.tag,
                    (editing ? formData.tagIds : customer.tagIds)?.includes(tagId as TagId) && {
                      backgroundColor: TAG_COLORS[tagId as TagId] + '30',
                      borderColor: TAG_COLORS[tagId as TagId],
                    },
                  ]}
                  onPress={() => editing && toggleTag(tagId as TagId)}
                  disabled={!editing}
                >
                  <Text
                    style={[
                      styles.tagText,
                      (editing ? formData.tagIds : customer.tagIds)?.includes(tagId as TagId) && {
                        color: TAG_COLORS[tagId as TagId],
                      },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>메모</Text>
            {editing ? (
              <TextInput
                style={[styles.input, styles.textarea]}
                value={formData.memo}
                onChangeText={(text) => setFormData({ ...formData, memo: text })}
                placeholder="메모"
                placeholderTextColor={colors.textMuted}
                multiline
                numberOfLines={6}
                textAlignVertical="top"
              />
            ) : (
              <Text style={styles.value}>{customer.memo || '-'}</Text>
            )}
          </View>

          {editing && (
            <View style={styles.actions}>
              <Button title="저장" onPress={handleSave} variant="primary" style={{ flex: 1 }} />
              <Button title="삭제" onPress={handleDelete} variant="danger" style={{ flex: 1 }} />
            </View>
          )}
        </Card>

        <Card style={styles.card}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>리마인더</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('ReminderNew', { customerId: id })}
            >
              <Text style={styles.addReminderButton}>+ 추가</Text>
            </TouchableOpacity>
          </View>

          {reminders.length === 0 ? (
            <Text style={styles.emptyText}>등록된 리마인더가 없습니다</Text>
          ) : (
            reminders.map((reminder) => (
              <View key={reminder.id} style={styles.reminderItem}>
                <View style={styles.reminderInfo}>
                  <Text style={styles.reminderTitle}>{reminder.title}</Text>
                  <Text style={styles.reminderDate}>
                    {format(new Date(reminder.dueAt), 'M월 d일 (E) HH:mm', { locale: ko })}
                  </Text>
                </View>
                {reminder.completed && (
                  <View style={styles.completedBadge}>
                    <Text style={styles.completedText}>✓</Text>
                  </View>
                )}
              </View>
            ))
          )}
        </Card>
      </ScrollView>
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
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  backButton: {
    fontSize: fontSize.lg,
    color: colors.primary,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: borderRadius.sm,
    backgroundColor: colors.surface,
  },
  iconButtonText: {
    fontSize: fontSize.xl,
  },
  content: {
    padding: spacing.md,
  },
  card: {
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '900',
    color: colors.text,
    marginBottom: spacing.md,
  },
  field: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  value: {
    fontSize: fontSize.base,
    color: colors.text,
  },
  input: {
    backgroundColor: colors.bgSecondary,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    fontSize: fontSize.base,
  },
  textarea: {
    minHeight: 120,
  },
  tags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginTop: spacing.xs,
  },
  tag: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: borderRadius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  tagText: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.sm,
    marginTop: spacing.md,
  },
  addReminderButton: {
    fontSize: fontSize.base,
    color: colors.primary,
    fontWeight: '600',
  },
  reminderItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: spacing.md,
    backgroundColor: colors.bgSecondary,
    borderRadius: borderRadius.sm,
    marginBottom: spacing.sm,
  },
  reminderInfo: {
    flex: 1,
  },
  reminderTitle: {
    fontSize: fontSize.base,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  reminderDate: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  completedBadge: {
    width: 28,
    height: 28,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.success,
    alignItems: 'center',
    justifyContent: 'center',
  },
  completedText: {
    color: colors.text,
    fontSize: fontSize.base,
    fontWeight: '700',
  },
  emptyText: {
    fontSize: fontSize.base,
    color: colors.textMuted,
    textAlign: 'center',
    paddingVertical: spacing.lg,
  },
  errorText: {
    fontSize: fontSize.lg,
    color: colors.error,
    textAlign: 'center',
    padding: spacing.xl,
  },
});
