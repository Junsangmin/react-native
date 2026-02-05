import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { reminderRepo, customerRepo } from '../storage/database';
import { Reminder, Customer } from '../types/models';
import Card from '../components/Card';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

export default function HomeScreen({ navigation }: any) {
  const [reminders, setReminders] = useState<(Reminder & { customer?: Customer })[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadReminders = async () => {
    const upcomingReminders = reminderRepo.listUpcoming(20);
    const remindersWithCustomers = upcomingReminders.map(reminder => ({
      ...reminder,
      customer: customerRepo.getById(reminder.customerId) || undefined,
    }));
    setReminders(remindersWithCustomers);
  };

  useFocusEffect(
    useCallback(() => {
      loadReminders();
    }, [])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadReminders();
    setRefreshing(false);
  };

  const toggleComplete = (reminder: Reminder) => {
    reminderRepo.update({ ...reminder, completed: !reminder.completed });
    loadReminders();
  };

  const renderReminder = ({ item }: { item: Reminder & { customer?: Customer } }) => (
    <TouchableOpacity
      onPress={() => item.customer && navigation.navigate('CustomerDetail', { id: item.customer.id })}
      activeOpacity={0.8}
    >
      <Card style={styles.reminderCard}>
        <View style={styles.reminderHeader}>
          <View style={styles.reminderInfo}>
            <Text style={styles.customerName}>{item.customer?.name || '알 수 없음'}</Text>
            <Text style={styles.reminderTitle}>{item.title}</Text>
          </View>
          <TouchableOpacity
            onPress={() => toggleComplete(item)}
            style={[styles.checkbox, item.completed && styles.checkboxComplete]}
          >
            {item.completed && <Text style={styles.checkmark}>✓</Text>}
          </TouchableOpacity>
        </View>
        <Text style={styles.dueDate}>
          {format(new Date(item.dueAt), 'M월 d일 (E) HH:mm', { locale: ko })}
        </Text>
      </Card>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>리마인더</Text>
          <Text style={styles.subtitle}>다가오는 일정을 확인하세요</Text>
        </View>
      </View>

      <FlatList
        data={reminders}
        renderItem={renderReminder}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Card style={styles.emptyCard}>
            <Text style={styles.emptyText}>예정된 리마인더가 없습니다.</Text>
            <Text style={styles.emptySubtext}>
              고객 상세 페이지에서 리마인더를 추가할 수 있습니다.
            </Text>
          </Card>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.primary}
          />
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
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
  },
  list: {
    padding: spacing.md,
    paddingTop: 0,
  },
  reminderCard: {
    marginBottom: spacing.md,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  reminderInfo: {
    flex: 1,
  },
  customerName: {
    fontSize: fontSize.base,
    fontWeight: '700',
    color: colors.text,
    marginBottom: spacing.xs,
  },
  reminderTitle: {
    fontSize: fontSize.lg,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  dueDate: {
    fontSize: fontSize.sm,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  checkbox: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.sm,
    borderWidth: 2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: spacing.sm,
  },
  checkboxComplete: {
    backgroundColor: colors.success,
    borderColor: colors.success,
  },
  checkmark: {
    color: colors.text,
    fontSize: fontSize.lg,
    fontWeight: '700',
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
