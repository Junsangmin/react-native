import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import { reminderRepo } from '../storage/database';
import { Reminder } from '../types/models';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { nanoid } from 'nanoid';
import { format } from 'date-fns';
import { ko } from 'date-fns/locale';

export default function ReminderNewScreen({ route, navigation }: any) {
  const { customerId } = route.params;
  const [title, setTitle] = useState('');
  const [dueAt, setDueAt] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleCreate = () => {
    if (!title.trim()) {
      Alert.alert('오류', '리마인더 제목을 입력해주세요.');
      return;
    }

    const reminder: Reminder = {
      id: nanoid(),
      customerId,
      title,
      dueAt: dueAt.toISOString(),
      completed: false,
      createdAt: new Date().toISOString(),
    };

    reminderRepo.create(reminder);
    Alert.alert('완료', '리마인더가 추가되었습니다.');
    navigation.goBack();
  };

  const onDateChange = (event: any, selectedDate?: Date) => {
    setShowDatePicker(false);
    if (selectedDate) {
      setDueAt(selectedDate);
    }
  };

  const onTimeChange = (event: any, selectedTime?: Date) => {
    setShowTimePicker(false);
    if (selectedTime) {
      const newDate = new Date(dueAt);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setDueAt(newDate);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← 취소</Text>
        </TouchableOpacity>
        <Text style={styles.title}>리마인더 추가</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.field}>
            <Text style={styles.label}>제목 *</Text>
            <TextInput
              style={styles.input}
              value={title}
              onChangeText={setTitle}
              placeholder="예: 계약서 작성, 시승 예약"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>날짜 *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowDatePicker(true)}
            >
              <Text style={styles.dateButtonText}>
                {format(dueAt, 'yyyy년 M월 d일 (E)', { locale: ko })}
              </Text>
            </TouchableOpacity>
            {showDatePicker && (
              <DateTimePicker
                value={dueAt}
                mode="date"
                display="default"
                onChange={onDateChange}
              />
            )}
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>시간 *</Text>
            <TouchableOpacity
              style={styles.dateButton}
              onPress={() => setShowTimePicker(true)}
            >
              <Text style={styles.dateButtonText}>
                {format(dueAt, 'HH:mm')}
              </Text>
            </TouchableOpacity>
            {showTimePicker && (
              <DateTimePicker
                value={dueAt}
                mode="time"
                display="default"
                onChange={onTimeChange}
              />
            )}
          </View>

          <Button title="추가" onPress={handleCreate} variant="primary" />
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
    fontSize: fontSize.base,
    color: colors.primary,
    fontWeight: '600',
    width: 60,
  },
  title: {
    fontSize: fontSize.xl,
    fontWeight: '900',
    color: colors.text,
  },
  content: {
    padding: spacing.md,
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
  input: {
    backgroundColor: colors.bgSecondary,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    color: colors.text,
    fontSize: fontSize.base,
  },
  dateButton: {
    backgroundColor: colors.bgSecondary,
    borderRadius: borderRadius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
  },
  dateButtonText: {
    color: colors.text,
    fontSize: fontSize.base,
  },
});
