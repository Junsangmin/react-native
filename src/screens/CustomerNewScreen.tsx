import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { customerRepo } from '../storage/database';
import { Customer, TagId } from '../types/models';
import Card from '../components/Card';
import Button from '../components/Button';
import { colors, spacing, fontSize, borderRadius } from '../theme/colors';
import { nanoid } from 'nanoid';

export default function CustomerNewScreen({ navigation }: any) {
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    oneLine: '',
    memo: '',
    carInterest: '',
    tagIds: [] as TagId[],
  });

  const handleCreate = () => {
    if (!formData.name.trim()) {
      Alert.alert('오류', '이름을 입력해주세요.');
      return;
    }
    if (!formData.phone.trim()) {
      Alert.alert('오류', '전화번호를 입력해주세요.');
      return;
    }

    const customer: Customer = {
      id: nanoid(),
      ...formData,
      oneLine: formData.oneLine || '(메모 없음)',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    customerRepo.create(customer);
    Alert.alert('완료', '고객이 추가되었습니다.');
    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>← 취소</Text>
        </TouchableOpacity>
        <Text style={styles.title}>고객 추가</Text>
        <View style={{ width: 60 }} />
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Card>
          <View style={styles.field}>
            <Text style={styles.label}>이름 *</Text>
            <TextInput
              style={styles.input}
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              placeholder="고객 이름"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>전화번호 *</Text>
            <TextInput
              style={styles.input}
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              placeholder="010-0000-0000"
              placeholderTextColor={colors.textMuted}
              keyboardType="phone-pad"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>한 줄 요약</Text>
            <TextInput
              style={styles.input}
              value={formData.oneLine}
              onChangeText={(text) => setFormData({ ...formData, oneLine: text })}
              placeholder="고객의 특징을 한 줄로"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>관심 차량</Text>
            <TextInput
              style={styles.input}
              value={formData.carInterest}
              onChangeText={(text) => setFormData({ ...formData, carInterest: text })}
              placeholder="예: 그랜저, 아반떼"
              placeholderTextColor={colors.textMuted}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>메모</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={formData.memo}
              onChangeText={(text) => setFormData({ ...formData, memo: text })}
              placeholder="상세 메모..."
              placeholderTextColor={colors.textMuted}
              multiline
              numberOfLines={6}
              textAlignVertical="top"
            />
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
  textarea: {
    minHeight: 120,
  },
});
